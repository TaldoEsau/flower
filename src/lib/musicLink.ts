export type SpotifyKind = "track" | "album" | "playlist" | "episode" | "show";

export type MusicSource =
  | { provider: "youtube"; id: string; embedUrl: string }
  | { provider: "spotify"; id: string; kind: SpotifyKind; embedUrl: string };

function youtubeEmbed(id: string, autoplay: boolean): string {
  const params = new URLSearchParams({
    enablejsapi: "1",
    playsinline: "1",
    rel: "0",
    modestbranding: "1",
    autoplay: autoplay ? "1" : "0",
  });
  if (typeof window !== "undefined") {
    params.set("origin", window.location.origin);
  }
  return `https://www.youtube.com/embed/${id}?${params.toString()}`;
}

function spotifyEmbed(kind: SpotifyKind, id: string): string {
  return `https://open.spotify.com/embed/${kind}/${id}?utm_source=generator&theme=0`;
}

export function parseMusicLink(raw: string): MusicSource | null {
  const input = raw.trim();
  if (!input) return null;

  const uri = input.match(/^spotify:(track|album|playlist|episode|show):([A-Za-z0-9]+)$/i);
  if (uri) {
    const kind = uri[1]!.toLowerCase() as SpotifyKind;
    const id = uri[2]!;
    return { provider: "spotify", id, kind, embedUrl: spotifyEmbed(kind, id) };
  }

  let url: URL;
  try {
    url = new URL(input.startsWith("http") ? input : `https://${input}`);
  } catch {
    return null;
  }

  const host = url.hostname.replace(/^www\./, "").toLowerCase();

  if (host === "youtu.be") {
    const id = url.pathname.split("/").filter(Boolean)[0];
    if (!id) return null;
    return { provider: "youtube", id, embedUrl: youtubeEmbed(id, true) };
  }

  if (host === "youtube.com" || host === "m.youtube.com" || host === "music.youtube.com") {
    const short = url.pathname.match(/^\/(?:shorts|embed|live)\/([A-Za-z0-9_-]{6,})/);
    const id = url.searchParams.get("v") || short?.[1];
    if (!id) return null;
    return { provider: "youtube", id, embedUrl: youtubeEmbed(id, true) };
  }

  if (host === "open.spotify.com" || host === "spotify.link") {
    const parts = url.pathname.split("/").filter(Boolean);
    const kindIndex = parts.findIndex((part) =>
      ["track", "album", "playlist", "episode", "show"].includes(part),
    );
    if (kindIndex < 0) return null;
    const kind = parts[kindIndex] as SpotifyKind;
    const id = parts[kindIndex + 1]?.split("?")[0];
    if (!id) return null;
    return { provider: "spotify", id, kind, embedUrl: spotifyEmbed(kind, id) };
  }

  return null;
}

export function buildEmbedUrl(source: MusicSource, playing: boolean): string {
  if (source.provider === "youtube") {
    return youtubeEmbed(source.id, playing);
  }
  return spotifyEmbed(source.kind, source.id);
}
