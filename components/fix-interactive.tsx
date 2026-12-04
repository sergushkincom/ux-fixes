"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Fix, Pin } from "@/content/types";

function valueText(value: number) {
  if (value >= 99.5) return "Before";
  if (value <= 0.5) return "After";
  return `${Math.round(value)}% before`;
}

export function FixInteractive({ fix }: { fix: Fix }) {
  const [value, setValue] = useState(88);
  const [active, setActive] = useState<number | null>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const beforeRef = useRef<HTMLDivElement>(null);
  const valueRef = useRef(88);
  const pending = useRef(88);
  const frameId = useRef(0);
  const reduced = useRef(false);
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
    return () => {
      media.removeEventListener("change", sync);
      if (frameId.current) cancelAnimationFrame(frameId.current);
    };
  }, []);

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

  function select(n: number) {
    const pin = fix.pins.find((item) => item.n === n);
    setActive((current) => {
      if (current === n) return null;
      return n;
    });
    if (active !== n && pin) reveal(pin);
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
            drag.current = {
              id: event.pointerId,
              x: event.clientX,
              y: event.clientY,
              mode: "pending",
            };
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
            if ((event.target as HTMLElement).closest("button")) return;
            const pin = nearestPin(event.clientX, event.clientY);
            if (pin) select(pin.n);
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
                return (
                  <button
                    key={pin.n}
                    type="button"
                    className="pin"
                    style={{
                      left: `${pin.x}%`,
                      top: `${pin.y}%`,
                      visibility: visible ? "visible" : "hidden",
                    }}
                    aria-pressed={active === pin.n}
                    aria-label={`${pin.n}. ${pin.title}`}
                    tabIndex={visible ? 0 : -1}
                    onClick={() => select(pin.n)}
                  >
                    {pin.n}
                  </button>
                );
              })}
            </div>
          </div>
          <div className="handle" aria-hidden="true">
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
              <button
                type="button"
                aria-pressed={active === pin.n}
                onClick={() => select(pin.n)}
              >
                <span className="num">{pin.n}</span>
                <span>
                  <span className="item-title">{pin.title}</span>
                  <span className="item-line">{pin.line}</span>
                </span>
              </button>
            </li>
          ))}
        </ol>
      </section>
    </>
  );
}
