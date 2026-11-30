import { ComponentWrapper } from "./ComponentWrapper.js"

export class TemporaryDisplay extends ComponentWrapper {
	constructor(component, duration = 5000, timestamp = 0) {
		super(component);
	
		this.duration = duration;
		this.timestamp = timestamp;

		this.visible = TemporaryDisplay.isShown(this.timestamp, this.duration);
		this.applyVisibility();
	}

	setTimestamp(timestamp) {
		this.timestamp = timestamp;
		
		this.visible = TemporaryDisplay.isShown(this.timestamp, this.duration);
		this.applyVisibility();
	}

	setDuration(duration) {
		this.duration = duration;

		this.visible = TemporaryDisplay.isShown(this.timestamp, this.duration);
		this.applyVisibility();
	}

	applyVisibility() {
		super.setStyleProperty("visibility", this.visible ? "" : "hidden");
	}

	static isShown(last_timestamp, duration) {
		return Date.now() <= last_timestamp + duration;
	}

	updateFormat() {
		const shouldShow = TemporaryDisplay.isShown(
			this.timestamp,
			this.duration
		);

		if (this.visible !== shouldShow) {
			this.visible = shouldShow;
			this.applyVisibility();
		}

		if (shouldShow) {
			super.updateFormat();
		}
	}
}