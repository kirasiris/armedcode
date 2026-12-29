"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import { stripeCurrencyFormatter } from "befree-utilities";
import LocalDate from "@/components/global/localdate";
import RefundModal from "@/components/orders/refundmodal";
import { cancelMyOrder } from "@/helpers/storeapi";

const STATUS_CLASS = {
	pending: "bg-secondary",
	processing: "bg-info text-dark",
	completed: "bg-success",
	cancelled: "bg-danger",
	refunded: "bg-warning text-dark",
	failed: "bg-danger",
};

// What the buyer is told about a refund, by where it got to
const REFUND_NOTICE = {
	requested: {
		tone: "alert-info",
		text: "We are sending this refund back to your card right now.",
	},
	refunded: {
		tone: "alert-warning",
		text: "This order has been refunded. Your bank usually takes a few business days to show it.",
	},
	partially_refunded: {
		tone: "alert-warning",
		text: "Part of this order has been refunded. Your bank usually takes a few business days to show it.",
	},
	rejected: {
		tone: "alert-secondary",
		text: "This refund was turned down.",
	},
	failed: {
		tone: "alert-danger",
		text: "The refund did not go through. You can try again, or get in touch and we will sort it out.",
	},
};

/**
 * Who the buyer bought this line from.
 *
 * The shop front if the seller trades as one, otherwise the account that
 * listed it. An order can carry two sellers' goods, so it belongs on the line
 * rather than on the order. Lines sold before sellers were recorded have
 * neither, and say nothing at all rather than "unknown"
 */
