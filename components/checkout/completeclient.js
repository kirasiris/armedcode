"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import Spinner from "react-bootstrap/Spinner";
import { stripeCurrencyFormatter } from "befree-utilities";
import { useStoreCart } from "@/context/cartcontext";
import { confirmCheckout } from "@/helpers/storeapi";

/**
 * Lands here both ways: straight after a card payment, and as the return_url
 * for payment methods that take the buyer to their bank. Either way it asks
 * the API what actually happened rather than trusting the query string
 */
const CompleteClient = ({ orderId = "", auth = {} }) => {
	const { guestToken, items, clearCart } = useStoreCart();

	const [result, setResult] = useState({
		status: "loading",
		order: null,
		message: "",
	});

	const mountedRef = useRef(true);
	// Confirming twice would be harmless on the API but pointless here
	const confirmedRef = useRef(false);

	useEffect(() => {
		mountedRef.current = true;

		return () => {
			mountedRef.current = false;
		};
	}, []);

	useEffect(() => {
		if (!orderId || confirmedRef.current) return;

		confirmedRef.current = true;

		confirmCheckout({ orderId, guestToken })
			.then((res) => {
				if (!mountedRef.current) return;

				if (!res?.success) {
					setResult({
						status: "pending",
						order: null,
						message:
							res?.message ||
							"That payment has not cleared yet. We will email you as soon as it does.",
					});
					return;
				}

				setResult({ status: "done", order: res.data, message: "" });
			})
			.catch(() => {
				if (!mountedRef.current) return;

				setResult({
					status: "error",
					order: null,
					message: "Something went wrong while confirming that order",
				});
			});
	}, [orderId, guestToken]);

	// A missing id needs no request, so it is read straight off the props
	const state = orderId ? result.status : "error";
	const order = result.order;
	const message = orderId
		? result.message
		: "We could not tell which order this was";

	// The basket is only emptied once the order is safely on screen
	useEffect(() => {
		if (state === "done" && items.length > 0) clearCart({ silent: true });
	}, [state, items.length, clearCart]);

	if (state === "loading") {
		return (
			<div className="d-flex justify-content-center py-5">
				<Spinner />
			</div>
		);
	}

	if (state !== "done") {
		return (
			<div className="border border-1 my-border-color rounded-1 text-center p-5">
				<i aria-hidden className="fa-solid fa-hourglass-half fa-4x mb-3" />
				<p>{message}</p>
				<Link href="/store" className="btn btn-light btn-sm text-uppercase">
					Back to the store
				</Link>
			</div>
		);
	}

	return (
		<div className="card border border-1 my-border-color bg-black text-bg-dark">
			<div className="card-body">
				<div className="text-center mb-4">
					<i
						aria-hidden
						className="fa-solid fa-circle-check fa-4x text-success mb-3"
					/>
					<h2 className="mb-1">Thank you</h2>
					<p className="text-secondary mb-0">
						Order&nbsp;<strong>{order?.orderNumber}</strong> is confirmed. A
						receipt is on its way to {order?.email}.
					</p>
					<p className="text-secondary small mb-0 mt-2">
						Changed your mind? You can refund this order yourself for the next{" "}
						{order?.refundWindowDays || 3}&nbsp;days
						{auth?.data?.isOnline
							? "."
							: ", using the order number and this email address."}
					</p>
				</div>

				<ul className="list-group list-group-flush mb-4">
					{order?.items?.map((item) => (
						<li
							key={`${item.resourceId}`}
							className="list-group-item bg-black text-bg-dark d-flex justify-content-between my-border-color"
						>
							<span>
								{item.title}
								<span className="text-secondary">&nbsp;x{item.quantity}</span>
							</span>
							<span className="text-nowrap">
								{item?.amount?.inHumanFormat ||
									stripeCurrencyFormatter(item?.amount?.inCentsFormat || 0)}
							</span>
						</li>
					))}
				</ul>

				<ul className="list-unstyled">
					<li className="d-flex justify-content-between py-1">
						<span className="text-secondary">Subtotal</span>
						<span>{order?.summary?.subtotal?.inHumanFormat}</span>
					</li>
					{order?.summary?.discount?.inCentsFormat > 0 && (
						<li className="d-flex justify-content-between py-1">
							<span className="text-secondary">Discount</span>
							<span>-{order.summary.discount.inHumanFormat}</span>
						</li>
					)}
					<li className="d-flex justify-content-between py-1">
						<span className="text-secondary">Fee</span>
						<span>{order?.summary?.fee?.inHumanFormat}</span>
					</li>
					<li className="d-flex justify-content-between py-1 border-top my-border-color mt-2 pt-2">
						<h4 className="mb-0">Total</h4>
						<h4 className="mb-0">{order?.summary?.total?.inHumanFormat}</h4>
					</li>
				</ul>

				<div className="d-flex flex-wrap gap-2 mt-4">
					<Link
						href="/store"
						className="btn btn-secondary btn-sm text-uppercase"
					>
						Keep shopping
					</Link>
					{auth?.data?.isOnline ? (
						<Link
							href={`/dashboard/orders/${orderId}`}
							className="btn btn-light btn-sm text-uppercase"
						>
							View this order
						</Link>
					) : (
						<Link
							href={{
								pathname: `/orders/lookup`,
								query: { orderNumber: order?.orderNumber || "" },
							}}
							className="btn btn-light btn-sm text-uppercase"
						>
							Track this order
						</Link>
					)}
				</div>
			</div>
		</div>
	);
};

export default CompleteClient;
