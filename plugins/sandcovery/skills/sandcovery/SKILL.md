---
name: sandcovery
description: Run code in cloud sandboxes from any provider through the Sandcovery tools, and keep them running after the chat ends. Use when the user mentions Sandcovery, a sandbox, a cloud machine to run code on, an always-on agent, or comparing sandbox providers and prices.
---

# Sandcovery

The Sandcovery tools come from the `sandcovery` MCP server this plugin adds. Every Sandcovery tool needs a sign-in, and until then no Sandcovery tools load. In Claude Code, run `/mcp`, pick `plugin:sandcovery:sandcovery`, select Authenticate, sign in, and choose the organization to work in. In Capy, open the Sandcovery plugin under Settings, then MCP & plugins, select Connect under Tools, sign in, and choose the organization.

Call `listSandboxes` with `status` `running` before `createSandbox`, and reuse a sandbox that is already running. Run a command with `execSandbox`; for a long one, `detachExecSandbox` leaves it running, so have it write its output to a file and read it later with `downloadFile`. `uploadFile` writes UTF-8 text of at most 1 MiB, and `downloadFile` reads a file of at most 1 MiB. The results of one request hold at most 1 MiB together, so read bigger output in parts with `execSandbox` and `head` or `split`.

A sandbox costs money while it runs, so destroy it with `destroySandbox` when the work is finished unless the person asked to keep it. `estimateCost` prices a sandbox before creating it, `previewRoute` and `estimateMonthlyCost` compare providers for one size, and `getProvider` describes one.

Fetch https://www.sandcovery.com/docs/mcp for the tool list and https://www.sandcovery.com/docs for API keys, the REST API and the CLI.
