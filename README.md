# Vessel

**The everything visualizer.** Wire bass to the height of a bouncing sphere, turn your CPU history into a landscape, or make a red light come on when a coding agent needs you.

Vessel is an open-source motion graphics editor for Apple Silicon Macs. Its native window, graph, audio analysis and renderer are written in [Blood](https://github.com/anomalyco/blood). You can make a patch by hand or give a reference image to an agent and review its work on the canvas.

**[Try the playground](https://vessel.mobys.world/#playground)** · [Explore the gallery](https://vessel.mobys.world/#boards) · [Build from source](#build-from-source) · [Watch the trailer](https://mubarakmarafa.github.io/vessel/trailer.mp4) · [Release notes](https://github.com/mubarakmarafa/vessel/releases/latest)

Press **Play music** on the [home page](https://vessel.mobys.world/) to stir Night Swim with the demo track. Scroll to the playground to send the same beat through the mountains. Switch to **Tool calls** to see the sun move with agent activity, or try **Music** on a **Second display**. **Get .vessel** downloads an editable board with your input connected. The site uses [interactive previews of Vessel renders](docs/website.md). Your own audio stays on your device.

**Apple Silicon · macOS 15 or later.** Vessel includes 178 node types, 40 editable examples, ten MCP tools and the [Vessel Graphs companion skill](skills/vessel-graphs/SKILL.md).

[Build Vessel for free](#build-from-source) or [check availability of the official Mac installer](https://vessel.mobys.world/#pricing). The US$19 one-time purchase covers a Developer ID signed, Apple-notarized build with in-app updates. The source and example boards remain free.

**Already have Vessel?** Choose **Vessel → Check for Updates…** in the Mac menu bar. If macOS says the app is still in Downloads even though you moved it, [repair the installation in Finder](docs/updates.md#finish-installing-vessel). Preview 12 and earlier need a [manual update](docs/updates.md#coming-from-an-earlier-build).

**Making a heavy scene?** Open the top-left menu and choose **Timing & quality**. Auto adjusts the live picture for smoother motion. Choose Full for the finest detail or Eco for 30 fps. [How playback works](docs/preview-20.md)

## Preview 29 · Live screen savers after you quit Vessel

In the packaged editor, open **☰ → Background meters…**. Enable **music** for Night Swim or **agents** for Night Watch. Play a track during the 15-second check or run an agent task with local hooks. When the panel says **Running**, quit Vessel and your wallpaper. The waveform menu controls the optional login item. [Setup, privacy and troubleshooting](docs/screen-saver.md#background-meters).

One hook can feed the editor, multiple exported players and the helper at once. Old hooks should point to the updated Vessel executable. No board can turn these inputs on for you.

## Preview 28 · Sharper screen savers

Your Mac’s screen size now sets the render resolution. Large displays get up to four times the scene pixels of Preview 27. Low Power Mode keeps the smaller render. Each new export also includes two sizes of preview artwork drawn from the board.

**Already have a saver?** Open the original board, choose **☰ → Make a player… → Screen saver → Save Screen Saver…** and give the new copy a different name. Open it in Finder and [select it in System Settings](docs/screen-saver.md#set-it-up). An existing saver keeps the engine it shipped with.

## Preview 27 · Music for screen savers

Open **Examples → Visuals → Night Swim** and play music on your Mac. In Vessel choose **Audio → System audio → Share with savers… → Share Meters**. Leave Vessel running. [Save and install a fresh screen saver](docs/screen-saver.md#follow-music) to see bass, mids and treble stir three separate wakes. The saver receives numbers only. The microphone stays private.

Using an exported wallpaper instead? In its picture frame menu, choose **Enable system audio**. **Keep Audio Active When Covered** keeps tracking the beat while drawing pauses. **Share Music Meters with Savers…** wakes the analyzer on demand, so you can leave the first option off. Export older players and savers again to get the new controls.

## Preview 26 · Night Watch

![Night Watch at sunrise](examples/previews/Night%20Watch.jpg)

Open **Examples → Visuals → Night Watch**. Work stirs the sea, tool calls send waves across it and output tokens light up the stars. When an agent needs input, the horizon turns pink. Try **☰ → Agent activity → Try demo** first.

Use **Make a player… → Screen saver** to save a local copy of any playable board. Open the saved file in Finder and select it in System Settings. A saver can read local Mac meters on its own. To show live agent activity while the screen is locked, [opt in to sharing](docs/screen-saver.md#show-agent-activity) from the editor or an exported wallpaper. Anyone nearby may see the scene. macOS controls the lock screen, password prompt and display sleep.

## Preview 25 · Night Swim

[![Three blue wakes curl around a rock in the first light of dawn.](docs/night-swim-horizon.jpg)](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.25/Night-Swim.vessel)

Open **Examples → Visuals → Night Swim**. Drag through the water to leave a trail of light. Choose **Audio → System audio** while music plays, or try **Test bands**. Bass, mids and treble send three more wakes around the rocks. Watch the stars pulse on the beat.

Press **E** to adjust **Bass**, **Mids**, **Treble**, **Time of Day** and **Splash**. The board opens at 06:53. Click **Go live** on the Time of Day node to follow your Mac’s clock. [Download the editable board](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.25/Night-Swim.vessel) or [explore the water nodes](docs/mcp.md#make-it-rain).

## Preview 24 · Currents

[![Two streams of blue and copper ink fold into each other.](docs/ink-bloom.jpg)](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.24/Currents.mp4)

[Watch Currents](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.24/Currents.mp4) · [Open the seven boards](docs/preview-24.md) · [Build a pool with an agent](docs/mcp.md#make-it-rain)

Open **Examples → Visuals → Ink Bloom**. Drag across the point where the two colours meet. Lift your finger and watch a filament of blue curl back into the copper. Press **E** to change the jet pressure and curl, or choose **Test bands** to let simulated bass push the jets together.

Connect **Time of Day** to **Sky time** on Plankton. The sun and its reflection stay with the landscape when you orbit. For a fixed composition, hover over Output and choose [Lock framing](docs/outputs.md).

## Preview 23 · Night Swim

[![A wake of luminous blue plankton circles a rock in a moonlit cove.](docs/night-swim.jpg)](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.23/Night-Swim.mp4)

[Watch 15 seconds](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.23/Night-Swim.mp4) · [Download the original moonlit board](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.23/Night-Swim.vessel) · [How the water works](docs/preview-23.md)

In the original moonlit board, drag through the water in Output, then lift your finger. The current carries the light around the rock. Bass makes rings and treble lights individual sparks. Press **E** to tune the wake. Adapted from [Glowing Plankton](https://github.com/Aureliengmz/Glowing-plankton) by Lumaris.

**Two Macs, one tide.** Open [Relay](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.23/Relay.vessel) and choose **☰ → Agent activity → Try demo**. One Mac sends a ripple for each tool call. The other lights the sparks with output tokens. For live activity, [connect your Macs](docs/agent-activity.md#connect-another-mac) and pick a machine on each node. Only the receiving Mac needs a board open.

## Preview 22 · Crossfade

[![Light reflected through water at three fader positions. A blue flower dissolves into a seven-point amber star.](docs/crossfade.jpg)](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.22/Crossfade.mp4)

[Watch the fader move](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.22/Crossfade.mp4) · [Download this board](https://vessel.mobys.world/boards/Crossfade.vessel) · [Map a controller](docs/preview-22.md)

Open **Examples → Visuals → Crossfade**. Press **E** and slide **Crossfade** from Indigo to Ember. **Twist** turns the amber pattern. To play it with a MIDI controller, click **Learn** on the **MIDI CC** feeding Mixer, then move the fader. Learn a pad on **MIDI Note** and tap it to launch sparks over both scenes. Press **F** to present.

Double-click a downloaded `.vessel` board in Finder. Press **⌘K** and paste the prompt into an agent. Ask it to swap one side of the mix, keep your mappings and [check all three fader positions](docs/mcp.md#play-a-set-with-midi).

## Preview 21 · Motion studies

[![Stone chips lifting from a golden portrait, a liquid glaze, a flower with tracked stamens, printed silk, a lamp on water and a wilting bouquet.](docs/studies/motion.jpg)](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.21/Motion-Studies.mp4)

[Watch all six in 32 seconds](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.21/Motion-Studies.mp4) · [How they work](docs/preview-21.md) · [Build a flag with an agent](docs/mcp.md#give-the-scene-a-memory)

Open **Examples → Modelling → Stillwater**. Press **E** and drag the lantern in Output. Its reflection, light and wake move together. Turn **Rain** down and choose **Audio → Test bands** for bass rings. Try **Sirocco** to push fabric with a sphere, or **Conservatory** to watch flowers bow as your Mac fills up.

## Press E to edit the picture

[![Viaduct with four white curve handles over the railway and five pinned sliders below it.](docs/edit-output.jpg)](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.19/Edit-Output.mp4)

[Watch 12 seconds of editing](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.19/Edit-Output.mp4) · [Explore the boards](examples/modeling/) · [Preview 19 notes](docs/preview-19.md)

Open **Examples → Modelling → Viaduct**. Choose **Audio → Test bands** or put on a song and choose **System audio**. Press **E**. Drag a white circle to bend the railway, thin the trees with **Forest**, then raise **Height** to make the carriages dance. Click the label above a slider to type an exact value.

[![The railway as a cel, a comic, a gouache painting, a pencil drawing, a red poster and a dusk scene.](docs/studies/viaduct-looks.jpg)](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.19/Cartoon-Viaduct.mp4)

In **Examples → Modelling → Cartoon Viaduct**, press **E** and click **Look** to cycle through six finishes. The same train keeps moving. [Watch the change](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.19/Cartoon-Viaduct.mp4) · [Build a painted surface](docs/stylization.md)

**E** works on the Output card, in **Present** and in the popped-out window. **Done** hides the controls and keeps your changes. **⌘Z** undoes one edit at a time.

[![Three poses from Overtime at increasing levels of simulated CPU load. The little desk robot lowers its arms and closes its eyes.](docs/overtime.png)](examples/modeling/Overtime.vessel)

In **Overtime**, CPU load blends two [animation files](examples/assets/) on one robot. Swap its idle animation for a wave or move a light in the picture. [Import your own model and motions](docs/scene.md).

Press **Tab** to browse node categories and hover for help. **⌘F** finds a node even inside a folded group. **⌘2** frames your selection. [Explore the canvas](docs/canvas.md) · [Learn procedural modelling](docs/procedural-modeling.md) · [Paint a mesh with PBR textures](docs/materials.md)

<details>
<summary>Earlier highlights, example films and downloadable boards</summary>

**[Preview 17 · Moving models](docs/preview-17.md)** · [Watch the 28-second reel](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.17/Moving-Models.mp4). Grow a tree from a leaf in Equinox or use Armillary's Patina control to expose the copper under the surface.

[![Six editable scenes from the Modelling gallery. An autumn tree, a copper globe, an alpine train, a braided rope, a meadow and a lighthouse.](docs/modelling.png)](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.17/Moving-Models.mp4)

**[Preview 15 · Fireworks](docs/fireworks.md)** · Open **Examples → Fireworks** to play a call and response over a mountain lake. Each rocket picks a place and a colour. Turn on **Audio → System audio** to launch low shells on the beat and brighten the sparks with treble.

[![Gold and turquoise fireworks reflected below a crescent moon, a mountain and a lakeside gate.](docs/fireworks.png)](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.15/Fireworks.mp4)

[Watch Fireworks](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.15/Fireworks.mp4) · [Download the editable board](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.15/Fireworks.vessel) · [Build a particle system](docs/fireworks.md)

**[Preview 14 · Soft Spectrum](examples/Spectrum.vessel)** · Vessel opens on a ring of 896 pearls when there’s no saved project to resume. Find it under **Examples → Spectrum**. Choose **Audio → Test bands**, press **E** and drag **Settle** from **0 ms** for sharp hits to **320 ms** for bounce or **800 ms** for drift. **Pearl size** lives on the Pearls group.

**[Preview 13 · Weather](docs/preview-13.md)** · Open **Examples → Weather**. CPU load builds a sunlit cloud. GPU load brings a storm. Set **Floor** on GPU Load just above your idle reading. Turn **Lightning** down to zero for rain without flashes.

| At rest | Under load |
| --- | --- |
| ![A small sunlit cloud, rendered with light CPU and GPU usage](docs/weather-sun.png) | ![A lightning strike in the same cloud under simulated load](docs/weather-storm.png) |

To soften motion in your own board, put **Smooth Motion** on the last geometry cable before Render. [Compare the same 896 spheres with and without smoothing](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.13/Soft-Spectrum.mp4).

**[Preview 12 · Signal Room](docs/preview-12.md)** · [Open the ten-scene board](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.17/Signal-Room.vessel). Click a row on **Switcher** to cut the big picture from paper curls to a cloud, a nebula or a pool of refracted light. Every small screen keeps playing. Press **F** to present the selected Output.

[![Ten live previews feeding the Switcher, with Quill playing on the large Output.](docs/signal-room.png)](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.17/Signal-Room.vessel)

**[Preview 11](docs/preview-11.md)** · Open **Examples → Nebula Flight** and try **Audio → Test bands**. Bass speeds up the [camera](docs/camera.md). The nearest stars move past the gas as the camera glides between beats. Export a [live wallpaper](docs/players.md) and use the picture frame in the menu bar to switch on system audio.

[![Pink and blue gas clouds seen from inside a field of stars. Watch Nebula Flight.](docs/nebula-flight.png)](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.11/Nebula-Flight.mp4)

[Watch the flight](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.11/Nebula-Flight.mp4) · [Download the editable board](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.11/Nebula-Flight.vessel)

**[Preview 10](docs/preview-10.md)** · Open **Examples → Quill**, switch **Audio → Test bands** on and press **F**. Watch 22 paper strips chase each other along editable Bézier curves. Try **Lightwell** to steer a pool of light with your cursor.

[![The Quill graph renders rolls of saffron, cherry, turquoise and indigo paper.](docs/quill.png)](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.10/Quill.mp4)

[Watch Quill](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.10/Quill.mp4) · [Watch Lightwell](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.10/Lightwell.mp4) · [Learn Trim Curve](docs/preview-10.md#trim-curve)

**Take a board with you.** Choose **Make a player…** in the project menu. Save a standalone Mac app or a live desktop wallpaper. Or let Codex or Claude design the icon and sign it locally. [Make a player](docs/players.md)

In wallpapers exported from this source, open the picture frame in the menu bar and choose [**Quality**](docs/players.md#wallpaper-performance). Auto eases to 24 fps when inputs go quiet. All three modes pause a hidden scene. On a second display you can also pause when the pointer moves away.

**[Illustrations](docs/illustrations.md)** · Open **Examples → After Hours**. Reshape the string lights, move the meters with bass and treble, or bring in your own SVG layers and pixel art.

[![After Hours, a record player beside a rooftop window at sunset. Watch the 25-second film.](docs/after-hours.png)](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.9/After-Hours.mp4)

[Watch the film](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.9/After-Hours.mp4) · [Get the layered SVG](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.9/After-Hours.svg) · [Try the cursor-driven version](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.9/Night-Shift.vessel)

**[Volumetric clouds](docs/volumes.md)** · Open **Examples → Cumulus** and press **E**. Move **Sun** from 55% to 60% to catch the light along the edge of the cloud. The breeze moves on its own. Enable **Microphone** to stir the wisps with your voice. [Watch eight seconds](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.8/Cumulus.mp4).

![Nebula in the native Vessel editor. Two layers of gas and stars feed Composite, with the result behind the nodes.](docs/nebula.png)

Open **Examples → Nebula** and press **B** to put Output behind the nodes. Pull down the opacity on Composite to watch the stars disappear into the dust. Press **Esc** to bring back the dots.

For a music visualizer, open **Vellum** and choose **Audio → Test bands**. Watch the folds tilt on the kick. Switch to **System audio** to use music playing on your Mac. Click **Pop out** on Output to leave the picture running in its own window while you work.

Try [Echo Ridge](docs/preview-6.md), an editable Alpenglow remix. Choose **Audio → Microphone** and hum to make the sun or moon swell. To use two inputs, choose **System audio** and click **Add mic…** on a Microphone node. Playback keeps driving the bands while your voice controls a separate signal.

[How the trailer was made](tools/trailer/README.md) · [Captions](docs/trailer.vtt) · [Download the full-quality film · 274 MB](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.4/Vessel-trailer.mp4)

</details>

## Build from source

The **0.1 preview** targets Apple Silicon, macOS 15 or later, and a Mac desktop session. Install Xcode Command Line Tools with `xcode-select --install` if needed. Vessel pins **Blood 0.0.26** in [package.blood](package.blood). Skip the installer if you already have [that version](https://github.com/anomalyco/blood/releases/tag/v0.0.26).

```sh
git clone https://github.com/mubarakmarafa/vessel.git
cd vessel
curl -fsSL https://blood-lang.org/install.sh | sh -s -- --version 0.0.26
export PATH="$HOME/.blood/bin:$PATH"
blood pkg fetch
make run
```

`make run` builds, signs locally and opens `Vessel.app`. Quit an older copy before rebuilding it. Use the app bundle for system audio and microphone access. For a quick development run, use `blood build -o vessel && ./vessel examples/Torque.vessel`.

## Pick something to watch

Click **Examples**. Choose **Visuals** for 25 visualizers or **[Modelling](examples/modeling/)** for 14 3D scenes. Scroll or use the arrow keys. Hover to preview with simulated inputs. Open one to edit it. Each board has two short notes and a small set of named sliders. Double-click a group header to see the nodes inside. Press **E** to play the controls or **F** to present in the same window.

![The Visuals gallery with Ink Bloom, Deep End, Last Light, After Rain, Moonwater, Incense and Caldera.](docs/examples.png)

| Start with | Try this |
| --- | --- |
| [Gilt](examples/modeling/Gilt.vessel) | Pause with **⌘P** and drag the planet over the head to lift stone from gold. |
| [Lacquer](examples/modeling/Lacquer.vessel) | Change the colour on **Liquid Surface** and watch the glaze recede. |
| [Anthesis](examples/modeling/Anthesis.vessel) | Unplug the LFO from **Bloom**. Scrub it and follow a single numbered stamen. |
| [Sirocco](examples/modeling/Sirocco.vessel) | Move the collision sphere through printed silk. Replace CPU Load with another signal. |
| [Stillwater](examples/modeling/Stillwater.vessel) | Move the lantern and watch the ripples cross. Turn down **Rain** to isolate a wake. |
| [Conservatory](examples/modeling/Conservatory.vessel) | Drag **Free Space** from 20% to 5% and back to see the bouquet wilt and recover. |
| [Viaduct](examples/modeling/Viaduct.vessel) | Choose **Audio → Test bands** for a silent dance. Drag a handle in **Edit** and the train, rails, sleepers and bridge all take the new route. |
| [Cartoon Viaduct](examples/modeling/Cartoon%20Viaduct.vessel) | Drag **Look** to Gouache. Open **Three renders** and rotate the brush grain. |
| [Overtime](examples/modeling/Overtime.vessel) | Switch Standby to Hello. CPU Load blends a wave into a slump and closes the robot's eyelids. |
| [Ink Bloom](examples/Ink%20Bloom.vessel) | Pull a thread of blue through the copper. Turn Pigment down and let the current carry it away. |
| [Deep End](examples/Deep%20End.vessel) | Change the orbit of a ball and drag a second wake through the pool. |
| [Last Light](examples/Last%20Light.vessel) | Lower Wind, move the sun and watch the reflection lengthen. |
| [After Rain](examples/After%20Rain.vessel) | Turn Shower down to zero and tap rings into the neon reflections. |
| [Moonwater](examples/Moonwater.vessel) | Draw along the river. Raise treble to light up the current. |
| [Incense](examples/Incense.vessel) | Turn on Typing and use a few keystrokes to bend the plume. |
| [Caldera](examples/Caldera.vessel) | Watch CPU load feed the vent. Turn Heat down and let the crust close over it. |
| [Night Watch](examples/Night%20Watch.vessel) | Watch an agent stir the sea. Dawn means it needs your attention. |
| [Night Swim](examples/Night%20Swim.vessel) | Stir the water at dawn. Follow three glowing wakes through the bass, mids and treble. |
| [Crossfade](examples/Crossfade.vessel) | Mix indigo and amber light with a fader, turn the amber pattern with a knob and launch sparks with a pad. |
| [Spectrum](examples/Spectrum.vessel) | Press **E** to tune Bass lift, Mid lift, High scatter and Settle together. |
| [Fireworks](examples/Fireworks.vessel) | Change Tempo and Delay in Cues. Use Reflection in Lake to take the ripples from a faint glint to a second show on the water. |
| [Vellum](examples/Vellum.vessel) | Lower Width to let light through the folds. Try changing Depth on a kick. |
| [Iris](examples/Iris.vessel) | Follow a frequency around the rim. Bass opens the center and treble swells the tips. |
| [Quill](examples/Quill.vessel) | Adjust Reach to lengthen the visible paper. Change Speed or Phase on one of Marigold’s strips. |
| [Lightwell](examples/Lightwell.vessel) | Sweep your pointer sideways, then send bass into the water. |
| [Alpenglow](examples/Alpenglow.vessel) | Watch local time carry the sun and moon across a sky of shifting colour. CPU load lifts the ridges. [Remix the moon](docs/remix.md). |
| [After Hours](examples/After%20Hours.vessel) | Listen to an illustrated city. Drag Nightfall, edit the string of lamps or swing the needles with music. |
| [Nebula Flight](examples/Nebula%20Flight.vessel) | Open Bass drive, set the resting turn with Cruise and change the camera’s axis to Roll. |
| [Nebula](examples/Nebula.vessel) | Fade the star layer with Composite, then let treble brighten the points while the dust keeps drifting. |
| [Torque](examples/Torque.vessel) | Raise Bass lift on Fin array to push the fins apart. |
| [Weather](examples/Weather.vessel) | Open Cumulus inside the graph to change the direction of the sun. Swap GPU Load for Bass to play the storm. |
| [Cumulus](examples/Cumulus.vessel) | Thin the core with Density, then drag Sun until the light breaks through. [Try two other volume studies](docs/volumes.md#two-more-boards). |
| [Keystroke](examples/Keystroke.vessel) | Enable **Count typing…** and type in another app. The petals respond to the number of presses. Vessel never reads the characters. |
| [Topograph](examples/Topograph.vessel) | Start **Agent activity → Try demo**. Work and output tokens lift the ridges. Add bass for a smaller ripple. |
| [Cardinal](examples/Cardinal.vessel) | [Connect an agent](docs/agent-activity.md) and watch each tool call light up a sheet of particles. |

**[Try a whole day in a few seconds](docs/preview-5.md).** Open **Alpenglow** and drag **Time** on the **Time of Day** node. Click **Go live** to return to your Mac’s clock. This is an illustrated day with a fixed 24-hour orbit. It needs no location access. **Scene Time** keeps the terrain moving independently.

**[Blue Hour](docs/reference/Blue-Hour.vessel)** is a bonus remix of After Hours. Its **Appearance** node switches the whole illustration between sunset and moonlight with macOS. You can also drive a patch from another app on your Mac via [WebSocket](docs/reactivity.md#send-live-data-over-websocket).

Every connection is yours to change. Drag a signal to more than one control or swap a source without rebuilding the scene. **Test bands** is silent. Microphone, system audio, typing, agent activity, data feeds and MCP are opt-in. [How live inputs work](docs/reactivity.md)

The [archive](examples/archive/) keeps the older projects, including [Loom](examples/archive/Loom.vessel) for agent activity, [Pulse](examples/archive/Pulse.vessel) for CPU and memory and [Prism](examples/archive/Prism.vessel) for [local JSON data](docs/reactivity.md#watch-a-local-json-file). Open the files with **⌘O**.

## Play with the pointer

Search for `cursor` with **Tab**. **Cursor X** and **Cursor Y** follow the pointer across the whole desktop. **Cursor Speed** responds to steady movement. **Cursor Acceleration** responds to flicks, stops and turns. Choose **Use cursor…** on one node and enable it for this board. Move the popped-out picture to another display and keep using your Mac. The grant ends when you switch projects or quit. [Try Night Shift](docs/illustrations.md#drive-it-from-another-display).

## Make a patch

![Vellum in the editor. A wave and ribbon produce the layered paper folds.](docs/editor.png)

Start a new board with **⌘N**. Press **Tab**, type **Cube** and press Return. Drag from its output into empty space and choose **Render**. Repeat with the Texture socket and choose **Output**. You now have a small scene you can orbit, light and edit.

To bring in an animated model, open a self-contained **.glb** on a blank board with **⌘O**. To light it, add **World → Point Light → Directional Light** and connect the chain to **Lights** on Render. Choose **Load HDR…** on World for reflections. [Try the models, motion files and studio](docs/scene.md).

Drop a compatible unused node onto a cable. The two sockets light up and **Release to insert** confirms the connection. Vessel makes room and reconnects both ends in one undo step. Press Esc before releasing to cancel.

Press **⌘L** to arrange the board. Vessel lines up connected sockets, leaves more space for branching cables and keeps a clean layout with aligned notes. [See the spacing on Spectrum](docs/spectrum-board.png). Fold a busy section first to arrange it as one card. **⌘Z** restores your layout. When an agent adds nodes to an existing board, Vessel keeps your positions unless the agent explicitly asks to move them.

To monitor several pictures, give each branch an **Output**. Click a preview to make it active. To switch one screen between them, add **Switcher** with **Tab** and click **Gather** on its empty card. Choose a row, **Step** in order or **Shuffle**. [How switching and preview rates work](docs/outputs.md).

To give each layer its own effects, wire two **Render** nodes into **Composite**. Place Glare between one Render and Composite to light just that layer. Place Grain after Composite to finish the whole image.

For a field of spheres, wire **Grid → Instance on Points → Render → Output**. Feed **Ico Sphere** into **Instance**, then connect **Bass** to **Scale**. Start **Test bands**, move the wire to **Midrange**, and try a different primitive. [Spheres](examples/archive/Spheres.vessel) adds a wave that changes the size at each point.

For a single performance slider, insert **Control** between Bass and Scale. Double-click its header to name it. You can wire the same slider to several numeric inputs. Each destination keeps its own maximum. With a signal connected, **Rest level** sets the fraction left in silence, initially 60%. The slider also works on its own.

For a landscape, connect **Grid → Subdivide Grid → Displace → Render → Output**. Feed **Voronoi** into Displace and try **Bass** on the amount. **Mix Fields** blends two patterns. **Bump** changes the lighting on the surface. For color across a face, route a field through **Colour Ramp → Surface Texture → Set Material**.

Choose **Pop out** on Output to keep the scene in a separate window. Hover near its top right to reveal the same controls. Drag a slider there and watch its value change on the board. Fill covers the window by cropping at the edges. Switch to Fit to see the entire picture. For a fixed composition, put **Aspect Ratio** just before Output. The closest one to Output sets the centered crop for previews and MCP images.

| Action | Shortcut or gesture |
| --- | --- |
| Add or find a node | Tab or double-click empty space. Type to search all categories. Hover or use ↑ and ↓ for help. Return adds the selected node |
| Browse categories | With the search field empty, press ←, then ↑ or ↓. Press → to expand a category or Return to browse its nodes |
| Leave a note | N or search for Note. Double-click the card or select it and press Return to edit |
| [Find an existing node](docs/canvas.md) | ⌘F, type a name, then ↑ or ↓ to preview matches. Return focuses one. Esc goes back |
| Pan and zoom | Drag empty space, Space-drag over a node, or scroll with two fingers. Pinch or use the mouse wheel to zoom |
| Frame everything, return to 100%, or frame a selection | ⌘0, ⌘1, ⌘2 or click the zoom percentage |
| Navigate by keyboard | ⌘ and an arrow selects a nearby node. Arrows nudge a selection. Shift moves ten points |
| Move, select and duplicate | Drag a header, Shift-click or Shift-drag a box, then ⌘D |
| Select a freehand area | L, then drag from empty space. Hold Shift to add. Option-drag for one lasso. Esc exits |
| Change a value | Drag sideways. Option is fine, Command is coarse. Double-click for an exact value. Return commits, Esc cancels. Click a color to pick or enter hex |
| Patch or disconnect | Drag from a socket to a compatible input. Click a cable and press Delete, or pull an input into space. Esc cancels a drag |
| Group, edit exposed ports, fold | ⌘G, ⌘E, ⌘Return. Ungroup with ⇧⌘G |
| Copy, cut or paste in Vessel | ⌘C, ⌘X, ⌘V |
| Save or insert a reusable selection | ⌥⌘S, ⌥⌘O |
| Arrange or trace | ⌘L or ⌘T |
| [Edit Output](docs/scene.md) | E shows pinned controls and handles together. E or Done hides them. ⌘I also works |
| Import an illustration | **Import artwork…** or ⌘O on an SVG or PNG. Return on its node opens the layer picker or switches PNG sampling |
| Move the camera | Drag to orbit and Shift-drag to pan in Output, Present or the pop-out. Pinch or use the mouse wheel to zoom. Press 0 to reset in either large view |
| Pause or present | ⌘P pauses. F presents in the editor window. F or a double-click returns to the board. Esc finishes the current action first. Tab also toggles editing in Present |
| Show the picture behind your nodes | **Canvas** on Output or B. Esc restores the dot grid |
| Frame the picture | ⇧F switches Fill and Fit while presenting. In a detached window use F or double-click |
| Move Output into its own window | **Pop out** or ⇧⌘P. E opens the same editing tools. ⌥⌘P floats the window on top |
| Return the picture to the board | Click **Bring back** or close the viewer with ⌘W |
| Copy a prompt for your agent | ⌘K |
| Undo or redo | ⌘Z, ⇧⌘Z |
| Browse projects and versions | ⌘J |
| Open, Save, Save As | ⌘O, ⌘S, ⇧⌘S |

[Groups](docs/groups.md) can expose just the controls you want. Drag a header and the cables follow with a little slack. When a signal changes, a pulse moves toward Output and leaves a brief trail of red dots. [Watch two connections](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.4/Vessel-cables.mp4). Toggle **Signal flow** or open **Timing** from ☰.

## Keep your work

The first edit saves an example or imported board as a local project. Vessel resumes your last saved project when it starts. **⌘J** opens previews, naming, duplication, archive and version history. **Versions → Before agent edit → Open as copy** brings back the earlier graph and keeps the remix. Older builds’ recovery copies are under **Earlier saves**.

Autosave leaves portable files alone. The first **⌘S** asks for a name and location. Further saves update that file for this editing session. **⇧⌘S** chooses a new copy. If the file changed elsewhere, Vessel asks for a new destination. Open a `.vessel` file in Finder or press **⌘O** to edit a fresh working copy. The editable JSON includes the graph, layout, notes, camera, groups and pins. [Projects and recovery](docs/preview-7.md)

## Work with Claude Code or Codex

Open a board or choose **Examples → Alpenglow**. Click **Copy prompt** or press **⌘K**. Paste it into your agent and tell it what you want.

> Keep the mountains and their CPU motion. Hold Time of Day at midnight. Let the bass swell the moon and give me a Moon size slider.

[Open the original night remix](docs/reference/Indigo-Pass.vessel) · [Follow the remix](docs/remix.md)

For a new 3D board, open a blank project and try this prompt.

> Use Vessel’s modeling guide to build the twisting ring. Preview it in silence and with strong bass, then show me the board. Keep the blue metal and expose the twist and bevel so I can play with the shape.

[Download the resulting Glacier board](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.17/Glacier.vessel) · [How the agent builds it](docs/mcp.md#build-a-kinetic-ring)

The **[Vessel Graphs companion skill](skills/vessel-graphs/SKILL.md)** teaches Claude Code and Codex how to read a reference, lay out a graph, test quiet and peak inputs, and check GPU timings before proposing an edit. It ships inside the Mac app. You can also [download the skill separately](https://github.com/mubarakmarafa/vessel/releases/latest/download/vessel-graphs.zip). The copied prompt works without a separate skill installation.

Attach a reference or ask how the current scene works. The first preview appears automatically. **Esc** returns to the live scene while the agent works. Requested changes land directly. Use **Revert agent edit** to roll back the run, **⌘Z** for a single step or **⌘J → Versions** for earlier work.

The editor accepts local MCP connections while open. Other processes under your macOS account can read and edit the current board through the same socket. Device inputs still need your action. Standalone players have no editor connection.

To make an existing scene respond to your voice, [give Codex this microphone and controls prompt](docs/preview-7.md#voice-and-controls).

Ask the agent to benchmark complex drafts before applying them. It can compare the [Metal timing and live editor readings](docs/mcp.md#measure-a-draft-before-accepting-it), then check the picture at quiet and peak input.

[Watch the native walkthrough](https://mubarakmarafa.github.io/vessel/launch.mp4) · [Set up MCP](docs/mcp.md) · [See the reference experiments](docs/reference/README.md) · [Connect agent activity as an input](docs/agent-activity.md)

## Under the hood

- **178 node types** cover cloth, water, particles, geometry, fields, volumes, materials, 3D models, animation, lighting, signals, illustrations, compositing and notes. [Render](scene.blood) bridges geometry to textures. Instances share a prototype. Metal evaluates fields for drawing. Blood builds and caches edited mesh topology on the CPU. [Creative benchmarks](docs/benchmarks.md) show what the current model can express.
- The app uses Blood’s native UI package and calls [Metal](metal.blood) through Blood interop. [Metal shader source](shader.blood) is embedded in Blood. The optional [screen saver](docs/screen-saver.md#how-the-bundle-works) uses a small [Objective-C loader](tools/saver.m) to register the class macOS looks up before Blood can run. Rendering and inputs stay in Blood. To omit this export, build with `make app SCREEN_SAVER=0`. Release builds include [Sparkle](https://sparkle-project.org/) for signed updates. Local builds need no update framework.
- Full-size scenes composite at 1728 × 1080 with [4× multisampling](coverage.blood) for 3D surfaces where supported and filtered 4096² shadows. [Multi-Output boards](docs/outputs.md) use smaller targets for small cards. The detached window shares the render and feedback history. Larger displays upscale the picture. See [Alpenglow timings](docs/preview-5.md#frame-timing), [Preview 4 frame timings](docs/preview-4.md#frame-timing), the [shadow tests](docs/preview-3.md#metal-and-image-quality) and [how the examples were graded](docs/colour.md).
- A scene supports eight Render layers, 24 illustration layers, 64 draws, 12 million submitted vertex or index entries, 16 deformations per draw, 32 nodes per field chain and 32 post passes (12 for MCP edits). One Output is active, with up to 32 additional visible previews. This preview focuses on live visuals. It has no general mesh editor, video export panel or custom code loader.

```sh
make check                 # blood check, blood lint, blood test
blood build -o vessel
./vessel benchmark Vellum  # Metal scene timing, no editor or capture
make package               # verified arm64 archive and checksum in .build/
```

Blood is pre-alpha. Check the [locked dependencies](package.lock) and rerun the [preview checks](docs/illustrations.md#checks) before changing the pin. The [original spec](docs/spec.md) and [initial spike](docs/m0-findings.md) document the project’s starting point.

Vessel’s code is [MIT licensed](LICENSE). Separate terms cover the [trailer soundtrack](tools/launch/README.md#sound) and the [48 embedded Central icons](docs/icons.md). Builds need no key. Check the license or replace that artwork for an independent product.
