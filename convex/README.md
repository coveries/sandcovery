# @sandcovery/convex

Convex sandbox records: `new SandboxRecords(components.sandcovery)` with `list`/`get`/`sync` (owner, sandbox id, sandbox).

`npm install @sandcovery/convex @sandcovery/sdk`, for `"use node"` actions. Set the key with `npx convex env set`.

Guide: https://www.sandcovery.com/docs/frameworks/convex

Only here: owner comes from `ctx.auth`, never the client; `sync` never changes owner; records are never deleted.
