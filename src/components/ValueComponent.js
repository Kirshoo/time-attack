import { VisualComponent } from "./VisualComponent.js"

export class ValueComponent extends VisualComponent {
	constructor(initialValue, styles = {}) {
		super(styles);

		this.value = initialValue;
	}

	createVisual() {
		return document.createElement("div");
	}

	setValue(newValue) {
		this.value = newValue;
	}

	formatValue(value) {
		throw new Error("Not implemented");
	}

	updateFormat() {
		this.formatValue(this.value);
	}
}