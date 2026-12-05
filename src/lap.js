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