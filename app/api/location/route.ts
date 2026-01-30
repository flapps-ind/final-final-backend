export const runtime = "nodejs";

import { NextResponse } from "next/server";

/* -------------------------------------------------------------------------- */
/*                                   CORS                                     */
/* -------------------------------------------------------------------------- */
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

/* -------------------------------------------------------------------------- */
/*                               DATA STORAGE                                 */
/* -------------------------------------------------------------------------- */
type LocationPayload = {
  userId: string;
  lat: number;
  lng: number;
  timestamp?: number;
};

// ⚠️ TEMP storage (resets on redeploy)
const locationStore = new Map<string, LocationPayload>();

/* -------------------------------------------------------------------------- */
/*                                  OPTIONS                                   */
/* -------------------------------------------------------------------------- */
export async function OPTIONS() {
  return NextResponse.json({}, { headers: corsHeaders });
}

/* -------------------------------------------------------------------------- */
/*                                    POST                                    */
/* -------------------------------------------------------------------------- */
export async function POST(req: Request) {
  try {
    const body = (await req.json()) as LocationPayload;

    if (!body.userId || body.lat === undefined || body.lng === undefined) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400, headers: corsHeaders }
      );
    }

    locationStore.set(body.userId, {
      ...body,
      timestamp: Date.now(),
    });

    return NextResponse.json(
      { success: true },
      { headers: corsHeaders }
    );
  } catch (error) {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400, headers: corsHeaders }
    );
  }
}

/* -------------------------------------------------------------------------- */
/*                                     GET                                    */
/* -------------------------------------------------------------------------- */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");

  if (!userId) {
    return NextResponse.json(
      { error: "userId query param required" },
      { status: 400, headers: corsHeaders }
    );
  }

  const location = locationStore.get(userId);

  if (!location) {
    return NextResponse.json(
      { error: "Location not found" },
      { status: 404, headers: corsHeaders }
    );
  }

  return NextResponse.json(location, { headers: corsHeaders });
}
