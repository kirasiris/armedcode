"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { loadStripe } from "@stripe/stripe-js";
import { stripeCurrencyFormatter } from "befree-utilities";
import { toast } from "react-toastify";
import Globalcontent from "@/layout/content";
import Globalsidebar from "@/layout/sidebar";
import CardsOnFile from "@/components/global/cardsonfile";
import LocalDate from "@/components/global/localdate";
import { startLease, syncMyLease } from "@/helpers/storeapi";
import { isFailure } from "@/helpers/actionhelpers";
import {
	actionMessage,
	useIsMounted,
} from "@/components/global/actionfeedback";

// The project stores the publishable key under this name. The correctly named
// variable wins when it is set
const publishableKey =
	process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ||
	process.env.NEXT_PUBLIC_STRIPE_SECRET_KEY;

// loadStripe is called once for the whole app, never inside render
const stripePromise = publishableKey ? loadStripe(publishableKey) : null;

const Row = ({ label = "", children = null }) => (
	<li className="d-flex justify-content-between border-bottom my-border-color py-2">
		<span className="text-secondary">{label}</span>
		<span className="text-nowrap">{children}</span>
	</li>
);

/**
 * Taking a rental on.
 *
 * Nothing is priced here: the rent, the deposit and the term all come off the
 * listing, and the API resolves them again before it signs anybody up. All
 * this collects is which saved card the monthly rent should come out of,
 * which is why the page behind it is only reachable with an account.
 */
const RentClient = ({
	listing = {},
	rental = null,
	cards = [],
	defaultPaymentMethodId = "",
}) => {
	const router = useRouter();
	const isMountedRef = useIsMounted();

	const [savedCards, setSavedCards] = useState(cards);
	// Seeded once from what the server rendered, so picking a card never waits
	// on an effect to run
	const [selectedId, setSelectedId] = useState(
		cards.find((card) => card.id === defaultPaymentMethodId)?.id ||
			cards[0]?.id ||
			"",
	);
	const [starting, setStarting] = useState(false);
	const [error, setError] = useState("");

	const rentInCents = listing?.price?.inCentsFormat || 0;
	const depositInCents = listing?.rent?.deposit?.inCentsFormat || 0;
	const leaseTermMonths = listing?.rent?.leaseTermMonths ?? 12;
	const available = rental ? rental.available !== false : true;

	const handleCardsChange = (next, nextDefaultId, preferredId) => {
		setSavedCards(next);

		// A card that has just been added is the one the tenant meant to use
		const wanted =
			next.find((card) => card.id === preferredId)?.id ||
			next.find((card) => card.id === selectedId)?.id ||
			next.find((card) => card.id === nextDefaultId)?.id ||
			next[0]?.id ||
			"";

		setSelectedId(wanted);
	};

	const start = async () => {
		if (starting) return;

		if (!selectedId) {
			setError("Pick the card the rent should come out of");
			return;
		}

		setStarting(true);
		setError("");

		const res = await startLease({
			resourceId: listing._id,
			paymentMethodId: selectedId,
		});

		if (!isMountedRef.current) return;

		if (isFailure(res)) {
			setStarting(false);
			setError(actionMessage(res, "We could not start that lease"));
			return;
		}

		// The bank can ask the tenant to confirm the first month even though
		// the card is already on file. Stripe hands back the secret for it and
		// the lease stays pending until it is through
		if (res.requiresAction && res.clientSecret) {
			const stripe = await stripePromise;
			const { error: actionError } = await stripe.handleNextAction({
				clientSecret: res.clientSecret,
			});

			if (!isMountedRef.current) return;

			if (actionError) {
				setStarting(false);
				setError(
					actionError.message ||
						"Your bank turned that payment down, try another card",
				);
				return;
			}

			// Stripe is the one that knows how it ended, so read it back
			await syncMyLease(res.data._id);

			if (!isMountedRef.current) return;
		}

		setStarting(false);
		toast.success("You are in, your lease has started");
		router.push(`/dashboard/leases/${res.data._id}`);
	};

	return (
		<div className="row">
			<Globalcontent classList="col-lg-8">
				<div className="card border border-1 my-border-color bg-black text-bg-dark mb-4">
					<div className="card-header">
						How&nbsp;renting&nbsp;works&nbsp;here
					</div>
					<div className="card-body">
						<p className="text-secondary mb-0">
							Rent is taken from the card you pick below on the same day every
							month, until you end the lease. Nothing else is charged now beyond
							the first month, and you can change the card or hand the property
							back from your dashboard at any time.
						</p>
					</div>
				</div>

				<div className="card border border-1 my-border-color bg-black text-bg-dark mb-4">
					<div className="card-header">
						Card&nbsp;the&nbsp;rent&nbsp;comes&nbsp;from
					</div>
					<div className="card-body">
						<CardsOnFile
							initialCards={savedCards}
							initialDefaultId={defaultPaymentMethodId}
							selectedId={selectedId}
							onSelect={setSelectedId}
							onCardsChange={handleCardsChange}
							disabled={starting}
						/>
					</div>
				</div>

				<div className="card border border-1 my-border-color bg-black text-bg-dark mb-4">
					<div className="card-body">
						{!available && (
							<div className="alert alert-warning" role="alert">
								{rental?.reason || "This property cannot be let right now"}
							</div>
						)}
						{error && (
							<div className="alert alert-danger" role="alert">
								{error}
							</div>
						)}
						<button
							type="button"
							className="btn btn-light btn-sm w-100 text-uppercase"
							onClick={start}
							disabled={starting || !available || savedCards.length === 0}
						>
							{starting
								? "Starting..."
								: `Start the lease, ${stripeCurrencyFormatter(rentInCents)} a month`}
						</button>
					</div>
				</div>
			</Globalcontent>

			<Globalsidebar>
				<div className="card border border-1 my-border-color bg-black text-bg-dark mb-4">
					<div className="card-body">
						<h3 className="mb-4">{listing?.title}</h3>
						<p className="text-secondary">
							<i aria-hidden className="fa-solid fa-location-dot me-2" />
							{listing?.location?.formattedAddress || listing?.address}
						</p>
						<ul className="list-unstyled mb-0">
							<Row label="Rent">
								{stripeCurrencyFormatter(rentInCents)}&nbsp;/&nbsp;month
							</Row>
							<Row label="Deposit">
								{depositInCents > 0
									? stripeCurrencyFormatter(depositInCents)
									: "None"}
							</Row>
							<Row label="Term">
								{leaseTermMonths > 0
									? `${leaseTermMonths} months`
									: "Month to month"}
							</Row>
							{listing?.rent?.availableFrom && (
								<Row label="Available from">
									<LocalDate value={listing.rent.availableFrom} />
								</Row>
							)}
							<Row label="Bedrooms">{listing?.bedrooms}</Row>
							<Row label="Bathrooms">{listing?.bathrooms}</Row>
						</ul>
					</div>
				</div>
				<div className="card border border-1 my-border-color bg-black text-bg-dark mb-4">
					<div className="card-body">
						<Link
							href={`/realestate/${listing?._id}/${listing?.slug}`}
							className="btn btn-secondary btn-sm w-100 text-uppercase"
						>
							Back to the listing
						</Link>
					</div>
				</div>
			</Globalsidebar>
		</div>
	);
};

export default RentClient;
