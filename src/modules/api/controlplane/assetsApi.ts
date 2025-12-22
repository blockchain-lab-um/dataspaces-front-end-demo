import { controlPlaneManagementUrl, defaultRequestHeaders } from "../apiVariables";

const assetsUrl = controlPlaneManagementUrl + "/v3/assets";

export default class AssetsApi {
  public static async getAll() {
    const result = await fetch(assetsUrl + "/request", {
      method: "POST",
      headers: defaultRequestHeaders,
      body: JSON.stringify({
        "@context": {
          "@vocab": "https://w3id.org/edc/v0.0.1/ns/"
        },
        "@type": "QuerySpec"
      })
    });
    const data = await result.json();
    return data;
  }

  public static async create(newObject: any) {
    const response = await fetch(assetsUrl, {
      method: "POST",
      headers: defaultRequestHeaders,
      body: JSON.stringify(newObject)
    });
    return response;
  }

  public static async createContractDefinition(contractDefinition: any) {
    const result = await fetch(controlPlaneManagementUrl+"/v3/contractdefinitions", {
      method: "POST",
      headers: defaultRequestHeaders,
      body: JSON.stringify(contractDefinition)
    });
    return result;
  }
}
