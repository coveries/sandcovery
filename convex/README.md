# @sandcovery/convex

Create [Sandcovery](https://www.sandcovery.com) sandboxes from your [Convex](https://www.convex.dev) actions and show each user their status in React.

```bash
npm install @sandcovery/convex @sandcovery/sdk
```

The component keeps a record of each sandbox. `new SandboxRecords(components.sandcovery)` has three methods:

- `list` returns a page of one owner's sandboxes.
- `get` returns one sandbox's record.
- `sync` saves the sandbox that an SDK call returns.

The [Convex guide](https://www.sandcovery.com/docs/frameworks/convex) has the setup and the code for each file. Call the SDK from actions in a `"use node"` file. If your `convex.json` sets `node.nodeVersion`, use `"24"` or later.

- The component doesn't check who can access a sandbox. Get the owner from `ctx.auth`, never from the client.
- `sync` never changes a record's owner, and the component never deletes a record.
