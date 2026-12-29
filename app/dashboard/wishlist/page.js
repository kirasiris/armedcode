import { isFailure } from "@/helpers/filemanagerhelpers";
import { buildMetadata } from "@/helpers/metadata";
import { getGlobalData } from "@/helpers/globalData";
import { readWishlist } from "@/helpers/wishlistapi";
import List from "@/components/nfabusiness/wishlist/list";

export async function generateMetadata() {
	const { settings } = await getGlobalData();

	return buildMetadata({
		title: `${settings?.data?.title} - Wishlist`,
		description: "What you have saved for later",
		favicon: settings?.data?.favicon?.location?.secure_location,
		postImage: settings?.data?.showcase_image?.location?.secure_location,
		imageWidth: "",
		imageHeight: "",
		videoWidth: "",
		videoHeight: "",
		card: "summary",
		robots: "noindex, nofollow",
		category: "",
		url: `/dashboard/wishlist`,
		author: "",
		createdAt: "",
		updatedAt: "",
		locales: "",
		posType: "page",
	});
}

const DashboardWishlistIndex = async () => {
	const wishlist = await readWishlist();

	return (
		<List
			wishlist={wishlist?.data || {}}
			loadError={
				isFailure(wishlist)
					? wishlist?.message || `Could not read your wishlist`
					: ``
			}
		/>
	);
};

export default DashboardWishlistIndex;
