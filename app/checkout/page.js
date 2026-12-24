import ErrorPage from "@/layout/errorpage";
import Header from "@/layout/header";
import { buildMetadata } from "@/helpers/metadata";
import CheckoutClient from "@/components/checkout/checkoutclient";
import { getGlobalData } from "@/helpers/globalData";

export async function generateMetadata() {
	const { settings } = await getGlobalData();

	return buildMetadata({
		title: `${settings?.data?.title} - Checkout`,
		description: "Complete your order",
		favicon: settings?.data?.favicon?.location?.secure_location,
		postImage: settings.data.showcase_image?.location?.secure_location,
		imageWidth: "",
		imageHeight: "",
		videoWidth: "",
		videoHeight: "",
		card: "summary",
		robots: "noindex, nofollow",
		category: "",
		url: `/checkout`,
		author: "",
		createdAt: "",
		updatedAt: "",
		locales: "",
		posType: "page",
	});
}

const CheckoutIndex = async () => {
	const { auth, settings } = await getGlobalData();

	// Stripe needs an absolute return_url for the payment methods that send the
	// buyer to their bank and back
	const returnOrigin = (process.env.NEXT_PUBLIC_WEBSITE_URL || "").replace(
		/\/$/,
		"",
	);

	return (
		<>
			{settings?.data?.maintenance === false ? (
				<>
					<Header
						title="Checkout"
						description="Enter where this is going and how you would like to pay."
					/>
					<section className="bg-black py-5 text-bg-dark">
						<div className="container">
							<CheckoutClient auth={auth} returnOrigin={returnOrigin} />
						</div>
					</section>
				</>
			) : (
				<ErrorPage />
			)}
		</>
	);
};

export default CheckoutIndex;
