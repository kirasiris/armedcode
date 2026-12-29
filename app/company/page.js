import { fetchurl } from "@/helpers/setTokenOnServer";
import ErrorPage from "@/layout/errorpage";
import { buildMetadata } from "@/helpers/metadata";
import { getGlobalData } from "@/helpers/globalData";
import CompanyMapExplorer from "@/components/company/companiesmapexplorer";

async function getCompanies(params) {
	const res = await fetchurl(
		`/global/companies${params}&status=published`,
		"GET",
		"no-cache",
	);
	return res;
}

export async function generateMetadata() {
	const { settings } = await getGlobalData();

	return buildMetadata({
		title: `${settings?.data?.title} - Companies`,
		description: "Find companies you might be interested on!",
		favicon: settings?.data?.favicon?.location?.secure_location,
		postImage: settings.data.showcase_image?.location?.secure_location,
		imageWidth: "800",
		imageHeight: "450",
		videoWidth: "",
		videoHeight: "",
		card: "summary",
		robots: "",
		category: "",
		url: "/company",
		author: "",
		createdAt: "",
		updatedAt: "",
		locales: "",
		posType: "page",
	});
}

const CompanyIndex = async ({ params, searchParams }) => {
	const awtdSearchParams = await searchParams;
	const page = awtdSearchParams.page || 1;
	const limit = awtdSearchParams.limit || 10;
	const sort = awtdSearchParams.sort || "-publishedAt";
	const decrypt = awtdSearchParams.decrypt === "true" ? "&decrypt=true" : "";

	const { settings } = await getGlobalData();

	const getNFATransfersData = getCompanies(
		`?page=${page}&limit=${limit}&sort=${sort}${decrypt}`,
	);

	const [companies] = await Promise.all([getNFATransfersData]);

	return (
		<>
			{settings?.data?.maintenance === false ? (
				<CompanyMapExplorer
					objects={companies}
					searchParams={awtdSearchParams}
				/>
			) : (
				<ErrorPage />
			)}
		</>
	);
};

export default CompanyIndex;
