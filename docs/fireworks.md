# Fireworks

Open **Examples → Fireworks** or [download the board](../examples/Fireworks.vessel) with Preview 15 or later. The [short film](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.15/Fireworks.mp4) shows the board with simulated beats and bands. The moving sparks and their reflections come from the same particle render.

![Two fireworks over a mountain lake](fireworks.png)

## Play the lake

**Cues** fires Peony and Dahlia in pairs. Drag Tempo to space them further apart and Delay to change the answer. Turn on **Audio → Test bands** for a silent sound check or **System audio** to follow another app. The third bank, Willow, fires lower in the sky on beats. Treble lifts the brightness. In **Lake**, turn Reflection down to see how much light comes from the water.

Double-click a group header to see its nodes. The still sky and foreground are separate, editable SVG layers. The reflection catches the fireworks while the gate stays sharp. Use **⇧⌘S** to save your own version.

## Make a single rocket

1. Connect **Beat → Particle Burst → Point Sprites → Particle Trails → Render → Output**. For a predictable trigger while designing, use a square LFO at 0.5 Hz in place of Beat.
2. On Particle Burst, open **Dynamics & life**. Try 320 particles, 400 ms of flight, a lift from −0.8 to a Y of 0.35, life from 0.8 to 1.8 seconds and 60% fade. Flight happens before the explosion. Zero flight makes an instant burst. Drag slows the sparks, Gravity pulls them down and Turbulence breaks up the perfect sphere.
3. Give the same trigger to three **Sample and Hold** cards. Wire one to Position X, one to Position Y and one to Hue. Try 15–85%, 42–58% and 0–12% respectively. Leave smoothing at zero. Every launch now gets its own place and palette. Increase the third maximum to 100% for the full colour wheel.
4. Connect **Lifetime → Remaining → Float Curve → Point Sprites → Opacity**. Drag the curve handles to hold a bright head and leave a short, soft tail. Try Progress into a Colour Ramp on Set Material for an ember transition. You can drive sprite size or Emission weight separately.
5. Insert **Trigger Delay** upstream of both the holds and their emitter to echo the first launch. With a second bank, try an eighth note and a 55% probability. A cooldown limits dense passages. Set BPM to Auto to follow the detected tempo, with 120 BPM as the fallback.

### What gets sampled

| Input | Behaviour |
| --- | --- |
| Trigger | Beat, typing and LFO deliver onsets. Ordinary signals fire at 50% and rearm at 22%. A sustained high input produces one launch. |
| Position X, Y, Z | A 50% signal leaves the base position alone. The full range offsets it by −1 to +1 scene units. |
| Hue | A full signal adds one turn to the base hue. Colour jitter varies individual sparks inside that family. |
| Velocity, Spread | Scale the base value at launch. Direction is measured in degrees from up. |
| Lifetime | Particle Burst assigns each spark a duration. Lifetime reads Age and Lifetime in seconds, Progress and Remaining from 0 to 1, and Alive as a gate. Expired sparks disappear, including their trails. |
| Seed | Auto uses a different stream for each node. Equal explicit seeds and trigger sequences repeat the same draws. Use smoothing for continuous destinations that should glide between samples. |

The emitter keeps up to 32 simultaneous launches. Each holds its original position, velocity, hue, dynamics and duration range. Material and post controls can still change the whole picture. Trigger Delay holds up to 128 pending pulses. Tempo changes affect new entries. Free delay and cooldown use milliseconds. Synced delays range from a sixteenth note to four beats.

## Light the scene with music

Put the windows of a building on a transparent layer. Send the layer to **Field Mask** and **Spectrum** to Profile. Set Baseline at street level, measured down from the top. Height sets how far up the windows the music can reach. The mask interpolates twelve bands across the frame. Use **Composite → Add** over the unlit buildings. Try **Layer Transform → Reflection** on a separate branch for water below the lights.

## Check a patch with an agent

Ask `vessel_get_guide` for `{"topic":"fireworks"}`. The included operations build a beat-only rocket on a blank board. A Lifetime connection can specify `"outlet":"Remaining"` or any other named output. Omitting it selects Progress.

Hold the render time at 4 seconds. Test silence, then use `{"beat":1,"beat_age":0.22}` for lift, 0.82 for the burst and 3 seconds for darkness. A quiet emitter is a valid empty layer. A still request reconstructs up to 24 seconds from the given inputs. It cannot recover the history of a live performance. The editor tracks actual launches while it runs.

For larger scenes, check the [performance guide](../skills/vessel-graphs/SKILL.md) and run `./vessel benchmark examples/Fireworks.vessel --json`. Particle count, overlapping launches and trail samples multiply together. Reduce trail samples first. On an M4 Mac mini the Preview 15 release build measured **9.46 ms median, 13.35 ms p95** across 180 timed frames at 1728 × 1080 with fixed inputs. Those are Metal scene times, excluding the editor and presentation.
