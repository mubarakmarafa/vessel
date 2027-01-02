# Driving a camera

Open **Examples → Nebula Flight** and try **Audio → Test bands**. Watch for two different kinds of movement. A kick speeds up the turn. The nearby stars also slide past the distant gas as the camera moves sideways.

- Open **Bass drive** and change **Cruise** to set the speed between beats. Set Rest to zero for a camera that glides to a stop.
- Scrub **Speed** through zero to reverse direction. Change **Turn axis** to pitch for a climb or roll to bank the view.
- For music playing on the Mac choose **System audio**. Capture is opt-in. The original **Nebula** is still available.

## Make a shot

1. Connect **Star Cloud → Point Sprites → Render → Output**. Star Cloud fills a sphere around the origin. Each count step adds 500 stars. The seed determines their positions.
2. Add **Camera** and connect it to Render’s Camera input. Set Z to 0 to stand inside the stars and Zoom to 55% for a wide field of view.
3. Set Speed to 22°/s. Connect **Bass → Control → Speed** and give the Control a Rest of about 15%. A second **Render** can use the same camera. Both see precisely the same turn even when one branch has extra effects.
4. Try **LFO → X** and turn X up to 0.5. Change the LFO speed to taste. Dragging in Output orbits the entire rig. The Camera node turns at the eye.

## Sockets and automation

The default eye is at (0, 0, 4.5) looking down −Z. A cable scales the signed setting on its destination. Choose a nonzero setting for a visible response. Positive yaw looks right. A connected Zoom moves from 100% to the dial value. The table lists destination lanes for MCP.

| Camera input | Lane | Setting | Range |
|---|---|---|---|
| Speed | 0 | `speed` | −180 to 180°/s |
| X | 1 | `x` | −10 to 10 |
| Zoom | 2 | `value` | 25–400% |
| Y | 3 | `y` | −10 to 10 |
| Z | 4 | `z` | −10 to 10 |
| Pitch | 6 | `pitch` | −360 to 360° |
| Yaw | 7 | `yaw` | −360 to 360° |
| Roll | 8 | `roll` | −360 to 360° |

Connect Camera to Render lane 1. For the turn axis set `detail` to 0 for yaw, 1 for pitch or 2 for roll. The graph stores the rig and its connections. Live playback integrates the changing speed over time and eases through changes. A fixed-time render uses the requested signal level throughout that interval. Reopening a project starts a new performance.

Camera acts on world geometry, 3D stars and volumes. Screen-space effects and illustrations stay on the image plane. An unwired Render keeps its original view.

## Check the view

Design for free orbit by default. Share a viewpoint and projection across layers. Use world directions for the sky and reflected rays for water. A flat sunset card can reveal its corners or a second horizon when you turn. Keep labels, borders and final colour effects in screen space.

Check [every angle on Output](mcp.md#check-the-camera-before-delivery) before delivery, including the views captured in a Switcher. For a deliberately single-view piece, [Lock framing](outputs.md#lock-framing) keeps the viewer from moving the shot while authored Camera motion continues.
