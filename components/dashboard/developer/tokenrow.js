"use client";
import LocalDate from "@/components/global/localdate";
import ConfirmModal from "./confirmmodal";

const STATUS_COLOURS = {
	active: "bg-success",
	blocked: "bg-warning text-dark",
	revoked: "bg-secondary",
};

const WHY_REVOKED = {
	user_regenerated: "replaced by a new secret",
	user_revoked: "you revoked it",
	admin_revoked: "revoked by us",
	developer_closed: "you left the programme",
	account_blocked: "the account was blocked",
};

/**
 * One registered website.
 *
 * The numbers are the API's: how many requests this secret has spent in the
 * window it is in, out of what its plan allows. A revoked row is kept on
 * purpose, so there is a record of what was issued and when it stopped
 */
const TokenRow = ({
	object = {},
	windowHours = 24,
	onRegenerate = () => {},
	onRevoke = () => {},
	onDelete = () => {},
	regenerating = false,
	revoking = false,
	deleting = false,
	disabled = false,
}) => {
	const status = object?.status || (object?.active ? "active" : "revoked");
	const quota = object?.quota || {};
	const used = object?.usage?.windowCount || 0;
	const limit = quota?.limit;

	return (
		<li className="list-group-item bg-black text-bg-dark border-secondary">
			<div className="d-flex flex-wrap justify-content-between gap-3">
				<div>
					<p className="mb-1">
						{/* code carries its own pale background from the theme, so a
						white colour on top of it disappears */}
						<code>{object.websiteHost}</code>
						{object.title && object.title !== object.websiteHost && (
							<>&nbsp;&middot;&nbsp;{object.title}</>
						)}
					</p>
					<p className="mb-1 small text-secondary">
						<span
							className={`badge ${STATUS_COLOURS[status] || "bg-dark"} me-1`}
						>
							{status}
						</span>
						<span className="badge bg-dark me-1">
							{object.tokenPrefix || "secret hidden"}
						</span>
						<span className="badge bg-dark me-1">
							{limit === null || limit === undefined
								? `${used} used`
								: `${used} of ${limit}`}
							&nbsp;this&nbsp;{windowHours || 24}h
						</span>
						{object.generation > 1 && (
							<span className="badge bg-dark me-1">
								Generation&nbsp;{object.generation}
							</span>
						)}
						<span className="badge bg-dark">
							{object.usage?.totalRequests || 0}&nbsp;calls in all
						</span>
					</p>
					<p className="mb-0 small text-secondary">
						Added&nbsp;
						<LocalDate value={object.createdAt} />
						{object.lastUsedAt && (
							<>
								&nbsp;&middot;&nbsp;last call&nbsp;
								<LocalDate value={object.lastUsedAt} />
							</>
						)}
						{object.usage?.blockedUntil && status === "blocked" && (
							<>
								&nbsp;&middot;&nbsp;back at&nbsp;
								<LocalDate value={object.usage.blockedUntil} />
							</>
						)}
						{!object.active && object.revokedAt && (
							<>
								&nbsp;&middot;&nbsp;stopped&nbsp;
								<LocalDate value={object.revokedAt} />
								{WHY_REVOKED[object.revokedReason] && (
									<>&nbsp;({WHY_REVOKED[object.revokedReason]})</>
								)}
							</>
						)}
					</p>
				</div>
				<div className="d-flex flex-wrap align-items-start gap-2">
					{object.active ? (
						<>
							<ConfirmModal
								label="New secret"
								busyLabel="Regenerating..."
								title="Replace this secret?"
								confirmText="Replace it"
								busyConfirmText="Replacing..."
								failText="Could not replace it. Please try again."
								classStr="btn btn-light btn-sm text-uppercase"
								action={() => onRegenerate(object)}
								disabled={disabled}
								running={regenerating}
							>
								The secret you have now for&nbsp;
								<strong>{object.websiteHost}</strong>&nbsp;stops working
								straight away, and the new one is shown once.
							</ConfirmModal>
							<ConfirmModal
								label="Revoke"
								busyLabel="Revoking..."
								title="Revoke this secret?"
								confirmText="Revoke it"
								busyConfirmText="Revoking..."
								failText="Could not revoke it. Please try again."
								action={() => onRevoke(object)}
								disabled={disabled}
								running={revoking}
							>
								Anything calling the API with this secret for&nbsp;
								<strong>{object.websiteHost}</strong>&nbsp;stops working
								straight away.
							</ConfirmModal>
						</>
					) : (
						<ConfirmModal
							label="Remove"
							busyLabel="Removing..."
							title="Remove this record?"
							confirmText="Remove it"
							busyConfirmText="Removing..."
							failText="Could not remove it. Please try again."
							classStr="btn btn-outline-danger btn-sm text-uppercase"
							action={() => onDelete(object)}
							disabled={disabled}
							running={deleting}
						>
							The secret is already revoked. This only drops the record of&nbsp;
							<strong>{object.websiteHost}</strong>&nbsp;from your list.
						</ConfirmModal>
					)}
				</div>
			</div>
		</li>
	);
};

export default TokenRow;
