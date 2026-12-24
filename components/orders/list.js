"use client";
import Link from "next/link";
import Globalcontent from "@/layout/content";
import OrderSingle from "@/components/orders/single";

const OrdersList = ({ objects = {}, basePath = "/dashboard/orders" }) => {
	const orders = objects?.data || [];
	const pagination = objects?.pagination || {};

	return (
		<section className="bg-black py-5 text-bg-dark">
			<div className="container">
				<div className="row">
					<Globalcontent classList="col-lg-12">
						{orders.length > 0 ? (
							<>
								<ul className="list-group mb-4">
									{orders.map((order) => (
										<OrderSingle
											key={order._id}
											object={order}
											href={`${basePath}/${order._id}`}
										/>
									))}
								</ul>
								{pagination?.totalpages > 1 && (
									<nav aria-label="Orders pages">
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
								<i aria-hidden className="fa-solid fa-receipt fa-4x mb-3" />
								<p>You have not placed an order yet</p>
								<Link
									href="/store"
									className="btn btn-light btn-sm text-uppercase"
								>
									Browse the store
								</Link>
							</div>
						)}
					</Globalcontent>
				</div>
			</div>
		</section>
	);
};

export default OrdersList;
