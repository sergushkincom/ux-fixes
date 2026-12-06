"use client";

import Image from "next/image";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Clip } from "@/components/clip";
import type { Fix, Pin } from "@/content/types";
import { placePins, touchHandle, touchPin } from "@/lib/pins";

function valueText(value: number) {
  if (value >= 99.5) return "Before";
  if (value <= 0.5) return "After";
  return `${Math.round(value)}% before`;
}

const resting = 88;

export function FixInteractive({ fix }: { fix: Fix }) {
  const [value, setValue] = useState(resting);
  const [active, setActive] = useState<number | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const beforeRef = useRef<HTMLDivElement>(null);
  const valueRef = useRef(resting);
  const pending = useRef(resting);
  const frameId = useRef(0);
  const reduced = useRef(false);
  const [metrics, setMetrics] = useState<{
    width: number;
    height: number;
    narrow: boolean;
  } | null>(null);
  const drag = useRef<{
    id: number;
    x: number;
    y: number;
    mode: "pending" | "scrub";
  } | null>(null);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      reduced.current = media.matches;
    };
    sync();
    media.addEventListener("change", sync);

    function applyHash() {
      const match = window.location.hash.match(/^#problem-(\d+)$/);
      if (!match) {
        setActive(null);
        return;
      }
      const n = Number(match[1]);
      const pin = fix.pins.find((item) => item.n === n);
      if (!pin) return;
      setActive(n);
      if (valueRef.current + 0.5 < pin.x) {
        const next = Math.min(100, pin.x + 3);
        valueRef.current = next;
        pending.current = next;
        frameRef.current?.style.setProperty("--pos", `${next}%`);
        setValue(next);
      }
    }

    applyHash();
    window.addEventListener("hashchange", applyHash);
    window.addEventListener("popstate", applyHash);
    return () => {
      media.removeEventListener("change", sync);
      window.removeEventListener("hashchange", applyHash);
      window.removeEventListener("popstate", applyHash);
      if (frameId.current) cancelAnimationFrame(frameId.current);
    };
  }, [fix.pins]);

  useLayoutEffect(() => {
    const before = beforeRef.current;
    if (!before) return;
    const media = window.matchMedia("(max-width: 768px)");
    const measure = () => {
      const width = before.clientWidth;
      const height = before.clientHeight;
      if (width < 1 || height < 1) return;
      const narrow = media.matches;
      setMetrics((current) => {
        if (
          current &&
          current.width === width &&
          current.height === height &&
          current.narrow === narrow
        ) {
          return current;
        }
        return { width, height, narrow };
      });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(before);
    media.addEventListener("change", measure);
    return () => {
      observer.disconnect();
      media.removeEventListener("change", measure);
    };
  }, []);

  const placed = useMemo(() => {
    if (!metrics?.narrow) return null;
    return new Map(
      placePins(fix.pins, {
        width: metrics.width,
        height: metrics.height,
        clip: Math.min(value, resting),
        pin: touchPin,
        handle: touchHandle,
      }).map((pin) => [pin.n, pin]),
    );
  }, [fix.pins, metrics, value]);

  function paint(next: number) {
    const clamped = Math.min(100, Math.max(0, Math.round(next * 10) / 10));
    valueRef.current = clamped;
    pending.current = clamped;
    frameRef.current?.style.setProperty("--pos", `${clamped}%`);
    if (reduced.current) {
      setValue(clamped);
      return;
    }
    if (frameId.current) return;
    frameId.current = requestAnimationFrame(() => {
      frameId.current = 0;
      setValue(pending.current);
    });
  }

  function flush() {
    if (frameId.current) cancelAnimationFrame(frameId.current);
    frameId.current = 0;
    setValue(valueRef.current);
  }

  function pointToValue(clientX: number) {
    const rect = frameRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return valueRef.current;
    return ((clientX - rect.left) / rect.width) * 100;
  }

  function reveal(pin: Pin) {
    if (valueRef.current + 0.5 >= pin.x) return;
    paint(Math.min(100, pin.x + 3));
    flush();
  }

  function openProblem(n: number, destination: "screen" | "problem") {
    const pin = fix.pins.find((item) => item.n === n);
    if (!pin) return;
    setActive(n);
    reveal(pin);
    const hash = `#problem-${n}`;
    if (window.location.hash !== hash) {
      history.pushState(null, "", hash);
    }
    const behavior = reduced.current ? "auto" : "smooth";
    const target =
      destination === "screen"
        ? frameRef.current
        : document.getElementById(`problem-${n}`);
    target?.scrollIntoView({ behavior, block: "start" });
  }

  function nearestPin(clientX: number, clientY: number) {
    const rect = beforeRef.current?.getBoundingClientRect();
    if (!rect) return null;
    let best: { pin: Pin; distance: number } | null = null;
    for (const pin of fix.pins) {
      if (pin.x > valueRef.current + 1) continue;
      const x = rect.left + (pin.x / 100) * rect.width;
      const y = rect.top + (pin.y / 100) * rect.height;
      const distance = Math.hypot(clientX - x, clientY - y);
      if (!best || distance < best.distance) best = { pin, distance };
    }
    if (!best) return null;
    const limit = Math.max(28, rect.width * 0.045);
    return best.distance <= limit ? best.pin : null;
  }

  return (
    <>
      <figure className="figure">
        <div className="compare-labels">
          <span className="compare-label">Before</span>
          <span className="compare-label">After</span>
        </div>
        <div
          className="frame"
          data-testid="comparison"
          ref={frameRef}
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            const onHandle = Boolean((event.target as HTMLElement).closest(".handle"));
            drag.current = {
              id: event.pointerId,
              x: event.clientX,
              y: event.clientY,
              mode: onHandle ? "scrub" : "pending",
            };
            if (!onHandle) return;
            event.currentTarget.setPointerCapture(event.pointerId);
            paint(pointToValue(event.clientX));
          }}
          onPointerMove={(event) => {
            const current = drag.current;
            if (!current || current.id !== event.pointerId) return;
            const dx = event.clientX - current.x;
            const dy = event.clientY - current.y;
            if (current.mode === "pending") {
              if (Math.hypot(dx, dy) < 5) return;
              if (Math.abs(dy) > Math.abs(dx)) {
                drag.current = null;
                return;
              }
              current.mode = "scrub";
              event.currentTarget.setPointerCapture(event.pointerId);
            }
            paint(pointToValue(event.clientX));
          }}
          onPointerUp={(event) => {
            const current = drag.current;
            drag.current = null;
            if (!current || current.id !== event.pointerId) return;
            flush();
            if (current.mode === "scrub") return;
            if ((event.target as HTMLElement).closest("a, button")) return;
            const pin = nearestPin(event.clientX, event.clientY);
            if (pin) openProblem(pin.n, "problem");
          }}
          onPointerCancel={() => {
            drag.current = null;
            flush();
          }}
        >
          <div
            className="after-shot"
            style={{ aspectRatio: `${fix.after.width} / ${fix.after.height}` }}
          >
            <Image
              src={fix.after.src}
              alt={fix.after.alt}
              fill
              sizes="(min-width: 800px) 736px, 100vw"
            />
          </div>
          <div className="before-layer">
            <div
              className="before-shot"
              ref={beforeRef}
              style={{ aspectRatio: `${fix.before.width} / ${fix.before.height}` }}
            >
              <Image
                src={fix.before.src}
                alt={fix.before.alt}
                fill
                priority
                sizes="(min-width: 800px) 736px, 100vw"
              />
              {fix.pins.map((pin) => {
                const visible = value + 1 >= pin.x;
                const spot = placed?.get(pin.n);
                return (
                  <a
                    key={pin.n}
                    href={`#problem-${pin.n}`}
                    className="pin"
                    data-pin={pin.n}
                    style={{
                      left: spot ? `${spot.left}px` : `${pin.x}%`,
                      top: spot ? `${spot.top}px` : `${pin.y}%`,
                      visibility: visible ? "visible" : "hidden",
                    }}
                    aria-current={active === pin.n ? "true" : undefined}
                    aria-label={`${pin.n}. ${pin.title}`}
                    tabIndex={visible ? 0 : -1}
                    onClick={(event) => {
                      event.preventDefault();
                      openProblem(pin.n, "problem");
                    }}
                  >
                    <span className="pin-face">{pin.n}</span>
                  </a>
                );
              })}
            </div>
          </div>
          <div className="handle" aria-hidden="true">
            <span className="handle-grab" />
            <span className="handle-line" />
          </div>
        </div>
        <label className="sr-only" htmlFor="compare">
          Compare before and after
        </label>
        <input
          id="compare"
          className="compare-range"
          type="range"
          min={0}
          max={100}
          step={1}
          value={Math.round(value)}
          aria-valuetext={valueText(value)}
          onChange={(event) => {
            paint(Number(event.target.value));
            flush();
          }}
        />
      </figure>

      <section className="section" aria-label="Problems">
        <h2>Problems</h2>
        <ol className="notes">
          {fix.pins.map((pin) => (
            <li key={pin.n}>
              <a
                id={`problem-${pin.n}`}
                className="note-link"
                href={`#problem-${pin.n}`}
                aria-current={active === pin.n ? "true" : undefined}
                onClick={(event) => {
                  event.preventDefault();
                  openProblem(pin.n, "screen");
                }}
              >
                <span className="num">{pin.n}</span>
                <span>
                  <h3>{pin.title}</h3>
                  <p className="item-line">{pin.line}</p>
                </span>
              </a>
              {pin.media ? <Clip media={pin.media} /> : null}
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
