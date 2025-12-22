import { controlPlaneCatalogUrl, defaultRequestHeaders } from "../apiVariables";

const catalogUrl = controlPlaneCatalogUrl + "/v1alpha/catalog";

export default class CatalogApi {
  public static async getAll() {
    const result = await fetch(catalogUrl + "/query", {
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
