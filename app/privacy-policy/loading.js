import { PublicReadPageSkeleton } from "@/components/global/skeletons";

const Loading = () => {
	return (
		<PublicReadPageSkeleton
			label="the privacy policy"
			image={false}
			sidebar={false}
		/>
	);
};

export default Loading;
