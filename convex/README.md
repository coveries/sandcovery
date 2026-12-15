<p align="center">
  <img src="https://www.sandcovery.com/logo.svg" alt="Sandcovery" width="96" height="96">
</p>

# @sandcovery/convex

Create a [Sandcovery](https://www.sandcovery.com) sandbox in a Convex action and follow its status with `useQuery`. The component keeps one record per sandbox you sync: the owner, the sandbox id and the sandbox returned by the API.

## Install

```sh
npm install @sandcovery/convex @sandcovery/sdk
```

Peer dependencies: `convex@^1.51.2` and `@sandcovery/sdk@>=0.48.0`.

Convex components can't have Node.js actions, and the SDK needs Node.js 24.14 or later, so call the SDK from your app's actions in a `"use node"` file. Convex runs those on Node.js 24 by default. If your `convex.json` sets `node.nodeVersion`, keep it at `"24"` or later.

Mount the component in `convex/convex.config.ts`:

```ts
import sandcovery from "@sandcovery/convex/convex.config.js";
import { defineApp } from "convex/server";

const app = defineApp();
app.use(sandcovery);

export default app;
```

Run `npx convex dev` to generate `components.sandcovery`. Create an API key in the [dashboard](https://www.sandcovery.com/app/keys), then run this in another terminal and paste the key at the prompt:

```sh
npx convex env set SANDCOVERY_API_KEY
```

`npx convex env set` uses your development deployment by default. Add `--prod` for production.

## Sandbox Records

The component doesn't check who can access a sandbox. Set up [authentication](https://docs.convex.dev/auth) in your app and get the owner from `ctx.auth` in your functions. Never accept an owner from the client.

In `convex/records.ts`, list the signed-in user's sandboxes:

```ts
import { SandboxRecords } from "@sandcovery/convex";
import { paginationOptsValidator } from "convex/server";
import type { Auth } from "convex/server";

import { components } from "./_generated/api";
import { query } from "./_generated/server";

export const records = new SandboxRecords(components.sandcovery);

export async function getOwner(auth: Auth) {
  const user = await auth.getUserIdentity();
  if (user === null) {
    throw new Error("Sign in first");
  }
  return user.tokenIdentifier;
}

export const list = query({
  args: { paginationOpts: paginationOptsValidator },
  handler: async (ctx, { paginationOpts }) =>
    records.list(ctx, await getOwner(ctx.auth), paginationOpts),
});
```

`records.list(ctx, owner, paginationOpts)` returns an owner's records one page at a time, newest first. `records.get(ctx, sandboxId)` returns one record, or `null` if there's none. Both work in Convex queries and actions. Each record has `owner` and `sandbox`. In React, call `usePaginatedQuery(api.records.list, {}, { initialNumItems: 10 })` in a component inside `<Authenticated>` (from `convex/react`), because the query throws for a signed-out user. The list updates when a record changes.

## Start and Stop

In `convex/sandboxes.ts`, wrap each SDK call that returns a sandbox in `records.sync(ctx, sandcovery, owner, call)`. It saves the sandbox the call returns, then reads the sandbox once more, so the record ends on its current state even if a webhook or another sync ran during the call. An older read never replaces a newer one. Before you use a sandbox id from the client, check that the record belongs to the signed-in user.

```ts
"use node";

import { Sandcovery } from "@sandcovery/sdk";
import { v } from "convex/values";

import { action } from "./_generated/server";
import { getOwner, records } from "./records";

const sandcovery = new Sandcovery();

export const start = action({
  args: {},
  handler: async (ctx) => {
    const owner = await getOwner(ctx.auth);
    const sandbox = await records.sync(ctx, sandcovery, owner, () =>
      sandcovery.sandboxes.create({ slug: "sandcovery/2x4", ttl_seconds: 300 })
    );
    return sandbox.id;
  },
});

export const destroy = action({
  args: { sandboxId: v.string() },
  handler: async (ctx, { sandboxId }) => {
    const owner = await getOwner(ctx.auth);
    const record = await records.get(ctx, sandboxId);
    if (record === null || record.owner !== owner) {
      throw new Error("Sandbox not found");
    }
    await records.sync(ctx, sandcovery, owner, () =>
      sandcovery.sandboxes.destroy(record.sandbox.id)
    );
  },
});
```

You can sync `sandcovery.sandboxes.get`, `pause` or `resume` the same way. A sync never changes a record's owner. For commands, files and ports, call the SDK directly with `record.sandbox.id`.

Sandcovery destroys every sandbox at its `ttl_seconds`, even if your app never destroys it. The component never deletes a record. Once synced, a `destroyed` sandbox has an `end_reason` of `destroyed` (a destroy call), `expired` (its TTL ran out) or `gone` (the provider no longer had it). A `failed` sandbox has an `end_reason` of `create_failed`.

## Webhooks

Webhooks are optional. Without them, a record changes only when your app calls `records.sync`. A sandbox that expires can still show as `running` in your UI, and a sandbox you destroy can stay at `destroying` if `sandboxes.destroy` returned it in that state.

Add this import and export to `convex/sandboxes.ts`, keeping `"use node"` at the top:

```ts
import { webhookAction } from "@sandcovery/convex/node";

export const webhook = webhookAction(records, sandcovery);
```

Route POSTs to the action in `convex/http.ts`:

```ts
import { webhookRoute } from "@sandcovery/convex";
import { httpRouter } from "convex/server";

import { internal } from "./_generated/api";

const http = httpRouter();
http.route({
  path: "/sandcovery",
  method: "POST",
  handler: webhookRoute(internal.sandboxes.webhook),
});

export default http;
```

Each organization has one webhook endpoint. An admin can set it to `https://<deployment>.convex.site/sandcovery` in the [dashboard](https://www.sandcovery.com/app/keys/webhooks), or you can call `credentials.setWebhook(url)` with a management key. Setting it replaces any URL and signing secret already there, so an organization's webhooks reach one Convex deployment at a time.

By default, Sandcovery sends `sandbox.running`, `sandbox.destroyed` and `sandbox.create_failed`. To get `sandbox.paused` and `sandbox.resumed` too, select all five events. In `credentials.setWebhook({ url, events })`, `events` replaces the default list.

Sandcovery shows the signing secret only once. Save it on the same Convex deployment:

```sh
npx convex env set SANDCOVERY_WEBHOOK_SECRET
```

The action verifies each delivery with the SDK and ignores sandboxes with no record. For a sandbox it knows, the action calls `sandcovery.sandboxes.get` and saves the result. Even if a delivery arrives twice or out of order, the action reads the sandbox's current state.

## Contact

[team@sandcovery.com](mailto:team@sandcovery.com)

## License

MIT
