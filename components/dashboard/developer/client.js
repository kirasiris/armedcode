"use client";
import { useId, useState } from "react";
import { toast } from "react-toastify";
import Globalcontent from "@/layout/content";
import {
	actionMessage,
	shakeElement,
	useIsMounted,
} from "@/components/global/actionfeedback";
import { isFailure } from "@/helpers/actionhelpers";
import {
	becomeDeveloper,
	createMyApiToken,
	deleteMyApiToken,
	getMyApiTokens,
	getMyDeveloperStatus,
	leaveDeveloperProgram,
	regenerateMyApiToken,
	revokeMyApiToken,
} from "@/helpers/storeapi";
import TokenRow from "./tokenrow";
import SecretOnce from "./secretonce";
import ConfirmModal from "./confirmmodal";

/**
 * Everything an account needs to call the API from a project of its own.
 *
 * Worth being clear about what this is not for: signed in here, this account
 * can already create, update and delete its own things, because the browser
 * sends its cookie and our websites are trusted by name. None of that needs
 * a token. A token is for the other case, where the code doing the calling
 * is yours and lives somewhere we have never heard of.
 *
 * Every rule below is the API's. The plan, the allowance, how long a window
 * lasts and how many websites may be registered all arrive with the status;
 * nothing here decides any of them, it only says them out loud
 */
