import { controlPlaneManagementUrl, defaultRequestHeaders } from "../apiVariables";

const edrsUrl = controlPlaneManagementUrl + "/v3/edrs";

export default class EdrsApi {
  public static async getEdrDataAddress(transferProcessId: string) {
    const response = await fetch(edrsUrl+`/${transferProcessId}/dataaddress`, {
      method: "GET",
      headers: defaultRequestHeaders
    });
    return response;
  }
}
