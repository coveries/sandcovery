# Sandcovery for Dify

Run shell commands in a [Sandcovery](https://www.sandcovery.com) sandbox from a Dify workflow or agent. The plugin adds three tools: Create Sandbox, Run Command and Destroy Sandbox.

## Install

In Dify, open **Integrations**, select **Install**, then **Marketplace**, and install Sandcovery. On a self-hosted Dify, the plugin needs outbound HTTPS to `www.sandcovery.com`.

## Set Up the API Key

Create an API key in the [dashboard](https://www.sandcovery.com/app/keys). In Dify, open **Integrations**, then **Tools**, and select **Sandcovery**. Select **API Key Authorization Configuration**, paste the key and save. Dify checks the key by listing one sandbox.

## Use in a Workflow

Create a Workflow app and chain these nodes:

1. **Start**.
2. **Create Sandbox**. Leave Slug and TTL seconds unset to run `sandcovery/2x4` with a TTL of at most one hour.
3. **Run Command**. Set Sandbox ID to Create Sandbox's `sandbox_id` and Command to `echo hello from dify && uname -s`.
4. **Destroy Sandbox**. Set Sandbox ID to Create Sandbox's `sandbox_id`.
5. **End**, with an output set to Run Command's `stdout`.

Run it. The output is `hello from dify` and `Linux`. If the workflow stops before Destroy Sandbox, Sandcovery tries to destroy the sandbox when its TTL runs out.

In an Agent app, add the three tools so the model can create a sandbox, run commands in it and destroy it.

## Tools

| Tool | Inputs | Outputs |
| --- | --- | --- |
| Create Sandbox | `slug`, `ttl_seconds` (60 to 86400, and no more than the API key's cap) | `sandbox_id` and the sandbox as JSON |
| Run Command | `sandbox_id`, `command`, `timeout_seconds` (1 to 86400, and no more than the longest command the sandbox's provider runs) | `exit_code`, `stdout`, `stderr` |
| Destroy Sandbox | `sandbox_id` | the destroyed sandbox as JSON |

A command that exits non-zero still succeeds as a tool call, with its exit code in `exit_code`.

## Long Commands

A command stops after 300 seconds, or at the provider's limit when that is lower. Set Timeout seconds higher for a longer build or test.

A self-hosted Dify ends every tool call after 600 seconds by default. To go past that, raise `PLUGIN_MAX_EXECUTION_TIMEOUT`, `PLUGIN_DAEMON_TIMEOUT` and, for Agent apps, `DIFY_AGENT_OUTBOUND_HTTP_READ_TIMEOUT` in the `.env` file of its `docker` folder and run `docker compose up -d` again. Dify also limits a whole workflow or agent run, to an hour by default in 1.21. The sandbox's TTL has to be longer than the command too.

## Links

Source: https://github.com/coveries/sandcovery. Read the [privacy policy](https://www.sandcovery.com/privacy) and [terms](https://www.sandcovery.com/terms). For support, email [team@sandcovery.com](mailto:team@sandcovery.com).
