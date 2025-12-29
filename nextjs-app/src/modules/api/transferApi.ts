import { controlPlaneManagementUrl, requestHeaders } from "./apiVariables";

const transferUrl = controlPlaneManagementUrl + "/v3/transferprocesses";

export default class TransferApi { // Transfer process API
  public static async getById(transferProcessId: any) {
    const response = await fetch(transferUrl+`/${transferProcessId}`, {
      method: "GET",
      headers: requestHeaders
    });
    return response;
  }

  public static async initiateTransfer(newTransferProcess: any) {
    const response = await fetch(transferUrl, {
      method: "POST",
      headers: requestHeaders,
      body: JSON.stringify(newTransferProcess)
    });
    return response;
  }
}

