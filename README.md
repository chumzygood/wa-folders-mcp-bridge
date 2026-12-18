# WA Folders MCP Bridge

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-chumzygood-wa-folders-mcp-bridge-b98df4a1/badge.svg)](https://www.tensorblock.co/mcp/servers/github-chumzygood-wa-folders-mcp-bridge-b98df4a1)

A small, local [Model Context Protocol](https://modelcontextprotocol.io) server that lets Claude Desktop, Cursor, Codex or any MCP app read the WhatsApp Web chat folders you choose in the **[WA Folders](https://wafolders.com/)** Chrome extension.

- **Local only.** No server, no network calls, no account. It talks to the extension over a private local socket.
- **You pick what the agent sees.** AI agent access is off by default. You tick the folders it may read.
- **Never sends WhatsApp messages.** There is no tool that can.
- **One file, zero dependencies.** Plain Node.js 18+.

> This bridge is a companion to the WA Folders extension ([Chrome Web Store](https://chromewebstore.google.com/detail/hahfpdlfieloofgjhanljbbnakinfhil)). It does nothing on its own: the extension holds your folders and notes, and the bridge hands them to your agent. The installers register the bridge for Google Chrome.

## What your agent can do

| Tool | What it does | Needs |
|---|---|---|
| `list_folders` | List the folders you allowed for AI agents | access on |
| `list_chats` | List chats (title, note, reminder) in an allowed folder | access on |
| `search` | Search chat titles, notes and indexed text inside allowed folders | access on |
| `get_chat_notes` | A chat's note, reminder and last 8 snippets | access on |
| `summarize_chat` | Summary of a chat, produced by **your own** AI provider key | access on + the separate "send chat summaries to my AI provider" toggle |
| `add_to_folder` | Move a chat that is already in an allowed folder into another allowed folder | write toggle |
| `set_reminder` | Set a WA Folders reminder on a chat (ISO 8601 time) | write toggle |

It also exposes one MCP resource per allowed folder (`wafolders://folder/<id>`): a digest of chat names, notes, reminders and the last 8 snippets per chat, capped at 16,000 characters (about 4k tokens in English), so agents that attach context automatically can use it.

Example prompts: "Which of my Clients chats have a reminder this week?", "Search my Leads folder for anyone who asked about pricing", "Move the Acme chat to Follow up and remind me Friday at 9".

## Install

You need Node.js 18+ and the WA Folders extension in Chrome.

```bash
git clone https://github.com/chumzygood/wa-folders-mcp-bridge.git
cd wa-folders-mcp-bridge
```

**macOS / Linux**

```bash
bash install-mac-linux.sh
```

**Windows (PowerShell)**

```powershell
powershell -ExecutionPolicy Bypass -File .\install-windows.ps1
```

The installer copies the bridge into your user profile (no admin rights), registers Chrome's native-messaging host for the WA Folders extension only, and prints the exact `command` and `args` to give your agent.

Then:

1. Open **WA Folders → Settings → AI agent access**, turn it on and tick the folders the agent may read. Optional: allow adding chats to folders and setting reminders.
2. Add the MCP server to your agent. Claude Desktop (`claude_desktop_config.json`) or Cursor (`.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "wa-folders": {
      "command": "node",
      "args": ["/path/printed/by/the/installer/wa-folders-agent.js"]
    }
  }
}
```

3. Keep Chrome open. Restart your agent app and ask it to list your WA Folders folders.

## Privacy

- WA Folders never sends your data to a WA Folders server, and neither does this bridge.
- Your agent app may send what it reads to its own AI service. That is up to the agent you choose, so only tick folders you are comfortable sharing.
- `summarize_chat` sends the chat's name, note and last 8 messages to **your** AI provider (the key you set in WA Folders' Private AI settings), and only if you turn on its separate toggle.
- `add_to_folder` can only move a chat that is already in a ticked folder into another ticked folder. It can never pull in a chat from an unticked folder.
- Revoke any time: **Settings → Revoke all agent access** (this also removes Chrome's native-messaging permission).

## Security notes

- macOS/Linux: the socket is `~/.wa-folders/agent.sock`, in a folder only you can open (`0700`), created owner-only (`umask 077`).
- Chrome launches the bridge only for the WA Folders extension ID (`allowed_origins` in the native-host manifest). The bridge checks that exact origin too.
- Any program running as you can talk to the socket while Chrome is open, the same as it could read your Chrome profile.
- **Windows limitation:** the pipe name is per user, but Node cannot lock a Windows pipe to your account. Another account signed in to the same PC at the same time could connect while Chrome is open. Use it on a PC where you are the only user, or turn AI agent access off when others use it.

Please report security issues by opening a GitHub issue marked "security" without exploit details, or via the contact on [wafolders.com](https://wafolders.com/).

## Troubleshooting

| Message | Fix |
|---|---|
| "WA Folders is not reachable" | Chrome is closed or the extension link is asleep. Open Chrome and wait about 30 seconds. |
| "AI agent access is turned off" | Turn it on in WA Folders Settings → AI agent access. |
| Agent shows no folders | Tick at least one folder in Settings → AI agent access. |

## Uninstall

macOS/Linux:

```bash
rm -rf ~/.wa-folders-agent ~/.wa-folders ~/.config/google-chrome/NativeMessagingHosts/com.wafolders.agent.json
# macOS: ~/Library/Application Support/Google/Chrome/NativeMessagingHosts/com.wafolders.agent.json
```

Windows (PowerShell):

```powershell
Remove-Item -Recurse "$env:LOCALAPPDATA\WA-Folders-Agent"
Remove-Item "HKCU:\Software\Google\Chrome\NativeMessagingHosts\com.wafolders.agent"
```

## Develop

```bash
npm test   # offline smoke test: MCP handshake, tool list, clear error when WA Folders is unreachable
```

The bridge has two modes in one file: run with no arguments it is an MCP server on stdio; launched by Chrome with the extension origin it is the native-messaging host that relays requests to the extension.

## License

MIT. The WA Folders extension itself is a separate, proprietary product by [Toolshed](https://wafolders.com/).
