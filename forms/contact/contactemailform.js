"use client";
import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import FormButtons from "@/components/global/formbuttons";
import { isFailure, safeFetch } from "@/helpers/actionhelpers";
import {
	actionMessage,
	shakeElement,
	useIsMounted,
} from "@/components/global/actionfeedback";

const ContactEmailForm = () => {
	const router = useRouter();
	const isMountedRef = useIsMounted();
	const submittingRef = useRef(false);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isRefreshing, startRefreshing] = useTransition();
	const [error, setError] = useState("");

	const createContactEmail = async (e) => {
		e.preventDefault();
		if (submittingRef.current) return;
		const form = e.target;
		const formData = new FormData(form);

		const rawFormData = {
			name: formData.get("name"),
			email: formData.get("email"),
			subject: formData.get("subject"),
			text: formData.get("text"),
			postType: "contact",
			captcha: formData.get("captcha"),
		};

		if (rawFormData.captcha !== "5") {
			setError("There was an error, try again");
			shakeElement(form);
			return;
		}

		submittingRef.current = true;
		setIsSubmitting(true);
		setError("");

		const res = await safeFetch(
			`/global/contactemails`,
			"POST",
			"no-cache",
			rawFormData,
			undefined,
			false,
			false,
		);

		submittingRef.current = false;
		if (!isMountedRef.current) return;
		setIsSubmitting(false);

		if (isFailure(res)) {
			setError(actionMessage(res, "Your message could not be sent"));
			shakeElement(form);
			return;
		}
		toast.success("Email sent");
		form.reset();
		startRefreshing(() => router.refresh());
	};

	return (
		<form onSubmit={createContactEmail} onReset={() => setError("")}>
			<label htmlFor="name" className="form-label">
				Name
			</label>
			<input
				id="name"
				name="name"
				type="text"
				className="form-control text-bg-dark mb-3"
				required
				placeholder="John Doe"
				defaultValue=""
			/>
			<label htmlFor="email" className="form-label">
				Email
			</label>
			<input
				id="email"
				name="email"
				type="email"
				className="form-control text-bg-dark mb-3"
				required
				placeholder="john@doe.com"
				defaultValue=""
			/>
			<label htmlFor="subject" className="form-label">
				Subject
			</label>
			<select
				id="subject"
				name="subject"
				className="form-select text-bg-dark mb-3"
				required
				defaultValue=""
			>
				<option value="none">Choose an option</option>
				<option value="suggestion">Suggestion</option>
				<option value="bug">Bug</option>
				<option value="review">Review</option>
				<option value="greetings">Greetings</option>
			</select>
			<label htmlFor="text" className="form-label">
				Message
			</label>
			<textarea
				id="text"
				name="text"
				className="form-control text-bg-dark mb-3"
				required
				placeholder={`Here goes the message`}
				rows="3"
				defaultValue=""
			/>
			<label htmlFor="captcha" className="form-label">
				Captcha: 3+2?
			</label>
			<input
				id="captcha"
				name="captcha"
				type="number"
				className="form-control text-bg-dark mb-3"
				required
				placeholder="0"
				defaultValue=""
			/>
			{error && (
				<div className="alert alert-danger py-2 px-3 mb-3 small" role="alert">
					{error}
				</div>
			)}
			<FormButtons pending={isSubmitting || isRefreshing} />
		</form>
	);
};

export default ContactEmailForm;
