import { notFound } from "next/navigation";
import { buildMetadata } from "@/helpers/metadata";
import InvoiceDetail from "@/components/invoices/detail";
import { getGlobalData } from "@/helpers/globalData";
import { getMyInvoice } from "@/helpers/storeapi";

export async function generateMetadata({ params }) {
	const awtdParams = await params;
	const { settings } = await getGlobalData();

	return buildMetadata({
		title: `${settings?.data?.title} - Invoice`,
		description: "Your invoice",
		favicon: settings?.data?.favicon?.location?.secure_location,
		postImage: settings.data.showcase_image?.location?.secure_location,
		imageWidth: "",
		imageHeight: "",
		videoWidth: "",
		videoHeight: "",
		card: "summary",
		robots: "noindex, nofollow",
		category: "",
		url: `/dashboard/invoices/${awtdParams?.id}`,
		author: "",
		createdAt: "",
		updatedAt: "",
		locales: "",
		posType: "page",
	});
}

const DashboardInvoiceRead = async ({ params }) => {
	const awtdParams = await params;

	// The API only hands an invoice back to the account it was made out to,
	// so a guessed id is a 404 here rather than somebody else's purchase
	const invoice = await getMyInvoice(awtdParams.id);

	if (!invoice?.success) notFound();

	const orderId = invoice.data?.order?._id || invoice.data?.order;

	return (
		<InvoiceDetail
			object={invoice.data}
			orderHref={orderId ? `/dashboard/orders/${orderId}` : ""}
		/>
	);
};

export default DashboardInvoiceRead;
