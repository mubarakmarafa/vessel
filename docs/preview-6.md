# Preview 6 · Microphone

[Download Vessel for Apple Silicon](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.6/Vessel-macOS-arm64.zip) · [Checksum and release files](https://github.com/mubarakmarafa/vessel/releases/tag/v0.1.0-preview.6) · [Download Echo Ridge](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.6/Echo-Ridge.vessel)

## Keep your board

1. Leave the existing app open. If you have a pending agent edit, decide whether to accept it before saving. **⌘S** saves the live board.
2. Save each board under a fresh name outside the app. Check for **Patch saved** and confirm the file contains the nodes, connections and groups you expect. Keep an untouched copy. For a second backup, copy `~/Library/Application Support/Vessel` to a separate dated folder. It includes recent projects and recovery files.
3. Quit normally after verifying the save. Keep your previous app until the new version opens a working copy of your board. Unzip the download, replace **Vessel.app** in Applications, then use **⌘O** to open that copy.

The file format is unchanged. Opening a board does not grant mic access. To move work back to an older release, use the backup made before adding new node types.

## Turn a voice into a landscape

Open [Echo Ridge](reference/Echo-Ridge.vessel) with **⌘O**. This standalone remix keeps the original Alpenglow in the gallery intact. Set **Time** on **Time of Day** to 17:00. Try **Audio → Test bands** for a silent preview. Then choose **Audio → Microphone**, allow access and hum. The **Microphone** node drives **Sky swell** in the **Sun & Moon** group. The disc grows behind the ridges and settles back as the room goes quiet. Try midnight, then **Go live**.

| Quiet | Voice |
| --- | --- |
| ![A small sun setting behind the ridgeline](reference/echo-quiet.png) | ![The sun swells above the same mountain pass](reference/echo-voice.png) |

Both frames came from the same Vessel graph at 17:00 with CPU fixed at 25%. Only the simulated mic level changed. [Reproduce the comparison in MCP](mcp.md#preview-a-microphone).

## Make it yours

- **With your voice** · Press **Tab**, type **mic** and wire Microphone to a **Control**. Set its resting value, then connect the control to displacement, size or light. Use **Mic gain** to suit the room.
- **With music too** · Choose **System audio**, then **Add mic…** on the Microphone node. Bass, Midrange, Treble, Beat, Frequency Band and Spectrum follow playback. Your voice has a separate cable.
- **When you’re done** · Use **Audio → Off** to stop capture. Pause holds the picture while the meters keep running. Switching boards stops the mic. Vessel never records audio. [Routing, permissions and troubleshooting](reactivity.md#use-your-microphone).

## Verification

Build 9 uses Blood 0.0.26 and embedded Metal shaders. The [microphone implementation](../microphone.blood) calls Apple frameworks directly from Blood. It uses [macOS microphone authorization](https://developer.apple.com/documentation/avfoundation/requesting-authorization-to-capture-and-save-media) and the [audio input entitlement](https://developer.apple.com/documentation/bundleresources/entitlements/com.apple.security.device.audio-input).

- All 283 tests passed in normal and release AddressSanitizer runs. [Audio tests](../microphone_tests.blood) exercise synthetic planar and interleaved buffers at 44.1, 48 and 96 kHz, frequency separation, live gain, cancellation, source isolation and agent previews.
- The upgrade check opened all ten Preview 5 examples and a custom board saved with that release. The 544 nodes, 583 connections, 53 groups and pinned controls matched. A fixed-time render of the custom board matched byte for byte.
- The test Mac mini had no input device. The native no-device and retry paths ran on that Mac. Live meters and simultaneous playback and voice were exercised with synthetic input. A real first-use permission prompt, physical microphone capture and a live device switch remain to be verified on a Mac with an input.
