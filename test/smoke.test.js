"use strict";
// Offline smoke test: the MCP handshake and tool list work without Chrome, and a missing
// WA Folders link gives a clear error instead of a crash.
const assert = require("assert");
const { mcpHandle, TOOLS, ERR_ASLEEP } = require("../wa-folders-agent.js");
(async () => {
  const init = await mcpHandle({ jsonrpc: "2.0", id: 1, method: "initialize", params: { protocolVersion: "2025-06-18" } });
  assert.strictEqual(init.result.serverInfo.name, "wa-folders");
  const list = await mcpHandle({ jsonrpc: "2.0", id: 2, method: "tools/list" });
  assert.strictEqual(list.result.tools.length, 7);
  assert.deepStrictEqual(TOOLS.map((t) => t.name), ["list_folders", "list_chats", "search", "get_chat_notes", "summarize_chat", "add_to_folder", "set_reminder"]);
  const bad = await mcpHandle({ jsonrpc: "2.0", id: 3, method: "tools/call", params: { name: "nope" } });
  assert.strictEqual(bad.error.code, -32602);
  const asleep = await mcpHandle({ jsonrpc: "2.0", id: 4, method: "tools/call", params: { name: "list_folders", arguments: {} } }, async () => ({ error: ERR_ASLEEP }));
  assert.strictEqual(asleep.result.isError, true);
  console.log("ok: 4 checks passed");
})().catch((e) => { console.error(e); process.exit(1); });
