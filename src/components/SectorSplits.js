import { TemporaryDisplay } from "./TemporaryDisplay.js"
import { VisualContainer } from "./VisualContainer.js"
import { TimeDisplay } from "./TimeDisplay.js"
import { SpeedDisplay } from "./SpeedDisplay.js"

export class SectorSplits extends TemporaryDisplay {
	constructor(time = 0, speed = 0, timestamp = 0, showSeconds = 5, useMetric = true) {
		const timer = new TimeDisplay(time);
		const speedDisplay = new SpeedDisplay(speed, useMetric);

		const inner = new VisualContainer([speedDisplay, timer], {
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

		this.timer = timer;
		this.timer.setStyle({
			padding: "0px 5px",
		});

		this.speedDisplay = speedDisplay;
		this.speedDisplay.setStyle({
			padding: "0px 5px",
		});
	}

	setSector(sector) {
		this.setTimeMS(sector.timestamp);
		this.setSpeed(sector.speed);
	}

	setTimeMS(time) {
		this.timer.setTimeMS(time);
	}

	setSpeed(speed) {
		this.speedDisplay.setSpeed(speed);
	}

	setTimestamp(timestamp) {
		super.setTimestamp(timestamp);
	}

	updateFormat() {
		super.updateFormat();
	}
}