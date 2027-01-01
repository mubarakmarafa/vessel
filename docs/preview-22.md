# Preview 22 · Crossfade

Move a fader to dissolve a fourfold indigo pattern into seven amber petals. Turn one knob to rotate the warm side of the mix. Hit a pad to throw sparks across both. The light comes from one Caustics node. You can open either group and swap the colour or the entire effect.

[Watch the 12-second demo](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.22/Crossfade.mp4) · [Download the board](https://mubarakmarafa.github.io/vessel/boards/Crossfade.vessel) · [Browse the gallery](https://mubarakmarafa.github.io/vessel/#boards)

![Indigo and Ember at three positions on the same fader](crossfade.jpg)

The silent demo uses the real board with scripted MIDI values. The fader, knob and pad indicators were added to show those values.

## Try it without hardware

Open **Examples → Visuals → Crossfade**. Press **F** for a larger picture and **E** to show the controls. Drag **Crossfade** left, then right. Leave it halfway and move **Twist**. **Flare** sets the strength of the sparks when a note arrives. The example tile runs a silent preview. Opening the board never turns on a listener.

## Map your controller

1. Plug in a keyboard, pad controller or deck that sends MIDI to macOS. Bring the board back into view. Use **Enable** on any MIDI node for the saved mappings, or click **Learn** to enable input and replace one mapping.
2. Click **Learn** on the **MIDI CC** connected to **Mixer**. Move the crossfader once. Its meter should follow the hardware. Repeat on the other **MIDI CC** with a knob, then on **MIDI Note** with a pad. Undo a wrong assignment with **⌘Z**.
3. Leave **Crossfade** and **Twist** at 100% to give the hardware its full range. Once a matching CC arrives, its Control sets a ceiling. Set the Control lower to limit travel. Press **E** again to hide the controls when performing.

The initial assignments follow the [Pioneer DJ DDJ-FLX4 MIDI message list](https://downloads.support.alphatheta.com/software_info/dj-controllers/DDJ-FLX4/DDJ-FLX4_MIDI_message_List_E1.pdf). Use Learn if your software, pad mode or device sends different messages.

| Gesture | Channel | Message | Result |
| --- | ---: | --- | --- |
| Crossfader | 7 | CC 31, fine 63 | Indigo at zero, Ember at full travel |
| Deck 1 CFX | 7 | CC 23, fine 55 | Rotate Ember |
| Deck 1 pad 1 in Hot Cue mode | 8 | Note 0 | Launch a burst on each strike |

Vessel receives Core MIDI messages. It sends nothing to the deck and leaves audio routing alone. Some equipment sends only HID or uses an application-specific protocol. If the meter stays at **No source**, check that the device appears in MIDI Studio in Audio MIDI Setup. If it says **Waiting**, move the assigned control or use Learn. For hardware that only exposes audio, try Bass, Midrange, Treble or Beat.

**Stop MIDI** on any MIDI node or **MIDI ×** on the toolbar stops the entire session. Opening a different project also turns listening off. A saved file contains mappings, never a grant of access. A player has its own **Enable MIDI** action. If two sources use the same channel and number, the most recent controller position wins. Give them different channels to separate them.

## Build your own mix

- **MIDI CC** receives controller 0–119 on one channel or all channels. A fader holds its latest position, including zero. For [paired messages](https://midi.org/midi-1-0-control-change-messages), choose the coarse control (0–31) to receive the extra precision of the fine control (32–63).
- **MIDI Note** receives notes 0–127 or Any. Its level follows held velocity. With several matching keys down it reports the strongest. Use **Envelope** for a flash, **Particle Burst** for a launch, **Trigger Delay** for an echo, or **Sample and Hold** for a new random value per strike.
- **Composite → Crossfade** blends two finished textures, including transparency. Put a different chain of effects before each input. Set Mix to 100% and plug a fader into Mix. Wire the same fader into colour or camera controls to change the scene as you mix. For discrete cuts, use **Switcher**.

Press **⌘K**, paste into your agent, then try this request.

> Keep both groups and my MIDI assignments. Make Indigo feel like light on a swimming pool and Ember like an unfolding flower. Show me the left, middle and right positions, then try a pad strike. Check the GPU timing with both sides active.

The [MCP example](mcp.md#play-a-set-with-midi) uses synthetic messages. An agent can preview the same beat repeatedly without access to the actual controller.

## From the gallery to Finder

Double-click a downloaded `.vessel` board. Vessel can load it at startup or into an open editor. **⌘J** shows projects. The first edit goes into the local library. Use **⇧⌘S** for a separate portable copy. If macOS already associates your boards with another editor, select a file in Finder, press **⌘I**, then choose **Open with → Vessel → Change All**.

## What we checked

On an M4 Mac mini running macOS 27.2.1, the signed app measured **10.06–10.50 ms median** and **14.60–15.16 ms at the 95th percentile** across five Metal sweeps. Five of 900 frames exceeded the 16.67 ms available at 60 Hz. The development build exceeded it on three of 900. Each sweep uses 20 warm-up frames followed by 180 samples over eight seconds of scene time at 1728 × 1080. We tested the left end, middle and right end of the blend, plus two runs with a simulated pad hit. The benchmark measures GPU commands for the scene. Window presentation, editor interaction, USB latency and PNG encoding are outside that timer.

A virtual Core MIDI source exercised Learn, 14-bit travel, note release, disconnect, reconnect, stop and restart in the Mac app. Physical DDJ-FLX4 hardware and compatibility with individual DJ applications remain unverified.
