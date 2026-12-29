"use server";
import { fetchurl } from "@/helpers/setTokenOnServer";

/**
 * Storefront calls that work with or without an account.
 *
 * These run on the server so the signed in user's cookie is attached
 * automatically; a guest is recognised by the opaque token the cart context
 * keeps in the browser and passes through here. Nothing is priced on the
 * client: every one of these returns amounts the API worked out itself.
 */

export async function quoteCart({ items = [], couponCode = "", email = "" }) {
	return fetchurl(`/global/checkout/quote`, "POST", "no-cache", {
		items,
		couponCode,
		email,
	});
}

export async function validateCouponCode({
	items = [],
	couponCode = "",
	email = "",
}) {
	return fetchurl(`/global/discounts/validate`, "POST", "no-cache", {
		items,
		couponCode,
		email,
	});
}

export async function createCheckoutIntent({
	items = [],
	couponCode = "",
	email = "",
	phoneNumber = "",
	shippingAddress = null,
	billingAddress = null,
	notes = "",
	orderId = "",
	guestToken = "",
}) {
	return fetchurl(`/global/checkout/intent`, "POST", "no-cache", {
		items,
		couponCode,
		email,
		phoneNumber,
		shippingAddress,
		billingAddress,
		notes,
		orderId,
		guestToken,
	});
}

export async function confirmCheckout({
	orderId = "",
	email = "",
	guestToken = "",
}) {
	return fetchurl(`/global/checkout/confirm`, "POST", "no-cache", {
		orderId,
		email,
		guestToken,
	});
}

export async function lookupGuestOrder({ orderNumber = "", email = "" }) {
	return fetchurl(`/global/checkout/lookup`, "POST", "no-cache", {
		orderNumber,
		email,
	});
}

export async function getMyOrders(params = "") {
	return fetchurl(`/protected/stripe/orders${params}`, "GET", "no-cache");
}

export async function getMyOrder(id = "") {
	return fetchurl(`/protected/stripe/orders/${id}`, "GET", "no-cache");
}

export async function cancelMyOrder(id = "") {
	return fetchurl(`/protected/stripe/orders/${id}/cancel`, "PUT", "no-cache");
}

/**
 * Sales: the other side of the same orders. These return only the lines this
 * account listed, so an order shared with another seller arrives already cut
 * down to its own half. `id` is the order's id, because a sale is a view of
 * an order rather than a document of its own
 */
export async function getMySales(params = "") {
	return fetchurl(`/protected/stripe/orders/sales${params}`, "GET", "no-cache");
}

export async function getMySale(id = "") {
	return fetchurl(`/protected/stripe/orders/sales/${id}`, "GET", "no-cache");
}

/**
 * Refunds. The API owns the three day window and the money; these only carry
 * the buyer's reason and which lines they want back. An empty `items` is the
 * whole order. A signed in buyer is recognised by their cookie, a guest by
 * the order number plus the email the receipt went to
 */
export async function refundMyOrder(id = "", reason = "", items = []) {
	return fetchurl(`/protected/stripe/orders/${id}/refund`, "PUT", "no-cache", {
		reason,
		items,
	});
}

export async function requestGuestRefund({
	orderNumber = "",
	email = "",
	reason = "",
	items = [],
}) {
	return fetchurl(`/global/checkout/refund`, "POST", "no-cache", {
		orderNumber,
		email,
		reason,
		items,
	});
}

export async function saveCart(items = []) {
	return fetchurl(`/protected/stripe/carts`, "POST", "no-cache", { items });
}

/**
 * Invoices. One is written and emailed by the API the moment a purchase goes
 * through, and again every month a rent payment lands, so nothing here
 * creates them: these only read a copy back, or ask for the email again.
 *
 * A signed in buyer is recognised by their cookie and also sees anything
 * bought as a guest with the same address. A guest proves who they are with
 * the order number plus the email the receipt went to, which is the same
 * rule the guest order lookup uses
 */
export async function getMyInvoices(params = "") {
	return fetchurl(`/protected/stripe/invoices${params}`, "GET", "no-cache");
}

export async function getMyInvoice(id = "") {
	return fetchurl(`/protected/stripe/invoices/${id}`, "GET", "no-cache");
}

export async function sendMyInvoice(id = "") {
	return fetchurl(`/protected/stripe/invoices/${id}/send`, "PUT", "no-cache");
}

/**
 * The invoice for one of my orders. Asked for by order rather than by
 * invoice id, so an order page can offer it without knowing whether one was
 * ever issued: an order from before invoices existed simply has none
 */
export async function getInvoiceForOrder(orderId = "") {
	const res = await fetchurl(
		`/protected/stripe/invoices?limit=1&order=${orderId}`,
		"GET",
		"no-cache",
	);

	const invoice = Array.isArray(res?.data) ? res.data[0] : undefined;

	return invoice ? { success: true, data: invoice } : null;
}

