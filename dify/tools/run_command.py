from collections.abc import Generator
from typing import Any

from dify_plugin import Tool
from dify_plugin.entities.tool import ToolInvokeMessage
from sandcovery import Sandcovery


class RunCommandTool(Tool):
    def _invoke(self, tool_parameters: dict[str, Any]) -> Generator[ToolInvokeMessage]:
        timeout_seconds = tool_parameters.get("timeout_seconds")
        with Sandcovery(self.runtime.credentials["api_key"]) as sandcovery:
            result = sandcovery.sandboxes.exec(
                tool_parameters["sandbox_id"],
                tool_parameters["command"],
                timeout_seconds=int(timeout_seconds) if timeout_seconds else None,
            )
        yield self.create_variable_message("exit_code", result.exit_code)
        yield self.create_variable_message("stdout", result.stdout)
        yield self.create_variable_message("stderr", result.stderr)
        yield self.create_json_message(result.model_dump(mode="json"))
