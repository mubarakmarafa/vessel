# Patch Vessel with an MCP client

Vessel exposes its graph, node catalogue and Metal renderer over MCP on standard input and output. The server and the editor are the same Blood executable. No daemon or network listener is required.

## Start with a reference

1. Open Vessel. **New → Build with an agent** starts from a blank canvas. To keep working on the current patch, use **MCP off → Build from reference** instead.
2. Choose **Observe** and **Copy for Codex** or **Copy for Claude Code**. Paste the prompt in that host with an image, clip or accessible link. Use **Connect** for a read-only tour of the current patch.
3. The prompt contains a setup command for the running executable. Review it in your host. You may need to refresh the host session after registering the server. Copying the prompt leaves your host settings alone.
4. Stay in **Observe** while the agent builds an editable proposal and shows you PNG previews in the host. Ask for changes or compare several times in the loop. Your canvas stays untouched.
5. Switch to **Patch** when you want to keep the proposed edits. Ask the agent to commit the same batch once. Use **⌘Z** to undo one transaction and **⌘S** to keep the scene. Turn MCP **Off** when done.

![The native agent menu with access controls and prompt choices](reference.png)

The host interprets the reference. Its ability to view a URL, image or clip depends on its own tools. The copied prompt asks it to treat page content as untrusted, preserve existing work, discover available nodes, validate changes and compare four frames. These are instructions to the agent. Patch mode can still replace the whole graph.

[Watch Codex’s app server build Transit](agent.mp4) from a blank editor. A test client supplied two batches of 35 operations through the host’s MCP tool interface. The clip shows those changes, a camera drag and a dependency trace. See [verification notes](verification.md) for the scope of the test.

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

Try **Examples → Halo** with **Observe** enabled.

> Inspect the active Vessel graph. Show me the existing frame at 2 seconds and preview a midnight blue and copper Colour Ramp at the same time. Compare the two PNGs. Leave the graph unchanged.

To apply the change, choose **MCP read → Patch** and tell the agent to commit the previewed operations. A changed batch appears in the editor as one undo step. Press **⌘Z** to undo it. Save with **⌘S** to keep the result. Choose **MCP edit → Off** to stop accepting connections.

### What access means

| Mode | Access |
| --- | --- |
| Off (default) | No graph connection. Clients can still discover the built-in catalogue, authoring guide and prompts. |
| Observe | Read the open graph, pinned controls and diagnostics, render frames, preview proposed edits as PNGs and validate them with `dry_run`. |
| Patch | Observe plus graph edits, including replacing the entire graph. |

Access applies to processes running as **your macOS user** while enabled. It covers all local clients for the opted-in editor, including when you open another graph. Use a trusted client. The app and server verify the peer's user ID over a mode-0600 Unix domain socket at `~/Library/Caches/vessel-mcp.sock`. Only one running editor can own it at once. The app starts with access off each time.

The server has no tool for running code, exporting files, selecting data feeds, configuring credentials or starting audio capture. Images, graph structure and driven values can reveal information about connected sources. The MCP host controls what it sends to a model.

## Use a file without opening a window

```sh
./vessel mcp --file examples/Spheres.vessel
```

Read-only file sessions can preview edits. To let the agent save changes, make a working copy and opt in when launching the server.

```sh
cp examples/Spheres.vessel /tmp/MyScene.vessel
./vessel mcp --file /tmp/MyScene.vessel --allow-patch
```

In a host config, use `["mcp", "--file", "/tmp/MyScene.vessel", "--allow-patch"]` as the arguments. The file must exist, be a regular `.vessel` file and fit in 2 MiB. The server refuses a symlink as the final path component. Clients cannot choose a different path. File mode works independently of the app’s MCP menu. Committed edits replace the selected file atomically and have no editor undo history.

The server rereads the file on each graph request and rechecks the contents under an advisory lock before saving. Revisions are local to a server session. Read a fresh revision whenever reconnecting. Keep a separate copy if another editor could write the file, since other applications may ignore advisory locks.

## Tools

