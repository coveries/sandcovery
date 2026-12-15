import {
  paginationOptsValidator,
  paginationResultValidator,
} from "convex/server";
import { v } from "convex/values";

import { mutation, query } from "#src/component/_generated/server.ts";
import { record } from "#src/component/record.ts";

export const put = mutation({
  args: { ...record.fields, owner: v.union(v.string(), v.null()) },
  handler: async (ctx, { observedAt, owner, sandbox, sandboxId }) => {
    const stored = await ctx.db
      .query("sandboxes")
      .withIndex("by_sandbox", (q) => q.eq("sandboxId", sandboxId))
      .unique();

    if (stored === null) {
      if (owner !== null) {
        await ctx.db.insert("sandboxes", {
          observedAt,
          owner,
          sandbox,
          sandboxId,
        });
      }

      return null;
    }

    if (stored.observedAt <= observedAt) {
      await ctx.db.patch(stored._id, { observedAt, sandbox });
    }

    return null;
  },
  returns: v.null(),
});

export const get = query({
  args: { sandboxId: v.string() },
  handler: async (ctx, { sandboxId }) => {
    const stored = await ctx.db
      .query("sandboxes")
      .withIndex("by_sandbox", (q) => q.eq("sandboxId", sandboxId))
      .unique();

    if (stored === null) {
      return null;
    }

    return {
      observedAt: stored.observedAt,
      owner: stored.owner,
      sandbox: stored.sandbox,
      sandboxId: stored.sandboxId,
    };
  },
  returns: v.union(record, v.null()),
});

export const list = query({
  args: { owner: v.string(), paginationOpts: paginationOptsValidator },
  handler: async (ctx, { owner, paginationOpts }) => {
    const result = await ctx.db
      .query("sandboxes")
      .withIndex("by_owner", (q) => q.eq("owner", owner))
      .order("desc")
      .paginate(paginationOpts);

    return {
      ...result,
      page: result.page.map((row) => ({
        observedAt: row.observedAt,
        owner: row.owner,
        sandbox: row.sandbox,
        sandboxId: row.sandboxId,
      })),
    };
  },
  returns: paginationResultValidator(record),
});
