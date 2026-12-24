"use client";
import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { stripeCurrencyFormatter } from "befree-utilities";

const Single = ({ object = {} }) => {
	const [imageLoaded, setImageLoaded] = useState(false);

	return (
		<article className={`col-lg-4 ${object?._id}`}>
			<div
				className={`card border border-1 my-border-color bg-black text-bg-dark mb-3`}
			>
				<Link
					href={{
						pathname: `/realestate/${object?._id}/${object?.slug}`,
						query: {},
					}}
					className="d-block position-relative placeholder-glow"
				>
					{!imageLoaded && (
						<span
							className="placeholder card-img-top position-absolute top-0 start-0 h-100"
							aria-hidden="true"
						/>
					)}
					<Image
						className="card-img-top"
						src={
							object?.files?.avatar?.location?.secure_location ||
							`https://source.unsplash.com/random/483x363`
						}
						alt={`${object?.title || "Untitled"} listing photo`}
						width={483}
						height={363}
						priority
						onLoad={() => setImageLoaded(true)}
						onError={() => setImageLoaded(true)}
					/>
				</Link>
				<div className="card-body">
					<Link
						href={{
							pathname: `/realestate/${object?._id}/${object?.slug}`,
							query: {},
						}}
						className="text-white"
					>
						{object?.title || "Untitled"}
					</Link>
					<div className="d-flex align-items-baseline">
						<i aria-hidden className="fa-solid fa-location-dot me-2" />
						<span className="text-secondary">
							{object?.location?.city},&nbsp;{object?.location?.state}
						</span>
					</div>
					<p>
						<span className="fw-bold display-6">
							{stripeCurrencyFormatter(object?.price?.inCentsFormat)}
						</span>
					</p>
					<div className="row">
						<div className="col text-center">
							<p className="mb-0">
								<i aria-hidden className="fa-solid fa-bed me-1 text-white" />
								<span className="text-secondary">
									{object?.bedrooms}&nbsp;bedrooms
								</span>
							</p>
						</div>
						<div className="col text-center">
							<p className="mb-0">
								<i aria-hidden className="fa-solid fa-bath me-1 text-white" />
								<span className="text-secondary">
									{object?.bathrooms}&nbsp;bathrooms
								</span>
							</p>
						</div>
						<div className="col text-center">
							<p className="mb-0">
								<i
									aria-hidden
									className="fa-solid fa-ruler-combined me-1 text-white"
								/>
								<span className="text-secondary">
									{object?.squarefeet}&nbsp;sqft
								</span>
							</p>
						</div>
					</div>
				</div>
			</div>
		</article>
	);
};

export default Single;
