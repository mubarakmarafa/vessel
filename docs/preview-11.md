# Preview 11 · Nebula Flight

[Download for Apple Silicon](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.11/Vessel-macOS-arm64.zip) · [Checksum](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.11/Vessel-macOS-arm64.zip.sha256) · [Watch the flight](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.11/Nebula-Flight.mp4) · [Editable board](../examples/Nebula%20Flight.vessel)

Save each open board to a fresh file outside Vessel before updating. Keep the previous app and your backups until you've reopened a working copy in the new version.

![Blue gas and pink dust around a rift of starlight.](nebula-flight.png)

## Fly through a song

Open **Examples → Nebula Flight** and switch **Audio → Test bands** on. Bass accelerates the turn, treble catches the stars and the camera slides sideways. Set Cruise inside Bass drive to choose the pace between kicks. Try roll for a slower banking movement. The [camera guide](camera.md) covers all eight inputs.

The new **Star Cloud** puts stars on every side of the viewer. The gas lives on the inside of an enclosing sphere. Both Render nodes share a Camera, so their perspectives stay aligned. The earlier Nebula board and Star Field are still available.

## Music on the desktop

Create a new **Live wallpaper** player and click the picture frame in the menu bar. **Play test bands** checks the connections in silence. **Enable system audio** listens to playback from this Mac after permission. The menu reports when the stream is live, silent or waiting. Optional inputs start off on each launch. [How to troubleshoot a quiet wallpaper](players.md#run-behind-finder-icons)

Players include a copy of the runtime. Updating the editor leaves existing players alone. Make a fresh export under a new name for the new menu. To retrieve a board from an existing player, use Finder's **Show Package Contents** and **copy** `Contents/Resources/Board.vessel` to your projects folder. Leave the signed bundle intact.

## Checks on an M4 Mac mini

- Blood 0.0.26 passed 359 tests, checking, lint and the native build. The MCP client inspected 114 node types, 14 examples and 10 tools, then previewed, applied and rendered an edit.
- Nebula Flight draws 81,000 stars and one shell. At 1728 × 1080 with 4× MSAA the 180-frame Metal benchmark measured 9.87 ms median and 13.82 ms p95. No frame exceeded 16.67 ms in that sweep. Two reference frames matched byte for byte after eliminating a repeated field calculation.
- In a 1360 × 790 native window with simulated audio, five 300-frame editor samples ranged from 57.3 to 57.9 fps. Four 300-frame Present samples ranged from 59.9 to 60.1 fps. These include drawing the UI. The GPU benchmark times the scene alone.
- A test player exercised the native menu, test bands, pause, resume, stop and quit. Visibility was simulated on the locked test Mac. The physical device permission flow and system playback on an unlocked Mac still need a hands-on check.
