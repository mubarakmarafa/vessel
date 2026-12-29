# Live signals

A signal carries one changing number. Drag a source output onto the small socket beside a numeric control. The row shows the driven value. Scrub the source's **Sensitivity** to change its influence, or unplug it to restore the manual value.

For an offline example, open **Spheres** and add **RAM History**. Drag its field to **Value** on Map Range. Each sphere now represents an earlier measurement. Swap in **CPU History** to compare the motion.

## What each node measures

| Node | Measurement |
| --- | --- |
| CPU Load | Fraction of non-idle CPU ticks, sampled four times per second and smoothed. |
| RAM Load | Active, wired and compressed pages as a fraction of physical memory. |
| CPU History, RAM History | Independent sequences of 1,024 recent readings at four samples per second. Index zero is newest. |
| System Audio | Level of the Mac's mono system mix. |
| Bass, Midrange, Treble | Separate envelopes below 250 Hz, from 250 Hz to 4 kHz, and above 4 kHz. |
| JSON Data | A numeric or boolean value from a local file you select. |
| GitHub Activity | A pulse when the latest commit on a public repository's default branch changes. |

For the history fields, use Map Range to turn the signed field into a positive scale. The histories wrap every 1,024 sites. A freshly opened app starts with empty histories. Pausing holds the displayed live readings. To stop a system audio tap, turn audio off.

## Try the bands in silence

Open **Examples → Spectrum**, then **Audio off → Test bands**. The eight-second cycle moves Bass, Midrange and Treble in turn, then all three together. This creates control values without listening to the computer or playing a sound. Rewind and scrub the timeline to revisit any point.

| Source | Starting wire | Try instead |
| --- | --- | --- |
| Bass | Map Range → Scale at +1 | Connect to both Colour Ramp and Glare. |
| Midrange | Colour Ramp → Midpoint | Drag to the Speed socket of Scene Time. |
| Treble | Glare → Bloom | Connect to Scale at +1 to give the cubes a sharper rhythm. |

All three connections use ordinary sockets. An output can branch to several inputs. Drop a new wire on a connected input to replace it. The Scale at −1 row on Map Range controls the other end of the scale range. It can be higher than the +1 row to reverse the field. In Spectrum, open **Pins** to adjust the three sensitivities while watching the output.

When audio is off, disconnected inputs keep their manual values. With a live signal, most linked values use the manual setting multiplied by `0.3 + 1.7 × level × sensitivity`, with sensitivity expressed as a ratio. The result stays within the target's range. Exposure + Gamma adds up to two stops per unit of adjusted signal. Wiring a signal directly to Instance on Points scales the instances by the adjusted signal, so true zero can hide them.

## Listen to the Mac

Run the app bundle and choose **Audio off → System audio**. macOS may request permission for system audio recording. One private Core Audio tap serves all four audio nodes. Choose **Off** in the audio menu to stop the tap and clear the meters. Enabling audio is a session choice.

For a quick comparison, wire Bass to a size control and Treble to Glare. The crossover filters overlap around their cutoffs. A high-pass stage removes energy below about 25 Hz from the band meters. The filters use the aggregate device sample rate, with a 48 kHz fallback. Each meter takes the strongest RMS block between frames, then follows a 25 ms attack and a 180 ms release. No audio buffers are saved.

## Watch a local JSON file

Add **JSON Data**, choose a local file, then enter a JSON Pointer. For example, use `/studio/level` with the following file.

```json
{
  "studio": {
    "level": { "value": 45, "min": 20, "max": 120 }
  }
}
```

This maps 45 to 25%. Editing the value to 95 moves the meter to 75%. The producer can atomically replace the file at the same path. Vessel reads it four times per second while playing.

- Leave the pointer empty for a root number, boolean or measurement object. Plain numbers clamp to 0–1. Booleans become 0 or 1.
- In a measurement object, `min` defaults to 0 and `max` to 1. The maximum must be greater than the minimum.
- Array indexes start at zero. `/tracks/0/level` selects the first track. Use `~1` for a slash in a key and `~0` for a tilde.
- The file must be valid UTF-8 JSON up to 256 KiB. A pointer can contain up to 32 segments and 512 bytes. A partial write or invalid reading leaves the last good level in place.

## Watch GitHub commits

Add **GitHub Activity** and enter a public `owner/repo`, such as `mubarakmarafa/vessel`. Connecting explicitly enables requests to GitHub's public API. Vessel sends the repository name with no sign-in, cookies or token. A first pulse confirms the connection. Each subsequent change of the latest commit triggers a single pulse with a roughly two-second decay time constant.

Vessel checks every two minutes while playing. Several commits between checks register as one change. An empty repository, network failure or unavailable API produces a message and retries at the next check.

## Connection lifetime

All JSON nodes in the running app share one file and pointer. All GitHub nodes share one repository. Each node has its own sensitivity. Disconnect from the source node, remove the last node of that type, or quit to stop polling. A read already in flight can finish, but its result is discarded after disconnection.

The patch stores the wiring and sensitivity. It contains no file paths, repository names, permissions or captured readings. Opening a patch in a fresh session never starts audio or connects a data source. Live readings depend on the current session.
