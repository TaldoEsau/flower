"use client";

import { useEffect, useRef, useState } from "react";
import { Music2, Pause, Play } from "lucide-react";
import { parseMusicLink, type MusicSource } from "@/lib/musicLink";
import {
  loadYouTubeApi,
  YT_PAUSED,
  YT_PLAYING,
  type YtPlayer,
} from "@/lib/youtubeApi";

const iconProps = { size: 14, strokeWidth: 1.5, absoluteStrokeWidth: true } as const;

const STORAGE_KEY = "gift-flor-music-url";

const shell =
  "rounded-2xl border border-transparent bg-background p-3 shadow-border [-webkit-tap-highlight-color:transparent]";

const labelClass = "mb-1 block font-mono text-[10px] uppercase tracking-wide text-zinc-500";

const fieldClass =
  "w-full rounded-xl border border-transparent bg-white/5 px-2.5 py-2 font-mono text-xs text-zinc-100 outline-none hover:bg-white/10";

const chip =
  "inline-flex h-8 items-center gap-1.5 rounded-full px-3 font-mono text-xs text-zinc-100 hover:bg-white/10 aria-pressed:bg-rose-400 aria-pressed:text-zinc-950 disabled:opacity-40 [-webkit-tap-highlight-color:transparent]";

function spotifyEmbed(kind: string, id: string): string {
  return `https://open.spotify.com/embed/${kind}/${id}?utm_source=generator&theme=0`;
}

export function MusicPlayer({
  initialUrl,
  persist = true,
}: {
  initialUrl?: string;
  persist?: boolean;
} = {}) {
  const [draft, setDraft] = useState(initialUrl ?? "");
  const [source, setSource] = useState<MusicSource | null>(() =>
    initialUrl ? parseMusicLink(initialUrl) : null,
  );
  const [playing, setPlaying] = useState(Boolean(initialUrl && parseMusicLink(initialUrl)));
  const [error, setError] = useState<string | null>(null);
  const [spotifyNonce, setSpotifyNonce] = useState(0);

  const ytHostRef = useRef<HTMLDivElement>(null);
  const ytPlayerRef = useRef<YtPlayer | null>(null);
  const playingRef = useRef(false);
  playingRef.current = playing;

  useEffect(() => {
    if (initialUrl) {
      const parsed = parseMusicLink(initialUrl);
      setDraft(initialUrl);
      setSource(parsed);
      setPlaying(Boolean(parsed));
      return;
    }
    if (!persist) return;
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) return;
      const parsed = parseMusicLink(saved);
      if (!parsed) return;
      setDraft(saved);
      setSource(parsed);
      setPlaying(true);
    } catch {
      // ignore
    }
  }, [initialUrl, persist]);

  useEffect(() => {
    if (!source || source.provider !== "youtube" || !ytHostRef.current) return;

    let cancelled = false;
    const host = ytHostRef.current;
    host.innerHTML = "";

    void loadYouTubeApi().then((YT) => {
      if (cancelled || !ytHostRef.current) return;
      ytPlayerRef.current?.destroy();
      ytPlayerRef.current = new YT.Player(host, {
        width: "100%",
        height: "180",
        videoId: source.id,
        playerVars: {
          autoplay: playingRef.current ? 1 : 0,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: (event) => {
            if (playingRef.current) event.target.playVideo();
          },
          onStateChange: (event) => {
            if (event.data === YT_PLAYING) setPlaying(true);
            if (event.data === YT_PAUSED) setPlaying(false);
          },
        },
      });
    });

    return () => {
      cancelled = true;
      try {
        ytPlayerRef.current?.destroy();
      } catch {
        // ignore
      }
      ytPlayerRef.current = null;
    };
  }, [source?.provider === "youtube" ? source.id : null]);

  const applyLink = (raw: string, startPlaying: boolean): void => {
    const trimmed = raw.trim();
    if (!trimmed) {
      setSource(null);
      setPlaying(false);
      setError(null);
      if (persist) {
        try {
          localStorage.removeItem(STORAGE_KEY);
        } catch {
          // ignore
        }
      }
      return;
    }

    const parsed = parseMusicLink(trimmed);
    if (!parsed) {
      setError("Cole um link do YouTube ou do Spotify.");
      return;
    }

    setError(null);
    setSource(parsed);
    setPlaying(startPlaying);
    if (parsed.provider === "spotify") setSpotifyNonce((value) => value + 1);
    if (persist) {
      try {
        localStorage.setItem(STORAGE_KEY, trimmed);
      } catch {
        // ignore
      }
    }
  };

  const play = (): void => {
    if (!source) {
      applyLink(draft, true);
      return;
    }
    setPlaying(true);
    if (source.provider === "youtube") ytPlayerRef.current?.playVideo();
    else setSpotifyNonce((value) => value + 1);
  };

  const pause = (): void => {
    if (!source) return;
    setPlaying(false);
    if (source.provider === "youtube") ytPlayerRef.current?.pauseVideo();
  };

  return (
    <div className={shell}>
      {persist ? (
        <>
          <label className={labelClass} htmlFor="music-url">
            Música (YouTube ou Spotify)
          </label>
          <div className="flex gap-1.5">
            <input
              id="music-url"
              className={fieldClass}
              value={draft}
              placeholder="https://youtu.be/... ou open.spotify.com/..."
              onChange={(event) => {
                setDraft(event.target.value);
                setError(null);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  applyLink(draft, true);
                }
              }}
            />
            <button type="button" className={`${chip} shrink-0 bg-white/5`} onClick={() => applyLink(draft, true)}>
              <Music2 {...iconProps} aria-hidden="true" />
              Usar
            </button>
          </div>
          {error ? <p className="mt-2 font-mono text-[10px] text-rose-300">{error}</p> : null}
        </>
      ) : (
        <p className={labelClass}>Música deste presente</p>
      )}

      <div className="mt-3 inline-flex flex-wrap gap-1 rounded-full border border-transparent bg-black/30 p-1">
        <button type="button" className={chip} onClick={play} disabled={!draft.trim() && !source} aria-pressed={playing}>
          <Play {...iconProps} className="translate-x-0.5" aria-hidden="true" />
          Tocar
        </button>
        <button type="button" className={chip} onClick={pause} disabled={!source || !playing} aria-pressed={!playing}>
          <Pause {...iconProps} aria-hidden="true" />
          Pausar
        </button>
      </div>

      {source?.provider === "youtube" ? (
        <div className={`mt-3 overflow-hidden rounded-xl bg-black/40 ${playing ? "" : "max-h-[1px] opacity-60"}`}>
          <div ref={ytHostRef} className="aspect-video w-full [&_iframe]:h-full [&_iframe]:w-full" />
        </div>
      ) : null}

      {source?.provider === "spotify" && playing ? (
        <div className="mt-3 overflow-hidden rounded-xl bg-black/40">
          <iframe
            key={`sp-${source.id}-${spotifyNonce}`}
            title="Player Spotify"
            src={spotifyEmbed(source.kind, source.id)}
            className="w-full border-0"
            style={{ height: 152 }}
            allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
            loading="eager"
            referrerPolicy="strict-origin-when-cross-origin"
          />
        </div>
      ) : null}
    </div>
  );
}
