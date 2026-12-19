import { RouteManager } from "./route.js"
import { Lap } from "./lap.js"
import { getPosition } from "./data_adapter.js"

class Sector {
	constructor(timestamp = 0, time = 0, speed = 0) {
		this.timestamp = timestamp;
		this.time = time;
		this.speed = speed;
	}
}

export class RaceManager {
	constructor() {
		this.currentTimeMS = 0;
		this.realTimeMS = 0;
		this.route = null;

		this.previous_data = null;
		this.current_data = null;

		this.last_tick_timestamp = null;
		this.current_tick_timestamp = null;

		this.last_sector = null;
		this.last_checkpoint = null;

		this.last_lap = null;
		this.current_lap = null;
		this.best_lap = null;

		this.events = new EventTarget();
	}

	get currentTime() {
		return this.currentTimeMS / 1000;
	}

	get realTime() {
		return this.realTimeMS / 1000;
	}

	static isPaused(frame_data) {
		const state = frame_data.state;

		return !state.world || !state.driving;
	}

	static isValidRoute(route) {
		return route instanceof RouteManager && Object.getPrototypeOf(route) !== RouteManager.prototype;
	}

	setRoute(newRoute) {
		if (!RaceManager.isValidRoute(newRoute)) {
			console.warn("Setting route of non-route manager!");
			return;
		}

		this.route = newRoute;
		this.reset();

		this.last_lap = null;
		this.best_lap = null; // Can be changed to best lap from memory later on
	}

	setBestLap(newLap) {
		this.best_lap = newLap;
	}

	isRacing() {
		return this.route !== null && this.route.started && !this.route.completed;
	}

	updateData(data) {
		if (this.current_data)
			this.previous_data = this.current_data;

		this.current_data = data;

		if (this.current_tick_timestamp)
			this.last_tick_timestamp = this.current_tick_timestamp;

		this.current_tick_timestamp = performance.now();
	}

	#createEvent(type, checkpoint) {
		return new CustomEvent(type, {
			detail: {
				checkpoint,
				carState: this.current_data,
			},
		});
	}

	#dispatchEvents(checkpoint, isFirst, isLast) {
		if (isFirst) {
			this.events.dispatchEvent(
				this.#createEvent("raceStarted", checkpoint)
			);
		}
		
		this.events.dispatchEvent(
			this.#createEvent("checkpointCollected", checkpoint)
		);

		if (isLast) {
			this.events.dispatchEvent(
				this.#createEvent("raceFinished", checkpoint)
			);
		}
	}

	updateRoute() {
		// Without previous_data nothing can be crossed (treat as staying in place)
		if (!this.route || !this.previous_data) return;

		const first = !this.route.started;

		const collected = this.route.update(
			getPosition(this.previous_data),
			getPosition(this.current_data)
		);

		if (collected.length == 0) return;
		// Collected at least one checkpoint

		collected.forEach((c, i) => {
			if (first && i === 0) {
				this.currentTimeMS = 0;
				this.realTimeMS = 0;
				this.current_lap = new Lap();
			}

			const sector = new Sector(
				this.currentTimeMS,
				this.currentTimeMS - (this.last_sector ? this.last_sector.timestamp : 0),
				this.current_data.speed
			);
			this.last_sector = sector;
			this.last_checkpoint = c;

			this.current_lap.addSector(sector);
			this.current_lap.setTime(this.currentTimeMS);

			this.#dispatchEvents(
				c, 
				first && i === 0, 
				this.route.completed && i === collected.length - 1
			);

			if (this.route.completed && i === collected.length - 1) {
				this.last_lap = this.current_lap;
				if (!this.best_lap || this.best_lap.final_time > this.current_lap.final_time)
					this.best_lap = this.current_lap;
			}
		});
	}

	tick(dt) {
		this.currentTimeMS += dt;

		this.events.dispatchEvent(
			new CustomEvent("raceTick", {
				detail: {
					dt,
					currentTime: this.currentTime,
					currentTimeMS: this.currentTimeMS,
				},
			})
		);
	}

	update_timers(dt) {
		if (this.isRacing() && !RaceManager.isPaused(this.current_data))
			this.tick(dt);

		this.realTimeMS += dt;
	}

	update(frame_data) {
		this.updateData(frame_data);

		const dt = this.last_tick_timestamp ? this.current_tick_timestamp - this.last_tick_timestamp : 0;
		this.update_timers(dt);

		this.updateRoute();
	}

	reset() {
		this.last_checkpoint = null;
		this.last_sector = null;
		this.last_tick_timestamp = null;
		this.current_lap = null;
		this.route.reset();

		this.events.dispatchEvent(
			new CustomEvent("routeChanged", {
				detail: {
					route: this.route,
				},
			})
		);
	}
}