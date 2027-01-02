# Turn a board into a Mac screen saver

Apple documents [Lock Screen as one way to start a screen saver on macOS 27](https://support.apple.com/en-gb/guide/mac-help/mchl4b68853d/27/mac/27). The host controls the window and stops the animation on user input. macOS owns the password prompt and decides what appears during authentication.

## Set it up

**Saving, installing and sharing are separate steps.** The file holds a copy of the graph. You choose which app, if any, sends music or agent levels. The clock and built-in Mac meters work on their own.

1. Open a playable board in Preview 26 or later. To try a quiet bay that lights up as your agents work, choose **Examples → Visuals → Night Watch**.
2. Choose **☰ → Make a player… → Screen saver → Save Screen Saver…**. Give the export a new name. The file includes the current board, so later edits require another export.
3. Open the saved `.saver` in Finder and install it for your account. On macOS 27 choose **System Settings → Wallpaper → Screen Saver → Custom**. Look under **Other** for the name you picked. On earlier versions, search System Settings for **Screen Saver**.
4. If you want music or agent activity, [set up Background meters](#background-meters) once in a build that includes it. You can also share [music](#follow-music) or [agent activity](#show-agent-activity) temporarily from a running app.
5. Preview it first. With the display awake, choose **Apple menu → Lock Screen** to check how your Mac presents it. The saver cannot replace the login window, keep the display awake or change when your Mac requires a password.

The new **Setup & live inputs** guide appears after export. Use **Show in Finder** to find the file. Reopen the guide from **☰ → Make a player… → Screen saver** with the original board open. Choose **Background**, **Vessel** or **Wallpaper**. These are alternatives. The guide shows the inputs this particular board uses. On builds through Preview 28, use the menus below directly.

Create the saver locally on the intended Apple Silicon Mac. It has a local ad hoc signature. For another Mac, send the editable `.vessel` project and export it there. The screen saver can display embedded artwork, labels and images to anyone nearby. Pick a scene you are comfortable showing in public.

### Picture quality and thumbnails

Preview 28 uses the display’s backing pixels to size the full-screen scene. The largest scene is 2304 × 1440, up from 1152 × 720. A 4K or 5K display still shows an enlarged picture. The small Settings preview and Low Power Mode keep their lighter settings.

A new export includes standard and Retina thumbnails. Vessel renders a sample frame with simulated inputs. It never takes a screenshot or records your current audio or agent activity to make the image. The preview can show the still while it starts. Finder and some versions of System Settings can still show a generic icon in their lists. Use a distinct name for each board.

If you update Vessel, repeat steps 2 and 3 to pick up the new engine and preview images. You can switch back to the old saver in System Settings.

### Background meters

The new build includes **Vessel Meters**, a small menu bar app. It starts at login only after you enable an input. Neither the editor nor a wallpaper needs to be running. These settings apply to every compatible saver in this login session, across all projects.

1. Put the new **Vessel.app** in Applications and open **☰ → Background meters…**. You can also reach it from the setup guide after saving. If you don't see this command, open the packaged editor. Older versions and the bare command-line build don't include the helper.
2. For **Night Swim**, play a song on this Mac. Choose **Enable music… → Enable Music** and allow system audio access. Look for **Music detected** during the 15-second check. **Check music** repeats it. The helper stops analyzing when the check ends unless a saver is requesting levels.
3. For **Night Watch**, choose **Enable agents… → Enable Agents**. If you already use hooks pointing to this copy of Vessel, start a new task. Otherwise use **Copy Codex hooks** or **Copy Claude Code hooks**. [Merge the snippet](agent-activity.md) with the project's existing settings and reload the agent. Look for **Event received**. **Listen** in the editor is optional.
4. Look for **Running · Starts at login**. Quit Vessel and any wallpaper, leaving the waveform icon in the menu bar. Preview the installed saver in System Settings. Try pausing the song or starting a task. For a board that uses both, enable both sources.
5. Use the waveform menu to **Pause Meters**, **Resume Meters** or **Quit Until Next Login**. To reopen it sooner, open **☰ → Background meters…** in Vessel and choose **Start** once the status shows **Stopped**. To disable it permanently, choose **Turn off all**. Turning off the last source also removes the login item. Hooks you installed stay in place until you remove them.

| If you see | Next step |
| --- | --- |
| Needs approval | Click **Login Items…** and allow Vessel Meters in System Settings. Return to the panel and check again. |
| No music, even with a song playing | In **Privacy & Security → Screen & System Audio Recording**, check the app macOS named in the prompt. Reopen it if asked, then click **Check music**. The microphone is never required. |
| Waiting for a hook | Check the executable path in your hooks, approve any pending hooks and start a fresh turn. The helper receives local events only. For remote Macs, share from the editor instead. |
| Another app is sharing | The current editor or wallpaper takes priority when you opt into session sharing. Turn off that session's sharing to test the background source. |
| No response on a locked Mac | First preview with the music player still playing or a real task in progress. macOS decides when the display sleeps and what the password screen shows. |

Existing exports that already accept the relevant meters work with the helper. Music requires a saver exported in Preview 27 or later. Agent meters require Preview 26 or later. Older players do not coordinate with the helper, so turn off **sharing with savers** in those players or export a fresh copy. They can keep listening for their own scene.

The helper uses Apple's [login item API](https://developer.apple.com/documentation/servicemanagement/smappservice) and [system audio taps](https://developer.apple.com/documentation/coreaudio/capturing-system-audio-with-core-audio-taps). Consent lives in a private settings file outside your boards. Local agent hooks stay active while enabled so a task that began before lock can still appear. No prompts, audio buffers, agent names or transcripts go to the saver. Other apps in this login session can request, observe or imitate the numeric signals. Anyone near your display can see the effect.

### Follow music

Try **Examples → Visuals → Night Swim**. Bass, mids and treble each drive a separate wake. [Save and install](#set-it-up) a copy with Preview 27 or later, then choose **one** sender.

**With both apps closed** use [Background meters](#background-meters). The two routes below only last for this session.

**From Vessel**

1. Play music on this Mac. In Vessel, open **Audio → System audio** and allow access if asked. Look for **Receiving audio** and moving meters.
2. In the same Audio panel, choose **Share with savers… → Share Meters**. When the button says **Stop sharing with savers**, sharing is on.
3. Keep Vessel open and unpaused. Preview the saver in System Settings. Pause the song and play it again. The three wakes should fade and return.

**With Vessel closed**

1. From the same board choose **☰ → Make a player… → Wallpaper → Save Wallpaper App…**. Open the exported application. You can now quit Vessel.
2. Click the wallpaper's picture frame in the menu bar. Choose **Enable system audio**, grant access if asked and check for **Live** while a song plays.
3. In that menu choose **Share Music Meters with Savers… → Share Meters**. Keep the wallpaper running. It can send levels on demand with **Keep Audio Active When Covered** off.

The sender shares volume, bass, mids, treble, 12 frequency levels, beat strength, beat age and tempo with savers that ask for them. No sound, track information, microphone readings or simulated test bands are sent. Apps in this Mac login session can observe or imitate the numbers. Music and agent sharing have separate switches. A board can use both.

**Stop sharing with savers** in the editor or **Stop Sharing Music Meters** in the wallpaper stops the relay. Pausing suspends sharing. Changing the audio source, restarting the input or quitting the sender resets it. If the sender disappears, readings clear in under a second of active playback. A wave already in motion can take longer to settle.

**If the water stays still**

| What you see | What to check |
| --- | --- |
| No levels in the sender | Play music on this Mac. Use **System audio**. Check capture permission for the app you actually have open, then restart the input. |
| Levels in the sender only | Confirm **Share Meters** in the same app after restarting the input or reopening the app. Select the newly exported saver. Updating Vessel does not update an installed saver. |
| It works in preview only | Keep the display awake and check that the music app continues playing when locked. Use a player that keeps playing in the background. |

### Show agent activity

For local hooks with both apps closed, use [Background meters](#background-meters). For remote Macs or a one-session test, follow these steps.

1. In Vessel, open **☰ → Agent activity → Try demo** to learn the signals in the editor. Work stirs the water, tool calls produce wakes, tokens brighten the stars and a pending decision brings sunrise. The demo does not send events to a screen saver.
2. Choose **Listen**. If your agents are not already connected, follow [the hook setup](agent-activity.md). Confirm that a real event moves the meters.
3. Choose **Share with savers… → Share Meters** and leave the app running. As an alternative, use a wallpaper exported with agent nodes in Preview 26 or later. Use the wallpaper’s menu bar picture frame to choose **Listen for agents** and **Share Agent Meters with Savers…**. New exports can listen alongside Vessel. Choose one app to share each input with the saver. Share from the editor if it manages links to other Macs.
4. Check that the saver responds. **Stop sharing with savers** turns off the relay without disconnecting the editor. Stopping listening or quitting the sender resets sharing too. Meters fall back to idle after roughly two seconds without updates. A graph’s own fade or simulation can continue longer.

Sharing sends numerical levels and time since each pulse for work, tools, tokens and attention. It includes both client channels and connected Mac slots. It excludes prompts, commands, code, names, session IDs and exact counts. Other apps in your Mac login session can observe or imitate these notifications. Treat them as visual cues only.

### What stays live

Time of Day, Appearance, CPU, RAM, GPU Load and Free Space work directly in the saver when available. They require no running editor. A saver uses its own scene clock and restarts from the saved board. It does not start audio capture, record the microphone, monitor the keyboard, sample the pointer, listen for MIDI, open network feeds or run an MCP server. Design for an attractive idle state.

## Test without installing

On a logged-in Mac, `tools/test-meters.sh` checks that a single Codex event and a single Claude Code event each reach four independent processes, including one listening at the old export address. It also tests a temporary helper and a separate saver client. It uses a private test notification namespace, an isolated home directory, synthetic hooks and simulated audio levels. It never registers a login item or opens a real audio tap. Test permission prompts, logout and a real locked screen separately on a test account.

From the source root, use a locally built Vessel.app that includes `Contents/Helpers/VesselSaver`. These commands write into a fresh build directory and leave the installed screen saver and system settings alone.

```sh
mkdir -p .build/lockscreen
run=$(mktemp -d .build/lockscreen/test.XXXXXX)
vessel=Vessel.app/Contents/MacOS/vessel
"$vessel" wrap docs/reference/Blue-Hour.vessel "$run/Blue Hour.saver"
"$vessel" wrap docs/reference/Ember.vessel "$run/Ember.saver"
tools/saver.sh --test "$run/Blue Hour.saver" "$run/Ember.saver"
```

Use trusted, animated fixtures. The harness verifies signatures, loads the plug-ins into one process and runs both preview and full modes in hidden windows. It checks the 90 × 58 and 180 × 116 thumbnails and draws the still before playback. It compares the view's pixels before and after Apple's timer fires, then checks detachment, stop, a late tick and a restart before a window is attached. A static board will fail the motion check. `blood test -k 'screen saver'` also checks the clock across simulated display sleep and suspension.

## How the bundle works

[Apple's Screen Saver framework](https://developer.apple.com/documentation/screensaver) looks up a named Objective-C subclass of `ScreenSaverView` as the bundle loads. Blood's C exports need a caller. The small loader in `tools/saver.m` registers the subclass at load time and bridges the AppKit timer and bitmap. Each export uses a unique principal class and resolves its own resources. Two previews with the same class name can otherwise both show the first board.

`screen_saver.blood` owns a separate renderer per view. It reads the bundled `Board.vessel`, evaluates the graph and uses the same Metal shaders as the player. It renders into a reusable target at up to 15 fps, or 1 fps when started in Low Power Mode. The last Metal pass crops to the board’s aspect ratio and fills the display without stretching. The readback bitmap can match up to 6144 × 3456 pixels without making every effect run at that resolution. An allocation failure retries with the earlier, smaller target. Frames stop advancing while the display is [inactive](https://developer.apple.com/documentation/coregraphics/cgdisplayisactive(_:)). The system controls display sleep.

To rebuild only the arm64 bundle executable, run `tools/saver.sh --engine .build/lockscreen/VesselSaver` after the pinned Blood dependencies are cached. Blood 0.0.26 cannot embed framework link flags in a static archive. The builder stages the pinned Blood sources without the desktop window host, links the required Apple frameworks into the plug-in and checks its imports for unexpected device, network or window APIs.
