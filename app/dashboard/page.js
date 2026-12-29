import { redirect } from "next/navigation";
import Header from "@/layout/header";
import Globalcontent from "@/layout/content";
import NewsFeedCard from "@/components/dashboard/newsfeedcard";
import SummaryCard from "@/components/dashboard/summarycard";
import { isEmptyPage, isFailure } from "@/helpers/filemanagerhelpers";
import { fetchurl, getUserOnServer } from "@/helpers/setTokenOnServer";
import { getGlobalData } from "@/helpers/globalData";
import { getDashboardNews } from "@/helpers/newsfeed";
import { getMyInvoices, getMyLeases, getMyOrders } from "@/helpers/storeapi";
import { readWishlist } from "@/helpers/wishlistapi";

const listQuery = { page: 1, limit: 10, sort: `-createdAt` };

async function getCatalog(userId, postType) {
	return fetchurl(
		`/global/products?user=${userId}&postType=${postType}&limit=1`,
		"GET",
		"no-cache",
	);
}

// An empty collection answers 404 rather than an empty page, so a zero and a
// failure have to be told apart before either is put on a card
const countOf = (res) => {
	if (isEmptyPage(res)) return 0;
	if (isFailure(res)) return `—`;
	return res?.countAll ?? res?.count ?? 0;
};

const loaded = (res, text) =>
	isFailure(res) && !isEmptyPage(res) ? `Could not be read` : text;

const DashboardIndex = async ({ params, searchParams }) => {
	const awtdParams = await params;
	const awtdSearchParams = await searchParams;

	// Set cookies
	if (awtdSearchParams?.xAuthToken) {
		redirect(`/auth/set-token?xAuthToken=${awtdSearchParams?.xAuthToken}`);
	}

	const { auth } = await getGlobalData();
	const user = await getUserOnServer();

	const [
		products,
		courses,
		realestates,
		orders,
		invoices,
		leases,
		wishlist,
		news,
	] = await Promise.all([
		getCatalog(user?.userId, `product`),
		getCatalog(user?.userId, `course`),
		getCatalog(user?.userId, `realestate`),
		getMyOrders(`?limit=1`),
		getMyInvoices(`?limit=1`),
		getMyLeases(`?limit=1`),
		readWishlist(),
		getDashboardNews(),
	]);

	return (
		<>
			<Header
				title={`Welcome back!, ${auth?.data?.username || `there`}`}
				description="Everything you sell, everything you have bought, and what moved in the industry today."
				headerClasses="bg-secondary border-bottom mb-4 py-5"
			/>
			<div className="container-fluid px-0">
				<div className="row">
					<SummaryCard
						title="Products"
						value={countOf(products)}
						subtext={loaded(products, `Listed in the shop`)}
						myLink="/dashboard/products"
						myQuery={listQuery}
					/>
					<SummaryCard
						title="Courses"
						value={countOf(courses)}
						subtext={loaded(courses, `Yours to teach`)}
						myLink="/dashboard/courses"
						myQuery={listQuery}
					/>
					<SummaryCard
						title="Real estate"
						value={countOf(realestates)}
						subtext={loaded(realestates, `Sold and let`)}
						myLink="/dashboard/realestates"
						myQuery={listQuery}
					/>
					<SummaryCard
						title="Orders"
						value={countOf(orders)}
						subtext={loaded(orders, `Everything you have bought`)}
						myLink="/dashboard/orders"
						myQuery={listQuery}
					/>
					<SummaryCard
						title="Invoices"
						value={countOf(invoices)}
						subtext={loaded(invoices, `One for every payment`)}
						myLink="/dashboard/invoices"
						myQuery={listQuery}
					/>
					<SummaryCard
						title="Leases"
						value={countOf(leases)}
						subtext={loaded(leases, `Rent taken every month`)}
						myLink="/dashboard/leases"
						myQuery={listQuery}
					/>
					<SummaryCard
						title="Wishlist"
						value={
							isFailure(wishlist) ? `—` : (wishlist?.data?.totalItems ?? 0)
						}
						subtext={loaded(wishlist, `Saved for later`)}
						myLink="/dashboard/wishlist"
						myQuery={{}}
					/>
					<SummaryCard
						title="Cards"
						value={user?.userStripeChargesEnabled === "true" ? `On` : `Off`}
						subtext="Payouts and saved cards"
						myLink="/dashboard/cards"
						myQuery={{}}
					/>
				</div>
				<div className="row">
					<Globalcontent classList="col-12">
						<NewsFeedCard news={news} />
					</Globalcontent>
				</div>
			</div>
		</>
	);
};

export default DashboardIndex;
