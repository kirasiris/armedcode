"use client";
import Link from "next/link";
import Globalcontent from "@/layout/content";
import SaleSingle from "@/components/sales/single";

/**
 * What this account has sold, newest first.
 *
 * The API only ever hands back the lines this seller listed, so nothing here
 * has to be filtered: an order shared with another seller arrives already cut
 * down to this one's half of it
 */
const SalesList = ({ objects = {}, basePath = "/dashboard/sales" }) => {
	const sales = objects?.data || [];
	const pagination = objects?.pagination || {};
	// Every sale this account has ever made, added up by the API, so the
	// figure does not change as the reader pages through the list
	const totals = objects?.totals;

	return (
		<div className="container-fluid px-0">
			<div className="row">
				<Globalcontent classList="col-lg-12">
					{sales.length > 0 ? (
						<>
							{totals?.sales > 0 && (
								<div className="card border border-1 my-border-color bg-black text-bg-dark mb-4">
									<div className="card-header">
										Revenue&nbsp;&middot;&nbsp;all&nbsp;time
									</div>
									<div className="card-body">
										<div className="row g-3">
											<div className="col-6 col-lg-3">
												<small className="text-secondary d-block">
													Yours to keep
												</small>
												<strong className="fs-4">
													{totals.net.inHumanFormat}
												</strong>
											</div>
											<div className="col-6 col-lg-3">
												<small className="text-secondary d-block">Sold</small>
												<strong className="fs-4">
													{totals.gross.inHumanFormat}
												</strong>
											</div>
											<div className="col-6 col-lg-3">
												<small className="text-secondary d-block">
													Refunded
												</small>
												<strong className="fs-4">
													{totals.refunded.inCentsFormat > 0 ? `-` : ``}
													{totals.refunded.inHumanFormat}
												</strong>
											</div>
											<div className="col-6 col-lg-3">
												<small className="text-secondary d-block">Units</small>
												<strong className="fs-4">
													{totals.quantity.toLocaleString()}
												</strong>
												<small className="text-secondary">
													&nbsp;over&nbsp;{totals.sales.toLocaleString()}
													&nbsp;{totals.sales === 1 ? `sale` : `sales`}
												</small>
											</div>
										</div>
									</div>
								</div>
							)}
							<ul className="list-group mb-4">
								{sales.map((sale) => (
									<SaleSingle
										key={sale._id}
										object={sale}
										href={`${basePath}/${sale.order}`}
									/>
								))}
							</ul>
							{pagination?.totalpages > 1 && (
								<nav aria-label="Sales pages">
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
							<i aria-hidden className="fa-solid fa-tags fa-4x mb-3" />
							<p>Nothing of yours has sold yet</p>
							<Link
								href="/dashboard/products"
								className="btn btn-light btn-sm text-uppercase"
							>
								Your listings
							</Link>
						</div>
					)}
				</Globalcontent>
			</div>
		</div>
	);
};

export default SalesList;
