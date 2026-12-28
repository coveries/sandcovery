# Sandcovery Plugins

The Sandcovery plugin for Claude, Capy, Cursor, Gemini CLI and Kiro. Sandcovery is a sandbox router: one API for sandbox providers, with routing by price, start time or uptime. The plugin adds the Sandcovery MCP server and a Sandcovery skill, so an agent can run code in cloud sandboxes from many providers and keep them running after the chat ends.

## Claude

In Claude Code:

```
/plugin marketplace add coveries/sandcovery
```

```
/plugin install sandcovery@sandcovery
```

Then run `/mcp`, pick `plugin:sandcovery:sandcovery`, and select Authenticate to sign in.

In Claude on the web or Claude Desktop, open Plugins in the sidebar, or Customize, then Plugins, if the sidebar shows Customize. Choose Add, then Add marketplace, and add `coveries/sandcovery` from a repository; on a Team or Enterprise plan, an Owner controls whether members can add their own marketplaces. Sandcovery then appears among the plugins: select it, then Add. The [Claude section](https://www.sandcovery.com/docs/mcp#claude) of Sandcovery's docs covers signing in.

## Capy

Open https://capy.ai/settings/mcp?github=https://github.com/coveries/sandcovery/tree/master/plugins/sandcovery and add the plugin, then select Connect on its page to sign in. The [Capy guide](https://www.sandcovery.com/docs/capy) also covers signing in cloud machines without a key.

## Cursor

In the Cursor CLI, add this repository as a plugin marketplace:

```
cursor-agent plugin marketplace add https://github.com/coveries/sandcovery
```

Then run `/plugins`, open the Marketplace tab, pick Sandcovery, and install it. Set the plugin's `SANDCOVERY_API_KEY` variable to an API key from https://www.sandcovery.com/app/keys; the Cursor CLI reads it from the `SANDCOVERY_API_KEY` environment variable. The agent reaches what the key reaches, within its spend limit and allowed providers.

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

The plugin is published from `apps/sandcovery/claude-plugins` in the Coveries monorepo, and changes go there. `packages/sandcovery-skill/generate.ts` writes the plugin's manifests and its skill, so edit those in that file. Raise `VERSION` there with every change to the plugin.
