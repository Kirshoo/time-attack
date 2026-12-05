import { TemporaryDisplay } from "./TemporaryDisplay.js"
import { VisualContainer } from "./VisualContainer.js"
import { TimeDisplay } from "./TimeDisplay.js"
import { SpeedDisplay } from "./SpeedDisplay.js"
import { TimeCompareDisplay } from "./TimeCompareDisplay.js"
import { SpeedCompareDisplay } from "./SpeedCompareDisplay.js"

export class SectorSplits extends TemporaryDisplay {
	constructor(time = 0, speed = 0, timestamp = 0, showSeconds = 5, useMetric = true) {
		const timerDisplay = new TimeDisplay(time);
		const timerCompare = new TimeCompareDisplay(time);
		const speedDisplay = new SpeedDisplay(speed, useMetric);
		const speedCompare = new SpeedCompareDisplay(speed, useMetric);

		const timerSplit = new VisualContainer([timerDisplay, timerCompare], {
			display: "flex",
			flexDirection: "column",
			width: "fit-content",
			alignItems: "center",
		});

		const speedSplit = new VisualContainer([speedDisplay, speedCompare], {
			display: "flex",
			flexDirection: "row",
			width: "fit-content",
			alignItems: "center",
		});

		const inner = new VisualContainer([speedSplit, timerSplit], {
			display: "flex",
			flexDirection: "column",
			width: "fit-content",
			alignItems: "center",
			backgroundColor: "rgba(0, 0, 0, 0.4)",
		});

		const container = new VisualContainer([inner]);

		super(container, showSeconds * 1000, timestamp);

		this.showSeconds = showSeconds;
		this.useMetric = useMetric;

		const elementStyle = {
			padding: "0px 5px",
		};

		this.timer = timerDisplay;
		this.timer.setStyle(elementStyle);

		this.timerCompare = timerCompare;
		this.timerCompare.setStyle(elementStyle);

		this.speedDisplay = speedDisplay;
		this.speedDisplay.setStyle(elementStyle);

		this.speedCompare = speedCompare;
		this.speedCompare.setStyle(elementStyle);
	}

	setSector(sector) {
		this.setTimeMS(sector.timestamp);
		this.setSpeed(sector.speed);
	}

	setCompareSector(sector) {
		this.timerCompare.setTimeMS(sector.timestamp);
		this.speedCompare.setSpeed(sector.speed);
	}

	setTimeMS(time) {
		this.timer.setTimeMS(time);
		this.timerCompare.setCompareTimeMS(time);
	}

	setSpeed(speed) {
		this.speedDisplay.setSpeed(speed);
		this.speedCompare.setCompareSpeed(speed);
	}

	setTimestamp(timestamp) {
		super.setTimestamp(timestamp);
	}

	updateFormat() {
		super.updateFormat();
	}
}