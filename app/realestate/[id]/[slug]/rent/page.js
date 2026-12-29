import { notFound, redirect } from "next/navigation";
import ErrorPage from "@/layout/errorpage";
import Header from "@/layout/header";
import { buildMetadata } from "@/helpers/metadata";
import RentClient from "@/components/realestates/rentclient";
import { fetchurl } from "@/helpers/setTokenOnServer";
import { getGlobalData } from "@/helpers/globalData";
import { getMyPaymentMethods } from "@/helpers/storeapi";

async function getRealEstate(id) {
	const res = await fetchurl(`/global/realestates/${id}`, "GET", "no-cache");
	if (!res.success) notFound();
	return res;
}

export async function generateMetadata({ params }) {
	const awtdParams = await params;
	const { settings } = await getGlobalData();
	const realestate = await getRealEstate(awtdParams.id);

	return buildMetadata({
		title: `${settings?.data?.title} - Rent ${realestate.data.title}`,
		description: `Start a monthly lease on ${realestate.data.title}`,
		favicon: settings?.data?.favicon?.location?.secure_location,
		postImage: realestate.data.files?.avatar?.location?.secure_location,
		imageWidth: "",
		imageHeight: "",
		videoWidth: "",
		videoHeight: "",
		card: "summary",
		robots: "noindex, nofollow",
		category: realestate.data.buldingType,
		url: `/realestate/${awtdParams.id}/${awtdParams.slug}/rent`,
		author: "",
		createdAt: "",
		updatedAt: "",
		locales: "",
		posType: "page",
	});
}

const RentRealEstate = async ({ params }) => {
	const awtdParams = await params;

	const { auth, settings } = await getGlobalData();

	// Renting is the one thing on this storefront a guest cannot do: the rent
	// has to be charged to somebody every month. The API refuses it too, this
	// only saves the trip
	if (auth?.data?.isOnline !== true) {
		redirect(
			`/auth/login?returnpage=${encodeURIComponent(
				`/realestate/${awtdParams.id}/${awtdParams.slug}/rent`,
			)}`,
		);
	}

	const realestate = await getRealEstate(awtdParams.id);

	// A final sale goes through the cart, so there is nothing to sign here
	if (realestate.data.listingType !== "rent") {
		redirect(`/realestate/${awtdParams.id}/${awtdParams.slug}`);
	}

	const cards = await getMyPaymentMethods();

	return (
		<>
			{settings?.data?.maintenance === false ? (
				<>
					<Header
						title={`Rent ${realestate.data.title}`}
						description="Pick the card your rent comes out of, and the lease starts today."
					/>
					<section className="bg-black py-5 text-bg-dark">
						<div className="container">
							<RentClient
								listing={realestate.data}
								rental={realestate.rental}
								cards={cards?.data || []}
								defaultPaymentMethodId={cards?.defaultPaymentMethodId || ""}
							/>
						</div>
					</section>
				</>
			) : (
				<ErrorPage />
			)}
		</>
	);
};

export default RentRealEstate;
