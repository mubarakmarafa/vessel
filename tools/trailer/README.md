# Vessel trailer

A 30.67-second film, 1920 × 1080 at 60 fps. A node sits in the dark. A red pointer, "your agent", pulls a white cable out of it. The camera makes one unbroken move from that socket to the whole graph, through Output and into the picture. Seven more Vessel pieces follow, then the wordmark, wired in as if it were a node.

The opening scene simplifies the editor to square graphite nodes, sockets, cables and the point grid. The wiring illustrates what the inputs can do. Every full-screen picture is real Vessel output, rendered by [the launch tool](../launch/rushes.sh). The render produces a silent picture. The last command below adds the stereo mix from the release. You can also [supply your own mix](../launch/README.md#sound).

## Render

Needs macOS on Apple silicon, Node 22, FFmpeg with libx264 and a Playwright Chromium (or set `CHROME_PATH`).

```sh
bash tools/launch/rushes.sh            # real Vessel clips, once
bash tools/trailer/setup.sh            # packages and Stageshow, all inside .build/
node tools/trailer/render.mjs film     # .build/trailer/Vessel-picture.mp4 and Vessel-poster.png
bash tools/launch/finish.sh            # .build/trailer/Vessel-trailer.mp4 with sound
```

`film 24` gives a quick draft. The default is 96 exposures per frame. Allow roughly 25 minutes on an M4. The silent master is about 270 MB. The render writes a temporary MP4 before replacing the previous picture.

## Rehearse

```sh
node tools/trailer/server.mjs                            # http://127.0.0.1:5189/
node tools/trailer/render.mjs stills 403,840,1045        # full-quality frames
node tools/trailer/render.mjs sheet 388 420 4            # FROM TO STEP, one contact sheet
node tools/trailer/render.mjs range 380 500              # a short movie
```

The page plays live with five exposures per frame. Add `?frame=960` to hold one. To film a named beat with Stageshow's own tool, leave the server running and use a mark from `MARKS` in [cues.js](src/cues.js):

```sh
repo=$PWD; cd .build/direction/.agents/skills/stageshow && npm i
CHROME_PATH="$repo/tools/trailer/chrome.sh" node scripts/film.mjs http://127.0.0.1:5189/ --at snap-1 --every 50 --count 12 --out snap.png
```

## Change something

| Want | Edit |
| --- | --- |
| Timing, shot order, clip in-points, crop | [src/cues.js](src/cues.js). Then `node tools/trailer/cues.mjs` rewrites the cue sheet |
| Camera, light, layout, cable routes | the `track` keys and `NODES` in [src/scene.js](src/scene.js) |
| Cable weight and stiffness | [src/rope.js](src/rope.js) |
| Bloom, grain, print curve | [src/post.js](src/post.js) |

Camera and light keys are frame numbers in `scene.js`. If you move a cue, move the keys around it too.

## How it uses Stageshow

[Stageshow](https://github.com/benjitaylor/skills) builds looping product demos in React. This is a one-shot film, so it borrows the parts that apply:

- `Stage` hosts the live preview, and its `Act` script names each beat with `mark`.
- The camera-independent moves use the kit's measured curves: `trip` for the pointer's long moves, `enter` for its arrival, `settle` for landings.
- The pointer extrudes the kit's solid arrow. See the [Stageshow MIT license](STAGESHOW-LICENSE).
- Its rules shaped the frame: few real words, one focal object, every motion with a cause, contact sheets before polish.

The nodes and cables are drawn with three.js because the shots need depth of field, edge light and a cable with weight. Stageshow's DOM checks cannot see inside a canvas, so its verdict says nothing about this picture. It reports `inconclusive` here, and its frames land well apart because the page draws slower than it samples. Use `render.mjs sheet` for exact frames.

## How a frame is made

Each frame is the average of many exposures, spread over a 180-degree shutter, the lens and the pixel. That gives true motion blur, focus and soft shadows. The cables are solved once at 240 Hz and stored, so any frame can be rendered alone and matches the full film.

The glass inside Output reverses the film's print curve, so the picture does not shift in color when it fills the screen. Full-screen clips get no grade or grain, only a crop from 16:10 to 16:9, a slow push and dither.

The working files stay in `.build/`. An optimized [copy of the finished trailer](../../docs/trailer.mp4) travels with the repository. The lettering uses the system font of the Mac that renders it.
