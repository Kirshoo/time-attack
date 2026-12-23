import { ValueComponent } from "./ValueComponent.js"

export class TimeDisplay extends ValueComponent {
	constructor(seconds = 0) {
		super(seconds);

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
		const minutes = Math.floor(time / 60);
		const seconds = Math.floor(time) % 60;
		const milliseconds = Math.floor(time * 1000) % 1000;

		this.parts.minutes.textContent = String(minutes).padStart(2, "0");
		this.parts.seconds.textContent = String(seconds).padStart(2, "0");
		this.parts.millis.textContent = String(milliseconds.toFixed(0)).padStart(3, "0");
	}
}