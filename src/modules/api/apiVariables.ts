export const isProvider = import.meta.env.VITE_IS_PROVIDER || false;
export const controlPlaneBaseUrl = import.meta.env.VITE_CONTROLPLANE_BASE_URL;
const controlPlaneManagementPath = import.meta.env.VITE_CONTROLPLANE_MANAGEMENT_PATH;
const controlPlaneCatalogPath = import.meta.env.VITE_CONTROLPLANE_CATALOG_PATH;
export const controlPlaneApiAuthHeader = import.meta.env.VITE_CONTROLPLANE_API_AUTH_HEADER || "x-api-key";
export const controlPlaneApiAuthKey = import.meta.env.VITE_CONTROLPLANE_API_AUTH_KEY;
const controlPlaneMonetizationManagementPath = import.meta.env.VITE_CONTROLPLANE_MONETIZATION_MANAGEMENT_PATH;
export const controlPlaneMonetizationManagementAuthKey = import.meta.env.VITE_CONTROLPLANE_MONETIZATION_MANAGEMENT_AUTH_KEY || controlPlaneApiAuthKey;

if (!isProvider || !controlPlaneBaseUrl || !controlPlaneManagementPath || !controlPlaneCatalogPath || !controlPlaneApiAuthHeader || !controlPlaneApiAuthKey || !controlPlaneMonetizationManagementPath || !controlPlaneMonetizationManagementAuthKey)
  throw new Error("All required ENV variables have to be defined (check VITE_CONTROLPLANE_BASE_URL, VITE_CONTROLPLANE_MANAGEMENT_PATH, VITE_CONTROLPLANE_CATALOG_PATH, VITE_CONTROLPLANE_API_AUTH_KEY, VITE_CONTROLPLANE_MONETIZATION_MANAGEMENT_PATH)");

export const controlPlaneManagementUrl = controlPlaneBaseUrl + controlPlaneManagementPath; // Whole url
export const controlPlaneCatalogUrl = controlPlaneBaseUrl + controlPlaneCatalogPath;
export const controlPlaneMonetizationManagementUrl = controlPlaneBaseUrl + controlPlaneMonetizationManagementPath;

export const requestHeaders = {
  "Content-Type": "application/json",
  [controlPlaneApiAuthHeader]: controlPlaneApiAuthKey
};
