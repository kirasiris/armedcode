import Link from "next/link";
import AddToCartButton from "@/components/realestates/addtocartbutton";

/**
 * What a visitor can do with a listing, which depends entirely on whether it
 * is sold once or let every month.
 *
 * A final sale goes in the cart like anything else, guest or not. A rental
 * cannot: the rent is charged to a card on file every month, so it needs an
 * account behind it. Signed out visitors get sent to sign in and straight
 * back here rather than being shown a button that would only fail.
 */
const ListingAction = ({ object = {}, rental = null, isOnline = false }) => {
	if (object?.listingType !== "rent") {
		return <AddToCartButton object={object} />;
	}

	const rentPath = `/realestate/${object?._id}/${object?.slug}/rent`;
	const available = rental ? rental.available !== false : true;

	if (!available) {
		return (
			<div className="border border-1 my-border-color rounded-1 text-center p-3 mb-4">
				<p className="mb-0 text-secondary">
					{rental?.reason || "This property cannot be let right now"}
				</p>
			</div>
		);
	}

	if (!isOnline) {
		return (
			<>
				<Link
					href={{
						pathname: `/auth/login`,
						query: { returnpage: rentPath },
					}}
					className="btn btn-light btn-sm w-100 text-uppercase mb-2"
				>
					<i aria-hidden className="fa-solid fa-key me-2" />
					Sign in to rent
				</Link>
				<p className="text-secondary small mb-4">
					Rent is taken from a saved card every month, so renting needs an
					account. Buying does not.
				</p>
			</>
		);
	}

	return (
		<Link
			href={rentPath}
			className="btn btn-light btn-sm w-100 text-uppercase mb-4"
		>
			<i aria-hidden className="fa-solid fa-key me-2" />
			Rent this property
		</Link>
	);
};

export default ListingAction;
