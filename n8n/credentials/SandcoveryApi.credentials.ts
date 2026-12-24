import { SANDCOVERY_ORIGIN } from "@coveries/constant/site";
import { API_PREFIX } from "@coveries/sandcovery-contract/origin";
import type {
  IAuthenticateGeneric,
  ICredentialTestRequest,
  ICredentialType,
  Icon,
  INodeProperties,
} from "n8n-workflow";

import packageJson from "#package.json" with { type: "json" };

export class SandcoveryApi implements ICredentialType {
  name = "sandcoveryApi";

  displayName = "Sandcovery API";

  documentationUrl = "https://www.sandcovery.com/docs/keys";

  icon: Icon = "file:../icons/sandcovery.svg";

  properties: INodeProperties[] = [
    {
      displayName: "API Key",
      default: "",
      name: "apiKey",
      required: true,
      type: "string",
      typeOptions: { password: true },
    },
  ];

  authenticate: IAuthenticateGeneric = {
    properties: {
      headers: {
        Authorization: "=Bearer {{$credentials.apiKey}}",
        "User-Agent": `sandcovery-sdk-n8n/${packageJson.version}`,
      },
    },
    type: "generic",
  };

  test: ICredentialTestRequest = {
    request: {
      baseURL: new URL(API_PREFIX, SANDCOVERY_ORIGIN).href,
      qs: { limit: 1 },
      url: "/sandboxes",
    },
  };
}
