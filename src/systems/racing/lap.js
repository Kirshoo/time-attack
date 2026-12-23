import { Sector } from "./sector.js"

export class Lap {
	constructor(sectors = [], final_time = 0) {
		this.sector_times = sectors;
		this.final_time = final_time;
	}

	sectorTime(index) {
		if (index < 0 || index >= this.sector_times.length)
			return null;

		return this.sector_times[index];
	}

	addSector(sector) {
		this.sector_times.push(sector);
	}

	setTime(milliseconds) {
		this.final_time = milliseconds;
	}
}

export class LapManager {
	constructor() {
		this.current = new Lap();
		this.previous = null;
		this.best = null;
	}
	
	setBest(lap) {
		this.best = lap;
	}

	addSector(sector) {
		this.current.addSector(sector);
		this.setTime(this.current.final_time + sector.time);
	}

	setTime(time) {
		this.current.setTime(time);
	}

	startLap() {
		this.current = new Lap();
	}

	finishLap() {
		this.previous = this.current;
		
		if (!this.best || this.best.final_time > this.current.final_time)
			this.setBest(this.current);
	}

	resetBest() {
		this.best = null;
	}
}