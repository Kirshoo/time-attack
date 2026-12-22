export class System {
	init(coordinator) {
		throw new Error("System.init() is not implemented.");
	}

	update(coordinator) {
		throw new Error("System.update() is not implemented.");
	}

	updateView(coordinator) {
		// Optional
	}

	destroy() {
		// Optional
	}
}