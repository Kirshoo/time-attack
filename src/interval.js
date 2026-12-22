export class Interval {
	constructor(dt, seconds, timestamp) {
		this.elapsedSeconds = dt;
		this.timestamp = seconds;
		this.sourceTimestamp = timestamp;

		Object.freeze(this);
	}

	static zero(interval) {
		return new Interval(0, interval.timestamp, interval.sourceTimestamp);
	}
}

export class IntervalSource {
	constructor(nowFunc, unitsPerSecond = 1) {
		this.now = nowFunc;
		this.lastTimestamp = this.now();
		this.unitsPerSecond = unitsPerSecond;
	}

	update() {
		const current = this.now();
		const elapsedSeconds = current - this.lastTimestamp;

		this.lastTimestamp = current;

		return new Interval(
			elapsedSeconds / this.unitsPerSecond, 
			current / this.unitsPerSecond, 
			current
		);
	}

	// Assumes passed-in reference has 1 unit per second
	elapsedSince(reference) {
		return this.lastTimestamp / this.unitsPerSecond - reference;
	}
}