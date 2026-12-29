# Vessel as a live visualiser

Build a patch at the desk, then leave its Output fullscreen. The reference is the joy of Windows Media Player visualisations, with the freedom to choose the inputs and draw the instrument yourself.

- [Pulse](../examples/Pulse.vessel) bends a spiral with CPU load, sizes its dots with memory usage and uses optional system audio for bloom.
- [Spectrum](../examples/Spectrum.vessel) maps three audio bands to the size, colour and glow of 768 cubes. Turn on **Test bands** to play it silently. Try swapping Bass and Treble.
- [Spheres](../examples/Spheres.vessel) starts with a sine wave. Connect CPU History or RAM History to Map Range for a rolling view of recent samples.
- For a visualiser of your own, connect **JSON Data** to a local metric or **GitHub Activity** to a public repository. A changing reading drives a continuous value. A new commit produces a brief pulse.

Use ⌘I to see pinned controls on the canvas and Tab to show them while presenting. Read [Live signals](reactivity.md) for the mapping rules, data format and session permissions.
