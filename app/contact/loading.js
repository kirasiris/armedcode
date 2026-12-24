import {
	FormCardSkeleton,
	HeaderSkeleton,
	LoadingStatus,
} from "@/components/global/skeletons";

const Loading = () => {
	return (
		<>
			<LoadingStatus text="Loading the contact form..." />
			<HeaderSkeleton />
			<section className="bg-black text-bg-dark py-5">
				<div className="container">
					<div className="row">
						<div className="col-lg-8">
							<FormCardSkeleton fields={4} />
						</div>
					</div>
				</div>
			</section>
		</>
	);
};

export default Loading;
