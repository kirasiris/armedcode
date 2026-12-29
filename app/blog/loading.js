"use client";
import { usePathname } from "next/navigation";
import {
	DashboardListPageSkeleton,
	PublicListPageSkeleton,
	PublicReadPageSkeleton,
} from "@/components/global/publicskeletons";

// useSearchParams() is deliberately not read here: this component is also used
// as a <Suspense fallback>, which renders outside its own boundary.
const Loading = () => {
	const [section, first] = (usePathname() || "").split("/").filter(Boolean);

	// Shared by the dashboard and the cart address pages, which render it inside
	// their own layout rather than as a full page.
	if (section !== "blog") return <DashboardListPageSkeleton count={5} />;

	if (!first) return <PublicListPageSkeleton variant="rows" label="articles" />;
	return <PublicReadPageSkeleton label="article" />;
};

export default Loading;
