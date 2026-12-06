import { waitForElement } from "./utils.js"
import { RaceManager } from "./race.js"
import { GateOverlayRender } from "./ui_overlay.js"
import { VisualContainer, TimeDisplay, SectorSplits, CheckpointCounter } from "./components/index.js"

export const OverlayCanvasID = "checkpoint-gate-overlay";

export class HUD extends VisualContainer {
	constructor() {
		const timer = new TimeDisplay();
		timer.setStyle({
			fontSize: "32px",
			color: "white",
		});

		const counter = new CheckpointCounter();
		counter.setStyle({
			fontSize: "18px",
			color: "white",
		});

		const raceContainer = new VisualContainer([counter, timer], {
			position: "absolute",
			width: "100%",
			bottom: "20%",
			textAlign: "center",
		});

		const splits = new SectorSplits();
		splits.setStyle({
			position: "absolute",
			width: "100%",
			top: "20%",
			fontSize: "18px",
			color: "white",
			textAlign: "center",
			display: "flex",
			justifyContent: "center",
		});

		super([raceContainer, splits], {
			display: "flex",
			flexDirection: "column",
			position: "fixed",
			height: "100%",
			width: "100%",
			pointerEvents: "none",
		});

		this.raceTimer = timer;
		this.checkpointCounter = counter;
		this.sectorSplits = splits;
	}
}

export class DisplayManager {
	constructor() {
		this.gate_overlay_canvas = null;
		this.gate_renderer = null;

		this.is_initializing = false;

		this.display_overlay = new HUD();

		this.events = new EventTarget();
	}

	init(reference_canvas_id) {
		if (this.gate_renderer || this.is_initializing) return;
		this.is_initializing = true;

		this.reference_id = reference_canvas_id;

		console.info("Started to wait for", this.reference_id);
		waitForElement(`#${this.reference_id}`, async canvas => {
			try {
				await this.#initializeOverlay(canvas);
				console.info("Gate Renderer Ready!");
			} catch (error) {
				console.error("Get Renderer encountered an error:", error)
			} finally {
				this.is_initializing = false;
			}

			canvas.parentElement.appendChild(this.display_overlay.getVisual());
		});
	}

	async #initializeOverlay(reference_canvas) {
		if (this.gate_renderer) return;

		this.gate_overlay_canvas = this.#getOverlayCanvas(reference_canvas);
		this.gate_renderer = new GateOverlayRender(this.gate_overlay_canvas);

		await this.gate_renderer.init();
	}

	tryGetReferenceCanvas() {
		const reference = document.getElementById(this.reference_id);
		return {exists: reference !== null, reference};
	}

	#getOverlayCanvas(reference_canvas) {
		let canvas = document.getElementById(OverlayCanvasID);
		if (!canvas) {
			canvas = document.createElement("canvas");
			canvas.id = OverlayCanvasID;
			canvas.style.pointerEvents = "none";

			reference_canvas.parentElement.insertBefore(canvas, reference_canvas.nextSibling);
		}

		return canvas;
	}

	updateRouteOverlay(route) {
		if (!this.gate_renderer || !route) return;

		this.gate_renderer.drawGates = !route.completed;

		const checkpoints = route.getNextCheckpoints();
		if (checkpoints.length === 0) return; // No new checkpoints

		this.gate_renderer.updateCheckpoint(checkpoints[0]); // TODO: allow multiple checkpoints to be drawn
	}

	subscribeRaceManager(raceManager) {
		raceManager.events.addEventListener('routeChanged', (e) => {
			this.updateRouteOverlay(e.detail.route);
			this.display_overlay.checkpointCounter.setTotal(e.detail.route.totalCheckpoints);
		});

		raceManager.events.addEventListener('checkpointCollected', (e) => {
			this.updateRouteOverlay(raceManager.route);

			this.display_overlay.checkpointCounter.setCurrent(raceManager.route.currentCheckpoint);

			if (raceManager.best_lap) {
				this.display_overlay.sectorSplits.setCompareSector(raceManager.best_lap.sectorTime(raceManager.route.currentCheckpoint - 1));
			} else {
				this.display_overlay.sectorSplits.setCompareSector(raceManager.last_sector);
			}
			this.display_overlay.sectorSplits.setSector(raceManager.last_sector);
			this.display_overlay.sectorSplits.setTimestamp(Date.now());
		});

		raceManager.events.addEventListener('raceFinished', (e) => {
			this.updateRouteOverlay(raceManager.route);
		});

		raceManager.events.addEventListener('raceStarted', (e) => {
			this.display_overlay.raceTimer.setValue(0);
			this.display_overlay.checkpointCounter.setCurrent(0);
		});

		raceManager.events.addEventListener('raceTick', (e) => {
			this.display_overlay.raceTimer.setValue(e.detail.currentTimeMS);
		});
	}

	update(frame_data) {
		if (!this.gate_renderer) return;

		this.gate_renderer.updateMatrices(frame_data.view, frame_data.proj);
		this.gate_renderer.render();

		const { exists, reference } = this.tryGetReferenceCanvas();
		if (!exists) return;
		
		this.gate_renderer.resize(reference);

		if (!this.gate_overlay_canvas || !this.gate_overlay_canvas.isConnected) {
			this.gate_overlay_canvas = this.gate_renderer.canvas;
			this.gate_overlay_canvas.id = OverlayCanvasID;
			reference.parentElement.insertBefore(this.gate_overlay_canvas, reference.nextSibling);
		}

		this.display_overlay.update();
	}
}