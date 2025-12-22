import { controlPlaneManagementUrl, defaultRequestHeaders } from "../apiVariables";

const contractNegotiationsUrl = controlPlaneManagementUrl + "/v3/contractnegotiations";

export default class ContractNegotiationsApi {
  public static async getAll() {
    const result = await fetch(contractNegotiationsUrl + "/request", {
      method: "POST",
      headers: defaultRequestHeaders,
      body: JSON.stringify({
        "@context": {
          "@vocab": "https://w3id.org/edc/v0.0.1/ns/"
        },
        "@type": "QuerySpec",
        "offset": 0,
        "limit": 100,
        "sortOrder": "DESC",
        "filterExpression": []
      })
    });
    return result;  
  }

  public static async initiateContractNegotiations(newObject: any) {
    const response = await fetch(contractNegotiationsUrl, {
      method: "POST",
      headers: defaultRequestHeaders,
      body: JSON.stringify(newObject)
    });
    return response;
  }
}
