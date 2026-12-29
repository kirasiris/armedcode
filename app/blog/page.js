import { fetchurl } from "@/helpers/setTokenOnServer";
import List from "@/components/blog/list";
import ErrorPage from "@/layout/errorpage";
import { buildMetadata } from "@/helpers/metadata";
import { getGlobalData } from "@/helpers/globalData";

async function getBlogs(params) {
	const res = await fetchurl(
		`/global/blogs${params}&postType=blog&status=published&project=armedcodellc`,
		"GET",
		"no-cache",
	);
	return res;
}

export async function generateMetadata() {
	const { settings } = await getGlobalData();

	return buildMetadata({
		title: `${settings?.data?.title} - Blog`,
		description: "Learn everything about my programming and life journey",
		favicon: settings?.data?.favicon?.location?.secure_location,
		postImage: settings.data.showcase_image?.location?.secure_location,
		imageWidth: "",
		imageHeight: "",
		videoWidth: "",
		videoHeight: "",
		card: "summary",
		robots: "",
		category: "",
		url: `/blog`,
		author: "",
		createdAt: "",
		updatedAt: "",
		locales: "",
		posType: "page",
	});
}

const BlogIndex = async ({ params, searchParams }) => {
	const awtdSearchParams = await searchParams;
	const page = awtdSearchParams.page || 1;
	const limit = awtdSearchParams.limit || 10;
	const sort = awtdSearchParams.sort || "-publishedAt";
	const decrypt = awtdSearchParams.decrypt === "true" ? "&decrypt=true" : "";

	const { settings } = await getGlobalData();

	const getBlogsData = getBlogs(
		`?page=${page}&limit=${limit}&sort=${sort}${decrypt}`,
	);

	const [blogs] = await Promise.all([getBlogsData]);

	return (
		<>
			{settings?.data?.maintenance === false ? (
				<List
					objects={blogs}
					searchedKeyword=""
					searchParams={awtdSearchParams}
				/>
			) : (
				<ErrorPage />
			)}
		</>
	);
};

export default BlogIndex;
