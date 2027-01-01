# Live signals

An input is a source of movement. Drag its output to the socket beside a numeric control. A single signal can feed several controls. Replacing a wire swaps the source. Unplugging it restores the manual value.

For a first patch, open **Examples → Spectrum**. Choose **Audio → Test bands**. Bass, Midrange and Treble each move a different Displace node. Swap two of the cables. The same silent sequence now produces a different sculpture.

| Bass | Midrange | Treble |
| --- | --- | --- |
| ![The torus opens into ripples](reference/spectrum-bass.png) | ![The torus folds into a wave](reference/spectrum-mid.png) | ![The spheres scatter off the surface](reference/spectrum-treble.png) |

These are actual frames from [Spectrum](../examples/Spectrum.vessel) at 0.72 seconds with one band at full strength and the other two at zero.

## Follow a signal

Turn on **☰ → Signal flow**. On Spectrum, watch for a bass attack. A brief reflection follows the rim of the source, travels along the cable and lights nearby grid dots. Follow the light through Bounce and Pearls to Output. A sustained level can keep the geometry displaced after the flash has faded. The meters show the current levels.

Only active branches light up. The editor looks for new onsets in audio and events, and meaningful changes in slower inputs such as CPU or memory. Scene Time alone never starts a sweep. The animation is paced for reading a patch and runs independently of GPU timing. Turning it off leaves the visualizer running.

## Use your microphone

Try [Echo Ridge](preview-6.md) or press **Tab** and search for **mic**. Connect **Microphone** to a value socket. For motion with a resting pose, put a **Control** in between and set its **Rest** value.

1. Choose **Audio → Microphone** or click **Enable mic…** on the node. Use the signed app bundle. Allow microphone access when macOS asks. System playback has its own permission.
2. Speak or clap. Check the input name and the live level. **Mic gain** adjusts the analysis from −12 to +30 dB, starting at +12 dB. It leaves your Mac’s input volume alone. Lower it if the meter sticks at 100%. Use **Attack** and **Release** to shape the response.
3. Choose **Off** to stop listening. Pause holds the picture and leaves the meters running. Switching projects or removing the last mic or mic-driven analyzer node also stops the mic. A board may contain a microphone node without listening.

Vessel reads the default device from **System Settings → Sound → Input**. On a multichannel interface, it measures the strongest channel in each buffer. If the device or sample rate changes, check the new input and restart the mic. If access is off, check **System Settings → Privacy & Security → Microphone** and try again.

| Audio choice | Microphone node | System Audio node | Bands, Beat and Spectrum |
| --- | --- | --- | --- |
| Off | Off | Off | Off |
| Test bands | Simulated | Simulated | Simulated |
| Microphone | Mic level | Off | Mic |
| System audio | Off | Playback level | Playback |
| System audio + Add mic… | Mic level | Playback level | Playback |

For two independent signals, add a **Microphone** node, select **System audio**, then click **Add mic…** on the node or **Add microphone…** in Audio. Try bass on geometry, voice on a light. **Turn mic off** leaves playback running. The two inputs share attack and release.

