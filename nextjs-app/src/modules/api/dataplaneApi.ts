export default class DataplaneApi {
  public static async downloadData(endpointUrl: string, authorization: string, params="",) {
    const url = endpointUrl+"?"+params;

    const response = await fetch(url, {
      method: "GET",
      headers: {
        mode: "no-cors",
        "Authorization": authorization
      }
    });
    return response;
  }
}

