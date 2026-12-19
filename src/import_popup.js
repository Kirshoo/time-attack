import { hashCheckpoints } from "./route.js"

export function importFile(callback, file_extension = ".*") {
	const input = document.createElement("input");

	input.type = "file";
	input.accept = file_extension;
	input.style.display = "none";

	document.body.appendChild(input);

	input.addEventListener("change", async () => {
		const file = input.files[0];

		if (!file) {
			input.remove();
			return;
		}

		try {
			await callback(file);
		} catch (error) {
			console.error("Import failed:", error);
		} finally {
			input.remove();
		}
	}, { once: true });

	input.click();
}

export function downloadToFile(jsonData, defaultName) {
	const blob = new Blob(
		[JSON.stringify(jsonData, null, 2)],
		{ type: "application/json" }
	);

	const url = URL.createObjectURL(blob);

	const link = document.createElement("a");
	link.href = url;
	link.download = defaultName;

	document.body.appendChild(link);
	link.click();
	link.remove();

	URL.revokeObjectURL(url);
}

export function openRouteImport() {
	importFile(async (file) => {
		const route = JSON.parse(await file.text());

		window.postMessage({
			timeAttack: "import",
			checkpoints: route,
		}, location.origin);
	}, ".route");
}

export function openLapImport() {
	importFile(async (file) => {
		const lap = JSON.parse(await file.text());

		window.postMessage({
			timeAttack: "import",
			lap: lap,
		}, location.origin);
	}, ".lap");
}

export function downloadRoute(route) {
	downloadToFile(route, "my-route.route");
}

export function downloadLap(lap, checkpoints) {
	hashCheckpoints(checkpoints).then(checkpointHash => {
		downloadToFile({routeHash: checkpointHash, sectors: lap.sector_times, time: lap.final_time}, "my-lap.lap");
	});
}