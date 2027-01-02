# Turn a patch into a Mac app

Put a live scene on a spare display, leave it behind your desktop icons, or hand it to an agent to give it a name and a custom icon. The finished app has its own copy of the Vessel player, the board and its embedded artwork. It can open after you quit Vessel. It doesn't need the Blood compiler, a checkout or an agent.

## Try it with Blue Hour

Open [Blue Hour](reference/Blue-Hour.vessel) with **⌘O**. It's a remix of After Hours. Click **Mode** on the Appearance node and try Light, then Dark. Leave it on **Follow Mac** when you save the app.

| Light | Dark |
| --- | --- |
| ![A sunset behind the record player](reference/Blue-Hour-Light.png) | ![A crescent moon over the city lights](reference/Blue-Hour-Dark.png) |

1. Open the project menu at the upper left and choose **Make a player…**.
2. Pick **Window** or **Wallpaper** and use the Save button. Choose a fresh name, for example *Blue Hour*. Existing apps stay intact.
3. Open the resulting `.app` in Finder. You can quit the editor.

A direct save uses the Output for its icon and signs the app ad hoc for this Mac. It takes a snapshot of your current board, including unsaved edits. It neither changes the project's Save destination nor updates an earlier player. Keep a `.vessel` copy for future edits. Make another player to pick up later changes.

## Save a screen saver

**Make a player… → Screen saver** saves a copy for macOS to run. In an exported wallpaper, choose **Save Screen Saver…** from the picture frame in the menu bar. Open the saved file in Finder, install it, then choose it in System Settings. Export an older wallpaper again from its original board to get the new menu items.

