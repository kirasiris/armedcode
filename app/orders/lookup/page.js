import ErrorPage from "@/layout/errorpage";
import Header from "@/layout/header";
import { buildMetadata } from "@/helpers/metadata";
import Globalcontent from "@/layout/content";
import LookupClient from "@/components/orders/lookupclient";
import { getGlobalData } from "@/helpers/globalData";

export async function generateMetadata() {
	const { settings } = await getGlobalData();

	return buildMetadata({
		title: `${settings?.data?.title} - Track an order`,
		description: "Look up an order with its number",
		favicon: settings?.data?.favicon?.location?.secure_location,
		postImage: settings.data.showcase_image?.location?.secure_location,
		imageWidth: "",
		imageHeight: "",
		videoWidth: "",
		videoHeight: "",
		card: "summary",
		robots: "noindex, nofollow",
		category: "",
		url: `/orders/lookup`,
		author: "",
		createdAt: "",
		updatedAt: "",
		locales: "",
		posType: "page",
	});
}

const OrderLookup = async ({ searchParams }) => {
	const awtdSearchParams = await searchParams;
	const orderNumber = awtdSearchParams?.orderNumber || "";

	const { settings } = await getGlobalData();

	return (
		<>
			{settings?.data?.maintenance === false ? (
				<>
					<Header
						title="Track an order"
						description="No account needed. Use the order number from your receipt and the email it went to."
					/>
					<section className="bg-black py-5 text-bg-dark">
						<div className="container">
							<div className="row justify-content-center">
								<Globalcontent classList="col-lg-9">
									<LookupClient initialOrderNumber={orderNumber} />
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

export default OrderLookup;
