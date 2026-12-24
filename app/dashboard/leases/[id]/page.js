import { notFound } from "next/navigation";
import { buildMetadata } from "@/helpers/metadata";
import LeaseDetail from "@/components/leases/detail";
import { getGlobalData } from "@/helpers/globalData";
import { getMyLease, getMyPaymentMethods } from "@/helpers/storeapi";

export async function generateMetadata({ params }) {
	const awtdParams = await params;
	const { settings } = await getGlobalData();

	return buildMetadata({
		title: `${settings?.data?.title} - Lease`,
		description: "Your lease",
		favicon: settings?.data?.favicon?.location?.secure_location,
		postImage: settings.data.showcase_image?.location?.secure_location,
		imageWidth: "",
		imageHeight: "",
		videoWidth: "",
		videoHeight: "",
		card: "summary",
		robots: "noindex, nofollow",
		category: "",
		url: `/dashboard/leases/${awtdParams?.id}`,
		author: "",
		createdAt: "",
		updatedAt: "",
		locales: "",
		posType: "page",
	});
}

const DashboardLeasePage = async ({ params }) => {
	const awtdParams = await params;

	// The API only ever hands back a lease the signed in tenant holds, so a
	// guessed id is a 404 here rather than somebody else's address
	const lease = await getMyLease(awtdParams.id);

	if (!lease?.success) notFound();

	const cards = await getMyPaymentMethods();

	return (
		<div className="p-3">
			<LeaseDetail
				lease={lease.data}
				cards={cards?.data || []}
				defaultPaymentMethodId={cards?.defaultPaymentMethodId || ""}
				basePath="/dashboard/leases"
			/>
		</div>
	);
};

export default DashboardLeasePage;
