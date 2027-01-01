# Preview 23 · Night Swim

[![A bright wake curls around a rock. The sky and the water beyond the cove stay dark.](night-swim.jpg)](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.23/Night-Swim.mp4)

[Watch the wake](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.23/Night-Swim.mp4) · [Download the board](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.23/Night-Swim.vessel) · [Open the graph source](../examples/Night%20Swim.vessel)

Open **Examples → Visuals → Night Swim**. Move a finger across the trackpad while dragging through the foreground water. Stop and watch the wake drift around the rock. Tap a second time in the same spot, then give it a moment to recover and try again.

## Play it

- **Touch.** A tap makes a ring. A drag pushes a current. Release and the automatic sweep gives the wake 1.75 seconds to drift before taking over. Disconnect the LFO for a cove that waits for your hand or a signal. Try it in Output, Present or the detached window.
- **Sound.** Choose **Test bands** to rehearse without granting audio access. Bass starts rings, and treble brightens the sparks. Turn on system audio to play music into the board. A MIDI Note can replace Bass.
- **Controls.** Press **E** to change Force, Sensitivity, Afterglow and Sparks. Raise Sensitivity for a light touch. Turn down Afterglow if the next movement obscures the previous one.

## Take it apart

For the shortest path, put **Plankton** straight into **Output**. Expand **Current** and **Living light** in Night Swim to see the five stages.

| Stage | Try driving | What reaches Output |
| --- | --- | --- |
| Fluid Flow | A saw LFO into Sweep, or a pad into Strike | Direction and strength of the flow |
| Agitation | A Control into Sensitivity | A mask of movement and steep ripples |
| Bioluminescence | A slow oscillator into Afterglow | A flash that drifts and fades |
| Particle Advection | Treble into Shimmer | Individual sparks carried by the current |
| Plankton | An envelope into Glow | The full cove, with rocks and reflections |

Connect the stages directly in the order above. You can skip stages. A water-to-water wire carries settings into one simulation. Each of the first four stages can also send a transparent image into Composite. For example, use Bioluminescence over a dark illustration. Put colour or blur **after** the last water stage on that branch. Each distinct image branch can cost another simulation.

Sweep travels around a closed path from 0 to 1. Strike fires at 48% and rearms below 20%, so holding a note makes one splash. The output editor maps contact to a horizontal water surface. A composite or a warp can put the water in more than one place. In that case the mouse controls the view and the input sockets still work. This is a surface simulation in a fixed shoreline scene. It does not simulate arbitrary objects splashing into a 3D fluid.

## Two Macs, one tide

Open [Relay](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.23/Relay.vessel), a separate [remix](../examples/inputs/Relay.vessel), and choose **☰ → Agent activity → Try demo**. Tool Calls from Mac A make rings. Output Tokens from This Mac light the sparks. Unplug the LFO to isolate the events. Select **All Macs** on either node to pool that type of activity.

The demo needs no connection. For a live board, [link a sender](agent-activity.md#connect-another-mac). Only the receiver needs a board open. The [machine selector](mcp.md#stir-a-wake-and-switch-its-source) is also available to agents. Names and login details stay out of the file.

## Inside the water

The [Blood host](../tide_metal.blood) advances the simulation at 60 fixed steps per second on Metal. [Waves](../tide_waves.blood) and a pressure-projected current agitate the [cell population](../tide_life.blood). A burst consumes the local reserve of light. The current carries the afterglow downstream as the reserve replenishes. The camera sees a [reflected sky and refracted seabed](../tide_optics.blood) through the moving surface. Contacts supply motion to the solver. There is no light attached to the pointer.

The surface, current and light use independent grids of 768², 224² and 640². The particle pool has 256² slots. The renderer keeps those textures on the GPU as the preview changes size. Unrelated boards can start without compiling the water shaders or decoding the coast. Gallery previews and MCP stills have separate water histories. A saved board keeps the wiring and settings. Reopening it starts fresh. For a still, Vessel replays up to two seconds of wired motion with fixed input levels. It cannot replay a past hand gesture.

## What we measured

These runs used the signed Preview 23 app on an M4 Mac mini running macOS 27.2.1. The cove follows its automatic sweep with audio off.

- In the open editor, five separate windows of 180 frames at 960 × 600 measured 59.89–60.08 submissions per second. The median GPU time per window ranged from 6.32 to 6.71 ms. No sampled GPU frame took longer than 16.67 ms. Submission rate counts frames the editor sent to the window. The display can present a different number.
- At 1728 × 1080, three runs of `vessel benchmark "Night Swim" --json` measured 13.03–14.31 ms median and 16.40–17.23 ms at the 95th percentile. Of 540 frames, 30 exceeded 16.67 ms. The benchmark packs eight seconds into 180 samples and can advance several simulation steps per frame. It excludes editor UI.
- The [15-second clip](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.23/Night-Swim.mp4) is a separate 60-step-per-second render with scripted input. The same gesture sequence in a development build, timed without video capture, measured 11.18 ms median and 15.29 ms at the 95th percentile after warmup. Two of 875 samples exceeded 16.67 ms.

For agent activity, two independent senders over loopback SSH and a local source reported overlapping session IDs. The receiver counted three tool calls, 176 tokens and one waiting session. Disconnecting one sender cleared its readings without losing the others. This test used isolated home directories in the test harness on one machine. A second physical Mac and a real network were outside this test. On Relay, swapping two simulated Mac assignments at time 0.4 gave the same image as silence. Restoring them changed the rings and sparks separately.

## Credits

The water shaders and packed shoreline are adapted from [Glowing Plankton](https://github.com/Aureliengmz/Glowing-plankton/tree/c324005acc6c01a8ce7f3bfbf085be79a236331f), © 2027 Lumaris. The [MIT notice](plankton-license.txt) ships with the app and standalone players. The [upstream credits](https://github.com/Aureliengmz/Glowing-plankton/tree/c324005acc6c01a8ce7f3bfbf085be79a236331f#readme) identify Coast Rocks 05, Coast Land Rocks 02, Boulder 01, Ganges River Pebbles and Rogland Clear Night from [Poly Haven](https://polyhaven.com) under CC0. Vessel runs the scene with embedded Metal shaders in Blood.
