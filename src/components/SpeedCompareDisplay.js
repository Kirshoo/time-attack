import { SpeedDisplay } from "./SpeedDisplay.js"

// Shows difference in speed instead of speed itself
export class SpeedCompareDisplay extends SpeedDisplay {
	constructor(speed = 0, useMetric = true) {
		super(speed, useMetric);

		this.initial_speed = speed;
		this.sign = null; // should not be null after createVisual!
	}

	createVisual() {
		const div = super.createVisual();

		const sign = document.createElement("span");
		sign.textContent = '';

		this.sign = sign;

		div.prepend(sign)

		return div;
	}

	setCompareSpeed(speed) {
		this.speed = speed - this.initial_speed;
	}

	setSignFormat(speed) {
		if (!this.sign) return;

		const isNegative = speed < 0;
		const isEqual = speed === 0;

		if (isEqual) {
			this.sign.textContent = '';
			return;
		}

		this.sign.textContent = (isNegative ? '-' : '+');
	}

	setSpeed(speed) {
		this.initial_speed = speed;
	}

	updateFormat() {
		this.setSignFormat(this.speed);

		const isNegative = this.speed < 0;
		this.speed *= isNegative ? -1 : 1;

		super.updateFormat();

		this.speed *= isNegative ? -1 : 1;
	}
}