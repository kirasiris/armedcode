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

const ApplyCouponForm = ({ objectId = 0 }) => {
	const router = useRouter();
	const isMountedRef = useIsMounted();
	const submittingRef = useRef(false);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [isLeaving, startLeaving] = useTransition();
	const [error, setError] = useState("");

	const createCouponDiscount = async (e) => {
		e.preventDefault();
		if (submittingRef.current) return;
		const form = e.target;
		const formData = new FormData(form);

		const rawFormData = {
			couponCode: formData.get("couponCode"),
		};

		submittingRef.current = true;
		setIsSubmitting(true);
		setError("");

		const res = await safeFetch(
			`/protected/stripe/carts/${objectId}/applycoupon`,
			"PUT",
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
			setError(actionMessage(res, "That coupon could not be applied"));
			shakeElement(form);
			return;
		}
		toast.success("Coupon applied");
		form.reset();
		startLeaving(() => router.refresh());
	};

	return (
		<form onSubmit={createCouponDiscount} onReset={() => setError("")}>
			<label htmlFor="couponCode" className="form-label">
				Coupon
			</label>
			<input
				id="couponCode"
				name="couponCode"
				type="text"
				className="form-control text-bg-dark mb-3"
				required
				placeholder="SAVE10"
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

export default ApplyCouponForm;
