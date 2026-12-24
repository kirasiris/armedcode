"use client";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { useRouter, useSearchParams } from "next/navigation";
import JsonResponses from "@/components/global/jsonresponses";
import List from "@/components/api/list";
import FormButtons from "@/components/global/formbuttons";
import { isFailure, safeFetch } from "@/helpers/actionhelpers";
import {
	actionMessage,
	shakeElement,
	useIsMounted,
} from "@/components/global/actionfeedback";

const EMPTY_WEAPON = {
	manufacturer: ``,
	title: ``,
	type: ``,
	caliber: ``,
	serialNumber: ``,
	nfaClassification: ``,
	text: ``,
	files: [""],
};

const seedFrom = (object = {}) => ({
	manufacturer: object?.manufacturer ?? ``,
	title: object?.title ?? ``,
	type: object?.type ?? ``,
	caliber: object?.caliber ?? ``,
	serialNumber: object?.serialNumber ?? ``,
	nfaClassification: object?.nfaClassification ?? ``,
	text: object?.text ?? ``,
	files: object?.files?.length > 0 ? object.files : [""],
});

const UpdateForm = ({ apitoken = "", objects = [] }) => {
	const router = useRouter();
	const searchParams = useSearchParams();
	const weaponId = searchParams.get("_id");
	const isMountedRef = useIsMounted();
	const submittingRef = useRef(false);
	const [isSubmitting, setIsSubmitting] = useState(false);
	const [error, setError] = useState("");
	const [rawFormData, setRawFormData] = useState(EMPTY_WEAPON);

	const {
		manufacturer,
		title,
		type,
		caliber,
		serialNumber,
		nfaClassification,
		text,
		files,
	} = rawFormData;

	const [weaponData, setWeaponData] = useState({});

	const handleAddFile = () => {
		setRawFormData({
			...rawFormData,
			files: [...files, ""],
		});
	};

	const handleRemoveFile = (index) => {
		const newFiles = files.filter((_, i) => i !== index);
		setRawFormData({
			...rawFormData,
			files: newFiles,
		});
	};

	const handleChange = (index, value) => {
		const newFiles = [...files];
		newFiles[index] = value;
		setRawFormData({
			...rawFormData,
			files: newFiles,
		});
	};

	// Fetch the weapon the list links to
	const [weapon, setWeapon] = useState({});
	const [seededId, setSeededId] = useState(weaponId || "");

	// Re-seed during render rather than in an effect: switching rows must not
	// leave the previous weapon's values in the inputs for a frame.
	if (seededId !== (weaponId || "")) {
		setSeededId(weaponId || "");
		setWeapon({});
		setRawFormData(EMPTY_WEAPON);
		setError("");
	}

	useEffect(() => {
		if (!weaponId) return;

		const abortController = new AbortController();
		const fetchWeapon = async () => {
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
				toast.error(actionMessage(res, "That weapon could not be loaded"));
				router.push(`/api/update`, { scroll: false });
				return;
			}
			setWeapon(res.data);
			setRawFormData(seedFrom(res.data));
		};

		fetchWeapon();
		return () => abortController.abort();
	}, [weaponId, router]);

	const upgradeWeapon = async (e) => {
		e.preventDefault();
		if (submittingRef.current) return;
		const form = e.target;

		if (!weapon?._id) {
			setError("Pick a weapon from the list above first");
			shakeElement(form);
			return;
		}

		submittingRef.current = true;
		setIsSubmitting(true);
		setError("");

		const res = await safeFetch(
			`/protected/weapons/${weapon._id}`,
			"PUT",
			"no-cache",
			rawFormData,
		);

		submittingRef.current = false;
		if (!isMountedRef.current) return;
		setIsSubmitting(false);

		if (isFailure(res)) {
			setError(actionMessage(res, "That weapon could not be updated"));
			shakeElement(form);
			return;
		}
		setWeaponData(res);
		toast.success("Weapon updated");
	};

	const resetForm = () => {
		setError("");
		setRawFormData(weapon?._id ? seedFrom(weapon) : EMPTY_WEAPON);
	};

	return (
		<div className="row">
			<div className="col-lg-6">
				<div className="bg-dark p-4 mb-3 rounded">
					<p>Select a Weapon to Update</p>
					<List objects={objects} basePath="/api/update" />
				</div>
				<form onSubmit={upgradeWeapon} onReset={resetForm}>
					<label htmlFor="manufacturer" className="form-label">
						Manufacturer
					</label>
					<input
						id="manufacturer"
						name="manufacturer"
						value={manufacturer}
						onChange={(e) => {
							setRawFormData({
								...rawFormData,
								manufacturer: e.target.value,
							});
						}}
						type="text"
						className="form-control text-bg-dark mb-3"
						required
						placeholder="Ruger"
					/>
					<label htmlFor="title" className="form-label">
						Model
					</label>
					<input
						id="title"
						name="title"
						value={title}
						onChange={(e) => {
							setRawFormData({
								...rawFormData,
								title: e.target.value,
							});
						}}
						type="text"
						className="form-control text-bg-dark mb-3"
						required
						placeholder="M4A1"
					/>
					<label htmlFor="type" className="form-label">
						Type
					</label>
					<select
						id="type"
						name="type"
						value={type}
						onChange={(e) => {
							setRawFormData({
								...rawFormData,
								type: e.target.value,
							});
						}}
						className="form-select text-bg-dark mb-3"
						required
					>
						<option value="none">Choose an option</option>
						<option value="rifle">Rifle</option>
						<option value="shotgun">Shotgun</option>
						<option value="pistol">Pistol</option>
						<option value="supressor">Supressor</option>
						<option value="short-barrel-rifle">Short Barrel Rifle</option>
						<option value="short-barrel-shotgun">Short Barrel Shotgun</option>
						<option value="any-other-weapon">Any Other Weapon</option>
						<option value="destructive-device">Destructive Device</option>
						<option value="machine-gun">Machine Gun</option>
					</select>
					<label htmlFor="caliber" className="form-label">
						Caliber
					</label>
					<input
						id="caliber"
						name="caliber"
						value={caliber}
						onChange={(e) => {
							setRawFormData({
								...rawFormData,
								caliber: e.target.value,
							});
						}}
						type="text"
						className="form-control text-bg-dark mb-3"
						required
						placeholder="5.56x45mm NATO"
					/>
					<label htmlFor="serialNumber" className="form-label">
						Serial Number
					</label>
					<input
						id="serialNumber"
						name="serialNumber"
						value={serialNumber}
						onChange={(e) => {
							setRawFormData({
								...rawFormData,
								serialNumber: e.target.value,
							});
						}}
						type="text"
						className="form-control text-bg-dark mb-3"
						placeholder="COL123456"
					/>
					<label htmlFor="nfaClassification" className="form-label">
						NFA Classification
					</label>
					<select
						id="nfaClassification"
						name="nfaClassification"
						value={nfaClassification}
						onChange={(e) => {
							setRawFormData({
								...rawFormData,
								nfaClassification: e.target.value,
							});
						}}
						className="form-select text-bg-dark mb-3"
						required
					>
						<option value="none">Choose an option</option>
						<option value="short-barrel-rifle">Short Barrel Rifle</option>
						<option value="short-barrel-shotgun">Short Barrel Shotgun</option>
						<option value="supressor">Supressor</option>
						<option value="any-other-weapon">Any Other Weapon</option>
						<option value="destructive-device">Destructive Device</option>
						<option value="machine-gun">Machine Gun</option>
					</select>
					<label htmlFor="files" className="form-label">
						Files (File URLs)
					</label>
					{files.map((file, index) => (
						<div key={index} className="d-flex mb-3">
							<input
								id={`file-${index}`}
								name="files[]"
								value={file}
								onChange={(e) => handleChange(index, e.target.value)}
								type="text"
								className="form-control text-bg-dark me-2"
								placeholder="Enter file URL"
							/>
							<button
								type="button"
								className="btn btn-danger"
								onClick={() => handleRemoveFile(index)}
								disabled={files.length === 1}
							>
								Remove
							</button>
						</div>
					))}
					<button
						type="button"
						className="btn btn-dark mb-3 w-100"
						onClick={handleAddFile}
					>
						Add File
					</button>
					<label htmlFor="text" className="form-label">
						Message
					</label>
					<textarea
						id="text"
						name="text"
						value={text}
						onChange={(e) => {
							setRawFormData({
								...rawFormData,
								text: e.target.value,
							});
						}}
						className="form-control text-bg-dark mb-3"
						required
						placeholder={`Here goes the message`}
						rows="3"
					/>
					{error && (
						<div
							className="alert alert-danger py-2 px-3 mb-3 small"
							role="alert"
						>
							{error}
						</div>
					)}
					<FormButtons pending={isSubmitting} disabled={!weapon?._id} />
				</form>
			</div>
			<div className="col-lg-6">
				<p>API Reference</p>
				<div className="bg-dark p-4 mb-3 rounded">
					<h6>
						<span className="badge rounded-pill text-bg-light me-2">PUT</span>
						/v1/weapons/:id
					</h6>
					<p className="text-secondary">Updates an existing weapon record.</p>
					<div className="d-flex gap-2">
						<JsonResponses
							text={`fetch('${
								process.env.NEXT_PUBLIC_API_URL
							}/protected/weapons/${weapon?._id || ":id"}', {
  method: "PUT",
  headers: {
    'armed_code_sk': '${apitoken || "12345abcdef67890"}',
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    manufacturer: ${manufacturer},
    model: ${title},
    type: ${type},
    caliber: ${caliber},
    serialNumber: ${serialNumber},
    nfaClassification: ${nfaClassification},
    files: [${files}],
    notes: ${text}
  })
})`}
						/>
					</div>
				</div>
				{/* <div className="bg-dark p-4 rounded">
					<h6>Response</h6>
					<div className="d-flex gap-2">
						<JsonResponses
							text={`{
  "success": ${weaponData?.success || true},
  "data": {
    "id": ${weaponData?.data?._id || 1},
    "manufacturer": ${weaponData?.data?.manufacturer || "Colt"},
    "model": ${weaponData?.data?.title || "M4A1"},
    "type": ${weaponData?.data?.type || "Rifle"},
    "caliber": ${weaponData?.data?.caliber || "5.56x45mm NATO"},
    "serialNumber": ${weaponData?.data?.serialNumber || "COL123456"},
    "nfaClassification": ${weaponData?.data?.nfaClassification},
    "files": ${weaponData?.data?.files},
    "notes": ${
			weaponData?.data?.text ||
			'Yada yada14.5" barrel with pinned and welded flash hider'
		},
    "createdAt": ${weaponData?.data?.createAt || "2025-03-14T00:18:29.577Z"},
    "updatedAt": ${weaponData?.data?.updatedAt || "2025-03-14T00:18:29.577Z"}
  }
}`}
						/>
					</div>
				</div> */}
			</div>
		</div>
	);
};

export default UpdateForm;
