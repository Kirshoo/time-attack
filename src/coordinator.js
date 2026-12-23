import { System } from "./systems/system.js"
import { Interval } from "./interval.js"
import { FrameManager, CameraManager } from "./data_adapter"

export class Coordinator {
	constructor(intervalSource) {
		this.frames = new FrameManager();
		this.camera = new CameraManager();
		this.intervalSource = intervalSource;

		const now = this.intervalSource.update();
		this.time = Interval.zero(now);
		this.realTime = Interval.zero(now);
		
		this.systems = new Set();

		this.events = new EventTarget();
	}

	emit(type, detail = {}) {
		this.events.dispatchEvent(
			new CustomEvent(type, { detail })
		);
	}

	on(type, callback) {
		this.events.addEventListener(type, callback);

		return () => {
			this.events.removeEventListener(type, callback);
		}
	}

	attach(system) {
		if (!(system instanceof System)) {
			throw new TypeError("Only System instances can be attached.");
		}

		if (this.systems.has(system)) return;

		this.systems.add(system);
		system.init(this);

		return () => this.detach(system);
	}

	detach(system) {
		if (!this.systems.has(system)) return;

		system.destroy();
		this.systems.delete(system);
	}

	#updateTimers(frame_manager) {
		const now = this.intervalSource.update();

		this.realTime = now;
		this.time = frame_manager.isPaused ? Interval.zero(now) : now;
	}

	updateSimulation(data) {
		this.frames.update(data);
		this.#updateTimers(this.frames);

		for (const system of this.systems) {
			system.update(this);
		}
	}

	updateView(data) {
		this.camera.update(data);
		
		for (const system of this.systems) {
			system.updateView(this);
		}
	}
}