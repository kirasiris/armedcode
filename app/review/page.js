import { fetchurl, getAuthTokenOnServer } from "@/helpers/setTokenOnServer";
import List from "@/components/review/list";
import ErrorPage from "@/layout/errorpage";
import { buildMetadata } from "@/helpers/metadata";
import { getGlobalData } from "@/helpers/globalData";

async function getReviews(params) {
	const res = await fetchurl(
		`/global/comments${params}&postType=review&status=published&decrypt=true`,
		"GET",
		"no-cache",
	);
	return res;
}

export async function generateMetadata() {
	const { settings } = await getGlobalData();

	return buildMetadata({
		title: `${settings?.data?.title} - Reviews`,
		description: "Check my customer reviews",
		favicon: settings?.data?.favicon?.location?.secure_location,
		postImage: settings.data.showcase_image?.location?.secure_location,
		imageWidth: "",
		imageHeight: "",
		videoWidth: "",
		videoHeight: "",
		card: "summary",
		robots: "",
		category: "",
		url: `/review`,
		author: "",
		createdAt: "",
		updatedAt: "",
		locales: "",
		posType: "page",
	});
}

const ReviewIndex = async ({ params, searchParams }) => {
	const awtdSearchParams = await searchParams;
	const page = awtdSearchParams.page || 1;
	const limit = awtdSearchParams.limit || 10;
	const sort = awtdSearchParams.sort || "-publishedAt";
	const rating =
		awtdSearchParams.rating !== undefined
			? `&rating=${awtdSearchParams.rating}`
			: "";

	const token = await getAuthTokenOnServer();

	const { auth, settings } = await getGlobalData();

	const getReviewsData = getReviews(
		`?page=${page}&limit=${limit}&sort=${sort}${rating}`,
	);

	const [reviews] = await Promise.all([getReviewsData]);

	return (
		<>
			{settings?.data?.maintenance === false ? (
				<List
					auth={auth}
					token={token}
					objects={reviews}
					searchParams={awtdSearchParams}
					returtopageurl="/review"
				/>
			) : (
				<ErrorPage />
			)}
		</>
	);
};

export default ReviewIndex;
