import { ValueComponent } from "./ValueComponent.js"

export class TimeDisplay extends ValueComponent {
	constructor(milliseconds = 0) {
		super(milliseconds);

		this.parts = {};
	}

	createVisual() {
		const div = document.createElement("div");

		const minutes = document.createElement("span");
		minutes.textContent = "00";

		const seconds = document.createElement("span");
		seconds.textContent = "00";

		const millis = document.createElement("span");
		millis.textContent = "000";

		div.append(
			minutes,
			":",
			seconds,
			".",
			millis
		);

		this.parts = { minutes, seconds, millis };

		return div;
	}

	formatValue(time) {
		const minutes = Math.floor(time / 60000);
		const seconds = Math.floor(time / 1000) % 60;
		const milliseconds = time % 1000;

		this.parts.minutes.textContent = String(minutes).padStart(2, "0");
		this.parts.seconds.textContent = String(seconds).padStart(2, "0");
		this.parts.millis.textContent = String(milliseconds.toFixed(0)).padStart(3, "0");
	}
}