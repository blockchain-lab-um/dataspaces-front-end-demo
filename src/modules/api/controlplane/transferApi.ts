import { controlPlaneManagementUrl, defaultRequestHeaders } from "../apiVariables";

const transferUrl = controlPlaneManagementUrl + "/v3/transferprocesses";

export default class TransferApi { // Transfer process API
  public static async getById(transferProcessId: any) {
    const response = await fetch(transferUrl+`/${transferProcessId}`, {
      method: "GET",
      headers: defaultRequestHeaders
    });
    return response;
  }

  public static async initiateTransfer(newTransferProcess: any) {
    const response = await fetch(transferUrl, {
      method: "POST",
      headers: defaultRequestHeaders,
      body: JSON.stringify(newTransferProcess)
    });
    return response;
  }
}
