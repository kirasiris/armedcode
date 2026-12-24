"use client";
import Link from "next/link";
import LocalDate from "@/components/global/localdate";

const Single = ({ object = {} }) => {
	return (
		<article className={`${object?._id}`}>
			<div
				className={`card border border-1 my-border-color bg-black text-bg-dark mb-3`}
			>
				<div className="card-header">
					<div className="small">
						<LocalDate value={object?.createdAt} />
					</div>
					<Link
						href={`/blog/${object?._id}/${object?.category?._id}/${object?.category?.slug}/${object?.slug}`}
					>
						{object?.title || "Untitled"}
					</Link>
				</div>
			</div>
		</article>
	);
};

export default Single;
