import { SANDCOVERY_ORIGIN } from "@coveries/constant/site";
import { SECOND_MS, SECONDS_PER_DAY } from "@coveries/constant/time";
import { API_PREFIX } from "@coveries/sandcovery-contract/origin";
import type { CreateSandboxRequest, ExecRequest } from "@sandcovery/sdk/types";
import { NodeConnectionTypes } from "n8n-workflow";
import type {
  IExecuteSingleFunctions,
  IHttpRequestOptions,
  INodeType,
  INodeTypeDescription,
} from "n8n-workflow";

const DEFAULT_EXEC_SECONDS = 300;

const ANSWER_MARGIN_SECONDS = 60;

const FETCH_LIMIT_SECONDS = 300;

const answerWithin = async function answerWithin(
  this: IExecuteSingleFunctions,
  requestOptions: IHttpRequestOptions
) {
  return await Promise.resolve({
    ...requestOptions,
    timeout:
      Math.max(
        FETCH_LIMIT_SECONDS,
        Number(
          this.getNodeParameter(
            "additionalFields.timeoutSeconds",
            DEFAULT_EXEC_SECONDS
          )
        ) + ANSWER_MARGIN_SECONDS
      ) * SECOND_MS,
  });
};

const sandboxUrl = "=/sandboxes/{{ encodeURIComponent($parameter.sandboxId) }}";

const command: keyof ExecRequest = "command";

const cwd: keyof ExecRequest = "cwd";

const timeoutSeconds: keyof ExecRequest = "timeout_seconds";

const slug: keyof CreateSandboxRequest = "slug";

const ttlSeconds: keyof CreateSandboxRequest = "ttl_seconds";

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
            description: "Start a sandbox that Sandcovery destroys at its TTL",
            name: "Create",
            routing: {
              request: { body: {}, method: "POST", url: "/sandboxes" },
            },
            value: "create",
          },
          {
            action: "Destroy a sandbox",
            description: "Destroy a sandbox at its provider",
            name: "Destroy",
            routing: { request: { method: "DELETE", url: sandboxUrl } },
            value: "destroy",
          },
          {
            action: "Run a command in a sandbox",
            description:
              "Run a shell command to its end and return its exit code and output",
            name: "Run Command",
            routing: {
              request: { method: "POST", url: `${sandboxUrl}/exec` },
              send: { preSend: [answerWithin] },
            },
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
        routing: {
          send: {
            property: command,
            type: "body",
          },
        },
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
            routing: {
              send: {
                property: slug,
                type: "body",
              },
            },
            type: "string",
          },
          {
            displayName: "TTL Seconds",
            default: 3600,
            description:
              "Seconds after which Sandcovery destroys the sandbox. A value above the API key's cap is refused.",
            name: "ttlSeconds",
            routing: {
              send: {
                property: ttlSeconds,
                type: "body",
              },
            },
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
            routing: {
              send: {
                property: cwd,
                type: "body",
              },
            },
            type: "string",
          },
          {
            displayName: "Timeout Seconds",
            default: DEFAULT_EXEC_SECONDS,
            description:
              "Seconds after which the command is killed. A value above the longest command the sandbox's provider runs is refused.",
            name: "timeoutSeconds",
            routing: {
              send: {
                property: timeoutSeconds,
                type: "body",
              },
            },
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
    requestDefaults: {
      baseURL: new URL(API_PREFIX, SANDCOVERY_ORIGIN).href,
      headers: { Accept: "application/json" },
    },
    subtitle: '={{ $parameter["operation"] }}',
    usableAsTool: true,
    version: 1,
  };
}
