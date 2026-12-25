import { SANDCOVERY_ORIGIN } from "@coveries/constant/site";
import { SECOND_MS, SECONDS_PER_DAY } from "@coveries/constant/time";
import { API_PREFIX } from "@coveries/sandcovery-contract/origin";
import type { CreateSandboxRequest, ExecRequest } from "@sandcovery/sdk/types";
import {
  NodeApiError,
  NodeConnectionTypes,
  NodeOperationError,
} from "n8n-workflow";
import type {
  IDataObject,
  IExecuteFunctions,
  IHttpRequestOptions,
  INodeType,
  INodeTypeDescription,
} from "n8n-workflow";

const DEFAULT_EXEC_SECONDS = 300;

const ANSWER_MARGIN_SECONDS = 60;

const FETCH_LIMIT_SECONDS = 300;

const command: keyof ExecRequest = "command";

const cwd: keyof ExecRequest = "cwd";

const timeoutSeconds: keyof ExecRequest = "timeout_seconds";

const slug: keyof CreateSandboxRequest = "slug";

const ttlSeconds: keyof CreateSandboxRequest = "ttl_seconds";

const requestOf = (node: IExecuteFunctions, item: number) => {
  const operation = node.getNodeParameter("operation", item);
  const fields = node.getNodeParameter("additionalFields", item, {});

  const create: IHttpRequestOptions = {
    baseURL: new URL(API_PREFIX, SANDCOVERY_ORIGIN).href,
    body: { [slug]: fields.slug, [ttlSeconds]: fields.ttlSeconds },
    json: true,
    method: "POST",
    timeout: FETCH_LIMIT_SECONDS * SECOND_MS,
    url: "/sandboxes",
  };

  if (operation === "create") {
    return create;
  }

  const sandboxId: unknown = node.getNodeParameter("sandboxId", item);
  const url = `/sandboxes/${encodeURIComponent(String(sandboxId))}`;

  if (operation === "destroy") {
    const destroy: IHttpRequestOptions = {
      ...create,
      body: {},
      method: "DELETE",
      url,
    };

    return destroy;
  }

  const seconds = node.getNodeParameter(
    "additionalFields.timeoutSeconds",
    item,
    DEFAULT_EXEC_SECONDS
  );

  const exec: IHttpRequestOptions = {
    ...create,
    body: {
      [command]: node.getNodeParameter("command", item),
      [cwd]: fields.cwd,
      [timeoutSeconds]: fields.timeoutSeconds,
    },
    timeout:
      Math.max(FETCH_LIMIT_SECONDS, Number(seconds) + ANSWER_MARGIN_SECONDS) *
      SECOND_MS,
    url: `${url}/exec`,
  };

  return exec;
};

const failed = (
  node: IExecuteFunctions,
  item: number,
  error: NodeApiError | NodeOperationError
) => {
  error.context.itemIndex = item;

  if (node.continueOnFail()) {
    return { error, json: {}, pairedItem: { item } };
  }

  throw error;
};

const answerOf = async (node: IExecuteFunctions, item: number) => {
  const request: (options: IHttpRequestOptions) => Promise<IDataObject> =
    node.helpers.httpRequestWithAuthentication.bind(node, "sandcoveryApi");

  const send = async () => await request(requestOf(node, item));

  const [answered] = await Promise.allSettled([send()]);

  if (answered.status === "fulfilled") {
    return { json: answered.value, pairedItem: { item } };
  }

  if (answered.reason instanceof NodeApiError) {
    return failed(node, item, answered.reason);
  }

  if (answered.reason instanceof Error) {
    return failed(
      node,
      item,
      new NodeOperationError(node.getNode(), answered.reason)
    );
  }

  throw answered.reason;
};

const sandboxOf = async (node: IExecuteFunctions, item: number) => {
  const read = async () =>
    await Promise.resolve(node.getNodeParameter("sandboxId", item, item));

  const [sandboxId] = await Promise.allSettled([read()]);

  if (sandboxId.status === "fulfilled") {
    return sandboxId.value;
  }

  return item;
};

