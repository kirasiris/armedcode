import Link from "next/link";
import { buildMetadata } from "@/helpers/metadata";
import SaleDetail from "@/components/sales/detail";
import { getGlobalData } from "@/helpers/globalData";
import { getMySale } from "@/helpers/storeapi";

export async function generateMetadata({ params }) {
	const awtdParams = await params;
	const id = awtdParams?.id;
	const { settings } = await getGlobalData();

	return buildMetadata({
		title: `${settings?.data?.title} - Sale`,
		description: "One of your sales",
		favicon: settings?.data?.favicon?.location?.secure_location,
		postImage: settings.data.showcase_image?.location?.secure_location,
		imageWidth: "",
		imageHeight: "",
		videoWidth: "",
		videoHeight: "",
		card: "summary",
		robots: "noindex, nofollow",
		category: "",
		url: `/dashboard/sales/${id}`,
		author: "",
		createdAt: "",
		updatedAt: "",
		locales: "",
		posType: "page",
	});
}

/**
 * The id is the order's, not a sale's: a sale has no document of its own. The
 * API reads it as "this account's lines on that order", so an order it sold
 * nothing into is a miss here rather than somebody else's sale
 */
const DashboardSaleRead = async ({ params }) => {
	const awtdParams = await params;
	const id = awtdParams?.id;

	const sale = await getMySale(id);

	return (
		<div className="p-3">
			{sale?.success ? (
				<SaleDetail object={sale.data} />
			) : (
				<div className="border border-1 my-border-color rounded-1 text-center p-5">
					<p>We could not find that sale on your account</p>
					<Link
						href="/dashboard/sales"
						className="btn btn-secondary btn-sm text-uppercase"
					>
						Your sales
					</Link>
				</div>
			)}
		</div>
	);
};

export default DashboardSaleRead;
