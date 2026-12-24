"use client";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import Navbar from "react-bootstrap/Navbar";
import Container from "react-bootstrap/Container";
import Nav from "react-bootstrap/Nav";
import { deleteAuthTokenOnServer } from "@/helpers/fetchurl";
import { useStoreCart } from "@/context/cartcontext";

const Menu = ({
	auth = {},
	title = "",
	logo = "https://www.fullstackpython.com/img/logos/bootstrap.png",
	canonical = "/",
}) => {
	const pathname = usePathname();
	const isActive = (path = "") => {
		return pathname === path ? "active" : "";
	};

	const { getItemsCount } = useStoreCart();

	return (
		<Navbar collapseOnSelect expand="lg" bg="dark" variant="dark">
			<div className="container">
				<div className="navbar-header">
					<Navbar.Toggle
						aria-controls="responsive-navbar-nav"
						className="me-1"
					/>
					<Link
						href={canonical}
						passHref
						className={`navbar-brand`}
						target="_blank"
						style={{ verticalAlign: "middle" }}
					>
						<Image
							alt={title}
							src={logo}
							width="150"
							height="40"
							className="d-inline-block align-text-top"
						/>
					</Link>
				</div>
				<Navbar.Collapse id="responsive-navbar-nav">
					<Nav as="ul" className="me-auto">
						<li className="nav-item">
							<Link
								href={{
									pathname: canonical,
									query: {},
								}}
								className={`nav-link ${isActive(canonical)}`}
							>
								Home
							</Link>
						</li>
						<li className="nav-item">
							<Link
								href={{
									pathname: `${canonical}/about`,
									query: {},
								}}
								className={`nav-link ${isActive(canonical)}/about`}
							>
								About
							</Link>
						</li>
						<li className="nav-item">
							<Link
								href={{
									pathname: `${canonical}/blog`,
									query: {},
								}}
								className={`nav-link ${isActive(`${canonical}/blog`)}`}
							>
								Blog
							</Link>
						</li>
						<li className="nav-item">
							<Link
								href={{
									pathname: `${canonical}/theme`,
									query: {},
								}}
								className={`nav-link ${isActive(`${canonical}/theme`)}`}
							>
								Portfolio
							</Link>
						</li>
						<li className="nav-item">
							<Link
								href={{
									pathname: `${canonical}/review`,
									query: {},
								}}
								className={`nav-link ${isActive(`${canonical}/review`)}`}
							>
								Reviews
							</Link>
						</li>
						<li className="nav-item">
							<Link
								href={{
									pathname: `${canonical}/contact`,
									query: {},
								}}
								className={`nav-link ${isActive(`${canonical}/contact`)}`}
							>
								Contact
							</Link>
						</li>
					</Nav>
					<Nav as="ul">
						{/* The cart follows guests too, so it sits outside the auth check */}
						<li className="nav-item">
							<Link
								href={{
									pathname: `${canonical}/cart`,
									query: {},
								}}
								className={`nav-link ${isActive(`${canonical}/cart`)}`}
							>
								<i
									aria-hidden="true"
									className="fa-solid fa-cart-shopping align-middle me-2"
								/>
								Cart&nbsp;({getItemsCount()})
							</Link>
						</li>
						{auth?.data?.isOnline ? (
							<>
								<li className="nav-item">
									<Link
										href={{
											pathname: `${canonical}/dashboard`,
											query: {},
										}}
										className={`nav-link ${isActive(`${canonical}/dashboard`)}`}
									>
										Dashboard
									</Link>
								</li>
								<li className="nav-item">
									<Link
										href={{
											pathname: `${canonical}/dashboard/orders`,
											query: {},
										}}
										className={`nav-link ${isActive(`${canonical}/dashboard/orders`)}`}
									>
										Orders
									</Link>
								</li>
								<li className="nav-item">
									<Link
										href={{
											pathname: `${canonical}/dashboard/leases`,
											query: {},
										}}
										className={`nav-link ${isActive(`${canonical}/dashboard/leases`)}`}
									>
										Leases
									</Link>
								</li>
								{/* <li className="nav-item">
									<Link
										href={{
											pathname: `${canonical}/api`,
											query: {},
										}}
										className={`nav-link ${isActive(`${canonical}/api`)}`}
									>
										API
									</Link>
								</li> */}
								<li className="nav-item">
									<button
										type="button"
										className="btn btn-link"
										onClick={async () => {
											await deleteAuthTokenOnServer();
										}}
									>
										Log Out
									</button>
								</li>
							</>
						) : (
							<>
								<li className="nav-item">
									<Link
										href={{
											pathname: `${canonical}/auth/login`,
											query: {},
										}}
										className={`nav-link ${isActive(`${canonical}/auth/login`)}`}
									>
										Login
									</Link>
								</li>
								<li className="nav-item">
									<Link
										href={{
											pathname: `${canonical}/auth/register`,
											query: {},
										}}
										className={`nav-link ${isActive(`${canonical}/auth/register`)}`}
									>
										Register
									</Link>
								</li>
							</>
						)}
					</Nav>
				</Navbar.Collapse>
			</div>
		</Navbar>
	);
};

export default Menu;
