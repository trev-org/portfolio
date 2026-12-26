import { getMyCurrentlyPlaying } from "@/lib/spotify.server";
import {
  CURRENTLY_PLAYING_CACHE_CONTROL,
  spotifyErrorResponse,
  spotifyJsonResponse,
} from "@/lib/spotify-route.server";

export async function GET() {
  try {
    const currentlyPlaying = await getMyCurrentlyPlaying();
    return spotifyJsonResponse(
      currentlyPlaying,
      CURRENTLY_PLAYING_CACHE_CONTROL,
    );
  } catch (error) {
    return spotifyErrorResponse("currently-playing", error);
  }
}
