"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { stripeCurrencyFormatter } from "befree-utilities";
import { toast } from "react-toastify";
import Globalcontent from "@/layout/content";
import Globalsidebar from "@/layout/sidebar";
import CardsOnFile from "@/components/global/cardsonfile";
import LocalDate from "@/components/global/localdate";
import { STATUS_BADGE } from "@/components/leases/single";
import {
	cancelMyLease,
	resumeMyLease,
	updateMyLeaseCard,
} from "@/helpers/storeapi";
import { isFailure } from "@/helpers/actionhelpers";
import {
	actionMessage,
	useIsMounted,
} from "@/components/global/actionfeedback";

const Row = ({ label = "", children = null }) => (
	<li className="d-flex justify-content-between border-bottom my-border-color py-2">
		<span className="text-secondary">{label}</span>
		<span className="text-end">{children}</span>
	</li>
);

/**
 * One lease, from the tenant's side: what it costs, what has been taken so
 * far, which card it comes out of and the way out of it.
 *
 * Nothing here decides anything. Cancelling hands the property back at the
 * end of the month already paid for, and the API is the one that works out
 * when that is; this only sends the intent and re-reads what came back.
 */
const LeaseDetail = ({
	lease: initialLease = {},
	cards = [],
	defaultPaymentMethodId = "",
	basePath = "/dashboard/leases",
}) => {
	const router = useRouter();
	const isMountedRef = useIsMounted();

	const [lease, setLease] = useState(initialLease);
	const [savedCards, setSavedCards] = useState(cards);
	const [selectedId, setSelectedId] = useState(
		initialLease?.card?.paymentMethodId || defaultPaymentMethodId || "",
	);
	const [busy, setBusy] = useState("");
	const [confirmingCancel, setConfirmingCancel] = useState(false);
	const [reason, setReason] = useState("");
	const [error, setError] = useState("");

	const badge = STATUS_BADGE[lease?.status] || STATUS_BADGE.pending;
	const payments = [...(lease?.payments || [])].reverse();
	const cardChanged =
		Boolean(selectedId) && selectedId !== lease?.card?.paymentMethodId;

	const apply = (res, failText) => {
		if (isFailure(res)) {
			setError(actionMessage(res, failText));
			return false;
		}

		if (res?.data) setLease(res.data);
		setError("");
		router.refresh();
		return true;
	};

	const cancel = async () => {
		if (busy) return;

		setBusy("cancel");

		const res = await cancelMyLease(lease._id, reason);

		if (!isMountedRef.current) return;

		setBusy("");

		if (apply(res, "We could not end that lease")) {
			setConfirmingCancel(false);
			toast.success("Your lease ends when this month is up");
		}
	};

	const resume = async () => {
		if (busy) return;

		setBusy("resume");

		const res = await resumeMyLease(lease._id);

		if (!isMountedRef.current) return;

		setBusy("");

		if (apply(res, "We could not keep that lease going")) {
			toast.success("Your lease is carrying on");
		}
	};

	const changeCard = async () => {
		if (busy) return;

		setBusy("card");

		const res = await updateMyLeaseCard(lease._id, selectedId);

		if (!isMountedRef.current) return;

		setBusy("");

		if (apply(res, "We could not switch that card")) {
			toast.success("Rent comes out of that card from now on");
		}
	};

	const handleCardsChange = (next, nextDefaultId, preferredId) => {
		setSavedCards(next);

		setSelectedId(
			next.find((card) => card.id === preferredId)?.id ||
				next.find((card) => card.id === selectedId)?.id ||
				next.find((card) => card.id === lease?.card?.paymentMethodId)?.id ||
				next.find((card) => card.id === nextDefaultId)?.id ||
				next[0]?.id ||
				"",
		);
	};

	return (
		<div className="container-fluid px-0">
			<div className="row">
				<Globalcontent classList="col-lg-8">
					{error && (
						<div className="alert alert-danger" role="alert">
							{error}
						</div>
					)}

					{lease?.status === "past_due" && (
						<div className="alert alert-danger" role="alert">
							{lease?.lastPaymentError ||
								"The last rent payment did not go through. Switch to another card and it will be tried again."}
						</div>
					)}

					{lease?.cancelAtPeriodEnd && lease?.currentPeriodEnd && (
						<div className="alert alert-warning" role="alert">
							This lease ends on&nbsp;
							<LocalDate value={lease.currentPeriodEnd} />. No further rent is
							taken after that.
						</div>
					)}

					<div className="card border border-1 mb-4">
						<div className="card-header">
							Card&nbsp;the&nbsp;rent&nbsp;comes&nbsp;from
						</div>
						<div className="card-body">
							<CardsOnFile
								initialCards={savedCards}
								initialDefaultId={defaultPaymentMethodId}
								selectedId={selectedId}
								onSelect={setSelectedId}
								onCardsChange={handleCardsChange}
								disabled={Boolean(busy)}
							/>
							{cardChanged && (
								<button
									type="button"
									className="btn btn-light btn-sm text-uppercase mt-3"
									onClick={changeCard}
									disabled={Boolean(busy)}
								>
									{busy === "card"
										? "Switching..."
										: "Charge rent to this card"}
								</button>
							)}
						</div>
					</div>

					<div className="card border border-1 mb-4">
						<div className="card-header">Rent&nbsp;paid</div>
						<div className="card-body">
							{payments.length > 0 ? (
								<ul className="list-unstyled mb-0">
									{payments.map((payment) => (
										<li
											key={payment.stripeInvoiceId || payment._id}
											className="d-flex flex-wrap gap-2 justify-content-between border-bottom py-2"
										>
											<span>
												<LocalDate
													value={payment.paidAt || payment.createdAt}
												/>
												{payment.status === "failed" && (
													<>
														<br />
														<span className="text-danger small">
															{payment.failureMessage || "Payment failed"}
														</span>
													</>
												)}
											</span>
											<span className="text-nowrap">
												{stripeCurrencyFormatter(payment.amountInCents)}
												<span
													className={`badge ms-2 ${
														payment.status === "paid"
															? "bg-success"
															: "bg-danger"
													}`}
												>
													{payment.status}
												</span>
											</span>
										</li>
									))}
								</ul>
							) : (
								<p className="mb-0">No rent has been taken yet.</p>
							)}
						</div>
					</div>

					{lease?.isLive && (
						<div className="card border border-1 mb-4">
							<div className="card-header">Ending&nbsp;this&nbsp;lease</div>
							<div className="card-body">
								{lease?.cancelAtPeriodEnd ? (
									<>
										<p>
											You have handed this property back. Changing your mind
											keeps the lease, and the rent, running as before.
										</p>
										<button
											type="button"
											className="btn btn-light btn-sm text-uppercase"
											onClick={resume}
											disabled={Boolean(busy)}
										>
											{busy === "resume" ? "Keeping..." : "Keep renting"}
										</button>
									</>
								) : confirmingCancel ? (
									<>
										<p>
											You keep the property until the month you have already
											paid for is up, and no rent is taken after that.
										</p>
										<label htmlFor="reason" className="form-label">
											Why are you leaving? Optional
										</label>
										<textarea
											id="reason"
											className="form-control mb-3"
											rows={3}
											maxLength={500}
											value={reason}
											onChange={(e) => setReason(e.target.value)}
											disabled={Boolean(busy)}
										/>
										<div className="d-flex flex-wrap gap-2">
											<button
												type="button"
												className="btn btn-danger btn-sm text-uppercase"
												onClick={cancel}
												disabled={Boolean(busy)}
											>
												{busy === "cancel" ? "Ending..." : "End the lease"}
											</button>
											<button
												type="button"
												className="btn btn-secondary btn-sm text-uppercase"
												onClick={() => setConfirmingCancel(false)}
												disabled={Boolean(busy)}
											>
												Keep it
											</button>
										</div>
									</>
								) : (
									<button
										type="button"
										className="btn btn-secondary btn-sm text-uppercase"
										onClick={() => setConfirmingCancel(true)}
										disabled={Boolean(busy)}
									>
										Hand the property back
									</button>
								)}
							</div>
						</div>
					)}
				</Globalcontent>

				<Globalsidebar>
					<div className="card border border-1 mb-4">
						<div className="card-body">
							<span className={`badge ${badge.tone} mb-3`}>{badge.label}</span>
							<ul className="list-unstyled mb-0">
								<Row label="Rent">
									{lease?.summary?.rent?.inHumanFormat}&nbsp;/&nbsp;month
								</Row>
								<Row label="Deposit">
									{lease?.summary?.deposit?.inCentsFormat > 0
										? lease.summary.deposit.inHumanFormat
										: "None"}
								</Row>
								<Row label="Term">
									{lease?.leaseTermMonths > 0
										? `${lease.leaseTermMonths} months`
										: "Month to month"}
								</Row>
								<Row label="Started">
									<LocalDate value={lease?.startsAt || lease?.createdAt} />
								</Row>
								{lease?.nextPaymentAt && (
									<Row label="Next rent">
										<LocalDate value={lease.nextPaymentAt} />
									</Row>
								)}
								<Row label="Paid so far">
									{lease?.summary?.totalPaid?.inHumanFormat}
								</Row>
								<Row label="Payments">{lease?.paymentCount || 0}</Row>
							</ul>
						</div>
					</div>

					<div className="card border border-1 mb-4">
						<div className="card-body d-grid gap-2">
							{lease?.resourceId?._id && (
								<Link
									href={`/realestate/${lease.resourceId._id}/${lease.resourceId.slug}`}
									className="btn btn-secondary btn-sm text-uppercase"
								>
									View the listing
								</Link>
							)}
							<Link
								href={basePath}
								className="btn btn-secondary btn-sm text-uppercase"
							>
								All my leases
							</Link>
							<Link
								href={{
									pathname: `/dashboard/invoices`,
									query: { lease: lease?._id },
								}}
								className="btn btn-secondary btn-sm text-uppercase"
							>
								Rent invoices
							</Link>
						</div>
					</div>
				</Globalsidebar>
			</div>
		</div>
	);
};

export default LeaseDetail;
