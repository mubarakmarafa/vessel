# Canvas interaction notes

These decisions came from testing the [Weave graph](reference/Weave-Large.vessel), Spheres and Spectrum in the native editor. The [canvas guide](canvas.md) lists the gestures and shortcuts.

## Keep the graph as the overview

At 960 × 600, Weave’s 63 cards fit at about 16%. Each regular card is only 34 points wide. At 1360 × 790 it is still only about 50 points wide. Full rows of values and sockets competed for the same few pixels, and a small drag intended to navigate could edit a parameter.

[Apple Freeform](https://support.apple.com/guide/freeform/change-a-boards-appearance-frfm000074a4e/mac) and [Blender’s node editor](https://docs.blender.org/manual/en/5.4/interface/controls/nodes/node_editors.html) separate framing everything from framing a selection. [Figma’s view menu](https://help.figma.com/hc/en-us/articles/360041065034-Adjust-your-zoom-and-view-options) puts magnification beside the available view commands. Vessel keeps those commands together in the percentage control next to Fit.

At overview scale, simplify the actual cards. Keep the same positions, cable paths, Output picture and selection. Show full names at the size of the interface on hover or keyboard selection. A small tile can be framed directly. A permanent minimap would consume space and repeat the same dense diagram.

## Give navigation priority over editing

On a fitted Spheres graph, dragging the middle mouse button across Sine moved the card and wrote an undo step. Dragging blank space cleared a two-card selection before movement began.

[Blender](https://docs.blender.org/manual/en/5.4/interface/controls/nodes/node_editors.html) supports middle-button navigation. [Miro’s gesture guide](https://help.miro.com/hc/en-us/articles/360017731053-Using-Miro-with-a-mouse-trackpad-or-touchscreen) distinguishes trackpad movement and wheel zoom. [TouchDesigner](https://docs.derivative.ca/Network_Editor) gives the network and its viewers separate interactions. In Vessel, a deliberate pan takes precedence over adjusting a value or moving a node. Blank clicks wait for release before clearing selection. The active Output picture keeps direct orbit, camera pan and camera zoom.

Opposite wheel steps previously drifted from 45.55% to 41.84% after twelve steps each way. The new factors are reciprocal and preserve the world point under the pointer. Large commanded jumps ease over 190 ms, respond to input immediately and honor Reduce Motion.

## Find existing work without touching the patch

[Blender’s Find Node](https://docs.blender.org/manual/en/latest/interface/controls/nodes/selecting.html) locates existing nodes. [Miro’s keyboard navigation](https://help.miro.com/hc/en-us/articles/11997028019858-Keyboard-navigation-while-working-on-boards) uses directional movement between objects. [React Flow’s accessibility guide](https://reactflow.dev/learn/advanced-use/accessibility) covers arrow-key movement, larger Shift steps and keeping the active item visible.

Vessel separates finding a particular card with **⌘F** from adding a new type with **Tab**. Search visits a collapsed group once, even when several of its members match. A preview never opens a group, changes the active Output or writes history. Arrow keys pan an empty selection, nudge a selection, or move to a neighboring card with **⌘**.

## Show the result of a drop before committing

[React Flow’s viewport options](https://reactflow.dev/api-reference/react-flow) include edge panning while connecting, dragging or selecting. [Blender’s link editing](https://docs.blender.org/manual/en/5.0/interface/controls/nodes/editing.html) places rewiring at the socket. Vessel keeps its cable shape and compatible-node insertion. A white lead, target marker and short description all reflect the same proposed operation. A bad drop leaves the original connection intact. Esc also restores any view movement caused by holding the pointer near an edge.

Clicking a cable identifies one destination input. This matters when Grid feeds several nodes. A shared collapsed bus can represent multiple inputs, so it requires expansion before individual cables can be removed.
