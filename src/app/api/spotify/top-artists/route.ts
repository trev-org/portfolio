import { getMyTopArtists } from "../../../../lib/spotify";
import {
  SPOTIFY_DATA_CACHE_CONTROL,
  spotifyErrorResponse,
  spotifyJsonResponse,
} from "../../../../lib/spotify-route";
import type { SpotifyTopTimeRange } from "../../../../types/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const TIME_RANGES = new Set<SpotifyTopTimeRange>([
  "short_term",
  "medium_term",
  "long_term",
]);

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const timeRangeParam = searchParams.get("time_range") ?? "short_term";
    const timeRange = TIME_RANGES.has(timeRangeParam as SpotifyTopTimeRange)
      ? (timeRangeParam as SpotifyTopTimeRange)
      : "short_term";
    const limitParam = Number(searchParams.get("limit") ?? "50");
    const limit = Number.isFinite(limitParam) ? limitParam : 50;
    const artists = await getMyTopArtists(timeRange, limit);
    return spotifyJsonResponse(artists, SPOTIFY_DATA_CACHE_CONTROL);
  } catch (error) {
    return spotifyErrorResponse("top-artists", error);
  }
}
