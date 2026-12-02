# Sandcovery Claude Plugins

Claude plugins from Sandcovery.

## Install

In Claude Code:

```
/plugin marketplace add starcovery/sandcovery-claude-plugins
/plugin install sandcovery@sandcovery
```

In the Claude app, open Customize, then Plugins, choose Add marketplace, and add `starcovery/sandcovery-claude-plugins` from a repository.

## Plugins

- sandcovery: run code in cloud sandboxes from any provider, and keep them running after the chat ends. Run `/mcp`, pick `plugin:sandcovery:sandcovery`, and select Authenticate to sign in.

This repository is published from `apps/sandcovery/claude-plugins` in the Starcovery monorepo, and changes go there. A change to a plugin raises the `version` in its `plugin.json`, because an installed plugin stays on the version it has.
