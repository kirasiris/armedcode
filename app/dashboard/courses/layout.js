import SellerStatus from "@/components/dashboard/sellerstatus";

const DashboardCoursesLayout = ({ children }) => (
	<>
		<SellerStatus />
		{children}
	</>
);

export default DashboardCoursesLayout;
