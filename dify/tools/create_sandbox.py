from collections.abc import Generator
from typing import Any

from dify_plugin import Tool
from dify_plugin.entities.tool import ToolInvokeMessage
from sandcovery import Sandcovery


class CreateSandboxTool(Tool):
    def _invoke(self, tool_parameters: dict[str, Any]) -> Generator[ToolInvokeMessage]:
        ttl_seconds = tool_parameters.get("ttl_seconds")
        with Sandcovery(self.runtime.credentials["api_key"]) as sandcovery:
            sandbox = sandcovery.sandboxes.create(
                slug=tool_parameters.get("slug") or None,
                ttl_seconds=int(ttl_seconds) if ttl_seconds else None,
            )
        yield self.create_variable_message("sandbox_id", sandbox.id)
        yield self.create_json_message(sandbox.model_dump(mode="json"))
