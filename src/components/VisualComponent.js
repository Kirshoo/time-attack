export class VisualComponent {
	constructor(styles = {}) {
		this.element = null;
		this.styles = styles;
	}

	createVisual() {
		throw new Error("Not implemented");
	}

	updateFormat() {
		throw new Error("Not implemented");
	}

	getVisual() {
		if (!this.element) {
			this.element = this.createVisual();
			this.setStyle(this.styles);
		}

		return this.element;
	}

	setStyle(styles) {
        Object.assign(this.styles, styles);

        if (this.element) {
            Object.assign(this.element.style, styles);
        }
    }

	setStyleProperty(property, value) {
		this.styles[property] = value;

		if (this.element) {
            this.element.style[property] = value;
        }
	}

	update() {
		if (!this.element) return;

		this.updateFormat();
	}
}