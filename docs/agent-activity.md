# Visualize an agent at work

Open [Beacon](../examples/archive/Beacon.vessel) with **⌘O**, then **☰ → Agent activity → Try demo**. The outer mechanism turns as sessions work. Tools and generated tokens move separate parts. The red center lights up when an agent needs attention. [Cardinal](../examples/Cardinal.vessel) makes a stream of particles react to tools. [Loom](../examples/archive/Loom.vessel) weaves work and token activity into waves.

The demo runs on a repeatable eight-second clock. It opens no listener. To connect a real session choose **Listen on this Mac**, then use one of the methods below. The default is **Off**. The listener lasts until you turn it off or quit.

![Beacon receiving example events in the native Agent activity panel](agent-inputs.png)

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

Agent activity and [MCP editing](mcp.md) have independent switches. You can run Beacon with MCP off. The receiver accepts same-user connections on `~/Library/Caches/vessel-activity.sock`. The board gets an event type, host number, derived session identifier and counts. It receives no prompts, source text, tool arguments or transcripts. It has no background reader for your agent directories.

Your patch stores wiring, sensitivity and host selection. Real typing and agent readings are excluded from MCP snapshots and pinned values. Agents can preview synthetic levels explicitly. For implementation details see the [receiver](../activity.blood), [signal mapping](../agent_frame.blood) and [Codex event format](https://developers.openai.com/codex/noninteractive).
