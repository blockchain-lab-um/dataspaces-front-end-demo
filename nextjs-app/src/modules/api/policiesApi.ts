import { controlPlaneManagementUrl, requestHeaders } from "./apiVariables";

const policiesUrl = controlPlaneManagementUrl + "/v3/policydefinitions";

export default class PoliciesApi {
  public static async getAll() {
    const fullUrl = policiesUrl + "/request";
    const requestBody = {
      "@context": {
        "@vocab": "https://w3id.org/edc/v0.0.1/ns/"
      },
      "@type": "QuerySpec",
      "offset": 0,
      "limit": 100,
      "sortOrder": "DESC",
      "filterExpression": []
    };

    console.log("=========================================");
    console.log("POLICIES API CALL - getAll()");
    console.log("=========================================");
    console.log("Full URL:", fullUrl);
    console.log("Method: POST");
    console.log("Headers:", JSON.stringify(requestHeaders, null, 2));
    console.log("Request Body:", JSON.stringify(requestBody, null, 2));
    console.log("Base URL:", controlPlaneManagementUrl);
    console.log("Endpoint Path: /v3/policydefinitions/request");
    console.log("=========================================");

    const result = await fetch(fullUrl, {
      method: "POST",
      headers: requestHeaders,
      body: JSON.stringify(requestBody)
    });

    console.log("Response Status:", result.status);
    console.log("Response Status Text:", result.statusText);
    console.log("Response Headers:", Object.fromEntries(result.headers.entries()));

    if (!result.ok) {
      const errorText = await result.text();
      console.error("Error Response:", errorText);
      console.log("=========================================");
      throw new Error(`API request failed: ${result.status} ${result.statusText}. ${errorText}`);
    }

    const contentType = result.headers.get("content-type");
    if (!contentType || !contentType.includes("application/json")) {
      const text = await result.text();
      console.error("Unexpected content type:", contentType);
      console.error("Response:", text.substring(0, 200));
      console.log("=========================================");
      throw new Error(`Expected JSON response but got ${contentType}. Response: ${text.substring(0, 200)}`);
    }

    const data = await result.json();
    console.log("Response Data:", JSON.stringify(data, null, 2));
    console.log("=========================================");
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

