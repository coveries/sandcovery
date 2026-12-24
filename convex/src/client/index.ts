import { open } from "@coveries/sandcovery-contract/open";
import { Sandbox } from "@coveries/sandcovery-contract/sandbox";
import { WEBHOOK_SIGNATURE_HEADER } from "@coveries/sandcovery-contract/webhooks";
import type { Sandcovery } from "@sandcovery/sdk";
import { httpActionGeneric } from "convex/server";
import type {
  FunctionReference,
  GenericActionCtx,
  GenericDataModel,
  PaginationOptions,
} from "convex/server";
import { v } from "convex/values";
import type { ObjectType } from "convex/values";
import { Option, Schema } from "effect";

import type { ComponentApi } from "#src/component/_generated/component.ts";
import type { record } from "#src/component/record.ts";

const SandboxJson = Schema.fromJsonString(open(Sandbox));

const encode = Schema.encodeSync(SandboxJson);

const decode = Schema.decodeSync(SandboxJson);

const read = ({ owner, sandbox }: typeof record.type) => ({
  owner,
  sandbox: decode(sandbox),
});

export const webhookArgs = {
  body: v.string(),
  signature: v.union(v.string(), v.null()),
};

export class SandboxRecords {
  readonly component: ComponentApi;

  constructor(component: ComponentApi) {
    this.component = component;
  }

  async sync(
    ctx: { runMutation: GenericActionCtx<GenericDataModel>["runMutation"] },
    sandcovery: Sandcovery,
    owner: string | null,
    call: () => Promise<typeof SandboxJson.Type>
  ) {
    const observedAt = Date.now();
    const sandbox = await call();

    await ctx.runMutation(this.component.sandboxes.put, {
      observedAt,
      owner,
      sandbox: encode(sandbox),
      sandboxId: sandbox.id,
    });

    if (owner !== null) {
      await this.sync(
        ctx,
        sandcovery,
        null,
        async () => await sandcovery.sandboxes.get(sandbox.id)
      );
    }

    return sandbox;
  }

  async get(
    ctx: { runQuery: GenericActionCtx<GenericDataModel>["runQuery"] },
    sandboxId: string
  ) {
    return Option.getOrNull(
      Option.map(
        Option.fromNullOr(
          await ctx.runQuery(this.component.sandboxes.get, { sandboxId })
        ),
        read
      )
    );
  }

  async list(
    ctx: { runQuery: GenericActionCtx<GenericDataModel>["runQuery"] },
    owner: string,
    paginationOpts: PaginationOptions
  ) {
    const result = await ctx.runQuery(this.component.sandboxes.list, {
      owner,
      paginationOpts,
    });

    return { ...result, page: result.page.map(read) };
  }
}

export const webhookRoute = (
  action: FunctionReference<
    "action",
    "internal",
    ObjectType<typeof webhookArgs>
  >
) =>
  httpActionGeneric(async (ctx, request) => {
    await ctx.runAction(action, {
      body: await request.text(),
      signature: request.headers.get(WEBHOOK_SIGNATURE_HEADER),
    });

    return new Response(null, { status: 204 });
  });
