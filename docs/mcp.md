# Patch Vessel with an MCP client

Vessel exposes its graph, node catalogue and Metal renderer over MCP on standard input and output. The server and the editor are the same Blood executable. No daemon or network listener is required.

## Start with a reference

1. On a fresh board use **⌘N → Build with an agent**. For a starting point, hover over a tile in **Examples** and choose **Remix ↗** or highlight the tile and press **⌥Return**. For an open file press **⌘K**. Tab and Shift-Tab move between options. Return selects one.
2. Choose **Observe**. Under **Copy a prompt**, choose **Build** for a new idea, **Remix** to edit the current board or **Inspect** for a walkthrough. Copy for Codex or Claude Code and paste in your host with a reference or a description. Opening the gallery or copying text never changes access.
3. Review the setup command in the host. It uses an absolute path to the running executable. You may need to refresh the host after registering the server. Copying a prompt leaves your host settings alone.
4. After you copy a Build or Remix prompt, **Waiting for agent** appears. The first draft opens automatically. Click **×** to cancel the wait. **Back to live** or **Esc** returns to your board and keeps you there through later previews. Use **Watch build** to return to the draft, or **View edit** when it is ready. **Replay** redraws the latest graph. Inspect and prompts copied outside Vessel do not arm this switch.
5. Once the agent submits a complete proposal and it finishes drawing, choose **Accept edit** right there. A replacement is labelled **Replace board**. For a closer look choose **Compare**, then switch between **Current** and **Proposed** and between **Graph** and **Output**. You can also adjust the layout or discard it there.
6. Acceptance takes one undo step. You can stay in **Observe** the whole time. Local edits invalidate the proposal. Turn MCP **Off** when finished.

