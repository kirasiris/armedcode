"use client";
import Link from "next/link";
import LocalDate from "@/components/global/localdate";

export const STATUS_BADGE = {
	pending: { tone: "bg-secondary", label: "Starting" },
	active: { tone: "bg-success", label: "Active" },
	past_due: { tone: "bg-danger", label: "Rent failed" },
	canceled: { tone: "bg-warning text-dark", label: "Ending" },
	ended: { tone: "bg-dark border my-border-color", label: "Ended" },
};

const LeaseSingle = ({ object = {}, href = "" }) => {
	const badge = STATUS_BADGE[object?.status] || STATUS_BADGE.pending;

	return (
		<li className="list-group-item bg-black text-bg-dark my-border-color rounded-1 mb-3">
			<div className="d-flex flex-wrap gap-3 justify-content-between align-items-center">
				<div>
					<h5 className="mb-1">
						<Link
							href={href || `/dashboard/leases/${object?._id}`}
							className="text-white"
						>
							{object?.title}
						</Link>
					</h5>
					<p className="text-secondary mb-0 small">
						{object?.address || "Address withheld"}
					</p>
					<p className="text-secondary mb-0 small">
						{object?.nextPaymentAt ? (
							<>
								Next rent&nbsp;
								<LocalDate value={object.nextPaymentAt} />
							</>
						) : object?.cancelAtPeriodEnd && object?.currentPeriodEnd ? (
							<>
								Ends&nbsp;
								<LocalDate value={object.currentPeriodEnd} />
							</>
						) : (
							<>
								Started&nbsp;
								<LocalDate value={object?.startsAt || object?.createdAt} />
							</>
						)}
					</p>
				</div>
				<div className="text-end">
					<span className={`badge ${badge.tone} mb-1`}>{badge.label}</span>
					{object?.card?.last4 && (
						<span className="badge bg-dark border my-border-color mb-1 ms-1">
							{(object.card.brand || "card").toUpperCase()}&nbsp;
							{object.card.last4}
						</span>
					)}
					<h5 className="mb-0">
						{object?.summary?.rent?.inHumanFormat}
						<span className="text-secondary fs-6">&nbsp;/&nbsp;month</span>
					</h5>
				</div>
			</div>
		</li>
	);
};

export default LeaseSingle;
