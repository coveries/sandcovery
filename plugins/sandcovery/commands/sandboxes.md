---
name: sandboxes
description: Show the Sandcovery sandboxes and agents that are running
---

Call `listSandboxes` and `listAgents`. List each running or paused sandbox in one line with its provider, status, and how long it has run, and each agent with its status. Offer to destroy sandboxes nobody uses any more, and destroy one only when the person says yes. If the Sandcovery tools are missing or ask for a sign-in, tell the person to run `/mcp` and pick `plugin:sandcovery:sandcovery` or another Sandcovery server. If it's disabled, they select Enable and pick it again. If it offers Authenticate, they select that and sign in. If `/mcp` lists no Sandcovery server, their Claude Code settings or their organization's managed MCP configuration may be blocking it: they can allow it in their settings, or ask their Claude Code admin to add or allow it.
