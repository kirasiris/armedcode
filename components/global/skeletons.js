export const range = (count) =>
	Array.from({ length: count }, (_, index) => index);

const TITLE_WIDTHS = ["col-9", "col-6", "col-10", "col-7", "col-8", "col-5"];
const TEXT_WIDTHS = ["col-12", "col-10", "col-11", "col-7"];
const ROW_WIDTHS = ["14rem", "22rem", "10rem", "18rem", "26rem", "12rem"];

const INPUT_HEIGHT = "calc(1.5em + 0.75rem + 2px)";
const MAX_SKELETON_ITEMS = 12;

export const skeletonCountOf = (limit, fallback = 10) =>
	Math.min(Math.max(Number(limit) || fallback, 1), MAX_SKELETON_ITEMS);

export const LoadingStatus = ({ text = "Loading..." }) => {
	return (
		<span className="visually-hidden" role="status">
			{text}
		</span>
	);
};

export const TextLines = ({ lines = 2, className = "card-text" }) => {
	return (
		<p className={className}>
			{range(lines).map((line) => (
				<span
					key={line}
					className={`placeholder ${TEXT_WIDTHS[line % TEXT_WIDTHS.length]}`}
				/>
			))}
		</p>
	);
};

export const BlockSkeleton = ({ height = 30, className = "" }) => {
	return (
		<span
			className={`placeholder d-block w-100 ${className}`}
			style={{ height: `${height}px` }}
			aria-hidden="true"
		/>
	);
};

export const BlocksSkeleton = ({ count = 5, height = 30, label = "data" }) => {
	return (
		<div className="placeholder-glow">
			<LoadingStatus text={`Loading ${label}...`} />
			{range(count).map((index) => (
				<BlockSkeleton key={index} height={height} className="mb-2" />
			))}
		</div>
	);
};

export const HeaderSkeleton = ({ lines = 1, description = true }) => {
	return (
		<header className="bg-dark text-bg-dark py-5" aria-hidden="true">
			<div className="container py-5 placeholder-glow">
				<h1 className="display-1 text-center">
					{range(lines).map((line) => (
						<span
							key={line}
							className={`placeholder ${TITLE_WIDTHS[line % TITLE_WIDTHS.length]}`}
						/>
					))}
				</h1>
				{description && (
					<p className="display-6 text-center mb-0">
						<span className="placeholder col-8" />
					</p>
				)}
			</div>
		</header>
	);
};

