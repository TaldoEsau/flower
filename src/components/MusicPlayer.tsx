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
const fabIconProps = { size: 22, strokeWidth: 1.75, absoluteStrokeWidth: true } as const;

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
  autoPlay = false,
}: {
  initialUrl?: string;
  persist?: boolean;
  autoPlay?: boolean;
} = {}) {
  const [draft, setDraft] = useState(initialUrl ?? "");
  const [source, setSource] = useState<MusicSource | null>(() =>
    initialUrl ? parseMusicLink(initialUrl) : null,
  );
  const [playing, setPlaying] = useState(() =>
    Boolean(autoPlay && initialUrl && parseMusicLink(initialUrl)),
  );
  const [error, setError] = useState<string | null>(null);
  const [spotifyNonce, setSpotifyNonce] = useState(0);

  const ytHostRef = useRef<HTMLDivElement>(null);
  const ytPlayerRef = useRef<YtPlayer | null>(null);
  const playingRef = useRef(false);
  const autoPlayRef = useRef(autoPlay);
  playingRef.current = playing;
  autoPlayRef.current = autoPlay;

  useEffect(() => {
    if (initialUrl) {
      const parsed = parseMusicLink(initialUrl);
      setDraft(initialUrl);
      setSource(parsed);
      if (autoPlay && parsed) {
        setPlaying(true);
        if (parsed.provider === "spotify") setSpotifyNonce((value) => value + 1);
      }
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
    } catch {
      // ignore
    }
  }, [initialUrl, persist, autoPlay]);

  useEffect(() => {
    if (!source || source.provider !== "youtube" || !ytHostRef.current) return;

    let cancelled = false;
    const host = ytHostRef.current;
    host.innerHTML = "";
    const shouldAutoplay = playingRef.current || autoPlayRef.current;

    void loadYouTubeApi().then((YT) => {
      if (cancelled || !ytHostRef.current) return;
      ytPlayerRef.current?.destroy();
      ytPlayerRef.current = new YT.Player(host, {
        width: "1",
        height: "1",
        videoId: source.id,
        playerVars: {
          autoplay: shouldAutoplay ? 1 : 0,
          playsinline: 1,
          rel: 0,
          modestbranding: 1,
          controls: 0,
          origin: window.location.origin,
        },
        events: {
          onReady: (event) => {
            if (playingRef.current || autoPlayRef.current) {
              event.target.playVideo();
              setPlaying(true);
            }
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

  const toggle = (): void => {
    if (playing) pause();
    else play();
  };

  return (
    <>
      {persist ? (
        <div className={shell}>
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
                  applyLink(draft, false);
                }
              }}
            />
            <button
              type="button"
              className={`${chip} shrink-0 bg-white/5`}
              onClick={() => applyLink(draft, false)}
            >
              <Music2 {...iconProps} aria-hidden="true" />
              Usar
            </button>
          </div>
          {error ? <p className="mt-2 font-mono text-[10px] text-rose-300">{error}</p> : null}
          {source ? (
            <p className="mt-2 font-mono text-[10px] text-zinc-500">
              Pronta — use o play no canto inferior direito.
            </p>
          ) : null}
        </div>
      ) : null}

      {/* Players só de áudio — fora da tela */}
      <div
        className="pointer-events-none fixed left-0 top-0 h-px w-px overflow-hidden opacity-0"
        aria-hidden="true"
      >
        {source?.provider === "youtube" ? <div ref={ytHostRef} /> : null}
        {source?.provider === "spotify" && playing ? (
          <iframe
            key={`sp-${source.id}-${spotifyNonce}`}
            title="Player Spotify"
            src={spotifyEmbed(source.kind, source.id)}
            allow="autoplay; clipboard-write; encrypted-media"
          />
        ) : null}
      </div>

      {source ? (
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? "Pausar música" : "Tocar música"}
          aria-pressed={playing}
          className="fixed bottom-5 right-5 z-50 inline-flex size-14 items-center justify-center rounded-full bg-rose-400 text-zinc-950 shadow-[0_10px_30px_rgba(0,0,0,0.45)] transition hover:bg-rose-300 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-200"
        >
          {playing ? (
            <Pause {...fabIconProps} aria-hidden="true" />
          ) : (
            <Play {...fabIconProps} className="translate-x-0.5" aria-hidden="true" />
          )}
        </button>
      ) : null}
    </>
  );
}
