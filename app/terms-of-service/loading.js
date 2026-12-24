import { PublicReadPageSkeleton } from "@/components/global/skeletons";

const Loading = () => {
	return (
		<PublicReadPageSkeleton
			label="the terms of service"
			image={false}
			sidebar={false}
		/>
	);
};

export default Loading;
