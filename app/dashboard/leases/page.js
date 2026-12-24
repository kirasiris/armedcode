import { buildMetadata } from "@/helpers/metadata";
import LeasesList from "@/components/leases/list";
import { getGlobalData } from "@/helpers/globalData";
import { getMyLeases } from "@/helpers/storeapi";

export async function generateMetadata() {
	const { settings } = await getGlobalData();

	return buildMetadata({
		title: `${settings?.data?.title} - Leases`,
		description: "The properties you rent, and what each one costs",
		favicon: settings?.data?.favicon?.location?.secure_location,
		postImage: settings.data.showcase_image?.location?.secure_location,
		imageWidth: "",
		imageHeight: "",
		videoWidth: "",
		videoHeight: "",
		card: "summary",
		robots: "noindex, nofollow",
		category: "",
		url: `/dashboard/leases`,
		author: "",
		createdAt: "",
		updatedAt: "",
		locales: "",
		posType: "page",
	});
}

/**
 * A lease always has a tenant on it, which is why this sits behind the
 * dashboard layout: there was never anything a guest could be shown here
 */
const DashboardLeasesIndex = async ({ searchParams }) => {
	const awtdSearchParams = await searchParams;
	const page = awtdSearchParams?.page || 1;
	const limit = awtdSearchParams?.limit || 25;
	const sort = awtdSearchParams?.sort || "-createdAt";

	const leases = await getMyLeases(`?page=${page}&limit=${limit}&sort=${sort}`);

	return <LeasesList objects={leases} basePath="/dashboard/leases" />;
};

export default DashboardLeasesIndex;
