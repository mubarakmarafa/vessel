# Play a whole branch as one node

Open [Iris](../examples/Iris.vessel). **Aperture** holds the geometry and material of the inner ring. Scrub **Size** to see the effect at once. Double-click its header to see how the ring is built. Fold it again and the rest of the board returns to its previous layout.

![Editing the ports of a real group in the native editor](group-ports.png)

## Make an instrument

1. Select two or more related nodes. Shift-click their headers or Shift-drag around them. Press **⌘G**.
2. Click **Ports** on the new frame, or select the group and press **⌘E**. Give it a short name. The left side lists each member’s available controls and sockets. Node IDs distinguish two copies of the same kind.
3. Click **+** beside a control or socket to expose it. Rename it on the right for the person playing the patch. For example, a Displace distance can become *Lift*. Use the arrows to put the most useful control first.
4. Choose **Save & collapse**. You can now scrub the group’s controls and patch its exposed sockets directly. **Done** keeps the current fold state. **Esc** cancels the interface edit.
5. Click the chevron, double-click the header or press **⌘Return** to switch views. Drag the header to move the group. On an open frame, rearrange individual members, add a node with Tab inside the frame, or drag a loose node into it. **⌘2** frames the selection. **⇧⌘G** ungroups it.

Vessel initially exposes connections that cross the frame and controls you pinned before grouping. Cables gather at each side of the closed card and stay put when you move the pointer across it. Connect to an exposed socket and the new cable lights that socket before joining the bundle. A hidden socket keeps its existing wire, and removing a port with **×** leaves its node intact. Each published control edits the same value inside the group.

For a tidy presentation, leave your live inputs and Output outside. Group the sources of each shape, then put the lighting and post effects in a second group. A small number of clearly named ports makes it easy to swap a signal during playback.

## Share a group

Select a collapsed card or the header of an open frame. Use **☰ → Save selection as…** (⌥⌘S) to save an ordinary `.vessel` file. Send that file to a collaborator. They can choose **Insert patch…** (⌥⌘O) on an existing board, then connect its inputs and outputs. Internal wires, grouping, labels, order, colors and controls travel together. External wires end at the selection boundary. IDs are remapped to keep the destination intact.

Within one running editor use ⌘C, ⌘X and ⌘V. The clipboard is local to Vessel. Duplicate a selection with ⌘D. Each insertion or duplication is independently undoable. Imported groups are independent copies. The preview supports one level of grouping and up to 64 published ports per group.

## Design notes

The [Blender group interface](https://docs.blender.org/manual/en/5.0/interface/controls/nodes/groups.html) and its [node editor implementation](https://github.com/blender/blender/blob/main/source/blender/editors/space_node/node_group.cc) informed the workflow. The important idea is that the author chooses the public interface. Vessel keeps an editable frame in the same graph. Its [Blood implementation](../groups.blood) records an ordered list of member sockets and labels. Existing cables still refer directly to their endpoints. Closing a frame changes the drawing and hit testing while the evaluator keeps the same geometry and signals.

MCP clients use [`set_group` and `ungroup`](mcp.md#direct-editing) with the same validation and undo rules as local edits.
