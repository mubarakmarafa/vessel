# From an image to an editable patch

We gave Claude Code and Codex a still, an empty Vessel board and the MCP tools. The clients could inspect node descriptions, choose a composition and look at their own renders. They received no source graph, preset recipe or code for the pictured scene. In these trials all the geometry in the result comes from individual nodes.

These are visual studies, not pixel-match scores. Each image is one instant. The important test is whether you can open the resulting file, change the camera or move a wire, and still have an interesting piece in motion.

## Proposals in the live editor

| Reference | Agent’s Output |
| --- | --- |
| ![Gold ring with red bouncing beads](Ruby-ref.png) | ![Codex study in red and gold](Ruby.png) |
| A still from [Hop](../../examples/archive/Hop.vessel) | **Codex** · [Ruby](Ruby.vessel) · [Graph](Ruby-board.png) · 27 nodes in 3 groups |
| ![Three overlapping families of colored lines](Weave-ref.png) | ![Claude Code study of a woven surface](Weave.png) |
| A still from [Loom](../../examples/archive/Loom.vessel) | **Claude Code** · [Weave](Weave.vessel) · [Graph](Weave-board.png) · 36 nodes in 5 groups |
| ![A sculptural ring of red and silver plates](TidalOrbit-ref.png) | ![Codex interpretation with silver and red fins](TidalOrbit.png) |
| A still from [Torque](../../examples/Torque.vessel) | **Codex** · [Tidal Orbit](TidalOrbit.vessel) · [Graph](TidalOrbit-board.png) · 25 nodes in 4 groups |

- **Ruby** captures the colored beads and their arc. The ring is rounder and the spacing differs. Try Bass. The original proposal had awkward wire routing. We used Arrange after accepting, which changed only the layout.
- **Weave** captures the palette and the pinched crossings. The green strand turns at a different angle. Try **Agent activity → Try demo**. Work and tokens pull the strands in different ways.
- **Tidal Orbit** has a heavier top edge and a different red pattern. Bass opens the ring. Attention brightens it. The agent tried both inputs independently at the same time in the animation, then checked the board.

All three trials used **Observe**. We verified that the active graph stayed blank before approval. We clicked **Review edit** and accepted each proposal in Vessel. At zero seconds the committed graph reproduced the offered PNG byte for byte. Reopening the files above reproduced those same PNGs on the test Mac. This checks the preview-to-commit path. The reference is a separate picture.

### What changed after the trials

The first client could see the artwork but had to guess at layout. Both image tools can now render a private fitted board with `view: "board"`. You can also try Arrange while reviewing.

Claude Code attempted a larger weave early in its run. That draft exceeded the old 128-operation limit and the four-deformation draw layout. The client made the smaller version shown above. After expanding the limits we replayed the original 212 operations without rewriting them. Here is the [63-node draft](Weave-Large.vessel) and its [render](Weave-Large.png). The draft exposes the ends of the strands. The smaller version fills the frame more convincingly.

The last Codex run started with 58 operations and used `from_preview` to iterate. Fourteen previews produced a final proposal of 147 operations. Reusing previews leaves room to test the same graph at different times and input levels. [See the protocol and examples](../mcp.md#iterate-on-a-preview).

## Earlier file-mode trials

The first reference came from an [original image generation prompt](prompt.md). Both hosts got that same picture and a brief to control the motion with CPU load. One produced a denser belt. The other let the outer rows peel away. Neither matches the light, scale and silhouette of the still exactly.

| Generated reference | [Codex graph](Orbit-Codex.vessel) | [Claude Code graph](Orbit-Claude.vessel) |
| --- | --- | --- |
| ![Orange core and silver rings](orbit.png) | ![Codex’s 18-node orbit](Orbit-Codex.png) | ![Claude Code’s 24-node orbit](Orbit-Claude.png) |

We also used two early development stills as briefs for a moving falloff and a turning sculpture.

| Reference | Editable result |
| --- | --- |
| ![Early tile study](Lift-ref.png) | [![Codex tile study](Lift.png)](Lift.vessel) |
| Sphere moving over a grid | **Codex** · [Lift](Lift.vessel) · 22 nodes · Typing |
| ![Early slatted ring](Ember-ref.png) | [![Claude Code ring](Ember.png)](Ember.vessel) |
| A slatted silver ring with red light | **Claude Code** · [Ember](Ember.vessel) · 19 nodes · Bass |

The file tests used disposable copies and scoped write access. In the first noninteractive Codex run the host could preview but could not ask for approval to commit. We authorized just the patch tool for that disposable file and replayed the candidate. No persistent host settings changed.

## Try it

1. Open a fresh Vessel board and click **Build with an agent**. Select **Observe** and copy the reference prompt.
2. Attach one of the images above in your host. Ask it to construct the piece from individual nodes, expose two controls, and show what happens when one signal changes.
3. Use **Review edit** in the native window. Compare the proposed graph and its Output before accepting.

To inspect a result directly after building, run `./vessel docs/reference/TidalOrbit.vessel` or open the file with ⌘O. For the CPU studies the reference renders use `{"time":1.035,"simulate":{"ram":0.45}}`. The others use `{"time":0}` in a fresh file session. Live inputs and GPU differences can change the picture.
