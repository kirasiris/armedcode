"use server";
import { revalidatePath } from "next/cache";
import { isFailure, safeFetch } from "@/helpers/filemanagerhelpers";

/**
 * A wishlist always belongs to an account, so every call here goes to the
 * protected routes and the API works out whose list it is from the token.
 * No id ever comes from the browser.
 */

const WISHLIST = `/protected/stripe/wishlists`;

const refresh = (res) => {
	if (isFailure(res)) return res;

	revalidatePath(`/dashboard/wishlist`);
	revalidatePath(`/dashboard`);

	return res;
};

export async function readWishlist() {
	return safeFetch(WISHLIST, "GET", "no-cache");
}

export async function saveToWishlist(resourceId = ``, note = ``) {
	return refresh(
		await safeFetch(WISHLIST, "POST", "no-cache", { resourceId, note }),
	);
}

export async function removeProductFromWishlist(productId = ``) {
	return refresh(
		await safeFetch(`${WISHLIST}/products/${productId}`, "DELETE", "no-cache"),
	);
}

export async function removeItemFromWishlist(wishlistId = ``, itemId = ``) {
	return refresh(
		await safeFetch(
			`${WISHLIST}/${wishlistId}/items/${itemId}`,
			"DELETE",
			"no-cache",
		),
	);
}

export async function clearWishlist(wishlistId = ``) {
	return refresh(
		await safeFetch(
			`${WISHLIST}/${wishlistId}/permanently`,
			"DELETE",
			"no-cache",
		),
	);
}
