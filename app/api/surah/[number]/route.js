import { NextResponse } from "next/server";

export const revalidate = 86400;

export async function GET(_request, { params }) {
  const { number } = await params;
  const surahNumber = Number(number);

  if (!Number.isInteger(surahNumber) || surahNumber < 1 || surahNumber > 114) {
    return NextResponse.json({ error: "Choose a surah number from 1 to 114." }, { status: 400 });
  }

  try {
    const response = await fetch(
      `https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,en.sahih`,
      { next: { revalidate: 86400 } },
    );

    if (!response.ok) {
      return NextResponse.json({ error: "This surah is temporarily unavailable." }, { status: 502 });
    }

    const result = await response.json();
    if (result.code !== 200 || !Array.isArray(result.data) || result.data.length < 2) {
      return NextResponse.json({ error: "The Quran service returned an unexpected response." }, { status: 502 });
    }

    return NextResponse.json({ arabic: result.data[0], translation: result.data[1] });
  } catch {
    return NextResponse.json({ error: "Could not reach the Quran text service." }, { status: 502 });
  }
}
