import { NextResponse } from "next/server";
import { SpotifyApiError } from "./spotify";

export const CURRENTLY_PLAYING_CACHE_CONTROL =
  "public, s-maxage=15, stale-while-revalidate=45";
export const SPOTIFY_DATA_CACHE_CONTROL =
  "public, s-maxage=60, stale-while-revalidate=120";

export function spotifyJsonResponse(
  data: unknown,
  cacheControl: string,
  init?: ResponseInit
) {
  return NextResponse.json(data, {
    ...init,
    headers: {
      "Cache-Control": cacheControl,
      ...(init?.headers ?? {}),
    },
  });
}

export function logSpotifyRouteError(route: string, error: unknown) {
  if (error instanceof SpotifyApiError) {
    console.error(
      `[spotify/${route}] ${error.message}`,
      `status=${error.status}`,
      error.body
    );
    return;
  }

  if (error instanceof Error) {
    console.error(`[spotify/${route}] ${error.message}`);
    return;
  }

  console.error(`[spotify/${route}]`, error);
}

export function spotifyErrorResponse(route: string, error: unknown) {
  logSpotifyRouteError(route, error);

  const status =
    error instanceof SpotifyApiError
      ? error.status >= 400 && error.status < 600
        ? error.status
        : 502
      : 502;

  return NextResponse.json(
    { error: "Spotify is temporarily unavailable." },
    {
      status,
      headers: {
        "Cache-Control": "no-store",
      },
    }
  );
}
