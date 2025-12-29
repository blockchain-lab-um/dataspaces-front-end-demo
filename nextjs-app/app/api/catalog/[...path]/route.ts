import { type NextRequest, NextResponse } from "next/server";

// Support separate base URL for catalog if needed (e.g., different port)
// Falls back to main control plane base URL if not specified
const controlPlaneBaseUrl = process.env.NEXT_PUBLIC_CONTROLPLANE_CATALOG_BASE_URL || process.env.NEXT_PUBLIC_CONTROLPLANE_BASE_URL;
// The backend expects /api/catalog/v1alpha/catalog (with version in the path)
const catalogBasePath = "/api/catalog";
const apiAuthHeader = process.env.NEXT_PUBLIC_API_AUTH_HEADER;
const apiAuthHeaderValue = process.env.NEXT_PUBLIC_API_AUTH_HEADER_VALUE;

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  if (!controlPlaneBaseUrl || !apiAuthHeader || !apiAuthHeaderValue) {
    return NextResponse.json(
      { error: "Server configuration error" },
      { status: 500 }
    );
  }

  const resolvedParams = await params;
  const path = resolvedParams.path.join("/");
  // Remove leading slash from path if present to avoid double slashes
  const cleanPath = path.startsWith("/") ? path.slice(1) : path;
  
  // Include query parameters if present
  const searchParams = request.nextUrl.searchParams.toString();
  
  // Construct URL: map /api/catalog/query to /api/catalog/v1alpha/catalog/query on backend
  // The backend expects the full path: /api/catalog/v1alpha/catalog/{endpoint}
  const baseUrl = controlPlaneBaseUrl.endsWith("/") ? controlPlaneBaseUrl.slice(0, -1) : controlPlaneBaseUrl;
  const backendPath = cleanPath ? `${catalogBasePath}/v1alpha/catalog/${cleanPath}` : `${catalogBasePath}/v1alpha/catalog`;
  const url = `${baseUrl}${backendPath}${searchParams ? `?${searchParams}` : ""}`;

  console.log("=========================================");
  console.log("[API Proxy] POST Request - Catalog API");
  console.log("=========================================");
  console.log("Full URL:", url);
  console.log("Method: POST");
  console.log("Path segments:", resolvedParams.path);
  console.log("Clean path:", cleanPath);
  console.log("Query params:", searchParams || "(none)");
  console.log("Base URL:", controlPlaneBaseUrl);
  console.log("Backend Path:", backendPath);
  console.log("=========================================");

  try {
    const body = await request.text();
    
    // Forward all headers from the original request
    const headers: Record<string, string> = {
      [apiAuthHeader]: apiAuthHeaderValue,
    };
    
    // Copy relevant headers from the original request
    request.headers.forEach((value, key) => {
      const lowerKey = key.toLowerCase();
      // Forward content-type and other relevant headers, but skip host and connection
      if (lowerKey !== "host" && lowerKey !== "connection" && lowerKey !== "content-length") {
        headers[key] = value;
      }
    });
    
    // Ensure Content-Type is set if body exists
    if (body && !headers["Content-Type"] && !headers["content-type"]) {
      headers["Content-Type"] = "application/json";
    }
    
    console.log("Headers:", JSON.stringify(headers, null, 2));
    if (body) {
      try {
        const bodyJson = JSON.parse(body);
        console.log("Request Body:", JSON.stringify(bodyJson, null, 2));
      } catch {
        console.log("Request Body (raw):", body.substring(0, 500));
      }
    }
    console.log("=========================================");
    
    const response = await fetch(url, {
      method: "POST",
      headers,
      body: body || undefined,
    });

    console.log("Response Status:", response.status);
    console.log("Response Status Text:", response.statusText);
    console.log("Response Headers:", Object.fromEntries(response.headers.entries()));

    const responseData = await response.text();
    const contentType = response.headers.get("content-type") || "application/json";
    
    // Log first 500 chars of response for debugging errors
    if (!response.ok) {
      console.log("[API Proxy] Error Response (first 500 chars):", responseData.substring(0, 500));
    }

    return new NextResponse(responseData, {
      status: response.status,
      headers: {
        "Content-Type": contentType,
      },
    });
  } catch (error) {
    console.error("Proxy error:", error);
    return NextResponse.json(
      { error: "Failed to proxy request", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  if (!controlPlaneBaseUrl || !apiAuthHeader || !apiAuthHeaderValue) {
    return NextResponse.json(
      { error: "Server configuration error" },
      { status: 500 }
    );
  }

  const resolvedParams = await params;
  const path = resolvedParams.path.join("/");
  const cleanPath = path.startsWith("/") ? path.slice(1) : path;
  
  // Construct URL: map /api/catalog/query to /api/catalog/v1alpha/catalog/query on backend
  const baseUrl = controlPlaneBaseUrl.endsWith("/") ? controlPlaneBaseUrl.slice(0, -1) : controlPlaneBaseUrl;
  const backendPath = cleanPath ? `${catalogBasePath}/v1alpha/catalog/${cleanPath}` : `${catalogBasePath}/v1alpha/catalog`;
  const url = `${baseUrl}${backendPath}`;

  try {
    const response = await fetch(url, {
      method: "GET",
      headers: {
        [apiAuthHeader]: apiAuthHeaderValue,
      },
    });

    const responseData = await response.text();
    const contentType = response.headers.get("content-type") || "application/json";

    return new NextResponse(responseData, {
      status: response.status,
      headers: {
        "Content-Type": contentType,
      },
    });
  } catch (error) {
    console.error("Proxy error:", error);
    return NextResponse.json(
      { error: "Failed to proxy request", details: error instanceof Error ? error.message : String(error) },
      { status: 500 }
    );
  }
}

