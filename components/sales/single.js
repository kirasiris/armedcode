"use client";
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

// Only shown once a refund exists; 'none' deliberately has no entry
const REFUND_BADGE = {
	requested: { tone: "bg-info text-dark", label: "Refund asked for" },
	refunded: { tone: "bg-warning text-dark", label: "Refunded" },
	partially_refunded: {
		tone: "bg-warning text-dark",
		label: "Partly refunded",
	},
	rejected: { tone: "bg-secondary", label: "Refund turned down" },
	failed: { tone: "bg-danger", label: "Refund failed" },
};

/**
 * One sale: this account's own lines on somebody else's order. The money
 * shown is what those lines came to, which is not what the buyer paid for the
 * whole basket
 */
const SaleSingle = ({ object = {}, href = "" }) => {
	const refundBadge = REFUND_BADGE[object?.refund?.status];
	const refunded = (object?.summary?.refunded?.inCentsFormat ?? 0) > 0;

	return (
		<li className="list-group-item bg-black text-bg-dark my-border-color rounded-1 mb-3">
			<div className="d-flex flex-wrap gap-3 justify-content-between align-items-center">
				<div>
					<h5 className="mb-1">
						{href ? (
							<Link href={href} className="text-white">
								{object?.orderNumber}
							</Link>
						) : (
							object?.orderNumber
						)}
					</h5>
					<p className="text-secondary mb-0 small">
						<LocalDate value={object?.createdAt} />
						&nbsp;&middot;&nbsp;{object?.quantity}&nbsp;
						{object?.quantity === 1 ? "item" : "items"}
						{object?.buyer?.name && (
							<>&nbsp;&middot;&nbsp;{object.buyer.name}</>
						)}
					</p>
				</div>
				<div className="text-end">
					<span
						className={`badge ${STATUS_CLASS[object?.status] || "bg-secondary"} mb-1`}
					>
						{object?.status}
					</span>
					{refundBadge && (
						<span className={`badge ${refundBadge.tone} mb-1 ms-1`}>
							{refundBadge.label}
						</span>
					)}
					<h5 className="mb-0">{object?.summary?.net?.inHumanFormat}</h5>
					{refunded && (
						<p className="text-secondary mb-0 small">
							{object?.summary?.gross?.inHumanFormat}&nbsp;less&nbsp;
							{object?.summary?.refunded?.inHumanFormat}&nbsp;back
						</p>
					)}
				</div>
			</div>
		</li>
	);
};

export default SaleSingle;
