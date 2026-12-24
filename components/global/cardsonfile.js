"use client";
import { useState } from "react";
import {
	Elements,
	PaymentElement,
	useElements,
	useStripe,
} from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { toast } from "react-toastify";
import {
	createCardSetupIntent,
	getMyPaymentMethods,
	removeMyCard,
	setMyDefaultCard,
} from "@/helpers/storeapi";
import { isFailure } from "@/helpers/actionhelpers";
import {
	actionMessage,
	useIsMounted,
} from "@/components/global/actionfeedback";

// The project stores the publishable key under this name. The correctly named
// variable wins when it is set
const publishableKey =
	process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ||
	process.env.NEXT_PUBLIC_STRIPE_SECRET_KEY;

// loadStripe is called once for the whole app, never inside render
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

/**
 * Saving a card without charging it. Stripe's Payment Element renders in an
 * iframe Stripe serves, so the number never reaches this app: the browser
 * confirms it against a setup intent the API made, and all that comes back
 * is an id. Nothing is taken here, which is why there is nowhere to redirect
 * to and `if_required` is enough.
 */
const AddCardForm = ({ onSaved = () => {}, onCancel = () => {} }) => {
	const stripe = useStripe();
	const elements = useElements();
	const isMountedRef = useIsMounted();

	const [saving, setSaving] = useState(false);
	const [message, setMessage] = useState("");

	const handleSubmit = async (e) => {
		e.preventDefault();

		if (!stripe || !elements || saving) return;

		setSaving(true);
		setMessage("");

		const { error, setupIntent } = await stripe.confirmSetup({
			elements,
			redirect: "if_required",
		});

		if (!isMountedRef.current) return;

		setSaving(false);

		if (error) {
			setMessage(error.message || "That card could not be saved");
			return;
		}

		if (setupIntent?.status === "succeeded") {
			onSaved(setupIntent.payment_method);
			return;
		}

		setMessage("That card still needs confirming with your bank");
	};

	return (
		<form onSubmit={handleSubmit}>
			<PaymentElement />
			{message && (
				<div className="alert alert-danger mt-3" role="alert">
					{message}
				</div>
			)}
			<div className="d-flex flex-wrap gap-2 mt-3">
				<button
					type="submit"
					className="btn btn-light btn-sm text-uppercase"
					disabled={!stripe || saving}
				>
					{saving ? "Saving..." : "Save this card"}
				</button>
				<button
					type="button"
					className="btn btn-secondary btn-sm text-uppercase"
					onClick={onCancel}
					disabled={saving}
				>
					Cancel
				</button>
			</div>
		</form>
	);
};

const cardLabel = (card = {}) =>
	`${card.brand ? card.brand.toUpperCase() : "Card"} ending ${card.last4 || "----"}`;

/**
 * Every card this account has saved, and the way to add another.
 *
 * Owns the list itself and hands it back up after anything changes, so a
 * parent that cares which card is picked never has to re-read it from an
 * effect. Nothing here decides what gets charged: the API resolves the card
 * again by id whenever money moves.
 */
