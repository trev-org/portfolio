import { getArtistDetailsByIds } from "@/lib/spotify.server";
import {
  SPOTIFY_DATA_CACHE_CONTROL,
  spotifyErrorResponse,
  spotifyJsonResponse,
} from "@/lib/spotify-route.server";
import type { SpotifyArtistDetails } from "@/types/types";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const idsParam = searchParams.get("ids") ?? "";
    const ids = idsParam
      .split(",")
      .map((id) => id.trim())
      .filter(Boolean);

    const details = await getArtistDetailsByIds(ids);
    const payload: Record<string, SpotifyArtistDetails> =
      Object.fromEntries(details);
    return spotifyJsonResponse(payload, SPOTIFY_DATA_CACHE_CONTROL);
  } catch (error) {
    return spotifyErrorResponse("artists", error);
  }
}
