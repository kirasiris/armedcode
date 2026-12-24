"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Elements } from "@stripe/react-stripe-js";
import { loadStripe } from "@stripe/stripe-js";
import { stripeCurrencyFormatter } from "befree-utilities";
import { toast } from "react-toastify";
import Globalcontent from "@/layout/content";
import Globalsidebar from "@/layout/sidebar";
import OrderSummary from "@/components/checkout/ordersummary";
import PaymentForm from "@/components/checkout/paymentform";
import { useStoreCart } from "@/context/cartcontext";
import {
	confirmCheckout,
	createCheckoutIntent,
	quoteCart,
	validateCouponCode,
} from "@/helpers/storeapi";

// The project stores the publishable key under this name. The correctly named
// variable wins when it is set
const publishableKey =
	process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ||
	process.env.NEXT_PUBLIC_STRIPE_SECRET_KEY;

// loadStripe is called once for the whole app, never inside render
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

const emptyAddress = {
	name: "",
	line1: "",
	line2: "",
	city: "",
	state: "",
	postal_code: "",
	country: "US",
};

const AddressFields = ({ prefix = "", value = {}, onChange = () => {} }) => (
	<div className="row">
		<div className="col-md-12 mb-3">
			<label htmlFor={`${prefix}-name`} className="form-label">
				Full&nbsp;name
			</label>
			<input
				id={`${prefix}-name`}
				name={`${prefix}-name`}
				type="text"
				autoComplete="name"
				className="form-control text-bg-dark"
				value={value.name}
				onChange={(e) => onChange({ ...value, name: e.target.value })}
			/>
		</div>
		<div className="col-md-12 mb-3">
			<label htmlFor={`${prefix}-line1`} className="form-label">
				Address
			</label>
			<input
				id={`${prefix}-line1`}
				name={`${prefix}-line1`}
				type="text"
				autoComplete="address-line1"
				className="form-control text-bg-dark"
				required
				value={value.line1}
				onChange={(e) => onChange({ ...value, line1: e.target.value })}
			/>
		</div>
		<div className="col-md-12 mb-3">
			<label htmlFor={`${prefix}-line2`} className="form-label">
				Apartment,&nbsp;suite&nbsp;(optional)
			</label>
			<input
				id={`${prefix}-line2`}
				name={`${prefix}-line2`}
				type="text"
				autoComplete="address-line2"
				className="form-control text-bg-dark"
				value={value.line2}
				onChange={(e) => onChange({ ...value, line2: e.target.value })}
			/>
		</div>
		<div className="col-md-6 mb-3">
			<label htmlFor={`${prefix}-city`} className="form-label">
				City
			</label>
			<input
				id={`${prefix}-city`}
				name={`${prefix}-city`}
				type="text"
				autoComplete="address-level2"
				className="form-control text-bg-dark"
				required
				value={value.city}
				onChange={(e) => onChange({ ...value, city: e.target.value })}
			/>
		</div>
		<div className="col-md-3 mb-3">
			<label htmlFor={`${prefix}-state`} className="form-label">
				State
			</label>
			<input
				id={`${prefix}-state`}
				name={`${prefix}-state`}
				type="text"
				autoComplete="address-level1"
				className="form-control text-bg-dark"
				required
				value={value.state}
				onChange={(e) => onChange({ ...value, state: e.target.value })}
			/>
		</div>
		<div className="col-md-3 mb-3">
			<label htmlFor={`${prefix}-postal`} className="form-label">
				ZIP
			</label>
			<input
				id={`${prefix}-postal`}
				name={`${prefix}-postal`}
				type="text"
				autoComplete="postal-code"
				className="form-control text-bg-dark"
				required
				value={value.postal_code}
				onChange={(e) => onChange({ ...value, postal_code: e.target.value })}
			/>
		</div>
	</div>
);

