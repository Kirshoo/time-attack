function isRejectKey(keycode) {
	return keycode === "Escape";
}

function listenForKey(event) {
	if (isRejectKey(event.code))
		return null;

	return event.code;
}

const KEYBIND_STORAGE_KEY = "keybinds";

export function getNextKey() {
	const keyPromise = new Promise((resolve, reject) => {
		window.addEventListener("keydown", (e) => {
			const key = listenForKey(e);

			if (key === null) {
				reject("operation canceled");
				return;
			}

			resolve(key);
		}, { once: true });
	});

	return keyPromise
}

export async function saveKeybind(name, keycode) {
	const { [KEYBIND_STORAGE_KEY]: keybinds = {} } = await browser.storage.local.get(KEYBIND_STORAGE_KEY);

	keybinds[name] = keycode;

	await browser.storage.local.set({
		[KEYBIND_STORAGE_KEY]: keybinds,
	});
}

export function onChangeHandler(name, handler) {
	browser.storage.onChanged.addListener((changed, area) => {
		if (area !== "local") return;

		const update = changed[KEYBIND_STORAGE_KEY];
		if (!update) return;
		console.info("[TimeAttack] Storage changed:", changed);

		if (!handler) return;

		handler(update.newValue?.[name] ?? null);
	});
}

export async function getKeybind(name) {
	const { [KEYBIND_STORAGE_KEY]: keybinds = {} } = await browser.storage.local.get(KEYBIND_STORAGE_KEY);

	return keybinds[name] ?? null;
}