export default class DataplaneApi {
  public static async downloadData(endpointUrl: string, authorization: string, params="", x402PaymentHeader?: string) {
    let url = endpointUrl;
    if (params && params !== "")
      url += "?" + params;

    const headers: Record<string, string> = {
      "Authorization": authorization,
    };

    if (x402PaymentHeader)
      headers["X-PAYMENT"] = x402PaymentHeader;

    const response = await fetch(url, {
      method: "GET",
      headers: headers
    });
    return response;
  }
}
