import { VisualComponent } from "./VisualComponent.js"

export class TimeDisplay extends VisualComponent {
	constructor(milliseconds = 0, millisFontSize = "20px") {
		super();

		this.time = milliseconds;
		this.millisFontSize = millisFontSize;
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

	setTimeMS(milliseconds) {
		this.time = milliseconds;
	}

	updateFormat() {
		const minutes = Math.floor(this.time / 60000);
		const seconds = Math.floor(this.time / 1000) % 60;
		const milliseconds = this.time % 1000;

		this.parts.minutes.textContent = String(minutes).padStart(2, "0");
		this.parts.seconds.textContent = String(seconds).padStart(2, "0");
		this.parts.millis.textContent = String(milliseconds.toFixed(0)).padStart(3, "0");
	}
}