const CardsOnFile = ({
	initialCards = [],
	initialDefaultId = "",
	selectedId = "",
	onSelect = null,
	onCardsChange = () => {},
	manage = true,
	disabled = false,
}) => {
	const isMountedRef = useIsMounted();

	const [cards, setCards] = useState(initialCards);
	const [defaultId, setDefaultId] = useState(initialDefaultId);
	const [clientSecret, setClientSecret] = useState("");
	const [starting, setStarting] = useState(false);
	const [busyId, setBusyId] = useState("");
	const [confirmingId, setConfirmingId] = useState("");
	const [error, setError] = useState("");

	/**
	 * Re-read the cards after a change and tell the parent. Called from event
	 * handlers only, never from an effect, so there is no render loop to have
	 */
	const refresh = async (preferredId = "") => {
		const res = await getMyPaymentMethods();

		if (!isMountedRef.current) return;

		const next = res?.data || [];
		const nextDefaultId = res?.defaultPaymentMethodId || "";

		setCards(next);
		setDefaultId(nextDefaultId);
		onCardsChange(next, nextDefaultId, preferredId);
	};

	const startAddingCard = async () => {
		if (starting) return;

		setStarting(true);
		setError("");

		const res = await createCardSetupIntent();

		if (!isMountedRef.current) return;

		setStarting(false);

		if (isFailure(res) || !res?.data?.clientSecret) {
			setError(actionMessage(res, "We could not start saving a card"));
			return;
		}

		setClientSecret(res.data.clientSecret);
	};

	const handleSaved = async (paymentMethodId) => {
		setClientSecret("");
		toast.success("Card saved");
		await refresh(paymentMethodId);
	};

	const makeDefault = async (card) => {
		if (busyId) return;

		setBusyId(card.id);
		setError("");

		const res = await setMyDefaultCard(card.id);

		if (!isMountedRef.current) return;

		setBusyId("");

		if (isFailure(res)) {
			setError(actionMessage(res, "We could not change your default card"));
			return;
		}

		await refresh(card.id);
	};

	const remove = async (card) => {
		if (busyId) return;

		setBusyId(card.id);
		setError("");

		const res = await removeMyCard(card.id);

		if (!isMountedRef.current) return;

		setBusyId("");
		setConfirmingId("");

		if (isFailure(res)) {
			setError(actionMessage(res, "We could not remove that card"));
			return;
		}

		toast.success("Card removed");
		await refresh();
	};

	return (
		<>
			{cards.length > 0 ? (
				<ul className="list-unstyled mb-3">
					{cards.map((card) => (
						<li
							key={card.id}
							className="d-flex flex-wrap gap-2 justify-content-between align-items-center border-bottom my-border-color py-2"
						>
							<span className="d-flex align-items-center gap-2">
								{onSelect && (
									<input
										id={`card-${card.id}`}
										name="paymentMethodId"
										type="radio"
										className="form-check-input mt-0"
										value={card.id}
										checked={selectedId === card.id}
										onChange={() => onSelect(card.id)}
										disabled={disabled || busyId === card.id}
									/>
								)}
								<label
									htmlFor={onSelect ? `card-${card.id}` : undefined}
									className="mb-0"
								>
									{cardLabel(card)}
									<br />
									<span className="text-secondary small">
										Expires&nbsp;
										{`${card.expMonth}`.padStart(2, "0")}/{card.expYear}
										{card.id === defaultId && <>&nbsp;&middot;&nbsp;Default</>}
									</span>
								</label>
							</span>
							{manage && (
								<span className="d-flex flex-wrap gap-2">
									{card.id !== defaultId && (
										<button
											type="button"
											className="btn btn-secondary btn-sm"
											onClick={() => makeDefault(card)}
											disabled={disabled || Boolean(busyId)}
										>
											{busyId === card.id ? "Saving..." : "Make default"}
										</button>
									)}
									{confirmingId === card.id ? (
										<>
											<button
												type="button"
												className="btn btn-danger btn-sm"
												onClick={() => remove(card)}
												disabled={disabled || Boolean(busyId)}
											>
												{busyId === card.id ? "Removing..." : "Really remove"}
											</button>
											<button
												type="button"
												className="btn btn-secondary btn-sm"
												onClick={() => setConfirmingId("")}
												disabled={Boolean(busyId)}
											>
												Keep
											</button>
										</>
									) : (
										<button
											type="button"
											className="btn btn-secondary btn-sm"
											onClick={() => setConfirmingId(card.id)}
											disabled={disabled || Boolean(busyId)}
										>
											Remove
										</button>
									)}
								</span>
							)}
						</li>
					))}
				</ul>
			) : (
				<p className="text-secondary">
					You have no card saved yet. Rent is taken every month, so a lease
					needs one.
				</p>
			)}

			{error && (
				<div className="alert alert-danger" role="alert">
					{error}
				</div>
			)}

			{/* Only adding a card needs Stripe.js. Picking one, or dropping one,
			    goes through the API, so a missing key never hides what is
			    already saved */}
			{!publishableKey ? (
				<div className="alert alert-warning mb-0" role="alert">
					New cards cannot be added until NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY is
					set.
				</div>
			) : clientSecret ? (
				<Elements
					stripe={stripePromise}
					options={{
						clientSecret,
						appearance: { theme: "night", labels: "floating" },
					}}
				>
					<AddCardForm
						onSaved={handleSaved}
						onCancel={() => setClientSecret("")}
					/>
				</Elements>
			) : (
				<button
					type="button"
					className="btn btn-secondary btn-sm text-uppercase"
					onClick={startAddingCard}
					disabled={disabled || starting}
				>
					{starting ? "Opening..." : "Add a card"}
				</button>
			)}
		</>
	);
};

export default CardsOnFile;
