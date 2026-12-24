"use client";
import { useEffect, useRef, useState } from "react";
import OrderDetail from "@/components/orders/detail";
import InvoiceDocument from "@/components/invoices/document";
import {
	lookupGuestOrder,
	lookupGuestInvoice,
	sendGuestInvoice,
} from "@/helpers/storeapi";

/**
 * Guest order tracking. The API only hands the order over when the number and
 * the email on it match, so a number on its own is not enough
 */
const LookupClient = ({ initialOrderNumber = "" }) => {
	const [orderNumber, setOrderNumber] = useState(initialOrderNumber);
	const [email, setEmail] = useState("");
	const [order, setOrder] = useState(null);
	const [error, setError] = useState("");
	const [searching, setSearching] = useState(false);

	// The invoice is fetched on its own, after the order, because it is a
	// separate document and an order placed before invoices existed has none
	const [invoice, setInvoice] = useState(null);
	const [invoiceError, setInvoiceError] = useState("");
	const [sending, setSending] = useState(false);

	const mountedRef = useRef(true);

	useEffect(() => {
		mountedRef.current = true;

		return () => {
			mountedRef.current = false;
		};
	}, []);

	const handleSubmit = async (e) => {
		e.preventDefault();

		setSearching(true);
		setError("");
		setOrder(null);
		setInvoice(null);
		setInvoiceError("");

		const number = orderNumber.trim();
		const address = email.trim();

		const res = await lookupGuestOrder({
			orderNumber: number,
			email: address,
		});

		if (!mountedRef.current) return;

		setSearching(false);

		if (!res?.success) {
			setError(res?.message || "We could not find that order");
			return;
		}

		setOrder(res.data);

		// Same two facts prove who you are, so there is nothing more to ask
		const invoiceRes = await lookupGuestInvoice({
			orderNumber: number,
			email: address,
		});

		if (!mountedRef.current) return;

		if (invoiceRes?.success) setInvoice(invoiceRes.data);
	};

	const emailInvoice = async () => {
		if (sending) return;

		setSending(true);
		setInvoiceError("");

		// The API sends it to the address the invoice was made out to, never
		// to one typed in here
		const res = await sendGuestInvoice({
			orderNumber: orderNumber.trim(),
			email: email.trim(),
		});

		if (!mountedRef.current) return;

		setSending(false);

		if (!res?.success) {
			setInvoiceError(res?.message || "We could not email that invoice");
			return;
		}

		setInvoice((prev) =>
			prev ? { ...prev, lastSentAt: res?.data?.lastSentAt } : prev,
		);
	};

	return (
		<>
			<form
				onSubmit={handleSubmit}
				className="card border border-1 my-border-color bg-black text-bg-dark mb-4"
			>
				<div className="card-body">
					<div className="row">
						<div className="col-md-6 mb-3">
							<label htmlFor="orderNumber" className="form-label">
								Order&nbsp;number
							</label>
							<input
								id="orderNumber"
								name="orderNumber"
								type="text"
								className="form-control text-bg-dark"
								placeholder="AC-20261221-ABCD12"
								required
								value={orderNumber}
								onChange={(e) => setOrderNumber(e.target.value)}
							/>
						</div>
						<div className="col-md-6 mb-3">
							<label htmlFor="lookupEmail" className="form-label">
								Email&nbsp;on&nbsp;the&nbsp;order
							</label>
							<input
								id="lookupEmail"
								name="lookupEmail"
								type="email"
								autoComplete="email"
								className="form-control text-bg-dark"
								required
								value={email}
								onChange={(e) => setEmail(e.target.value)}
							/>
						</div>
					</div>
					{error && (
						<div className="alert alert-danger" role="alert">
							{error}
						</div>
					)}
					<button
						type="submit"
						className="btn btn-light btn-sm text-uppercase"
						disabled={searching}
					>
						{searching ? "Looking..." : "Find my order"}
					</button>
				</div>
			</form>

			{order && (
				<OrderDetail
					object={order}
					guestEmail={email.trim()}
					onOrderChange={setOrder}
				/>
			)}

			{invoice && (
				<div className="card border border-1 my-border-color bg-black text-bg-dark mt-4">
					<div className="card-body">
						<InvoiceDocument object={invoice} />
						{invoiceError && (
							<div className="alert alert-danger mt-3" role="alert">
								{invoiceError}
							</div>
						)}
						<div className="d-flex flex-wrap gap-2 mt-3">
							<button
								type="button"
								className="btn btn-light btn-sm text-uppercase"
								onClick={() => window.print()}
							>
								Print it
							</button>
							<button
								type="button"
								className="btn btn-secondary btn-sm text-uppercase"
								onClick={emailInvoice}
								disabled={sending}
							>
								{sending ? "Sending..." : "Email it to me"}
							</button>
						</div>
					</div>
				</div>
			)}
		</>
	);
};

export default LookupClient;
