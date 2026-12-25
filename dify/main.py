from dify_plugin import DifyPluginEnv, Plugin

LONGEST_COMMAND_SECONDS = 86_400
ANSWER_MARGIN_SECONDS = 60

plugin = Plugin(
    DifyPluginEnv(MAX_REQUEST_TIMEOUT=LONGEST_COMMAND_SECONDS + ANSWER_MARGIN_SECONDS)
)

if __name__ == "__main__":
    plugin.run()
