# Vessel launch film

[Watch the 24-second cut](../../docs/launch.mp4) · [Open the landing page](https://mubarakmarafa.github.io/vessel/)

The picture comes from Vessel itself. The [alternate entry point](frames.blood.in) opens Blood's Retina headless window, uses the same hit testing, magnetic sockets, cable shader, graph evaluation and Metal textures as the app, and drives them from a fixed clock. The film adds a pointer, camera moves, captions, meter and lettering. The two connections are checked against the actual Iris sockets. If either misses, rendering stops.

All signals are repeatable test inputs. The launch cut has an original instrumental and effects generated with Sound, mixed at 48 kHz stereo. Two socket clicks land on frames 75 and 171. The 11 key taps follow the event times in the Typing shot. The pictures use synthetic signals and the soundtrack was mixed afterward. No agent logs, system audio or private live measurements enter the render. The autoplaying page loop is silent.

## Render on an Apple Silicon Mac

Fetch the project's pinned dependencies as in the [README](../../README.md). You also need FFmpeg with libx264 and ffprobe. Install cwebp for the landing page loop. From the repository root run one of the following.

```sh
bash tools/launch/render.sh film    # docs/launch.mp4 and docs/card.jpg
bash tools/launch/render.sh hero    # docs/torque.mp4 and docs/torque.webp
bash tools/launch/render.sh master  # .build/launch/Vessel-master.mp4 for editing
```

With no argument the script builds the film and the page loop. The 60 fps film starts as 2,048 × 1,280 BGRA frames. It streams straight to the encoder. The web copy is 1,728 × 1,080. The higher bitrate master keeps the original dimensions and is silent for editing. Rebuilding the web cut preserves the AAC track from the existing movie. Set `VESSEL_MIX=off` for a silent cut or `VESSEL_MIX=/path/to/mix.m4a` to use your own 24-second AAC mix. Encoding time is independent of live playback speed.

| Time | Edit |
| --- | --- |
| 0–2.86 s | Connect Bass to Aperture and Treble to Fireflies in [Iris](../../examples/Iris.vessel). |
| 2.67–8.16 s | Ease back to the whole board. Trace the signal paths. Push into the Output. |
| 8.16–10.70 s | Let the audio test bands move the iris. |
| 10.70–12.90 s | Synthetic bursts of typing tug [Keystroke](../../examples/Keystroke.vessel). |
| 12.90–15.10 s | Raise and lower CPU load in [Orrery](../../examples/archive/Orrery.vessel). |
| 15.10–17.30 s | A changing JSON number pushes particles through [Prism](../../examples/archive/Prism.vessel). |
| 17.30–20.60 s | Two agents work. One needs attention. [Beacon](../../examples/archive/Beacon.vessel) turns red. |
| 20.60–24.00 s | Reveal the [lettering](../../docs/built-with-blood.svg) over [Cardinal](../../examples/Cardinal.vessel). |

To change the timing, edit the frame counts in [render.sh](render.sh) and its frame-count check. Adjust `follow`, `direct_iris`, `sample_take` and `slate` in the entry point to change the camera, cables, inputs or end card. The film and site share the [Vessel wordmark](../../docs/vessel.svg) and handwritten line.

## Try a frame

```sh
bash tools/launch/build.sh
.build/launch/frames Iris connect 2048 60 80 1 png 642 > .build/launch/snap.png
.build/launch/frames "$PWD/examples/Torque.vessel" art 1728 60 0 1 png 480 > .build/launch/fin.png
```

For clean gallery artwork, run `bash tools/launch/rushes.sh`. Pass one or more names to render just those clips, for example `bash tools/launch/rushes.sh Iris Keystroke`. The default output directory is `.build/trailer/rushes/`. Each eight-second, 60 fps clip contains the rendered picture without the editor, meters, audio or captions. The renderer uses fixed test signals for audio, typing, CPU, agent and repository activity. You can set `VESSEL_RUSHES` to a separate output folder.

The arguments to the frames binary are a preset or absolute graph path, shot, pixel width, fps, first frame, frame count, output format and shot duration in frames. Use a width divisible by 16. For a single PNG set the count to 1. The renderer evaluates preceding frames so that motion, drags and feedback start in the right state. The `editor` and `shelf` shots draw the real board and examples picker.

## Direction

The [Blood home page](https://blood-lang.org/), its [type and color system](https://github.com/anomalyco/blood/blob/dev/site/vendor/landing-base/src/landing/landing.css#L60-L77) and the [timing of its interactions](https://github.com/anomalyco/blood/blob/dev/site/app/motion.blood#L1-L19) informed the narrow lettering, restrained palette and short eased responses. We drew both marks for Vessel. The eight-second [Torque](../../examples/Torque.vessel) study on the landing page is an actual editable graph. Its 63 paired fins move without a connected source. Connect system audio in the app to play it with bass.
