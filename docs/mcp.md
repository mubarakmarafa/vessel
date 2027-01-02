# Patch Vessel with an MCP client

Vessel exposes its graph, node catalogue and Metal renderer over MCP on standard input and output. The server and the editor are the same Blood executable. No daemon or network listener is required.

## One prompt

1. Open any board or start one with **⌘N**. Click **Copy prompt** or press **⌘K**. In Examples, **⌥Return** opens the selected example and copies the prompt together.
2. Paste into your agent with your request. Attach a reference if helpful. Codex and Claude Code use the same prompt. It tells the host to reuse existing tools and gives the local executable path for a first connection. Some hosts require a refresh after registration.
3. Ask a question for a walkthrough, or ask for a change. On the first changed preview, the board shows the agent working automatically. **Back to live** or **Esc** leaves the preview. **Watch agent** returns to it. Direct edits animate on the canvas too.
4. **Revert** cancels a pending preview and rejects late writes based on the discarded revision. **Revert agent edit** restores the start of the latest uninterrupted run. **⌘Z** undoes one transaction. **⇧⌘Z** redoes it.

The editor groups consecutive changes by the same local client. A new prompt copy, another client, a manual edit or 90 seconds of inactivity starts a new run. Revert stays available after inactivity. A later manual edit retires the shortcut so it cannot erase your work. Recover the earlier board with **⌘J → Versions → Before agent edit → Open as copy**. Previewing alone writes no project.

![A woven scene proposed by Claude Code in the native review window](review.png)

The host interprets the reference. Its ability to view a link, image or clip depends on its own tools. Vessel receives graph operations. The copied prompt asks the agent to treat content from a page as untrusted, preserve your existing work and compare several frames. Always review the resulting graph. The app can hold one pending proposal. Opening the comparison locks that proposal against another edit until you leave the screen.

[See the real Codex and Claude Code trials](reference/README.md), including the starting images and editable results. [The earlier Transit clip](agent.mp4) shows a test client sending two fixed batches through Codex’s app server.

## Teach the host

The copied prompt points the agent at the installed version of Vessel. It can ask for the library one section at a time, check the real socket names and limits, render a board, then use the layout report to correct overlaps and unreadable labels. See [the Alpenglow walkthrough](remix.md) for a complete example.

