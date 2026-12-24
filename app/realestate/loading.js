"use client";
import { usePathname } from "next/navigation";
import {
	PublicListPageSkeleton,
	PublicReadPageSkeleton,
} from "@/components/global/skeletons";

const LIST_ROUTES = ["search"];
const SECTIONS = ["realestate", "company"];

// useSearchParams() is deliberately not read here: this component is also used
// as a <Suspense fallback>, which renders outside its own boundary.
const Loading = () => {
	const [section, first] = (usePathname() || "").split("/").filter(Boolean);

	if (!SECTIONS.includes(section)) return <>Loading listings...</>;

	const label = section === "company" ? "companies" : "listings";

	if (!first || LIST_ROUTES.includes(first))
		return <PublicListPageSkeleton label={label} />;
	return <PublicReadPageSkeleton label={label} />;
};

export default Loading;
