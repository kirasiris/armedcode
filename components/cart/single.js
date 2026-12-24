"use client";
import Link from "next/link";
import { stripeCurrencyFormatter } from "befree-utilities";
import { useStoreCart } from "@/context/cartcontext";

const Single = ({ object = {} }) => {
	const {
		getItemQuantity,
		addItemToCart,
		removeItemFromCart,
		clearItemFromCart,
		getTotalItemCost,
	} = useStoreCart();

	const itemQuantity = getItemQuantity(object);

	const id = object?._id;
	const avatar =
		object?.avatar ||
		object?.resourceId?.files?.avatar?.location?.secure_location;
	const slug = object?.slug || object?.resourceId?.slug;
	const title = object?.title || object?.resourceId?.title;
	// price.default_price is the Stripe price id, never something to print
	const price =
		Number(object?.price) || Number(object?.price?.inCentsFormat) || 0;
	const quantity = itemQuantity || object?.quantity;

	return (
		<article className={`${id}`}>
			<li className="list-group-item d-flex gap-3 my-border-color bg-black text-bg-dark rounded-1 mb-3">
				<img
					src={avatar || "/placeholder.svg"}
					alt={title ? `${title} thumbnail` : ""}
					width={96}
					height={96}
				/>
				<div className="d-flex gap-2 w-100 justify-content-between">
					<div>
						<Link
							href={{
								pathname: `/store/${id}/${slug}`,
								query: {},
							}}
						>
							<h6 className="text-secondary mb-2">{title}</h6>
						</Link>
						<h5 className="mb-2">{stripeCurrencyFormatter(price)}</h5>
						<div className="btn-group me-2">
							<button
								type="button"
								className="btn btn-light btn-sm"
								onClick={() => {
									removeItemFromCart(object);
								}}
								aria-label={`Remove one ${title || "item"}`}
							>
								<i aria-hidden className="fa-solid fa-minus" />
							</button>
							<button type="button" className="btn btn-secondary btn-sm" disabled>
								{quantity}
							</button>
							<button
								type="button"
								className="btn btn-light btn-sm"
								onClick={() => {
									addItemToCart(object);
								}}
								aria-label={`Add one ${title || "item"}`}
							>
								<i aria-hidden className="fa-solid fa-plus" />
							</button>
						</div>
						<button
							type="button"
							className="btn btn-danger btn-sm"
							onClick={() => {
								clearItemFromCart(object);
							}}
							aria-label={`Remove ${title || "item"} from the cart`}
						>
							<i aria-hidden className="fa-solid fa-trash-can" />
						</button>
					</div>
					<h5 className="text-nowrap">
						{stripeCurrencyFormatter(getTotalItemCost(object) || price)}
					</h5>
				</div>
			</li>
		</article>
	);
};

export default Single;
