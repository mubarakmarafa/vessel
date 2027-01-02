# Finding your way around a patch

Press **⌘0** to see the whole graph. Point at a small card to read its name, then double-click it to zoom in. To find an existing node by name, press **⌘F**. To add another node, use **Tab**.

## Move around the board

| Action | Gesture or key |
| --- | --- |
| Pan | Drag empty canvas or scroll with two fingers. Hold Space and drag, or use the middle mouse button, to pan over a card. |
| Zoom at the pointer | Pinch, use the mouse wheel, or press **⌘+** or **⌘−**. |
| Set an exact zoom | Click the percentage beside Fit, type a value from **1%** to **200%**, then press **Return**. Decimal points and decimal commas both work. |
| See the whole graph | Click Fit or press **⌘0**. If all the nodes are offscreen, click the **Fit graph** prompt. |
| Work at 100% | Press **⌘1**. A selection becomes the center of the view. With no selection, the center stays fixed. |
| Frame selected nodes | Select one or more nodes and press **⌘2**. |

With free framing, dragging inside the active Output picture orbits its camera. Shift-drag pans the camera, and a pinch or wheel zooms the picture. To hold a shot, hover over Output and choose [Lock framing](outputs.md#lock-framing) beneath the picture. To move the board over the picture, hold Space and drag.

At small scales, point at a value to see its full name and amount. The smallest Transform rows use **−.04** for **−0.04** and a single **°** beside the three rotations. Drag an axis to adjust it, double-click to reset it, or press **Esc** during a drag to restore it. Pause over a note to read its full-size preview.

Below 32%, double-click a tile to focus it before editing. If two sockets would touch, the overview shows the short red connection between them. Zoom in to see each socket separately.

## Edit the picture

Choose the Output you want to work on, then press **E**. Try dragging a slider and a curve handle on [Viaduct](scene.md#redirect-the-train). Press **E** again to put the tools away. If Vessel made room for you by enlarging a small Output, it puts the graph back where you left it.

Select a node with a value and click **Pin control** on the bottom toolbar. Its slider joins the [Output controls](scene.md#one-editing-view). Click a slider label to enter a value. Press Return to apply it or Esc to cancel.

## Add a node

![The Add node browser with Geometry expanded and the help for Cube visible](node-browser.png)

- Press **Tab** or double-click empty space. Start typing to search across the library. Hover or move with **↑** and **↓** to read the explanation below the list. The explanation stays in place as the selection changes.
- To explore by category, clear the search and press **←**. Step through categories with **↑** and **↓**. Use **→** to expand a section and **Return** to browse its nodes.
- Drag from a socket to empty space to see compatible connections. You can start at either end. When more than one socket fits, read the help before confirming. For example, an Ico Sphere can supply the points or the object that gets copied.

![Choosing whether an Ico Sphere supplies the points or the instance](socket-choice.png)

## Find a node

![Find matches Render inside the Studio group in Spectrum](find.png)

Type part of a node name, control label or note into **⌘F**. The white corners show the current match on the board. Use **↑** and **↓** to step between matches. Press **Return** to select and frame one. Press **Esc** to return to your starting view and selection. A matching node inside a collapsed group leads to the group, which stays closed.

Use **⌘** and an arrow key to move from one card to a nearby card in that direction. With no selection, the first press picks the card nearest the center. Add **Shift** to extend the selection.

## Move cards and connect them

Shift-click headers or Shift-drag a box from empty space. The outlines and count update as you drag. Move the group by dragging a selected header. Hold a card or cable near an edge to bring more of the graph into view. **Esc** cancels a drag.

Arrow keys move a selection by one board point. Hold **Shift** to move ten points at a time. Repeated steps undo together with **⌘Z**. With no selection, the arrows pan the board.

Hover a cable to see its endpoints. Click the cable, then press **Delete** to disconnect just that input. Press **Esc** to clear a cable selection. If several connections share a collapsed group’s pin, expand the group to choose the exact wire.

Drag a socket to connect it. An occupied target shows which source you would replace. A crossed socket explains why the drop is unavailable. If the pointer is exactly between two nearby targets, move closer to the one you want. Pull a connected input into empty space to unplug it, or drag a free socket into empty space to choose a compatible node. Releasing outside the window cancels the connection.

When you choose a compatible node, its socket lands where you released the cable. If the new card would overlap another, Vessel looks for nearby space and brings the connection into view. Existing cards stay where you put them. **⌘Z** removes the new card and connection together.

## Try it in Spheres

1. Press **⌘F**, type **Ico**, then press **Return**. Press **⌘0** to see how Ico Sphere feeds Instance on Points.
2. Drag from Grid’s output to the occupied **Instance** input. Check the replacement prompt before letting go. Press **⌘Z** to restore the sphere.
3. Click the cable from Grid to **Points** and press **Delete**. Undo to restore that one connection.

The [large Weave patch](reference/Weave-Large.vessel) is a good place to try **⌘F** with **Transform**, then step through its nine matching nodes.