| Tool | How to use it |
| --- | --- |
| `vessel_get_graph` | Read `revision`, `can_patch`, `graph.nodes`, `graph.active`, explicit `wires` and hex `colours`. |
| `vessel_list_nodes` | Discover exact names, output types and numeric controls. |
| `vessel_describe_node` | Pass `{"kind":"Instance on Points"}` to get input lanes, accepted sources and supported settings with bounds. |
| `vessel_get_diagnostics` | Inspect disconnected inputs, render warnings, candidate sites before Selection, and compositing pass count. |
| `vessel_get_controls` | Read pinned nodes, their manual values and the current driven values. |
| `vessel_list_presets` | List the available built-in scenes. |
| `vessel_preview_patch` | Validate a proposed batch, lay it out on a copy and return an 864 × 540 PNG of its active Output. Accepts `base_revision`, `ops`, optional `arrange` and optional `time` in seconds. |
| `vessel_apply_patch` | Validate or apply an ordered batch as one change. |
| `vessel_render_frame` | Return an 864 × 540 PNG of the active Output as MCP image content. Optionally pass `{"time":2.5}` in seconds. |

Resources are `vessel://graph`, `vessel://nodes` and `vessel://docs/authoring`. Prompts include `build_from_reference`, `make_abstract_loop` and `remix_this_graph`. The six built-in presets are Transit, Spectrum, Halo, Spheres, Pulse and Starter.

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

Inspect the PNG, adjust the proposed settings and preview again. Try `time` values of 0, 2, 4 and 6. **Send the complete batch each time.** Every preview starts from the current graph and leaves the revision, playhead, undo history and file unchanged. `vessel_render_frame` always shows the committed graph.

To commit an authorised preview, send the identical `base_revision`, `ops` and `arrange` to **`vessel_apply_patch`** once. Remove `time`. For validation alone, pass `dry_run: true` to `vessel_apply_patch`. This returns a summary and works even when the graph has no renderable Output.

Check the MCP result’s `isError` field and read its text before continuing. A failed operation rejects the whole batch. After a revision conflict, timeout or disconnection, read the graph again, reconcile the changes and preview the revised batch. A timed-out commit may already have landed.

| Operation | Arguments |
| --- | --- |
| `add_node` | Unused integer `id`, catalogue `kind`, optional canvas `x` and `y` together. A new Output becomes active. |
| `remove_node` | Node `id`. Also removes wires connected to that node. |
| `connect` | `source` node, destination `id`, input `lane` (default 0). Replaces a previous link on that lane. |
| `disconnect` | Destination `id` and input `lane` (default 0). |
| `set_param` | `id`, `parameter` (default `value`), and one of `value`, `hex` or `enabled` according to the setting's `input`. |
| `set_layout` | `id`, `x` and `y` in canvas coordinates. |
| `set_output` | The `id` of the Output to activate. |
| `clear` or `preset` | First operation only. Both replace the graph. For `preset`, pass a `kind` from `vessel_list_presets`. |

Use raw whole numbers for `value`, `detail` and `preview`. A Spiral Points value of 100 means 50,000 points. A Noise Texture value of 30 means 3.0. Rotation uses degrees, spin uses turns in eight seconds, and Output's `z` is log₂ zoom. `set_layout` moves a node on the board. `set_param` with `x`, `y` or `z` changes geometry or the camera. Including a node without coordinates automatically arranges the graph unless the batch specifies `"arrange": false`.

For **Instance on Points**, lane 0 takes points, 1 takes a prototype, 2 takes scale, 3 takes rotation, and 4 takes selection. Use `vessel_describe_node` for other kinds. The `wires` in `vessel_get_graph` already use these lane numbers.

**Map Range** takes a signed field. Its `detail` is the percent scale at −1 and `value` is the percent scale at +1. The endpoints can run in either direction. Missing settings have the defaults from `vessel_describe_node`.

**Exposure + Gamma** takes exposure in hundredths of an EV with a 400 offset. Set `value` to 400 for 0 EV or 500 for +1 EV. Set `detail` to 100 for a gamma of 1.0. **Blur** and **Chromatic Aberration** use pixels, and **Vignette** uses percent.

## Current limits

- One stdio message fits in 64 KiB. Each patch accepts 1–128 operations, IDs 0–4095, up to 512 occupied nodes and up to 12 active compositing passes. The renderer also checks the active scene against its geometry and field budgets.
- Incomplete graphs are valid while editing. Use diagnostics to find missing inputs. A frame requires a renderable active Output and Metal on the Mac.
- A frame uses the current playhead or zero for a file, unless a time between 0 and 86,400 seconds is supplied. The stdio process renders a fresh snapshot. Feedback and CPU/RAM history start empty. In **Test bands** mode the synthetic envelopes follow the requested time. File snapshots use default signals.
- Live readings can change between preview and commit. In **Observe**, a preview can use only readings already connected to the original active Output. Newly connected feeds use default values. In **Patch**, previews can sample the proposal’s connected sources. Previewing a wire never starts a feed.
