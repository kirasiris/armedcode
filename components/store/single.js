"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { stripeCurrencyFormatter } from "befree-utilities";
import { useStoreCart } from "@/context/cartcontext";

const Single = ({ object = {}, auth = {} }) => {
	const { addItemToCart } = useStoreCart();
	const [imageLoaded, setImageLoaded] = useState(false);

	return (
		<article className={`${object?._id} col-lg-4`}>
			<div
				className={`card border border-1 my-border-color bg-black text-bg-dark mb-3`}
			>
				<Link
					href={{
						pathname: `/store/${object?._id}/${object?.slug}`,
						query: {},
					}}
					className="d-block position-relative placeholder-glow"
				>
					{!imageLoaded && (
						<span
							className="placeholder card-img-top position-absolute top-0 start-0 h-100"
							aria-hidden="true"
						/>
					)}
					<Image
						className="card-img-top"
						src={
							object?.files?.avatar?.location?.secure_location ||
							`https://source.unsplash.com/random/483x363`
						}
						alt={`${object?.title || "Untitled"} product photo`}
						width={484}
						height={484}
						priority
						onLoad={() => setImageLoaded(true)}
						onError={() => setImageLoaded(true)}
					/>
				</Link>
				<div className="card-body">
					<div className="d-flex justify-content-between">
						<small className="text-secondary text-uppercase">
							{object?.category}
						</small>
						<small className="text-light text-decoration-underline text-uppercase">
							{object?.inStock ? "In Stock" : "Out of Stock"}
						</small>
					</div>
					<Link
						href={{
							pathname: `/store/${object?._id}/${object?.slug}`,
							query: {},
						}}
						className="fw-bold text-white mb-3"
					>
						{object?.title || "Untitled"}
					</Link>
					<p className="text-secondary">{object?.excerpt || "No excerpt"}</p>
					<p>
						<span className="fw-bold display-6">
							{stripeCurrencyFormatter(object?.price?.inCentsFormat)}
						</span>
						&nbsp;
						{object?.comparePrice?.inCentsFormat > 0 && (
							<span className="text-secondary text-decoration-line-through">
								{stripeCurrencyFormatter(object?.comparePrice?.inCentsFormat)}
							</span>
						)}
					</p>
					<button
						type="button"
						className="btn btn-light btn-sm w-100"
						onClick={() => addItemToCart(object)}
					>
						<i aria-hidden className="fa-solid fa-cart-shopping me-2" />
						Add to cart
					</button>
				</div>
			</div>
		</article>
	);
};

export default Single;