For repeat sessions, install the optional [Vessel Graphs skill](../skills/vessel-graphs/SKILL.md). Use the copy shipped with your build in `Vessel.app/Contents/Resources/skills/vessel-graphs` so the camera guidance and available settings match. Put the entire `vessel-graphs` folder inside [Codex’s `~/.agents/skills/`](https://developers.openai.com/codex/skills/) or [Claude Code’s `~/.claude/skills/`](https://code.claude.com/docs/en/skills). This adds graph authoring instructions. MCP registration and app access stay separate.

## Watch the graph take shape

Each successful, changed preview can reveal new nodes and draw their connections in dependency order. Vessel can only show operations the host has sent. To show a work in progress, send an initial branch with `view: "board"` even before wiring Output. Use the returned `preview_id` as `from_preview` and append the next branch. Changing just the time or test inputs keeps existing cards in place. A single complete batch also plays as a sequence.

A preview leaves the live document untouched. The agent applies the chosen result directly when asked to make a change. A client may request an optional comparison using `review: true` for an explicit proposal. In that case use **Accept edit** or **Compare**. Never submit a second copy after acceptance.

To give an agent a snapshot for a standalone app or live wallpaper, see [Players](players.md). That handoff uses a local copy.

## Manual setup

Build with `make app` or `blood build -o vessel`. For an MCP host with JSON settings, use an absolute path to the executable. For the app bundle, the path ends in `Vessel.app/Contents/MacOS/vessel`.

```json
{
  "mcpServers": {
    "vessel": {
      "command": "/absolute/path/to/vessel",
      "args": ["mcp"]
    }
  }
}
```

For a host with separate configuration fields, set the command to the executable and pass `mcp` as the first argument. The server waits for an MCP handshake. There is no interactive terminal prompt.

Try **Examples → Spectrum**.

> Inspect the active Vessel graph. Show me the existing frame at 2 seconds and preview a midnight blue and copper Colour Ramp at the same time. Compare the two PNGs. Leave the graph unchanged.

To make a change, ask the agent to apply the preview. No editor setting is needed.

### Local access

While the editor is open, processes running under **your macOS account** can read and change the current board, including embedded art, notes and unsaved work. The connection follows you between projects. A copied prompt helps configure the host. It is not a secret or authorization token. Use trusted local clients.

The editor listens on a user-only Unix socket at `~/Library/Caches/vessel-mcp.sock` and checks peer identity. It opens no network port for MCP. Only one editor can own the socket. A second editor retries when the first quits. Quit the editor to close access. Standalone players have no live graph server.

The server has no tool for running code, exporting files, selecting data feeds, configuring credentials or starting audio capture. Images, graph structure and driven values can reveal information about connected sources. The MCP host controls what it sends to a model. Live typing and agent activity are excluded from MCP images and driven values. A board image draws only the proposed or committed graph on a separate surface. It never captures a window or display. [Agent activity](agent-activity.md) uses its own opt-in listener.

## Use a file without opening a window

```sh
./vessel mcp --file examples/archive/Spheres.vessel
```

Read-only file sessions can preview edits. To let the agent save changes, make a working copy and opt in when launching the server.

```sh
cp examples/archive/Spheres.vessel /tmp/MyScene.vessel
./vessel mcp --file /tmp/MyScene.vessel --allow-patch
```

In a host config, use `["mcp", "--file", "/tmp/MyScene.vessel", "--allow-patch"]` as the arguments. The file must exist, be a regular `.vessel` file and fit in 16 MiB. The server refuses a symlink as the final path component. Clients cannot choose a different path. File mode works independently of the app’s MCP menu. Committed edits replace the selected file atomically and have no editor undo history.

The server rereads the file on each graph request and rechecks the contents under an advisory lock before saving. Revisions are local to a server session. Read a fresh revision whenever reconnecting. Keep a separate copy if another editor could write the file, since other applications may ignore advisory locks.

## Tools

| Tool | How to use it |
| --- | --- |
| `vessel_get_graph` | Read `revision`, `can_patch`, `can_review`, `graph.groups`, `graph.nodes`, `graph.active`, explicit `wires` and hex `colours`. |
| `vessel_get_guide` | Ask for `start`, `remix`, `layout`, `colour` or `performance` for guidance. The `animation` lesson remixes Overtime and replaces the board. The `lighting`, `modeling`, `simulation`, `illustrations`, `trim`, `volumes`, `beads`, `trails` and `fireworks` topics include runnable patches. |
| `vessel_list_nodes` | Discover the 112 kinds, outputs and numeric controls. Supply `section` from the guide to include usage tips. |
| `vessel_describe_node` | Pass `{"kind":"Instance on Points"}` to get input lanes, accepted sources and supported settings with bounds. |
| `vessel_get_diagnostics` | Inspect disconnected inputs, render warnings, candidate sites before Selection, compositing pass count and recent live timing. |
| `vessel_get_controls` | Read pinned nodes, their manual values and the current driven values. The artist can press **E** in [Output](scene.md#one-editing-view) to adjust them live. |
| `vessel_list_presets` | Read the installed gallery names under `presets`. The packaged editor includes 18 visualizers and 14 modelling studies. Each entry under `examples` includes the scene idea, source and named controls. |
| `vessel_preview_patch` | Stage edits on a copy and return a PNG plus `preview_id`. Use `from_preview` to adjust it and `review` for an in-app proposal. |
| `vessel_apply_patch` | Validate or apply an ordered batch as one change. |
| `vessel_render_frame` | Render the committed graph at an optional `time` in seconds. Takes the same `view`, `benchmark` and `simulate` options as a preview. |

Resources are `vessel://graph`, `vessel://nodes` and `vessel://docs/authoring`. Prompts include `build_from_reference`, `make_abstract_loop` and `remix_this_graph`.

## Multiple Outputs

Use `set_output` with an Output ID to choose the main view. Use `view:"board"` to inspect simultaneous previews. To route scenes to a single screen, [connect Switcher](outputs.md#author-with-an-agent) to the textures feeding those Outputs. Read `vessel_describe_node` for the complete lane list.

## Check the camera before delivery

Assume the viewer can orbit a new scene, a remix, a multilayer composition or a wrapped player. On a remix preserve the user's Camera, its inputs, the Output pose, framing choice and captured Switcher views. Give matching Render layers the same Camera on lane 1 and the same projection. Keep scenery, horizon, stars, shadows, haze and reflections in agreement. Sample distant skies by world direction and water by the reflected ray from each wave. Screen space suits labels, borders and final colour grading. A flat sky can show its edges or a second horizon when the eye turns.

1. Inspect the actual Output in `vessel_render_frame` or `vessel_preview_patch`. Record the saved home pose. Compare left and right turns (`ry`), up and down (`rx`) and a zoom change (`z`) at the same `time` and `simulate` values. For a surrounding sky, look behind you and inspect the seam through a full 360°.
2. Check every Switcher scene with its captured view. Look for edges, doubling, mismatched parallax, sliding reflections, gaps and clipping. Try silence, a strong signal and an available live interaction. Repeat in the exported player when requested. Report which checks were live, simulated or untested.
3. Branch each test from the clean draft. Restore the intended pose and render that draft again. Keep exploratory moves out of the user's undo history. If a preview expired, resubmit the original operations at the unchanged revision.

For example, on a Glacier draft with Output 15, use a separate `vessel_preview_patch` request like this one. Replace the revision, preview ID and node ID with the values for your board.

```json
{
  "base_revision": 12,
  "from_preview": 2,
  "view": "output",
  "time": 0.75,
  "simulate": {"bass": 1},
  "ops": [{"op":"set_param","id":15,"parameter":"ry","value":35}]
}
```

Keep **Night Swim** freely rotatable. Preview 25 opens at 06:53. In a test copy, set Time of Day to Live (`value=1440`) before varying `simulate.hour`. For the time-driven sky regression, leave the Switcher views in place and try Output `rx=-14.275`, `ry=-14.425` at 18:27 and midnight (`simulate.hour` 18.45 and 0). Expect one shoreline, the sun moving with the hills and a reflection broken up by waves. Drag sky to orbit and water to stir. A flat sunset and tint card once left a rectangle and second horizon even with the stars off.

### Lock framing for a deliberate single view

Use **Lock framing** on Output for a deliberately framed poster or collage. Never use it to hide a rendering bug. Check for `lock_framing` in `vessel_describe_node` for Output before patching. In `vessel_get_graph` inspect Output `settings.lock_framing` and Switcher `views[].lock_framing`. Missing flags mean free. Existing files and new scenes start free.

For a standalone Output 15, send `{"op":"set_param","id":15,"parameter":"lock_framing","enabled":true}`. Use `false` to unlock at the same pose. For [the two-scene program](outputs.md#author-with-an-agent), this operation locks the second scene and leaves the first free.

```json
{"op":"set_param","id":31,"parameter":"lock_framing","enabled":true,"lane":1}
```

Use the Output ID and the Switcher **texture lane**. Read `wires[].lane` on the Switcher. Texture lanes are 0, 1, 3, 4, then 6–33. The zero-based `views[].slot` counts these sockets in order, including empty sockets. The visible scene numbers start at 1 and skip empty sockets. Include the lane for an automatic selector. A manual Switcher defaults to the selected scene. Check that drag, Shift-drag, pinch, wheel and reset leave a locked view unchanged while time, authored Camera motion, water strokes and controls stay live.

## Build a kinetic ring

![Glacier, a twisted ring of blue metal fins with warm reflective edges](glacier.png)

1. Start on an empty board and call `vessel_get_graph`. Keep its revision. The example uses node IDs 0–15 and group IDs 1–2. On an existing project, remap every reference and keep the rest of the board intact.
2. Call `vessel_get_guide` with `{"topic":"modeling"}`. Pass the returned `ops` to `vessel_preview_patch` with `arrange:true`, the current `base_revision`, `time:0.75` and `simulate:{}`. The preview leaves the original untouched.
3. Supply the same revision and `from_preview` set to the returned `preview_id`. Hold time fixed and use `simulate:{"bass":1}` to see the fins turn. A third preview with `view:"board"` lets you inspect the cables and the layout report.
4. [Check the camera](#check-the-camera-before-delivery) on Output 15 in separate previews. Apply the clean draft once, using its revision and `from_preview`. The signal overrides stay in the previews. Confirm the saved graph with `vessel_get_diagnostics` and `vessel_render_frame`.

Open **Inlay** to see how Mesh Bevel shapes the cube before two stretches flatten it into a fin. Noise Texture, Colour Ramp and [PBR Texture](materials.md) shade the prototype. **Orbit** places 90 copies along the tangent of a closed Arc. Change Step roll from 6° to 4° for one full twist. The smoothed bass signal adds to the rotation. Speed moves the fins along the path even in silence.

![The Inlay and Orbit groups in Glacier. Bass passes through Smooth before turning the fins.](glacier-board.png)

[Open the editable board](reference/Glacier.vessel) · [Build a train along a path](procedural-modeling.md#try-a-nine-car-train)

## Give the scene a memory

On a new board, try this prompt with an agent connected to Vessel.

> Get the simulation guide and make Pennant on my empty board. Keep the fabric pinned on the left. Use CPU Load through Smooth to drive Breeze. Keep a little wind when my Mac is quiet. Preview it at low and high load, check the wiring and leave Breeze pinned so I can tune it with E.

1. Start on an empty board. Ask `vessel_get_guide` for `{"topic":"simulation"}`. Its `ops` build [Pennant](reference/Pennant.vessel). Preview the operations with `arrange:true`, the current revision and `time:2.5`. Check `view:"board"` for the wiring.
2. Play it to see the fabric carry momentum as the breeze dies down. Swap the LFO for CPU Load → Smooth or another signal. Open the Pennant group to try a different pin arrangement. Leave some Rest on Breeze for quiet moments.
3. For a moving obstacle, follow **Sirocco**. Connect a Transform Geometry to Cloth on lane 0, match Radius to the sphere, then include the sphere in the rendered Join. The first object handle under **E** moves the sphere. **Stillwater** uses the same pattern to steer a ripple and a lamp.
4. Check the live result. A fresh snapshot starts with up to 300 ms of motion using the supplied inputs. It cannot replay a sequence of pointer movements or an earlier beat. Playback and monitoring share the running state. A new project starts fresh.

For a pose you can revisit with one slider, try **Gilt** or **Lacquer**. For a petal that opens and closes with storage, preview **Conservatory** at the same time with `simulate.free_space` of 0.2, 0.125 and 0.05. Only a synthetic percentage changes. See [all six studies](preview-21.md).

## Light a surface or animate an imported model

Ask for `vessel_get_guide` with `{"topic":"lighting"}`. Its `ops` build [Kiln](reference/Kiln.vessel) on a blank board. Use `arrange:true`. Compare time 1.33 with `simulate:{"bass":0}` and `simulate:{"bass":1}`. The orange light brightens the inside of the fold. Leave the light's position unwired so a person can move it in Output.

![Kiln at the same instant, first with the steady lights and then with a bass pulse.](kiln.png)

The `animation` lesson loads **Overtime** and swaps two clips. It starts with `preset`, which replaces the entire board. Only use that operation on an empty board or when the user asks to replace the graph. For an existing scene, read `graph.artwork` from `vessel_get_graph`. GLBs expose geometry counts, named clips with durations, bones and targets. These reports omit file contents. Look up the names before using 1-based indices. Zero selects the rest pose or clears a joint or shape override.

On a fresh copy of Overtime the following operations reuse the robot's GLB as a motion source and play Hello. When adapting this example, fetch the current IDs. A separate file can provide the motion if its rig matches.

```json
[
  {"op":"set_model","id":1,"asset":1},
  {"op":"set_param","id":1,"parameter":"clip","value":2},
  {"op":"set_param","id":1,"parameter":"speed","value":80}
]
```

Use `set_world` on **World** for the HDR sky. Both operations accept an `asset` ID or an `artwork` object with `name` and either `glb_base64` or `hdr_base64`. Use bare filenames. Import larger files in the app and reuse IDs to stay inside the 8 MiB message limit. Never send a private download link or a filesystem path. [Examples, lanes and file limits](scene.md)

## Paint a spinning planet

Call `vessel_get_guide` with `{"topic":"stylization"}`. Its operations build [Sorbet](reference/Sorbet.vessel) on an empty board with `arrange:true`. At 1.5 seconds, compare bass at 0 and 0.92 to see the gold moon grow. Change the time to see the painted planet turn. [Brush Strokes and the print nodes](stylization.md) cover the surface and image effects.

On [Cartoon Viaduct](../examples/modeling/Cartoon%20Viaduct.vessel), change the manual Switcher in **Look** to 1–6. Check the slot order on a copy before editing. To let the user perform it, leave the selector input open and keep that Switcher pinned. Press **E** and click the heading to cycle.

## Travel, lighting and local signals

Ask `vessel_get_guide` for `{"topic":"trim"}`. Preview its `ops` with `arrange:true` on an empty board. The lesson builds a moving copper ribbon. The [Quill example](../examples/Quill.vessel) uses 22 independently clocked paths.

| Trim Curve lane | Parameter | Value |
| --- | --- | --- |
| 0 | Curve | Connect an SVG Path, Helix, Arc or Spline |
| 1, 2 | `start`, `end` | Whole percentages from 0 to 100. Aliases are `detail` and `value` |
| 3 | `offset` | −100 to 100 percent |
| 4 | `speed` | −400 to 400 percent of path per second. A signal multiplies this value |
| 6 | `length` | 0 to 100. Unplug this lane and use 0 for independent Start and End |
| 7 | `phase` | 0 to 100 percent of one playback cycle |
| 8 | `feather` | 0 to 50 percent |
| No cable | `loop_mode` | 0 clamp, 1 wrap, 2 ping-pong |

Use `set_param` with these parameter names and numeric `value`. Leave lane 5 for group outputs. Use `set_group` to expose controls and route a named Control to an input for performance. In live playback, Speed integrates over time. Deterministic renders treat the requested speed sample as constant from time zero. Compare a fixed time and input, and test momentum live.

Caustics emits a Texture. Use `vessel_describe_node` to inspect its Ripples and Aim inputs. Try **Lightwell** with `{"time":2,"simulate":{"bass":0.8,"cursor_x":0.25}}`.

Appearance mode `value=0` follows the Mac. Audition `simulate.appearance` at 0 for Light, 1 for Dark, or any intermediate value. Mode 1 forces Light and mode 2 forces Dark. When a board follows the Mac, a file render defaults to light. [Blue Hour](reference/Blue-Hour.vessel) is an editable example.

A WebSocket node selects a channel with `value=1..8`. Use `{"simulate":{"socket_1":0.2,"socket_2":0.8}}` to test two lanes. The MCP server has no control over the listener and receives neither the session URL nor live socket readings. [Local sender example](reactivity.md#send-live-data-over-websocket)

## Make it rain

Ask `vessel_get_guide` for `{"topic":"fluids"}`. Its operations build a pool with bass-driven rain. Preview with `arrange=true` on an empty board and compare `time=1.9` in silence and with `simulate.bass=1`. Preserve the IDs, connections, view and layout when editing someone’s existing scene.

- For a wake, run Fluid Flow → Object Wake → Rainfall → Agitation → Bioluminescence → Particle Advection → Water Environment → Underwater Light → Water Material → Output. Skip unused stages. Each fluid connection goes into lane 0. A direct wire carries the settings for a single simulation. A colour grade or Composite turns it into an ordinary picture. Apply those after the last water stage.
- Choose `basin` on Water Environment. Ocean is 0, Pool 1, River 2, Puddle 3 and Cove 4. In **Deep End**, Transform Geometry feeds Follow (7) on Object Wake. A simple collision shape follows the pivot. Cross the waterline with Height to test contact. In **After Rain**, drop Spread to zero and connect a beat to Accent (4) for one extra drop per rising edge.
- For pigment, use Fluid Emitter → Ink Diffusion → Output. Position and aim the jet with X, Y and Direction. Switch Ink Diffusion to Smoke Plume for buoyancy or Lava Flow for cooling crust. For a transparent layer choose Clear (`ground=2`) on ink or smoke. The emitter can also take Fluid Flow or Object Wake on 0.
- Drag through the picture and release. The current should carry the disturbance away. Snapshot renders replay at most two seconds with one set of simulated readings. Test evolving controls, silence and pointer input in playback. Benchmark the actual composite with every source active.

[See the seven editable studies and their controls](preview-24.md).

## Stir a wake and switch its source

Start with [Night Swim](../examples/Night%20Swim.vessel). Its three musical wakes share a sky with a fourth wake for touch. A full-range Frequency Band fades in the music layers. With no music, drag through the water to stir it. Use **Audio → Test bands** to try the musical layers without capture. Press **E** for the five pinned controls.

For a simpler cove, connect Plankton straight to Output. For more control, follow Fluid Flow → Agitation → Bioluminescence → Particle Advection → Plankton. The first four nodes have transparent outputs for compositing. A direct wire between water stages passes the simulation settings too. Keep effects after the last water node on a branch. See [controls and limits](preview-23.md).

In Preview 24, a stronger Strike also carries a moving Sweep farther from the rock. To keep the waves rolling between songs, leave Plankton connected and drive Fluid Flow’s Force from the music through a Control with Rest level at zero.

For simultaneous pointer and musical wakes, use a separate unswept Plankton as the Background of a Crossfade below 100%. Feed the musical water into Foreground. Drags follow the background through Add, Screen, Multiply, Difference and the selected Switcher slot, including its saved camera. Alpha Over, a full crossfade and image warps keep camera gestures. The signed Preview 23 release requires a direct water view for stirring.

For a sky that stays on the horizon as the camera rotates, connect Time of Day to Plankton’s optional Sky time (lane 3, `sky_time`). A 0–1 signal covers one day. The sun stays low even at noon and disappears behind the ridge at dusk. Connect Beat or an Envelope to Stars (lane 4, `stars`) to brighten the star field independently of the water. Give all Plankton layers the same sky signals. With both inputs disconnected, Plankton retains its moonlit view. Preview 23 ignores these two new links and drops them on save.

Agent Work, Tool Calls, Output Tokens and Attention have two independent choices. Set `detail` to 0 for both clients, 1 for Codex or 2 for Claude. Set `machine` to 0 for All Macs, 1 for This Mac, or 2–9 for A–H. Use a separate signal node per source if each machine should drive its own effect. Only people using the editor can [add a Mac](agent-activity.md#connect-another-mac) or start a link. A board references a slot, never an SSH destination.

Try these `vessel_render_frame` arguments on [Relay](../examples/inputs/Relay.vessel). To check isolation, swap the two machine numbers and compare the result with `{"time":0.4,"simulate":{}}`. Both should show the same untriggered sweep.

```json
{
  "time": 0.4,
  "simulate": {
    "agent_macs": [
      {"machine": 2, "tools": 1},
      {"machine": 1, "tokens": 1}
    ]
  }
}
```

## Play a set with MIDI

Open [Crossfade](../examples/Crossfade.vessel) in Preview 22 or later. The grouped Mixer has a Composite in Crossfade mode (`detail=5`). Texture A connects to lane 0, texture B to lane 1. A MIDI CC signal passes through a Control to the mix amount in lane 2. Preserve the Control and its wiring when replacing either scene. Read the actual mappings with `vessel_get_graph` first.

```json
{
  "time": 1.2,
  "simulate": {
    "midi": [
      { "channel": 7, "cc": 31, "value": 0.37 },
      { "channel": 7, "cc": 23, "value": 0.19 },
      { "channel": 8, "note": 0, "value": 1 }
    ],
    "midi_age": 0.29
  }
}
```

These are arguments for `vessel_render_frame`. Also accepted by `vessel_preview_patch` alongside the patch arguments. Vary CC 31 from 0 to 1 and leave CC 23 fixed. Remove the note to see the background. Set `benchmark:true` to time both branches together with one hit.

Pass up to 64 unique messages. Each uses a channel from 1–16 (default 1), a CC from 0–119 **or** a note from 0–127, and a level from 0–1 quantized to MIDI values. Note velocity zero means release. `midi_age` is the age of the strikes in seconds, from 0 to 30. Omitted inputs in a simulation are quiet. An ordinary preview without simulation uses the manual faders. Neither preview grants MIDI access or reads attached devices. A user can [enable input or learn controls](preview-22.md) on the live board.

## Measure a draft before accepting it

Use `vessel_get_guide` with topic `performance`. For a baseline call `vessel_render_frame` with `{"time":0,"simulate":{},"benchmark":true}`. Then call `vessel_preview_patch` on an existing draft, replacing both identifiers below with your own.

```json
{"base_revision":12,"from_preview":2,"time":0,"simulate":{},"benchmark":true}
```

The PNG still shows the requested instant. The text result includes `benchmark.gpu` with `median_ms`, `p95_ms`, `over_60hz`, resolution and frame count. Vessel renders 20 warmup frames and 180 measured frames across eight seconds of scene time. The input levels stay fixed and histories start empty. The GPU sweep runs in the local MCP process and shares the Mac’s GPU with the editor. It stops after eight seconds of GPU work. Only request it for Output, separately from `review`. Reusing a preview ID does not repeat a benchmark unless you opt in again.

Compare one change per run, on the same Mac and at the same input levels. Check the PNG with quiet and peak inputs. The entire frame has 16.67 ms at 60 Hz, including work outside the Metal scene. For the live graph, `vessel_get_diagnostics.performance` reports the last 180 scene times or fewer, including preview filtering, plus editor submissions per second. The window resets on edits, display resolution changes and pauses. A file or inactive board can return null. Neither metric measures physical display refresh.

From Preview 20, read `preview_quality`, `power_saving` and `performance.gpu.width` and `height` alongside the live timing. The default Auto mode can reduce the resolution of the moving picture while keeping the geometry, materials and antialiasing. A change of working size starts a new sample. Full locks the working picture to 1728 × 1080. Eco and Auto in Low Power Mode target 30 fps. Compare the same size, mode and view. The independent benchmark, agent stills and saved graph are unaffected.

For a [volume](volumes.md) scene, `benchmark.volumes` gives the number of active layers, the layers using temporal reconstruction and the ray grid dimensions. The shadow switch reports mesh shadows. Volume self-shadowing stays active. Inspect a moving preview as well as the independent stills.

For local files use `vessel benchmark --json path.vessel`. Without a name the CLI prints one JSON object per built-in scene. `--no-msaa` and `--no-shadows` help isolate costs without writing the project.

## Make a change

Start with `vessel_get_graph`. Replace `12` with the returned revision. Send these arguments to **`vessel_preview_patch`** to see a rotating copper torus. The `clear` operation runs on the preview copy. Committing this example would **replace the entire graph**.

```json
{
  "base_revision": 12,
  "time": 1,
  "arrange": true,
  "ops": [
    { "op": "clear" },
    { "op": "add_node", "id": 0, "kind": "Torus" },
    { "op": "add_node", "id": 1, "kind": "Set Material" },
    { "op": "add_node", "id": 2, "kind": "Transform Geometry" },
    { "op": "add_node", "id": 3, "kind": "Render" },
    { "op": "add_node", "id": 4, "kind": "Output" },
    { "op": "set_param", "id": 0, "parameter": "tube", "value": 0.31 },
    { "op": "set_param", "id": 1, "parameter": "colour", "hex": "#D98054" },
    { "op": "set_param", "id": 1, "parameter": "metallic", "value": 0.74 },
    { "op": "set_param", "id": 2, "parameter": "spin", "value": 1 },
    { "op": "connect", "source": 0, "id": 1 },
    { "op": "connect", "source": 1, "id": 2 },
    { "op": "connect", "source": 2, "id": 3 },
    { "op": "connect", "source": 3, "id": 4 }
  ]
}
```

Inspect the image. A successful preview returns a PNG and a text record such as `{"preview_id":1,"base_revision":12,"operations":14}`. Use the IDs in the actual response. Previewing leaves the revision, playhead, undo history and file untouched. `vessel_render_frame` always shows the committed graph.

### Iterate on a preview

The stdio process keeps the last eight successful proposals for this one connection. Each entry holds the operations and layout choice only. Supply the same `base_revision` and a `from_preview` ID. Omit `ops` to rerender at another time, or append a short list of changes. To start over send a full batch without `from_preview`.

```json
{
  "base_revision": 12,
  "from_preview": 1,
  "ops": [
    { "op": "set_param", "id": 1, "parameter": "colour", "hex": "BA2034" },
    { "op": "set_group", "group": {
      "id": 1, "name": "Enamel", "members": [0, 1], "collapsed": true,
      "ports": [
        { "node": 1, "lane": 2, "label": "Finish" },
        { "node": 1, "lane": 5, "label": "Ring" }
      ]
    } }
  ],
  "view": "board",
  "arrange": true
}
```

For example, if this returns preview 2, send `{"base_revision":12,"from_preview":2,"time":2,"review":true}` to `vessel_preview_patch` in a live session with `can_review: true`. Each call validates the full proposal against the current revision. Reconnecting clears the history. Invalid or expired IDs fail without changing the board. File sessions cannot offer a review.

### Inspect an image

Both image tools accept `view: "output"` (default) and `view: "board"` (1920 × 1200). Output normally returns 864 × 540. An Aspect Ratio node produces a centered crop of that image. For example, 1:1 gives 540 × 540 and 9:16 gives 304 × 540. The editor’s Fit and Fill modes only affect the view.

Read `vessel_get_guide` with `topic="layout"`. Use a left-to-right run into Output, stack parallel sources in socket order and put longer leads above or below busy branches. Leave 150–210 units between card edges and 104–140 between rows. For a tall bundle, start with 220 across. On an existing board leave both coordinates off a new node for automatic placement near its neighbours. Supply both to place it yourself.

A board preview includes a `layout` report. `close_pairs` counts card pairs with gaps below 112 horizontally and 80 vertically at once. Treat it as a spacing suggestion. `near_cards` counts cables skimming another card. `crossings` and `returns` flag intersecting paths and backward runs. Below 32% zoom the editor uses compact tiles. If the graph feels small, fold a run of operations before tightening every gap. Use the card bounds, fit percentage and issues to check overlaps, obstructed cables and long labels. Text hints estimate available space. Inspect the actual board PNG too. At most 96 cards, 192 cables and eight issues are inspected or reported before `truncated` signals a partial result. Try `arrange: true` on new boards. On an existing board, use `arrange: false` to preserve the artist’s layout.

The optional `simulate` object replaces live levels for this frame. Compare `{"time":0.72,"simulate":{"bass":0}}` and `{"time":0.72,"simulate":{"bass":1}}` on Spectrum. Omitted levels in a simulation are zero. The clock defaults to 17:00. Simulated inputs, `time`, `view` and `review` never carry over to another request.

- Numbers from 0 to 1 are valid for `cpu`, `gpu`, `ram`, `audio`, `microphone`, `bass`, `mid`, `treble`, `beat`, `typing`, `cursor_x`, `cursor_y`, `cursor_speed`, `cursor_acceleration`, `github`, `data`, `work`, `tools`, `tokens` and `attention`.
- `spectrum` takes exactly 12 levels in order from low to high. Without it, each broad band supplies four bins. Synthetic agent levels apply to either client. Top-level agent levels reach This Mac and All Macs.
- For [per-machine levels](#stir-a-wake-and-switch-its-source), supply `agent_macs` instead of top-level `work`, `tools`, `tokens` or `attention`. Use each machine 1–9 at most once. All Macs takes the highest synthetic level in each channel. Live activity combines the underlying counts before scaling.

### Illustrations and pointer inputs

Call `vessel_get_guide` with `{"topic":"illustrations"}` for a complete skyline and string of lights. Preview those operations on an empty board first. On an existing board, request `vessel_get_graph`. The `graph.artwork` array gives local IDs, basenames, formats and SVG layer names. The original image bytes are omitted. Extracted path points and rendered frames are visible to an authorized agent.

For example, on the bundled After Hours board, the following **individual operations** reuse artwork already in the file. Verify IDs against the current graph before editing. The first example assumes a new SVG Layer with ID 75. The second copies the original cord into the existing SVG Path, which would replace any hand edits to that curve.

```json
[
  { "op": "set_artwork", "id": 75, "asset": 1, "layer": 2 },
  { "op": "set_path", "id": 6, "asset": 1, "layer": 12, "contour": 0 }
]
```

Supply exactly one of `asset` and `artwork`. Inline input uses `{"name":"Sky.svg","svg":"<svg …>…</svg>"}` or `{"name":"Moon.png","png_base64":"…"}`. Filesystem paths are rejected. SVG layer 0 means all artwork. Layer numbers index the returned `layers` list. Use `set_path` with `path` alone for explicit normalized Bézier points. Include an initial anchor followed by triples of outgoing handle, incoming handle and next anchor. See [format limits](illustrations.md#format-limits).

For the [Night Shift board](illustrations.md#drive-it-from-another-display), compare `{"time":2,"simulate":{"cursor_x":0.2,"cursor_y":0.1}}` against the same time with only `cursor_x` increased to 1. Test `cursor_speed` and `cursor_acceleration` separately. Only the user can enable the cursor. Live desktop position and motion are excluded from MCP readings, including pinned controls.

### Preview the weather

Open [Weather](../examples/Weather.vessel) and call `vessel_render_frame` at `time=18.70`. Hold `simulate.gpu` at 0.08 and change `simulate.cpu` from 0.1 to 0.9. The cloud grows. Keep CPU at 0.9 and raise GPU to 0.91 to see a lightning strike. Set Storm’s `detail` to 0 to keep rain without flashes.

`simulate.gpu` is a 0–1 input representing load across the device. The GPU Load meter shows the raw reading. The signal stays at zero up to Floor (`detail`, 0–95%) and rises to 1 at full load before Sensitivity. `benchmark.gpu` measures the scene’s own render time. Still frames start without temporal history. Evaluate **Smooth** and **Smooth Motion** in live playback as well.

### Preview a microphone

Open a copy of [Echo Ridge](reference/Echo-Ridge.vessel). Call `vessel_render_frame` with `{"time":22.4,"simulate":{"hour":17,"cpu":0.25,"microphone":0}}`, then change only `microphone` to `0.7`. The disc grows while the ridge holds its shape. Repeat at midnight for the moon.

`microphone` sets the Microphone node’s level. Set `audio` for system playback. Set `bass`, `mid`, `treble`, `beat` or `spectrum` separately when testing an analyzer. A single loudness number contains no frequency information. The same controls work in `vessel_preview_patch`. Neither tool starts capture. Live mic levels and mic-derived analysis are excluded from agent frames and pinned readouts.

### Preview a local hour

Use `time` for animation seconds and `simulate.hour` for the clock. In [Alpenglow](../examples/Alpenglow.vessel), try `{"time":22.4,"simulate":{"hour":6.5,"cpu":0.25}}` for 06:30, then change just `hour` to 12 or 21. Both image tools accept a decimal hour from 0 up to, but excluding, 24. Simulating a frame leaves the saved board and the system clock untouched.

**Time of Day** outputs the fraction of the local day since midnight. Its `value` of 1440 follows the Mac in the live editor. A file session or a simulation without an hour uses 17:00 for reproducibility. A fixed `value` from 0 to 1439 holds that minute even when a simulated hour is supplied. To restore the live clock, set it back to 1440.

### Direct editing

To commit the saved result, send `{"base_revision":12,"from_preview":2}` to `vessel_apply_patch` in the same client. Replace both numbers with the returned IDs. Omit `ops` and `arrange`. Alternatively send the complete operations and layout choice with the current revision. Never include simulation or frame arguments. If the user reverted the work, stop. Do not replay the edit.

Check the MCP result’s `isError` field and read its text before continuing. A failed operation rejects the whole batch. After a revision conflict, timeout or disconnection, read the graph again, reconcile the changes and preview the revised batch. A timed-out commit may already have landed.

| Operation | Arguments |
| --- | --- |
| `add_node` | Unused integer `id`, catalogue `kind`, optional canvas `x` and `y` together. Optionally supply one initial parameter using the `set_param` fields. A Control accepts `label` and starts pinned. A new Output becomes active. |
| `set_label` | Rename a Control with its `id` and a `label` of 1–24 characters. Use `set_param` on `detail` for its Rest level, in percent. |
| `remove_node` | Node `id`. Also removes wires connected to that node. |
| `connect` | `source` node, destination `id`, input `lane` (default 0). Replaces a previous link on that lane. |
| `disconnect` | Destination `id` and input `lane` (default 0). |
| `set_param` | `id`, `parameter` (default `value`), and one of `value`, `hex` or `enabled` according to the setting's `input`. For [Output framing](#lock-framing-for-a-deliberate-single-view), use `enabled` and optionally a Switcher texture `lane`. |
| `set_layout` | `id`, `x` and `y` in canvas coordinates. |
| `set_note` | A Note node's `id` and a `note` object with both `title` and `text`. Replaces both fields. |
| `set_output` | The `id` of the Output to activate. |
| `set_group` | `group` with integer `id` (1–65535), `members` (at least two IDs on creation), optional `name`, `collapsed` and ordered `ports`. Omitted ports are inferred on creation. Lane 2 exposes a numeric control, lane 5 an output. |
| `ungroup` | `group` containing only its `id`. Keeps the member nodes and their wires. |
| `set_artwork` | Target an SVG Layer or Image with `id`. Use a board-local `asset` or inline `artwork`. An SVG accepts a `layer` index. |
| `set_path` | Target an SVG Path with `id`. Supply an editable `path` or extract from SVG artwork with `layer` and `contour`. |
| `clear` or `preset` | First operation only. Both replace the graph. For `preset`, pass a `kind` from `vessel_list_presets`. |

Use raw whole numbers for `value`, `detail` and `preview`. A Spiral Points value of 100 means 50,000 points. A Noise Texture value of 30 means 3.0. Rotation uses degrees, spin uses turns in eight seconds, and Output's `z` is log₂ zoom. `set_layout` moves a node on the board. `set_param` with `x`, `y` or `z` changes geometry or the camera. Including a node without coordinates automatically arranges the graph unless the batch specifies `"arrange": false`.

For **Instance on Points**, lane 0 takes points, 1 takes a prototype, 2 takes scale, 3 takes rotation, and 4 takes selection. Use `vessel_describe_node` for other kinds. The `wires` in `vessel_get_graph` already use these lane numbers.

**Map Range** takes a signed field. Its `detail` is the percent scale at −1 and `value` is the percent scale at +1. The endpoints can run in either direction. Missing settings have the defaults from `vessel_describe_node`.

**Exposure + Gamma** takes exposure in hundredths of an EV with a 400 offset. Set `value` to 400 for 0 EV or 500 for +1 EV. Set `detail` to 100 for a gamma of 1.0. **Blur** and **Chromatic Aberration** use pixels, and **Vignette** uses percent.

### Explain a patch on the canvas

Use a Note to point out a gesture or explain one surprising connection. Position it beside the branch it describes. A Note has no sockets, takes no part in evaluation and appears in board renders only. On an empty patch the following operation can be the first entry in `ops`. On an existing board choose an unused ID.

```json
{"op":"add_node","kind":"Note","id":0,"x":40,"y":16,"note":{"title":"Follow the kick","text":"Follow Bass to the fins. Each kick opens a gap."}}
```

To revise it, send `{"op":"set_note","id":0,"note":{"title":"Follow the kick","text":"Turn up Bass lift to push the fins apart."}}` with the current base revision. Keep each field on one line without control characters. The heading accepts up to 96 UTF-8 bytes and the paragraph up to 480. The editor wraps the paragraph on the card.

## Current limits

- An entire stdio message or expanded preview can use up to 8 MiB. Each patch accepts 1–512 operations after expansion, IDs 0–4095, up to 512 occupied nodes and up to 12 active compositing passes. The renderer also checks the active scene against its geometry and field budgets.
- Incomplete graphs are valid while editing. Use diagnostics to find missing inputs. A frame requires a renderable active Output and Metal on the Mac.
- A frame uses the current playhead or zero for a file, unless a time between 0 and 86,400 seconds is supplied. The stdio process renders a fresh snapshot. Feedback and CPU/RAM history start empty. Trim Curve has no past audio samples in a snapshot. In **Test bands** mode the synthetic envelopes follow the requested time. File snapshots use default signals unless you provide `simulate`.
- Live readings can change between preview and commit. A preview can use connected, enabled sources. Adding a wire never starts a device. Private samples are filtered before they leave the editor.
