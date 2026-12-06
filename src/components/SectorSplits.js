import { TemporaryDisplay } from "./TemporaryDisplay.js"
import { VisualContainer } from "./VisualContainer.js"
import { TimeDisplay } from "./TimeDisplay.js"
import { SpeedDisplay } from "./SpeedDisplay.js"
import { DeltaWrapper } from "./DeltaWrapper.js"

export class SectorSplits extends TemporaryDisplay {
	constructor(time = 0, speed = 0, timestamp = 0, showSeconds = 5, useMetric = true) {
		const timerDisplay = new TimeDisplay(time);
		const timerCompare = new DeltaWrapper(new TimeDisplay(time), time);
		const speedDisplay = new SpeedDisplay(speed, useMetric);
		const speedCompare = new DeltaWrapper(new SpeedDisplay(speed, useMetric), speed);

		const timerSplit = new VisualContainer([timerDisplay, timerCompare], {
			display: "flex",
			flexDirection: "column",
			width: "fit-content",
			alignItems: "center",
		});

		const speedSplit = new VisualContainer([speedDisplay, speedCompare], {
			display: "flex",
			flexDirection: "row",
			width: "100%",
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
			flex: 1,
		};

		this.timer = timerDisplay;
		this.timer.setStyle(elementStyle);

		this.timerCompare = timerCompare;
		this.timerCompare.setStyle(elementStyle);
		SectorSplits.#subscribeStyleEvent(this.timerCompare, {
			positive: { backgroundColor: "rgba(255, 0, 0, 0.4)" },
			neutral: { backgroundColor: "rgba(0, 0, 0, 0.0)" },
			negative: { backgroundColor: "rgba(0, 0, 255, 0.4)" },
		});

		this.speedDisplay = speedDisplay;
		this.speedDisplay.setStyle(elementStyle);

		this.speedCompare = speedCompare;
		this.speedCompare.setStyle(elementStyle);
		SectorSplits.#subscribeStyleEvent(this.speedCompare, {
			positive: { backgroundColor: "rgba(0, 255, 0, 0.4)" },
			neutral: { backgroundColor: "rgba(0, 0, 0, 0.0)" },
			negative: { backgroundColor: "rgba(255, 166, 0, 0.4)" },
		});
	}

	static #subscribeStyleEvent(component, styles) {
		component.events.addEventListener('deltaChanged', (event) => {
			const { delta } = event.detail;

			if (delta > 0) {
				component.setStyle(styles.positive);
			} else if (delta < 0) {
				component.setStyle(styles.negative);
			} else {
				component.setStyle(styles.neutral);
			}
		});
	}

	setSector(sector) {
		this.setTimeMS(sector.timestamp);
		this.setSpeed(sector.speed);
	}

	setCompareSector(sector) {
		this.timerCompare.setReference(sector.timestamp);
		this.speedCompare.setReference(sector.speed);
	}

	setTimeMS(time) {
		this.timer.setValue(time);
		this.timerCompare.setValue(time);
	}

	setSpeed(speed) {
		this.speedDisplay.setValue(speed);
		this.speedCompare.setValue(speed);
	}

	setTimestamp(timestamp) {
		super.setTimestamp(timestamp);
	}

	updateFormat() {
		super.updateFormat();
	}
}