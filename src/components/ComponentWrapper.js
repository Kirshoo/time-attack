import { VisualComponent } from "./VisualComponent.js"

export class ComponentWrapper extends VisualComponent {
	constructor(component, styles = {}) {
		super(styles);

		this.component = component;
	}

	createVisual() {
		return this.component.getVisual();
	}

	setStyle(styles) {
		this.component.setStyle(styles);
	}

	setStyleProperty(property, value) {
		this.component.setStyleProperty(property, value);
	}

	updateFormat() {
		this.component.update();
	}
}