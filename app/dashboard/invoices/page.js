import { buildMetadata } from "@/helpers/metadata";
import InvoicesList from "@/components/invoices/list";
import { getGlobalData } from "@/helpers/globalData";
import { getMyInvoices } from "@/helpers/storeapi";

export async function generateMetadata() {
	const { settings } = await getGlobalData();

	return buildMetadata({
		title: `${settings?.data?.title} - Invoices`,
		description: "Every invoice on your account",
		favicon: settings?.data?.favicon?.location?.secure_location,
		postImage: settings.data.showcase_image?.location?.secure_location,
		imageWidth: "",
		imageHeight: "",
		videoWidth: "",
		videoHeight: "",
		card: "summary",
		robots: "noindex, nofollow",
		category: "",
		url: `/dashboard/invoices`,
		author: "",
		createdAt: "",
		updatedAt: "",
		locales: "",
		posType: "page",
	});
}

/**
 * Invoices are written by the API, never here: one lands the moment a
 * purchase goes through and again every month a rent payment is taken. This
 * is only where they are read back
 */
const DashboardInvoicesIndex = async ({ searchParams }) => {
	const awtdSearchParams = await searchParams;
	const page = awtdSearchParams?.page || 1;
	const limit = awtdSearchParams?.limit || 25;
	const sort = awtdSearchParams?.sort || "-issuedAt";
	// A lease links here to show only its own rent invoices
	const lease = awtdSearchParams?.lease
		? `&lease=${awtdSearchParams.lease}`
		: "";

	const invoices = await getMyInvoices(
		`?page=${page}&limit=${limit}&sort=${sort}${lease}`,
	);

	return <InvoicesList objects={invoices} basePath="/dashboard/invoices" />;
};

export default DashboardInvoicesIndex;
