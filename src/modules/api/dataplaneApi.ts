export default class DataplaneApi {
  public static async downloadData(endpointUrl: string, authorization: string, params="",) {
    let url = endpointUrl;
    if (params && params !== "")
      url += "?" + params;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        "Authorization": authorization
      }
    });
    return response;
  }
}
