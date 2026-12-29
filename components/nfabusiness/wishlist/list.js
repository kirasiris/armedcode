"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Globalcontent from "@/layout/content";
import DeleteAllModal from "@/components/global/deleteallmodal";
import { clearWishlist, removeItemFromWishlist } from "@/helpers/wishlistapi";
import Single from "./single";

/**
 * What the signed in buyer has saved for later.
 *
 * The list is one document on the API, so there is nothing to page through:
 * the rows are held here and patched as they are removed, and the server is
 * only re-read once the user leaves or refreshes the page.
 */
const List = ({ wishlist = {}, loadError = "" }) => {
	const router = useRouter();

	const [objects, setObjects] = useState(wishlist?.items || []);
	const [totalResults, setTotalResults] = useState(
		wishlist?.items?.length || 0,
	);

	const wishlistId = wishlist?._id;

	const handleRemove = (itemId) => removeItemFromWishlist(wishlistId, itemId);

	const handleClear = () => clearWishlist(wishlistId);

	return (
		<div className="container-fluid px-0">
			<div className="row">
				<Globalcontent classList="col-lg-9">
					<div className="card mb-4">
						<div className="card-header d-flex flex-wrap align-items-center justify-content-between gap-2">
							<span>Saved&nbsp;for&nbsp;later&nbsp;({totalResults})</span>
							{wishlistId && objects.length > 0 && (
								<DeleteAllModal
									action={handleClear}
									text="Empty the list"
									message="Everything you have saved will be removed. The items themselves stay in the shop."
									onDeleted={() => {
										setObjects([]);
										setTotalResults(0);
										router.refresh();
									}}
								/>
							)}
						</div>
						<div className="card-body">
							{loadError ? (
								<div className="alert alert-danger mb-0" role="alert">
									{loadError}
								</div>
							) : objects.length === 0 ? (
								<>
									<p className="text-secondary">
										You have not saved anything yet. Open any product and choose{" "}
										<strong>Save for later</strong> to keep it here.
									</p>
									<Link
										href={{ pathname: `/store`, query: {} }}
										className="btn btn-light btn-sm text-uppercase"
									>
										Browse the shop
									</Link>
								</>
							) : (
								<ul className="list-unstyled mb-0">
									{objects.map((object) => (
										<Single
											key={object._id}
											object={object}
											objects={objects}
											setObjects={setObjects}
											setTotalResults={setTotalResults}
											handleRemove={handleRemove}
											onRemoved={() => router.refresh()}
										/>
									))}
								</ul>
							)}
						</div>
						{objects.length > 0 && (
							<div className="card-footer text-secondary small">
								Saving something is not reserving it: the price and what is left
								in stock are read again at checkout.
							</div>
						)}
					</div>
				</Globalcontent>
			</div>
		</div>
	);
};

export default List;
