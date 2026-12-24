"use client";
import { useEffect, useRef, useState } from "react";
import { isFailure } from "@/helpers/actionhelpers";

export function useIsMounted() {
	const isMountedRef = useRef(false);
	useEffect(() => {
		isMountedRef.current = true;
		return () => {
			isMountedRef.current = false;
		};
	}, []);
	return isMountedRef;
}

export const actionFailed = (res) => res !== undefined && isFailure(res);

export const actionMessage = (res, fallback = "Something went wrong") => {
	for (const candidate of [res?.message, res?.error]) {
		if (typeof candidate === "string" && candidate.trim()) return candidate;
	}
	return fallback;
};

export const prefersReducedMotion = () =>
	typeof window !== "undefined" &&
	window.matchMedia?.("(prefers-reduced-motion: reduce)").matches === true;

const SHAKE_FRAMES = [
	{ transform: "translateX(0)", zIndex: 1 },
	{ transform: "translateX(-8px)", zIndex: 1 },
	{ transform: "translateX(7px)", zIndex: 1 },
	{ transform: "translateX(-5px)", zIndex: 1 },
	{ transform: "translateX(3px)", zIndex: 1 },
	{ transform: "translateX(0)", zIndex: 1 },
];

export const shakeElement = (node) => {
	if (!node?.animate || prefersReducedMotion()) return;
	node.animate(SHAKE_FRAMES, { duration: 420, easing: "ease-in-out" });
};

const FLASH_ID = "action-flash";

const FLASH_COLORS = {
	success: "rgba(25, 135, 84, 0.18)",
	error: "rgba(220, 53, 69, 0.2)",
};

export const flashElement = (node, tone = "success") => {
	if (!node?.animate) return;
	node.getAnimations?.().forEach((a) => a.id === FLASH_ID && a.cancel());
	node.animate(
		[
			{ backgroundColor: FLASH_COLORS[tone] || FLASH_COLORS.success },
			{ backgroundColor: getComputedStyle(node).backgroundColor },
		],
		{ id: FLASH_ID, duration: 900, easing: "ease-out" },
	);
};

export const runWithFeedback = async (rowRef, handler, object) => {
	const res = await handler(object);
	const node = rowRef.current;
	if (!node) return res;
	if (actionFailed(res)) {
		flashElement(node, "error");
		shakeElement(node);
	} else {
		flashElement(node, "success");
	}
	return res;
};

export function useConfirmAction({ action, failText, onSuccess, onDone }) {
	const isMountedRef = useIsMounted();
	const pendingRef = useRef(false);
	const succeededRef = useRef(false);
	const bodyRef = useRef(null);
	const [show, setShow] = useState(false);
	const [pending, setPending] = useState(false);
	const [error, setError] = useState("");

	const open = () => {
		setError("");
		setShow(true);
	};

	const close = () => {
		if (!pendingRef.current) setShow(false);
	};

	const confirm = async (e) => {
		e?.preventDefault();

		if (pendingRef.current) return;
		pendingRef.current = true;
		setPending(true);
		setError("");
		let res;
		try {
			res = await action();
		} catch (err) {
			res = { status: "error", message: err?.message };
		}
		pendingRef.current = false;
		if (!isMountedRef.current) return;
		setPending(false);
		if (actionFailed(res)) {
			setError(actionMessage(res, failText));
			const node = bodyRef.current;
			shakeElement(node?.closest(".modal-content") || node);
			return;
		}
		succeededRef.current = true;
		try {
			onSuccess?.(res);
		} finally {
			setShow(false);
		}
	};

	const handleExited = () => {
		setError("");
		if (!succeededRef.current) return;
		succeededRef.current = false;
		onDone?.();
	};

	return { show, pending, error, bodyRef, open, close, confirm, handleExited };
}
