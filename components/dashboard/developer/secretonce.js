"use client";
import { useState } from "react";

/**
 * The secret, the only time anybody can read it.
 *
 * The API keeps a hash of it and nothing else, so there is no screen
 * anywhere that can show it again: losing it means generating another one,
 * which is also what makes a leaked one harmless once replaced
 */
const SecretOnce = ({ secret = {}, onDismiss = () => {} }) => {
	const [copied, setCopied] = useState(false);

	const copy = async () => {
		try {
			await navigator.clipboard.writeText(secret?.secret_token || "");
			setCopied(true);
		} catch (err) {
			// A browser that refuses the clipboard still shows the secret
			setCopied(false);
		}
	};

	if (!secret?.secret_token) return null;

	return (
		<div className="alert alert-warning" role="alert">
			<h2 className="h6 text-uppercase">
				Your secret for {secret?.websiteHost}
			</h2>
			<p className="mb-2">
				Copy it now. It is not stored anywhere we can read, so this is the only
				time it can be shown.
				{secret?.replaced && (
					<>
						&nbsp;The old one ({secret.replaced}) stopped working the moment
						this was issued.
					</>
				)}
			</p>
			{/* code carries its own pale background from the theme. The block
			around it is dark, so the secret itself keeps the theme's colour
			rather than the white of the block */}
			<pre className="bg-dark text-white p-3 rounded-1 mb-2 text-break text-wrap">
				<code>{secret.secret_token}</code>
			</pre>
			<div className="d-flex flex-wrap gap-2">
				<button
					type="button"
					className="btn btn-dark btn-sm text-uppercase"
					onClick={copy}
				>
					{copied ? "Copied" : "Copy"}
				</button>
				<button
					type="button"
					className="btn btn-outline-dark btn-sm text-uppercase"
					onClick={onDismiss}
				>
					I have it
				</button>
			</div>
		</div>
	);
};

export default SecretOnce;
