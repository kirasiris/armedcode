"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import Spinner from "react-bootstrap/Spinner";
import Link from "next/link";
import { toast } from "react-toastify";
import Single from "./single";
import Globalcontent from "@/layout/content";
import Globalsidebar from "@/layout/sidebar";
import OrderSummary from "@/components/checkout/ordersummary";
import { useStoreCart } from "@/context/cartcontext";
import { fetchurl } from "@/helpers/setTokenOnServer";
import { quoteCart } from "@/helpers/storeapi";

const List = ({ objects = [], auth = {} }) => {
	const {
		items,
		loading,
		clearCart,
		getItemFee,
		getCartSubtotal,
		getTotalCartCost,
		getCheckoutItems,
	} = useStoreCart();

	const isOnline = auth?.data?.isOnline === true;
	const savedCartId = objects?.data?.[0]?._id;

	const [saveBtnText, setSaveBtnText] = useState("Save Cart");
	const [clearBtnText, setClearBtnText] = useState("Clear Cart");
	// The quote carries the basket it was made for, so "is this still being
	// priced" is derived rather than tracked in a second state
	const [quote, setQuote] = useState({ key: "", summary: null });

	const mountedRef = useRef(true);

	useEffect(() => {
		mountedRef.current = true;

		return () => {
			mountedRef.current = false;
		};
	}, []);

	const checkoutItems = useMemo(() => getCheckoutItems(), [getCheckoutItems]);

	const itemsKey = useMemo(
		() =>
			checkoutItems
				.map((item) => `${item.resourceId}:${item.quantity}`)
				.join("|"),
		[checkoutItems],
	);

	const upToDate = quote.key === itemsKey;
	const summary = upToDate ? quote.summary : null;

	// Show what the API says the basket costs rather than a local guess
	useEffect(() => {
		if (loading || !itemsKey) return;

		let cancelled = false;

		quoteCart({ items: checkoutItems }).then((res) => {
			if (cancelled || !mountedRef.current || !res?.success) return;
			setQuote({ key: itemsKey, summary: res.data.summary });
		});

		return () => {
			cancelled = true;
		};
	}, [loading, itemsKey, checkoutItems]);

	const saveCart = async () => {
		setSaveBtnText("Saving Cart...");

		const res = await fetchurl(`/protected/stripe/carts`, "POST", "no-cache", {
			items: getCheckoutItems(),
		});

		if (!mountedRef.current) return;

		setSaveBtnText("Save Cart");

		if (!res?.success) {
			toast.error(res?.message || "We could not save that cart");
			return;
		}

		toast.success("Cart saved");
	};

	const handleClearCart = async () => {
		setClearBtnText("Clearing Out Cart...");

		if (savedCartId) {
			await fetchurl(
				`/protected/stripe/carts/${savedCartId}/permanently`,
				"DELETE",
				"no-cache",
			);
		}

		if (!mountedRef.current) return;

		setClearBtnText("Clear Cart");
		clearCart();
	};

	return (
		<section className="bg-black py-5 text-bg-dark">
			<div className="container">
				<div className="row">
					<Globalcontent classList="col-lg-8">
						{loading ? (
							<div className="border border-1 my-border-color rounded-1 d-flex justify-content-center align-items-center h-100">
								<Spinner />
							</div>
						) : items?.length > 0 ? (
							<ul className="list-group">
								{items?.map((item) => (
									<Single key={item._id} object={item} />
								))}
							</ul>
						) : (
							<div className="border border-1 my-border-color rounded-1 d-flex justify-content-center align-items-center h-100">
								<div className="text-center p-5">
									<i aria-hidden className="fa-solid fa-cart-shopping fa-5x" />
									<p>Your cart is empty</p>
								</div>
							</div>
						)}
					</Globalcontent>
					<Globalsidebar>
						<OrderSummary
							summary={summary}
							loading={loading || (Boolean(itemsKey) && !upToDate)}
							fallback={{
								subtotal: getCartSubtotal(),
								fee: getItemFee(),
								total: getTotalCartCost(),
							}}
						>
							{items?.length > 0 && (
								<Link
									href={{ pathname: `/checkout`, query: {} }}
									className="btn btn-light btn-sm w-100 text-uppercase mb-3"
								>
									Checkout
								</Link>
							)}
							<Link
								href={{ pathname: `/store`, query: {} }}
								className="btn btn-secondary btn-sm w-100 text-uppercase mb-3"
							>
								Continue Shopping
							</Link>
							{isOnline && items?.length > 0 && (
								<button
									type="button"
									className="btn btn-secondary btn-sm w-100 text-uppercase mb-3"
									onClick={saveCart}
								>
									{saveBtnText}
								</button>
							)}
							{items?.length > 0 && (
								<button
									type="button"
									className="btn btn-danger btn-sm w-100 text-uppercase"
									onClick={handleClearCart}
								>
									{clearBtnText}
								</button>
							)}
						</OrderSummary>
						{!isOnline && items?.length > 0 && (
							<div className="card border border-1 my-border-color bg-black text-bg-dark mb-4">
								<div className="card-body">
									<p className="text-secondary mb-3">
										You can check out as a guest, or sign in to keep this cart
										and track your orders.
									</p>
									<Link
										href={{
											pathname: `/auth/login`,
											query: { returnpage: `/cart` },
										}}
										className="btn btn-secondary btn-sm w-100 text-uppercase"
									>
										Sign in
									</Link>
								</div>
							</div>
						)}
					</Globalsidebar>
				</div>
			</div>
		</section>
	);
};

export default List;
