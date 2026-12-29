---
name: run
description: Run a command in a Sandcovery sandbox and show its output
argument-hint: the command to run
---

Run this in a Sandcovery sandbox: $ARGUMENTS

Call `listSandboxes` with `status` `running` and reuse a running sandbox. When none is running, call `createSandbox` with the defaults unless the person named a provider or a size. Run the command with `execSandbox` and show its exit code and output. If the person did not ask to keep a sandbox you created, destroy it with `destroySandbox` when the command ends. If the Sandcovery tools are missing or ask for a sign-in, tell the person to run `/mcp` and pick `plugin:sandcovery:sandcovery` or another Sandcovery server. If it's disabled, they select Enable and pick it again. If it offers Authenticate, they select that and sign in. If `/mcp` lists no Sandcovery server, their Claude Code settings or their organization's managed MCP configuration may be blocking it: they can allow it in their settings, or ask their Claude Code admin to add or allow it.
