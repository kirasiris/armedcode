"use client";
import { useId, useMemo, useState } from "react";
import Modal from "react-bootstrap/Modal";
import { stripeCurrencyFormatter } from "befree-utilities";
import LocalDate from "@/components/global/localdate";
import { useConfirmAction } from "@/components/global/actionfeedback";
import { refundMyOrder, requestGuestRefund } from "@/helpers/storeapi";

/**
 * Asks for the money back, for the whole order or for a few of its lines.
 *
 * Which endpoint runs depends on who is asking: a signed in buyer goes through
 * the protected route, a guest proves themselves with the order number and the
 * email the receipt went to. Neither sends an amount, and neither decides
 * whether the three day window is still open: the API does both. All that
 * travels is which items go back and how many of each
 */
const RefundModal = ({
	object = {},
	guestEmail = "",
	onRefunded = () => {},
}) => {
	const titleId = useId();
	const reasonId = useId();
	const choiceName = useId();

	// Lines with units still on them. Anything already refunded is not offered
	const refundable = useMemo(
		() =>
			(object?.items || []).filter(
				(item) => (item?.quantity || 0) - (item?.refundedQuantity || 0) > 0,
			),
		[object?.items],
	);

	const [whole, setWhole] = useState(true);
	const [quantities, setQuantities] = useState({});
	const [reason, setReason] = useState("");

	const unitsLeft = (item) =>
		Math.max((item?.quantity || 0) - (item?.refundedQuantity || 0), 0);

	const chosenFor = (item) => Number(quantities[`${item?._id}`] || 0);

	// Only a guide: the API prices the lines itself when the request lands
	const estimateInCents = refundable.reduce(
		(sum, item) => sum + chosenFor(item) * (item?.priceInCents || 0),
		0,
	);

	const chosenLines = refundable
		.filter((item) => chosenFor(item) > 0)
		.map((item) => ({ item: item._id, quantity: chosenFor(item) }));

	const nothingChosen = !whole && chosenLines.length === 0;

	const { show, pending, error, bodyRef, open, close, confirm, handleExited } =
		useConfirmAction({
			action: () =>
				guestEmail
					? requestGuestRefund({
							orderNumber: object?.orderNumber,
							email: guestEmail,
							reason,
							items: whole ? [] : chosenLines,
						})
					: refundMyOrder(object?._id, reason, whole ? [] : chosenLines),
			failText: "We could not refund that order. Please try again.",
			onSuccess: (res) => onRefunded(res?.data),
		});

	const endsAt = object?.refundWindowEndsAt;
	const leftInHuman =
		object?.summary?.refundable?.inHumanFormat ||
		object?.summary?.total?.inHumanFormat;
	const alreadyBack = object?.summary?.refunded?.inCentsFormat || 0;

	const setQuantity = (item, value) =>
		setQuantities((current) => ({
			...current,
			[`${item?._id}`]: Math.min(
				Math.max(Number(value) || 0, 0),
				unitsLeft(item),
			),
		}));

	return (
		<>
			<button
				type="button"
				className="btn btn-outline-light btn-sm mt-3"
				onClick={open}
			>
				<i className="fa-solid fa-rotate-left align-middle me-1" aria-hidden />
				Request&nbsp;a&nbsp;refund
			</button>
			<Modal
				show={show}
				onHide={close}
				onExited={handleExited}
				backdrop={pending ? "static" : true}
				keyboard={!pending}
				animation
				aria-labelledby={titleId}
			>
				<Modal.Header closeButton>
					<div className="modal-title h5" id={titleId}>
						Refund&nbsp;{object?.orderNumber}
					</div>
				</Modal.Header>
				<div className="modal-body" ref={bodyRef}>
					{alreadyBack > 0 && (
						<p className="text-secondary small">
							{stripeCurrencyFormatter(alreadyBack)}
							&nbsp;of this order has already gone back.
						</p>
					)}
					<fieldset className="mb-3" disabled={pending}>
						<legend className="form-label h6">What goes back?</legend>
						<div className="form-check">
							<input
								className="form-check-input"
								type="radio"
								name={choiceName}
								id={`${choiceName}-whole`}
								checked={whole}
								onChange={() => setWhole(true)}
							/>
							<label
								className="form-check-label"
								htmlFor={`${choiceName}-whole`}
							>
								Everything left on this order&nbsp;
								<strong>{leftInHuman}</strong>
							</label>
						</div>
						{refundable.length > 1 && (
							<div className="form-check">
								<input
									className="form-check-input"
									type="radio"
									name={choiceName}
									id={`${choiceName}-some`}
									checked={!whole}
									onChange={() => setWhole(false)}
								/>
								<label
									className="form-check-label"
									htmlFor={`${choiceName}-some`}
								>
									Only some of the items
								</label>
							</div>
						)}
					</fieldset>

					{!whole && (
						<ul className="list-group list-group-flush mb-3">
							{refundable.map((item) => (
								<li
									key={`${item?._id}`}
									className="list-group-item bg-transparent text-bg-dark d-flex justify-content-between align-items-center gap-3 px-0"
								>
									<span>
										{item?.title}
										<span className="text-secondary d-block small">
											{stripeCurrencyFormatter(item?.priceInCents || 0)}
											&nbsp;each &middot; {unitsLeft(item)}&nbsp;left
										</span>
									</span>
									<span className="d-flex align-items-center gap-2">
										<label
											className="visually-hidden"
											htmlFor={`${choiceName}-qty-${item?._id}`}
										>
											How many {item?.title} go back
										</label>
										<input
											id={`${choiceName}-qty-${item?._id}`}
											type="number"
											className="form-control form-control-sm"
											style={{ width: "5rem" }}
											min={0}
											max={unitsLeft(item)}
											step={1}
											value={chosenFor(item)}
											onChange={(e) => setQuantity(item, e.target.value)}
											disabled={pending}
										/>
									</span>
								</li>
							))}
						</ul>
					)}

					<p>
						{whole ? (
							<>
								The&nbsp;<strong>{leftInHuman}</strong>&nbsp;left on this order
								goes back to the card you paid with.
							</>
						) : (
							<>
								About&nbsp;
								<strong>{stripeCurrencyFormatter(estimateInCents)}</strong>
								&nbsp;goes back to the card you paid with, plus the share of tax
								and shipping those items carried.
							</>
						)}
						&nbsp;Your bank usually takes a few business days to show it.
					</p>
					{endsAt && (
						<p className="text-secondary small">
							You can do this until&nbsp;
							<LocalDate value={endsAt} />.
						</p>
					)}
					<label htmlFor={reasonId} className="form-label">
						Why are you sending it back?&nbsp;
						<span className="text-secondary">(optional)</span>
					</label>
					<textarea
						id={reasonId}
						name="reason"
						className="form-control"
						rows={3}
						maxLength={500}
						value={reason}
						onChange={(e) => setReason(e.target.value)}
						disabled={pending}
					/>
					{error && (
						<div
							className="alert alert-danger py-2 px-3 mt-3 mb-0 small"
							role="alert"
						>
							{error}
						</div>
					)}
				</div>
				<div className="modal-footer">
					<button
						type="button"
						className="btn btn-secondary btn-sm"
						onClick={close}
						disabled={pending}
					>
						Keep my order
					</button>
					<button
						type="button"
						className="btn btn-danger btn-sm"
						onClick={confirm}
						disabled={pending || nothingChosen}
					>
						{pending ? (
							<>
								<span
									className="spinner-border spinner-border-sm me-1"
									aria-hidden="true"
								/>
								Refunding...
							</>
						) : error ? (
							"Try again"
						) : whole ? (
							"Refund my order"
						) : (
							"Refund these items"
						)}
					</button>
				</div>
			</Modal>
		</>
	);
};

export default RefundModal;
