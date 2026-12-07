"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  Square,
  Repeat,
  Upload,
  Sliders,
  Volume2,
  VolumeX,
  Timer,
  FileMusic,
  Loader2,
} from "lucide-react";
import type { AlphaTabApi, model } from "@coderline/alphatab";
import { ALPHATAB_SAMPLES } from "@/data/alphatab-samples";
import {
  YouTubeSyncPanel,
  type YouTubeSyncHandle,
} from "@/components/YouTubeSyncPanel";

interface TrackMixerState {
  index: number;
  name: string;
  isMute: boolean;
  isSolo: boolean;
  volume: number; // 0..1
  track: model.Track;
}

const SPEED_OPTIONS = [0.5, 0.75, 0.9, 1, 1.15];

function formatMs(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${min}:${sec.toString().padStart(2, "0")}`;
}

export function AlphaTabStudio() {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const apiRef = useRef<AlphaTabApi | null>(null);
  const ytRef = useRef<YouTubeSyncHandle | null>(null);
  const isSyncingRef = useRef(false);

  const [activeSampleId, setActiveSampleId] = useState<string>(
    ALPHATAB_SAMPLES[0].id
  );
  const [loadedFileName, setLoadedFileName] = useState<string | null>(null);
  const [scoreTitle, setScoreTitle] = useState<string>(
    ALPHATAB_SAMPLES[0].title
  );

  const [isReady, setIsReady] = useState(false);
  const [soundFontProgress, setSoundFontProgress] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [isLooping, setIsLooping] = useState<boolean>(false);
  const [metronomeOn, setMetronomeOn] = useState<boolean>(false);
  const [countInOn, setCountInOn] = useState<boolean>(false);
  const [currentMs, setCurrentMs] = useState<number>(0);
  const [totalMs, setTotalMs] = useState<number>(0);

  const [tracks, setTracks] = useState<TrackMixerState[]>([]);
  const [visibleTrackIndex, setVisibleTrackIndex] = useState<number>(0);

  // YouTube Sync states
  const [ytSyncEnabled, setYtSyncEnabled] = useState<boolean>(true);
  const [muteMidiForYt, setMuteMidiForYt] = useState<boolean>(false);
  const [ytOffsetSec, setYtOffsetSec] = useState<number>(0);

  const ytSyncEnabledRef = useRef(ytSyncEnabled);
  useEffect(() => {
    ytSyncEnabledRef.current = ytSyncEnabled;
  }, [ytSyncEnabled]);

  // Apply Master Volume when "Chỉ nghe YouTube" is toggled
  useEffect(() => {
    const api = apiRef.current;
    if (!api) return;
    api.masterVolume = muteMidiForYt ? 0 : 1;
  }, [muteMidiForYt]);

  // Initialize alphaTab once on client
  useEffect(() => {
    let destroyed = false;

    const init = async () => {
      if (!mountRef.current) return;
      const alphaTab = await import("@coderline/alphatab");
      if (destroyed || !mountRef.current) return;

      const settings = new alphaTab.Settings();
      settings.core.fontDirectory = "/alphatab/font/";
      settings.core.useWorkers = false;
      settings.display.layoutMode = alphaTab.LayoutMode.Page;
      settings.display.staveProfile = alphaTab.StaveProfile.Default;
      settings.player.enablePlayer = true;
      settings.player.enableCursor = true;
      settings.player.enableUserInteraction = true;
      settings.player.soundFont = "/alphatab/soundfont/sonivox.sf2";
      if (viewportRef.current) {
        settings.player.scrollElement = viewportRef.current;
      }

      const api = new alphaTab.AlphaTabApi(mountRef.current, settings);
      apiRef.current = api;

      api.scoreLoaded.on((score) => {
        if (destroyed) return;
        setScoreTitle(score.title || "Bản nhạc Guitar Pro");
        const trackStates: TrackMixerState[] = score.tracks.map((tr, idx) => ({
          index: idx,
          name: tr.name || `Track ${idx + 1}`,
          isMute: false,
          isSolo: false,
          volume: 1,
          track: tr,
        }));
        setTracks(trackStates);
        setVisibleTrackIndex(0);
      });

      api.soundFontLoad.on((e) => {
        if (destroyed) return;
        if (e.total > 0) {
          setSoundFontProgress(Math.round((e.loaded / e.total) * 100));
        }
      });

      api.playerReady.on(() => {
        if (destroyed) return;
        setIsReady(true);
        setSoundFontProgress(100);
      });

      api.playerStateChanged.on((e) => {
        if (destroyed) return;
        const playingNow = e.state === alphaTab.synth.PlayerState.Playing;
        setIsPlaying(playingNow);

        if (
          !isSyncingRef.current &&
          ytSyncEnabledRef.current &&
          ytRef.current?.isReady()
        ) {
          isSyncingRef.current = true;
          if (playingNow) {
            ytRef.current.seekTo(api.timePosition / 1000);
            ytRef.current.play();
          } else {
            ytRef.current.pause();
          }
          window.setTimeout(() => {
            isSyncingRef.current = false;
          }, 250);
        }
      });

      api.playerPositionChanged.on((e) => {
        if (destroyed) return;
        setCurrentMs(e.currentTime);
        setTotalMs(e.endTime);
      });

      // Load default multi-track alphaTex sample immediately
      api.tex(ALPHATAB_SAMPLES[0].alphaTex);
    };

    init();

    return () => {
      destroyed = true;
      if (apiRef.current) {
        apiRef.current.destroy();
        apiRef.current = null;
      }
    };
  }, []);

  const handleLoadSample = (sampleId: string) => {
    const sample = ALPHATAB_SAMPLES.find((s) => s.id === sampleId);
    if (!sample || !apiRef.current) return;
    apiRef.current.stop();
    setActiveSampleId(sampleId);
    setLoadedFileName(null);
    apiRef.current.tex(sample.alphaTex);
  };

  const handleFileUpload = async (file: File) => {
    if (!apiRef.current) return;
    apiRef.current.stop();
    setLoadedFileName(file.name);
    setActiveSampleId("");

    if (file.name.toLowerCase().endsWith(".tex")) {
      const text = await file.text();
      apiRef.current.tex(text);
    } else {
      const buffer = await file.arrayBuffer();
      apiRef.current.load(new Uint8Array(buffer));
    }
  };

  const handlePlayPause = () => {
    apiRef.current?.playPause();
  };

  const handleStop = () => {
    apiRef.current?.stop();
    if (ytSyncEnabled && ytRef.current?.isReady()) {
      ytRef.current.pause();
      ytRef.current.seekTo(0);
    }
  };

  const handleSpeedChange = (newSpeed: number) => {
    setSpeed(newSpeed);
    if (apiRef.current) {
      apiRef.current.playbackSpeed = newSpeed;
    }
    if (ytSyncEnabled && ytRef.current?.isReady()) {
      ytRef.current.setRate(newSpeed);
    }
  };

  const handleToggleLoop = () => {
    const next = !isLooping;
    setIsLooping(next);
    if (apiRef.current) {
      apiRef.current.isLooping = next;
    }
  };

  const handleToggleMetronome = () => {
    const next = !metronomeOn;
    setMetronomeOn(next);
    if (apiRef.current) {
      apiRef.current.metronomeVolume = next ? 1 : 0;
    }
  };

  const handleToggleCountIn = () => {
    const next = !countInOn;
    setCountInOn(next);
    if (apiRef.current) {
      apiRef.current.countInVolume = next ? 1 : 0;
    }
  };

  const handleSelectVisibleTrack = (idx: number) => {
    const t = tracks[idx];
    if (!t || !apiRef.current) return;
    setVisibleTrackIndex(idx);
    apiRef.current.renderTracks([t.track]);
  };

  const handleToggleMute = (idx: number) => {
    const api = apiRef.current;
    if (!api) return;
    setTracks((prev) =>
      prev.map((t) => {
        if (t.index !== idx) return t;
        const nextMute = !t.isMute;
        api.changeTrackMute([t.track], nextMute);
        return { ...t, isMute: nextMute };
      })
    );
  };

  const handleToggleSolo = (idx: number) => {
    const api = apiRef.current;
    if (!api) return;
    setTracks((prev) =>
      prev.map((t) => {
        if (t.index !== idx) return t;
        const nextSolo = !t.isSolo;
        api.changeTrackSolo([t.track], nextSolo);
        return { ...t, isSolo: nextSolo };
      })
    );
  };

  const handleVolumeChange = (idx: number, volume: number) => {
    const api = apiRef.current;
    if (!api) return;
    setTracks((prev) =>
      prev.map((t) => {
        if (t.index !== idx) return t;
        api.changeTrackVolume([t.track], volume);
        return { ...t, volume };
      })
    );
  };

  const handleYoutubeStateChange = (ytPlaying: boolean, tabTimeSec: number) => {
    const api = apiRef.current;
    if (!api || !ytSyncEnabledRef.current || isSyncingRef.current) return;

    isSyncingRef.current = true;
    api.timePosition = Math.max(0, Math.round(tabTimeSec * 1000));
    if (ytPlaying) {
      api.play();
    } else {
      api.pause();
    }
    window.setTimeout(() => {
      isSyncingRef.current = false;
    }, 300);
  };

  return (
    <section className="space-y-5">
      {/* Header & File Upload / Built-in Samples */}
      <div className="rounded-2xl border border-[#E4D9C7] bg-[#FCF9F3] p-5 space-y-4">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <FileMusic className="h-5 w-5 text-[#B5653B]" />
              <h2 className="text-lg font-semibold tracking-tight text-[#2C251E]">
                Trình phát Tab Guitar Pro (alphaTab)
              </h2>
            </div>
            <p className="text-sm text-[#74675A] mt-0.5">
              Mở file <code>.gp</code>, <code>.gpx</code>, <code>.gp5</code>,{" "}
              <code>.gp4</code>, <code>.gp3</code> hoặc dùng mẫu sẵn bên dưới ·
              Bôi đen trên bản nhạc để lặp đoạn (A-B Loop).
            </p>
          </div>

          {/* Upload Guitar Pro file */}
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-[#B5653B] px-4 py-2.5 text-xs sm:text-sm font-semibold text-[#FCF9F3] hover:bg-[#9C522B] transition shrink-0">
            <Upload className="h-4 w-4" />
            Tải file Guitar Pro (.gp/.gp5)
            <input
              type="file"
              accept=".gp,.gpx,.gp5,.gp4,.gp3,.musicxml,.xml,.tex"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileUpload(file);
              }}
            />
          </label>
        </div>

        {/* Built-in Samples Bar */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#EAE0D0]">
          <span className="text-xs font-semibold text-[#74675A]">
            Bản nhạc mẫu:
          </span>
          {ALPHATAB_SAMPLES.map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => handleLoadSample(sample.id)}
              className={`rounded-xl px-3 py-1.5 text-xs font-medium transition ${
                activeSampleId === sample.id && !loadedFileName
                  ? "bg-[#2C251E] text-[#FCF9F3]"
                  : "bg-[#EFE7D8] text-[#4A3F35] hover:bg-[#E4D7C1]"
              }`}
            >
              {sample.title}
            </button>
          ))}
          {loadedFileName && (
            <span className="rounded-xl bg-[#F3E5D0] px-3 py-1.5 text-xs font-semibold text-[#8E4B28]">
              Đang mở: {loadedFileName}
            </span>
          )}
        </div>
      </div>

      {/* YouTube Video Sync Panel */}
      <YouTubeSyncPanel
        ref={ytRef}
        syncEnabled={ytSyncEnabled}
        onToggleSync={setYtSyncEnabled}
        muteMidiForYoutube={muteMidiForYt}
        onToggleMuteMidi={setMuteMidiForYt}
        offsetSeconds={ytOffsetSec}
        onChangeOffset={setYtOffsetSec}
        onYoutubeStateChange={handleYoutubeStateChange}
      />

      {/* Transport & Practice Controls */}
      <div className="rounded-2xl border border-[#E4D9C7] bg-[#FCF9F3] p-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={!isReady}
            onClick={handlePlayPause}
            className="flex items-center gap-1.5 rounded-xl bg-[#2C251E] px-4 py-2 text-xs font-semibold text-[#FCF9F3] hover:bg-[#41372D] disabled:opacity-50 transition"
          >
            {!isReady ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Đang nạp âm thanh ({soundFontProgress}%)
              </>
            ) : isPlaying ? (
              <>
                <Pause className="h-4 w-4" />
                Tạm dừng
              </>
            ) : (
              <>
                <Play className="h-4 w-4 fill-current" />
                Phát Tab
              </>
            )}
          </button>

          <button
            type="button"
            disabled={!isReady}
            onClick={handleStop}
            className="rounded-xl border border-[#D8CBB6] bg-[#F7F2E8] p-2 text-[#2C251E] hover:bg-[#EFE7D8] disabled:opacity-50 transition"
            title="Dừng và về đầu bài"
          >
            <Square className="h-4 w-4" />
          </button>

          <span className="ml-1 font-mono text-xs font-medium text-[#6E6256]">
            {formatMs(currentMs)} / {formatMs(totalMs)}
          </span>
        </div>

        {/* Speed Selector */}
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-medium text-[#74675A]">Tốc độ:</span>
          <div className="flex items-center rounded-xl border border-[#DDD0BC] bg-[#F7F2E8] p-0.5 text-xs">
            {SPEED_OPTIONS.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleSpeedChange(opt)}
                className={`rounded-lg px-2 py-1 font-semibold transition ${
                  speed === opt
                    ? "bg-[#B5653B] text-[#FCF9F3]"
                    : "text-[#5D5146] hover:text-[#2C251E]"
                }`}
              >
                {Math.round(opt * 100)}%
              </button>
            ))}
          </div>
        </div>

        {/* Loop, Metronome, Count-in */}
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={handleToggleLoop}
            className={`flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              isLooping
                ? "border-[#B5653B] bg-[#B5653B]/15 text-[#9C522B]"
                : "border-[#DDD0BC] bg-[#F7F2E8] text-[#5D5146] hover:border-[#C5B59C]"
            }`}
          >
            <Repeat className="h-3.5 w-3.5" />
            Lặp đoạn
          </button>

          <button
            type="button"
            onClick={handleToggleMetronome}
            className={`flex items-center gap-1 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              metronomeOn
                ? "border-[#B5653B] bg-[#B5653B]/15 text-[#9C522B]"
                : "border-[#DDD0BC] bg-[#F7F2E8] text-[#5D5146] hover:border-[#C5B59C]"
            }`}
          >
            <Timer className="h-3.5 w-3.5" />
            Metronome
          </button>

          <button
            type="button"
            onClick={handleToggleCountIn}
            className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
              countInOn
                ? "border-[#B5653B] bg-[#B5653B]/15 text-[#9C522B]"
                : "border-[#DDD0BC] bg-[#F7F2E8] text-[#5D5146] hover:border-[#C5B59C]"
            }`}
          >
            Đếm nhịp (1-2-3-4)
          </button>
        </div>
      </div>

      {/* Main Split: Track Mixer (Left) + AlphaTab Sheet (Right) */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
        {/* Track Mixer */}
        <aside className="lg:col-span-3 rounded-2xl border border-[#E4D9C7] bg-[#FCF9F3] p-4 space-y-3 h-fit">
          <div className="flex items-center gap-2 border-b border-[#EAE0D0] pb-2.5">
            <Sliders className="h-4 w-4 text-[#B5653B]" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#2C251E]">
              Mixer từng Track ({tracks.length})
            </h3>
          </div>

          {tracks.length === 0 ? (
            <p className="text-xs text-[#8A7C6E]">Đang tải danh sách track...</p>
          ) : (
            <div className="space-y-2.5">
              {tracks.map((tr) => {
                const isViewed = visibleTrackIndex === tr.index;
                return (
                  <div
                    key={tr.index}
                    className={`rounded-xl border p-3 space-y-2 transition ${
                      isViewed
                        ? "border-[#B5653B] bg-[#F6EBDC]"
                        : "border-[#EAE0D0] bg-[#FAF6EE]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => handleSelectVisibleTrack(tr.index)}
                      className="w-full text-left"
                    >
                      <div className="text-xs font-bold text-[#2C251E] line-clamp-1">
                        {tr.name}
                      </div>
                      <div className="text-[10px] text-[#7A6D60]">
                        {isViewed
                          ? "Đang hiển thị bản Tab"
                          : "Bấm để xem Tab track này"}
                      </div>
                    </button>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleToggleSolo(tr.index)}
                        className={`rounded-md px-2 py-0.5 text-[11px] font-bold transition ${
                          tr.isSolo
                            ? "bg-[#B5653B] text-[#FCF9F3]"
                            : "bg-[#EDE4D5] text-[#5D5146] hover:bg-[#E0D2BC]"
                        }`}
                        title="Chỉ nghe track này (Solo)"
                      >
                        S
                      </button>
                      <button
                        type="button"
                        onClick={() => handleToggleMute(tr.index)}
                        className={`rounded-md px-2 py-0.5 text-[11px] font-bold transition ${
                          tr.isMute
                            ? "bg-[#2C251E] text-[#FCF9F3]"
                            : "bg-[#EDE4D5] text-[#5D5146] hover:bg-[#E0D2BC]"
                        }`}
                        title="Tắt tiếng track này (Mute)"
                      >
                        {tr.isMute ? (
                          <VolumeX className="h-3.5 w-3.5" />
                        ) : (
                          "M"
                        )}
                      </button>

                      <div className="flex flex-1 items-center gap-1.5 pl-1">
                        <Volume2 className="h-3.5 w-3.5 text-[#8A7C6E] shrink-0" />
                        <input
                          type="range"
                          min={0}
                          max={1}
                          step={0.05}
                          value={tr.volume}
                          onChange={(e) =>
                            handleVolumeChange(tr.index, Number(e.target.value))
                          }
                          className="w-full accent-[#B5653B]"
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </aside>

        {/* AlphaTab Sheet Viewport */}
        <div className="lg:col-span-9 rounded-2xl border border-[#E4D9C7] bg-[#FFFDF9] overflow-hidden">
          <div className="flex items-center justify-between border-b border-[#EFE7D8] bg-[#FAF6EE] px-4 py-2.5 text-xs text-[#6E6256]">
            <span className="font-semibold text-[#2C251E]">{scoreTitle}</span>
            <span>Bấm vào bất kỳ ô nhịp nào để phát từ đó</span>
          </div>
          <div
            ref={viewportRef}
            className="alphatab-viewport max-h-[640px] overflow-y-auto p-3 sm:p-4"
          >
            <div ref={mountRef} />
          </div>
        </div>
      </div>
    </section>
  );
}
