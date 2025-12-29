const controlPlaneBaseUrl = process.env.NEXT_PUBLIC_CONTROLPLANE_BASE_URL;
const controlPlaneManagementPath = process.env.NEXT_PUBLIC_CONTROLPLANE_MANAGEMENT_PATH;
const controlPlaneCatalogPath = process.env.NEXT_PUBLIC_CONTROLPLANE_CATALOG_PATH;
export const apiAuthHeader = process.env.NEXT_PUBLIC_API_AUTH_HEADER;
export const apiAuthHeaderValue = process.env.NEXT_PUBLIC_API_AUTH_HEADER_VALUE;

if (!controlPlaneBaseUrl || !controlPlaneManagementPath || !controlPlaneCatalogPath || !apiAuthHeader || !apiAuthHeaderValue)
    throw new Error("All required ENV variables have to be defined (check NEXT_PUBLIC_CONTROLPLANE_BASE_URL, NEXT_PUBLIC_CONTROLPLANE_MANAGEMENT_PATH, NEXT_PUBLIC_CONTROLPLANE_CATALOG_PATH, NEXT_PUBLIC_API_AUTH_HEADER, NEXT_PUBLIC_API_AUTH_HEADER_VALUE)");

// Use relative paths that match the Next.js API route proxy structure
// The API routes at /app/api/management/[...path] and /app/api/catalog/[...path] will proxy these requests
// Normalize the management path to remove /v1 if present (backend expects /api/management, not /api/v1/management)
const normalizedManagementPath = controlPlaneManagementPath.replace(/\/v1\/management/, "/management");
export const controlPlaneManagementUrl = normalizedManagementPath; // e.g., "/api/management"
// Catalog path should be /api/catalog (without version - version is handled in the route handler)
export const controlPlaneCatalogUrl = "/api/catalog";

export const requestHeaders = {
    "Content-Type": "application/json",
    [apiAuthHeader]: apiAuthHeaderValue
};

