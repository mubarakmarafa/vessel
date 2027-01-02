# A wall of live pictures

[Download Signal Room](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.17/Signal-Room.vessel) and open it with **⌘O** in Preview 12 or later. It contains ten editable groups and eleven Outputs. The big one on the right starts on Quill. Double-click Switch to zoom in. Click **Lightwell** in the Switcher to cut to refracted light, or **Nebula Flight** to move through the stars. Use **Audio → Test bands** to try the audio connections in silence.

![Ten feeds and the current scene in the native Vessel editor](signal-room.png)

## Compare

Give each scene its own Output. Click the picture on a card to make it active. The active Output gets priority, follows the camera gestures and supplies the picture for **F**, **Pop out**, the canvas background and an agent's normal frame request. Presenting hides the other cards. Popping out leaves the other previews playing on the board.

Each card can have different framing. Drag and zoom one to inspect it, then select another. The other images share a smaller Metal renderer. Each gets its own picture and feedback history. They refresh in turn, with a limit of 32 visible secondary cards. Pan away from a heavy branch or collapse the group containing its Output to stop updating that preview. Hiding a group upstream while leaving its Output visible keeps the picture playing.

## Lock framing

For a poster or another deliberate single view, compose the shot and hover over the Output card. Click **Lock framing** below the picture. Choose **Unlock framing** there to continue from the same pose. Either change is undoable. A new scene or an older board starts free.

Orbit, pan, zoom and reset leave a locked view in place on the card, in Present, in the popped-out window and in an exported player. Authored Camera motion, time, music, on-scene handles, water taps and strokes and performance controls keep working. Fit and Fill still choose how the picture fits its window. Pinning the controls panel is independent.

## Switch

1. Add **Switcher** with **Tab**. With at least two connected Outputs, click **Gather** on the empty Switcher. This fans out the textures feeding the existing cards and connects the result to a program Output. The original cards stay in place. **⌘Z** undoes the whole operation.
2. To wire it yourself, drag a texture from a Render, effect or other texture source to the next spare socket. The Output card is the end of a chain. Branch from the cable feeding it.
3. Name the groups so the scene list is easy to scan. Click a row to select it. The current scene is also a pinned control by default. In the detached viewer, move the pointer to the upper right to find the controls.
4. Place effects specific to a scene before Switcher. Put a shared grade or Aspect Ratio after it. If you want two pictures to blend, use **Composite**.

Gather copies each existing viewer's camera and lock setting at the time of wiring. Manual wiring does the same when a texture already has an Output. If a texture has several viewers, the active one wins, then the first by ID. Moving the source viewer later leaves the saved shot alone. Reconnect a texture after reframing to take a new snapshot.

On the program Output, **Lock framing** applies to the selected Switcher scene. Camera gestures on the program add an offset to the free shots. A locked shot keeps its own view even if you orbit another scene before returning to it. To adjust just the lock on a saved shot, select its row and use the program Output’s framing button. Unlocking keeps the picture in place. **Reset** then clears the program offset and restores that scene’s captured pose. [Set the same choice with MCP](mcp.md#lock-framing-for-a-deliberate-single-view).

| Mode | Without a signal | With a signal |
| --- | --- | --- |
| Select | Click a row or scrub the scene number. | 0–1 spans the connected scenes in order. Try Cursor X or Control. |
| Step | Advance every four seconds in order. | Take the next scene on a rising edge. Try Beat. |
| Shuffle | Visit every scene once per round, advancing every four seconds. | Take the next shuffled scene on a rising edge. Try Typing. |

A trigger fires at 0.5 and rearms at 0.25 or below. Holding a signal high triggers once. Disconnect the signal for manual selection. A connected but inactive trigger waits for its source. Shuffle avoids repeating the last picture across rounds when there is a choice. Save stores the starting scene and mode. Playback time and live signal levels belong to the session.

## Performance

The Switcher renders only the selected route to its destination. A separate Output on an unselected route still requests its own preview. If you only need one picture, remove the other Output cards and keep their upstream nodes. A small active card on a multi-Output board can use a 960 × 600 surface with full geometry and the usual multisampling. Enlarging the card, presenting or popping it out restores the standard 1728 × 1080 surface.

Secondary images use 384 × 240 targets. The editor adjusts batch size to the measured GPU cost, skips offscreen cards and caps the rate of each preview at about 30 updates per second. The previews use lighter mesh tessellation where possible. Compare fine edges, fast motion and feedback on the active Output. A 60 fps counter in the editor describes the foreground, not the refresh rate of every thumbnail.

## Author with an agent

Use `vessel_describe_node` for Switcher. It has 32 texture sockets on lanes 0, 1, 3, 4 and 6–33. Lane 2 takes the signal. Lane 5 is the outlet. Chain Switchers for larger shows. The scene number is one-based and counts connected sockets, skipping gaps. `detail` is 0 for Select, 1 for Step or 2 for Shuffle.

For instance, with final texture IDs 12 and 28, an unused ID 30 and a new program Output 31, submit the following operations with the current revision.

```json
[
  {"op":"add_node","id":30,"kind":"Switcher","x":900,"y":100},
  {"op":"connect","source":12,"id":30,"lane":0},
  {"op":"connect","source":28,"id":30,"lane":1},
  {"op":"set_param","id":30,"parameter":"value","value":2},
  {"op":"add_node","id":31,"kind":"Output","x":1240,"y":100},
  {"op":"connect","source":30,"id":31,"lane":0},
  {"op":"set_output","id":31}
]
```

Use the next available IDs accepted by the current board. A `vessel_render_frame` request with `view:"board"` samples all visible previews at the same instant. Sequential snapshots do not simulate the history of a stream of live events. Test trigger-driven switching in the running app.
