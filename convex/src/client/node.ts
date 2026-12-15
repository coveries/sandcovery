import type { Sandcovery } from "@sandcovery/sdk";
import { verifyWebhook } from "@sandcovery/sdk/webhooks";
import { internalActionGeneric } from "convex/server";
import { v } from "convex/values";

import { webhookArgs } from "#src/client/index.ts";
import type { SandboxRecords } from "#src/client/index.ts";

export const webhookAction = (
  records: SandboxRecords,
  sandcovery: Sandcovery
) =>
  internalActionGeneric({
    args: webhookArgs,
    handler: async (ctx, { body, signature }) => {
      const { data } = verifyWebhook({
        body,
        secret: process.env.SANDCOVERY_WEBHOOK_SECRET,
        signature,
      });

      const held = await ctx.runQuery(records.component.sandboxes.get, {
        sandboxId: data.id,
      });

      if (held !== null) {
        await records.sync(
          ctx,
          sandcovery,
          null,
          async () => await sandcovery.sandboxes.get(data.id)
        );
      }

      return null;
    },
    returns: v.null(),
  });
