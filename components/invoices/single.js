"use client";
import Link from "next/link";
import LocalDate from "@/components/global/localdate";

export const STATUS_BADGE = {
	paid: { tone: "bg-success", label: "Paid" },
	partially_refunded: {
		tone: "bg-warning text-dark",
		label: "Partly refunded",
	},
	refunded: { tone: "bg-warning text-dark", label: "Refunded" },
	void: { tone: "bg-secondary", label: "Void" },
};

const InvoiceSingle = ({ object = {}, href = "" }) => {
	const badge = STATUS_BADGE[object?.status] || STATUS_BADGE.paid;

	return (
		<li className="list-group-item bg-black text-bg-dark border-1 my-border-color">
			<div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
				<span>
					<Link href={href} className="text-white">
						{object?.invoiceNumber}
					</Link>
					<span className="text-secondary d-block small">
						<LocalDate value={object?.issuedAt || object?.createdAt} />
						{object?.orderNumber && (
							<>&nbsp;&middot;&nbsp;order {object.orderNumber}</>
						)}
						{object?.kind === "lease" && <>&nbsp;&middot;&nbsp;rent</>}
					</span>
				</span>
				<span className="d-flex align-items-center gap-2">
					<span className={`badge ${badge.tone}`}>{badge.label}</span>
					<strong>{object?.summary?.total?.inHumanFormat}</strong>
				</span>
			</div>
		</li>
	);
};

export default InvoiceSingle;
