import type {
  CurrentlyPlaying,
  History,
  SpotifyArtistDetails,
  SpotifyTopArtist,
  SpotifyTopTimeRange,
  SpotifyTopTrack,
} from "../types/types";

export class SpotifyClientError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "SpotifyClientError";
    this.status = status;
  }
}

async function fetchSpotifyApi<T>(path: string): Promise<T> {
  const response = await fetch(path);

  if (!response.ok) {
    let message = "Spotify is temporarily unavailable.";
    try {
      const body = (await response.json()) as { error?: string };
      if (body.error) {
        message = body.error;
      }
    } catch {
      // Keep the friendly fallback when the body isn't JSON.
    }

    throw new SpotifyClientError(message, response.status);
  }

  return (await response.json()) as T;
}

export async function getMyCurrentlyPlaying(): Promise<CurrentlyPlaying | null> {
  return fetchSpotifyApi<CurrentlyPlaying | null>(
    "/api/spotify/currently-playing/"
  );
}

export async function getMyRecentlyPlayed(limit = 20): Promise<History[]> {
  return fetchSpotifyApi<History[]>(
    `/api/spotify/recently-played/?limit=${encodeURIComponent(String(limit))}`
  );
}

export async function getMyTopArtists(
  timeRange: SpotifyTopTimeRange = "short_term",
  limit = 50
): Promise<SpotifyTopArtist[]> {
  const params = new URLSearchParams({
    time_range: timeRange,
    limit: String(limit),
  });
  return fetchSpotifyApi<SpotifyTopArtist[]>(
    `/api/spotify/top-artists/?${params.toString()}`
  );
}

export async function getMyTopTracks(
  timeRange: SpotifyTopTimeRange = "short_term",
  limit = 50
): Promise<SpotifyTopTrack[]> {
  const params = new URLSearchParams({
    time_range: timeRange,
    limit: String(limit),
  });
  return fetchSpotifyApi<SpotifyTopTrack[]>(
    `/api/spotify/top-tracks/?${params.toString()}`
  );
}

export async function getArtistDetailsByIds(
  ids: string[]
): Promise<Map<string, SpotifyArtistDetails>> {
  const uniqueIds = [...new Set(ids)].filter(Boolean);
  if (uniqueIds.length === 0) {
    return new Map();
  }

  const params = new URLSearchParams({
    ids: uniqueIds.join(","),
  });
  const details = await fetchSpotifyApi<Record<string, SpotifyArtistDetails>>(
    `/api/spotify/artists/?${params.toString()}`
  );

  return new Map(Object.entries(details));
}
