import Link from "next/link";
import { buildMetadata } from "@/helpers/metadata";
import OrderDetail from "@/components/orders/detail";
import { getGlobalData } from "@/helpers/globalData";
import { getMyOrder, getInvoiceForOrder } from "@/helpers/storeapi";

export async function generateMetadata({ params }) {
	const awtdParams = await params;
	const id = awtdParams?.id;
	const { settings } = await getGlobalData();

	return buildMetadata({
		title: `${settings?.data?.title} - Order`,
		description: "Your order",
		favicon: settings?.data?.favicon?.location?.secure_location,
		postImage: settings.data.showcase_image?.location?.secure_location,
		imageWidth: "",
		imageHeight: "",
		videoWidth: "",
		videoHeight: "",
		card: "summary",
		robots: "noindex, nofollow",
		category: "",
		url: `/dashboard/orders/${id}`,
		author: "",
		createdAt: "",
		updatedAt: "",
		locales: "",
		posType: "page",
	});
}

const DashboardOrderRead = async ({ params }) => {
	const awtdParams = await params;
	const id = awtdParams?.id;

	// The API only ever returns an order to the account that owns it, so a
	// guessed id is a miss here rather than somebody else's purchase
	const order = await getMyOrder(id);

	// The invoice is a separate document, and an order placed before invoices
	// existed simply does not have one
	const invoice = order?.success ? await getInvoiceForOrder(id) : null;

	return (
		<div className="p-3">
			{order?.success ? (
				<>
					<OrderDetail object={order.data} canCancel />
					{invoice?.success && (
						<div className="d-flex justify-content-end mt-3">
							<Link
								href={`/dashboard/invoices/${invoice.data._id}`}
								className="btn btn-light btn-sm text-uppercase"
							>
								Invoice&nbsp;{invoice.data.invoiceNumber}
							</Link>
						</div>
					)}
				</>
			) : (
				<div className="border border-1 my-border-color rounded-1 text-center p-5">
					<p>We could not find that order on your account</p>
					<Link
						href="/orders/lookup"
						className="btn btn-secondary btn-sm text-uppercase"
					>
						Look up an order
					</Link>
				</div>
			)}
		</div>
	);
};

export default DashboardOrderRead;
