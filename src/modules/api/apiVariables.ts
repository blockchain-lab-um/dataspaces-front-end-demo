export const isProvider: boolean = (import.meta.env.VITE_IS_PROVIDER && String(import.meta.env.VITE_IS_PROVIDER).toLowerCase()=="true") ?? true;
export const controlPlaneBaseUrl: string = import.meta.env.VITE_CONTROLPLANE_BASE_URL;
const controlPlaneManagementPath: string = import.meta.env.VITE_CONTROLPLANE_MANAGEMENT_PATH;
const controlPlaneCatalogPath: string = import.meta.env.VITE_CONTROLPLANE_CATALOG_PATH;
const controlPlaneRegistrationApiPath: string = import.meta.env.VITE_CONTROLPLANE_REGISTRATION_API_PATH;
export const controlPlaneApiAuthHeader: string = import.meta.env.VITE_CONTROLPLANE_API_AUTH_HEADER || "x-api-key";
export const controlPlaneApiAuthKey: string = import.meta.env.VITE_CONTROLPLANE_API_AUTH_KEY;
const controlPlaneMonetizationManagementPath: string = import.meta.env.VITE_CONTROLPLANE_MONETIZATION_MANAGEMENT_PATH;
export const controlPlaneMonetizationManagementAuthKey: string = import.meta.env.VITE_CONTROLPLANE_MONETIZATION_MANAGEMENT_AUTH_KEY ?? controlPlaneApiAuthKey;

if (!controlPlaneBaseUrl || !controlPlaneManagementPath || !controlPlaneCatalogPath || !controlPlaneRegistrationApiPath || !controlPlaneApiAuthHeader || !controlPlaneApiAuthKey || !controlPlaneMonetizationManagementPath || !controlPlaneMonetizationManagementAuthKey)
  throw new Error("All required ENV variables have to be defined (check VITE_CONTROLPLANE_BASE_URL, VITE_CONTROLPLANE_MANAGEMENT_PATH, VITE_CONTROLPLANE_CATALOG_PATH, VITE_CONTROLPLANE_REGISTRATION_API_PATH, VITE_CONTROLPLANE_API_AUTH_KEY, VITE_CONTROLPLANE_MONETIZATION_MANAGEMENT_PATH)");

export const controlPlaneManagementUrl = controlPlaneBaseUrl + controlPlaneManagementPath; // Whole url
export const controlPlaneCatalogUrl = controlPlaneBaseUrl + controlPlaneCatalogPath;
export const controlPlaneRegistrationApiUrl = controlPlaneBaseUrl + controlPlaneRegistrationApiPath;
export const controlPlaneMonetizationManagementUrl = controlPlaneBaseUrl + controlPlaneMonetizationManagementPath;

export const defaultRequestHeaders = {
  "Content-Type": "application/json",
  [controlPlaneApiAuthHeader]: controlPlaneApiAuthKey
};
