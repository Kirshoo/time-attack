export function openRouteImport() {
	const input = document.createElement("input");

	input.type = "file";
	input.accept = ".route";
	input.style.display = "none";

	document.body.appendChild(input);

	input.addEventListener("change", async () => {
		const file = input.files[0];

		if (!file) {
			input.remove();
			return;
		}

		try {
			const route = JSON.parse(await file.text());

			window.postMessage({
				timeAttack: "import",
				checkpoints: route,
			}, location.origin);
		} catch (error) {
			console.error("Route import failed:", error);
		} finally {
			input.remove();
		}
	}, { once: true });

	input.click();
}

export function downloadRoute(route) {
	const blob = new Blob(
		[JSON.stringify(route, null, 2)],
		{ type: "application/json" }
	);

	const url = URL.createObjectURL(blob);

	const link = document.createElement("a");
	link.href = url;
	link.download = "my-route.route";

	document.body.appendChild(link);
	link.click();
	link.remove();

	URL.revokeObjectURL(url);
}