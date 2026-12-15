import { v } from "convex/values";

export const record = v.object({
  observedAt: v.number(),
  owner: v.string(),
  sandbox: v.string(),
  sandboxId: v.string(),
});
