# Privacy

The Sandcovery plugin sends requests from your Dify workspace to the Sandcovery API at https://www.sandcovery.com/api/v1. It stores nothing itself and sends nothing anywhere else.

## What It Sends

- **API key:** Dify stores your Sandcovery API key with its other tool credentials. The plugin sends it to Sandcovery to authenticate each request.
- **Sandbox settings:** the slug and TTL you set on Create Sandbox.
- **Commands:** the command line you set on Run Command. Sandcovery runs it in the sandbox and returns its exit code, stdout and stderr to Dify.
- **Sandbox IDs:** the ID that Create Sandbox returns, which Run Command and Destroy Sandbox send back.

## Where It Goes

Sandcovery runs each sandbox at the provider its slug picks, which can be a third-party cloud. Your commands and their output pass through that provider's machine for the life of the sandbox. Sandcovery collects, stores and logs request data as its [privacy policy](https://www.sandcovery.com/privacy) describes.

For questions, email [team@sandcovery.com](mailto:team@sandcovery.com).
