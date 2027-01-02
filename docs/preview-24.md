# Preview 24 · Currents

[![A thin ribbon of copper curls into a blue eddy in Ink Bloom.](ink-bloom.jpg)](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.24/Currents.mp4)

[Watch all seven scenes](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.24/Currents.mp4) · [Download the editable boards](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.24/Currents.zip)

Open **Examples → Visuals → Ink Bloom**. Draw a short line across the two colours, then lift your finger. The line curls back on itself as the current carries it downstream. Press **E**, lower **Pigment** and let the last threads drift out of view. Bring it back up to start a fresh collision.

All seven scenes move in silence. **Audio → Test bands** supplies sample music levels without capturing sound. For live input, choose **System audio** or enable **Typing** for Incense. Open the groups to change how the scene responds. Use **Save As** to keep a remix.

## Seven starting points

| Board | What drives it | Try this |
| --- | --- | --- |
| [Ink Bloom](../examples/Ink%20Bloom.vessel) | Bass pushes two jets together. | Turn **Direction** in **Twin jets** and watch where the two colours meet. |
| [Incense](../examples/Incense.vessel) | Keystrokes stir a thin column of smoke. | Drag through the rising thread. Turn up **Curl** and follow the two loose ends. |
| [Caldera](../examples/Caldera.vessel) | CPU load changes vent pressure. | Lower **Heat**, wait for a crust to form, then drag across a plate and turn the heat back up. |
| [Deep End](../examples/Deep%20End.vessel) | An orbiting ball cuts a wake. Bass deepens it. | Change **Spin** on an outer Transform in **Orbit**. Make a second wake by hand. |
| [After Rain](../examples/After%20Rain.vessel) | Bass drives a shower and accents individual drops. | Set **Shower** to zero. Tap the neon reflections between beats. |
| [Last Light](../examples/Last%20Light.vessel) | Bass lifts the swell. | Ease off **Wind**. Open **Sunset** and change **Bearing** to slide the reflection across the water. |
| [Moonwater](../examples/Moonwater.vessel) | Treble lights the current in a mountain river. | Draw along the river. Change **Bends** and **Seed** in **Valley** to cut another channel. |

## Make your own

**A pool with one leak.** Connect **Rainfall → Water Environment → Underwater Light → Water Material → Output**. Set **Basin** to **Pool**. On Rainfall, bring **Spread** to zero and place the drip with **X** and **Z**. Set **Drops / s** to zero and connect **Beat** to **Accent** for a drop on each rising edge. The rings continue to travel after the beat ends.

**A moving object.** Insert **Object Wake** before Rainfall. Wire **Transform Geometry** to **Follow**. Its pivot, scale and heading steer the contact. Raise the object clear of the water to stop pushing it. Auto uses a box for a Cube, a ring for a Torus and a sphere for other shapes. This keeps collision work independent of the mesh's triangle count. Hide the proxy if you only want the wake.

**A glowing river.** Choose **River** on Water Environment. Insert **Agitation → Bioluminescence → Particle Advection** before it. The light lives in the current, so a mark drifts after you release the pointer. Try a different **Basin** to carry the same behaviour into a pool, a puddle, the open ocean or the Night Swim cove.

**Smoke over another scene.** Start with **Fluid Emitter → Smoke Plume**. Select **Clear** for the ground, then use the result as the foreground of a Composite. The same emitter can feed **Ink Diffusion** or **Lava Flow**. For separate moving layers, give each its own simulation node. Keep full-frame post effects downstream of the Composite.

For an agent-built version, ask for [the fluids guide](mcp.md#make-it-rain). It includes a runnable patch for an empty board. Ask the agent to compare the same moment in silence and at full bass, then check a drag and release in playback.

## Turn toward the sunset

[Night Swim in Preview 24](https://github.com/mubarakmarafa/vessel/blob/v0.1.0-preview.24/examples/Night%20Swim.vessel) opens under the stars. [The current board](../examples/Night%20Swim.vessel) opens at dawn with the sky and music already wired. Connect **Time of Day** to **Sky time** on Plankton for a sunset, and **Beat** to **Stars** for extra light. When layering several coves, feed each the same sky signals. The low sun sits behind the hills and the water breaks up its reflection as the camera turns.

Drag water to stir. Drag sky to orbit. On a Switcher, the saved view of the active scene determines where the pointer hits. On a composite, the visible background takes the stroke while the other currents keep responding to their own signals. Strong strikes widen the swimmers' paths. A warp, an Alpha Over stack or a full cut to the foreground can obscure that mapping, so Vessel skips water gestures there.

For a fixed picture, hover over **Output** and click [**Lock framing**](outputs.md#lock-framing). The lock follows the shot through the board, Present, the detached window and a standalone player. It leaves music, authored camera motion, water strokes and controls live. Unlock to continue from the same pose. Existing boards stay free by default.

**Save with Preview 24 or later.** A previous build can discard the new sky connections when it resaves a board.

## How the motion works

The Blood renderer keeps the evolving fields on the GPU. Ink, smoke and lava carry material on a 1024 × 640 grid over a 384 × 240 velocity field. Smoke rises, ink folds and lava cools as it travels. These are two-dimensional flows shaded for depth. Water uses a separate moving surface. A chain of water nodes feeds one simulation, so adding a light or changing the water material preserves the wake.

Choose **Timing & quality → Auto** for live playback. At smaller preview sizes, several simultaneous Plankton layers can share the sky and swell and use smaller wave grids. Each keeps its own contact, current and light history. **Full** favours fine detail. Four live layers can be substantially more expensive than one.

The cove builds on [Glowing Plankton](https://github.com/Aureliengmz/Glowing-plankton) by Lumaris. See [the attribution and licence](plankton-license.txt).

## Performance on an M4 Mac mini

We ran the signed Apple Silicon build on macOS 27.2.1 at 1728 × 1080. To repeat a measurement from the repo, run `./vessel benchmark "Ink Bloom" --json`. Each of three runs per board sampled 180 Metal command buffers after 20 warm-up frames. The test sweeps eight seconds of scene time with fixed inputs. That can advance several simulation ticks per sample.

| Board | Median GPU time across runs | 95th percentile across runs | Frames over 16.67 ms |
| --- | ---: | ---: | ---: |
| Ink Bloom | 8.28–8.35 ms | 10.74–11.18 ms | 0 / 540 |
| Incense | 4.80–5.91 ms | 8.55–9.25 ms | 0 / 540 |
| Caldera | 10.50–10.84 ms | 13.21–14.71 ms | 2 / 540 |
| Deep End | 11.58–12.46 ms | 15.96–16.92 ms | 22 / 540 |
| After Rain | 12.55–13.44 ms | 16.42–17.32 ms | 34 / 540 |
| Last Light | 7.20–7.59 ms | 16.13–17.82 ms | 29 / 540 |
| Moonwater | 6.52–6.55 ms | 9.28–9.62 ms | 0 / 540 |
| Night Swim | 16.48–17.31 ms | 20.89–23.63 ms | 282 / 540 |

A 60 Hz display has 16.67 ms per refresh. These numbers cover the GPU work for the picture. The window, input and editor also need time. Use the timing panel on your Mac while moving the pointer and playing the inputs you intend to use.

The silent film above uses the seven editable boards, simulated inputs and a scripted river stroke. The renderer advanced at 60 ticks per second and recorded every other frame.
