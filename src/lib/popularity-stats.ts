import type {
  History,
  ObscurePick,
  PopularityStats,
  SpotifyArtistDetails,
  SpotifyTopArtist,
  SpotifyTopTrack,
} from "../types/types";

type WeightedCandidate<T> = {
  item: T;
  popularity: number;
  weight: number;
};

/**
 * Spotify popularity cutoff (0–100): items at or above this score count as
 * mainstream; items below count as niche.
 */
export const MAINSTREAM_POPULARITY_THRESHOLD = 60;

/**
 * Spotify's popularity scores run 0–100, but 0 is also returned for missing
 * dev-mode fields and superseded/delisted track URIs. Treat only 1–100 as
 * usable so sparse responses hide or degrade cleanly.
 */
export function isUsablePopularity(value: unknown): value is number {
  return (
    typeof value === "number" &&
    Number.isFinite(value) &&
    value > 0 &&
    value <= 100
  );
}

export function formatFollowerCount(count: number): string {
  const compactCount = new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(count);

  return `${compactCount} followers`;
}

export function formatPopularitySample(
  source: PopularityStats["source"],
  sampleSize: number
): string {
  const singular = source === "artists" ? "artist" : "song";
  return sampleSize === 1
    ? `from 1 ${singular}`
    : `across ${sampleSize} ${source}`;
}

function summarizeCandidates<T>(
  candidates: Array<WeightedCandidate<T>>,
  source: PopularityStats["source"],
  toObscurePick: (candidate: WeightedCandidate<T>) => ObscurePick
): PopularityStats | null {
  if (candidates.length === 0) {
    return null;
  }

  let mainstreamWeight = 0;
  let totalWeight = 0;
  for (const candidate of candidates) {
    if (candidate.popularity >= MAINSTREAM_POPULARITY_THRESHOLD) {
      mainstreamWeight += candidate.weight;
    }
    totalWeight += candidate.weight;
  }

  if (totalWeight <= 0) {
    return null;
  }

  const score = Math.min(
    100,
    Math.max(0, Math.round((mainstreamWeight / totalWeight) * 100))
  );

  let obscurePick: ObscurePick | null = null;
  if (candidates.length >= 2) {
    let lowest = candidates[0];
    for (const candidate of candidates.slice(1)) {
      if (
        candidate.popularity < lowest.popularity ||
        (candidate.popularity === lowest.popularity &&
          candidate.weight > lowest.weight)
      ) {
        lowest = candidate;
      }
    }
    obscurePick = toObscurePick(lowest);
  }

  return {
    score,
    source,
    sampleSize: candidates.length,
    obscurePick,
  };
}

/**
 * Computes mainstream vs. niche stats for Spotify's ranked top-items windows
 * (Month / 6 Months / All Time), rank-weighted like the genre chart. Prefers
 * top artists and falls back to top tracks if artist popularity is unavailable.
 */
export function computeTopPopularityStats(
  artists: SpotifyTopArtist[],
  tracks: SpotifyTopTrack[]
): PopularityStats | null {
  const artistCandidates: Array<WeightedCandidate<SpotifyTopArtist>> = [];
  artists.forEach((artist, index) => {
    if (!isUsablePopularity(artist.popularity)) return;
    artistCandidates.push({
      item: artist,
      popularity: artist.popularity,
      weight: artists.length - index,
    });
  });

  if (artistCandidates.length > 0) {
    return summarizeCandidates(artistCandidates, "artists", ({ item, popularity }) => ({
      kind: "artist",
      name: item.name,
      detail: item.followers > 0 ? formatFollowerCount(item.followers) : undefined,
      image: item.image || undefined,
      url: item.url || undefined,
      popularity,
    }));
  }

  const trackCandidates: Array<WeightedCandidate<SpotifyTopTrack>> = [];
  tracks.forEach((track, index) => {
    if (!isUsablePopularity(track.popularity)) return;
    trackCandidates.push({
      item: track,
      popularity: track.popularity,
      weight: tracks.length - index,
    });
  });

  return summarizeCandidates(trackCandidates, "songs", ({ item, popularity }) => ({
    kind: "song",
    name: item.name,
    artist: item.artist,
    image: item.image || undefined,
    url: item.url || undefined,
    popularity,
  }));
}

/**
 * Computes mainstream vs. niche stats for the play-based window (Recent),
 * weighted by play count. Prefers artist popularity from artist details and
 * falls back to track popularity from recently-played items.
 */
export function computePlayPopularityStats(
  plays: History[],
  artistDetails: Map<string, SpotifyArtistDetails>
): PopularityStats | null {
  const artistCounts = new Map<string, { play: History; plays: number }>();
  for (const play of plays) {
    const artistKey = play.artistId ?? play.artist;
    const existing = artistCounts.get(artistKey);
    if (existing) existing.plays += 1;
    else artistCounts.set(artistKey, { play, plays: 1 });
  }

  const artistCandidates: Array<
    WeightedCandidate<{
      play: History;
      plays: number;
      details: SpotifyArtistDetails;
    }>
  > = [];

  for (const { play, plays: playCount } of artistCounts.values()) {
    const details = play.artistId ? artistDetails.get(play.artistId) : undefined;
    if (!details || !isUsablePopularity(details.popularity)) continue;
    artistCandidates.push({
      item: { play, plays: playCount, details },
      popularity: details.popularity,
      weight: playCount,
    });
  }

  if (artistCandidates.length > 0) {
    return summarizeCandidates(artistCandidates, "artists", ({ item, popularity }) => ({
      kind: "artist",
      name: item.play.artist,
      detail:
        item.details.followers > 0
          ? formatFollowerCount(item.details.followers)
          : undefined,
      image: item.details.image || undefined,
      plays: item.plays,
      url: item.play.artistId
        ? `https://open.spotify.com/artist/${item.play.artistId}`
        : undefined,
      popularity,
    }));
  }

  const songCounts = new Map<
    string,
    { play: History; plays: number; popularity: number }
  >();
  for (const play of plays) {
    if (!isUsablePopularity(play.popularity)) continue;
    const songKey = play.trackId ?? `${play.name} — ${play.artist}`;
    const existing = songCounts.get(songKey);
    if (existing) existing.plays += 1;
    else songCounts.set(songKey, { play, plays: 1, popularity: play.popularity });
  }

  const songCandidates: Array<WeightedCandidate<{ play: History; plays: number }>> =
    [...songCounts.values()].map(({ play, plays: playCount, popularity }) => ({
      item: { play, plays: playCount },
      popularity,
      weight: playCount,
    }));

  return summarizeCandidates(songCandidates, "songs", ({ item, popularity }) => ({
    kind: "song",
    name: item.play.name,
    artist: item.play.artist,
    image: item.play.image || undefined,
    plays: item.plays,
    url: item.play.url || undefined,
    popularity,
  }));
}
