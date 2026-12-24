"use client";
import { useState } from "react";
import Link from "next/link";
import { toast } from "react-toastify";
import Globalcontent from "@/layout/content";
import InvoiceDocument from "@/components/invoices/document";
import { sendMyInvoice } from "@/helpers/storeapi";
import { isFailure } from "@/helpers/actionhelpers";
import {
	actionMessage,
	useIsMounted,
} from "@/components/global/actionfeedback";

/**
 * One invoice, from the buyer's side.
 *
 * There are only two things to do with it: print it, or have it emailed
 * again. The email always goes to the address on the account, never to one
 * typed in here, so this page can never be used to post somebody else's
 * receipt somewhere it does not belong
 */
const InvoiceDetail = ({ object = {}, orderHref = "" }) => {
	const isMountedRef = useIsMounted();

	const [sending, setSending] = useState(false);
	const [sentAt, setSentAt] = useState(object?.lastSentAt || "");

	const send = async () => {
		if (sending) return;

		setSending(true);

		const res = await sendMyInvoice(object?._id);

		if (!isMountedRef.current) return;

		setSending(false);

		if (isFailure(res)) {
			toast.error(actionMessage(res, "We could not email that invoice"));
			return;
		}

		setSentAt(res?.data?.lastSentAt || new Date().toISOString());
		toast.success(`Invoice emailed to ${object?.email}`);
	};

	return (
		<section className="bg-black py-5 text-bg-dark">
			<div className="container">
				<div className="row">
					<Globalcontent classList="col-lg-12">
						<div className="border border-1 my-border-color rounded-1 p-4">
							<InvoiceDocument object={object} />
						</div>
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
								onClick={send}
								disabled={sending || object?.status === "void"}
							>
								{sending ? (
									<>
										<span
											className="spinner-border spinner-border-sm me-1"
											aria-hidden="true"
										/>
										Sending...
									</>
								) : (
									<>Email it to me</>
								)}
							</button>
							{orderHref && (
								<Link
									href={orderHref}
									className="btn btn-outline-light btn-sm text-uppercase"
								>
									The order
								</Link>
							)}
						</div>
						{sentAt && (
							<p className="text-secondary small mt-2 mb-0">
								Last emailed to {object?.email}
							</p>
						)}
					</Globalcontent>
				</div>
			</div>
		</section>
	);
};

export default InvoiceDetail;
