export class Sector {
	constructor(timestamp = 0, time = 0, speed = 0) {
		this.timestamp = timestamp;
		this.time = time;
		this.speed = speed;

		Object.freeze(this);
	}
}

export class SectorManager {
	constructor() {
		this.current = null;
		this.last = null;
	}

	record(timestamp, speed) {
		this.last = this.current;

		this.current = new Sector(
			timestamp,
			timestamp - (this.last ? this.last.timestamp : 0),
			speed
		);
		return this.current;
	}

	reset() {
		this.current = null;
		this.last = null;
	}
}