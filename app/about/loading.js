import { PublicReadPageSkeleton } from "@/components/global/publicskeletons";

const Loading = () => {
	return (
		<PublicReadPageSkeleton
			label="the about page"
			image={false}
			sidebar={false}
		/>
	);
};

export default Loading;
