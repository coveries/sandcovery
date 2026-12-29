---
name: run
description: Run a command in a Sandcovery sandbox and show its output
argument-hint: the command to run
---

Run this in a Sandcovery sandbox: $ARGUMENTS

Call `listSandboxes` with `status` `running` and reuse a running sandbox. When none is running, call `createSandbox` with the defaults unless the person named a provider or a size. Run the command with `execSandbox` and show its exit code and output. If the person did not ask to keep a sandbox you created, destroy it with `destroySandbox` when the command ends.

If the Sandcovery tools are missing or ask for a sign-in, tell the person how to sign in, with the steps for their app from the `sandcovery` skill.
