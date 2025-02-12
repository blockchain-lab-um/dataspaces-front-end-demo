export const controlPlaneBaseUrl = import.meta.env.VITE_CONTROLPLANE_BASE_URL;
const controlPlaneManagementPath = import.meta.env.VITE_CONTROLPLANE_MANAGEMENT_PATH;
const controlPlaneCatalogPath = import.meta.env.VITE_CONTROLPLANE_CATALOG_PATH;
export const apiAuthHeader = import.meta.env.VITE_API_AUTH_HEADER;
export const apiAuthHeaderValue = import.meta.env.VITE_API_AUTH_HEADER_VALUE;

if (!controlPlaneBaseUrl || !controlPlaneManagementPath || !controlPlaneCatalogPath || !apiAuthHeader || !apiAuthHeaderValue)
    throw new Error("All required ENV variables have to be defined (check VITE_CONTROLPLANE_BASE_URL, VITE_CONTROLPLANE_MANAGEMENT_PATH, VITE_CONTROLPLANE_CATALOG_PATH, VITE_API_AUTH_HEADER, VITE_API_AUTH_HEADER_VALUE)");

export const controlPlaneManagementUrl = controlPlaneBaseUrl + controlPlaneManagementPath; //Whole url
export const controlPlaneCatalogUrl = controlPlaneBaseUrl + controlPlaneCatalogPath;

export const requestHeaders = {
    "Content-Type": "application/json",
    [apiAuthHeader]: apiAuthHeaderValue
};
