import { buildMetadata } from "@/helpers/metadata";
import { getGlobalData } from "@/helpers/globalData";
import { getMyApiTokens, getMyDeveloperStatus } from "@/helpers/storeapi";
import DeveloperClient from "@/components/nfabusiness/developer/client";

export async function generateMetadata() {
	const { settings } = await getGlobalData();

	return buildMetadata({
		title: `${settings?.data?.title} - Developer`,
		description: "Your secret tokens and what they are allowed to spend",
		favicon: settings?.data?.favicon?.location?.secure_location,
		postImage: settings.data.showcase_image?.location?.secure_location,
		imageWidth: "",
		imageHeight: "",
		videoWidth: "",
		videoHeight: "",
		card: "summary",
		robots: "noindex, nofollow",
		category: "",
		url: `/dashboard/developer`,
		author: "",
		createdAt: "",
		updatedAt: "",
		locales: "",
		posType: "page",
	});
}

const DashboardDeveloperIndex = async () => {
	const status = await getMyDeveloperStatus();
	const tokens = status?.data?.isDeveloper ? await getMyApiTokens() : null;

	return <DeveloperClient initialStatus={status} initialTokens={tokens} />;
};

export default DashboardDeveloperIndex;
