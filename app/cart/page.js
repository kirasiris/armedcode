import { fetchurl } from "@/helpers/setTokenOnServer";
import List from "@/components/cart/list";
import ErrorPage from "@/layout/errorpage";
import { buildMetadata } from "@/helpers/metadata";
import { getGlobalData } from "@/helpers/globalData";

async function getCarts(params) {
	const res = await fetchurl(`/global/carts${params}`, "GET", "no-cache");
	return res;
}

export async function generateMetadata() {
	const { settings } = await getGlobalData();

	return buildMetadata({
		title: `${settings?.data?.title} - Cart`,
		description: "Check your items before checkout!",
		favicon: settings?.data?.favicon?.location?.secure_location,
		postImage: settings.data.showcase_image?.location?.secure_location,
		imageWidth: "",
		imageHeight: "",
		videoWidth: "",
		videoHeight: "",
		card: "summary",
		robots: "",
		category: "",
		url: `/cart`,
		author: "",
		createdAt: "",
		updatedAt: "",
		locales: "",
		posType: "page",
	});
}

const CartIndex = async ({ params, searchParams }) => {
	const awtdSearchParams = await searchParams;
	const page = awtdSearchParams.page || 1;
	const sort = awtdSearchParams.sort || "-createdAt";
	const decrypt = awtdSearchParams.decrypt === "true" ? "&decrypt=true" : "";

	const { auth, settings } = await getGlobalData();

	// A guest has no saved cart on the server, only the one in their browser
	const carts = auth?.data?.isOnline
		? await getCarts(
				`?user=${auth?.data?._id}&page=${page}&sort=${sort}${decrypt}`,
			)
		: { data: [] };

	return (
		<>
			{settings?.data?.maintenance === false ? (
				<List auth={auth} objects={carts} />
			) : (
				<ErrorPage />
			)}
		</>
	);
};

export default CartIndex;
