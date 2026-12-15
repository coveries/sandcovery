---
name: sandcovery
description: Run code in cloud sandboxes from many providers through the Sandcovery tools, and keep them running after the chat ends. Use when the user mentions Sandcovery, a sandbox, a cloud machine to run code on, an always-on agent, or comparing sandbox providers and prices.
---

# Sandcovery

The Sandcovery tools come from the `sandcovery` MCP server this plugin adds, and every Sandcovery tool call needs a sign-in or an API key. In Claude Code, run `/mcp`, pick `plugin:sandcovery:sandcovery`, select Authenticate, sign in, and choose the organization to work in. In Capy, open the Sandcovery plugin under Settings, then MCP & plugins, select Connect under Tools, sign in, and choose the organization. In Gemini CLI, run `/mcp auth sandcovery`. In Kiro, the first Sandcovery tool call opens the sign-in. In Cursor, set the plugin's `SANDCOVERY_API_KEY` variable to a Sandcovery API key.

Call `listSandboxes` with `status` `running` before `createSandbox`, and reuse a sandbox that is already running. Run a command with `execSandbox`; for a long one, `detachExecSandbox` leaves it running, so have it write its output to a file and read it later with `downloadFile`. `uploadFile` writes UTF-8 text of at most 1 MiB, and `downloadFile` reads a file of at most 1 MiB. The results of one request hold at most 1 MiB together, so read bigger output in parts with `execSandbox` and `head` or `split`.

A sandbox costs money while it runs, so destroy a sandbox you created with `destroySandbox` when the work is finished unless the person asked to keep it. `estimateCost` prices a sandbox before creating it, `previewRoute` and `estimateMonthlyCost` compare providers for one size, and `getProvider` describes one.

Fetch https://www.sandcovery.com/docs/mcp for the tool list and https://www.sandcovery.com/docs for API keys, the REST API and the CLI.
