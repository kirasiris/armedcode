"use client";
import { useEffect, useMemo, useState } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { useCookies } from "next-client-cookies";
import { toast } from "react-toastify";
import { BlocksSkeleton } from "@/components/global/skeletons";
import List from "@/components/api/list";
import JsonResponses from "@/components/global/jsonresponses";
import { isFailure, safeFetch } from "@/helpers/actionhelpers";
import { actionMessage } from "@/components/global/actionfeedback";
import Header from "@/layout/api/header";
import TabMenu from "@/layout/api/tabmenu";
import ParseHtml from "@/layout/parseHtml";

const ApiReadSingle = () => {
	const router = useRouter();
	const params = useParams();
	const searchParams = useSearchParams();
	const cookies = useCookies();
	const apitoken = cookies.get("armed_code_sk");

	const weaponId = searchParams.get("_id");

	const [auth, setAuth] = useState({});
	const [weapon, setWeapon] = useState({});
	const [weapons, setWeapons] = useState([]);
	const [loading, setLoading] = useState(true);
	const [loadingWeapons, setLoadingWeapons] = useState(true);

	// Fetch authenticated user
	useEffect(() => {
		const abortController = new AbortController();
		const fetchAuthenticatedUser = async () => {
			const res = await safeFetch(
				`/auth/me`,
				"GET",
				"default",
				{},
				abortController.signal,
				false,
				false,
			);
			if (abortController.signal.aborted) return;
			if (isFailure(res) || !res?.data) {
				setLoading(false);
				setLoadingWeapons(false);
				toast.error(actionMessage(res, "Failed to authenticate user"));
				return;
			}
			setAuth(res.data);
		};
		fetchAuthenticatedUser();
		return () => abortController.abort();
	}, []);

	// Fetch all weapons
	useEffect(() => {
		if (!auth?._id) return;

		const abortController = new AbortController();
		const fetchWeapons = async () => {
			const res = await safeFetch(
				`/protected/weapons?user=${auth._id}&page=1&limit=5&sort=-createdAt&status=published&decrypt=true`,
				"GET",
				"default",
				{},
				abortController.signal,
				false,
				false,
			);
			if (abortController.signal.aborted) return;
			if (isFailure(res) || !res?.data) {
				toast.error(actionMessage(res, "Failed to fetch weapons"));
			} else {
				if (!weaponId) setWeapon(res.data[0] || {});
				setWeapons(res.data);
			}
			setLoadingWeapons(false);
			if (!weaponId) setLoading(false);
		};

		fetchWeapons();
		return () => abortController.abort();
		// weaponId is only read to pick a default; a new id refetches the record below
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [auth?._id]);

	// Fetch single weapon
	useEffect(() => {
		if (!weaponId) return;

		const abortController = new AbortController();
		const fetchWeapon = async () => {
			setLoading(true);
			const res = await safeFetch(
				`/protected/weapons/${weaponId}`,
				"GET",
				"default",
				{},
				abortController.signal,
				false,
				false,
			);
			if (abortController.signal.aborted) return;
			if (isFailure(res) || !res?.data) {
				toast.error(actionMessage(res, "Failed to fetch weapon"));
				router.push(`/api/read`, { scroll: false });
			} else {
				setWeapon(res.data);
			}
			setLoading(false);
		};

		fetchWeapon();
		return () => abortController.abort();
	}, [weaponId, router]);

	const memoizedWeapons = useMemo(() => weapons, [weapons]);

	return (
		<section className="bg-black text-bg-dark py-5">
			<div className="container">
				<Header />
				<TabMenu />
				<div className="card border border-1 my-border-color bg-black text-bg-dark mb-3">
					<div className="card-header">
						<h3>Retrieve Weapon Records</h3>
						<p className="text-secondary">
							View and search your NFA item collection
						</p>
					</div>
					<div className="card-body">
						<div className="row">
							<div className="col-lg-6">
								<div className="bg-dark p-4 mb-3 rounded">
									<p>Your Weapons Collection</p>
									{loadingWeapons ? (
										<BlocksSkeleton
											count={5}
											height={30}
											label="your weapons"
										/>
									) : (
										<List objects={memoizedWeapons} />
									)}
								</div>
								{loading ? (
									<BlocksSkeleton
										count={8}
										height={20}
										label="the weapon details"
									/>
								) : (
									<div className="bg-dark p-4 mb-3 rounded">
										<p>Selected Weapon Details</p>
										<div className="card border border-1 my-border-color bg-black text-bg-dark mb-3">
											<div className="card-header d-flex justify-content-between align-items-center">
												<div>
													<small className="text-secondary">Manufacturer</small>
													<p className="mb-1">
														{weapon?.manufacturer || "No manufacturer"}
													</p>
													<small className="text-secondary">Type</small>
													<p className="mb-1">{weapon?.type || "No type"}</p>
													<small className="text-secondary">
														Serial Number
													</small>
													<p className="mb-1">
														{weapon?.serialNumber || "No serial number"}
													</p>
												</div>
												<div>
													<small className="text-secondary">Model</small>
													<p className="mb-0">{weapon?.title || "No model"}</p>
													<small className="text-secondary">Caliber</small>
													<p className="mb-0">
														{weapon?.caliber || "No caliber"}
													</p>
													<small className="text-secondary">
														NFA Classification
													</small>
													<p className="mb-0">
														{weapon?.nfaClassification ||
															"No NFA classification"}
													</p>
												</div>
											</div>
											<div className="card-body">
												<small className="text-secondary">Notes</small>
												<ParseHtml
													text={weapon?.text || "No text"}
													parseAs="p"
												/>
											</div>
										</div>
									</div>
								)}
							</div>
							<div className="col-lg-6">
								<p>API Reference</p>
								<div className="bg-dark p-4 mb-3 rounded">
									<h6>
										<span className="badge rounded-pill text-bg-light me-2">
											GET
										</span>
										/v1/weapons
									</h6>
									<p className="text-secondary">
										Retrieves all weapons in your collection.
									</p>
									<div className="d-flex gap-2">
										<JsonResponses
											text={`fetch('${
												process.env.NEXT_PUBLIC_API_URL
											}/protected/weapons', {
  method: "GET",
  headers: {
    'armed_code_sk': ${apitoken || "12345abcdef67890"},
    'Content-Type': 'application/json'
  },
})`}
										/>
									</div>
								</div>
								<div className="bg-dark p-4 mb-3 rounded">
									<h6>
										<span className="badge rounded-pill text-bg-light me-2">
											GET
										</span>
										/v1/protected/weapons/:id
									</h6>
									<p className="text-secondary">
										Retrieves a specific weapon by ID.
									</p>
									<div className="d-flex gap-2">
										<JsonResponses
											text={`fetch('${
												process.env.NEXT_PUBLIC_API_URL
											}/protected/weapons/${weaponId || weapon?._id || ":id"}', {
  method: "GET",
  headers: {
    'armed_code_sk': ${apitoken || "12345abcdef67890"},
    'Content-Type': 'application/json'
  },
})`}
										/>
									</div>
								</div>
							</div>
						</div>
					</div>
				</div>
			</div>
		</section>
	);
};

export default ApiReadSingle;
