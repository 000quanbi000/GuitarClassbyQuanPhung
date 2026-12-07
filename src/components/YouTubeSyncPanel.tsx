"use client";

import React, { useEffect, useImperativeHandle, useRef, useState } from "react";
import { Youtube, Link2, RefreshCw, VolumeX, Volume2 } from "lucide-react";

declare global {
  interface Window {
    YT?: {
      Player: new (
        element: HTMLElement | string,
        config: {
          videoId: string;
          width?: string | number;
          height?: string | number;
          playerVars?: Record<string, number | string>;
          events?: {
            onReady?: (event: { target: YTPlayerInstance }) => void;
            onStateChange?: (event: {
              data: number;
              target: YTPlayerInstance;
            }) => void;
          };
        }
      ) => YTPlayerInstance;
      PlayerState?: {
        PLAYING: number;
        PAUSED: number;
        ENDED: number;
      };
    };
    onYouTubeIframeAPIReady?: () => void;
  }
}

export interface YTPlayerInstance {
  playVideo: () => void;
  pauseVideo: () => void;
  seekTo: (seconds: number, allowSeekAhead?: boolean) => void;
  getCurrentTime: () => number;
  setPlaybackRate: (rate: number) => void;
  getPlayerState: () => number;
  destroy: () => void;
}

export interface YouTubeSyncHandle {
  play: () => void;
  pause: () => void;
  seekTo: (tabSeconds: number) => void;
  setRate: (rate: number) => void;
  getCurrentTabTime: () => number | null;
  isReady: () => boolean;
}

interface YouTubeSyncPanelProps {
  syncEnabled: boolean;
  onToggleSync: (enabled: boolean) => void;
  muteMidiForYoutube: boolean;
  onToggleMuteMidi: (muted: boolean) => void;
  offsetSeconds: number;
  onChangeOffset: (offset: number) => void;
  onYoutubeStateChange?: (isPlaying: boolean, tabTimeSec: number) => void;
}

export function extractYouTubeId(url: string): string | null {
  const trimmed = url.trim();
  if (!trimmed) return null;
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) return trimmed;
  const patterns = [
    /(?:youtube\.com\/watch\?v=)([a-zA-Z0-9_-]{11})/,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/,
  ];
  for (const p of patterns) {
    const m = trimmed.match(p);
    if (m?.[1]) return m[1];
  }
  return null;
}

export const YouTubeSyncPanel = React.forwardRef<
  YouTubeSyncHandle,
  YouTubeSyncPanelProps
