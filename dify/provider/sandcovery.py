from typing import Any

from dify_plugin import ToolProvider
from sandcovery import Sandcovery


class SandcoveryProvider(ToolProvider):
    def _validate_credentials(self, credentials: dict[str, Any]) -> None:
        with Sandcovery(credentials["api_key"]) as sandcovery:
            sandcovery.sandboxes.list(limit=1)
