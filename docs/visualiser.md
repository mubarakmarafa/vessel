# Vessel as a live visualiser

Build a patch at the desk, then leave its Output fullscreen. The reference is the delight of Windows Media Player visualisations, with the freedom to choose the inputs and draw the instrument yourself.

Pulse is the first example. CPU activity bends a spiral, memory use changes the dots, and an optional system audio tap lights the glow. A source should show its reading before it is wired. Values are normalised, then smoothed and applied to a parameter. The patch stores the mapping, never a recording or an audio permission.

Future sources include network traffic, weather and GitHub activity. Treat a commit as an event that triggers a short envelope. Treat a changing metric as a continuous signal. Both should work with the same sockets, range controls and fullscreen output. An offline demo should always work without signing into a service.
