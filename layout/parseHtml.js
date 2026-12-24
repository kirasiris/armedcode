"use client";
import React from "react";
import he from "he";

const ParseHtml = ({
	text = "",
	classList = "",
	styleList = {},
	parseAs = "div",
}) => {
	// Decoding during render keeps the server and client markup identical; an
	// effect left the first paint empty and triggered a second render.
	const decodedText = he.decode(text || "");

	return React.createElement(parseAs, {
		dangerouslySetInnerHTML: { __html: decodedText },
		className: classList || undefined,
		style: styleList || undefined,
	});
};

export default ParseHtml;
