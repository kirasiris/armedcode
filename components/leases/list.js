"use client";
import Link from "next/link";
import Globalcontent from "@/layout/content";
import LeaseSingle from "@/components/leases/single";

const LeasesList = ({ objects = {}, basePath = "/dashboard/leases" }) => {
	const leases = objects?.data || [];
	const pagination = objects?.pagination || {};

	return (
		<section className="bg-black py-5 text-bg-dark">
			<div className="container">
				<div className="row">
					<Globalcontent classList="col-lg-12">
						{leases.length > 0 ? (
							<>
								<ul className="list-group mb-4">
									{leases.map((lease) => (
										<LeaseSingle
											key={lease._id}
											object={lease}
											href={`${basePath}/${lease._id}`}
										/>
									))}
								</ul>
								{pagination?.totalpages > 1 && (
									<nav aria-label="Leases pages">
										<ul className="pagination">
											{pagination.prev && (
												<li className="page-item">
													<Link
														className="page-link"
														href={`${basePath}?page=${pagination.prev.page}`}
													>
														Previous
													</Link>
												</li>
											)}
											{(pagination.pages || []).map((pageNumber) => (
												<li
													key={pageNumber}
													className={`page-item ${
														pageNumber === pagination.current ? "active" : ""
													}`}
												>
													<Link
														className="page-link"
														href={`${basePath}?page=${pageNumber}`}
													>
														{pageNumber}
													</Link>
												</li>
											))}
											{pagination.next && (
												<li className="page-item">
													<Link
														className="page-link"
														href={`${basePath}?page=${pagination.next.page}`}
													>
														Next
													</Link>
												</li>
											)}
										</ul>
									</nav>
								)}
							</>
						) : (
							<div className="border border-1 my-border-color rounded-1 text-center p-5">
								<i aria-hidden className="fa-solid fa-key fa-4x mb-3" />
								<p>You are not renting anything yet</p>
								<Link
									href="/realestate"
									className="btn btn-light btn-sm text-uppercase"
								>
									Browse properties
								</Link>
							</div>
						)}
					</Globalcontent>
				</div>
			</div>
		</section>
	);
};

export default LeasesList;
