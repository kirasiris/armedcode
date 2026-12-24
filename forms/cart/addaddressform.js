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

const AddAddressForm = ({ objectId = 0 }) => {
	const router = useRouter();
	const isMountedRef = useIsMounted();
	const submittingRef = useRef(false);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isLeaving, startLeaving] = useTransition();
	const [error, setError] = useState("");

	const createAddress = async (e) => {
		e.preventDefault();
		if (submittingRef.current) return;
		const form = e.target;
		const formData = new FormData(form);

		const rawFormData = {
			address: formData.get("address"),
		};

		submittingRef.current = true;
		setIsSubmitting(true);
		setError("");

		const res = await safeFetch(
			`/protected/addresses`,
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
			setError(actionMessage(res, "Could not save your address"));
			shakeElement(form);
			return;
		}
		toast.success("Address has been added");
		startLeaving(() => router.push(`/cart/${objectId}`));
	};

	return (
		<form onSubmit={createAddress} onReset={() => setError("")}>
			<label htmlFor="address" className="form-label">
				Address
			</label>
			<input
				id="address"
				name="address"
				type="text"
				className="form-control text-bg-dark mb-3"
				required
				placeholder="1600 Pennsylvania Ave NW, Washington, DC 20500"
				defaultValue=""
			/>
			{error && (
				<div className="alert alert-danger py-2 px-3 mb-3 small" role="alert">
					{error}
				</div>
			)}
			<FormButtons pending={isSubmitting || isLeaving} />
		</form>
	);
};

export default AddAddressForm;
