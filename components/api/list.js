"use client";
import Single from "./single";
import NothingFoundAlert from "@/layout/nothingfoundalert";

const List = ({ objects = [], basePath = "/api/read" }) => {
	const weapons = Array.isArray(objects) ? objects : (objects?.data ?? []);

	return weapons.length > 0 ? (
		weapons.map(
			(weapon) =>
				weapon !== undefined &&
				weapon !== null && (
					<Single key={weapon._id} object={weapon} basePath={basePath} />
				),
		)
	) : (
		<NothingFoundAlert />
	);
};

export default List;
