import { Suspense } from "react";
import { fetchurl, getUserOnServer } from "@/helpers/setTokenOnServer";
import DashboardStatusesMenu from "@/components/dashboard/dashboardstatusesmenu";
import List from "@/components/nfabusiness/realestates/list";
import { ListSkeleton } from "@/components/nfabusiness/skeletons";

async function getRealEstates(params) {
	const res = await fetchurl(
		`/global/realestates${params}&postType=realestate`,
		"GET",
		"no-cache",
	);
	return res instanceof Error ? { status: "error", message: res.message } : res;
}

const DashboardRealEstatesSearchIndex = async ({ params, searchParams }) => {
	const awtdParams = await params;
	const awtdSearchParams = await searchParams;
	const keyword = awtdSearchParams.keyword || "";
	const page = awtdSearchParams.page || 1;
	const limit = awtdSearchParams.limit || 10;
	const sort = awtdSearchParams.sort || "-createdAt";
	const keywordQuery =
		keyword !== "" && keyword !== undefined ? `&keyword=${keyword}` : "";

	const auth = await getUserOnServer();

	const realestates = await getRealEstates(
		`?user=${auth?.userId}&page=${page}&limit=${limit}&sort=${sort}${keywordQuery}`,
	);

	return (
		<div className="container-fluid px-0">
			<DashboardStatusesMenu
				allLink="/dashboard/realestates"
				publishedLink="/dashboard/realestates/published"
				draftLink="/dashboard/realestates/draft"
				scheduledLink="/dashboard/realestates/scheduled"
				trashedLink="/dashboard/realestates/trashed"
				filledLink=""
				categoriesLink=""
				categoryType=""
				pendingLink=""
				fbiDeniedLink=""
				acquiredLink=""
				disposedLink=""
				activatedLink=""
				disactivatedLink=""
			/>
			<div className="card rounded-0">
				<Suspense
					key={new URLSearchParams(awtdSearchParams).toString()}
					fallback={<ListSkeleton section="realestates" rows={limit} />}
				>
					<List
						stripeChargesEnabled={auth?.userStripeChargesEnabled}
						allLink="/dashboard/realestates"
						pageText="Real Estates"
						addLink="/dashboard/realestates/create"
						searchOn="/dashboard/realestates"
						searchedKeyword={keyword}
						objects={realestates}
						searchParams={awtdSearchParams}
						statusFilter=""
						postType="realestate"
					/>
				</Suspense>
			</div>
		</div>
	);
};

export default DashboardRealEstatesSearchIndex;
