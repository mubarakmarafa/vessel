# Visualize an agent at work

Open [Beacon](../examples/archive/Beacon.vessel) with **⌘O**, then **☰ → Agent activity → Try demo**. The outer mechanism turns as sessions work. Tools and generated tokens move separate parts. The red center lights up when an agent needs attention. [Cardinal](../examples/Cardinal.vessel) makes a stream of particles react to tools. [Loom](../examples/archive/Loom.vessel) weaves work and token activity into waves.

The demo runs on a repeatable eight-second clock. It opens no listener. To connect a real session choose **Listen → This Mac**, then use one of the methods below. The default is **Off**. The editor’s listener lasts until you turn it off or quit.

### Listen in more than one app

Point each local hook at the **updated editor executable**. You need only one hook for each event. In the new build, the editor and up to eight new players can listen at the same time, with a separate slot for one older export. Starting or quitting one leaves the other listeners alone. If two older copies still conflict, export one of them again. Check hooks that call a renamed or moved app.

For a saver that works with both apps closed, use [Background meters](screen-saver.md#background-meters). It listens for local hooks independently. The editor still owns remote links. Switch off each listener separately or remove the hook to stop the events at their source.

![Beacon receiving example events in the native Agent activity panel](agent-inputs.png)

## Watch from a screen saver

**Examples → Visuals → Night Watch** uses all four meters. A pink horizon means an agent needs input. Choose **Listen**, verify a real event reaches the editor, then choose **Share with savers…** if you want these signals visible while locked. This is separate from configuring hooks. [Set up a screen saver and check its privacy limits](screen-saver.md#show-agent-activity).

## Connect another Mac

Run the board on just one Mac. For example, let a MacBook draw the water while a Mac mini runs Codex. Both need Vessel Preview 23 or later. On the mini you can quit the editor after setup. A small command inside Vessel handles the events while the link is open.

1. **On the sending Mac**, put Vessel in `/Applications` or `~/Applications`. Use **☰ → Agent activity → This Mac → Copy hooks** for a [trusted project](#follow-an-interactive-project) or the [one-command method](#connect-one-command) with that Mac’s copy of Vessel. Repeat for each client you use. A link alone cannot see agent activity.
2. Make sure your account can sign in over SSH from the receiving Mac. If needed, [enable Remote Login](https://support.apple.com/guide/mac-help/allow-a-remote-computer-to-access-your-mac-mchlp1066/mac) on the sending Mac for only the intended account. Use a trusted network. Verify the host identity with the owner before first use. Sign-in must work without a prompt. A quick check from the receiver is `ssh -o BatchMode=yes -o StrictHostKeyChecking=yes me@mini.local true` using your own destination. Vessel uses [OpenSSH](https://man.openbsd.org/ssh_config) and requires an already trusted host.
3. **On the receiving Mac**, choose **☰ → Agent activity → Other Macs → Add Mac A…**. Enter an SSH alias or `user@host`. For a custom port, use a configured SSH alias. **Copy setup prompt** gives your agent these steps. Credentials never belong in a board or chat.
4. **Waiting** means the helper has connected. Start a fresh agent turn on the mini. Look for **Linked** and a change on the meters. To check the connection without spending any tokens, send this sample on the mini while the link is open.

```sh
printf '%s\n' '{"session_id":"vessel-test","hook_event_name":"PreToolUse"}' | /Applications/Vessel.app/Contents/MacOS/vessel activity codex
printf '%s\n' '{"session_id":"vessel-test","hook_event_name":"Stop"}' | /Applications/Vessel.app/Contents/MacOS/vessel activity codex
```

Look for one **Tool Calls** event in the next five seconds. This tests the route. An actual agent turn checks the host’s hook configuration too.

### Pick a Mac on each node

Open [Relay](../examples/inputs/Relay.vessel) with **⌘O**. Try **Agent activity → Try demo** first. The demo simulates Codex on This Mac and Claude on Mac A. In live mode any connected client can drive these two nodes.

| Node | Machine | What moves |
| --- | --- | --- |
| Tool Calls | Mac A | Each pulse hits Strike in the Current group and creates a ring. |
| Output Tokens | This Mac | A burst increases Shimmer in the Living light group. |

For one shared motion, leave **All Macs** selected. It counts activity from this Mac and all linked Macs, including when two machines happen to report the same session ID. For separate reactions, duplicate the node and pick a different machine on each copy. Choose **Both**, **Codex** or **Claude** independently of the machine. The editor shows the host name next to its letter. The board stores only the slot. If you share a board, Mac A refers to the recipient’s A.

![The computer menu on a Tool Calls node with illustrative host names](mac-picker.png)

### Manage links

- Add up to eight senders, A–H. A sender can serve one receiving Mac at a time. Each sender needs its own hooks. Local hooks can feed a local editor and the remote one at once. Events from other links are never forwarded.
- **Disconnect** keeps the name. **Forget** frees the letter, so assigning another Mac to that letter will also redirect boards using it. **Off**, **Try demo** and quitting the receiver end all links. After a restart use **Connect** or **Link all**. Opening a board cannot start SSH.
- **Check SSH / app** means to check the address, login and sender installation. **Install Vessel** means the command was missing. **Check helper** can mean an older app or extra text from a shell startup file. **Already sharing** means a receiver is still connected. Quit the old receiver or disconnect there and retry.
- A lost connection clears that machine’s readings. The receiver retries a previously successful link while listening. There is no replay of events from before the connection. If a remote session starts mid-turn, the next event updates the board.

## Connect one command

**Copy command** gives you a shell example with the path to the running copy of Vessel. Paste it into zsh or bash. Replace the sample instruction with a task you want to run. This invokes your installed, signed-in CLI and can consume your normal plan or API quota.

These examples assume a local build in the current directory.

```sh
codex exec --json 'Suggest three names for a new constellation.' | tee >(./vessel activity codex --stream)
```

```sh
claude -p --output-format stream-json --verbose 'Suggest three names for a new constellation.' | tee >(./vessel activity claude --stream)
```

The original JSON still goes to your terminal. It may include private text and tool results. The local helper receives the event stream on stdin, discards the content and forwards small numeric event records to the app. It writes no log. Token counts arrive when the host reports usage, often at the end of a response or turn. A long response can produce just one pulse.

## Follow an interactive project

**Copy hooks** produces a JSON fragment for the selected host. Read it, then merge the entries into a trusted project’s existing hooks. Keep other hooks intact. Vessel never edits your agent settings. If you move or rebuild the app in a new location, update the path.

- For [Codex hooks](https://developers.openai.com/codex/hooks), use the project’s `.codex/hooks.json` and review the configuration in `/hooks`. The model-response hook can supply output token counts when the host includes them.
- For [Claude Code hooks](https://code.claude.com/docs/en/hooks), use `.claude/settings.local.json` and review the configuration in `/hooks`. Ordinary Claude hooks are useful for work, tools and attention. Use the [streaming command](#connect-one-command) for token counts. A [status line](https://code.claude.com/docs/en/statusline#context-window-fields) that already receives usage JSON can also forward a copy to `vessel activity claude`. Repeated equal response counts can be missed in that mode.

Restart or reload the host as needed, then start a new turn. Use one event path per session to avoid duplicate pulses. To remove the integration, delete only the Vessel hook entries you added. Turning the listener off stops the board from receiving events. A configured hook will still invoke the small helper until you remove the hook.

## Make a mapping

Press Tab and search for any of these nodes. Click **Both** on a node to switch it to **Codex** or **Claude**. Drag its output to a numeric input, or pass it through **Envelope** to control the attack and decay.

| Node | Reading | Mapping to try |
| --- | --- | --- |
| Agent Work | Sessions currently working. One, two and three sessions give roughly ⅓, ⅔ and full strength | Speed of a curve flow |
| Tool Calls | A short pulse per tool start, with a five-second count | The height of a jump |
| Output Tokens | Bursts from reported output counts, with a five-second total | Spread or width of a particle trail |
| Attention | Active while at least one session reports waiting for permission or input | Emission on a single object |

This is a visual meter. It observes sessions that explicitly send events. It cannot enumerate arbitrary windows or background threads. Different clients report different events. Attention is most useful with hooks. A command that emits no permission event cannot signal that it is waiting.

**Waiting for events** means the listener is ready. Start a command after enabling it. **Listening** means a record arrived. Work expires after two minutes without an update and waiting expires after five. A stop or session-end event clears that session earlier. Very large events (over 256 KiB), malformed records and activity beyond the bounded queues can be dropped. Up to 64 sessions and 256 recent pulses are tracked.

## Privacy

Agent activity and [MCP editing](mcp.md) have independent switches. You can run Beacon with MCP off. New local listeners use private, same-user sockets under `~/Library/Caches/vessel-activity.sock.0` through `.8`. The optional login item owns `.bg`. The unsuffixed socket stays free for an old export. The board gets an event type, host number, derived session identifier and counts. It receives no prompts, source text, tool arguments or transcripts. It has no background reader for your agent directories.

The list of SSH destinations lives on the receiver in `~/Library/Application Support/Vessel/Agent Macs`. The helper on each sender accepts the same narrow records over `vessel-activity.sock.out` and emits only a client number, event type, numeric session digest and optional token count. These events can reveal work patterns and when someone needs your attention. The link carries no graph commands. See the [sender](../activity_share.blood) and [link manager](../activity_links.blood).

Your patch stores wiring, sensitivity, client and machine slot. Real typing and agent readings are excluded from MCP snapshots and pinned values. Agents can preview synthetic levels explicitly. For implementation details see the [receiver](../activity.blood), [signal mapping](../agent_frame.blood) and [Codex event format](https://developers.openai.com/codex/noninteractive).