const CheckoutClient = ({ auth = {}, returnOrigin = "" }) => {
	const router = useRouter();
	const {
		items,
		loading: cartLoading,
		guestToken,
		getCartSubtotal,
		getItemFee,
		getTotalCartCost,
		getCheckoutItems,
	} = useStoreCart();

	const isOnline = auth?.data?.isOnline === true;

	const [email, setEmail] = useState(auth?.data?.email || "");
	const [phoneNumber, setPhoneNumber] = useState(auth?.data?.phoneNumber || "");
	const [shippingAddress, setShippingAddress] = useState(emptyAddress);
	const [billingSame, setBillingSame] = useState(true);
	const [billingAddress, setBillingAddress] = useState(emptyAddress);
	const [notes, setNotes] = useState("");

	const [couponInput, setCouponInput] = useState("");
	const [appliedCoupon, setAppliedCoupon] = useState("");
	const [couponChecking, setCouponChecking] = useState(false);
	// Why the code the buyer just typed was turned down. Cleared the moment a
	// code is accepted or removed, so it never outlives the attempt it describes
	const [couponNotice, setCouponNotice] = useState("");

	// Both of these remember which basket they belong to, so a changed cart
	// invalidates the old price and the old payment without an effect that
	// writes state back on every render
	const [quote, setQuote] = useState({
		key: "",
		summary: null,
		discountError: "",
	});
	const [payment, setPayment] = useState({
		key: "",
		clientSecret: "",
		orderId: "",
	});

	const [preparing, setPreparing] = useState(false);
	const [formError, setFormError] = useState("");

	const mountedRef = useRef(true);

	useEffect(() => {
		mountedRef.current = true;

		return () => {
			mountedRef.current = false;
		};
	}, []);

	const checkoutItems = useMemo(() => getCheckoutItems(), [getCheckoutItems]);

	const basketKey = useMemo(
		() =>
			`${checkoutItems
				.map((item) => `${item.resourceId}:${item.quantity}`)
				.join("|")}::${appliedCoupon}`,
		[checkoutItems, appliedCoupon],
	);

	const quoted = quote.key === basketKey;
	const summary = quoted ? quote.summary : null;
	// A code the API has already turned down wins over the quote's own reason:
	// the quote is still priced without it and would only repeat itself
	const couponError = couponNotice || (quoted ? quote.discountError : "");
	const clientSecret = payment.key === basketKey ? payment.clientSecret : "";

	// Re-price whenever the basket or the code changes. The API is the only
	// thing that decides what anything costs
	useEffect(() => {
		if (cartLoading || checkoutItems.length === 0) return;

		let cancelled = false;

		// Deliberately not keyed on the email field: the eligibility of a
		// customer specific code is settled again when the intent is created
		quoteCart({ items: checkoutItems, couponCode: appliedCoupon }).then(
			(res) => {
				if (cancelled || !mountedRef.current || !res?.success) return;

				setQuote({
					key: basketKey,
					summary: res.data.summary,
					discountError: res.data.discountError || "",
				});
			},
		);

		return () => {
			cancelled = true;
		};
	}, [cartLoading, checkoutItems, appliedCoupon, basketKey]);

	/**
	 * Check the code against this basket before holding on to it, so a typo or
	 * an expired code says so straight away instead of quietly pricing the
	 * order unchanged. The API is still the one that applies it: the intent
	 * resolves the code again, and nothing here decides what anything costs
	 */
	const applyCoupon = async (e) => {
		e.preventDefault();

		const code = couponInput.trim().toUpperCase();

		if (!code || couponChecking) return;

		setCouponChecking(true);
		setCouponNotice("");

		const res = await validateCouponCode({
			items: checkoutItems,
			couponCode: code,
			email: email.trim(),
		});

		if (!mountedRef.current) return;

		setCouponChecking(false);

		// A code that exists but cannot be used here comes back as
		// `success: false` with the reason, which is what the buyer needs
		if (!res?.success) {
			setCouponNotice(
				res?.message || res?.error?.message || "That code could not be applied",
			);
			return;
		}

		setCouponInput(code);
		setAppliedCoupon(code);
	};

	const removeCoupon = () => {
		setCouponInput("");
		setAppliedCoupon("");
		setCouponNotice("");
	};

	const startPayment = async (e) => {
		e.preventDefault();
		setFormError("");

		if (checkoutItems.length === 0) {
			setFormError("Your cart is empty");
			return;
		}

		setPreparing(true);

		const res = await createCheckoutIntent({
			items: checkoutItems,
			couponCode: appliedCoupon,
			email: email.trim(),
			phoneNumber: phoneNumber.trim(),
			shippingAddress,
			billingAddress: billingSame ? shippingAddress : billingAddress,
			notes,
			// Reuses the order already raised for this basket instead of
			// leaving a trail of abandoned ones behind
			orderId: payment.orderId,
			guestToken,
		});

		if (!mountedRef.current) return;

		setPreparing(false);

		if (!res?.success) {
			const text =
				res?.message ||
				res?.error?.message ||
				"We could not start that payment";
			setFormError(text);
			toast.error(text);
			return;
		}

		setPayment({
			key: basketKey,
			clientSecret: res.data.clientSecret,
			orderId: res.data.orderId,
		});

		setQuote({
			key: basketKey,
			summary: res.data.summary,
			discountError: res.data.discountError || "",
		});
	};

	const handlePaid = useCallback(
		async (paidOrderId) => {
			const res = await confirmCheckout({
				orderId: paidOrderId,
				email: email.trim(),
				guestToken,
			});

			const number = res?.data?.orderNumber || "";

			toast.success("Thank you, your order is in");

			// The cart itself is emptied by the confirmation page once it has the
			// order on screen, so a failed redirect never loses the basket
			router.push(
				`/checkout/complete?orderId=${paidOrderId}&orderNumber=${encodeURIComponent(
					number,
				)}`,
			);
		},
		[email, guestToken, router],
	);

	if (!publishableKey) {
		return (
			<div className="alert alert-danger" role="alert">
				Payments are not configured yet. Set NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY
				and try again.
			</div>
		);
	}

	if (!cartLoading && items.length === 0) {
		return (
			<div className="border border-1 my-border-color rounded-1 text-center p-5">
				<i aria-hidden className="fa-solid fa-cart-shopping fa-5x mb-3" />
				<p>Your cart is empty</p>
				<Link href="/store" className="btn btn-light btn-sm text-uppercase">
					Browse the store
				</Link>
			</div>
		);
	}

	return (
		<div className="row">
			<Globalcontent classList="col-lg-8">
				{!isOnline && (
					<div className="card border border-1 my-border-color bg-black text-bg-dark mb-4">
						<div className="card-body d-flex flex-wrap gap-2 justify-content-between align-items-center">
							<span className="text-secondary">
								Checking out as a guest. Your receipt and order number go to the
								email below.
							</span>
							<Link
								href={{
									pathname: `/auth/login`,
									query: { returnpage: `/checkout` },
								}}
								className="btn btn-secondary btn-sm text-uppercase"
							>
								Sign in instead
							</Link>
						</div>
					</div>
				)}

				<div className="card border border-1 my-border-color bg-black text-bg-dark mb-4">
					<div className="card-header">Contact</div>
					<div className="card-body">
						<div className="row">
							<div className="col-md-7 mb-3">
								<label htmlFor="email" className="form-label">
									Email
								</label>
								<input
									id="email"
									name="email"
									type="email"
									autoComplete="email"
									className="form-control text-bg-dark"
									required
									readOnly={isOnline && Boolean(auth?.data?.email)}
									value={email}
									onChange={(e) => setEmail(e.target.value)}
								/>
							</div>
							<div className="col-md-5 mb-3">
								<label htmlFor="phoneNumber" className="form-label">
									Phone&nbsp;(optional)
								</label>
								<input
									id="phoneNumber"
									name="phoneNumber"
									type="tel"
									autoComplete="tel"
									className="form-control text-bg-dark"
									value={phoneNumber}
									onChange={(e) => setPhoneNumber(e.target.value)}
								/>
							</div>
						</div>
					</div>
				</div>

				<div className="card border border-1 my-border-color bg-black text-bg-dark mb-4">
					<div className="card-header">Shipping&nbsp;address</div>
					<div className="card-body">
						<AddressFields
							prefix="shipping"
							value={shippingAddress}
							onChange={setShippingAddress}
						/>
						<div className="form-check">
							<input
								id="billingSame"
								name="billingSame"
								type="checkbox"
								className="form-check-input"
								checked={billingSame}
								onChange={(e) => setBillingSame(e.target.checked)}
							/>
							<label htmlFor="billingSame" className="form-check-label">
								Billing address is the same
							</label>
						</div>
					</div>
				</div>

				{!billingSame && (
					<div className="card border border-1 my-border-color bg-black text-bg-dark mb-4">
						<div className="card-header">Billing&nbsp;address</div>
						<div className="card-body">
							<AddressFields
								prefix="billing"
								value={billingAddress}
								onChange={setBillingAddress}
							/>
						</div>
					</div>
				)}

				<div className="card border border-1 my-border-color bg-black text-bg-dark mb-4">
					<div className="card-header">Payment</div>
					<div className="card-body">
						{clientSecret ? (
							<Elements
								stripe={stripePromise}
								options={{
									clientSecret,
									appearance: { theme: "night", labels: "floating" },
								}}
							>
								<PaymentForm
									orderId={payment.orderId}
									email={email}
									returnUrl={`${returnOrigin}/checkout/complete?orderId=${payment.orderId}`}
									totalInHumanFormat={
										summary?.total?.inHumanFormat ||
										stripeCurrencyFormatter(getTotalCartCost())
									}
									onPaid={handlePaid}
									onBack={() => setPayment((prev) => ({ ...prev, key: "" }))}
								/>
							</Elements>
						) : (
							<form onSubmit={startPayment}>
								<label htmlFor="notes" className="form-label">
									Order&nbsp;notes&nbsp;(optional)
								</label>
								<textarea
									id="notes"
									name="notes"
									rows={3}
									maxLength={500}
									className="form-control text-bg-dark mb-3"
									value={notes}
									onChange={(e) => setNotes(e.target.value)}
								/>
								{formError && (
									<div className="alert alert-danger" role="alert">
										{formError}
									</div>
								)}
								<button
									type="submit"
									className="btn btn-light btn-sm w-100 text-uppercase"
									disabled={preparing || !quoted}
								>
									{preparing ? "Preparing..." : "Continue to payment"}
								</button>
							</form>
						)}
					</div>
				</div>
			</Globalcontent>

			<Globalsidebar>
				<OrderSummary
					summary={summary}
					loading={cartLoading || (checkoutItems.length > 0 && !quoted)}
					fallback={{
						subtotal: getCartSubtotal(),
						fee: getItemFee(),
						total: getTotalCartCost(),
					}}
				>
					{appliedCoupon ? (
						<div className="d-flex justify-content-between align-items-center gap-2">
							<span>
								Code&nbsp;<strong>{appliedCoupon}</strong>
								<br />
								<span className="text-secondary small">
									{summary?.discount?.inCentsFormat > 0
										? `Takes ${summary.discount.inHumanFormat} off`
										: "Applied"}
								</span>
							</span>
							<button
								type="button"
								className="btn btn-secondary btn-sm"
								onClick={removeCoupon}
							>
								Remove
							</button>
						</div>
					) : (
						<form onSubmit={applyCoupon}>
							<label htmlFor="couponCode" className="form-label">
								Promo&nbsp;code
							</label>
							<div className="d-flex gap-2">
								<input
									id="couponCode"
									name="couponCode"
									type="text"
									className="form-control text-bg-dark"
									placeholder="SAVE10"
									value={couponInput}
									onChange={(e) => {
										setCouponInput(e.target.value);
										setCouponNotice("");
									}}
								/>
								<button
									type="submit"
									className="btn btn-light btn-sm text-nowrap"
									disabled={couponChecking || !couponInput.trim()}
								>
									{couponChecking ? "Checking..." : "Apply"}
								</button>
							</div>
						</form>
					)}
					{couponError && (
						<p className="text-danger small mt-2 mb-0">{couponError}</p>
					)}
				</OrderSummary>

				<div className="card border border-1 my-border-color bg-black text-bg-dark mb-4">
					<div className="card-body">
						<Link
							href="/cart"
							className="btn btn-secondary btn-sm w-100 text-uppercase"
						>
							Back to cart
						</Link>
					</div>
				</div>
			</Globalsidebar>
		</div>
	);
};

export default CheckoutClient;