**Setup & live inputs** shows which signals your board uses. If both the editor and the wallpaper should close, choose [Background meters](screen-saver.md#background-meters). Enable just the inputs you want. The waveform menu belongs to the optional login item.

To [share music for one session](screen-saver.md#follow-music), choose **Wallpaper** in the guide. Open your wallpaper's picture frame menu, choose **Enable system audio** and then **Share Music Meters with Savers… → Share Meters**. For [agents](screen-saver.md#show-agent-activity), choose **Listen for agents** and **Share Agent Meters with Savers… → Share Meters**. Keep the wallpaper running. Repeat after reopening it.

## Play in a window

Move the pointer to the upper right or press **E** for the pinned controls. In a standalone player, **E** keeps the panel open. Use Vessel itself to edit geometry. Select **Inputs** to enable a source that the patch uses. Try **Test bands** before enabling audio. macOS may ask for permission on the player's first use of a device. Optional inputs start off on each launch.

| Gesture | Action |
| --- | --- |
| **⌘P** | Pause or resume |
| **F** | Switch between Fill and Fit |
| **0** | Reset a freely movable camera |
| **⌘Z** / **⇧⌘Z** | Undo or redo a control change |
| **⇧⌘D** or **Desktop** | Send this player to the desktop |
| **⌘W** | Close the player window |

Controls adjust the current run. Open the source project in Vessel to change the defaults. Live services such as the WebSocket listener belong to the running player. They don't inherit a connection or URL from the editor.

The player keeps each scene’s [framing choice](outputs.md#lock-framing). Drag to orbit, Shift-drag to pan and pinch or use the wheel to zoom a free view. Locked shots hold through these gestures and **0**. Camera animation, controls and water strokes still work. Pressing **E** affects the controls panel independently.

## Run behind Finder icons

A wallpaper app draws into a native, click-through window behind the icons on one display. Your ordinary wallpaper is still there. Quit the player to uncover it. Vessel leaves System Settings and login items alone. A wallpaper app starts in the menu bar. A player started in a window can also move to the desktop.

Click the picture frame in the menu bar to pause, resume, move to the next display, return to the window or quit. For a music-driven wallpaper, connect **Bass**, **System Audio** or another playback input to a visible control before exporting.

1. Open the wallpaper's menu and choose **Play test bands**. The simulated beats are silent. Look for movement.
2. Choose **Enable system audio** and allow the exported player to capture system audio if macOS asks. Play something in another app. Check the menu again. **Live** means the tap is receiving sound. **Silent** means it is receiving quiet buffers. **No samples** means no new buffers have arrived. Stop and re-enable audio to retry. For microphone-only graphs use **Enable microphone**.
3. Each export is an independent app. Optional inputs start off on each launch. To use a player made before Preview 11, choose **Return to Window**, press **⌘I**, open **Inputs**, choose the source and press **⇧⌘D**. The same controls and input choices follow you between the window and desktop for this run.

### Wallpaper performance

Click the **picture frame → Quality** in the menu bar. The first line shows the current target or why playback paused. Your choice stays with this player across launches. It leaves the board, editor and windowed player settings alone.

| Mode | Plugged in | When to use it |
| --- | --- | --- |
| **Auto** (default) | 24 fps at rest, up to 30 fps with input | Everyday use. Picture detail adapts to GPU load. |
| **Eco** | Up to 15 fps at a lower resolution | A quiet background while you work. |
| **Full** | Up to 60 fps at 1728 × 1080 | A performance or a projector with GPU capacity to spare. |

On battery, every mode tops out at 15 fps. Low Power Mode limits the wallpaper to 1 fps, even when plugged in. Actual performance depends on the graph and the Mac. These are rendering targets. The scene clock keeps moving in real time while visible.

Auto responds to activity such as live audio, a MIDI change, typing, cursor motion, agent events or incoming data. It holds the faster rate for two seconds after the last activity. A running clock, a silent audio feed or a connected but idle MIDI controller can stay at 24 fps.

**When the desktop disappears**, the simulation freezes. After the initial frame, the player skips rendering when macOS reports the window hidden, fully covered, off the active Space or on a sleeping display. It keeps checking for a return and servicing the menu. It releases audio, microphone and MIDI inputs after 1.5 seconds under cover, or immediately on manual pause or display sleep. It resumes from the held scene without replaying the hidden time. A visible strip of desktop can be enough for [macOS to count the window as visible](https://developer.apple.com/documentation/appkit/nswindow/occlusionstate-swift.property).

For music, start with **Enable system audio** in the picture frame menu. Preview 27 adds two independent options for the current session.

- **Keep Audio Active When Covered** keeps the analyzer following system playback while the desktop is hidden. The scene holds its last frame and resumes with current levels. This uses more power than letting the analyzer sleep.
- **Share Music Meters with Savers…** lets a [music screen saver](screen-saver.md#follow-music) request levels on demand. The analyzer can wake for a saver and go back to sleep when requests stop. You can leave **Keep Audio Active When Covered** off for this. Neither option keeps the microphone or MIDI active under cover. Pause suspends both.

If you enable agent listening, a covered wallpaper continues receiving hook events even while rendering is paused. It can relay numerical meters to a screen saver when you opt in.

**With multiple displays**, enable **Quality → Pause When Pointer Leaves Display** to pause after the pointer spends a second on another screen. Bring it back to resume. This option checks which display contains the pointer without sending positions to the graph. It starts off so a projector can keep running while you work on your laptop. **Move to Next Display** moves the wallpaper itself. If you disconnect that display the player falls back to the main one.

**Already made a player?** Each export embeds its own runtime. Open the source board in a build with these controls and choose **Make a player… → Live wallpaper → Save Wallpaper App…**. Give it a new name. Quit the old player before opening the new one.

## Give the player its own icon

Choose **Make a player…**, select the launch mode, then click **Copy for Codex** or **Copy for Claude Code**. The prompt points at a private, temporary snapshot of the board and a preview PNG on your Mac. Paste it into a local agent with a short art direction. For example,

> Call it Blue Hour. Use an indigo vinyl record with a warm crescent label for the icon. Keep it readable in the Dock.

The agent only needs the local snapshot and the executable. The prompt asks it to verify the signature, keep the icon source and delete its two temporary files when finished. If you discard the prompt, its snapshot can remain in the temporary directory. Treat the board and PNG as private and review your agent's access to local files.

<img src="quill-icon.png" width="190" alt="Mac player icon with cherry, coral and marigold paper coiled into a spiral">

For the Quill player we generated [the source artwork](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.10/Quill-Icon.png) with OpenAI ImageGen using this prompt.

> A square, full-bleed icon illustration for Quill, a living paper sculpture. On warm ivory card, three upright strips of matte paper in deep cherry, hot coral and marigold trace a single generous spiral and escape together toward the lower right. A small marine turquoise return curl crosses under the tail. Seen from just off overhead, fine cut edges, softly cast shadows, palpable thickness. One bold, almost circular silhouette, centred in the middle 70% of the square, readable even at 32 px. Crisp and spare. No lettering, frame, border, corner rounding or app mockup.

Vessel resizes the artwork, applies a Mac icon mask and packs ten resolutions into an ICNS. Supply a square PNG, 512 to 4096 pixels across, under 16 MiB. Use full-bleed art and keep the important shapes in the central 70%.

## Command line

With Vessel installed in Applications, run these commands from the directory containing your saved board.

```sh
vessel="/Applications/Vessel.app/Contents/MacOS/vessel"
mkdir -p "$HOME/Applications"
"$vessel" wrap Blue-Hour.vessel "$HOME/Applications/Blue Hour.app" --wallpaper
codesign --verify --strict "$HOME/Applications/Blue Hour.app"
```

For a custom icon and an Apple Development identity, first check the identities available in your login keychain.

```sh
"$vessel" wrap --identities
"$vessel" wrap Quill.vessel "$HOME/Applications/Quill.app" \
  --icon Quill-Icon.png --sign development
codesign --verify --strict "$HOME/Applications/Quill.app"
```

- Use `--sign development` with exactly one valid Apple Development identity, or supply the full fingerprint shown by `wrap --identities` to select one. The default is `--sign adhoc`. No password or private key belongs in an agent prompt.
- For the icon choose `--icon frame` (default), `--icon vessel` (bundled mark), or a square PNG path.
- Use a new app name, up to 48 columns wide. `wrap` stages the bundle beside its destination, checks the code signature and publishes the finished app with an exclusive rename.
- The downloaded Vessel editor is signed and notarized. The players you make locally have their own signatures. They do not inherit the editor's notarization. These instructions cover personal use on this Mac. For distribution, review your rights to the board, artwork and [icon assets](icons.md) and arrange your own signing and notarization.
