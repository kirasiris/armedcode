import { buildMetadata } from "@/helpers/metadata";
import SalesList from "@/components/sales/list";
import { getGlobalData } from "@/helpers/globalData";
import { getMySales } from "@/helpers/storeapi";

export async function generateMetadata() {
	const { settings } = await getGlobalData();

	return buildMetadata({
		title: `${settings?.data?.title} - Sales`,
		description: "What you have sold",
		favicon: settings?.data?.favicon?.location?.secure_location,
		postImage: settings.data.showcase_image?.location?.secure_location,
		imageWidth: "",
		imageHeight: "",
		videoWidth: "",
		videoHeight: "",
		card: "summary",
		robots: "noindex, nofollow",
		category: "",
		url: `/dashboard/sales`,
		author: "",
		createdAt: "",
		updatedAt: "",
		locales: "",
		posType: "page",
	});
}

/**
 * Orders are what this account bought; sales are what it sold. The API works
 * out which lines belong to the signed in seller, so nothing here asks for a
 * seller: asking for somebody else's is not something this page can do
 */
const DashboardSalesIndex = async ({ searchParams }) => {
	const awtdSearchParams = await searchParams;
	const page = awtdSearchParams?.page || 1;
	const limit = awtdSearchParams?.limit || 25;
	const sort = awtdSearchParams?.sort || "-createdAt";

	const sales = await getMySales(`?page=${page}&limit=${limit}&sort=${sort}`);

	return <SalesList objects={sales} basePath="/dashboard/sales" />;
};

export default DashboardSalesIndex;
