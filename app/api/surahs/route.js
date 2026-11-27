import { NextResponse } from "next/server";

export const revalidate = 86400;

export async function GET() {
  try {
    const response = await fetch("https://api.alquran.cloud/v1/surah", {
      next: { revalidate: 86400 },
    });

    if (!response.ok) {
      return NextResponse.json({ error: "The surah list is temporarily unavailable." }, { status: 502 });
    }

    const result = await response.json();
    if (result.code !== 200 || !Array.isArray(result.data)) {
      return NextResponse.json({ error: "The Quran service returned an unexpected response." }, { status: 502 });
    }

    return NextResponse.json(result.data);
  } catch {
    return NextResponse.json({ error: "Could not reach the Quran text service." }, { status: 502 });
  }
}
