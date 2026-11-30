import { VisualComponent } from "./VisualComponent.js"

export class VisualContainer extends VisualComponent {
	constructor(components = [], styles = {}) {
		super(styles);

		this.components = components;
	}

	createVisual() {
		const div = document.createElement("div");

		for (const component of this.components) {
			div.appendChild(component.getVisual());
		}

		return div;
	}

	add(component) {
		this.components.push(component);

		if (!this.element) return;

		this.element.appendChild(component.getVisual());
	}

	updateFormat() {
		for (const component of this.components) {
			component.update();
		}
	}
}