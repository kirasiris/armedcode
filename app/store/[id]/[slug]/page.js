import { Suspense } from "react";
import { notFound } from "next/navigation";
import Image from "next/image";
import { stripeCurrencyFormatter } from "befree-utilities";
import Loading from "@/app/store/loading";
import { fetchurl } from "@/helpers/setTokenOnServer";
import Globalcontent from "@/layout/content";
import { buildMetadata } from "@/helpers/metadata";
import AddToCartButton from "@/components/store/addtocartbutton";
import WishlistButton from "@/components/store/wishlistbutton";
import ErrorPage from "@/layout/errorpage";
import { getGlobalData } from "@/helpers/globalData";
import { readWishlist } from "@/helpers/wishlistapi";

async function getProduct(params) {
	const res = await fetchurl(`/global/products${params}`, "GET", "no-cache");
	if (!res.success) notFound();
	return res;
}

// Only an account has a wishlist, so a guest never pays for the extra read
async function isOnWishlist(productId, isOnline) {
	if (!isOnline) return false;

	const res = await readWishlist();

	return (res?.data?.items || []).some(
		(item) => `${item?.resourceId?._id || item?.resourceId}` === `${productId}`,
	);
}

export async function generateMetadata({ params }) {
	const awtdParams = await params;
	const { settings } = await getGlobalData();
	const product = await getProduct(`/${awtdParams.id}`);

	return buildMetadata({
		title: `${settings?.data?.title} - ${product.data.title}`,
		description: product.data.excerpt || product.data.text,
		favicon: settings?.data?.favicon?.location?.secure_location,
		postImage: product.data.files.avatar.location.secure_location,
		imageWidth: "",
		imageHeight: "",
		videoWidth: "",
		videoHeight: "",
		card: "summary",
		robots: "",
		category: product.data.type,
		url: `/store/${product.data._id}/${product.data.slug}`,
		author: product.data.user.name,
		createdAt: product.data.createdAt,
		updatedAt: product.data.updatedAt,
		locales: "",
		posType: "product",
	});
}

const StoreRead = async ({ params, searchParams }) => {
	const awtdParams = await params;
	const awtdSearchParams = await searchParams;

	const { auth, settings } = await getGlobalData();

	const product = await getProduct(`/${awtdParams.id}`);

	const isOnline = auth?.data?.isOnline === true;
	const saved = await isOnWishlist(product?.data?._id, isOnline);

	// Draft It

	// Publish It

	// Trash It

	// Schedule It

	// Handle Trash All

	// Handle Delete All

	return (
		<>
			{settings?.data?.maintenance === false ? (
				<Suspense fallback={<Loading />}>
					<section className="bg-black py-5 text-bg-dark">
						<div className="container">
							{product.data.status === "published" ||
							awtdSearchParams.isAdmin === "true" ? (
								<div className="row">
									<Globalcontent classList={`col-lg-6`}>
										<Image
											className="img-fluid"
											src={
												product?.data?.files?.avatar?.location
													?.secure_location ||
												`https://source.unsplash.com/random/483x363`
											}
											alt=""
											width={727}
											height={727}
											priority
										/>
									</Globalcontent>
									<Globalcontent classList={`col-lg-6`}>
										<div className="d-flex justify-content-between">
											<small className="text-secondary text-uppercase">
												{product?.data?.category}
											</small>
											<small className="text-light text-decoration-underline text-uppercase">
												{product?.data?.inStock ? "In Stock" : "Out of Stock"}
											</small>
										</div>
										<h1>{product?.data?.title}</h1>
										<p className="text-secondary">{product?.data?.excerpt}</p>
										<p>
											<span className="fw-bold display-4 me-1">
												{stripeCurrencyFormatter(
													product?.data?.price?.inCentsFormat,
												)}
											</span>
											<span className="fw-bold display-6 text-secondary text-decoration-line-through">
												{stripeCurrencyFormatter(
													product?.data?.comparePrice?.inCentsFormat,
												)}
											</span>
										</p>
										<p>
											<span className="me-2">
												{product?.data?.stockQuantity} in stock
											</span>
											<span className="text-secondary">
												SKU: {product?.data?.sku}
											</span>
										</p>
										{/* Guests buy here too, so no sign in gate */}
										<AddToCartButton object={product?.data} />
										<WishlistButton
											object={product?.data}
											isOnline={isOnline}
											saved={saved}
											returnPath={`/store/${product?.data?._id}/${product?.data?.slug}`}
										/>
										<h2>Specifications</h2>
										{product?.data?.category === "weapons" && (
											<ul>
												<li>{product.data.caliber}</li>
												<li>Caliber</li>
											</ul>
										)}
									</Globalcontent>
								</div>
							) : (
								<p>Not visible</p>
							)}
						</div>
					</section>
				</Suspense>
			) : (
				<ErrorPage />
			)}
		</>
	);
};

export default StoreRead;
