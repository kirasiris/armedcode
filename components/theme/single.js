"use client";
import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

const Single = ({ object = {} }) => {
	const [imageLoaded, setImageLoaded] = useState(false);

	return (
		<article className={`${object?._id} col-lg-4 mb-4`}>
			<Link
				href={{
					pathname: `/theme/${object?._id}/${object?.category?._id}/${object?.category?.slug}/${object?.slug}`,
				}}
				passHref
				className="d-block position-relative placeholder-glow"
			>
				{!imageLoaded && (
					<span
						className="placeholder position-absolute top-0 start-0 w-100 h-100 rounded"
						aria-hidden="true"
					/>
				)}
				<Image
					src={
						object?.files?.avatar?.location?.secure_location ||
						`https://source.unsplash.com/random/1200x900`
					}
					className="img-thumbnail"
					alt={`${object?.title || "Untitled"}'s featured image`}
					width={1200}
					height={900}
					onLoad={() => setImageLoaded(true)}
					onError={() => setImageLoaded(true)}
				/>
			</Link>
		</article>
	);
};

export default Single;
