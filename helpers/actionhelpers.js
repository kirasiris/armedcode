import { fetchurl } from "@/helpers/fetchurl";

export const safeFetch = async (...args) => {
	try {
		const res = await fetchurl(...args);
		return res || { status: "error", message: "No response from the server" };
	} catch (err) {
		return { status: "error", message: err?.message || "Network error" };
	}
};

export const isFailure = (res) =>
	!res ||
	res instanceof Error ||
	res.status === "error" ||
	res.status === "fail" ||
	res.success === false;

export const isEmptyPage = (res) =>
	res?.status === "fail" && /does not exist/i.test(res?.message || "");
