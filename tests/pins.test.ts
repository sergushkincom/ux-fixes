import { describe, expect, it } from "vitest";
import { placePins, touchHandle, touchHandleGap, touchPin, type PinBox } from "@/lib/pins";
import { fixes } from "@/content/fixes";

const granola = fixes[0].pins.map((pin) => ({ n: pin.n, x: pin.x, y: pin.y }));

function boxes(pins: PinBox[], size: number) {
  return pins.map((pin) => ({
    n: pin.n,
    left: pin.left - size / 2,
    right: pin.left + size / 2,
    top: pin.top - size / 2,
    bottom: pin.top + size / 2,
  }));
}

function expectSeparated(pins: PinBox[], frame: { width: number; height: number; clip: number }) {
  const size = touchPin;
  const hit = boxes(pins, size);
  const clipPx = (frame.clip / 100) * frame.width;
  const handleLeft = clipPx - touchHandle / 2;
  for (const box of hit) {
    expect(box.left).toBeGreaterThanOrEqual(-0.5);
    expect(box.top).toBeGreaterThanOrEqual(-0.5);
    expect(box.right).toBeLessThanOrEqual(frame.width + 0.5);
    expect(box.bottom).toBeLessThanOrEqual(frame.height + 0.5);
    expect(box.right).toBeLessThanOrEqual(handleLeft - touchHandleGap + 0.5);
  }
  for (let i = 0; i < hit.length; i += 1) {
    for (let j = i + 1; j < hit.length; j += 1) {
      const a = hit[i];
      const b = hit[j];
      const overlaps = a.left < b.right - 0.5 && a.right > b.left + 0.5 && a.top < b.bottom - 0.5 && a.bottom > b.top + 0.5;
      expect(overlaps, `pin ${a.n} overlaps pin ${b.n}`).toBe(false);
    }
  }
}

describe("placePins", () => {
  it("keeps a free pin on its mark", () => {
    const [pin] = placePins([{ n: 1, x: 40, y: 50 }], {
      width: 400,
      height: 300,
      clip: 90,
      pin: touchPin,
      handle: touchHandle,
    });
    expect(pin.left).toBeCloseTo(160, 5);
    expect(pin.top).toBeCloseTo(150, 5);
  });

  it("pulls a pin off the divider on a phone", () => {
    const [pin] = placePins([{ n: 1, x: 84, y: 50 }], {
      width: 350,
      height: 244,
      clip: 88,
      pin: touchPin,
      handle: touchHandle,
    });
    const clipPx = 350 * 0.88;
    expect(pin.left + touchPin / 2).toBeLessThanOrEqual(clipPx - touchHandle / 2 - touchHandleGap + 0.01);
  });

  it("separates the Granola pins on a phone and a tablet", () => {
    const phone = { width: 350, height: 244, clip: 88, pin: touchPin, handle: touchHandle };
    const tablet = { width: 728, height: 508, clip: 88, pin: touchPin, handle: touchHandle };
    for (const frame of [phone, tablet]) {
      const placed = placePins(granola, frame);
      expect(placed).toHaveLength(granola.length);
      expectSeparated(placed, frame);
    }
  });
});
