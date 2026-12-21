Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const require_origin = require("../origin-BOQ2uhjC.js");
// credentials/SandcoveryApi.credentials.ts
var SandcoveryApi = class {
	name = "sandcoveryApi";
	displayName = "Sandcovery API";
	documentationUrl = "https://www.sandcovery.com/docs/keys";
	icon = "file:../icons/sandcovery.svg";
	properties = [{
		displayName: "API Key",
		default: "",
		name: "apiKey",
		required: true,
		type: "string",
		typeOptions: { password: true }
	}];
	authenticate = {
		properties: { headers: { Authorization: "=Bearer {{$credentials.apiKey}}" } },
		type: "generic"
	};
	test = { request: {
		baseURL: new URL(require_origin.API_PREFIX, require_origin.SANDCOVERY_ORIGIN).href,
		qs: { limit: 1 },
		url: "/sandboxes"
	} };
};
exports.SandcoveryApi = SandcoveryApi;
