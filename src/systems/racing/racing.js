import { System } from "../system.js"
import { RouteManager } from "../../route.js"
import { LapManager } from "./lap.js"
import { SectorManager } from "./sector.js"
import { TimingManager } from "./timing.js"

export class RaceSystem extends System {
	constructor() {
		super();

		this.route = null;

		this.timing = new TimingManager();
		this.laps = new LapManager();
		this.sectors = new SectorManager();

		this.queuedEvents = [];
	}

	init(coordinator) {}

	#queueEvent(type, details) {
		this.queuedEvents.push({type, details});
	}

	static isValidRoute(route) {
		return route instanceof RouteManager && Object.getPrototypeOf(route) !== RouteManager.prototype;
	}

	get isRacing() {
		return this.route !== null && this.route.started && !this.route.completed;
	}

	setRoute(newRoute) {
		if (!RaceSystem.isValidRoute(newRoute)) {
			console.warn("Setting route of non-route manager!");
			return;
		}

		this.route = newRoute;
		this.laps.resetBest();

		this.#queueEvent('routeChanged', {
			route: this.route,
			timestamp: this.timing.timestamp,
		});
	}

	update(coordinator) {
		this.updateTimer(coordinator.time, coordinator.realTime);
		this.updateRoute(coordinator.frames.previous, coordinator.frames.current);
		this.resolveEvents((type, detail) => coordinator.emit(type, detail));
	}

	updateTimer(time, realTime) {
		this.timing.update(time, realTime);

		if (!this.isRacing) return;

		this.#queueEvent('raceTick', {
			deltaTime: this.timing.deltaTime,
			raceTime: this.timing.time,

			realDeltaTime: this.timing.realDeltaTime,
			realTime: this.timing.realTime,

			timestamp: this.timing.timestamp,
		});
	}

	updateRoute(previousFrame, currentFrame) {
		if (!this.route) return;

		const first = !this.route.started;
		const collected = this.route.update(
			previousFrame.position,
			currentFrame.position
		);

		if (collected.length === 0) return;

		collected.forEach((c, i) => {
			if (first && i === 0) {
				this.timing.resetTimers();
				this.laps.startLap();

				this.#queueEvent('raceStarted', {
					route: this.route,
					timestamp: this.timing.timestamp,
				});
			}

			const sector = this.sectors.record(this.timing.time, currentFrame.speed);
			this.laps.addSector(sector);

			this.#queueEvent('checkpointCollected', {
				route: this.route,

				sector: sector,
				bestLap: this.laps.best,

				elapsed: this.timing.time,
				timestamp: this.timing.timestamp,
			});

			if (this.route.completed && i === collected.length - 1) {
				this.laps.finishLap();
				this.#queueEvent('raceFinished', {
					route: this.route,
					elapsed: this.timing.time,
					timestamp: this.timing.timestamp,
				});
			}
		});
	}

	resolveEvents(emitter) {
		while (this.queuedEvents.length > 0) {
			const event = this.queuedEvents.shift();
			emitter(event.type, event.details);
		}
	}

	reset() {
		this.timing.reset();
		this.sectors.reset();

		if (this.route === null) return;

		this.route.reset();
		this.#queueEvent('routeReset', {
			route: this.route,
			timestamp: this.timing.timestamp,
		});
	}
}