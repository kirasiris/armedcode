import ErrorPage from "@/layout/errorpage";
import Header from "@/layout/header";
import { buildMetadata } from "@/helpers/metadata";
import Globalcontent from "@/layout/content";
import CompleteClient from "@/components/checkout/completeclient";
import { getGlobalData } from "@/helpers/globalData";

export async function generateMetadata() {
	const { settings } = await getGlobalData();

	return buildMetadata({
		title: `${settings?.data?.title} - Order confirmed`,
		description: "Your order is confirmed",
		favicon: settings?.data?.favicon?.location?.secure_location,
		postImage: settings.data.showcase_image?.location?.secure_location,
		imageWidth: "",
		imageHeight: "",
		videoWidth: "",
		videoHeight: "",
		card: "summary",
		robots: "noindex, nofollow",
		category: "",
		url: `/checkout/complete`,
		author: "",
		createdAt: "",
		updatedAt: "",
		locales: "",
		posType: "page",
	});
}

const CheckoutComplete = async ({ searchParams }) => {
	const awtdSearchParams = await searchParams;
	const orderId = awtdSearchParams?.orderId || "";

	const { auth, settings } = await getGlobalData();

	return (
		<>
			{settings?.data?.maintenance === false ? (
				<>
					<Header title="Order confirmed" description="" />
					<section className="bg-black py-5 text-bg-dark">
						<div className="container">
							<div className="row justify-content-center">
								<Globalcontent classList="col-lg-8">
									<CompleteClient orderId={orderId} auth={auth} />
								</Globalcontent>
							</div>
						</div>
					</section>
				</>
			) : (
				<ErrorPage />
			)}
		</>
	);
};

export default CheckoutComplete;