export class Sandcovery implements INodeType {
  description: INodeTypeDescription = {
    displayName: "Sandcovery",
    credentials: [{ name: "sandcoveryApi", required: true }],
    defaults: { name: "Sandcovery" },
    description: "Create a sandbox, run commands in it and destroy it",
    group: ["transform"],
    icon: "file:../../icons/sandcovery.svg",
    inputs: [NodeConnectionTypes.Main],
    name: "sandcovery",
    outputs: [NodeConnectionTypes.Main],
    properties: [
      {
        displayName: "Operation",
        default: "create",
        name: "operation",
        noDataExpression: true,
        options: [
          {
            action: "Create a sandbox",
            description: "Start a sandbox",
            name: "Create",
            value: "create",
          },
          {
            action: "Destroy a sandbox",
            description: "Destroy a sandbox at its provider",
            name: "Destroy",
            value: "destroy",
          },
          {
            action: "Run a command in a sandbox",
            description:
              "Run a shell command to its end and return its exit code and output",
            name: "Run Command",
            value: "exec",
          },
        ],
        type: "options",
      },
      {
        displayName: "Sandbox ID",
        default: "",
        description: "The sandbox ID, such as sbx_0193…",
        displayOptions: { show: { operation: ["destroy", "exec"] } },
        name: "sandboxId",
        required: true,
        type: "string",
      },
      {
        displayName: "Command",
        default: "",
        description: "A shell command line",
        displayOptions: { show: { operation: ["exec"] } },
        name: "command",
        required: true,
        type: "string",
        typeOptions: { rows: 4 },
      },
      {
        displayName: "Additional Fields",
        default: {},
        displayOptions: { show: { operation: ["create"] } },
        name: "additionalFields",
        options: [
          {
            displayName: "Slug",
            default: "sandcovery/2x4",
            description:
              "The provider and size to run, such as sandcovery/2x4:cheapest",
            name: "slug",
            type: "string",
          },
          {
            displayName: "TTL Seconds",
            default: 3600,
            description:
              "Seconds after which Sandcovery tries to destroy the sandbox. A value above the API key's cap is refused.",
            name: "ttlSeconds",
            type: "number",
            typeOptions: {
              maxValue: SECONDS_PER_DAY,
              minValue: 60,
              numberPrecision: 0,
            },
          },
        ],
        placeholder: "Add Field",
        type: "collection",
      },
      {
        displayName: "Additional Fields",
        default: {},
        displayOptions: { show: { operation: ["exec"] } },
        name: "additionalFields",
        options: [
          {
            displayName: "Working Directory",
            default: "",
            description: "The directory to run the command in",
            name: "cwd",
            type: "string",
          },
          {
            displayName: "Timeout Seconds",
            default: DEFAULT_EXEC_SECONDS,
            description:
              "Seconds after which the command is killed. A value above the longest command the sandbox's provider runs is refused.",
            name: "timeoutSeconds",
            type: "number",
            typeOptions: {
              maxValue: SECONDS_PER_DAY,
              minValue: 1,
              numberPrecision: 0,
            },
          },
        ],
        placeholder: "Add Field",
        type: "collection",
      },
    ],
    subtitle: '={{ $parameter["operation"] }}',
    usableAsTool: true,
    version: 1,
  };

  async execute(this: IExecuteFunctions) {
    const last = new Map<unknown, ReturnType<typeof answerOf>>();

    const sandboxIds = await Promise.all(
      this.getInputData().map(async (_, item) => await sandboxOf(this, item))
    );

    const answers = sandboxIds.map(async (sandboxId, item) => {
      const before = last.get(sandboxId);

      const answerNext = async () => {
        await before;

        return await answerOf(this, item);
      };

      const answer = answerNext();

      last.set(sandboxId, answer);

      return await answer;
    });

    await Promise.allSettled(answers);

    return [await Promise.all(answers)];
  }
}
