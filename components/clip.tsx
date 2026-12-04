"use client";

import { useEffect, useRef, useState } from "react";
import type { Media } from "@/content/types";

function kindOf(src: string): "gif" | "video" | null {
  if (/\.gif($|\?)/i.test(src)) return "gif";
  if (/\.(mp4|webm)($|\?)/i.test(src)) return "video";
  return null;
}

export function Clip({ media }: { media?: Media }) {
  const rootRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [seen, setSeen] = useState(false);
  const [reduced, setReduced] = useState<boolean | null>(null);
  const [paused, setPaused] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduced(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    const node = rootRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) setSeen(true);
      },
      { rootMargin: "200px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  const motionOk = reduced === false;
  const moving = motionOk ? seen && !paused : started;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!moving) {
      video.pause();
      return;
    }
    const tryPlay = () => {
      video.play().catch(() => {});
    };
    if (video.readyState >= 2) tryPlay();
    else video.addEventListener("canplay", tryPlay, { once: true });
    return () => video.removeEventListener("canplay", tryPlay);
  }, [moving]);

  if (!media?.src) return null;
  const kind = kindOf(media.src);
  if (!kind) return null;

  const ratio =
    media.width && media.height ? `${media.width} / ${media.height}` : "16 / 9";
  const showGif = kind === "gif" && moving;
  const showPoster = kind === "gif" && !moving && Boolean(media.poster);

  function toggle() {
    if (reduced) {
      setStarted((value) => !value);
      setSeen(true);
      return;
    }
    setPaused((value) => !value);
    setSeen(true);
  }

  return (
    <figure className="clip" ref={rootRef}>
      <div className="clip-frame" style={{ aspectRatio: ratio }}>
        {kind === "video" ? (
          <video
            ref={videoRef}
            poster={media.poster}
            muted
            loop={motionOk}
            playsInline
            preload={seen ? "metadata" : "none"}
            src={seen ? media.src : undefined}
            aria-label={media.alt}
          />
        ) : showGif ? (
          // GIFs have to stay as files. Next/Image would flatten the frames.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={media.src} alt={media.alt} loading="lazy" />
        ) : showPoster ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={media.poster} alt={media.alt} loading="lazy" />
        ) : (
          <p className="clip-alt">{media.alt}</p>
        )}
        <button type="button" className="clip-play" onClick={toggle}>
          {moving ? "Pause" : "Play"}
        </button>
      </div>
    </figure>
  );
}
