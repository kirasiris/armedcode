"use client";
import { usePathname } from "next/navigation";
import {
	PublicListPageSkeleton,
	PublicReadPageSkeleton,
} from "@/components/global/skeletons";

const LIST_ROUTES = ["category", "search"];

// useSearchParams() is deliberately not read here: this component is also used
// as a <Suspense fallback>, which renders outside its own boundary.
const Loading = () => {
	const [section, first] = (usePathname() || "").split("/").filter(Boolean);

	if (section !== "theme") return <>Loading themes...</>;

	if (!first || LIST_ROUTES.includes(first))
		return <PublicListPageSkeleton label="themes" />;
	return <PublicReadPageSkeleton label="theme" />;
};

export default Loading;
