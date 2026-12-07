import * as config from "../config.js"

// const keyboard = navigator.keyboard;
function setKeybindText(textElement, key) {
	textElement.textContent = key;
}

async function createKeybindSelector(name, displayName, defaultValue) {
	const div = document.createElement("div");
	div.id = name;

	const displaySpan = document.createElement("span");
	displaySpan.classList.add("display-name");
	displaySpan.textContent = displayName;

	const keybindButton = document.createElement("button");
	keybindButton.classList.add("keybind-selector");

	const savedKey = await config.getKeybind(name);
	setKeybindText(keybindButton, savedKey ?? defaultValue);

	keybindButton.onclick = async function () {
		if (keybindButton.disabled) return;

		keybindButton.disabled = true;
		keybindButton.textContent = "Press any button...";
		
		try {
			const nextKey = await config.getNextKey();

			if (!nextKey) {
				setKeybindText(keybindButton, savedKey ?? defaultValue);
				return;
			}

			await config.saveKeybind(name, nextKey);
			setKeybindText(keybindButton, nextKey);
		} catch (error) {
			console.error(`Failed to assign keybind to '${name}':`, error);
			setKeybindText(keybindButton, savedKey ?? defaultValue);
		} finally {
			keybindButton.disabled = false;
		}
	}

	div.append(displaySpan, keybindButton);
	return div;
}

const keybinds = [
	{ name: "checkpoint-add", displayName: "Add Checkpoint", defaultValue: "Numpad5" },
	{ name: "route-save", displayName: "Save Route", defaultValue: "Numpad8" },
	{ name: "route-reset", displayName: "Reset Route", defaultValue: "Numpad9" },
	{ name: "route-export", displayName: "Export Route", defaultValue: "Numpad7" },
	{ name: "route-import", displayName: "Import Route", defaultValue: "Numpad2" },
]

async function resetAllBinds() {
	for (const keybind of keybinds) {
		await config.saveKeybind(keybind.name, keybind.defaultValue);
	}
}

document.getElementById("reset-keybinds").onclick = () => resetAllBinds();
const container = document.getElementById("keybinds");
for (const keybind of keybinds) {
	createKeybindSelector(keybind.name, keybind.displayName, keybind.defaultValue).then(elem => container.appendChild(elem));
}