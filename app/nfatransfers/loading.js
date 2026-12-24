"use client";
import { usePathname } from "next/navigation";
import {
	PublicListPageSkeleton,
	PublicReadPageSkeleton,
} from "@/components/global/skeletons";

// useSearchParams() is deliberately not read here: this component is also used
// as a <Suspense fallback>, which renders outside its own boundary.
const Loading = () => {
	const [section, first] = (usePathname() || "").split("/").filter(Boolean);

	if (section !== "nfatransfers") return <>Loading transfers...</>;

	if (!first)
		return (
			<PublicListPageSkeleton
				variant="rows"
				label="transfers"
				searchbar={false}
			/>
		);
	return (
		<PublicReadPageSkeleton label="transfer" image={false} sidebar={false} />
	);
};

export default Loading;
