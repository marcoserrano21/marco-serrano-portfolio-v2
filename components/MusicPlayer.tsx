"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { playlist, type Track } from "@/content/playlist";
import { track as trackEvent } from "@/lib/tracking";

export const MUSIC_SELECT_EVENT = "marco-music-select";

export function requestPlayTrack(index: number) {
  if (typeof window === "undefined") return;
  window.dispatchEvent(new CustomEvent(MUSIC_SELECT_EVENT, { detail: { index } }));
}

type MusicPlayerProps = {
  variant?: "inline" | "menubar";
};

function EqualizerBars({ levels, size = "md" }: { levels: [number, number, number]; size?: "xs" | "sm" | "md" }) {
  const sizeClass = size === "xs" ? "music-eq-xs" : size === "sm" ? "music-eq-sm" : "";
  return (
    <span className={`music-eq ${sizeClass}`} aria-hidden="true">
      {levels.map((level, idx) => (
        <span key={idx} style={{ transform: `scaleY(${level.toFixed(3)})` }} />
      ))}
    </span>
  );
}

export function MusicPlayer({ variant = "inline" }: MusicPlayerProps) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const loadedSrcRef = useRef<string>("");
  const shellRef = useRef<HTMLDivElement>(null);
  const [popoverOpen, setPopoverOpen] = useState(false);
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [ready, setReady] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [volume, setVolume] = useState(0.75);
  const [muted, setMuted] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [bars, setBars] = useState<[number, number, number]>([0.42, 0.72, 0.54]);

  const track = playlist[index];

  // Keep native audio volume and muted state strictly in sync
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = muted;
    audio.volume = muted ? 0 : volume;
  }, [volume, muted]);

  // Smoothly sync the 3 equalizer bars to live audio.currentTime and each track's true BPM
  useEffect(() => {
    if (!playing) {
      setBars([0.42, 0.72, 0.54]);
      return;
    }

    const reducedMotion =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let frame = 0;
    const bps = track.bpm / 60;

    const tick = () => {
      const audio = audioRef.current;
      if (audio && !audio.paused) {
        const beat = audio.currentTime * bps;
        const phase = beat * Math.PI * 2;
        if (reducedMotion) {
          // Gentle, low-amplitude BPM-synced pulse so users with OS reduced-motion still see calm song sync without jitter
          const low = 0.42 + 0.36 * (0.5 + 0.5 * Math.cos(phase * 0.5));
          const mid = 0.48 + 0.38 * (0.5 + 0.5 * Math.sin(phase * 0.5 + 1.0));
          const high = 0.4 + 0.34 * (0.5 + 0.5 * Math.cos(phase * 0.5 + 2.1));
          setBars([low, mid, high]);
        } else {
          // Kick/bass pulse on beat, mid melodic sway at half-beat, crisp hi-hat off-beat
          const low = 0.28 + 0.72 * Math.pow(0.5 + 0.5 * Math.cos(phase), 1.6);
          const mid = 0.32 + 0.68 * (0.5 + 0.5 * Math.sin(phase * 0.75 + 0.9));
          const high = 0.24 + 0.76 * Math.pow(0.5 + 0.5 * Math.sin(phase * 1.5 + 2.1), 1.4);
          setBars([low, mid, high]);
        }
      }
      frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, track.bpm]);

  // Single-path loader that never double-loads or cancels an active play request
  const loadAndOptionallyPlay = useCallback(
    async (next: Track, shouldPlay: boolean) => {
      const audio = audioRef.current;
      if (!audio) return;

      if (loadedSrcRef.current !== next.src) {
        loadedSrcRef.current = next.src;
        setReady(false);
        setUnavailable(false);
        setTime(0);
        setDuration(0);
        audio.pause();
        audio.src = next.src;
        audio.load();
      }

      audio.muted = muted;
      audio.volume = muted ? 0 : volume;

      if (!shouldPlay) return;

      try {
        await audio.play();
        setPlaying(true);
        setReady(true);
        setUnavailable(false);
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setPlaying(false);
        setUnavailable(true);
      }
    },
    [muted, volume],
  );

  // Initial mount: preload metadata for the first track once
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || loadedSrcRef.current) return;
    loadedSrcRef.current = playlist[0].src;
    audio.src = playlist[0].src;
    audio.muted = false;
    audio.volume = 0.75;
    audio.load();
  }, []);

  const selectTrack = useCallback(
    (itemIndex: number, autoPlay = true) => {
      const clamped = ((itemIndex % playlist.length) + playlist.length) % playlist.length;
      const next = playlist[clamped];
      trackEvent("music_track", { track_title: next.title });
      setIndex(clamped);
      if (clamped === index && loadedSrcRef.current === next.src) {
        const audio = audioRef.current;
        if (audio && autoPlay) {
          if (audio.paused) {
            void loadAndOptionallyPlay(next, true);
          } else {
            audio.pause();
          }
        }
        return;
      }
      void loadAndOptionallyPlay(next, autoPlay);
    },
    [index, loadAndOptionallyPlay],
  );

  // Listen for Command Palette track picks
  useEffect(() => {
    const onExternalSelect = (event: Event) => {
      const detail = (event as CustomEvent<{ index?: number }>).detail;
      if (typeof detail?.index === "number") {
        selectTrack(detail.index, true);
      }
    };
    window.addEventListener(MUSIC_SELECT_EVENT, onExternalSelect);
    return () => window.removeEventListener(MUSIC_SELECT_EVENT, onExternalSelect);
  }, [selectTrack]);

  // Dismiss menubar popover on Escape or outside pointer click
  useEffect(() => {
    if (variant !== "menubar" || !popoverOpen) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!shellRef.current?.contains(event.target as Node)) {
        setPopoverOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setPopoverOpen(false);
      }
    };
    window.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("keydown", onKeyDown, true);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown, true);
    };
  }, [variant, popoverOpen]);

  async function toggle() {
    const audio = audioRef.current;
    if (!audio) return;
    if (!audio.paused) {
      audio.pause();
      return;
    }
    if (muted) {
      setMuted(false);
      audio.muted = false;
      audio.volume = volume || 0.75;
    }
    await loadAndOptionallyPlay(track, true);
  }

  function go(step: number, forcePlay?: boolean) {
    const nextIndex = (index + step + playlist.length) % playlist.length;
    const shouldPlay = forcePlay ?? (playing || !audioRef.current?.paused);
    setIndex(nextIndex);
    trackEvent("music_track", { track_title: playlist[nextIndex].title });
    void loadAndOptionallyPlay(playlist[nextIndex], shouldPlay);
  }

  function seek(value: number) {
    const audio = audioRef.current;
    if (!audio || !ready) return;
    audio.currentTime = value;
    setTime(value);
  }

  function clock(seconds: number) {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  }

  const audioElement = (
    <audio
      ref={audioRef}
      preload="metadata"
      playsInline
      onPlay={() => {
        trackEvent("music_play", { track_title: track.title });
        setPlaying(true);
        setUnavailable(false);
      }}
      onPause={() => { trackEvent("music_pause", { track_title: track.title }); setPlaying(false); }}
      onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
      onLoadedMetadata={(event) => {
        setDuration(event.currentTarget.duration);
        setReady(true);
        setUnavailable(false);
      }}
      onCanPlay={() => {
        setReady(true);
        setUnavailable(false);
      }}
      onError={() => {
        setReady(false);
        setPlaying(false);
        setUnavailable(true);
        setDuration(0);
      }}
      onEnded={() => go(1, true)}
    />
  );

  const playerCard = (
    <section className="music-player" aria-label="On rotation music player">
      <div className="music-now">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="music-cover" src={track.cover} alt={`${track.title} album art`} width={56} height={56} />
        <div className="music-meta">
          <div className="music-kicker-row">
            <p className="music-kicker">On rotation</p>
            {playing ? <EqualizerBars levels={bars} size="md" /> : null}
          </div>
          <strong>{track.title}</strong>
          <span>{track.artist}</span>
          <a href={track.spotify} target="_blank" rel="noopener noreferrer">
            Open in Spotify ↗
          </a>
        </div>
      </div>

      {unavailable ? (
        <p className="music-status" role="status">
          Preview could not load right now. Listen on Spotify above.
        </p>
      ) : (
        <label className="music-seek">
          <span className="sr-only">Seek track position</span>
          <input
            type="range"
            min={0}
            max={duration || 0}
            step={0.1}
            value={Math.min(time, duration || 0)}
            disabled={!ready || !duration}
            onChange={(event) => seek(Number(event.target.value))}
          />
          <span className="tabular-nums">
            {clock(time)} / {ready && duration ? clock(duration) : "--:--"}
          </span>
        </label>
      )}

      <div className="music-transport">
        <button type="button" className="music-ctrl" onClick={() => go(-1)} aria-label="Previous track">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M5 4.5h1.8v11H5v-11Zm10 .8L8.4 10l6.6 4.7V5.3Z" fill="currentColor" />
          </svg>
        </button>
        <button
          type="button"
          className="music-play"
          onClick={() => void toggle()}
          disabled={unavailable}
          aria-label={playing ? "Pause" : "Play"}
        >
          {playing ? "Pause" : "Play"}
        </button>
        <button type="button" className="music-ctrl" onClick={() => go(1)} aria-label="Next track">
          <svg viewBox="0 0 20 20" aria-hidden="true">
            <path d="M13.2 4.5H15v11h-1.8v-11ZM5 5.3v9.4L11.6 10 5 5.3Z" fill="currentColor" />
          </svg>
        </button>
      </div>

      <div className="music-volume">
        <button
          type="button"
          className="music-ctrl music-volume-btn"
          onClick={() => setMuted((value) => !value)}
          aria-label={muted || volume === 0 ? "Unmute" : "Mute"}
        >
          {muted || volume === 0 ? (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M4 9v6h3.2L12 19.5V4.5L7.2 9H4Zm12.7 1.3 1.4-1.4 1.4 1.4 1.4-1.4 1.4 1.4-1.4 1.4 1.4 1.4-1.4 1.4-1.4-1.4-1.4 1.4-1.4-1.4 1.4-1.4-1.4-1.4Z"
                fill="currentColor"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M4 9v6h3.2L12 19.5V4.5L7.2 9H4Zm11.2 1.1a3.2 3.2 0 0 1 0 3.8l-1.3-1.3a1.4 1.4 0 0 0 0-1.2l1.3-1.3Zm2.5-2.6a6.8 6.8 0 0 1 0 9l-1.3-1.3a5 5 0 0 0 0-6.4l1.3-1.3Z"
                fill="currentColor"
              />
            </svg>
          )}
        </button>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={muted ? 0 : volume}
          aria-label="Volume"
          onChange={(event) => {
            const nextVol = Number(event.target.value);
            setMuted(nextVol === 0);
            setVolume(nextVol);
          }}
        />
      </div>

      <ul className="music-list">
        {playlist.map((item, itemIndex) => {
          const isActive = itemIndex === index;
          return (
            <li key={item.id}>
              <button
                type="button"
                className={isActive ? "is-active" : ""}
                aria-current={isActive ? "true" : undefined}
                onClick={() => selectTrack(itemIndex, true)}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={item.cover} alt="" width={24} height={24} />
                <span className="music-list-copy">
                  <span>{item.title}</span>
                  <small>{item.artist}</small>
                </span>
                {isActive && playing ? <EqualizerBars levels={bars} size="sm" /> : null}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );

  if (variant === "inline") {
    return (
      <>
        {audioElement}
        {playerCard}
      </>
    );
  }

  return (
    <div ref={shellRef} className="menubar-music">
      {audioElement}
      <div className={`menubar-music-pill ${playing ? "is-playing" : ""} ${popoverOpen ? "is-open" : ""}`}>
        <button
          type="button"
          className="menubar-music-toggle"
          onClick={() => void toggle()}
          aria-label={playing ? `Pause ${track.title}` : `Play ${track.title}`}
        >
          {playing ? (
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M4.2 3.2h2.4v9.6H4.2V3.2Zm5.2 0h2.4v9.6H9.4V3.2Z" fill="currentColor" />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M4.5 3.1 12.6 8l-8.1 4.9V3.1Z" fill="currentColor" />
            </svg>
          )}
        </button>
        <button
          type="button"
          className="menubar-music-trigger"
          aria-expanded={popoverOpen}
          aria-haspopup="dialog"
          aria-label={`On rotation: ${track.title} by ${track.artist}. Open player`}
          onClick={() => setPopoverOpen((open) => !open)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="menubar-music-thumb" src={track.cover} alt="" width={18} height={18} />
          <span className="menubar-music-title">{track.title}</span>
          {playing ? (
            <EqualizerBars levels={bars} size="xs" />
          ) : (
            <span className="menubar-music-caret" aria-hidden="true">
              ▾
            </span>
          )}
        </button>
      </div>

      {popoverOpen ? (
        <div className="menubar-music-popover" role="dialog" aria-label="On rotation playlist">
          {playerCard}
        </div>
      ) : null}
    </div>
  );
}
