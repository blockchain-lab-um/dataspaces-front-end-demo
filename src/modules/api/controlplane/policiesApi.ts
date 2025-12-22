import { controlPlaneManagementUrl, defaultRequestHeaders } from "../apiVariables";

const policiesUrl = controlPlaneManagementUrl + "/v3/policydefinitions";

export default class PoliciesApi {
  public static async getAll() {
    const result = await fetch(policiesUrl+"/request", {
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
    const data = await result.json();
    return data;
  }
}


/* Create policy object example:
  {
    "@context": {
      "odrl": "http://www.w3.org/ns/odrl/2/"
    },
    "@type": "PolicyDefinitionRequestDto",
      "@id": "require-eu-region",
        "policy": {
      "@type": "http://www.w3.org/ns/odrl/2/Set",
        "odrl:obligation": [
          {
            "odrl:action": "use",
            "odrl:constraint": {
              "@type": "LogicalConstraint",
              "odrl:leftOperand": "region",
              "odrl:operator": {
                "@id": "odrl:eq"
              },
              "odrl:rightOperand": "eu"
            }
          }
        ]
    }
  } 
*/
