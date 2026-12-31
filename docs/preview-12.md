# Preview 12 · Signal Room

[Download for Apple Silicon](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.12/Vessel-macOS-arm64.zip) · [Checksum](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.12/Vessel-macOS-arm64.zip.sha256) · [Ten-scene board](https://github.com/mubarakmarafa/vessel/releases/download/v0.1.0-preview.12/Signal-Room.vessel)

Save each open board to a new file with **⇧⌘S** before updating. Keep your existing app and the original files until you have reopened a working copy. Older versions cannot read a board containing Switcher.

![Ten small live pictures with Quill on the program Output](signal-room.png)

## Ten scenes, one screen

Open **Signal-Room.vessel** with **⌘O**. Click **Cumulus** on Switcher to put the cloud on the big screen. Try **Shuffle** and then **F**. With no signal wire, a new scene comes up every four seconds. **Esc** brings the board back.

On an existing project, add a Switcher with **Tab** and choose **Gather** on the empty card. It takes up to 32 connected Outputs, remembers their framing and creates a single destination. The originals keep playing. **⌘Z** undoes the entire change. [Wire it by hand or drive it with a signal](outputs.md).

## Ask an agent

Press **⌘K**, copy one prompt and tell your agent what to change. Previewing a change shows the work directly on the board. Return to the live picture with **Esc**. **Revert agent edit** restores the beginning of a run of edits. The editor accepts connections from processes running as your macOS user while it is open. Only connect clients you trust. [Local access and revision checks](mcp.md#local-access)

## Checks on an M4 Mac mini

- The pinned Blood 0.0.26 toolchain passed 376 tests, check, lint and the native build. The signed app passed signature verification, notarization ticket validation and Gatekeeper assessment.
- With Quill selected and ten other Outputs visible in a 1360 × 790 window, three consecutive 300-frame samples measured 58.0, 59.5 and 59.2 foreground fps. The instrumented build counted 2,006 secondary updates in 15.28 seconds, averaging 13.1 per second per card. These are editor submission rates. Load and the chosen scenes affect both rates.
- The signed ZIP opened the same 455-node board and served it to a local MCP client. File-mode MCP produced ten distinct pictures, left the file untouched while previewing and reproduced the same Lightwell picture from the last Switcher socket. The client also found 115 node types, 14 built-in examples and 10 tools.
- Signal Room is deliberately dense. At fit size the layout checker flags small labels and cables behind some previews. Zoom into Switcher or use the pinned control. Select the large picture again if you promote one of the thumbnails.
