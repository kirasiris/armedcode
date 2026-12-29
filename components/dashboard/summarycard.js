import Link from "next/link";

const SummaryCard = ({
	title = "",
	value = 0,
	subtext = "",
	myLink = "",
	myQuery = {},
}) => {
	return (
		<div className="col-6 col-xl-3 mb-4">
			<Link
				href={{ pathname: myLink, query: myQuery }}
				className="text-decoration-none d-block h-100"
			>
				<div className="card h-100">
					<div className="card-body">
						<small className="text-uppercase d-block">{title}</small>
						<span className="display-6">{value}</span>
						{subtext && (
							<small className="d-block text-pretty">{subtext}</small>
						)}
					</div>
				</div>
			</Link>
		</div>
	);
};

export default SummaryCard;
