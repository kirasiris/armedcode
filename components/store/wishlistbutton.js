"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { toast } from "react-toastify";
import { isFailure } from "@/helpers/actionhelpers";
import {
	removeProductFromWishlist,
	saveToWishlist,
} from "@/helpers/wishlistapi";
import {
	actionMessage,
	useIsMounted,
} from "@/components/global/actionfeedback";

/**
 * Saving something for later belongs to an account, so a guest is sent to
 * sign in and straight back to the product rather than being shown a button
 * that could only fail.
 */
const WishlistButton = ({
	object = {},
	isOnline = false,
	saved = false,
	returnPath = ``,
}) => {
	const isMountedRef = useIsMounted();
	const busyRef = useRef(false);
	const [onList, setOnList] = useState(saved);
	const [busy, setBusy] = useState(false);

	if (!isOnline) {
		return (
			<Link
				href={{
					pathname: `/auth/login`,
					query: returnPath ? { returnpage: returnPath } : {},
				}}
				className="btn btn-outline-light btn-sm w-100 text-uppercase mb-4"
			>
				<i
					aria-hidden="true"
					className="fa-regular fa-heart me-2 align-middle"
				/>
				Sign in to save this
			</Link>
		);
	}

	const toggle = async () => {
		if (busyRef.current) return;

		const wanted = !onList;

		busyRef.current = true;
		setBusy(true);
		// The button answers straight away and is put back if the API refuses
		setOnList(wanted);

		const res = wanted
			? await saveToWishlist(object?._id)
			: await removeProductFromWishlist(object?._id);

		busyRef.current = false;
		if (!isMountedRef.current) return;
		setBusy(false);

		if (isFailure(res)) {
			setOnList(!wanted);
			toast.error(
				actionMessage(
					res,
					wanted
						? `Could not save it to your wishlist`
						: `Could not take it off your wishlist`,
				),
			);
			return;
		}

		toast.success(wanted ? `Saved for later` : `Taken off your wishlist`);
	};

	return (
		<button
			type="button"
			onClick={toggle}
			disabled={busy}
			aria-pressed={onList}
			className={`btn btn-sm w-100 text-uppercase mb-4 ${
				onList ? "btn-light" : "btn-outline-light"
			}`}
		>
			<i
				aria-hidden="true"
				className={`${onList ? "fa-solid" : "fa-regular"} fa-heart me-2 align-middle`}
			/>
			{onList ? `On your wishlist` : `Save for later`}
		</button>
	);
};

export default WishlistButton;
