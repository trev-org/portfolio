import { getMyRecentlyPlayed } from "../../../../lib/spotify";
import {
  SPOTIFY_DATA_CACHE_CONTROL,
  spotifyErrorResponse,
  spotifyJsonResponse,
} from "../../../../lib/spotify-route";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const limitParam = Number(searchParams.get("limit") ?? "20");
    const limit = Number.isFinite(limitParam) ? limitParam : 20;
    const recentlyPlayed = await getMyRecentlyPlayed(limit);
    return spotifyJsonResponse(recentlyPlayed, SPOTIFY_DATA_CACHE_CONTROL);
  } catch (error) {
    return spotifyErrorResponse("recently-played", error);
  }
}
