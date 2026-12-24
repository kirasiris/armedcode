import Link from "next/link";
import { getMySellerStatus } from "@/helpers/storeapi";

/**
 * Why this account cannot publish anything yet.
 *
 * The rule belongs to the API: it refuses to create, update, publish or
 * schedule a listing unless the seller has confirmed their email address and
 * registered a company, and it says which of the two is missing. This only
 * repeats that sentence, so the page and the server can never disagree about
 * what is wrong.
 *
 * A server component on purpose, so the reason is already in the HTML rather
 * than appearing after a round trip
 */
const SellerStatus = async () => {
	const status = await getMySellerStatus();
	const data = status?.data;
	// An array or a missing body is not an answer about this account, so say
	// nothing rather than warn about something that may not be wrong
	const answered = Boolean(data) && !Array.isArray(data) && "canPublish" in data;

	// Nothing to say while the account is in order, and nothing useful to say
	// if the API could not be reached: the publish button will report that
	// itself when it is pressed
	if (!status?.success || !answered || data.canPublish) return null;

	// The API asks for the email first and the company second, so an
	// unconfirmed address is not offered a company form it cannot use yet
	const needsCompany =
		data.isEmailConfirmed !== false && data.hasCompany !== true;

	return (
		<div className="alert alert-warning rounded-0 mb-1" role="alert">
			<strong>{data.reason || "You cannot publish anything yet"}</strong>
			<p className="mb-0 mt-1 small">
				{data.isEmailConfirmed === false
					? "We sent a confirmation link when you signed up. Everything else on your account keeps working in the meantime."
					: "Listings are sold under a company, and that company is what the invoice and the payout are made out to."}
			</p>
			{needsCompany && (
				<Link
					href="/dashboard/companies"
					className="btn btn-dark btn-sm text-uppercase mt-2"
				>
					Register a company
				</Link>
			)}
		</div>
	);
};

export default SellerStatus;
