import { ComponentWrapper } from "./ComponentWrapper.js"
import { ValueComponent } from "./ValueComponent.js"

export class ValueComponentWrapper extends ComponentWrapper {
	constructor(component, styles = {}) {
		if (!ValueComponentWrapper.isValidComponent(component)) {
			throw new TypeError("Expected a ValueComponent or ValueComponentWrapper");
		}

		super(component, styles);
	}

	static isValidComponent(component) {
		return component instanceof ValueComponent || component instanceof ValueComponentWrapper;
	}

	get value() {
		return this.component.value;
	}

	set value(value) {
		this.component.value = value;
	}

	setValue(value) {
		this.component.setValue(value);
	}

	formatValue(value) {
		this.component.formatValue(value);
	}

	updateFormat() {
		this.formatValue(this.value);
	}
}