import { Vector } from "./math.js"

export function getPosition(data) {
	return new Vector(...data.pos);
}

export function getForward(data) {
	return new Vector(Math.cos(data.yaw), Math.sin(data.yaw), 0);
}

export class FrameManager {
	constructor() {
		this.previous = null;
		this.current = null;
	}

	static normalizeData(data) {
		return {
			position: new Vector(...data.pos),
			forward: new Vector(Math.cos(data.yaw), Math.sin(data.yaw), 0),
			up: new Vector(0, 0, 1),
			right: new Vector(-Math.sin(data.yaw), Math.cos(data.yaw), 0),

			state: data.state,
			speed: data.speed,
			time: data.time,
			frame: data.frame,

			paused: !data.state.world || !data.state.driving,
		};
	}

	update(data) {
		this.previous = this.current;

		this.current = FrameManager.normalizeData(data);
	}

	get hasData() {
		return this.current !== null;
	}

	get hasPreviousData() {
		return this.previous !== null;
	}

	get justPaused() {
		return this.hasData && this.hasPreviousData 
			&& this.current.paused && !this.previous.paused;
	}

	get justResumed() {
		return this.hasData && this.hasPreviousData 
			&& !this.current.paused && this.previous.paused;
	}

	get isPaused() {
		return !this.hasData || this.current.paused;
	}

	// Threshold is defined in m/s
	isSlowerThan(threshold) {
		return this.hasData && this.current.speed < threshold;
	}

	get isStopped() {
		return this.isSlowerThan(0.1);
	}
}

export class CameraManager {
	constructor() {
		this.previous = null;
		this.current = null;
	}

	static normalizeData(data) {
		return {
			view: data.view,
			projection: data.proj,
			car: data.carWorld,
		};
	}

	update(data) {
		this.previous = this.current;

		this.current = CameraManager.normalizeData(data);
	}
}