>(function YouTubeSyncPanel(
  {
    syncEnabled,
    onToggleSync,
    muteMidiForYoutube,
    onToggleMuteMidi,
    offsetSeconds,
    onChangeOffset,
    onYoutubeStateChange,
  },
  ref
) {
  const [urlInput, setUrlInput] = useState("");
  const [videoId, setVideoId] = useState<string | null>(null);
  const [urlError, setUrlError] = useState<string | null>(null);
  const [playerReady, setPlayerReady] = useState(false);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const playerRef = useRef<YTPlayerInstance | null>(null);
  const offsetRef = useRef(offsetSeconds);
  const stateChangeCbRef = useRef(onYoutubeStateChange);

  useEffect(() => {
    offsetRef.current = offsetSeconds;
  }, [offsetSeconds]);

  useEffect(() => {
    stateChangeCbRef.current = onYoutubeStateChange;
  }, [onYoutubeStateChange]);

  useImperativeHandle(ref, () => ({
    play: () => {
      if (playerRef.current && playerReady) {
        playerRef.current.playVideo();
      }
    },
    pause: () => {
      if (playerRef.current && playerReady) {
        playerRef.current.pauseVideo();
      }
    },
    seekTo: (tabSeconds: number) => {
      if (playerRef.current && playerReady) {
        const target = Math.max(0, tabSeconds + offsetRef.current);
        playerRef.current.seekTo(target, true);
      }
    },
    setRate: (rate: number) => {
      if (playerRef.current && playerReady) {
        // YouTube supports standard rates like 0.5, 0.75, 1, 1.25
        playerRef.current.setPlaybackRate(rate);
      }
    },
    getCurrentTabTime: () => {
      if (!playerRef.current || !playerReady) return null;
      return Math.max(0, playerRef.current.getCurrentTime() - offsetRef.current);
    },
    isReady: () => Boolean(playerRef.current && playerReady && videoId),
  }));

  useEffect(() => {
    if (!videoId || !containerRef.current) return;

    let cancelled = false;
    setPlayerReady(false);

    const mountPlayer = () => {
      if (cancelled || !containerRef.current || !window.YT?.Player) return;
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
        playerRef.current = null;
      }

      const mountEl = document.createElement("div");
      containerRef.current.innerHTML = "";
      containerRef.current.appendChild(mountEl);

      playerRef.current = new window.YT.Player(mountEl, {
        videoId,
        width: "100%",
        height: "100%",
        playerVars: {
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
        },
        events: {
          onReady: () => {
            if (!cancelled) setPlayerReady(true);
          },
          onStateChange: (event) => {
            if (cancelled) return;
            const playing = event.data === 1;
            const pausedOrEnded = event.data === 2 || event.data === 0;
            if (playing || pausedOrEnded) {
              const ytTime = event.target.getCurrentTime();
              const tabTime = Math.max(0, ytTime - offsetRef.current);
              stateChangeCbRef.current?.(playing, tabTime);
            }
          },
        },
      });
    };

    if (window.YT?.Player) {
      mountPlayer();
    } else {
      const existingScript = document.querySelector(
        'script[src="https://www.youtube.com/iframe_api"]'
      );
      if (!existingScript) {
        const tag = document.createElement("script");
        tag.src = "https://www.youtube.com/iframe_api";
        document.body.appendChild(tag);
      }
      const prevReady = window.onYouTubeIframeAPIReady;
      window.onYouTubeIframeAPIReady = () => {
        prevReady?.();
        mountPlayer();
      };
    }

    return () => {
      cancelled = true;
      if (playerRef.current) {
        try {
          playerRef.current.destroy();
        } catch {
          // ignore
        }
        playerRef.current = null;
      }
    };
  }, [videoId]);

  const handleLoadUrl = (e: React.FormEvent) => {
    e.preventDefault();
    const id = extractYouTubeId(urlInput);
    if (!id) {
      setUrlError("Link YouTube chưa đúng định dạng (vd: https://youtu.be/... hoặc watch?v=...).");
      return;
    }
    setUrlError(null);
    setVideoId(id);
    onToggleSync(true);
  };

  return (
    <div className="rounded-2xl border border-[#E4D9C7] bg-[#FCF9F3] p-4 space-y-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Youtube className="h-4 w-4 text-[#B5653B]" />
          <span className="text-xs font-semibold text-[#2C251E]">
            Đồng bộ Video YouTube ↔ Tab (Soundslice / Songsterr)
          </span>
        </div>

        {videoId && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleSync(!syncEnabled)}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                syncEnabled
                  ? "bg-[#B5653B] text-[#FCF9F3]"
                  : "border border-[#D8CBB6] bg-[#F7F2E8] text-[#5D5146]"
              }`}
            >
              <RefreshCw className="h-3 w-3" />
              {syncEnabled ? "Đang đồng bộ" : "Tắt đồng bộ"}
            </button>
            <button
              type="button"
              onClick={() => onToggleMuteMidi(!muteMidiForYoutube)}
              className={`flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition ${
                muteMidiForYoutube
                  ? "bg-[#2C251E] text-[#FCF9F3]"
                  : "border border-[#D8CBB6] bg-[#F7F2E8] text-[#5D5146]"
              }`}
              title="Tắt tiếng MIDI của alphaTab để chỉ nghe âm thanh thật từ YouTube"
            >
              {muteMidiForYoutube ? (
                <>
                  <VolumeX className="h-3 w-3" />
                  Chỉ nghe YouTube
                </>
              ) : (
                <>
                  <Volume2 className="h-3 w-3" />
                  Nghe cả MIDI + YT
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* URL input */}
      <form onSubmit={handleLoadUrl} className="flex flex-wrap gap-2">
        <div className="relative flex-1 min-w-[220px]">
          <Link2 className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#8C7E70]" />
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Dán link YouTube bài giảng hoặc bản cover (https://youtube.com/watch?v=...)"
            className="w-full rounded-xl border border-[#DDD0BC] bg-[#F7F2E8] pl-8 pr-3 py-1.5 text-xs text-[#2C251E] placeholder:text-[#9A8C7D] focus:border-[#B5653B] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-[#2C251E] px-3.5 py-1.5 text-xs font-semibold text-[#FCF9F3] hover:bg-[#42382E] transition"
        >
          Tải Video
        </button>
      </form>

      {urlError && (
        <p className="text-[11px] text-[#9E3E24]">{urlError}</p>
      )}

      {videoId && (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12 items-center pt-1">
          <div className="md:col-span-7 aspect-video w-full overflow-hidden rounded-xl border border-[#DDD0BC] bg-[#2C251E]">
            <div ref={containerRef} className="h-full w-full" />
          </div>

          <div className="md:col-span-5 rounded-xl border border-[#E6DCCB] bg-[#F6EFE2] p-3.5 space-y-2.5 text-xs">
            <div className="font-semibold text-[#2C251E]">
              Căn chỉnh độ trễ (Offset):{" "}
              <span className="text-[#9C522B]">
                {offsetSeconds >= 0 ? `+${offsetSeconds.toFixed(1)}s` : `${offsetSeconds.toFixed(1)}s`}
              </span>
            </div>
            <p className="text-[11px] leading-relaxed text-[#6E6256]">
              Nếu video YouTube có đoạn intro nói chuyện trước khi vào nhịp 1 của Tab, hãy tăng Offset (giây) để con trỏ Tab chạy khớp đúng tiếng đàn.
            </p>
            <div className="flex flex-wrap gap-1.5">
              {[-1, -0.5, -0.1, 0.1, 0.5, 1].map((delta) => (
                <button
                  key={delta}
                  type="button"
                  onClick={() =>
                    onChangeOffset(Math.round((offsetSeconds + delta) * 10) / 10)
                  }
                  className="rounded-lg border border-[#D8CBB6] bg-[#FCF9F3] px-2 py-1 text-[11px] font-semibold text-[#2C251E] hover:border-[#B5653B]"
                >
                  {delta > 0 ? `+${delta}s` : `${delta}s`}
                </button>
              ))}
              <button
                type="button"
                onClick={() => onChangeOffset(0)}
                className="rounded-lg bg-[#EFE7D8] px-2 py-1 text-[11px] font-medium text-[#6E6256]"
              >
                Reset 0s
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});