const soldBy = (item = {}) => {
	const company = item?.company;
	const seller = item?.seller;
	const name = company?.title || seller?.username || seller?.name || "";

	if (!name) return null;

	return {
		name,
		href:
			company?._id && company?.slug
				? `/company/${company._id}/${company.slug}`
				: "",
	};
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

const OrderDetail = ({
	object = {},
	canCancel = false,
	// Set by the guest lookup page, which has no cookie to identify the buyer
	guestEmail = "",
	onOrderChange = null,
}) => {
	const router = useRouter();

	const [cancelling, setCancelling] = useState(false);
	const mountedRef = useRef(true);

	useEffect(() => {
		mountedRef.current = true;

		return () => {
			mountedRef.current = false;
		};
	}, []);

	const handleCancel = async () => {
		setCancelling(true);

		const res = await cancelMyOrder(object?._id);

		if (!mountedRef.current) return;

		setCancelling(false);

		if (!res?.success) {
			toast.error(res?.message || "We could not cancel that order");
			return;
		}

		toast.success("Order cancelled");
		router.refresh();
	};

	const handleRefunded = (refunded) => {
		toast.success("Your refund is on its way back");

		// The guest page holds the order in state, the account page re-reads it
		if (onOrderChange && refunded) {
			onOrderChange(refunded);
			return;
		}

		router.refresh();
	};

	const showCancel =
		canCancel &&
		object?.paymentStatus !== "completed" &&
		!["cancelled", "refunded", "completed"].includes(object?.status);

	// Every amount on the order comes pre-formatted from the API
	const summary = object?.summary || {};

	const refundStatus = object?.refund?.status || "none";
	const refundNotice = REFUND_NOTICE[refundStatus];
	// Every refund this order has collected, newest last. One of them is
	// already spelled out in the totals, so the list only earns its place
	// once an order has been refunded more than once
	const refunds = object?.refund?.entries || [];
	// The API works the window out and ships the answer with the order, so the
	// button and the endpoint can never disagree about who may still ask
	const showRefund = object?.canRequestRefund === true;

	return (
		<div className="card border border-1 my-border-color bg-black text-bg-dark">
			<div className="card-header d-flex flex-wrap gap-2 justify-content-between align-items-center">
				<span>
					Order&nbsp;<strong>{object?.orderNumber}</strong>
				</span>
				<span
					className={`badge ${STATUS_CLASS[object?.status] || "bg-secondary"}`}
				>
					{object?.status}
				</span>
			</div>
			<div className="card-body">
				<p className="text-secondary">
					Placed&nbsp;
					<LocalDate value={object?.createdAt} />
					&nbsp;&middot;&nbsp;paid&nbsp;by&nbsp;
					{object?.paymentMethod || "card"}
					&nbsp;&middot;&nbsp;{object?.paymentStatus}
				</p>

				<ul className="list-group list-group-flush mb-4">
					{(object?.items || []).map((item, index) => {
						const seller = soldBy(item);

						return (
							<li
								key={`${item?.resourceId?._id || item?.resourceId || index}`}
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
									<span className="text-secondary">
										&nbsp;x{item?.quantity}
									</span>
									{item?.refundedQuantity > 0 && (
										<span className="badge bg-warning text-dark ms-2">
											{item.refundedQuantity}&nbsp;refunded
										</span>
									)}
									{seller && (
										<span className="text-secondary d-block small">
											Sold&nbsp;by&nbsp;
											{seller.href ? (
												<Link href={seller.href} className="link-light">
													{seller.name}
												</Link>
											) : (
												seller.name
											)}
										</span>
									)}
								</span>
								<span className="text-nowrap">
									{item?.amount?.inHumanFormat ||
										stripeCurrencyFormatter(item?.amount?.inCentsFormat || 0)}
									{item?.refundedInCents > 0 && (
										<span className="text-secondary d-block small">
											-
											{item?.refundedAmount?.inHumanFormat ||
												stripeCurrencyFormatter(item.refundedInCents)}
											&nbsp;back
										</span>
									)}
								</span>
							</li>
						);
					})}
				</ul>

				<div className="row">
					<AddressBlock title="Shipping" address={object?.shippingAddress} />
					<AddressBlock title="Billing" address={object?.billingAddress} />
				</div>

				<ul className="list-unstyled border-top my-border-color pt-3">
					<li className="d-flex justify-content-between py-1">
						<span className="text-secondary">Subtotal</span>
						<span>{summary?.subtotal?.inHumanFormat}</span>
					</li>
					{summary?.discount?.inCentsFormat > 0 && (
						<li className="d-flex justify-content-between py-1">
							<span className="text-secondary">
								Discount{summary?.code ? ` (${summary.code})` : ""}
							</span>
							<span>-{summary?.discount?.inHumanFormat}</span>
						</li>
					)}
					<li className="d-flex justify-content-between py-1">
						<span className="text-secondary">Fee</span>
						<span>{summary?.fee?.inHumanFormat}</span>
					</li>
					{summary?.shipping?.inCentsFormat > 0 && (
						<li className="d-flex justify-content-between py-1">
							<span className="text-secondary">Shipping</span>
							<span>{summary?.shipping?.inHumanFormat}</span>
						</li>
					)}
					<li className="d-flex justify-content-between py-2 border-top my-border-color mt-2">
						<h4 className="mb-0">Total</h4>
						<h4 className="mb-0">{summary?.total?.inHumanFormat}</h4>
					</li>
					{summary?.refunded?.inCentsFormat > 0 && (
						<>
							<li className="d-flex justify-content-between py-1">
								<span className="text-secondary">Refunded</span>
								<span>-{summary?.refunded?.inHumanFormat}</span>
							</li>
							<li className="d-flex justify-content-between py-1">
								<span className="text-secondary">Still paid</span>
								<span>{summary?.refundable?.inHumanFormat}</span>
							</li>
						</>
					)}
				</ul>

				{refunds.length > 1 && (
					<ul className="list-unstyled border-top my-border-color pt-3 small">
						{refunds.map((entry, index) => (
							<li
								key={`${entry?.stripeRefundId || index}`}
								className="d-flex justify-content-between py-1"
							>
								<span className="text-secondary">
									<LocalDate value={entry?.refundedAt} />
									{entry?.items?.length > 0 && (
										<>
											&nbsp;&middot;&nbsp;
											{entry.items
												.map((line) => `${line.quantity} x ${line.title}`)
												.join(", ")}
										</>
									)}
								</span>
								<span className="text-nowrap">
									-
									{entry?.amount?.inHumanFormat ||
										stripeCurrencyFormatter(entry?.amountInCents || 0)}
								</span>
							</li>
						))}
					</ul>
				)}

				{object?.notes && (
					<p className="text-secondary mb-0">
						<strong>Notes:</strong>&nbsp;{object.notes}
					</p>
				)}

				{refundNotice && (
					<div className={`alert ${refundNotice.tone} mt-3`} role="status">
						{refundNotice.text}
						{refundStatus === "refunded" && object?.refund?.refundedAt && (
							<>
								&nbsp;Refunded&nbsp;
								<LocalDate value={object.refund.refundedAt} />.
							</>
						)}
						{object?.refund?.note && (
							<>
								<br />
								<span className="small">{object.refund.note}</span>
							</>
						)}
					</div>
				)}

				{showCancel && (
					<button
						type="button"
						className="btn btn-danger btn-sm mt-3"
						onClick={handleCancel}
						disabled={cancelling}
					>
						{cancelling ? "Cancelling..." : "Cancel this order"}
					</button>
				)}

				{showRefund && (
					<>
						<RefundModal
							object={object}
							guestEmail={guestEmail}
							onRefunded={handleRefunded}
						/>
						<p className="text-secondary small mt-2 mb-0">
							Refunds are open for&nbsp;
							{object?.refundWindowDays || 3}&nbsp;days after payment
							{object?.refundWindowEndsAt && (
								<>
									, so until&nbsp;
									<LocalDate value={object.refundWindowEndsAt} />
								</>
							)}
							.
						</p>
					</>
				)}
			</div>
		</div>
	);
};

export default OrderDetail;
