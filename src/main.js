import { FrameManager } from "./data_adapter.js"
import { downloadRoute, openRouteImport, downloadLap, openLapImport } from "./import_popup.js"
import { RouteBuilder } from "./route_builder.js"
import { Checkpoint } from "./checkpoint.js"
import { Vector } from "./math.js"
import { SequentialRoute, hashCheckpoints } from "./route.js"
import { Lap } from "./systems/racing/lap.js"
import { Coordinator } from "./coordinator.js"
import { IntervalSource } from "./interval.js"
import { RaceSystem } from "./systems/racing/racing.js"
import { DisplaySystem } from "./systems/display/display.js"
import * as config from "./config.js"
import { InputRegistry, Keybind } from "./input_manager.js"

function subscribe() {
	window.postMessage({ nfsu2: 'car-on' }, location.origin);
    window.postMessage({ nfsu2: 'view-on' }, location.origin);
}

function unsubscribe() {
	window.postMessage({ nfsu2: 'car-off' }, location.origin);
    window.postMessage({ nfsu2: 'view-off' }, location.origin);
}

function registerKeybind(registry, name, defaultKey, handler) {
    const keybind = new Keybind(defaultKey, registry);
    keybind.assign(handler);

    config.getKeybind(name).then(savedKey => {
        if (!savedKey) return;

        keybind.changeCode(savedKey);
    });

    config.onChangeHandler(name, newCode => {
        keybind.changeCode(newCode);
    })

    return keybind;
}

const intervals = new IntervalSource(() => performance.now(), 1000);
const coordinator = new Coordinator(intervals);
const racer = new RaceSystem();
const display = new DisplaySystem();

const detachRacer = coordinator.attach(racer);
const detachDisplay = coordinator.attach(display);

let builder = new RouteBuilder();

const inputs = new InputRegistry();

// ### KEYBINDS

const checkpointAddKey = registerKeybind(inputs, "checkpoint-add", "Numpad5", (e) => {
    if (!builder) return;

    console.info("Added checkpoint at", coordinator.frames.current.position);
    builder.pushCheckpoint(coordinator.frames.current.position, coordinator.frames.current.forward, 30);
});

const routeSaveKey = registerKeybind(inputs, "route-save", "Numpad8", (e) => {
    if (!builder) return;

    if (!setActiveRoute(new SequentialRoute(builder.export())))
        return;
    console.info("Created route with", builder.checkpoints.length, "checkpoints!");
    builder = new RouteBuilder();
});

const routeResetKey = registerKeybind(inputs, "route-reset", "Numpad9", (e) => {
    console.info("Route completion reset! Back at the start!");
    racer.reset();
});

const routeExportKey = registerKeybind(inputs, "route-export", "Numpad7", (e) => {
    window.postMessage({ timeAttack: "export" }, location.origin);
});

const routeImportKey = registerKeybind(inputs, "route-import", "Numpad2", (e) => {
    openRouteImport();
});

const lapExportKey = registerKeybind(inputs, "bestlap-export", "Numpad4", (e) => {
    if (!racer.route || !racer.laps.best) return;

    downloadLap(racer.laps.best, racer.route.checkpoints);
});

const lapImportKey = registerKeybind(inputs, "bestlap-import", "Numpad1", (e) => {
    openLapImport();
});

function setActiveRoute(newRoute) {
    if (!RaceSystem.isValidRoute(newRoute)) {
        console.warn("Setting invalid route manager!");
        return false;
    }

    racer.setRoute(newRoute);
    return true;
}

const subscribeInterval = setInterval(subscribe, 2000);

window.addEventListener("message", (e) => {
	if (e.source !== window || !e.data) return;
    const m = e.data;

    if (m.nfsu2 === 'feed-ready') {
        console.info("Feed updated:", m);
        display.initRendering(m.canvas);
        clearInterval(subscribeInterval);
    }

    if (m.nfsu2 === "car") {
        coordinator.updateSimulation(m);
    }

    if (m.nfsu2 === "view") {
        coordinator.updateView(m);
    }

    if (m.timeAttack === "export") {
        if (racer.route === null) return;
        console.info(racer.route.checkpoints);
        downloadRoute(racer.route.checkpoints);
    }

    if (m.timeAttack === "import" && m.checkpoints) {
        const adapted = m.checkpoints.map(c => new Checkpoint(new Vector(...c.center), new Vector(...c.forward), c.width));

        if (!setActiveRoute(new SequentialRoute(adapted)))
            return;

        console.info("Loaded route with", m.checkpoints.length, "checkpoints!");
    }

    if (m.timeAttack === "import" && m.lap) {
        if (racer.route === null) return;

        hashCheckpoints(racer.route.checkpoints).then(currentRouteHash => {
            const routeHash = m.lap.routeHash;

            // Verify the lap is for this route checkpoints
            if (routeHash !== currentRouteHash) {
                console.info(currentRouteHash, routeHash);
                return;
            }

            racer.laps.setBest(new Lap(m.lap.sectors, m.lap.time));
            console.info("Loaded lap for route with hash:", routeHash);
        });
    }
});

window.addEventListener("keydown", (e) => inputs.trigger(e.code, e));

window.addEventListener("beforeunload", (e) => unsubscribe());