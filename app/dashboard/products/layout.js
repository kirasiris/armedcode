import SellerStatus from "@/components/dashboard/sellerstatus";

/**
 * Wraps every products screen, index and form alike, so the reason a listing
 * cannot be published is on the page before the button is pressed rather
 * than after the API refuses it
 */
const DashboardProductsLayout = ({ children }) => (
	<>
		<SellerStatus />
		{children}
	</>
);

export default DashboardProductsLayout;
