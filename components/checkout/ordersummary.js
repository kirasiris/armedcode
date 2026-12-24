"use client";
import { stripeCurrencyFormatter } from "befree-utilities";

const Row = ({ label = "", value = "", muted = true, strong = false }) => (
	<li className="d-flex justify-content-between border-bottom my-border-color py-2">
		{strong ? (
			<h4 className="mb-0">{label}</h4>
		) : (
			<span className={muted ? "text-secondary" : undefined}>{label}</span>
		)}
		{strong ? (
			<h4 className="mb-0">{value}</h4>
		) : (
			<span className="text-nowrap">{value}</span>
		)}
	</li>
);

/**
 * Totals panel. `summary` is whatever the API last quoted; the local fallback
 * keeps something sensible on screen before the first quote comes back
 */
const OrderSummary = ({
	summary = null,
	fallback = {},
	loading = false,
	children = null,
}) => {
	const money = (serverValue, localValue) => {
		if (loading && !summary) return "Loading...";
		if (summary) return serverValue;
		return stripeCurrencyFormatter(localValue || 0);
	};

	return (
		<div className="card border border-1 my-border-color bg-black text-bg-dark mb-4">
			<div className="card-body">
				<h3 className="mb-4">Order&nbsp;Summary</h3>
				<ul className="list-unstyled">
					<Row
						label="Subtotal"
						value={money(summary?.subtotal?.inHumanFormat, fallback.subtotal)}
					/>
					{summary?.discount?.inCentsFormat > 0 && (
						<Row
							label="Discount"
							value={`-${summary.discount.inHumanFormat}`}
						/>
					)}
					<Row
						label="Fee"
						value={money(summary?.fee?.inHumanFormat, fallback.fee)}
					/>
					<Row
						label="Shipping"
						value={
							summary
								? summary.shipping.inCentsFormat > 0
									? summary.shipping.inHumanFormat
									: "Free"
								: "calculated at checkout"
						}
					/>
					<Row
						label="Total"
						strong
						value={money(summary?.total?.inHumanFormat, fallback.total)}
					/>
				</ul>
				{children}
			</div>
		</div>
	);
};

export default OrderSummary;
