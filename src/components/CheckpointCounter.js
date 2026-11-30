import { VisualComponent } from "./VisualComponent.js"

export class CheckpointCounter extends VisualComponent {
	constructor(current = 0, total = 0) {
		super();

		this.current = current;
		this.total = total;

		this.parts = {};
	}

	createVisual() {
		const div = document.createElement("div");
		
		const current = document.createElement("span");
		current.textContent = "0";

		const total = document.createElement("span");
		total.textContent = "0";

		div.append(
			current, '/', total
		);

		this.parts = { current, total };
		
		return div;
	}

	setCurrent(amount) {
		this.current = amount;
	}

	setTotal(amount) {
		this.total = amount;
	}

	updateFormat() {
		this.parts.current.textContent = String(this.current.toFixed(0));
		this.parts.total.textContent = String(this.total.toFixed(0));
	}
}