import { defineSchema, defineTable } from "convex/server";

import { record } from "#src/component/record.ts";

export default defineSchema({
  sandboxes: defineTable(record.fields)
    .index("by_sandbox", ["sandboxId"])
    .index("by_owner", ["owner"]),
});
