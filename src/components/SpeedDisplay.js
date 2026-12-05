import { VisualComponent } from "./VisualComponent.js"

export class SpeedDisplay extends VisualComponent {
	constructor(speed = 0, useMetric = true) {
		super();

		this.speed = speed;
		this.useMetric = useMetric;

		this.parts = {};
	}

	createVisual() {
		const div = document.createElement("div");
		
		const velocity = document.createElement("span");
		velocity.textContent = "0";

		div.appendChild(velocity);

		this.parts = { velocity };
		
		return div;
	}

	setSpeed(newSpeed) {
		this.speed = newSpeed;
	}

	updateFormat() {
		let carSpeed = this.speed * 3.6;
		if (!this.useMetric)
			carSpeed *= 0.6213712;

		this.parts.velocity.textContent = String(carSpeed.toFixed(0));
	}
}