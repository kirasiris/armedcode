"use client";
import { useEffect, useRef, useState } from "react";
import {
	PaymentElement,
	useElements,
	useStripe,
} from "@stripe/react-stripe-js";
import { toast } from "react-toastify";

/**
 * Card entry. The number never touches this app: Stripe's Payment Element
 * renders in an iframe served by Stripe and the browser confirms the payment
 * against the client secret the API created for this order.
 */
const PaymentForm = ({
	orderId = "",
	email = "",
	returnUrl = "",
	totalInHumanFormat = "",
	onPaid = () => {},
	onBack = () => {},
}) => {
	const stripe = useStripe();
	const elements = useElements();

	const [submitting, setSubmitting] = useState(false);
	const [message, setMessage] = useState("");

	// A submit that resolves after the component is gone must not set state
	const mountedRef = useRef(true);

	useEffect(() => {
		mountedRef.current = true;

		return () => {
			mountedRef.current = false;
		};
	}, []);

	const safeSet = (setter, value) => {
		if (mountedRef.current) setter(value);
	};

	const handleSubmit = async (e) => {
		e.preventDefault();

		if (!stripe || !elements || submitting) return;

		setSubmitting(true);
		setMessage("");

		const { error, paymentIntent } = await stripe.confirmPayment({
			elements,
			confirmParams: {
				return_url: returnUrl,
				receipt_email: email || undefined,
			},
			// Cards finish here; anything that needs a bank page redirects away
			// and comes back to return_url
			redirect: "if_required",
		});

		if (error) {
			const text = error.message || "We could not take that payment";
			safeSet(setMessage, text);
			safeSet(setSubmitting, false);
			toast.error(text);
			return;
		}

		if (paymentIntent?.status === "succeeded") {
			await onPaid(orderId);
			safeSet(setSubmitting, false);
			return;
		}

		safeSet(
			setMessage,
			"Your payment is still processing, we will email you once it clears",
		);
		safeSet(setSubmitting, false);
	};

	return (
		<form onSubmit={handleSubmit}>
			<PaymentElement
				options={{
					layout: "tabs",
					defaultValues: { billingDetails: { email } },
				}}
			/>
			{message && (
				<div className="alert alert-danger mt-3" role="alert">
					{message}
				</div>
			)}
			<div className="d-flex gap-2 mt-4">
				<button
					type="button"
					className="btn btn-secondary btn-sm"
					onClick={onBack}
					disabled={submitting}
				>
					Back
				</button>
				<button
					type="submit"
					className="btn btn-light btn-sm flex-grow-1 text-uppercase"
					disabled={!stripe || !elements || submitting}
				>
					{submitting ? "Processing..." : `Pay ${totalInHumanFormat}`}
				</button>
			</div>
		</form>
	);
};

export default PaymentForm;
