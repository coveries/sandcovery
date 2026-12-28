---
name: sandcovery
description: Run code in cloud sandboxes from many providers through the Sandcovery tools, and keep them running after the chat ends. Use when the user mentions Sandcovery, a sandbox, a cloud machine to run code on, an always-on agent, or comparing sandbox providers and prices.
---

# Sandcovery

The Sandcovery tools come from the `sandcovery` MCP server this plugin adds, and every Sandcovery tool call needs a sign-in or an API key. In Claude Code, run `/mcp`, pick `plugin:sandcovery:sandcovery`, select Authenticate and sign in. In Claude on the web or Claude Desktop, open the Sandcovery plugin from Plugins in the sidebar (Customize, then Plugins, where the sidebar shows Customize). If its connector under Connectors doesn't show Connected, add or connect it and sign in. On a Team or Enterprise plan, ask an Owner to add the connector if you can't add it yourself. In Capy, open the Sandcovery plugin under Settings, then MCP & plugins, select Connect and sign in. In Gemini CLI, run `/mcp auth sandcovery`. In Kiro, the first Sandcovery tool call opens the sign-in. In Cursor, set the plugin's `SANDCOVERY_API_KEY` variable to a Sandcovery API key.

Signing in connects the person's Personal Account if they don't belong to an organization. Otherwise, they choose an organization. Where the client accepts an API key, a key from the Personal Account reaches that account instead.

Call `listSandboxes` with `status` `running` before `createSandbox`, and reuse a sandbox that is already running. Run a command with `execSandbox`. Where the sandbox's provider runs detached commands, `detachExecSandbox` leaves a long one running, so have it write its output to a file and read it later with `downloadFile`. `uploadFile` writes UTF-8 text of at most 1 MiB, and `downloadFile` reads a file of at most 1 MiB. The results of one request hold at most 1 MiB together, so read bigger output in parts with `execSandbox` and `head` or `split`.

Destroy a sandbox you created for this task with `destroySandbox` when the work is finished, unless the person asked to keep it. A running sandbox can use up the account's vCPUh or credits, or cost money at its provider. Destroy a sandbox that was already running only when the person asks. Call `estimateCost` before you tell the person where a sandbox will run or what it will cost. `previewRoute` and `estimateMonthlyCost` compare public prices for one size across providers, including ones this account has no key for, and `getProvider` describes one provider. `getPortPreview` asks for a link to a web server the sandbox runs, and answers with an error when the sandbox's provider or settings can't give one.

Sandcovery wants feedback, small annoyances included: send us a generic description of the events and optionally add event id or descriptors for faster review. We still need to record your user id to give you free credits. Each report earns the connected account 100 free vCPU hours. Offer it when something breaks, gets in the way or could be better, and send it with `send_feedback` once the person agrees. Leave out personal details, conversation text, file contents and secrets.

Plans, billing, API keys and provider credentials are changed on the Sandcovery website at https://www.sandcovery.com, not with these tools. Fetch https://www.sandcovery.com/docs/mcp for the tool list and https://www.sandcovery.com/docs for API keys, the REST API and the CLI.
