import LocalDate from "@/components/global/localdate";

const TOPIC_CLASS = {
	"Firearms law": "bg-danger",
	Technology: "bg-light text-dark",
};

const NewsFeedCard = ({ news = {} }) => {
	const items = news?.items || [];
	const unavailable = news?.unavailable || [];

	return (
		<div className="card mb-4">
			<div className="card-header d-flex flex-wrap align-items-center justify-content-between gap-2">
				<span>Industry&nbsp;&amp;&nbsp;law</span>
				<small className="text-secondary">
					The latest ten on technology and Texas firearms law
				</small>
			</div>
			<div className="card-body">
				{items.length === 0 ? (
					<p className="text-secondary mb-0">
						No headlines came back this time. The feeds are read again on the
						next refresh.
					</p>
				) : (
					<ul className="list-unstyled mb-0">
						{items.map((item) => (
							<li
								key={item.link}
								className="border-bottom my-border-color py-2"
							>
								<div className="d-flex flex-wrap align-items-center gap-2">
									<span
										className={`badge ${
											TOPIC_CLASS[item.topic] || "bg-secondary"
										}`}
									>
										{item.topic}
									</span>
									<small className="text-secondary">
										{item.source}
										{item.label ? ` · ${item.label}` : ""}
									</small>
									{item.publishedAt && (
										<small className="text-secondary ms-auto">
											<LocalDate value={item.publishedAt} />
										</small>
									)}
								</div>
								<a
									href={item.link}
									className="d-block"
									target="_blank"
									rel="noopener noreferrer nofollow"
								>
									{item.title}
									<i
										aria-hidden="true"
										className="fa-solid fa-arrow-up-right-from-square ms-2 align-middle small"
									/>
									<span className="visually-hidden">(opens in a new tab)</span>
								</a>
								{item.summary && (
									<small className="text-secondary d-block text-pretty">
										{item.summary}
									</small>
								)}
							</li>
						))}
					</ul>
				)}
			</div>
			{unavailable.length > 0 && (
				<div className="card-footer text-secondary small">
					Could not be reached this time: {unavailable.join(", ")}
				</div>
			)}
		</div>
	);
};

export default NewsFeedCard;
