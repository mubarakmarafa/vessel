# Vessel Preview 18 · Live editing

Put on a song, grab the railway and bend it while the train is moving.

[Download for Mac](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.18/Vessel-macOS-arm64.zip) · [Watch the 17-second walkthrough](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.18/Live-Edit.mp4) · [Scene editing guide](scene.md)

## A railway you can play

[![Dragging a white Bézier handle to bend the rails. Each car stretches to a different frequency.](viaduct-edit.jpg)](../examples/modeling/Viaduct.vessel)

1. Open **Examples → Modelling → Viaduct**. Choose **Audio → System audio** with music playing, or **Test bands** to try it in silence. The cars sample the spectrum along the track and grow from the wheels up.
2. Turn **Speed** down to zero on **Express**. The train stops moving but the carriages still dance. Adjust **Height** and **Sensitivity** to suit the song. Try **400% Height** if the roofs go out of frame.
3. Click **Edit** on Output or press **E**. Pull a white circle to redirect the track. Drag a diamond to move an endpoint. The bridge, piers and train follow. **⌘Z** undoes one drag. **Done** returns to the board.

The same switch finds editable objects and lamps connected to your Output. Click a solid to move it, press **R** to turn it or **S** to resize it. Drag empty space to orbit. A wired coordinate stays under the control of its input. Handles stay out of the finished picture.

## A robot with two motion files

[![Overtime at low, medium and high simulated load.](overtime.png)](../examples/modeling/Overtime.vessel)

In **Overtime**, CPU load blends an idle animation with a tired one. Change the take on either **Animation Clip**, adjust a joint with **Pose Bone** or give the face its own signal with **Shape Key**. The [sample assets](../examples/assets/) are included in the board.

Drop a **.glb** onto an empty canvas to try your own model. **Blend Animations** mixes clips, and **Apply Animation** puts the result on a model. Takes from other files need matching named rig paths and compatible rest poses. See [file support](scene.md#file-support) before exporting.

## Light the scene

Feed **World**, **Point Light** and **Directional Light** into Render’s **Lights** socket. Try a Radiance **.hdr** panorama on World, then set Background to zero to keep the reflections with the sky hidden. Up to eight lamps can light a surface. The last directional lamp can cast shadows. Existing Render nodes keep their studio lighting unless you wire in a new setup.

Open [Kiln](reference/Kiln.vessel) to watch a warm point light pulse inside a cool shell. With an agent, use the **lighting** or **animation** lesson from [Vessel’s MCP guide](mcp.md#light-a-surface-or-animate-an-imported-model).

## Install

Save a copy of your current board with **⇧⌘S**. In Preview 13 or later use **Vessel → Check for Updates…**. For a fresh install, unzip the download and use Finder to drag **Vessel.app** into **Applications**. Launch that copy. Open the example from the gallery to try the new version. Your existing projects keep their own graphs.

The 7.80 MB download is signed and notarized for Apple Silicon on macOS 15 or later. Build 21 includes 23 editable examples, 146 node types and the [Vessel Graphs skill](../skills/vessel-graphs/SKILL.md). Keep a separate copy of any project you need to open with an older version.

## Measurements

Metal scene time on an M4 Mac mini, using the notarized app extracted from the release ZIP. Each test warmed up for 20 frames, then sampled 180 frames across eight seconds at 1728 × 1080, 4× MSAA, shadows enabled and fixed inputs. The walkthrough also uses simulated inputs and is silent.

| Board | Median | 95th percentile | Frames over 16.67 ms |
| --- | ---: | ---: | ---: |
| Viaduct | 10.45 ms | 13.95 ms | 0 / 180 |
| Overtime | 7.55 ms | 12.20 ms | 0 / 180 |
| Kiln | 5.16 ms | 8.49 ms | 0 / 180 |

An earlier signed build of Viaduct recorded two frames over budget. These timings vary with load and exclude editor drawing, audio capture and display pacing. To check on your machine, run the following from a repository checkout with the release installed.

```sh
vessel=/Applications/Vessel.app/Contents/MacOS/vessel
"$vessel" benchmark --json Viaduct
"$vessel" benchmark --json Overtime
"$vessel" benchmark --json docs/reference/Kiln.vessel
```

All 587 Blood tests passed without cached results on the pinned 0.0.26 toolchain. The release also passed file-based MCP tests for clip blending, invalid selections, light changes and project reopening. Rendering 46 existing boards in Preview 17 and Preview 18 at 0 and 1.5 seconds gave 92 pixel-identical image pairs, including the saved version of the earlier Viaduct.

After publication, a test sent twelve individual tones through the audio callback at a sample rate of 48 kHz, one tone per frequency band. Low and high notes lifted different carriages. All twelve renders returned to the same resting image after two seconds of silence at a fixed scene time. This exercised the signal path without recording device audio. The low and high note checks now run in the test suite. The expanded suite passed all 588 tests from scratch.

An instrumented Preview 17 requested the public update in a temporary project library. It added a node just before relaunch. Preview 18 recovered all 21 nodes, including the final edit. The installed executable matched the release ZIP byte for byte.
