import { Suspense } from "react";
import { fetchurl, getUserOnServer } from "@/helpers/setTokenOnServer";
import DashboardStatusesMenu from "@/components/dashboard/dashboardstatusesmenu";
import List from "@/components/nfabusiness/courses/list";
import { ListSkeleton } from "@/components/nfabusiness/skeletons";

async function getCourses(params) {
	const res = await fetchurl(
		`/global/courses${params}&postType=course`,
		"GET",
		"no-cache",
	);
	return res instanceof Error ? { status: "error", message: res.message } : res;
}

const DashboardCoursesSearchIndex = async ({ params, searchParams }) => {
	const awtdParams = await params;
	const awtdSearchParams = await searchParams;
	const keyword = awtdSearchParams.keyword || "";
	const page = awtdSearchParams.page || 1;
	const limit = awtdSearchParams.limit || 10;
	const sort = awtdSearchParams.sort || "-createdAt";
	const keywordQuery =
		keyword !== "" && keyword !== undefined ? `&keyword=${keyword}` : "";

	const auth = await getUserOnServer();

	const courses = await getCourses(
		`?user=${auth?.userId}&page=${page}&limit=${limit}&sort=${sort}${keywordQuery}`,
	);

	return (
		<div className="container-fluid px-0">
			<DashboardStatusesMenu
				allLink="/dashboard/courses"
				publishedLink="/dashboard/courses/published"
				draftLink="/dashboard/courses/draft"
				scheduledLink="/dashboard/courses/scheduled"
				trashedLink="/dashboard/courses/trashed"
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
					fallback={<ListSkeleton section="courses" rows={limit} />}
				>
					<List
						stripeChargesEnabled={auth?.userStripeChargesEnabled}
						allLink="/dashboard/courses"
						pageText="Courses"
						addLink="/dashboard/courses/create"
						searchOn="/dashboard/courses"
						searchedKeyword={keyword}
						objects={courses}
						searchParams={awtdSearchParams}
						statusFilter=""
						postType="course"
					/>
				</Suspense>
			</div>
		</div>
	);
};

export default DashboardCoursesSearchIndex;
