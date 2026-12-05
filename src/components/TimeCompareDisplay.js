import { TimeDisplay } from "./TimeDisplay.js"

export class TimeCompareDisplay extends TimeDisplay {
	constructor(milliseconds = 0, millisFontSize = "20px") {
		super(milliseconds, millisFontSize);

		this.initial_time = milliseconds;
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

	setTimeMS(milliseconds) {
		this.initial_time = milliseconds;
	}

	setCompareTimeMS(milliseconds) {
		this.time = milliseconds - this.initial_time;
	}

	setSignFormat(time) {
		if (!this.sign) return;

		const isNegative = time < 0;
		const isEqual = time === 0;

		if (isEqual) {
			this.sign.textContent = '';
			return;
		}

		this.sign.textContent = (isNegative ? '-' : '+');
	}

	updateFormat() {
		this.setSignFormat(this.time);

		const isNegative = this.time < 0;
		this.time *= isNegative ? -1 : 1;

		super.updateFormat();

		this.time *= isNegative ? -1 : 1;
	}
}