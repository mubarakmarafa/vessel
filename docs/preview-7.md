# Preview 7 · Projects

[Download Vessel for Apple Silicon](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.7/Vessel-macOS-arm64.zip) · [Release files and checksum](https://github.com/mubarakmarafa/vessel/releases/tag/v0.1.0-preview.7) · [Vessel Graphs skill](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.7/vessel-graphs.zip)

Click the project name or press **⌘J**. Pick a board to see its Output, then press **Return** to open it. Arrow keys move through previews. **Esc** goes back. Previews use sample inputs and leave the live board alone.

![The native Projects window with a list of local boards and a rendered preview.](projects.png)

## Keep your board

1. Before updating, leave your current app open. Resolve any pending agent proposal you want to keep. **⌘S** saves the live board. Use a fresh, dated filename outside the app for each open board.
2. Verify your saved file contains the expected nodes, links, groups, pins and notes. Keep it untouched. Copy the folder `~/Library/Application Support/Vessel` to a separate dated backup if it exists.
3. Quit normally only after verifying the saves. Keep the previous app until you have checked your work. Unzip the new release, replace **Vessel.app** in Applications and open it. Use **⌘O** to open a working copy of your board. Under **⌘J**, choose **Save in Projects** to keep it immediately, even before editing.
4. Looking for a board from an earlier release? Choose **⌘J → Earlier saves**, select the preview, then **Open as copy**. This also works with older recovery files left after an unexpected quit. The option appears when Vessel finds a recovery file.

## How local projects work

- **Start anywhere.** Opening an example or a file leaves the original alone. The first change creates a local project. Opening the same file again starts from that file. Use **⌘J** to continue your edited version.
- **Make a variation.** Choose **Duplicate** to start a separate project. **Rename** changes its local name. Archive an inactive project to put it away and use **Archived → Unarchive** to bring it back.
- **Watch the checkmark.** After a committed edit, Vessel saves within about two seconds while the editor is idle. It also flushes edits when switching boards and on normal quit. A checkmark next to the name means the local save succeeded. A red exclamation mark means saving failed. Use **⌘S** immediately to save elsewhere. A crash can lose changes since the last successful save.
- **Pick up where you left off.** Launching without a file resumes the last saved or opened library project. Unedited examples, active selections, playback position, input permissions and pending agent drafts are outside the saved graph.
- **Share a board.** Use **⌘S** to save a separate `.vessel` file. Later edits continue in the local project. Export again for an updated copy. Keep backups on another disk or service you trust.

## Before an agent edit

![The version picker shows a 76-node Alpenglow board before an approved voice-driven edit.](project-versions.png)

You can watch a proposal in **Observe** without changing your live board. **Accept edit** commits a single undo step. For an existing board, acceptance also schedules a **Before agent edit** checkpoint and a new autosave. The same protection applies to direct edits in the live **Patch** session. If you switch projects with a proposal waiting, resolve it first through **View edit** or **Compare**.

Choose **⌘J → Versions**, click an earlier entry and choose **Open as copy**. The original project and its newer changes stay intact. In file mode, work on a copy of the file. The local history belongs to the editor.

## Voice and controls

On a copy of your favorite board, press **⌘K**, choose **Observe → Remix** and copy the prompt for Codex. Add the following brief.

> Make my existing Vessel visualization playable with my voice. Use the open board and the Vessel Graphs skill. Trace its active Output, inspect the pinned controls and render a baseline. Preserve the composition, palette, groups, layout, existing signals and Output. Use `arrange=false`. Leave other branches and files untouched.
>
> Pick a signature motion I can see from across the room. Wire Microphone → Control to that motion. Give it a graceful resting pose in silence and a clear, smooth response to speech. Keep music on its own input. Reuse or add three to five named, pinned Control sliders in one tidy place. Include a voice control and choose the rest for this piece. Use names that describe what changes on screen. Check the controls work in the popped-out viewer.
>
> Compare output PNGs at a fixed time with `simulate.microphone` at 0, 0.35 and 0.8. Hold the other inputs fixed. Inspect the board, check diagnostics and benchmark the strongest draft before review. Fix any clipping, overlaps or unreadable motion. Submit one complete `vessel_preview_patch` with `review:true` for me to accept. Keep capture off and wait for my decision. Explain the sliders and how to enable the mic.

After accepting, press **⌘I** for the controls or hover near the top right of the popped-out Output. Choose **Audio → Microphone** and allow access when macOS asks. To keep music driving the frequency bands, choose **System audio** and then **Add mic…** on the Microphone node. **Audio → Off** stops both. The agent can simulate levels. Real mic readings stay on your Mac. [Try this on Echo Ridge](preview-6.md#turn-a-voice-into-a-landscape).

## Storage and recovery

Projects live under `~/Library/Application Support/Vessel/Projects`. Each saved version is an ordinary `.vessel` file. The library keeps 12 recent autosaves, up to six older saves from separate 15-minute periods of activity and up to five checkpoints from before agent edits per project. Autosave is local to this Mac.

Vessel validates the graph and writes a new file atomically before pruning older versions. If a second window has saved a newer version, Vessel forks your edits into a copy. If the most recent file cannot be read on launch, Vessel tries an earlier readable version. Further edits to that recovered version go into a new copy. If the library is busy at quit, Vessel attempts a separate recovery file under **Earlier saves**.

## Checks

Build 10 uses Blood 0.0.26 and embedded Metal shaders. The graph file format is unchanged.

- All 292 tests passed in both the normal and AddressSanitizer release runs. The compiler check, lint and build passed.
- The 4,565,589-byte Apple Silicon ZIP passed checksum verification. The extracted app passed strict signature verification, stapled ticket validation, Gatekeeper assessment and the macOS pre-distribution check.

- The upgrade test compared 12 boards with Preview 6, including a custom edit and [Echo Ridge](reference/Echo-Ridge.vessel). All 621 nodes, 666 connections, 59 groups and pinned controls matched. A fixed-time render of the custom board matched byte for byte.
- Native tests covered quitting before the autosave timer, terminating after an autosave, reopening a project, renaming, duplicating, archiving and restoring an earlier save. A 152-node recovery file made in Preview 6 reopened with its custom note intact. Tests also cover undo and redo across projects, stale windows, locked storage and a damaged latest version.
- A live MCP client in Observe previewed a microphone remix at three simulated levels. The original 76-node graph stayed unchanged until approval. After acceptance, opening the checkpoint as a copy recovered the earlier graph byte for byte while retaining the 77-node remix. This tests the graph and simulated input. Live microphone capture needs a Mac with an input device.
