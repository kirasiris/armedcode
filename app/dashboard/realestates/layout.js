import SellerStatus from "@/components/dashboard/sellerstatus";

const DashboardRealEstatesLayout = ({ children }) => (
	<>
		<SellerStatus />
		{children}
	</>
);

export default DashboardRealEstatesLayout;
