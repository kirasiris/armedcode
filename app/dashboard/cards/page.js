import { buildMetadata } from "@/helpers/metadata";
import CardsClient from "@/components/dashboard/cardsclient";
import { getGlobalData } from "@/helpers/globalData";
import { getMyPaymentMethods } from "@/helpers/storeapi";

export async function generateMetadata() {
	const { settings } = await getGlobalData();

	return buildMetadata({
		title: `${settings?.data?.title} - Cards`,
		description: "The cards you have saved",
		favicon: settings?.data?.favicon?.location?.secure_location,
		postImage: settings.data.showcase_image?.location?.secure_location,
		imageWidth: "",
		imageHeight: "",
		videoWidth: "",
		videoHeight: "",
		card: "summary",
		robots: "noindex, nofollow",
		category: "",
		url: `/dashboard/cards`,
		author: "",
		createdAt: "",
		updatedAt: "",
		locales: "",
		posType: "page",
	});
}

const DashboardCardsIndex = async () => {
	const cards = await getMyPaymentMethods();

	return (
		<CardsClient
			initialCards={cards?.data || []}
			initialDefaultId={cards?.defaultPaymentMethodId || ""}
		/>
	);
};

export default DashboardCardsIndex;
