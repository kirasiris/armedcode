"use client";
import Image from "next/image";
import Link from "next/link";
import { stripeCurrencyFormatter } from "befree-utilities";
import LocalDate from "@/components/global/localdate";
import DeleteModal from "@/components/global/deletemodal";
import AddToCartButton from "@/components/store/addtocartbutton";

const STOCK_LABEL = {
	in_stock: "In stock",
	low_stock: "Low on stock",
	out_of_stock: "Out of stock",
};

const STOCK_CLASS = {
	in_stock: "bg-success",
	low_stock: "bg-warning text-dark",
	out_of_stock: "bg-danger",
};

// A wishlist holds products, courses and listings, and each one is read on a
// page of its own. Anything else is shown without a link rather than sending
// the buyer to a route that does not exist
const pathOf = (product = {}) => {
	if (product?.postType === "realestate") {
		return `/realestate/${product?._id}/${product?.slug}`;
	}

	if (product?.postType === "product") {
		return `/store/${product?._id}/${product?.slug}`;
	}

	return "";
};

const Single = ({
	object = {},
	objects = [],
	setObjects = () => {},
	setTotalResults = () => {},
	handleRemove = () => {},
	onRemoved = () => {},
}) => {
	const product = object?.resourceId || {};
	const path = pathOf(product);
	const stock = product?.stockStatus;
	// A product taken off the shop keeps its place on the list, but it cannot
	// be bought from here until it is back
	const forSale = product?.status === "published" && product?.active !== false;

	return (
		<li className="d-flex flex-wrap gap-3 border-bottom my-border-color py-3">
			<div className="flex-shrink-0">
				<Image
					src={
						product?.files?.avatar?.location?.secure_location ||
						`https://picsum.photos/83/63?blur`
					}
					alt=""
					width={83}
					height={63}
					style={{ objectFit: "cover" }}
				/>
			</div>
			<div className="flex-grow-1" style={{ minWidth: "12rem" }}>
				<h2 className="h6 mb-1 text-pretty">
					{path ? (
						<Link href={path} className="link-light text-decoration-none">
							{product?.title || "This item is no longer listed"}
						</Link>
					) : (
						product?.title || "This item is no longer listed"
					)}
				</h2>
				<div className="d-flex flex-wrap align-items-center gap-2">
					<span className="fw-bold">
						{stripeCurrencyFormatter(product?.price?.inCentsFormat)}
					</span>
					{product?.isRental && (
						<span className="badge bg-info text-dark">Per&nbsp;month</span>
					)}
					{stock && (
						<span className={`badge ${STOCK_CLASS[stock] || "bg-secondary"}`}>
							{STOCK_LABEL[stock] || stock}
						</span>
					)}
					{!forSale && (
						<span className="badge bg-secondary">Not&nbsp;on&nbsp;sale</span>
					)}
					<small className="text-secondary">
						Saved&nbsp;
						<LocalDate value={object?.createdAt} />
					</small>
				</div>
				{object?.note && (
					<small className="text-secondary d-block text-pretty">
						{object.note}
					</small>
				)}
			</div>
			<div
				className="d-flex flex-column gap-2 ms-auto"
				style={{ minWidth: "11rem" }}
			>
				{forSale && product?.isRental !== true && (
					<AddToCartButton object={product} />
				)}
				{forSale && product?.isRental === true && path && (
					<Link
						href={`${path}/rent`}
						className="btn btn-light btn-sm w-100 text-uppercase"
					>
						Rent this property
					</Link>
				)}
				<DeleteModal
					id={object?._id}
					itemTitle={product?.title || "This item"}
					action={handleRemove}
					objects={objects}
					setObjects={setObjects}
					setTotalResults={setTotalResults}
					onDeleted={onRemoved}
					classStr="w-100 text-uppercase"
				/>
			</div>
		</li>
	);
};

export default Single;
