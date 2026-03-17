import { NextResponse } from "next/server";
import { getBetaSignupCount, shouldUseLocalFileStorage } from "@/lib/beta-signups";

export const revalidate = 60;

export async function GET() {
  if (!shouldUseLocalFileStorage()) {
    return NextResponse.json(
      { count: 0 },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
        },
      },
    );
  }

  try {
    const count = await getBetaSignupCount();

    return NextResponse.json(
      { count },
      {
        headers: {
          "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120",
        },
      },
    );
  } catch {
    return NextResponse.json({ count: 0 }, { status: 500 });
  }
}
