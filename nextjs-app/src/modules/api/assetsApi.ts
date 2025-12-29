import { controlPlaneManagementUrl, requestHeaders } from "./apiVariables";

const assetsUrl = controlPlaneManagementUrl + "/v3/assets";

export default class AssetsApi {
  public static async getAll() {
    const result = await fetch(assetsUrl + "/request", {
      method: "POST",
      headers: requestHeaders,
      body: JSON.stringify({
        "@context": {
          "@vocab": "https://w3id.org/edc/v0.0.1/ns/"
        },
        "@type": "QuerySpec"
      })
    });

    if (!result.ok) {
      const errorText = await result.text();
      throw new Error(`API request failed: ${result.status} ${result.statusText}. ${errorText}`);
    }

    const contentType = result.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      const text = await result.text();
      throw new Error(`Expected JSON response but got ${contentType}. Response: ${text.substring(0, 200)}`);
    }

    const data = await result.json();
    return data;
  }

  public static async create(newObject: any) {
    const response = await fetch(assetsUrl, {
      method: "POST",
      headers: requestHeaders,
      body: JSON.stringify(newObject)
    });
    return response;
  }

  public static async createContractDefinition(contractDefinition: any) {
    const result = await fetch(controlPlaneManagementUrl+"/v3/contractdefinitions", {
      method: "POST",
      headers: requestHeaders,
      body: JSON.stringify(contractDefinition)
    });
    return result;
  }
}