Vessel analyzes sound in memory and saves no recordings. Microphone access, device names, levels and gain stay out of the board file. MCP can wire the node and [simulate a level](mcp.md#preview-a-microphone). It cannot start the device or read its live signal.

## Listen to the Mac

Use the app bundle and choose **Audio → System audio**. macOS can ask for permission to capture system playback. Play audio in another app and watch the monitor. **Live** means levels are arriving. **Silent** means buffers are arriving without an audible level. **Waiting** or **No input** means Vessel is still waiting for buffers. Try **Restart input** after changing output devices. Choose **Off** to stop the tap and clear the meters. Pausing holds the displayed frame and leaves the input armed.

A private Core Audio tap serves the patch. The analysis uses the device’s sample rate and keeps the meters in memory. Vessel saves no recording. **Test bands** generates control values on an eight-second cycle, independent of the system tap. It produces no sound and needs no audio permission.

| Node | What arrives |
| --- | --- |
| Microphone | The overall level of the selected Mac input after gain |
| System Audio | The overall level of the Mac’s mono playback mix |
| Bass, Midrange, Treble | Separate levels below about 250 Hz, from 250 Hz to 4 kHz, and above 4 kHz. The filters overlap near each crossover |
| Beat | A short onset pulse. The monitor estimates BPM from consistent intervals. Irregular beats can give half- or double-time estimates |
| Frequency Band | A range you choose between 20 Hz and 20 kHz. Scrub the two limits to isolate part of the mix |
| Spectrum | A field that samples the 12 bands by position or index. Use it to make different instances respond to different parts of the music |

The 12-band analyzer combines the power of overlapping resonant filters. Frequency Band weights partial overlaps as you move its edges. It works best for broad ranges. It cannot isolate arbitrary individual pitches. The band edges in Hz are 20, 42, 75, 135, 240, 420, 750, 1,350, 2,400, 4,200, 7,500, 13,500 and 20,000.

Adjust **Attack** for how quickly a sound changes the motion and **Release** for how long it lingers. Defaults are 25 and 180 ms. For independent timing, connect Beat to **Envelope** and use that node’s attack and release. **LFO** makes an oscillator that can drive a control or trigger the envelope. A rate of 0.25 Hz takes four seconds per cycle.

## Use the Mac as an instrument

- **CPU Load** is the fraction of non-idle CPU ticks, sampled four times a second and smoothed. **RAM Load** uses active, wired and compressed pages as a fraction of physical memory.
- **CPU History** and **RAM History** keep independent sequences of 1,024 readings. Index zero is newest. Connect one to **Value** on Map Range in [Spheres](../examples/archive/Spheres.vessel) to see about 19 seconds across 77 sites.
- **Typing** converts bursts of key presses into a pulse with a short attack and fading tail. In [Keystroke](../examples/Keystroke.vessel), choose **Count typing… → Enable for this board**. You can keep typing in another app. Vessel samples the [session’s aggregate key-down counter](https://developer.apple.com/documentation/coregraphics/cgeventsource/counterforeventtype%28_%3Aeventtype%3A%29), up to 30 times per second. It reads no characters, key codes or app names. The animation can reveal when and how rapidly you type. Click **Typing on ×** to stop. Switching boards or removing the last Typing node turns it off.
- **Agent Work**, **Tool Calls**, **Output Tokens** and **Attention** respond to opted-in Claude Code and Codex events. Choose **All Macs**, **This Mac** or a [linked Mac](agent-activity.md#connect-another-mac) independently on every node. Start with [Relay](../examples/inputs/Relay.vessel) and **Agent activity → Try demo** to test two simulated machines.

## Shape a response

Set the destination value first. Most inputs multiply that base by `0.3 + 1.7 × level` and clamp to the allowed range. Sensitivity, when present, scales the incoming level. A connected source that is turned off behaves differently from a working source measuring zero.

- On Displace, Twist and Rotate the destination sets the maximum travel. A connected inactive source gives no displacement. Stretch moves from 100% to the chosen peak.
- On Instance on Points an active signal scales instances directly. A true zero can hide them. For a visible resting size, use a field and **Map Range**.
- On Exposure + Gamma the incoming level adds up to two stops at unit strength. Try a small adjustment after a strong movement.

## Let a plant show how much storage is free

Open [Conservatory](../examples/modeling/Conservatory.vessel) under **Examples → Modelling**. Press **E** and drag **Free Space**. Try 20%, 12% and 5%, then give the stems a couple of seconds to recover. Drag to the far right for **Live**, or double-click the slider on the Free Space node. **Breeze** moves a second shape on the plant. Try connecting Microphone to Breeze to make the petals respond to your voice.

- **Free Space** sends the fraction of the startup Data volume free for use. A live node shows decimal GB and a percentage. Fixed values only change the visualisation. Finder can report a different figure when it counts reclaimable space.
- **Signal Range** maps the reading at **Zero at** to zero and the reading at **Full at** to one. Reverse them to respond to a falling reading. Set both to the same value for a threshold that switches on at or above that point. Put **Smooth** after it for gradual motion. These nodes also take other signals, including an audio band.
- In this example, 20% or more is upright and 5% or less is bowed. Those are artistic choices. **Animation Clip** in **Scrub** mode follows the signal. The Bow clip includes an intermediate pose to keep the blooms open as their stems turn. **Shape Key** layers an independent breeze on top.

Live mode queries [Foundation](https://developer.apple.com/documentation/foundation/filemanager/attributesoffilesystem(forpath:)) at most once every 30 seconds while a board requests it. The meter holds the last good reading across one missed poll. After a second miss the input becomes unavailable and the bouquet rests upright. No files are enumerated. Live capacity stays on this Mac. It is omitted from saved projects, MCP controls, frame requests and previews. The [privacy manifest](../assets/PrivacyInfo.xcprivacy) records [Apple’s on-device display reason](https://developer.apple.com/documentation/bundleresources/app-privacy-configuration/nsprivacyaccessedapitypes/nsprivacyaccessedapitype).

For agents, use `value=101` for live mode and `0…100` for a fixed percentage. Render the same time with `simulate.free_space` of `0.20`, `0.125` and `0.05`. A fixed node overrides the simulated value. Gallery thumbnails always use demonstration levels.

## Follow Light and Dark Mode

Add **Appearance** and click **Mode**. In **Follow Mac**, the signal is 0 for Light Mode and 1 for Dark Mode. The node reads the appearance of the Mac app independently of Vessel’s dark editor. It checks every quarter second and eases between the two levels. A first frame starts at the current setting. The **Light** and **Dark** overrides stay on the board when you save.

Open [Blue Hour](reference/Blue-Hour.vessel) and try both overrides. The **Nightfall** control in the **Night train** group drives the sky, sun, moon and window lights from one input. To build your own version, feed the dark scene into Composite’s foreground, the light scene into its background and Appearance into Opacity. Use a Control to set the maximum blend. Leave Follow Mac selected in a [wallpaper app](players.md) to follow automatic changes.

## Send live data over WebSocket

Use this for a control stream from a local tool. The sender runs on the same Mac as Vessel.

1. Add **WebSocket** and wire it into a visible parameter like the Ripples on Caustics. Choose Channel 1. Use a second node with Channel 2 for another value.
2. Click **Listen… → Start & copy URL** on the node. One sender can drive all eight channels. Give only the trusted sender this session’s URL. It contains a random port and a private path.
3. Send WebSocket text messages. A number like `0.74` updates channel 1. A JSON object like `{"channel":2,"value":0.56}` sets a single channel from 1 to 8. The value must be a finite number in [0, 1]. Use at most 512 bytes per message.

With a JavaScript runtime that includes the standard WebSocket client, save this snippet as `tides.mjs`. It runs for 15 seconds.

```js
const ws = new WebSocket(process.env.VESSEL_URL)
let timer
ws.onopen = () => {
  let i = 0
  timer = setInterval(() => {
    if (ws.readyState !== WebSocket.OPEN || i >= 450) {
      clearInterval(timer)
      ws.close()
      return
    }
    const phase = ++i * Math.PI / 60
    ws.send(String(0.5 + 0.5 * Math.sin(phase)))
    ws.send(JSON.stringify({channel: 2, value: 0.5 + 0.5 * Math.cos(phase)}))
  }, 1000 / 30)
}
ws.onclose = () => clearInterval(timer)
```

With the fresh URL on your clipboard, run `VESSEL_URL="$(pbpaste)" node tides.mjs`. The listener binds to `127.0.0.1` and holds the last valid reading per channel while connected. A missing channel is different from a real zero. Disconnecting clears live readings. Use **Copy URL or stop… → Stop** to close the listener. Stopping, removing all WebSocket nodes or switching projects retires the URL.

A file carries only the choice of channel and the wiring. An agent can render simulated values with `simulate.socket_1` through `simulate.socket_8`. It cannot start listening through an MCP patch.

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
