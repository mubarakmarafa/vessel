# Turn Alpenglow into Indigo Pass

Start with [Alpenglow](../examples/Alpenglow.vessel) and a simple constraint. Keep the mountains. Give the moon to the music.

| Alpenglow | Indigo Pass at rest | A bass hit |
| --- | --- | --- |
| ![Sunset over a purple ridge](reference/indigo-sun0.png) | ![Moonlight on the same ridges](reference/indigo-artwork.png) | ![The moon swells above the mountains](reference/indigo-bass.png) |

[Open the finished board](reference/Indigo-Pass.vessel) · [Download the file](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.4/Indigo-Pass.vessel)

The screenshots and Indigo Pass file use the [original sunset version of Alpenglow](https://github.com/mubarakmarafa/vessel/blob/v0.1.0-preview.4/examples/Alpenglow.vessel). The current example already has a moon. Use **Time of Day** to hold the scene at midnight while you work on the bass response.

## Make your own variation

1. Open **Examples**, hover over **Alpenglow** and click **Remix ↗**. With a keyboard, highlight the tile and press **⌥Return**. To start from your edits, stay on the board and press **⌘K → Remix**.
2. Choose **Observe**. Copy the prompt for Claude Code or Codex and paste it in the host with your direction. The [connection guide](mcp.md) covers setup, the optional skill and what gets shared.
3. Ask for a change you can see and a control you can play.

> Keep the mountain silhouettes and CPU motion. Set Time of Day to midnight and keep the indigo sky. Make the moon swell when the bass hits and give me a Moon size slider. Show me a quiet frame and a bass hit at the same moment. Send the edit for review.

4. Choose **Compare**. Compare **Current** and **Proposed**, then switch between **Graph** and **Output**. Keep the proposal with **Accept edit** or discard it. **⌘Z** reverses the whole change. Save your own copy with **⌘S**.
5. Try **Audio → Test bands**. Open **Controls** with **⌘I** and move **Moon size**. Switch to **System audio** when you want to use real music. Turn agent access off when you finish.

![The proposed board with a Bass node feeding the Moon group](reference/indigo-review.png)

## Where the motion comes from

The original CPU signal still feeds the ridges. The old Sun size control now sets the moon’s resting size. Inside **Moon**, a displacement along the surface normals makes the silhouette grow when the Bass signal rises. The extra light and mottling come from the material. You can swap Bass for another signal without rebuilding the scene.

## What we checked

An independent agent built the variation through a local MCP SDK client using the copied prompt. We replayed the same proposal against a copy of the file and in a running Vessel window. All 58 starting node IDs survived. Eight new nodes brought the graph to 66. Observe rejected a direct write and left the graph unchanged until local approval. The 73 operations applied together, ten verification images matched their previews, and one undo restored the exact original graph.

The three images above use the same time, zero seconds. The first two use zero input and the last uses simulated Bass at 1. With audio off the image matched silence. The test exercised the real MCP server and Metal renderer. It used synthetic levels for repeatability. For earlier host-specific trials see [the reference studies](reference/README.md).
