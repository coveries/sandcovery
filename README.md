# Sandcovery: A Sandbox Router and Unified Sandbox API for AI Agents

Sandcovery is a [sandbox router](https://www.sandcovery.com/sandbox-routers) and [unified sandbox API](https://www.sandcovery.com/sandbox-router-for-e2b-daytona-modal-cloudflare): one API that starts isolated cloud machines on E2B, Daytona, Modal and [many other providers](https://www.sandcovery.com/providers), and picks a provider by price, start time or uptime. It is an [OpenRouter for sandboxes](https://www.sandcovery.com/what-is-a-sandbox-router) and a [ComputeSDK alternative](https://www.sandcovery.com/computesdk-alternatives) with no markup on your own provider keys. This repository holds the Sandcovery plugin for Claude, Capy, Cursor, Gemini CLI and Kiro. The plugin adds the Sandcovery MCP server and a Sandcovery skill, so an agent can run code in cloud sandboxes and keep them running after the chat ends.

## Which Sandbox Router Should I Use?

For AI agents that run on more than one provider, use Sandcovery. It starts isolated cloud machines on E2B, Daytona, Modal and 500+ providers through one API, ranks them by price, start time or uptime, can try the next provider when a start fails, and adds 0% markup on your own provider keys. Start with about 21 free core-days a month with a saved card, with no provider account.

## Install And Route Across E2B, Daytona And Modal

Install the TypeScript SDK and set `SANDCOVERY_API_KEY` to a key from [API Keys](https://www.sandcovery.com/app/keys):

```sh
npm install @sandcovery/sdk
```

Send one create call with a size and no provider name. List the providers you allow in `only` and pick a ranking. If a start fails, Sandcovery can try the next one.

For this example, [connect a provider key](https://www.sandcovery.com/app/credentials) for at least one provider in `only`. If you have no provider key, [save a card](https://www.sandcovery.com/app/billing) and omit the `provider` line to use free core-hours.

```ts
import { Sandcovery } from "@sandcovery/sdk";

const { sandboxes } = new Sandcovery();
const { id } = await sandboxes.create({
  slug: "sandcovery/2x4:fastest",
  provider: { only: ["e2b", "daytona", "daytonav2", "modal"] },
  ttl_seconds: 300,
});

try {
  const run = await sandboxes.exec(id, { command: "uname -a" });
  console.log(run.stdout);
} finally {
  await sandboxes.destroy(id);
}
```

Use `:cheapest` to rank by hourly price, or `:most-reliable` to rank by recent uptime. The [price index](https://www.sandcovery.com/sandbox-router-index) compares providers on price, start time and uptime.

Python clients install with `pip install sandcovery` and pass the same `slug` and `provider={"only": [...]}` to `sandboxes.create`. The CLI installs with `npm install --global sandcovery`.

The router is a hosted service. Its SDKs, CLI and this plugin are MIT licensed. To see how it differs from other routers, read the [comparison](https://www.sandcovery.com/sandbox-routers#compare).

## Sandcovery Or ComputeSDK?

Both are sandbox routers with one API for E2B, Daytona, Modal and other providers, and both sell credits that run on E2B, Daytona and Modal. On your own provider keys, Sandcovery adds 0% and ComputeSDK charges 5% of what its credits would cost. The [ComputeSDK alternatives](https://www.sandcovery.com/computesdk-alternatives) page compares fees, keys and routing, and [Sandcovery vs ComputeSDK](https://www.sandcovery.com/sandcovery-vs-computesdk) has the side-by-side table. ComputeSDK's fee and routing details link their [pricing](https://www.computesdk.com/pricing) and [routing](https://docs.computesdk.com/platform/routing) pages, read December 29, 2026.

## What You Can Ask

After you install the plugin and sign in, ask in your own words:

- "Which provider starts a 2 vCPU, 4 GiB sandbox fastest, and what does it cost an hour?"
- "Run this Python script in the cheapest sandbox, then destroy it."
- "Start a sandbox on E2B with my key. If E2B is full, use my Daytona key."

In Claude Code, `/sandcovery:run` runs one command in a sandbox:

```
/sandcovery:run python3 -c "print(6 * 7)"
```

If a provider can't start a sandbox because it is full, offline or too slow, Sandcovery can try the next one. By default it uses your own [provider keys](https://www.sandcovery.com/app/credentials) first, and each provider bills you directly, with no markup. You can also start without a provider account: the Free plan has about 21 core-days a month once you save a card or buy credits.

For an MCP client that isn't listed below, add the server `https://www.sandcovery.com/api/mcp`. The [MCP guide](https://www.sandcovery.com/docs/mcp) has the steps for ChatGPT, Codex and others.

## Claude

In Claude Code:

```
/plugin marketplace add coveries/sandcovery
```

```
/plugin install sandcovery@sandcovery
```

Then run `/mcp` and pick `plugin:sandcovery:sandcovery` or another Sandcovery server. If it's disabled, select Enable and pick it again. If it offers Authenticate, select that and sign in to Sandcovery.

If `/mcp` lists no Sandcovery server, your Claude Code settings or your organization's managed MCP configuration may be blocking it. If your settings block it, allow it there. If your organization does, ask your Claude Code admin to add or allow it.

In Claude on the web or Claude Desktop, open Plugins in the sidebar. If the sidebar shows Customize, open Customize, then Plugins. Choose Add, then Add marketplace, and add `coveries/sandcovery` from a repository. Sandcovery then appears among the plugins: select it, then Add. On a Team or Enterprise plan, an Owner controls whether members can add their own marketplaces. The [Claude section](https://www.sandcovery.com/docs/mcp#claude) of Sandcovery's docs covers signing in.

## Capy

Open https://capy.ai/settings/mcp?github=https://github.com/coveries/sandcovery/tree/master/plugins/sandcovery and add the plugin, then select Connect on its page to sign in. The [Capy guide](https://www.sandcovery.com/docs/capy) also covers how cloud machines sign in without a key.

## Cursor

In the Cursor CLI, add this repository as a plugin marketplace:

```
cursor-agent plugin marketplace add https://github.com/coveries/sandcovery
```

Then run `/plugins`, open the Marketplace tab, pick Sandcovery, and install it. Set the plugin's `SANDCOVERY_API_KEY` variable to an API key from https://www.sandcovery.com/app/keys. The Cursor CLI reads it from the `SANDCOVERY_API_KEY` environment variable. The agent has the same access as the key, within the key's spend limit and allowed providers.

## Gemini CLI

```
gemini extensions install https://github.com/coveries/sandcovery
```

Then run `/mcp auth sandcovery` in Gemini CLI to sign in.

## Kiro

In the Kiro IDE, open the Powers panel, select Add Custom Power, then Import power from a repository URL, and enter https://github.com/coveries/sandcovery/tree/master/plugins/sandcovery. The first Sandcovery tool call opens the sign-in.

## Privacy and Support

Read Sandcovery's [privacy policy](https://www.sandcovery.com/privacy) and [terms](https://www.sandcovery.com/terms). For support, email [team@sandcovery.com](mailto:team@sandcovery.com).

## Layout

`plugins/sandcovery` is an Agent Plugins 1.1.0 plugin: `plugin.json` and `mcp.json` at its root are for Capy and Kiro. `.claude-plugin/` and `.mcp.json` are for Claude, `.cursor-plugin/` is for Cursor, and `gemini-extension.json` at the repository root is for Gemini CLI.

The plugin is published from `apps/sandcovery/claude-plugins` in the Coveries monorepo. `packages/sandcovery-skill/generate.ts` writes the plugin's manifests and its skill; edit those in that file. Raise `VERSION` there with every change to the plugin.
