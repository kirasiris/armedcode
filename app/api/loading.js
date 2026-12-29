import {
	HeaderSkeleton,
	LoadingStatus,
	BlocksSkeleton,
} from "@/components/global/publicskeletons";

const Loading = () => {
	return (
		<>
			<LoadingStatus text="Loading the API console..." />
			<HeaderSkeleton />
			<section className="bg-black text-bg-dark py-5">
				<div className="container">
					<div className="row">
						<div className="col-lg-6">
							<BlocksSkeleton count={5} height={30} label="your weapons" />
						</div>
						<div className="col-lg-6">
							<BlocksSkeleton count={5} height={30} label="the API reference" />
						</div>
					</div>
				</div>
			</section>
		</>
	);
};

export default Loading;