const DeveloperClient = ({ initialStatus = null, initialTokens = null }) => {
	const isMountedRef = useIsMounted();
	const websiteId = useId();
	const titleId = useId();

	const [status, setStatus] = useState(initialStatus?.data || null);
	const [tokens, setTokens] = useState(() =>
		Array.isArray(initialTokens?.data) ? initialTokens.data : [],
	);
	const [secret, setSecret] = useState(null);
	const [website, setWebsite] = useState("");
	const [title, setTitle] = useState("");
	const [busy, setBusy] = useState("");
	const [error, setError] = useState("");

	const statusError =
		!status && isFailure(initialStatus)
			? actionMessage(initialStatus, "Could not read your developer account")
			: "";

	const isDeveloper = status?.isDeveloper === true;
	const plan = status?.plan || {};
	const live = tokens.filter((token) => token.active).length;
	const maxTokens = status?.maxTokens || 0;
	const atLimit = maxTokens > 0 && live >= maxTokens;

	const refresh = async () => {
		const [nextStatus, nextTokens] = await Promise.all([
			getMyDeveloperStatus(),
			getMyApiTokens(),
		]);

		if (!isMountedRef.current) return;

		if (!isFailure(nextStatus)) setStatus(nextStatus.data);
		if (!isFailure(nextTokens) && Array.isArray(nextTokens.data)) {
			setTokens(nextTokens.data);
		}
	};

	// Every button on this page goes through here, so only one of them can be
	// running and a failure always lands in the same place
	const run = async (name, action, { node, done } = {}) => {
		if (busy) return;

		setBusy(name);
		setError("");

		const res = await action();

		if (!isMountedRef.current) return res;

		setBusy("");

		if (isFailure(res)) {
			setError(actionMessage(res, "That did not work. Please try again."));
			if (node) shakeElement(node);
			return res;
		}

		if (done) toast.success(done);

		return res;
	};

	const join = async () => {
		const res = await run("join", becomeDeveloper, {
			done: "You are registered as a developer",
		});

		if (!isFailure(res) && isMountedRef.current) {
			setStatus(res.data);
			await refresh();
		}
	};

	// The destructive ones hand their answer back, because the modal that
	// asked keeps itself open on a failure and says why
	const leave = async () => {
		const res = await run("leave", leaveDeveloperProgram, {
			done: "You left the developer programme",
		});

		if (!isFailure(res) && isMountedRef.current) {
			setStatus(res.data);
			setSecret(null);
			await refresh();
		}

		return res;
	};

	const addWebsite = async (e) => {
		e.preventDefault();
		const form = e.target;

		const res = await run(
			"create",
			() => createMyApiToken({ website, title }),
			{ node: form, done: "Website registered" },
		);

		if (isFailure(res) || !isMountedRef.current) return;

		// The only time this secret exists anywhere outside the developer's
		// own notes. There is nothing on the API side to show it from again
		setSecret({
			secret_token: res.secret_token,
			websiteHost: res.data?.websiteHost,
			replaced: "",
		});
		setWebsite("");
		setTitle("");
		await refresh();
	};

	const regenerate = async (token) => {
		const res = await run(
			`regenerate-${token._id}`,
			() => regenerateMyApiToken(token._id),
			{ done: "A new secret was issued" },
		);

		if (isFailure(res) || !isMountedRef.current) return res;

		setSecret({
			secret_token: res.secret_token,
			websiteHost: res.data?.websiteHost,
			replaced: res.replaced || token.tokenPrefix || "",
		});
		await refresh();

		return res;
	};

	const revoke = async (token) => {
		const res = await run(
			`revoke-${token._id}`,
			() => revokeMyApiToken(token._id),
			{ done: "Token revoked" },
		);

		if (isFailure(res) || !isMountedRef.current) return res;

		await refresh();

		return res;
	};

	const remove = async (token) => {
		const res = await run(
			`delete-${token._id}`,
			() => deleteMyApiToken(token._id),
			{ done: "Token removed" },
		);

		if (isFailure(res) || !isMountedRef.current) return res;

		setTokens((prev) => prev.filter((row) => row._id !== token._id));
		await refresh();

		return res;
	};

	return (
		<section className="bg-black py-5 text-bg-dark">
			<div className="container">
				<div className="row">
					<Globalcontent classList="col-lg-12">
						<h1 className="h3 text-uppercase mb-1">Developer</h1>
						<p className="text-secondary">
							You do not need any of this to use your account. Signed in here
							you can already add, change and remove your own things. A secret
							token is for calling the same API from a project of your own,
							which has no session to send.
						</p>
						{statusError && (
							<div className="alert alert-danger" role="alert">
								{statusError}
							</div>
						)}
						{error && (
							<div className="alert alert-danger" role="alert">
								{error}
							</div>
						)}
						{secret && (
							<SecretOnce secret={secret} onDismiss={() => setSecret(null)} />
						)}
						{status && !isDeveloper && (
							<div className="border border-1 my-border-color rounded-1 p-4 mb-4">
								<h2 className="h5 text-uppercase">Become a developer</h2>
								<p className="text-secondary mb-3">
									You will be able to register&nbsp;
									{status?.maxTokens || 1}&nbsp;website
									{status?.maxTokens === 1 ? "" : "s"} and get one secret for
									each. The free allowance is&nbsp;
									{plan?.requestLimit ?? 0}&nbsp;requests every&nbsp;
									{status?.windowHours || 24}&nbsp;hours; a membership raises
									it.
								</p>
								{status?.canRegister ? (
									<button
										type="button"
										className="btn btn-light btn-sm text-uppercase"
										onClick={join}
										disabled={busy === "join"}
									>
										{busy === "join" ? "Registering..." : "Register"}
									</button>
								) : (
									<div className="alert alert-warning mb-0" role="alert">
										{status?.reason ||
											"This account can not become a developer yet"}
									</div>
								)}
							</div>
						)}
						{isDeveloper && (
							<>
								<div className="border border-1 my-border-color rounded-1 p-4 mb-4">
									<h2 className="h5 text-uppercase">Your plan</h2>
									<ul className="list-unstyled mb-0 text-secondary">
										<li>
											<strong className="text-white">{plan?.title}</strong>
											&nbsp;&middot;&nbsp;
											{plan?.requestLimit ?? 0}&nbsp;requests every&nbsp;
											{status?.windowHours || 24}&nbsp;hours, per website
										</li>
										<li>
											{live}&nbsp;of&nbsp;{maxTokens || 1}&nbsp;website
											{maxTokens === 1 ? "" : "s"} registered
										</li>
										{status?.cooldownHours > 0 && (
											<li>
												Run a window out and the token waits another&nbsp;
												{status.cooldownHours}&nbsp;hours after it rolls over
											</li>
										)}
										<li>
											Send it as&nbsp;
											{/* code carries its own pale background from the
												theme, so it keeps the theme's colour too: a white
												one would leave it unreadable */}
											<code>
												Authorization: Bearer {status?.tokenPrefix}...
											</code>
											&nbsp;or&nbsp;
											<code>x-api-key</code>
										</li>
									</ul>
								</div>
								<form
									className="border border-1 my-border-color rounded-1 p-4 mb-4"
									onSubmit={addWebsite}
								>
									<h2 className="h5 text-uppercase">Register a website</h2>
									<p className="text-secondary">
										One secret per website. Calls that come from a browser on
										that website are checked against it, and a call from your
										own server is allowed on the secret alone.
									</p>
									<div className="row g-2">
										<div className="col-md-6">
											<label htmlFor={websiteId} className="form-label">
												Website
											</label>
											<input
												id={websiteId}
												name="website"
												type="text"
												className="form-control"
												placeholder="https://example.com"
												value={website}
												onChange={(e) => setWebsite(e.target.value)}
												disabled={busy === "create" || atLimit}
												required
											/>
										</div>
										<div className="col-md-6">
											<label htmlFor={titleId} className="form-label">
												What you call it&nbsp;
												<span className="text-secondary">(optional)</span>
											</label>
											<input
												id={titleId}
												name="title"
												type="text"
												className="form-control"
												maxLength={50}
												placeholder="My project"
												value={title}
												onChange={(e) => setTitle(e.target.value)}
												disabled={busy === "create" || atLimit}
											/>
										</div>
									</div>
									{atLimit ? (
										<div className="alert alert-warning mt-3 mb-0" role="alert">
											You have registered every website your plan allows. Revoke
											one, or move up a plan, before adding another.
										</div>
									) : (
										<button
											type="submit"
											className="btn btn-light btn-sm text-uppercase mt-3"
											disabled={busy === "create"}
										>
											{busy === "create" ? "Registering..." : "Get a secret"}
										</button>
									)}
								</form>
								{tokens.length > 0 ? (
									<ul className="list-group mb-4">
										{tokens.map((token) => (
											<TokenRow
												key={token._id}
												object={token}
												windowHours={status?.windowHours}
												onRegenerate={regenerate}
												onRevoke={revoke}
												onDelete={remove}
												regenerating={busy === `regenerate-${token._id}`}
												revoking={busy === `revoke-${token._id}`}
												deleting={busy === `delete-${token._id}`}
												disabled={busy !== ""}
											/>
										))}
									</ul>
								) : (
									<div className="border border-1 my-border-color rounded-1 text-center p-5 mb-4">
										<i aria-hidden className="fa-solid fa-key fa-4x mb-3" />
										<p className="mb-0 text-secondary">
											No websites registered yet.
										</p>
									</div>
								)}
								<div className="border border-1 my-border-color rounded-1 p-4">
									<h2 className="h5 text-uppercase">Close the door</h2>
									<p className="text-secondary mb-3">
										Leaving the programme revokes every secret you have, so
										anything calling with one stops working immediately. Your
										account itself is untouched: you keep using this site as you
										do now.
									</p>
									<ConfirmModal
										label="Leave the programme"
										busyLabel="Leaving..."
										title="Leave the programme?"
										confirmText="Leave it"
										busyConfirmText="Leaving..."
										failText="Could not leave the programme. Please try again."
										action={leave}
										disabled={busy !== ""}
										running={busy === "leave"}
									>
										{status?.tokenCount > 0 ? (
											<>
												Your&nbsp;{status.tokenCount}&nbsp;live secret
												{status.tokenCount === 1 ? "" : "s"} stop
												{status.tokenCount === 1 ? "s" : ""} working straight
												away. You can register again whenever you like, with new
												secrets.
											</>
										) : (
											<>
												You can register again whenever you like, with new
												secrets.
											</>
										)}
									</ConfirmModal>
									{status?.tokenCount > 0 && (
										<p className="text-secondary small mb-0 mt-2">
											{status.tokenCount}&nbsp;live secret
											{status.tokenCount === 1 ? "" : "s"} would be revoked
										</p>
									)}
								</div>
							</>
						)}
					</Globalcontent>
				</div>
			</div>
		</section>
	);
};

export default DeveloperClient;
