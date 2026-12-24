"use client";
import { usePathname } from "next/navigation";
import {
	PublicListPageSkeleton,
	PublicReadPageSkeleton,
} from "@/components/global/skeletons";

const LIST_ROUTES = ["search"];

// useSearchParams() is deliberately not read here: this component is also used
// as a <Suspense fallback>, which renders outside its own boundary.
const Loading = () => {
	const [section, first] = (usePathname() || "").split("/").filter(Boolean);

	if (section !== "job") return <>Loading jobs...</>;

	if (!first || LIST_ROUTES.includes(first))
		return <PublicListPageSkeleton label="jobs" />;
	return <PublicReadPageSkeleton label="job" image={false} sidebar={false} />;
};

export default Loading;
