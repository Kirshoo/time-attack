import { Checkpoint } from "./checkpoint.js"

export class RouteManager {
	getNextCheckpoints() {
		throw new Error("Not implemented");
	}

	update(previousPosition, currentPosition) {
		throw new Error("Not implemented");
	}

	get currentCheckpoint() {
		throw new Error("Not implemented");
	}

	get totalCheckpoints() {
		throw new Error("Not implemented");
	}

	get completed() {
		throw new Error("Not implemented");
	}

	get started() {
		throw new Error("Not implemented");
	}

	reset() {
		throw new Error("Not implemented");
	}
}

export class SequentialRoute extends RouteManager {
	constructor(checkpoints) {
		super();
		this.checkpoints = checkpoints;
		this.currentIndex = 0;
	}

	getNextCheckpoints() {
		return this.completed ? [] : [this.checkpoints[this.currentIndex]];
	}

	update(from, to) {
		const collected = [];
		while(!this.completed) {
			const next = this.getNextCheckpoints();
			if (next.length === 0)
				break;

			const checkpoint = next[0];

			if (!checkpoint.isCrossing(from, to))
				break;

			this.currentIndex++;
			collected.push(checkpoint);
		}

		return collected;
	}

	get currentCheckpoint() {
		return this.currentIndex;
	}

	get totalCheckpoints() {
		return this.checkpoints.length;
	}

	get completed() {
		return this.currentCheckpoint >= this.totalCheckpoints;
	}

	get started() {
		return this.currentIndex > 0;
	}

	reset() {
		this.currentIndex = 0;
	}
}

export class FreeOrderRoute extends RouteManager {
	constructor(checkpoints) {
		super();
		this.checkpoints = checkpoints;
		this.collected = new Set();
	}

	getNextCheckpoints() {
		return this.checkpoints.filter((_, index) => !this.collected.has(index));
	}

	update(from, to) {
		const collected = [];

		this.checkpoints.forEach((checkpoint, index) => {
			if (this.collected.has(index))
				return;

			if (checkpoint.isCrossing(from, to)) {
				this.collected.add(index);
				collected.push(checkpoint);
			}
		});

		return collected;
	}

	get currentCheckpoint() {
		return this.collected.size;
	}

	get totalCheckpoints() {
		return this.checkpoints.length;
	}

	get completed() {
		return this.currentCheckpoint >= this.totalCheckpoints;
	}

	get started() {
		return this.collected.size > 0;
	}

	reset() {
		this.collected.clear();
	}
}

// Hashing is from https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/digest#browser_compatibility
export async function hashCheckpoints(checkpoints) {
	const data = new TextEncoder().encode(JSON.stringify(checkpoints));

	const hashbuffer = await crypto.subtle.digest("SHA-256", data);
	if (Uint8Array.prototype.toHex) {
		return new Uint8Array(hashbuffer).toHex();
	}

	const hashArray = Array.from(new Uint8Array(hashBuffer));
	const hashHex = hashArray
		.map((b) => b.toString(16).padStart(2, "0"))
		.join("");

	return hashHex;
}