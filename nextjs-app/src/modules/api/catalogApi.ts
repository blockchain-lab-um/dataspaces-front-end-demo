import { controlPlaneCatalogUrl, requestHeaders } from "./apiVariables";

// The route handler at /api/catalog/[...path] will map this to /api/catalog/v1alpha/catalog/query on the backend
const catalogUrl = controlPlaneCatalogUrl;

export default class CatalogApi {
  public static async getAll() {
    const result = await fetch(catalogUrl + "/query", {
      method: "POST",
      headers: requestHeaders,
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

