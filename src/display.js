import { waitForElement } from "./utils.js"
import { RaceManager } from "./race.js"
import { GateOverlayRender } from "./ui_overlay.js"

export const OverlayCanvasID = "checkpoint-gate-overlay";
export const DisplayDivID = "time-attack-overlay";
export const TimerID = "time-attack-timer";
export const CounterID = "time-attack-counter";
export const SectorID = "time-attack-sector";

export class RaceTimer {
	constructor(milliseconds = 0) {
		this.time = milliseconds;
	}

	static #createSpan(id) {
		const span = document.createElement("span");
		span.id = id;
		return span;
	}

	createVisual() {
		const timerDiv = document.createElement("div");
		timerDiv.id = TimerID;

		const minutes = document.createElement("span");
		minutes.id = "minutes";
		minutes.textContent = "00";
		timerDiv.appendChild(minutes);

		timerDiv.append(':');

		const seconds = document.createElement("span");
		seconds.id = "seconds";
		seconds.textContent = "00";
		timerDiv.appendChild(seconds);

		timerDiv.append('.');

		const millis = document.createElement("span");
		millis.id = "milliseconds";
		millis.textContent = "000";
		millis.style.fontSize = "20px";
		timerDiv.appendChild(millis);

		return timerDiv;
	}

	setTime(milliseconds) {
		this.time = milliseconds;
	}

	updateFormat() {
		if (!document.getElementById(TimerID)) return;

		const minutes = Math.floor(this.time / 60000);
		const seconds = Math.floor(this.time / 1000) % 60;
		const milliseconds = this.time % 1000;

		document.getElementById("minutes").textContent = String(minutes).padStart(2, "0");
		document.getElementById("seconds").textContent = String(seconds).padStart(2, "0");
		document.getElementById("milliseconds").textContent = String(milliseconds.toFixed(0)).padStart(3, "0");
	}
}

export class CheckpointCounter {
	constructor(current = 0, total = 0) {
		this.current = current;
		this.total = total;
	}

	createVisual() {
		const counterDiv = document.createElement("div");
		counterDiv.id = CounterID;
		counterDiv.style.width = "100%";
		counterDiv.style.textAlign = "center";
		counterDiv.style.fontSize = "18px";

		const currentCounter = document.createElement("span");
		currentCounter.id = "current";
		currentCounter.textContent = "0";
		counterDiv.appendChild(currentCounter);

		counterDiv.append('/');

		const totalCounter = document.createElement("span");
		totalCounter.id = "total";
		totalCounter.textContent = "0";
		counterDiv.appendChild(totalCounter);

		return counterDiv;
	}

	setCurrent(counter) {
		this.current = counter;
	}

	setTotal(max) {
		this.total = max;
	}

	updateFormat() {
		if (!document.getElementById(CounterID)) return;

		document.getElementById("current").textContent = String(this.current.toFixed(0));
		document.getElementById("total").textContent = String(this.total.toFixed(0));
	}
}

export class SectorTimer {
	constructor(time = 0, speed = 0, timestamp = 0, showSeconds = 5, useMetric = true) {
		this.time = time;
		this.timestamp = timestamp;
		this.speed = speed;
		this.showSeconds = showSeconds;
		this.isMetric = useMetric;
	}

	createVisual() {
		const sectorDiv = document.createElement("div");
		sectorDiv.id = SectorID;
		sectorDiv.style.position = "absolute";
		sectorDiv.style.display = "flex";
		sectorDiv.style.flexDirection = "column";
		sectorDiv.style.width = "100%";
		sectorDiv.style.alignItems = "center";
		sectorDiv.style.top = "20%";
		sectorDiv.style.textAlign = "center";
		sectorDiv.style.fontSize = "24px";

		const timeBox = document.createElement("div");
		timeBox.id = "time";
		timeBox.style.width = "fit-content";
		timeBox.style.backgroundColor = "rgba(0, 0, 0, 0.4)";
		timeBox.textContent = "0";
		sectorDiv.appendChild(timeBox);

		const speedBox = document.createElement("div");
		speedBox.id = "speed";
		speedBox.style.width = "fit-content";
		speedBox.style.backgroundColor = "rgba(0, 0, 0, 0.4)";
		speedBox.textContent = "0";
		sectorDiv.appendChild(speedBox);

		return sectorDiv;
	}

	setTime(time) {
		this.time = time;
	}

	setTimestamp(timestamp) {
		this.timestamp = timestamp;
	}

	setSpeed(speed) { // in m/s
		this.speed = speed;
	}

	hide() {
		if (!document.getElementById(SectorID)) return;

		document.getElementById(SectorID).style.display = "none";
	}

	show() {
		if (!document.getElementById(SectorID)) return;

		document.getElementById(SectorID).style.display = "flex";
	}

	updateFormat() {
		if (!document.getElementById(SectorID)) return;

		if (Date.now() / 1000 > (this.timestamp / 1000) + this.showSeconds) {
			this.hide();
			return;
		}

		this.show();

		let carSpeed = this.speed * 3.6;
		if (!this.isMetric)
			carSpeed *= 0.6213712;

		document.getElementById("time").textContent = String(this.time.toFixed(3));
		document.getElementById("speed").textContent = String(carSpeed.toFixed(2));
	}
}

export class DisplayManager {
	constructor() {
		this.gate_overlay_canvas = null;
		this.gate_renderer = null;

		this.is_initializing = false;

		this.display_overlay = null;
		this.timer = new RaceTimer();
		this.counter = new CheckpointCounter();
		this.sector = new SectorTimer();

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

			this.display_overlay = document.createElement("div");
			this.display_overlay.id = DisplayDivID;
			this.display_overlay.style.display = "flex";
			this.display_overlay.style.flexDirection = "column";
			this.display_overlay.style.position = "fixed";
			this.display_overlay.style.height = "100%";
			this.display_overlay.style.width = "100%";
			this.display_overlay.style.pointerEvents = "none";

			const container = document.createElement("div");
			container.style.position = "absolute";
			container.style.width = "100%";
			container.style.bottom = "20%";
			container.style.textAlign = "center";
			container.style.fontSize = "32px";

			const counter = this.counter.createVisual();
			container.appendChild(counter);

			const timer = this.timer.createVisual();
			container.appendChild(timer);

			this.display_overlay.appendChild(container);

			const sector = this.sector.createVisual();
			this.display_overlay.appendChild(sector);

			canvas.parentElement.appendChild(this.display_overlay);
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
			this.counter.setTotal(e.detail.route.totalCheckpoints);
		});

		raceManager.events.addEventListener('checkpointCollected', (e) => {
			this.updateRouteOverlay(raceManager.route);
			this.counter.setCurrent(raceManager.route.currentCheckpoint);
			this.sector.setTimestamp(Date.now());
			this.sector.setTime(raceManager.currentTime);
			this.sector.setSpeed(e.detail.carState.speed);
		});

		raceManager.events.addEventListener('raceFinished', (e) => {
			this.updateRouteOverlay(raceManager.route);
		});

		raceManager.events.addEventListener('raceStarted', (e) => {
			this.timer.setTime(0);
			this.counter.setCurrent(0);
		});

		raceManager.events.addEventListener('raceTick', (e) => {
			this.timer.setTime(e.detail.currentTime * 1000);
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

		this.timer.updateFormat();
		this.counter.updateFormat();
		this.sector.updateFormat();
	}
}