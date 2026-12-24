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

	if (section !== "store") return <>Loading products...</>;

	if (!first || LIST_ROUTES.includes(first))
		return <PublicListPageSkeleton label="products" />;
	return <PublicReadPageSkeleton label="product" sidebar={false} />;
};

export default Loading;