export const SearchBarSkeleton = () => {
	return (
		<section className="bg-dark py-5 text-bg-dark" aria-hidden="true">
			<div className="container">
				<div className="row">
					<div className="col-lg-12 placeholder-glow">
						<div className="input-group">
							<span
								className="form-control bg-black border-secondary"
								style={{ height: INPUT_HEIGHT }}
							/>
							<span
								className="btn btn-light disabled placeholder"
								style={{ width: "6rem" }}
							/>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
};

export const CardSkeleton = ({
	index = 0,
	columnClass = "col-lg-4",
	imageHeight = 207,
	textLines = 2,
	buttonWidth = "5.5rem",
}) => {
	return (
		<div className={columnClass} aria-hidden="true">
			<div className="card border border-1 my-border-color bg-black text-bg-dark mb-4">
				<div className="placeholder-glow">
					<span
						className="placeholder card-img-top d-block"
						style={{ height: `${imageHeight}px` }}
					/>
				</div>
				<div className="card-body placeholder-glow">
					<div className="small">
						<span className="placeholder col-3" />
					</div>
					<h2 className="card-title h5">
						<span
							className={`placeholder ${TITLE_WIDTHS[index % TITLE_WIDTHS.length]}`}
						/>
					</h2>
					{textLines > 0 && <TextLines lines={textLines} />}
					<span
						className="btn btn-sm btn-light disabled placeholder"
						style={{ width: buttonWidth }}
					/>
				</div>
			</div>
		</div>
	);
};

export const CardsSkeleton = ({ count = 10, label = "items", ...card }) => {
	return (
		<>
			<LoadingStatus text={`Loading ${label}...`} />
			{range(count).map((index) => (
				<CardSkeleton key={index} index={index} {...card} />
			))}
		</>
	);
};

export const ListRowsSkeleton = ({ count = 10, label = "items" }) => {
	return (
		<>
			<LoadingStatus text={`Loading ${label}...`} />
			<ul
				className="list-group list-group-flush placeholder-glow"
				aria-hidden="true"
			>
				{range(count).map((index) => (
					<li
						key={index}
						className="list-group-item bg-black text-bg-dark border-secondary"
					>
						<span
							className="placeholder"
							style={{ width: ROW_WIDTHS[index % ROW_WIDTHS.length] }}
						/>
					</li>
				))}
			</ul>
		</>
	);
};

export const TableRowsSkeleton = ({ count = 10, columns = 5, label = "rows" }) => {
	return (
		<>
			<LoadingStatus text={`Loading ${label}...`} />
			<tbody className="placeholder-glow" aria-hidden="true">
				{range(count).map((row) => (
					<tr key={row}>
						{range(columns).map((column) => (
							<td key={column}>
								<span
									className={`placeholder ${TITLE_WIDTHS[(row + column) % TITLE_WIDTHS.length]}`}
								/>
							</td>
						))}
					</tr>
				))}
			</tbody>
		</>
	);
};

export const SidebarCardSkeleton = ({ title, rows = 5 }) => {
	return (
		<div className="card border border-1 my-border-color bg-black text-bg-dark mb-4">
			<div className="card-header">{title}</div>
			<div className="card-body p-0 placeholder-glow" aria-hidden="true">
				<ul className="list-group list-group-flush">
					{range(rows).map((index) => (
						<li
							key={index}
							className="list-group-item bg-black text-bg-dark border-secondary"
						>
							<span
								className="placeholder"
								style={{ width: `${8 + ((index * 5) % 9)}ch` }}
							/>
						</li>
					))}
				</ul>
			</div>
		</div>
	);
};

export const FormFieldsSkeleton = ({ fields = 3 }) => {
	return range(fields).map((index) => (
		<div key={index}>
			<div className="form-label">
				<span
					className="placeholder"
					style={{ width: `${5 + ((index * 3) % 7)}ch` }}
				/>
			</div>
			<span
				className="form-control mb-3 bg-dark border-secondary d-block"
				style={{ height: INPUT_HEIGHT }}
			/>
		</div>
	));
};

export const FormCardSkeleton = ({ title, fields = 4 }) => {
	return (
		<div className="card border border-1 my-border-color bg-black text-bg-dark">
			<div className="card-header placeholder-glow">
				{title ?? <span className="placeholder col-3" />}
			</div>
			<div className="card-body placeholder-glow" aria-hidden="true">
				<FormFieldsSkeleton fields={fields} />
				<span
					className="btn btn-light disabled placeholder"
					style={{ width: "6rem" }}
				/>
			</div>
		</div>
	);
};

export const ArticleSkeleton = ({ image = true, paragraphs = 3 }) => {
	return (
		<article className="placeholder-glow" aria-hidden="true">
			{image && (
				<figure className="mb-4">
					<span
						className="placeholder d-block w-100 rounded"
						style={{ aspectRatio: "16 / 9" }}
					/>
				</figure>
			)}
			<div className="small mb-3">
				<span className="placeholder col-4" />
			</div>
			{range(paragraphs).map((index) => (
				<TextLines key={index} lines={3 + (index % 2)} className="mb-3" />
			))}
		</article>
	);
};

export const PublicListPageSkeleton = ({
	variant = "cards",
	count = 10,
	label = "items",
	searchbar = true,
	columnClass = "col-lg-4",
}) => {
	const items = {
		cards: (
			<div className="row">
				<CardsSkeleton
					count={count}
					label={label}
					columnClass={columnClass}
				/>
			</div>
		),
		rows: <ListRowsSkeleton count={count} label={label} />,
	};

	return (
		<>
			<HeaderSkeleton />
			{searchbar && <SearchBarSkeleton />}
			<section className="bg-black py-5 text-bg-dark">
				<div className="container">
					<div className="row">
						<div className="col-lg-12">{items[variant] ?? items.cards}</div>
					</div>
				</div>
			</section>
		</>
	);
};

export const PublicReadPageSkeleton = ({
	image = true,
	sidebar = true,
	label = "page",
}) => {
	return (
		<>
			<LoadingStatus text={`Loading ${label}...`} />
			<HeaderSkeleton lines={2} description={false} />
			<section className="bg-black py-5 text-bg-dark">
				<div className="container">
					<div className="row">
						<div className={sidebar ? "col-lg-8" : "col-lg-12"}>
							<ArticleSkeleton image={image} />
						</div>
						{sidebar && (
							<div className="col-xl-4 col-lg-4 col-md-4 col-sm-12 col-xs-12 d-none d-sm-none d-md-none d-lg-block dm-xl-block">
								<SidebarCardSkeleton title="Related" rows={4} />
							</div>
						)}
					</div>
				</div>
			</section>
		</>
	);
};

export const DashboardListPageSkeleton = ({ count = 10, label = "records" }) => {
	return (
		<>
			<LoadingStatus text={`Loading ${label}...`} />
			<div className="card border border-1 my-border-color bg-black text-bg-dark mb-3">
				<div className="card-header placeholder-glow" aria-hidden="true">
					<span className="placeholder col-3" />
				</div>
				<ListRowsSkeleton count={count} label={label} />
			</div>
		</>
	);
};
