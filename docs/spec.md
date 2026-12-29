# Vessel — spec v0.1

**Status:** Draft, for discussion. No build authorised yet.
**Date:** 2026-12-29
**Name:** Vessel (chosen by Moby, 2026-12-29)
**One-liner:** A small, open-source, node-based geometry pipeline for abstract motion graphics — Blender Geometry Nodes' fields and instancing, Max/MSP and TouchDesigner's live patching, written entirely in Blood, and patchable by agents over MCP.

> Geometry flows through vessels. Built with Blood.

---

## 1. Why this, why now

Blood (Anomaly/OpenCode's systems language) went public on 2026-12-22 and is having a genuine moment: 20,000+ GitHub stars and eight pre-alpha releases (v0.0.19 → v0.0.26) in its first week, with breaking changes between releases and no compatibility promise before 1.0. That moment is the distribution strategy — but only for something that ships *during* it. A six-month general-purpose node environment misses the window and spends its life chasing breaking compiler changes.

So Vessel is deliberately small, beautiful, and opinionated:

- **Not a TouchDesigner clone.** No operator families, no cooking textures as the mental model, no 600-node library.
- **Not Blender.** No mesh topology, booleans, subdivision, sculpting, or 3D suite around it.
- **Not a shader toy.** The graph is the program; code is an escape hatch, not the entry point.

The bet: the magic of Geometry Nodes is not "nodes" — it is **fields** (a recipe evaluated per-point) plus **instancing** (things stay instances until render). Twelve good boxes with those two ideas produce more visual power than a hundred boxes without them. Vessel takes that core, makes it live and performable like Max/TouchDesigner, wraps it in a modern editor, and adds the thing none of them have: **agents as first-class patchers via MCP**.

### The three differentiators

1. **Fields + instancing, live.** Points flow, fields bend them, things get instanced on them, time and audio push everything around — at 60fps, while you patch.
2. **Every Blood function is a node.** Write a Blood function with typed inputs and it appears in the palette. Blood's fast incremental checking and declared effects (`needs` / `fails`) become a product feature: custom nodes are native, typed, and sandboxed by their effect declarations. "Written in Blood" stops being marketing and becomes the extension model.
3. **MCP-native.** Your agent can read the graph, patch it transactionally, render a frame, *look at it*, and iterate. The graph file is readable, diffable text, so humans and agents edit the same artifact. A prompt like "make me a breathing spiral of ribbons, teal on black, looping in 8 seconds" should visibly build itself in the editor.

### Who it's for

- Motion designers and creative coders who love Geometry Nodes but want live output and faster iteration.
- Live-visual performers who find TouchDesigner powerful but dated and heavy.
- Agent-first builders who want a visual medium their agents can actually operate and see.
- Blood-curious developers looking for a real, visual, open-source Blood codebase to learn from and contribute nodes to.

### Who it's not for (v1)

- VFX / film pipelines, mesh modelling, CAD, game-engine scenes.
- Anyone needing stability guarantees. Vessel pins a Blood version and says so on the tin.

---

## 2. Principles

1. **Ship the hero loop, not the node count.** v1 is judged on one demo loop you'd post, not on library size.
2. **Fewer menus, fewer clicks.** Search-to-add, drag-to-connect, scrub-anything. Authored things (your nodes, your groups, your presets) are first-class; ingredients stay ingredients.
3. **Visual fidelity is correctness.** The preview is the product. If it doesn't look expensive, it isn't done — feedback, bloom, grain, and colour are core, not polish.
4. **The graph is text.** Human- and agent-readable, diffable, version-controllable. No binary project files, ever.
5. **Agents patch in the open.** Agent edits are visible, attributed, highlighted, and undoable. No silent mutation of a human's graph.
6. **Pin Blood, upgrade deliberately.** One pinned toolchain version per release; upgrades are scheduled work with `blood rewrite`, not ambient breakage.
7. **Pure by default.** Nodes declare their effects. A node that touches disk, network, or clock says so in its signature — and the editor shows it.

---

## 3. Core model

### 3.1 Types that flow through ports

| Type | Meaning | Port colour (proposed) |
|---|---|---|
| `Geometry` | Points, curves, instances, and named attributes | Green (Geometry Nodes homage) |
| `Field<T>` | A lazy recipe evaluated per element of a domain | Diamond socket, colour of `T` |
| `Float` / `Int` / `Bool` | Scalars (also signals when time-varying) | Grey / blue / pink |
| `Vec2` / `Vec3` / `Colour` | Vectors and colour | Purple / indigo / yellow |
| `Signal` | A time series: LFO, audio band, MIDI CC, envelope | Orange |
| `Texture` | Rendered image, for feedback and post | Teal |

Rules:

- A `Field<Float>` input accepts a plain `Float` (broadcast) — the Geometry Nodes trick that makes graphs forgiving.
- Implicit conversions are few, visible, and documented: scalar → field, float → vec (splat), signal → float (sample now). Nothing else converts silently.
- Type errors are shown on the wire and node, never as a crash or a modal. The rest of the graph keeps rendering.

### 3.2 Geometry

Vessel geometry is intentionally narrow:

- **Points** — position + attributes. The primary domain.
- **Curves** — polylines with per-point attributes; render as lines or ribbons.
- **Instances** — a reference to a small piece of geometry (dot, quad, line segment, ribbon segment, low-poly primitive) plus per-instance transform and attributes. Instances are *never* realised into points unless a node explicitly asks.
- **Attributes** — named, typed (`Float`, `Vec3`, `Colour`, `Bool`), living on a domain: point, curve, or instance. Built-ins: `position`, `index`, `id` (stable across frames), `age` (for trails/particles).

Explicitly out of scope for v1: faces/meshes, topology operations, booleans, remeshing, UVs, text geometry. If a visual needs a surface, it is made of points, curves, ribbons, or instances — which is most abstract motion graphics anyway.

### 3.3 Fields

A field is a function from element context (position, index, id, attributes, time) to a value, evaluated lazily by the node that consumes it, over that node's domain. Field nodes (noise, math, ramps, attribute reads) compose without materialising arrays until a geometry node samples them.

This is the core abstraction and the main thing to get right in the evaluator. Fields are also where custom Blood nodes shine: a custom field node is just a Blood function `(ctx) -> Float`.

### 3.4 Time, signals, determinism

- Time is an explicit input to the graph (`Time` node: seconds, beats, phase), not a hidden global. Scrubbing time re-evaluates deterministically.
- Every stochastic node takes a `seed`. Same graph + same time + same seed = same frame. This is what makes agent iteration and video export sane.
- Signals (LFO, audio analysis, MIDI, OSC later) sample into floats/fields at frame time.
- **Feedback and simulation are explicit zones**, not hidden state: a `Feedback` node (previous frame's texture/geometry) and later a `Simulate` zone (state carried frame to frame, with reset). Cycles in the graph are errors except through these nodes.

### 3.5 Evaluation

- Pull-based from the `Output` node, with dirty-propagation: changing a parameter re-evaluates only downstream work.
- Per-frame budget awareness: the editor shows per-node cook time and total frame time; a node that blows the budget is badged, not fatal.
- Errors are values: a failing node renders its last good output (or empty geometry) and shows its diagnostic inline. The show goes on — this matters for live use and for agents mid-patch.
- Evaluation is a pure function of (graph, time, seed, signal snapshot, feedback state), which is what allows headless rendering for MCP and export to share the exact code path with the live preview.

---

## 4. Node library

### 4.1 v1 core (the twelve-box promise, plus essentials)

**Sources**
- `Grid Points`, `Spiral Points`, `Random Points` (seeded), `Curve` (line / circle / custom points)

**Fields**
- `Noise` (value/simplex, 2D/3D, fbm octaves), `Math` (add/multiply/sin/pow…), `Map Range`, `Colour Ramp`, `Attribute` (read), `Position` / `Index` / `ID`

**Geometry**
- `Set Position` (displace by field), `Transform` (translate/rotate/scale by field), `Twist / Bend`, `Delete by Field`, `Store Attribute`, `Join Geometry`

**Instancing**
- `Instance on Points` (dot, quad, segment, ribbon, cube, custom geometry input), `Scale by Field`, `Rotate by Field`

**Motion**
- `Time`, `LFO`, `Audio In` (level + bands; see §8), `Envelope / ADSR` (triggered), `Trail` (history → curves)

**Render / compositing**
- `Camera` (2D-first with 3D orbit), `Render` (points/curves/instances → texture, plus optional depth/ID passes), `Feedback`, `Output`, and the compositing set in §4.2

**Utility**
- `Group` (subgraph as a reusable node, exposed inputs), `Reroute`, `Comment / Frame`, `Value` sliders, `Preset` controls

That's ~25 geometry/motion nodes, but a stunning loop should need about eight of them. The example gallery (§10) proves it.

### 4.2 Compositing nodes (from Blender's compositor)

Blender splits Geometry Nodes and the Compositor into separate editors. Vessel keeps **one graph**: a `Render` node is the bridge from `Geometry` to `Texture`, and everything downstream of it is compositing. That means an agent (or human) patches geometry and post in one place, feedback can loop a composited texture back into the next frame, and a `Group` can package "geometry + grade" as one reusable node. Texture ports are teal; compositing nodes only accept textures, scalars, and colours, so the type system keeps the two halves honest.

v1 compositing set, cherry-picked from Blender's compositor for abstract motion graphics (not the full catalogue — no keying, tracking, or Cryptomatte):

- **Combine:** `Alpha Over`, `Mix` (blend modes: add, screen, multiply, overlay, difference), `Set Alpha`
- **Colour:** `Colour Balance` (lift/gamma/gain), `RGB Curves`, `Hue / Saturation / Value`, `Exposure + Gamma`, `Invert`, `Colour Ramp` (texture version)
- **Filter / creative:** `Blur` (gaussian), `Glare` (bloom / fog glow / streaks — Blender's Glare is the reference for "expensive" glow), `Kuwahara` (painterly smoothing), `Posterize`, `Pixelate`, `Dilate / Erode`
- **Distort:** `Lens Distortion` (with dispersion/chromatic aberration), `Displace` (by noise texture), `Transform` (translate/rotate/scale), `Flip / Mirror` (kaleidoscope potential), `Crop`
- **Camera feel:** `Grain`, `Vignette`, `Chromatic Aberration` (if not folded into Lens Distortion)
- **Masks & channels:** `Ellipse / Box Mask`, `Separate / Combine Channels`, `ID Mask` (using the Render node's ID pass)

Every compositing node is a GPU pass (§8): a fullscreen shader over half-float textures, resolution-independent, with a live thumbnail in the editor. Parameters accept signals, so audio can drive glare threshold or lens distortion exactly like it drives geometry. The `Render` node's extra passes (depth, instance ID, attribute-as-colour) are Vessel's equivalent of Blender's Render Layers — they let compositing react to the geometry, e.g. depth-based blur or per-instance colour grading.

### 4.3 Fast follows (v1.1+)

- `SDF` shapes and `Raymarch` preview, `Shader` node (WGSL fragment, typed uniforms from ports)
- Particle simulation zone (emit, forces, curl noise), `Curve to Ribbon` widths, text points
- MIDI / OSC input, Syphon/NDI output (macOS), multi-output
- Image/video input as texture and as point attribute source

### 4.4 Custom nodes in Blood

The escape hatch and the headline feature:

```blood
// Illustrative syntax — to be validated against pinned Blood.
@node(name: "Curl Drift", category: "Fields")
fn curl_drift(ctx: FieldCtx, strength: Float, scale: Float) -> Vec3 {
    // pure: no needs clause, so it can touch nothing but its inputs
}
```

- Signature → ports. Parameter types map to port types; defaults and ranges come from annotations.
- **Effects are the sandbox.** A node with no `needs` is pure. A node declaring `needs { std.sys.Fs }` shows a disk badge in the editor and requires user approval to run (see §6.4). This is a genuinely better extension story than Max externals or TouchDesigner DATs, and it only exists because of Blood.
- Desired UX: edit the `.blood` file, node hot-reloads into the running graph, parameters keep their values, errors show on the node. *Mechanism is an open spike question* (§11, M0): candidates are compiling custom nodes to WebAssembly modules the app loads, or a rebuild-and-relaunch loop fast enough to feel live. Vessel must not promise hot reload until M0 answers this.
- Custom nodes live in the project folder (`nodes/*.blood`) and travel with the graph; sharing a graph shares its nodes, with their effect badges visible before first run.

---

## 5. Editor

**Decision (Moby, 2026-12-29): native Mac-first.** Vessel is a fun, open-source project, so it optimises for the platform Moby lives on rather than for reach. Written in Blood on `pkg/ui`, which draws native windows directly on the GPU — Metal on macOS 15+, Vulkan/wgpu on Linux. Vessel v1 targets macOS on Apple Silicon only; Linux is a possible fast follow if the renderer stays portable (§8), and Windows stays experimental, matching Blood's own posture.

Why Mac-first is the right call for v1:

- **It's where the moment is.** Blood's macOS arm64 target is its most-tested path, `pkg/ui`'s Metal host is its reference implementation, and Moby's own machines (MacBook + Mac mini) are the first test bench. Shipping on the platform we can dogfood daily beats shipping everywhere badly.
- **The creative-tool ecosystem is Mac-shaped.** Syphon, CoreAudio, ProRes export, and the TouchDesigner/Max audience's laptops all point the same way.
- **One platform = one renderer path to make gorgeous.** Frame pacing, colour management, and GPU quirks differ per OS; v1 spends that budget on look and feel instead.
- **Portability is preserved by architecture, not by launch scope.** The graph engine is pure Blood with no platform calls; only the shell (window, input, audio, file dialogs) and the GPU backend are platform-specific. Linux later is a shell + backend job, not a rewrite — as long as shaders are written portably (§8).

Layout: node canvas left/centre, live preview right (or full-bleed behind a translucent canvas — a "perform" toggle), inspector for the selected node, transport bar (play/pause, time scrub, loop length, BPM, record/export).

Interaction requirements:

- **Search-to-add** (`Tab` or double-click canvas): fuzzy palette with node previews; recent and authored nodes first.
- **Drag from a port** shows only compatible targets; dropping on empty canvas opens the palette filtered to compatible nodes.
- **Scrub everything:** every numeric parameter is a drag-scrubber with fine/coarse modifiers; sliders where ranges are known.
- **Node previews:** geometry nodes show a tiny live thumbnail; field nodes show a gradient/heatmap strip. You should be able to read the graph's story without clicking anything.
- **Exposed controls:** any parameter can be promoted to a performance panel (and to MCP, §6) — the difference between a patch and an instrument.
- **Undo/redo** over the whole graph, including agent edits (each agent transaction is one undo step).
- **Auto-layout** that agents can invoke and humans can undo; agent-placed nodes arrive laid out, never stacked at origin.
- **Design language:** dark, tactile, precise. Squircle nodes, soft wires with type colours, springy motion on connect/patch events, generous type. It should look like a designer's instrument, not a DAW from 2009. Visual references: Blender's node editor clarity, cables.gl's friendliness, Teenage Engineering's restraint.

Accessibility note: BloodKit-style custom rendering previously showed gaps (ASCII-only text, no IME/a11y). `pkg/ui` claims layout, text, controls, keyboard and screen-reader support — M0 must verify text input, keyboard-only patching, and screen-reader behaviour before the editor commits to it. Keyboard-first patching is a feature, not a fallback.

---

## 6. MCP: agents patch Vessel

This is a headline feature, not an integration afterthought. Folks should be able to point their agent (Claude, Codex, OpenCode, chu…) at Vessel and make things with it, live, in the open.

### 6.1 Shape

- `vessel mcp` runs an MCP server over **stdio** (the transport every agent host speaks), built on Blood's own `pkg/mcp` core, which already implements tools/resources/prompts over stdio for one client.
- The MCP process talks to the running Vessel app over a local socket, so agent edits appear live in the editor. If no app is running, `vessel mcp --file graph.vessel` works headlessly against the file (rendering included).
- Streamable HTTP transport is a later addition, loopback-only with a token, for hosts that prefer it. Never exposed beyond localhost by default.
- Setup is one line in the README per host, plus a "Copy MCP config" button in the app. If setup takes more than a minute, it's a bug.

### 6.2 Tools

Read / inspect:

- `vessel_get_graph` — full graph as structured data (nodes, wires, params, layout), with a `revision` number.
- `vessel_list_nodes` / `vessel_describe_node` — the catalogue: ports, types, params, ranges, docs, example usage. Agents should never have to guess a node exists.
- `vessel_explain_graph` — a prose/structured summary of what the current graph does, for the agent's own orientation.
- `vessel_get_diagnostics` — node errors, type mismatches, cook times, frame budget.
- `vessel_list_presets`, `vessel_get_controls` — exposed performance controls and their current values.

Edit (all transactional, see §6.3):

- `vessel_apply_patch` — the main tool: a batch of operations (add/remove node, connect/disconnect, set params, set layout, add comment) applied atomically, with `dry_run` validation that returns errors without touching the graph.
- Convenience wrappers agents reach for naturally: `vessel_add_node`, `vessel_connect`, `vessel_set_param`, `vessel_set_control`.
- `vessel_instantiate_preset` — drop a known-good subgraph in as a starting point ("breathing spiral", "audio bars", "feedback tunnel").

See / render (the iteration loop):

- `vessel_render_frame` — renders at a given time/seed/resolution and returns a PNG the agent can look at. **This is the tool that makes agent patching real** instead of blind.
- `vessel_render_sequence` — a strip of frames across a loop, for judging motion from stills.
- `vessel_export` — PNG sequence / MP4 / GIF to a user-approved path (see permissions).

Code:

- `vessel_create_custom_node` — submit Blood source for a new node; Vessel type-checks it with the pinned compiler, reports diagnostics, and (on success) adds it to the palette. Effect declarations are surfaced to the user before it can run.

Resources and prompts:

- Resources: `vessel://graph`, `vessel://nodes` (catalogue), `vessel://frame/current`, `vessel://docs/authoring` (the agent guide: node semantics, patch format, taste notes).
- Prompts: `make_abstract_loop`, `make_audio_reactive`, `remix_this_graph`, `explain_and_improve` — curated starting points so a first-time agent succeeds without reading the whole spec.

### 6.3 Transaction and concurrency rules

- Every edit carries the `revision` it was based on. If the human (or another agent) changed the graph since, the patch is rejected with the current revision and a diff summary — never silently merged over someone's work.
- A patch either applies completely or not at all. Partial graphs are how agents lose trust.
- Agent edits are highlighted in the canvas (a brief glow + "patched by ⟨agent⟩" entry in an activity strip) and are single undo steps.
- Rate and size limits: max nodes per patch, max total nodes, cook-time budget. An agent cannot accidentally (or maliciously) build a graph that melts the machine; over-budget graphs render at reduced quality with a diagnostic instead of hanging.

### 6.4 Permissions

Three scopes, granted in the app, revocable any time:

1. **Observe** — read graph, render frames. Default for a new connection.
2. **Patch** — edit the graph and controls. Granted per session or per agent.
3. **Execute / export** — run custom Blood nodes with effects, write files, export video. Always an explicit approval in the app, showing exactly what will run/write. A custom node asking for filesystem or network access shows its `needs` clause in plain language.

This mirrors the principle from the rest of Moby's stack: agents propose in the open, humans approve the consequential bits, and nothing consequential happens silently.

### 6.5 The agent loop we design for

1. Human: "Make me a slow, breathing field of teal ribbons that loops every 8 seconds."
2. Agent reads the catalogue + authoring guide, applies a patch, nodes appear laid out in the editor.
3. Agent renders frames at t=0, 2, 4, 6, looks at them, adjusts noise scale and ramp.
4. Human watches it happen, grabs a slider mid-flight, tweaks the hue. Agent sees the new revision next patch.
5. Human: "Export that." Agent requests export; human approves; MP4 lands.

If that loop feels magical, Vessel has a reason to exist beyond the Blood moment. If it feels like remote-controlling a GUI, we've failed — the tools above are designed so the agent works at graph level, never pixel level.

---

## 7. File format

- `.vessel` files are JSON (Blood has first-class JSON via `@derive`), pretty-printed, stable key order, stable node IDs. Diffs should read like a patch description, not noise.
- Header carries `vessel_version`, `blood_version` (pinned toolchain), and `graph_revision` semantics.
- Layout (node positions, comments, frames) is in the file but separate from semantics; auto-layout can regenerate it without touching the graph.
- Assets and custom nodes are referenced relative to the project folder. A project is a folder: `graph.vessel`, `nodes/*.blood`, `assets/`, `exports/`.
- Example (abbreviated):

```json
{
  "vessel_version": "0.1",
  "blood_version": "0.0.26",
  "nodes": [
    { "id": "points", "type": "SpiralPoints", "params": { "count": 4000, "turns": 6 } },
    { "id": "noise",  "type": "NoiseField",   "params": { "scale": 1.8, "speed": 0.2 } },
    { "id": "drift",  "type": "SetPosition",  "params": { "amount": 0.35 } },
    { "id": "inst",   "type": "InstanceOnPoints", "params": { "shape": "ribbon" } },
    { "id": "out",    "type": "Output",       "params": {} }
  ],
  "wires": [
    { "from": "points.geometry", "to": "drift.geometry" },
    { "from": "noise.field",     "to": "drift.offset" },
    { "from": "drift.geometry",  "to": "inst.geometry" },
    { "from": "inst.geometry",   "to": "out.geometry" }
  ]
}
```

The MCP patch format is the same vocabulary as the file format. One mental model for humans, agents, and git.

---

## 8. Rendering, audio, export

- **Renderer:** custom GPU renderer in Blood, instancing-first. Points as sprites/quads, curves as ribbon geometry, instances as instanced draws. Feedback via render-to-texture ping-pong. The compositing chain (§4.2) runs as fullscreen GPU passes over the rendered texture.
- **GPU acceleration, end to end.** Yes — the visualisations are GPU-accelerated at every stage, not just final drawing:
  1. **Field evaluation on GPU.** Per-point/per-instance fields (noise, displacement, scale/rotation by field, colour ramps) compile to compute/vertex shader work over attribute buffers, so 50k instances bending through a noise field cost GPU time, not CPU time. The CPU graph engine decides *what* to evaluate and uploads parameters; it does not loop over points per frame. (Custom Blood field nodes are the exception until their GPU story is spiked — they may evaluate on CPU with a visible cook-time badge.)
  2. **Instanced drawing.** One draw call per instance shape, transforms and colours from GPU buffers. No per-instance CPU work.
  3. **Compositing passes.** Each compositing node is a fullscreen fragment/compute pass over half-float (HDR, linear) textures, ping-ponged without CPU readback. Glare/blur use mip chains, so they're cheap at preview resolution.
  4. **Feedback** stays on GPU as texture ping-pong; trails never round-trip through system memory.
  5. **Preview scaling.** The editor preview renders at a selectable fraction of output resolution (100% / 50% / 25%) so heavy graphs stay interactive while patching; export always renders full-res offline.
- **Shader portability decision (M0):** write shaders in WGSL via Blood's `pkg/gpu` / wgpu path (Metal underneath on macOS, Vulkan on Linux later), or go direct Metal via FFI for maximum Mac performance and control. WGSL-first is recommended: Blood's gpu package already exposes compute pipelines, buffers, and WGSL shaders, and it keeps the Linux/web door open. Direct Metal is the fallback if M0 shows wgpu overhead or missing features (e.g. headless device access is still an open Blood issue). Either way, "written in Blood" holds: shaders are data the Blood program owns, and any native shim stays minimal and disclosed.
- **Performance target (to validate in M0):** 50k instances at 60fps on an M-series MacBook, editor included, with a three-node compositing chain (Glare + Lens Distortion + Grain) on top. BloodKit's Metal demo reportedly did 20k particles at 59fps, so this is ambitious but not fantasy. If M0 misses, the target drops before the scope grows.
- **Audio in:** microphone/line input with FFT bands and level as signals (v1 if cheap, else v1.1 — open decision). Audio *synthesis* (Max-style) is explicitly out; Vessel is a visual instrument that listens.
- **Export:** PNG sequence and MP4 (via system encoder), GIF for sharing. Deterministic offline rendering at fixed timestep — exports are frame-perfect loops, which live tools often fumble.
- **Live output (later):** fullscreen second display first; Syphon/NDI after.

---

## 9. Architecture

```
┌─────────────────────────────────────────────────┐
│ Vessel app (Blood, pkg/ui)                      │
│  Editor canvas · Preview · Inspector · Transport│
├─────────────────────────────────────────────────┤
│ Graph engine (Blood, pure)                      │
│  Types · Fields · Evaluator · Diagnostics       │
│  Deterministic: f(graph, time, seed, signals)   │
├──────────────┬──────────────────┬───────────────┤
│ GPU renderer │ Custom nodes     │ MCP server    │
│ instancing,  │ Blood source →   │ pkg/mcp stdio │
│ feedback,    │ checked, sand-   │ + local socket│
│ post         │ boxed by effects │ to running app│
└──────────────┴──────────────────┴───────────────┘
        ▲                                   ▲
   .vessel files (JSON)              Agents (any MCP host)
```

- The graph engine is pure and UI-free, so the app, the MCP server, the CLI, and tests all share it. `vessel render graph.vessel --time 2.0 --out frame.png` works with no window.
- CLI parity: `vessel new`, `vessel check`, `vessel render`, `vessel export`, `vessel mcp`. Agents that prefer shell over MCP are still first-class.
- Repo layout (proposed): `src/engine/`, `src/editor/`, `src/render/`, `src/mcp/`, `nodes/` (built-in node definitions), `examples/` (gallery graphs), `docs/` (including the agent authoring guide).
- Testing: golden-frame tests (render example graphs at fixed times, compare images), graph-format round-trip tests, MCP tool contract tests, and property tests on the evaluator (Blood ships property testing — use it, it's part of the story).

---

## 10. Open source and launch

- **Licence:** MIT, matching Blood.
- **Repo public from the first hero GIF**, not from feature completeness. The Blood moment rewards visible momentum: a README with a looping visual, a "built with Blood, patchable by your agent" pitch, and one-command run instructions.
- **Example gallery** in-repo: 6–10 small graphs, each a postable loop, each with the prompt that an agent used (or could use) to make it. The gallery is the documentation people actually read.
- **Node contributions** are the community surface: a node is a Blood function + docs + example. Review bar is taste + cook budget, not ceremony.
- **Blood version policy** stated in the README: pinned version, upgrade cadence, and a note that Vessel tracks a pre-alpha language on purpose.
- Name checks before launch: GitHub org/repo availability, trademark sanity, and collision with existing "Vessel" creative tools.

---

## 11. Milestones

**M0 — Feasibility spike (days, not weeks).** Answer, with running code and numbers:
- Can `pkg/ui` host a custom-drawn node canvas + live preview at 60fps? Text input, keyboard, screen reader?
- Can the renderer draw 50k instances + feedback + a compositing chain (Glare, Lens Distortion, Grain) at 60fps on M-series, with fields evaluated on GPU?
- WGSL via `pkg/gpu`/wgpu vs direct Metal FFI: which path gives instancing + compute + render-to-texture without fighting the toolchain?
- Custom node mechanism: WASM modules, dynamic loading, or rebuild loop? How fast is edit → visible?
- Does `pkg/mcp` stdio work end-to-end with a real agent host (Claude Code / Codex / OpenCode)?
- *Kill criteria:* if canvas+preview can't hold 60fps, or custom nodes can't reload in under ~2s, rethink before building the editor.

**M1 — Engine + renderer, hardcoded graph.** Types, fields, evaluator, the v1 node set, deterministic render, PNG export, CLI. No editor; graphs are hand-written JSON. Exit: the hero loop renders from a file.

**M2 — Editor.** Canvas, palette, inspector, transport, undo, presets, exposed controls, auto-layout. Exit: Moby can patch the hero loop from scratch, live, without touching JSON — and it feels good.

**M3 — MCP.** Tools/resources/prompts per §6, permissions UI, agent activity strip, authoring guide. Exit: the §6.5 loop works with at least two different agent hosts, unscripted.

**M4 — Launch.** Example gallery, README with GIFs, MCP config copy-button, export polish, public repo announcement riding the Blood moment. Exit: a stranger can install, run an example, connect their agent, and make something in 10 minutes.

Audio-in, shader node, simulation zone, Syphon/NDI, HTTP transport, and the web/WASM viewer are post-launch, in that rough order, driven by what people actually make.

---

## 12. Risks and counterarguments

- **Blood breaks under us.** Eight releases in seven days, no compatibility promise. Mitigation: pin, isolate Blood-version-sensitive code, budget upgrade time, and treat "tracks a pre-alpha language" as part of the project's identity rather than an embarrassment.
- **`pkg/ui` may not be enough** for a dense, custom editor (text editing, IME, a11y, canvas performance). Mitigation: M0 spike with kill criteria; fallback is a thinner editor over the same engine, not a rewrite of the engine.
- **Scope gravity.** Every TouchDesigner user will ask for their favourite operator; every Blender user for meshes. Mitigation: the principles in §2 and a public non-goals list. Vessel wins by being the small beautiful one.
- **Agent patching could be a gimmick** if renders are slow or patches are brittle. Mitigation: render-frame is a first-class tool, patches are transactional with dry-run, and M3's exit test is an unscripted loop with real hosts.
- **Custom-node sandboxing is only as good as Blood's effect checking**, and Blood's ownership checker has documented gaps. Mitigation: effect badges + approval for anything beyond pure; never market Vessel as a security boundary.
- **The moment passes.** If launch slips months, Vessel must stand on the agent-patching idea alone. That idea is strong enough — but let's not test it unnecessarily.

---

## 13. Open decisions for Moby

Decided: **native Mac-first** (Apple Silicon, Metal) — Moby, 2026-12-29. It's a fun open-source project; optimise for joy and dogfooding, not reach.

1. **Audio in v1**, or ship visual-only and add listening in v1.1?
2. **Custom nodes in v1** (headline, but depends on M0) or v1.1 once the editor is loved?
3. **Graph format:** JSON as specced, or a Blood-flavoured text syntax that's prettier to hand-write but needs a parser?
4. **MCP transport:** stdio-only for v1 (recommended), HTTP later — agree?
5. **Name check:** Vessel is the name — any suffix for the repo (`vessel`, `vessel-blood`, `getvessel`)?
6. **Licence:** MIT (recommended, matches Blood) — agree?

---

## Appendix A — Example MCP patch

Agent adds a noise-displaced spiral and renders it, in one transaction:

```json
{
  "tool": "vessel_apply_patch",
  "arguments": {
    "base_revision": 12,
    "operations": [
      { "op": "add_node", "id": "spiral", "type": "SpiralPoints",
        "params": { "count": 6000, "turns": 8 } },
      { "op": "add_node", "id": "noise", "type": "NoiseField",
        "params": { "scale": 2.2, "speed": 0.15 } },
      { "op": "add_node", "id": "drift", "type": "SetPosition",
        "params": { "amount": 0.4 } },
      { "op": "connect", "from": "spiral.geometry", "to": "drift.geometry" },
      { "op": "connect", "from": "noise.field", "to": "drift.offset" },
      { "op": "comment", "text": "breathing spiral — agent draft, tweak me" }
    ]
  }
}
```

Then `vessel_render_frame { "time": 2.0 }` returns a PNG; the agent looks, adjusts `amount`, and patches again at the new revision.

## Appendix B — References

- Blood language: anomalyco/blood (MIT), `pkg/ui` (GPU UI: Metal on macOS, Vulkan/wgpu on Linux), `pkg/mcp` (MCP over stdio), typed effects via `needs` / `fails` / `provide`.
- BloodKit (rastreus) Metal demo: 20,000 particles at 59fps — rendering headroom evidence, and a source of rendering ideas.
- Blender Geometry Nodes: fields, attributes, instancing, zones.
- TouchDesigner / Max/MSP: live patching, performance controls, operator vocabulary.
- cables.gl: friendly browser patching and sharing model.
