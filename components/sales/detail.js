import Link from "next/link";
import LocalDate from "@/components/global/localdate";

const STATUS_CLASS = {
	pending: "bg-secondary",
	processing: "bg-info text-dark",
	paid: "bg-success",
	shipped: "bg-info text-dark",
	delivered: "bg-success",
	cancelled: "bg-danger",
	refunded: "bg-warning text-dark",
};

// What the seller is told about the state of the parcel
const STATUS_NOTICE = {
	paid: "Paid for and waiting to be sent. The shop marks it as shipped once it goes out.",
	processing: "Payment is still settling, so hold off on sending it.",
	shipped: "On its way to the buyer.",
	delivered: "Delivered.",
	cancelled: "Cancelled before it was paid for.",
	refunded: "Refunded in full.",
};

const AddressBlock = ({ title = "", address = null }) => {
	if (!address?.line1) return null;

	return (
		<div className="col-md-6 mb-3">
			<h6 className="text-secondary text-uppercase small">{title}</h6>
			<address className="mb-0">
				{address.name && (
					<>
						{address.name}
						<br />
					</>
				)}
				{address.line1}
				<br />
				{address.line2 && (
					<>
						{address.line2}
						<br />
					</>
				)}
				{address.city}, {address.state} {address.postal_code}
				<br />
				{address.country}
			</address>
		</div>
	);
};

/**
 * One sale in full: the lines this account sold, where they are going, and
 * what is left of the money after anything that went back.
 *
 * Read only on purpose. Shipping, delivering and refunding are all done by
 * the shop, because a refund comes off the one charge the buyer paid and not
 * off a single seller's lines
 */
const SaleDetail = ({ object = {} }) => {
	const summary = object?.summary || {};
	const refundStatus = object?.refund?.status || "none";
	const notice = STATUS_NOTICE[object?.status];

	return (
		<div className="card border border-1 my-border-color bg-black text-bg-dark">
			<div className="card-header d-flex flex-wrap gap-2 justify-content-between align-items-center">
				<span>
					Sale&nbsp;on&nbsp;order&nbsp;<strong>{object?.orderNumber}</strong>
				</span>
				<span
					className={`badge ${STATUS_CLASS[object?.status] || "bg-secondary"}`}
				>
					{object?.status}
				</span>
			</div>
			<div className="card-body">
				<p className="text-secondary">
					Sold&nbsp;
					<LocalDate value={object?.createdAt} />
					{object?.shippedAt && (
						<>
							&nbsp;&middot;&nbsp;shipped&nbsp;
							<LocalDate value={object.shippedAt} />
						</>
					)}
					{object?.deliveredAt && (
						<>
							&nbsp;&middot;&nbsp;delivered&nbsp;
							<LocalDate value={object.deliveredAt} />
						</>
					)}
				</p>

				<ul className="list-group list-group-flush mb-4">
					{(object?.items || []).map((item, index) => (
						<li
							key={`${item?._id || item?.resourceId?._id || index}`}
							className="list-group-item bg-black text-bg-dark my-border-color d-flex justify-content-between gap-3"
						>
							<span>
								{item?.resourceId?.slug && item?.resourceId?._id ? (
									<Link
										href={`/store/${item.resourceId._id}/${item.resourceId.slug}`}
										className="text-white"
									>
										{item?.title}
									</Link>
								) : (
									item?.title
								)}
								<span className="text-secondary">&nbsp;x{item?.quantity}</span>
								{item?.refundedQuantity > 0 && (
									<span className="badge bg-warning text-dark ms-2">
										{item.refundedQuantity}&nbsp;refunded
									</span>
								)}
							</span>
							<span className="text-nowrap">
								{item?.amount?.inHumanFormat}
								{item?.refundedAmount?.inCentsFormat > 0 && (
									<span className="text-secondary d-block small">
										-{item?.refundedAmount?.inHumanFormat}&nbsp;back
									</span>
								)}
							</span>
						</li>
					))}
				</ul>

				<div className="row">
					<AddressBlock title="Shipping to" address={object?.shippingAddress} />
					<div className="col-md-6 mb-3">
						<h6 className="text-secondary text-uppercase small">Buyer</h6>
						<p className="mb-0">
							{object?.buyer?.name || "A guest"}
							{object?.buyer?.isGuest && (
								<span className="badge bg-secondary ms-2">guest</span>
							)}
							<br />
							<a href={`mailto:${object?.buyer?.email}`} className="text-white">
								{object?.buyer?.email}
							</a>
						</p>
					</div>
				</div>

				<ul className="list-unstyled border-top my-border-color pt-3 mb-0">
					<li className="d-flex justify-content-between py-1">
						<span className="text-secondary">Your lines</span>
						<span>{summary?.gross?.inHumanFormat}</span>
					</li>
					{summary?.refunded?.inCentsFormat > 0 && (
						<li className="d-flex justify-content-between py-1">
							<span className="text-secondary">Sent back</span>
							<span>-{summary?.refunded?.inHumanFormat}</span>
						</li>
					)}
					<li className="d-flex justify-content-between py-2 border-top my-border-color mt-2">
						<h4 className="mb-0">Sold</h4>
						<h4 className="mb-0">{summary?.net?.inHumanFormat}</h4>
					</li>
				</ul>

				<p className="text-secondary small mt-3 mb-0">
					What a buyer paid for the whole basket, the shop&apos;s fee and the
					payout itself are the shop&apos;s side of this. Yours lands through
					Stripe, and&nbsp;
					<Link href="/dashboard/revenue" className="text-white">
						Revenue
					</Link>
					&nbsp;has what is still on its way.
				</p>

				{notice && (
					<div className="alert alert-secondary mt-3 mb-0" role="status">
						{notice}
					</div>
				)}

				{refundStatus === "requested" && (
					<div className="alert alert-info mt-3 mb-0" role="status">
						The buyer has asked for a refund on this order. The shop decides it;
						there is nothing for you to do here.
					</div>
				)}
			</div>
		</div>
	);
};

export default SaleDetail;