In Preview 7 and later the editor keeps a checkpoint of an existing board when you accept an agent edit or a live Patch client commits one. Preview requests leave the project untouched. Press **⌘J → Versions → Before agent edit → Open as copy** to recover the earlier graph. For an independent starting point, duplicate the board *before* asking for edits. File-mode clients should work on an explicit copy. [Try a voice-driven remix with Codex](preview-7.md#voice-and-controls).

![A woven scene proposed by Claude Code in the native review window](review.png)

The host interprets the reference. Its ability to view a link, image or clip depends on its own tools. Vessel receives graph operations. The copied prompt asks the agent to treat content from a page as untrusted, preserve your existing work and compare several frames. Always review the resulting graph. The app can hold one pending proposal. Opening the comparison locks that proposal against another edit until you leave the screen.

[See the real Codex and Claude Code trials](reference/README.md), including the starting images and editable results. [The earlier Transit clip](agent.mp4) shows a test client sending two fixed batches through Codex’s app server.

## Teach the host

The copied prompt points the agent at the installed version of Vessel. It can ask for the library one section at a time, check the real socket names and limits, render a board, then use the layout report to correct overlaps and unreadable labels. See [the Alpenglow walkthrough](remix.md) for a complete example.

For repeat sessions, install the optional [Vessel Graphs skill](../skills/vessel-graphs/SKILL.md). The same folder ships in `Vessel.app/Contents/Resources/skills/vessel-graphs` and as [a zip](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.4/vessel-graphs.zip). Put the entire `vessel-graphs` folder inside [Codex’s `~/.agents/skills/`](https://developers.openai.com/codex/skills/) or [Claude Code’s `~/.claude/skills/`](https://code.claude.com/docs/en/skills). This adds graph authoring instructions. MCP registration and app access stay separate.

## Watch the graph take shape

Each successful, changed preview can reveal new nodes and draw their connections in dependency order. Vessel can only show operations the host has sent. To show a work in progress, send an initial branch with `view: "board"` even before wiring Output. Use the returned `preview_id` as `from_preview` and append the next branch. Changing just the time or test inputs keeps existing cards in place. A single complete batch also plays as a sequence.

The moving draft is a separate view. **Accept edit** is available for a complete proposal submitted with `review: true`. A preview by itself never writes the document. Applying a fully assembled draft keeps its nodes in place. With direct Patch access the editor commits the entire batch at once, then animates the change. You can start editing immediately or undo the whole batch with ⌘Z.

To give an agent a frozen snapshot for a standalone app or live wallpaper, see [Players](players.md). That handoff works with MCP access off.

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

Try **Examples → Spectrum** with **Observe** enabled.

> Inspect the active Vessel graph. Show me the existing frame at 2 seconds and preview a midnight blue and copper Colour Ramp at the same time. Compare the two PNGs. Leave the graph unchanged.

To accept the change locally, ask the client to send its last preview with `review: true`. To authorize direct changes instead, choose **MCP read → Patch** and tell the agent to commit the approved operations once. Press **⌘Z** to undo and **⌘S** to save a file. **MCP edit → Off** closes access.

### What access means

| Mode | Access |
| --- | --- |
| Off (default) | No graph connection. Clients can still discover the built-in catalogue, authoring guide and prompts. |
| Observe | Read the open graph, pinned controls and diagnostics, render frames, offer proposed edits for local review, preview them as PNGs and validate them with `dry_run`. |
| Patch | Observe plus graph edits, including replacing the entire graph. |

Access applies to processes running as **your macOS user** while enabled. It covers all local clients for the opted-in editor, including when you open another graph. Use a trusted client. The app and server verify the peer's user ID over a mode-0600 Unix domain socket at `~/Library/Caches/vessel-mcp.sock`. Only one running editor can own it at once. The app starts with access off each time.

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

In a host config, use `["mcp", "--file", "/tmp/MyScene.vessel", "--allow-patch"]` as the arguments. The file must exist, be a regular `.vessel` file and fit in 2 MiB. The server refuses a symlink as the final path component. Clients cannot choose a different path. File mode works independently of the app’s MCP menu. Committed edits replace the selected file atomically and have no editor undo history.

The server rereads the file on each graph request and rechecks the contents under an advisory lock before saving. Revisions are local to a server session. Read a fresh revision whenever reconnecting. Keep a separate copy if another editor could write the file, since other applications may ignore advisory locks.

## Tools

| Tool | How to use it |
| --- | --- |
| `vessel_get_graph` | Read `revision`, `can_patch`, `can_review`, `graph.groups`, `graph.nodes`, `graph.active`, explicit `wires` and hex `colours`. |
| `vessel_get_guide` | Use `topic` with `start`, `remix`, `layout`, `colour`, `performance`, `illustrations`, `trim`, `volumes`, `beads` or `trails`. The last five include worked patches. |
| `vessel_list_nodes` | Discover the 112 kinds, outputs and numeric controls. Supply `section` from the guide to include usage tips. |
| `vessel_describe_node` | Pass `{"kind":"Instance on Points"}` to get input lanes, accepted sources and supported settings with bounds. |
| `vessel_get_diagnostics` | Inspect disconnected inputs, render warnings, candidate sites before Selection, compositing pass count and recent live timing. |
| `vessel_get_controls` | Read pinned nodes, their manual values and the current driven values. |
| `vessel_list_presets` | Read the thirteen gallery names under `presets`. Each entry under `examples` includes the scene idea, source and named controls. |
| `vessel_preview_patch` | Stage edits on a copy and return a PNG plus `preview_id`. Use `from_preview` to adjust it and `review` for an in-app proposal. |
| `vessel_apply_patch` | Validate or apply an ordered batch as one change. |
| `vessel_render_frame` | Render the committed graph at an optional `time` in seconds. Takes the same `view`, `benchmark` and `simulate` options as a preview. |

Resources are `vessel://graph`, `vessel://nodes` and `vessel://docs/authoring`. Prompts include `build_from_reference`, `make_abstract_loop` and `remix_this_graph`.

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

## Measure a draft before accepting it

Use `vessel_get_guide` with topic `performance`. For a baseline call `vessel_render_frame` with `{"time":0,"simulate":{},"benchmark":true}`. Then call `vessel_preview_patch` on an existing draft, replacing both identifiers below with your own.

```json
{"base_revision":12,"from_preview":2,"time":0,"simulate":{},"benchmark":true}
```

The PNG still shows the requested instant. The text result includes `benchmark.gpu` with `median_ms`, `p95_ms`, `over_60hz`, resolution and frame count. Vessel renders 20 warmup frames and 180 measured frames across eight seconds of scene time. The input levels stay fixed and histories start empty. The GPU sweep runs in the local MCP process and shares the Mac’s GPU with the editor. It stops after eight seconds of GPU work. Only request it for Output, separately from `review`. Reusing a preview ID does not repeat a benchmark unless you opt in again.

Compare one change per run, on the same Mac and at the same input levels. Check the PNG with quiet and peak inputs. The entire frame has 16.67 ms at 60 Hz, including work outside the Metal scene. For the live graph, `vessel_get_diagnostics.performance` reports the last 180 scene times or fewer, including preview filtering, plus editor submissions per second. The window resets on edits, display resolution changes and pauses. A file or inactive board can return null. Neither metric measures physical display refresh.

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

A board preview includes a `layout` report. Use the card bounds, fit percentage and issues to check overlaps, obstructed cables and long labels. Text hints estimate available space. Inspect the actual board PNG too. At most 96 cards, 192 cables and eight issues are inspected or reported before `truncated` signals a partial result. Try `arrange: true` on new boards. On an existing board, use `arrange: false` and place additions explicitly to preserve the artist’s layout.

The optional `simulate` object replaces live levels for this frame. Compare `{"time":0.72,"simulate":{"bass":0}}` and `{"time":0.72,"simulate":{"bass":1}}` on Spectrum. Omitted levels in a simulation are zero. The clock defaults to 17:00. Simulated inputs, `time`, `view` and `review` never carry over to another request.

- Numbers from 0 to 1 are valid for `cpu`, `ram`, `audio`, `microphone`, `bass`, `mid`, `treble`, `beat`, `typing`, `cursor_x`, `cursor_y`, `cursor_speed`, `cursor_acceleration`, `github`, `data`, `work`, `tools`, `tokens` and `attention`.
- `spectrum` takes exactly 12 levels in order from low to high. Without it, each broad band supplies four bins. Synthetic agent levels apply to any host selection.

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

### Preview a microphone

Open a copy of [Echo Ridge](reference/Echo-Ridge.vessel). Call `vessel_render_frame` with `{"time":22.4,"simulate":{"hour":17,"cpu":0.25,"microphone":0}}`, then change only `microphone` to `0.7`. The disc grows while the ridge holds its shape. Repeat at midnight for the moon.

`microphone` sets the Microphone node’s level. Set `audio` for system playback. Set `bass`, `mid`, `treble`, `beat` or `spectrum` separately when testing an analyzer. A single loudness number contains no frequency information. The same controls work in `vessel_preview_patch`. Neither tool starts capture. Live mic levels and mic-derived analysis are excluded from agent frames and pinned readouts.

### Preview a local hour

Use `time` for animation seconds and `simulate.hour` for the clock. In [Alpenglow](../examples/Alpenglow.vessel), try `{"time":22.4,"simulate":{"hour":6.5,"cpu":0.25}}` for 06:30, then change just `hour` to 12 or 21. Both image tools accept a decimal hour from 0 up to, but excluding, 24. Simulating a frame leaves the saved board and the system clock untouched.

**Time of Day** outputs the fraction of the local day since midnight. Its `value` of 1440 follows the Mac in the live editor. A file session or a simulation without an hour uses 17:00 for reproducibility. A fixed `value` from 0 to 1439 holds that minute even when a simulated hour is supplied. To restore the live clock, set it back to 1440.

### Direct editing

To commit an authorised preview, send the original `base_revision`, the **complete flattened `ops`** and final `arrange` to **`vessel_apply_patch`** once. Omit `from_preview`, `time`, `view`, `review` and `simulate`. Never apply an edit again after the user has accepted it locally. For validation alone, pass `dry_run: true` to `vessel_apply_patch`. This returns a summary and works even when the graph has no renderable Output.

Check the MCP result’s `isError` field and read its text before continuing. A failed operation rejects the whole batch. After a revision conflict, timeout or disconnection, read the graph again, reconcile the changes and preview the revised batch. A timed-out commit may already have landed.

| Operation | Arguments |
| --- | --- |
| `add_node` | Unused integer `id`, catalogue `kind`, optional canvas `x` and `y` together. Optionally supply one initial parameter using the `set_param` fields. A Control accepts `label` and starts pinned. A new Output becomes active. |
| `set_label` | Rename a Control with its `id` and a `label` of 1–24 characters. Use `set_param` on `detail` for its Rest level, in percent. |
| `remove_node` | Node `id`. Also removes wires connected to that node. |
| `connect` | `source` node, destination `id`, input `lane` (default 0). Replaces a previous link on that lane. |
| `disconnect` | Destination `id` and input `lane` (default 0). |
| `set_param` | `id`, `parameter` (default `value`), and one of `value`, `hex` or `enabled` according to the setting's `input`. |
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
- Live readings can change between preview and commit. In **Observe**, a preview can use only readings already connected to the original active Output. Newly connected feeds use default values. In **Patch**, previews can sample the proposal’s connected sources. Previewing a wire never starts a feed.
