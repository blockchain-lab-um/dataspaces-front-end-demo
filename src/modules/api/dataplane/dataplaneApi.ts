export default class DataplaneApi {
  public static readonly X_PAYMENT_HEADER_NAME = "X-PAYMENT";
  public static readonly X_PAYMENT_RESPONSE_HEADER_NAME = "X-PAYMENT-RESPONSE";

  public static async downloadData(endpointUrl: string, authorization: string, params="", x402PaymentHeader?: string) {
    let url = endpointUrl;
    if (params && params !== "")
      url += "?" + params;

    const headers: Record<string, string> = {
      "Authorization": authorization,
    };

    if (x402PaymentHeader)
      headers[this.X_PAYMENT_HEADER_NAME] = x402PaymentHeader;

    const response = await fetch(url, {
      method: "GET",
      headers: headers
    });
    return response;
  }
}
