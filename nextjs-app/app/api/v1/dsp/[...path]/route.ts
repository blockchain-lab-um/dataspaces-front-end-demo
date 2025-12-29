import { type NextRequest, NextResponse } from "next/server";

const controlPlaneBaseUrl = process.env.NEXT_PUBLIC_CONTROLPLANE_BASE_URL;
const catalogPath = process.env.NEXT_PUBLIC_CONTROLPLANE_CATALOG_PATH || "/api/v1/dsp";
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
  const cleanPath = path.startsWith("/") ? path.slice(1) : path;
  const url = `${controlPlaneBaseUrl}${catalogPath}/${cleanPath}`;

  try {
    const body = await request.text();
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        [apiAuthHeader]: apiAuthHeaderValue,
      },
      body: body || undefined,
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
  const url = `${controlPlaneBaseUrl}${catalogPath}/${cleanPath}`;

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

