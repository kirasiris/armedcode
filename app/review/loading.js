import { PublicListPageSkeleton } from "@/components/global/skeletons";

const Loading = () => {
	return (
		<PublicListPageSkeleton
			label="reviews"
			searchbar={false}
			columnClass="col-lg-6"
		/>
	);
};

export default Loading;