export async function lookupGuestInvoice({ orderNumber = "", email = "" }) {
	return fetchurl(`/global/checkout/invoice`, "POST", "no-cache", {
		orderNumber,
		email,
	});
}

export async function sendGuestInvoice({ orderNumber = "", email = "" }) {
	return fetchurl(`/global/checkout/invoice/send`, "POST", "no-cache", {
		orderNumber,
		email,
	});
}

/**
 * Whether this account may publish anything, and what is missing when it may
 * not. The API decides; the dashboard only repeats the reason it gives back
 */
export async function getMySellerStatus() {
	return fetchurl(`/protected/users/sellerstatus`, "GET", "no-cache");
}

/**
 * The developer programme.
 *
 * Signed in on one of our own websites, an account needs none of this: it
 * already reaches the protected API with its cookie. This is for calling the
 * same API from a project of the developer's own, which has no cookie to
 * send and so sends a secret token instead.
 *
 * One token per website, as many websites as the plan allows, and the secret
 * itself is in the response of the call that made it and nowhere else ever
 * again. Regenerating issues a new one and kills the old one on the spot.
 */
export async function getMyDeveloperStatus() {
	return fetchurl(`/protected/users/developerstatus`, "GET", "no-cache");
}

export async function becomeDeveloper() {
	return fetchurl(`/protected/users/developer`, "PUT", "no-cache", {});
}

export async function leaveDeveloperProgram() {
	return fetchurl(`/protected/users/developer`, "DELETE", "no-cache");
}

export async function getMyApiTokens() {
	return fetchurl(`/protected/stripe/apitokens`, "GET", "no-cache");
}

export async function createMyApiToken({ website = "", title = "" }) {
	return fetchurl(`/protected/stripe/apitokens`, "POST", "no-cache", {
		website,
		title,
	});
}

export async function renameMyApiToken(id = "", title = "") {
	return fetchurl(`/protected/stripe/apitokens/${id}`, "PUT", "no-cache", {
		title,
	});
}

export async function regenerateMyApiToken(id = "") {
	return fetchurl(
		`/protected/stripe/apitokens/${id}/regenerate`,
		"PUT",
		"no-cache",
	);
}

export async function revokeMyApiToken(id = "") {
	return fetchurl(
		`/protected/stripe/apitokens/${id}/revoke`,
		"PUT",
		"no-cache",
	);
}

export async function deleteMyApiToken(id = "") {
	return fetchurl(
		`/protected/stripe/apitokens/${id}/permanently`,
		"DELETE",
		"no-cache",
	);
}

/**
 * Cards on file. A card number never reaches this app: the browser hands it
 * straight to Stripe against the setup intent below, and what comes back here
 * is an id plus a brand and four digits. Renting needs one of these, because
 * the rent is taken every month while the tenant is nowhere near the site
 */
export async function getMyPaymentMethods() {
	return fetchurl(`/protected/stripe/paymentmethods`, "GET", "no-cache");
}

export async function createCardSetupIntent() {
	return fetchurl(
		`/protected/stripe/paymentmethods/setupintent`,
		"POST",
		"no-cache",
	);
}

export async function setMyDefaultCard(id = "") {
	return fetchurl(
		`/protected/stripe/paymentmethods/${id}/default`,
		"PUT",
		"no-cache",
	);
}

export async function removeMyCard(id = "") {
	return fetchurl(
		`/protected/stripe/paymentmethods/${id}`,
		"DELETE",
		"no-cache",
	);
}

/**
 * Leases. A rental is never a cart line: the API prices it off the listing,
 * signs the tenant up to a monthly charge and owns every date on it from
 * there, so these only ever carry a listing, a card and a reason
 */
export async function getMyLeases(params = "") {
	return fetchurl(`/protected/stripe/leases${params}`, "GET", "no-cache");
}

export async function getMyLease(id = "") {
	return fetchurl(`/protected/stripe/leases/${id}`, "GET", "no-cache");
}

export async function startLease({ resourceId = "", paymentMethodId = "" }) {
	return fetchurl(`/protected/stripe/leases`, "POST", "no-cache", {
		resourceId,
		paymentMethodId,
	});
}

export async function syncMyLease(id = "") {
	return fetchurl(`/protected/stripe/leases/${id}/sync`, "PUT", "no-cache");
}

export async function cancelMyLease(id = "", reason = "") {
	return fetchurl(`/protected/stripe/leases/${id}/cancel`, "PUT", "no-cache", {
		reason,
	});
}

export async function resumeMyLease(id = "") {
	return fetchurl(`/protected/stripe/leases/${id}/resume`, "PUT", "no-cache");
}

export async function updateMyLeaseCard(id = "", paymentMethodId = "") {
	return fetchurl(`/protected/stripe/leases/${id}/card`, "PUT", "no-cache", {
		paymentMethodId,
	});
}
