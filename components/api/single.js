"use client";
import Link from "next/link";
import ParseHtml from "@/layout/parseHtml";

const Single = ({ object = {}, basePath = "/api/read" }) => {
	return (
		<div className="card border border-1 my-border-color bg-black text-bg-dark mb-3">
			<div className="card-header d-flex justify-content-between align-items-center">
				<div>
					<p className="mb-0">{object?.title}</p>
					<small className="text-secondary">
						{object?.type} | {object?.caliber} | SN: {object?.serialNumber}
					</small>
				</div>
				<Link
					href={`${basePath}?_id=${object?._id}`}
					scroll={false}
					className="badge rounded-pill text-bg-light text-decoration-none"
				>
					View
					<span className="visually-hidden">
						&nbsp;{object?.title || "this weapon"}
					</span>
				</Link>
			</div>
			<div className="card-body">
				<ParseHtml text={object?.text} parseAs="p" />
			</div>
		</div>
	);
};

export default Single;
