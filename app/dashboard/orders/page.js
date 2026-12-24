import { buildMetadata } from "@/helpers/metadata";
import OrdersList from "@/components/orders/list";
import { getGlobalData } from "@/helpers/globalData";
import { getMyOrders } from "@/helpers/storeapi";

export async function generateMetadata() {
	const { settings } = await getGlobalData();

	return buildMetadata({
		title: `${settings?.data?.title} - Orders`,
		description: "Your past and current orders",
		favicon: settings?.data?.favicon?.location?.secure_location,
		postImage: settings.data.showcase_image?.location?.secure_location,
		imageWidth: "",
		imageHeight: "",
		videoWidth: "",
		videoHeight: "",
		card: "summary",
		robots: "noindex, nofollow",
		category: "",
		url: `/dashboard/orders`,
		author: "",
		createdAt: "",
		updatedAt: "",
		locales: "",
		posType: "page",
	});
}

/**
 * Orders live in the dashboard now, so there is no signed out branch here:
 * the dashboard layout sends anybody without an account to the login page,
 * and a guest who only has an order number uses /orders/lookup instead
 */
const DashboardOrdersIndex = async ({ searchParams }) => {
	const awtdSearchParams = await searchParams;
	const page = awtdSearchParams?.page || 1;
	const limit = awtdSearchParams?.limit || 25;
	const sort = awtdSearchParams?.sort || "-createdAt";

	const orders = await getMyOrders(`?page=${page}&limit=${limit}&sort=${sort}`);

	return <OrdersList objects={orders} basePath="/dashboard/orders" />;
};

export default DashboardOrdersIndex;
