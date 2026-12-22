import { System } from "./system.js"

export class ListenerSystem extends System {
	constructor() {
		super();

		this.listenerRemovers = [];
	}

	registerCallback(coordinator, type, callback) {
		this.listenerRemovers.push(
			coordinator.on(type, callback)
		);
	}

	destroy() {
		for (const remove of this.listenerRemovers)
			remove();
	}
}