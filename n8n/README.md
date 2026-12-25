<p align="center">
  <img src="https://www.sandcovery.com/logo.svg" alt="Sandcovery" width="96" height="96">
</p>

# @sandcovery/n8n-nodes-sandcovery

Run shell commands in a [Sandcovery](https://www.sandcovery.com) sandbox from an [n8n](https://n8n.io) workflow. The Sandcovery node creates a sandbox, runs commands in it and destroys it. An AI Agent node can also use it as a tool.

## Install

On self-hosted n8n 3, first set `N8N_UNVERIFIED_PACKAGES_ENABLED=true` on the server and restart it. n8n hasn't verified this package yet, and n8n 3 blocks unverified packages by default.

On self-hosted n8n, open **Settings**, then **Community Nodes**, select **Install**, enter `@sandcovery/n8n-nodes-sandcovery` and confirm.

## Set Up the Credential

Create an API key in the [dashboard](https://www.sandcovery.com/app/keys). In n8n, create a **Sandcovery API** credential and paste the key into **API Key**. n8n tests the key by listing one sandbox.

## Run a Command

Copy this workflow and paste it onto an empty n8n canvas:

```json
{
  "nodes": [
    {
      "name": "Start",
      "type": "n8n-nodes-base.manualTrigger",
      "typeVersion": 1,
      "position": [0, 0],
      "parameters": {}
    },
    {
      "name": "Create",
      "type": "@sandcovery/n8n-nodes-sandcovery.sandcovery",
      "typeVersion": 1,
      "position": [220, 0],
      "parameters": {
        "operation": "create",
        "additionalFields": { "ttlSeconds": 600 }
      }
    },
    {
      "name": "Run Command",
      "type": "@sandcovery/n8n-nodes-sandcovery.sandcovery",
      "typeVersion": 1,
      "position": [440, 0],
      "parameters": {
        "operation": "exec",
        "sandboxId": "={{ $json.id }}",
        "command": "echo hello from n8n && uname -s"
      }
    },
    {
      "name": "Destroy",
      "type": "@sandcovery/n8n-nodes-sandcovery.sandcovery",
      "typeVersion": 1,
      "position": [660, 0],
      "parameters": {
        "operation": "destroy",
        "sandboxId": "={{ $('Create').item.json.id }}"
      }
    }
  ],
  "connections": {
    "Start": { "main": [[{ "node": "Create", "type": "main", "index": 0 }]] },
    "Create": {
      "main": [[{ "node": "Run Command", "type": "main", "index": 0 }]]
    },
    "Run Command": {
      "main": [[{ "node": "Destroy", "type": "main", "index": 0 }]]
    }
  }
}
```

Open each Sandcovery node, select your Sandcovery API credential, then select **Execute workflow**. Run Command outputs `exit_code` 0 and `stdout` `hello from n8n` and `Linux`, and Destroy outputs the sandbox with `end_reason` `destroyed`.

If the workflow stops before Destroy, Sandcovery tries to destroy the sandbox when its TTL runs out, here after 600 seconds.

## Operations

| Operation | Inputs | Output |
| --- | --- | --- |
| Create | Slug (default `sandcovery/2x4`), TTL Seconds (leave the field out for one hour, or the API key's cap when that is lower; a value above the cap is refused) | The sandbox, with its `id` |
| Run Command | Sandbox ID, Command, Working Directory, Timeout Seconds (leave the field out for 300, or the longest command the sandbox's provider runs when that is shorter; a value above that longest command is refused) | `exit_code`, `stdout`, `stderr`, `duration_ms` |
| Destroy | Sandbox ID | The destroyed sandbox |

A command that exits non-zero still succeeds, with its exit code in `exit_code`.

When the node gets several items, commands for the same sandbox run one after another, in the order of the items. Commands for different sandboxes run at the same time.

## Links

Read Sandcovery's [privacy policy](https://www.sandcovery.com/privacy) and [terms](https://www.sandcovery.com/terms). For support, email [team@sandcovery.com](mailto:team@sandcovery.com).
