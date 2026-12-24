"use client";
import { useState } from "react";
import Link from "next/link";
import Globalcontent from "@/layout/content";
import CardsOnFile from "@/components/global/cardsonfile";

/**
 * The buyer's own cards.
 *
 * Nothing on this page ever sees a card number: adding one hands it straight
 * to Stripe from the browser against a setup intent, and what comes back is
 * an id plus the brand and last four digits. That is also all the shop can
 * see from its side.
 *
 * `CardsOnFile` owns the list once it is rendered, so the count below is
 * kept in step through its callback rather than by re-reading in an effect
 */
const CardsClient = ({ initialCards = [], initialDefaultId = "" }) => {
	const [count, setCount] = useState(initialCards.length);

	return (
		<section className="bg-black py-5 text-bg-dark">
			<div className="container">
				<div className="row">
					<Globalcontent classList="col-lg-8">
						<CardsOnFile
							initialCards={initialCards}
							initialDefaultId={initialDefaultId}
							onCardsChange={(next) => setCount(next.length)}
							manage
						/>
						<p className="text-secondary small mt-3 mb-0">
							{count === 0
								? "You have no cards saved. You only need one to rent a property; buying does not."
								: "Rent is taken from the card each lease was set up with. Change it on the lease itself."}
						</p>
						<Link
							href="/dashboard/leases"
							className="btn btn-outline-light btn-sm text-uppercase mt-3"
						>
							Your leases
						</Link>
					</Globalcontent>
				</div>
			</div>
		</section>
	);
};

export default CardsClient;
