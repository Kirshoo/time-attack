import { VisualContainer, TimeDisplay, SectorSplits, CheckpointCounter } from "../../components/index.js"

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

	setCheckpointCurrent(count) {
		this.checkpointCounter.setCurrent(count);
	}

	setCheckpointTotal(count) {
		this.checkpointCounter.setTotal(count);
	}

	setRaceTime(timeSeconds) {
		this.raceTimer.setValue(timeSeconds * 1000);
	}

	setSectorReference(sector) {
		this.sectorSplits.setCompareSector(sector);
	}

	setSector(sector) {
		this.sectorSplits.setSector(sector);
	}

	setSectorVisibility(timestamp) {
		this.sectorSplits.setTimestamp(timestamp);
	}
}