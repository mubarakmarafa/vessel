# Turn a board into a Mac screen saver

Apple documents [Lock Screen as one way to start a screen saver on macOS 27](https://support.apple.com/en-gb/guide/mac-help/mchl4b68853d/27/mac/27). The host controls the window and stops the animation on user input. macOS owns the password prompt and decides what appears during authentication.

## Set it up

1. Open a playable board in Preview 26 or later. To try a quiet bay that lights up as your agents work, choose **Examples → Visuals → Night Watch**.
2. Choose **☰ → Make a player… → Screen saver → Save Screen Saver…**. Give the export a new name. The file includes the current board, so later edits require another export.
3. Open the saved `.saver` in Finder and install it for your account. On macOS 27 choose **System Settings → Wallpaper → Screen Saver → Custom**. Look under **Other** for the name you picked. On earlier versions, search System Settings for **Screen Saver**.
4. Preview it first. With the display awake, choose **Apple menu → Lock Screen** to check how your Mac presents it. The saver cannot replace the login window, keep the display awake or change when your Mac requires a password.

Create the saver locally on the intended Apple Silicon Mac. It has a local ad hoc signature. For another Mac, send the editable `.vessel` project and export it there. The screen saver can display embedded artwork, labels and images to anyone nearby. Pick a scene you are comfortable showing in public.

### Picture quality and thumbnails

Preview 28 uses the display’s backing pixels to size the full-screen scene. The largest scene is 2304 × 1440, up from 1152 × 720. A 4K or 5K display still shows an enlarged picture. The small Settings preview and Low Power Mode keep their lighter settings.

A new export includes standard and Retina thumbnails. Vessel renders a sample frame with simulated inputs. It never takes a screenshot or records your current audio or agent activity to make the image. The preview can show the still while it starts. Finder and some versions of System Settings can still show a generic icon in their lists. Use a distinct name for each board.

If you update Vessel, repeat steps 2 and 3 to pick up the new engine and preview images. You can switch back to the old saver in System Settings.

### Follow music

1. Update to Preview 27 or later. Open **Examples → Visuals → Night Swim**. Play music on this Mac. Choose **Audio → System audio**, allow capture if prompted and check that the meters move. Bass, mids and treble each drive a separate wake.
2. In that same Audio panel, choose **Share with savers… → Share Meters**. Leave Vessel running and playback unpaused. Only one app needs to share music.
3. Follow [Set it up](#set-it-up) above to export a new copy of your music board, then preview it in System Settings. Each export carries its own engine. Updating Vessel leaves existing exports unchanged.
4. For a standalone wallpaper, export it again with Preview 27 or later. You can quit the editor and use the wallpaper’s picture frame menu instead. Choose **Enable system audio → Share Music Meters with Savers… → Share Meters**. Leave the wallpaper running. It can supply the saver while the desktop is covered, even with **Keep Audio Active When Covered** off.

The sender shares volume, bass, mids, treble, 12 frequency levels, beat strength, beat age and tempo with savers that ask for them. No sound, track information, microphone readings or simulated test bands are sent. Apps in this Mac login session can observe or imitate the numbers. Music and agent sharing have separate switches. A board can use both.

**Stop sharing with savers** in the editor or **Stop Sharing Music Meters** in the wallpaper stops the relay. Pausing suspends sharing. Changing the audio source, restarting the input or quitting the sender resets it. If the sender disappears, readings clear in under a second of active playback. A wave already in motion can take longer to settle.

If the water stays still, check for **Receiving audio** in Vessel or **Live** in the wallpaper. The audio app must keep playing when you lock the Mac. Check that the new saver is selected, the screen is awake and you enabled sharing in the running app.

### Show agent activity

1. In Vessel, open **☰ → Agent activity → Try demo** to learn the signals in the editor. Work stirs the water, tool calls produce wakes, tokens brighten the stars and a pending decision brings sunrise. The demo does not send events to a screen saver.
2. Choose **Listen**. If your agents are not already connected, follow [the hook setup](agent-activity.md). Confirm that a real event moves the meters.
3. Choose **Share with savers… → Share Meters** and leave the app running. As an alternative, use a wallpaper exported with agent nodes in Preview 26 or later. Quit the editor or stop listening there, then use the wallpaper’s menu bar picture frame to choose **Listen for agents** and **Share Agent Meters with Savers…**. Use a single listener. Keep the editor as the listener if it manages links to other Macs.
4. Check that the saver responds. **Stop sharing with savers** turns off the relay without disconnecting the editor. Stopping listening or quitting the sender resets sharing too. Meters fall back to idle after roughly two seconds without updates. A graph’s own fade or simulation can continue longer.

Sharing sends numerical levels and time since each pulse for work, tools, tokens and attention. It includes both client channels and connected Mac slots. It excludes prompts, commands, code, names, session IDs and exact counts. Other apps in your Mac login session can observe or imitate these notifications. Treat them as visual cues only.

### What stays live

Time of Day, Appearance, CPU, RAM, GPU Load and Free Space work directly in the saver when available. They require no running editor. A saver uses its own scene clock and restarts from the saved board. It does not start audio capture, record the microphone, monitor the keyboard, sample the pointer, listen for MIDI, open network feeds or run an MCP server. Design for an attractive idle state.

## Test without installing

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
