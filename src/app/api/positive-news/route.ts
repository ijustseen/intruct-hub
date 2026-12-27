import { NextResponse } from "next/server";
import { getDailyPositiveNews } from "@/lib/positive-news";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const requestedDate = searchParams.get("date");
  const payload = await getDailyPositiveNews(requestedDate);

  return NextResponse.json(payload, {
    headers: {
      "Cache-Control": "public, s-maxage=1800, stale-while-revalidate=3600",
    },
  });
}
