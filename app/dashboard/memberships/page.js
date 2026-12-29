import { revalidatePath } from "next/cache";
import { fetchurl, getUserOnServer } from "@/helpers/setTokenOnServer";
import DashboardStatusesMenu from "@/components/dashboard/dashboardstatusesmenu";
import List from "@/components/nfabusiness/memberships/list";

async function getMembershipsPublished(params) {
	const res = await fetchurl(
		`/extras/stripe/courses${params}`,
		"GET",
		"no-cache",
	);
	return res;
}

const DashboardMembershipsIndex = async ({ params, searchParams }) => {
	const awtdParams = await params;
	const awtdSearchParams = await searchParams;
	const page = awtdSearchParams.page || 1;
	const limit = awtdSearchParams.limit || 10;
	const sort = awtdSearchParams.sort || "-createdAt";

	const auth = await getUserOnServer();

	const memberships = await getMembershipsPublished(
		`?user=${auth?.userId}&page=${page}&limit=${limit}&sort=${sort}`,
	);

	const activateIt = async (id) => {
		"use server";
		// const rawFormData = {}
		await fetchurl(
			`/extras/stripe/memberships/${id}/activateit`,
			"PUT",
			"no-cache",
		);
		revalidatePath(
			`?user=${auth?.userId}&page=${page}&limit=${limit}&sort=${sort}`,
		);
	};

	const disactivateIt = async (id) => {
		"use server";
		// const rawFormData = {}
		await fetchurl(
			`/extras/stripe/memberships/${id}/disactivateit`,
			"PUT",
			"no-cache",
		);
		revalidatePath(
			`?user=${auth?.userId}&page=${page}&limit=${limit}&sort=${sort}`,
		);
	};

	const handleDelete = async (id) => {
		"use server";
		// const rawFormData = {}
		await fetchurl(
			`/extras/stripe/memberships/${id}/permanently`,
			"DELETE",
			"no-cache",
		);
		revalidatePath(
			`?user=${auth?.userId}&page=${page}&limit=${limit}&sort=${sort}`,
		);
	};

	const handleTrashAll = async () => {
		"use server";
		// const rawFormData = {}
		await fetchurl(`/extras/stripe/memberships/deleteall`, "PUT", "no-cache");
		revalidatePath(
			`?user=${auth?.userId}&page=${page}&limit=${limit}&sort=${sort}`,
		);
	};

	const handleDeleteAll = async () => {
		"use server";
		// const rawFormData = {}
		await fetchurl(
			`/extras/stripe/memberships/deleteall/permanently`,
			"DELETE",
			"no-cache",
		);
		revalidatePath(
			`?user=${auth?.userId}&page=${page}&limit=${limit}&sort=${sort}`,
		);
	};

	return (
		<>
			<DashboardStatusesMenu
				allLink="/dashboard/memberships"
				publishedLink="/dashboard/memberships/published"
				draftLink="/dashboard/memberships/draft"
				scheduledLink="/dashboard/memberships/scheduled"
				trashedLink="/dashboard/memberships/trashed"
				categoriesLink=""
				categoryType=""
			/>
			<div className="card rounded-0">
				<List
					stripeChargesEnabled={auth?.userStripeChargesEnabled}
					allLink="/dashboard/memberships"
					pageText="Memberships"
					addLink="/dashboard/memberships/create"
					searchOn="/dashboard/memberships"
					objects={memberships}
					searchParams={awtdSearchParams}
					handleDraft={undefined}
					handlePublish={undefined}
					handleTrash={undefined}
					handleSchedule={undefined}
					handleDelete={handleDelete}
					handleTrashAllFunction={handleTrashAll}
					handleDeleteAllFunction={handleDeleteAll}
					handleActivate={activateIt}
					handleDisactivate={disactivateIt}
				/>
			</div>
		</>
	);
};

export default DashboardMembershipsIndex;
