"use client";
import Link from "next/link";
import { stripeCurrencyFormatter } from "befree-utilities";
import DeleteModal from "@/components/global/deletemodal";

const Single = ({
	cartId = 0,
	object = {},
	handleRemoveItemFromCart = () => {},
	objects = [],
	setObjects = () => {},
	setTotalResults = () => {},
}) => {
	const title = object?.resourceId?.title;
	// price.default_price is the Stripe price id, never something to print
	const unitPrice = Number(object?.price?.inCentsFormat) || 0;

	return (
		<article className={`${object?._id}`}>
			<li className="list-group-item d-flex gap-3 my-border-color bg-black text-bg-dark rounded-1 mb-3">
				<img
					src={
						object?.resourceId?.files?.avatar?.location?.secure_location ||
						"/placeholder.svg"
					}
					alt={title ? `${title} thumbnail` : ""}
					width={96}
					height={96}
				/>
				<div className="d-flex gap-2 w-100 justify-content-between">
					<div>
						<Link
							href={{
								pathname: `/store/${object?.resourceId?._id}/${object?.resourceId?.slug}`,
								query: {},
							}}
						>
							<h6 className="text-secondary mb-2">{title}</h6>
						</Link>
						<h5 className="mb-2">{stripeCurrencyFormatter(unitPrice)}</h5>
						<div className="btn-group me-2">
							<span className="btn btn-secondary btn-sm disabled">
								Quantity: {object?.quantity}
							</span>
						</div>
						<DeleteModal
							id={cartId}
							sId={object?._id}
							classStr="btn btn-danger btn-sm"
							action={handleRemoveItemFromCart}
							setObjects={setObjects}
							objects={objects}
							setTotalResults={setTotalResults}
							displayText={false}
							itemTitle={title}
						/>
					</div>
					<h5 className="text-nowrap">
						{stripeCurrencyFormatter(
							unitPrice * (Number(object?.quantity) || 1),
						)}
					</h5>
				</div>
			</li>
		</article>
	);
};

export default Single;
