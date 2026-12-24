"use client";
import LocalDate from "@/components/global/localdate";

/**
 * The invoice itself.
 *
 * Everything here is read off the invoice document rather than worked out
 * again: the API copied the prices, the discount and the addresses onto it
 * when the money moved, so a listing edited afterwards can never change what
 * this says. The buyer's copy and the shop's copy are the same document
 */
const AddressBlock = ({
	title = "",
	address = null,
	email = "",
	phone = "",
}) => {
	const hasAddress = Boolean(address?.line1);

	if (!hasAddress && !email && !address?.name) return null;

	return (
		<div className="col-md-6 mb-3">
			<h6 className="text-secondary text-uppercase small">{title}</h6>
			<address className="mb-0">
				{address?.name && (
					<>
						{address.name}
						<br />
					</>
				)}
				{hasAddress && (
					<>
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
						<br />
					</>
				)}
				{email}
				{phone && (
					<>
						<br />
						{phone}
					</>
				)}
			</address>
		</div>
	);
};

const InvoiceDocument = ({ object = {} }) => {
	const summary = object?.summary || {};

	return (
		<div className="invoice-document">
			{object?.status === "void" && (
				<div className="alert alert-secondary rounded-0" role="alert">
					This invoice was voided
					{object?.voidedAt && (
						<>
							&nbsp;on&nbsp;
							<LocalDate value={object.voidedAt} />
						</>
					)}
					. It is kept for your records and no longer stands as a bill.
				</div>
			)}
			<div className="d-flex flex-wrap justify-content-between gap-3 mb-4">
				<div>
					<h2 className="mb-1">Invoice</h2>
					<p className="mb-0 text-secondary">
						<strong>{object?.invoiceNumber}</strong>
						<br />
						Issued&nbsp;
						<LocalDate value={object?.issuedAt || object?.createdAt} />
						{object?.orderNumber && (
							<>
								<br />
								Order&nbsp;{object.orderNumber}
							</>
						)}
						{object?.period?.start && (
							<>
								<br />
								Covers&nbsp;
								<LocalDate value={object.period.start} />
								&nbsp;&ndash;&nbsp;
								<LocalDate value={object.period.end} />
							</>
						)}
					</p>
				</div>
				<div className="text-md-end">
					<span className="badge bg-secondary">
						{object?.kind === "lease" ? "Rent" : "Purchase"}
					</span>
					<h3 className="mt-2 mb-0">{summary?.total?.inHumanFormat}</h3>
					{object?.card?.last4 && (
						<p className="mb-0 text-secondary small">
							Paid with {object.card.brand} &middot;&middot;&middot;&middot;
							{object.card.last4}
						</p>
					)}
				</div>
			</div>

			<div className="row">
				<AddressBlock
					title="Billed to"
					address={object?.billTo}
					email={object?.billTo?.email || object?.email}
					phone={object?.billTo?.phoneNumber}
				/>
				<AddressBlock title="Shipped to" address={object?.shipTo} />
			</div>

			<div className="table-responsive">
				<table className="table table-dark align-middle">
					<caption className="visually-hidden">
						What invoice {object?.invoiceNumber} covers
					</caption>
					<thead>
						<tr>
							<th scope="col">Item</th>
							<th scope="col" className="text-center">
								Qty
							</th>
							<th scope="col" className="text-end">
								Each
							</th>
							<th scope="col" className="text-end">
								Amount
							</th>
						</tr>
					</thead>
					<tbody>
						{(object?.items || []).map((item, index) => (
							<tr key={`${item?.resourceId || index}-${item?.title}`}>
								<td>{item?.title}</td>
								<td className="text-center">{item?.quantity}</td>
								<td className="text-end">{item?.unitAmount?.inHumanFormat}</td>
								<td className="text-end">{item?.amount?.inHumanFormat}</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>

			<ul className="list-unstyled border-top my-border-color pt-3 mb-0">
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
				{summary?.shipping?.inCentsFormat > 0 && (
					<li className="d-flex justify-content-between py-1">
						<span className="text-secondary">Shipping</span>
						<span>{summary?.shipping?.inHumanFormat}</span>
					</li>
				)}
				{summary?.tax?.inCentsFormat > 0 && (
					<li className="d-flex justify-content-between py-1">
						<span className="text-secondary">Tax</span>
						<span>{summary?.tax?.inHumanFormat}</span>
					</li>
				)}
				{summary?.fee?.inCentsFormat > 0 && (
					<li className="d-flex justify-content-between py-1">
						<span className="text-secondary">Fee</span>
						<span>{summary?.fee?.inHumanFormat}</span>
					</li>
				)}
				<li className="d-flex justify-content-between py-2 border-top my-border-color mt-2">
					<h4 className="mb-0">Total</h4>
					<h4 className="mb-0">{summary?.total?.inHumanFormat}</h4>
				</li>
				{summary?.refunded?.inCentsFormat > 0 && (
					<li className="d-flex justify-content-between py-1">
						<span className="text-secondary">Refunded</span>
						<span>-{summary?.refunded?.inHumanFormat}</span>
					</li>
				)}
			</ul>
			{object?.notes && <p className="mt-3 mb-0">{object.notes}</p>}
		</div>
	);
};

export default InvoiceDocument;
