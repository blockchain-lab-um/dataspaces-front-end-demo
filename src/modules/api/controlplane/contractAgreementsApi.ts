import { controlPlaneManagementUrl, defaultRequestHeaders } from "../apiVariables";

const contractAgreementsUrl = controlPlaneManagementUrl + "/v3/contractagreements";

export default class ContractAgreementsApi {
  public static async getAll() {
    const result = await fetch(contractAgreementsUrl + "/request", {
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
}
