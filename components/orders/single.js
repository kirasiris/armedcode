"use client";
import Link from "next/link";
import LocalDate from "@/components/global/localdate";

const STATUS_CLASS = {
	pending: "bg-secondary",
	processing: "bg-info text-dark",
	completed: "bg-success",
	cancelled: "bg-danger",
	refunded: "bg-warning text-dark",
	failed: "bg-danger",
};

// Only shown once a refund exists; 'none' deliberately has no entry
const REFUND_BADGE = {
	requested: { tone: "bg-info text-dark", label: "Refunding" },
	refunded: { tone: "bg-warning text-dark", label: "Refunded" },
	partially_refunded: {
		tone: "bg-warning text-dark",
		label: "Partly refunded",
	},
	rejected: { tone: "bg-secondary", label: "Refund turned down" },
	failed: { tone: "bg-danger", label: "Refund failed" },
};

const OrderSingle = ({ object = {}, href = "" }) => {
	const itemCount = (object?.items || []).reduce(
		(sum, item) => sum + (Number(item.quantity) || 0),
		0,
	);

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
						&nbsp;&middot;&nbsp;{itemCount}&nbsp;
						{itemCount === 1 ? "item" : "items"}
					</p>
				</div>
				<div className="text-end">
					<span
						className={`badge ${STATUS_CLASS[object?.status] || "bg-secondary"} mb-1`}
					>
						{object?.status}
					</span>
					{REFUND_BADGE[object?.refund?.status] && (
						<span
							className={`badge ${REFUND_BADGE[object.refund.status].tone} mb-1 ms-1`}
						>
							{REFUND_BADGE[object.refund.status].label}
						</span>
					)}
					{object?.canRequestRefund === true && (
						<span className="badge bg-dark border my-border-color mb-1 ms-1">
							Refundable
						</span>
					)}
					<h5 className="mb-0">{object?.summary?.total?.inHumanFormat}</h5>
				</div>
			</div>
		</li>
	);
};

export default OrderSingle;
