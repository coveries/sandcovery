from collections.abc import Generator
from typing import Any

from dify_plugin import Tool
from dify_plugin.entities.tool import ToolInvokeMessage
from sandcovery import Sandcovery


class DestroySandboxTool(Tool):
    def _invoke(self, tool_parameters: dict[str, Any]) -> Generator[ToolInvokeMessage]:
        with Sandcovery(self.runtime.credentials["api_key"]) as sandcovery:
            sandbox = sandcovery.sandboxes.destroy(tool_parameters["sandbox_id"])
        yield self.create_json_message(sandbox.model_dump(mode="json"))
