import { ListenerSystem } from "../listenerSystem.js"
import { HUD } from "./hud.js"
import { RendererManager } from "./gate_renderer.js"
import { waitForElement } from "../../utils.js"

export class DisplaySystem extends ListenerSystem {
	constructor() {
		super();

		this.renderer = new RendererManager();
		this.display = new HUD();
	}

	initRendering(reference_canvas_id) {
		if (this.is_initializing || this.is_initialized) return;
		this.is_initializing = true;

		waitForElement(`#${reference_canvas_id}`, async canvas => {
			try {
				await this.renderer.init(canvas);
				canvas.parentElement.appendChild(this.display.getVisual());
				this.is_initialized = true;
				console.info("Display System Ready!");
			} catch (error) {
				console.error("Display System encountered an error during initialization:", error)
			} finally {
				this.is_initializing = false;
			}
		});
	}

	init(coordinator) {
		this.registerCallback(coordinator, 'routeChanged', e => {
			const route = e.detail.route;

			this.updateGatesRendered(route);
			this.display.setCheckpointTotal(route.totalCheckpoints);
		});
		this.registerCallback(coordinator, 'routeReset', e => {
			const route = e.detail.route;

			this.updateGatesRendered(route);
		});

		this.registerCallback(coordinator, 'checkpointCollected', e => {
			const route = e.detail.route;
			this.updateGatesRendered(route);
			this.display.setCheckpointCurrent(route.currentCheckpoint);

			const referenceSector = e.detail.bestLap
				? e.detail.bestLap.sectorTime(route.currentCheckpoint - 1)
				: e.detail.sector;
			this.display.setSectorReference(referenceSector);
			this.display.setSector(e.detail.sector);
			this.display.setSectorVisibility(Date.now());
		});

		this.registerCallback(coordinator, 'raceFinished', e => {
			const route = e.detail.route;
			this.updateGatesRendered(route);
		});

		this.registerCallback(coordinator, 'raceStarted', e => {
			this.display.setRaceTime(0);
			this.display.setCheckpointCurrent(0);

			const route = e.detail.route;
			this.updateGatesRendered(route);
		});

		this.registerCallback(coordinator, 'raceTick', e => {
			this.display.setRaceTime(e.detail.raceTime);
		});

		console.info("Display System initialized with coordinator!");
	}

	updateView(coordinator) {
		this.#updateRenderer(
			coordinator.camera.current.view,
			coordinator.camera.current.projection
		);

		this.renderer.render();
		this.display.update();
	}

	update(coordinator) {}

	updateGatesRendered(route) {
		if (!route) return;

		this.renderer.setDrawGates(!route.completed);

		const checkpoints = route.getNextCheckpoints();
		if (checkpoints.length === 0) return; // No new checkpoints

		this.renderer.updateCheckpoints(checkpoints);
	}

	#updateRenderer(view, projection) {
		this.renderer.updateMatrices(view, projection);
		this.renderer.update();
	}
}