export class InputRegistry {
	constructor() {
		this.handlers = new Map();
	}

	// Registers a handler for a key
	//
	// Returns the function to cancel/remove handler
	register(key, handlerFunc) {
		if (!this.handlers.has(key)) {
			this.handlers.set(key, new Set());
		}

		const handlers = this.handlers.get(key);
		handlers.add(handlerFunc);

		return () => this.remove(key, handlerFunc);
	}

	remove(key, handlerFunc) {
		const handlers = this.handlers.get(key);
		if (!handlers) return;

		handlers.delete(handlerFunc);

		if (handlers.size === 0)
			this.handlers.delete(key);
	}

	trigger(key, event) {
		const handlers = this.handlers.get(key);
		if (!handlers) return;

		// Take a snapshot of handlers set, in case it is changed during the execution of a loop
		for (const handler of [...handlers]) {
			handler(event);
		}
	}

	// Removes all handlers for a key
	// If called without passing a key, all of the keys will be removed
	removeAll(key) {
		if (key !== undefined) {
			this.handlers.delete(key);
		} else {
			this.handlers.clear();
		}
	}
}

export class Keybind {
	constructor(code, registry) {
		this.keycode = code;
		this.registry = registry;

		this.handler = null;
		this.deleteHandler = null;
	}

	get keyCode() {
		return this.keycode;
	}

	#deregister() {
		if (this.deleteHandler) {
			this.deleteHandler();
			this.deleteHandler = null;
		}
	}

	changeCode(newCode) {
		this.keycode = newCode;

		if (this.handler)
			this.assign(this.handler);
	}

	assign(handler) {
		this.#deregister();
		
		this.handler = handler;
		this.deleteHandler = this.registry.register(this.keycode, this.handler);
	}

	dispose() {
		this.#deregister();
		this.handler = null;
	}
}