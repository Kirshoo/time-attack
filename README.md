# Time Attack

An nfsu2.xyz extention that introduces an ability to create custom time attack tracks with start position, checkpoints
and finish.

## Usage

### Controls

|Name|Default Keybind|Description|
|:---:|:---:|:---|
|Save Route|Numpad8|Saves all the recorded checkpoints into a route, which can be played through.|
|Add Checkpoint|Numpad5|Records checkpoint on the car's current position and its orientation.|
|Export Route|Numpad7|Outputs checkpoint list of the current route into the console as well as downloads the current route as `my-route.route`.|
|Import Route|Numpad2|Opens a file explorer window, waiting for `.route` file to be selected. If multiple files were selected, only the first will be processed.|
|Reset Route|Numpad9|Resets the progress of the route, setting first checkpoint as active.|

You can change the default keybinds in extension menu. Navigate to your extension list and select `Time Attack`.
After selecting it, a popup with controls will appear. Press on the keybind in order to reconfigure it.

![Selecting Time Attack extension on firefox](assets/extension_select.jpg)

![Time Attack Controls Popup](assets/controls_popup.jpg)

### Quick Guide of features

When the game is loaded, Race Timer and Checkpoint Counter will be shown at the bottom of the screen.

![Timer and Checkpoint counter loaded](assets/extension_loaded.jpg)

At the beginning there is no route loaded. You can either create your own by going around and 
pressing `Add Checkpoint` keybind (see **Controls** section) to add checkpoint to the current route.
After adding all checkpoints, press `Save Route` keybind to comfirm the route.

Alternatively, you can load previously saved `.route` wtih `Import Route` keybind.

When route was loaded, green checkpoint gates will be rendered on the overlay.

![Checkpoint gate example](assets/checkpoint_gate.jpg)

![Rendering over the HUD](assets/overlaying_the_menu.jpg)

In order to export the current route, use `Export Route` keybind. It will automatically start the download of the route
as `my-route.route` (automatically incrementing the name, if already exists). This file can be renamed and later on
shared with others.

Collecting first checkpoint will initialize a race, the timer will be started. Every collected checkpoint will
make a snapshot of things like:
- Time when checkpoint was collected
- Velocity at which car was moving

In order to reset the race and reactivate first checkpoint, use `Reset Route` keybind.

### Sharing and importing routes

You can export your route using `Export Route` keybind (see **Controls** section) and import using `Import Route` keybind. 

An alternative way to load someone else's route is to copy the object and paste it along with this command:
```
window.postMessage({timeAttack:"import", checkpoints:/* paste the object here */}, location.origin);
```

Importing will set the new route as your current and discard the previous route.

## Building

Run the following commands:
```bash
# Install dependencies
npm install

# Bundle all of the src javascript into single .js file
# and copy over the manifest.json
npm run build
```

If build was successful, temporary load extension into your browser of choice (you might have to look up how
to do so for your browser.)

### Tests

Run the following commands:
```bash
# Install dependencies
npm install

# Bundle all of the src javascript into single .js file
# Should also create build/ directory
# if not, run this command:
# mkdir build
npx esbuild src/test.js --bundle --outfile=build/test.js

# Run the test with node
node build/test.js
```

## Technical Details

### Checkpoints

#### Defining Checkpoints
Using `car-feed` from it is possible to extract car's position and orientation. The combination of both of these allows
to define checkpoints as a line in a world:
```
Car position -> Checkpoint Center
Car forward -> Checkpoint forward
```
To create a proper line, width definition of the checkpoint, will have to be input by hand.
(Ideally there would be an overlay that shows the checkpoint ends.)

#### Start and Finish
First checkpoint will be defined as the start of the time trial and the last is the finish line. 

#### Crossing Checkpoint
As described on [wikipedia](https://en.wikipedia.org/wiki/Line%E2%80%93line_intersection#Given_two_line_equations)
we can calculate where exactly two lines intersection. In our case the two lines are:
- Between two sides of a checkpoint
- Between car previous position and car current position

If these two lines intersect within the width of the checkpoint, then we can count checkpoint as collected.