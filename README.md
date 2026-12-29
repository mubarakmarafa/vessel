# Vessel

A native Mac instrument for abstract motion graphics. The idea is to shape points with fields, instance geometry, then patch a Render node into compositing effects in the same graph. Eventually humans and agents will edit that graph together over MCP.

**M0 feasibility spike.** Today you can play a spiral of 50,000 GPU instances with feedback, lens distortion, glare and grain. The graph editor, custom nodes and MCP are still on the [roadmap](docs/spec.md).

![Vessel running on an M4 Mac, showing a teal spiral with gold edges](docs/m0-proof.png)

## Run on Apple Silicon

Use a Mac with Xcode Command Line Tools and a graphical session. Tested on macOS 27.2.1. From the repository root, install the pinned [Blood](https://github.com/anomalyco/blood/releases/tag/v0.0.26) toolchain if needed.

```sh
curl -fsSL https://blood-lang.org/install.sh | sh -s -- --version 0.0.26
export PATH="$HOME/.blood/bin:$PATH"
blood --version
blood pkg fetch
blood build -o vessel
./vessel
```

Press **⌘P** to pause or resume, **Tab** to focus the name field and **Esc** to quit. Names last for the session. The terminal logs wall time every 300 submitted frames.

All Vessel application code is written in Blood. The [renderer](metal.blood) calls Apple’s Metal API directly through Blood’s Objective-C interop. The GPU runs [Metal Shading Language embedded in Blood](shader.blood). Blood’s own `pkg/ui` supplies the native window. See the [M0 measurements and limitations](docs/m0-findings.md).

Blood is pre-alpha. We pin **0.0.26** in `package.blood` and commit `package.lock`. Upgrade deliberately with a new benchmark and a review of compiler migrations.

[MIT](LICENSE)
