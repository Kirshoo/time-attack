import { ValueComponentWrapper } from "./ValueComponentWrapper.js"

export class DeltaWrapper extends ValueComponentWrapper {
	constructor(component, referenceValue, styles = {}) {
		super(component, styles);

		this.referenceValue = referenceValue;
		this.parts = {};

		this.events = new EventTarget();
	}

	createVisual() {
		const element = super.createVisual();
	
		const sign = document.createElement("span");
		element.prepend(sign);

		this.parts = { sign };

		return element;
	}

	setReference(newValue) {
		this.referenceValue = newValue;
	}

	static calculateDelta(value, referenceValue) {
		return value - referenceValue;
	}

	formatValue(value) {
		const delta = DeltaWrapper.calculateDelta(value, this.referenceValue);

		const isNegative = delta < 0;
		const isEqual = delta === 0;

		if (isNegative) {
			this.parts.sign.textContent = '-';
		} else if (isEqual) {
			this.parts.sign.textContent = '';
		} else {
			this.parts.sign.textContent = '+';
		}

		this.events.dispatchEvent(new CustomEvent("deltaChanged", {
			detail: { delta },
		}));

		super.formatValue(Math.abs(delta));
	}
}