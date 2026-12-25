Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const require_origin = require("../../origin-BOQ2uhjC.js");
let n8n_workflow = require("n8n-workflow");
// ../constant/src/time.ts
const SECONDS_PER_DAY = 86400;
const SECOND_MS = 1e3;
// nodes/Sandcovery/Sandcovery.node.ts
const DEFAULT_EXEC_SECONDS = 300;
const ANSWER_MARGIN_SECONDS = 60;
const FETCH_LIMIT_SECONDS = 300;
const command = "command";
const cwd = "cwd";
const timeoutSeconds = "timeout_seconds";
const slug = "slug";
const ttlSeconds = "ttl_seconds";
const requestOf = (node, item) => {
	const operation = node.getNodeParameter("operation", item);
	const fields = node.getNodeParameter("additionalFields", item, {});
	const create = {
		baseURL: new URL(require_origin.API_PREFIX, require_origin.SANDCOVERY_ORIGIN).href,
		body: {
			[slug]: fields.slug,
			[ttlSeconds]: fields.ttlSeconds
		},
		json: true,
		method: "POST",
		timeout: FETCH_LIMIT_SECONDS * SECOND_MS,
		url: "/sandboxes"
	};
	if (operation === "create") return create;
	const sandboxId = node.getNodeParameter("sandboxId", item);
	const url = `/sandboxes/${encodeURIComponent(String(sandboxId))}`;
	if (operation === "destroy") return {
		...create,
		body: {},
		method: "DELETE",
		url
	};
	const seconds = node.getNodeParameter("additionalFields.timeoutSeconds", item, DEFAULT_EXEC_SECONDS);
	return {
		...create,
		body: {
			[command]: node.getNodeParameter("command", item),
			[cwd]: fields.cwd,
			[timeoutSeconds]: fields.timeoutSeconds
		},
		timeout: Math.max(FETCH_LIMIT_SECONDS, Number(seconds) + ANSWER_MARGIN_SECONDS) * SECOND_MS,
		url: `${url}/exec`
	};
};
const failed = (node, item, error) => {
	error.context.itemIndex = item;
	if (node.continueOnFail()) return {
		error,
		json: {},
		pairedItem: { item }
	};
	throw error;
};
const answerOf = async (node, item) => {
	const request = node.helpers.httpRequestWithAuthentication.bind(node, "sandcoveryApi");
	const send = async () => await request(requestOf(node, item));
	const [answered] = await Promise.allSettled([send()]);
	if (answered.status === "fulfilled") return {
		json: answered.value,
		pairedItem: { item }
	};
	if (answered.reason instanceof n8n_workflow.NodeApiError) return failed(node, item, answered.reason);
	if (answered.reason instanceof Error) return failed(node, item, new n8n_workflow.NodeOperationError(node.getNode(), answered.reason));
	throw answered.reason;
};
const sandboxOf = async (node, item) => {
	const read = async () => await Promise.resolve(node.getNodeParameter("sandboxId", item, item));
	const [sandboxId] = await Promise.allSettled([read()]);
	if (sandboxId.status === "fulfilled") return sandboxId.value;
	return item;
};
var Sandcovery = class {
	description = {
		displayName: "Sandcovery",
		credentials: [{
			name: "sandcoveryApi",
			required: true
		}],
		defaults: { name: "Sandcovery" },
		description: "Create a sandbox, run commands in it and destroy it",
		group: ["transform"],
		icon: "file:../../icons/sandcovery.svg",
		inputs: [n8n_workflow.NodeConnectionTypes.Main],
		name: "sandcovery",
		outputs: [n8n_workflow.NodeConnectionTypes.Main],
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
						value: "create"
					},
					{
						action: "Destroy a sandbox",
						description: "Destroy a sandbox at its provider",
						name: "Destroy",
						value: "destroy"
					},
					{
						action: "Run a command in a sandbox",
						description: "Run a shell command to its end and return its exit code and output",
						name: "Run Command",
						value: "exec"
					}
				],
				type: "options"
			},
			{
				displayName: "Sandbox ID",
				default: "",
				description: "The sandbox ID, such as sbx_0193…",
				displayOptions: { show: { operation: ["destroy", "exec"] } },
				name: "sandboxId",
				required: true,
				type: "string"
			},
			{
				displayName: "Command",
				default: "",
				description: "A shell command line",
				displayOptions: { show: { operation: ["exec"] } },
				name: "command",
				required: true,
				type: "string",
				typeOptions: { rows: 4 }
			},
			{
				displayName: "Additional Fields",
				default: {},
				displayOptions: { show: { operation: ["create"] } },
				name: "additionalFields",
				options: [{
					displayName: "Slug",
					default: "sandcovery/2x4",
					description: "The provider and size to run, such as sandcovery/2x4:cheapest",
					name: "slug",
					type: "string"
				}, {
					displayName: "TTL Seconds",
					default: 3600,
					description: "Seconds after which Sandcovery tries to destroy the sandbox. A value above the API key's cap is refused.",
					name: "ttlSeconds",
					type: "number",
					typeOptions: {
						maxValue: SECONDS_PER_DAY,
						minValue: 60,
						numberPrecision: 0
					}
				}],
				placeholder: "Add Field",
				type: "collection"
			},
			{
				displayName: "Additional Fields",
				default: {},
				displayOptions: { show: { operation: ["exec"] } },
				name: "additionalFields",
				options: [{
					displayName: "Working Directory",
					default: "",
					description: "The directory to run the command in",
					name: "cwd",
					type: "string"
				}, {
					displayName: "Timeout Seconds",
					default: DEFAULT_EXEC_SECONDS,
					description: "Seconds after which the command is killed. A value above the longest command the sandbox's provider runs is refused.",
					name: "timeoutSeconds",
					type: "number",
					typeOptions: {
						maxValue: SECONDS_PER_DAY,
						minValue: 1,
						numberPrecision: 0
					}
				}],
				placeholder: "Add Field",
				type: "collection"
			}
		],
		subtitle: "={{ $parameter[\"operation\"] }}",
		usableAsTool: true,
		version: 1
	};
	async execute() {
		const last = /* @__PURE__ */ new Map();
		const answers = (await Promise.all(this.getInputData().map(async (_, item) => await sandboxOf(this, item)))).map(async (sandboxId, item) => {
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
};
exports.Sandcovery = Sandcovery;
