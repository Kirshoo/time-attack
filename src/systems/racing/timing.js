export class TimingManager {
	constructor() {
		this.time = 0;
		this.deltaTime = 0;
		this.realTime = 0;
		this.realDeltaTime = 0;

		this.timestamp = 0;
	}

	update(time, realTime) {
		this.time += time.elapsedSeconds;
		this.deltaTime = time.elapsedSeconds;

		this.realTime += realTime.elapsedSeconds;
		this.realDeltaTime = realTime.elapsedSeconds;

		this.timestamp = realTime.timestamp;
	}

	resetTimers() {
		this.time = 0;
		this.realTime = 0;
	}

	reset() {
		this.resetTimers();

		this.deltaTime = 0;
		this.realDeltaTime = 0;
	}
}