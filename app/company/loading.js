"use client";
import { usePathname } from "next/navigation";
import {
	LoadingStatus,
	PublicReadPageSkeleton,
} from "@/components/global/publicskeletons";

const Loading = () => {
	const [section, first] = (usePathname() || "").split("/").filter(Boolean);

	if (section !== "company") return <>Loading companies...</>;

	if (!first)
		return (
			<div
				className="d-flex align-items-center justify-content-center bg-black text-bg-dark"
				style={{ height: "100dvh" }}
			>
				<LoadingStatus text="Loading the company map..." />
				<span
					className="spinner-border text-light"
					role="presentation"
					aria-hidden="true"
				/>
			</div>
		);
	return <PublicReadPageSkeleton label="company" />;
};

export default Loading;
