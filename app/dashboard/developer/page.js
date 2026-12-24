import { buildMetadata } from "@/helpers/metadata";
import { getGlobalData } from "@/helpers/globalData";
import { getMyApiTokens, getMyDeveloperStatus } from "@/helpers/storeapi";
import DeveloperClient from "@/components/dashboard/developer/client";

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

/**
 * The developer programme.
 *
 * Nobody needs this to use the site: signed in here, an account already
 * reaches the API with its cookie and may create, update and delete whatever
 * belongs to it. This page is only for calling the same API from a project
 * of your own, which has no cookie to send.
 *
 * The status and the tokens are read together so the page arrives knowing
 * whether this account is a developer at all, rather than finding out after
 * a round trip. A developer who is not one yet has no tokens to read
 */
const DashboardDeveloperIndex = async () => {
	const status = await getMyDeveloperStatus();
	const tokens = status?.data?.isDeveloper ? await getMyApiTokens() : null;

	return <DeveloperClient initialStatus={status} initialTokens={tokens} />;
};

export default DashboardDeveloperIndex;
