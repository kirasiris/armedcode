import { Suspense } from "react";
import { fetchurl, getUserOnServer } from "@/helpers/setTokenOnServer";
import DashboardStatusesMenu from "@/components/dashboard/dashboardstatusesmenu";
import List from "@/components/nfabusiness/products/list";
import { ListSkeleton } from "@/components/nfabusiness/skeletons";

async function getProducts(params) {
	const res = await fetchurl(
		`/global/products${params}&postType=product&status=published`,
		"GET",
		"no-cache",
	);
	return res instanceof Error ? { status: "error", message: res.message } : res;
}

const DashboardProductsPublishedIndex = async ({ params, searchParams }) => {
	const awtdParams = await params;
	const awtdSearchParams = await searchParams;
	const page = awtdSearchParams.page || 1;
	const limit = awtdSearchParams.limit || 10;
	const sort = awtdSearchParams.sort || "-createdAt";

	const auth = await getUserOnServer();

	const products = await getProducts(
		`?user=${auth?.userId}&page=${page}&limit=${limit}&sort=${sort}`,
	);

	return (
		<div className="container-fluid px-0">
			<DashboardStatusesMenu
				allLink="/dashboard/products"
				publishedLink="/dashboard/products/published"
				draftLink="/dashboard/products/draft"
				scheduledLink="/dashboard/products/scheduled"
				trashedLink="/dashboard/products/trashed"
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
					fallback={<ListSkeleton section="products" rows={limit} />}
				>
					<List
						stripeChargesEnabled={auth?.userStripeChargesEnabled}
						allLink="/dashboard/products"
						pageText="Products"
						addLink="/dashboard/products/create"
						searchOn="/dashboard/products"
						searchedKeyword=""
						objects={products}
						searchParams={awtdSearchParams}
						statusFilter="published"
						postType="product"
					/>
				</Suspense>
			</div>
		</div>
	);
};

export default DashboardProductsPublishedIndex;
