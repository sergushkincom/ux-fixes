export const touchPin = 44;
export const touchHandle = 44;
export const touchHandleGap = 8;

export type PinPoint = { n: number; x: number; y: number };

export type PinBox = { n: number; left: number; top: number };

export type PinFrame = {
  width: number;
  height: number;
  clip: number;
  pin: number;
  handle: number;
  handleGap?: number;
};

function clamp(value: number, min: number, max: number) {
  return Math.min(Math.max(value, min), max);
}

// Keep numbered pins on the before image, clear of the drag handle, with
// hit boxes that do not cover one another. Coordinates are pin centers.
export function placePins(pins: PinPoint[], frame: PinFrame): PinBox[] {
  const handleGap = frame.handleGap ?? touchHandleGap;
  const size = frame.pin;
  const half = size / 2;
  const handleHalf = frame.handle / 2;
  const edge = 10;
  const clipPx = clamp(
    (frame.clip / 100) * frame.width,
    edge,
    Math.max(edge, frame.width - edge),
  );
  const minX = half;
  const maxX = Math.max(minX, Math.min(frame.width - half, clipPx - handleHalf - handleGap - half));
  const minY = half;
  const maxY = Math.max(minY, frame.height - half);
  const placed: PinBox[] = [];

  const collides = (x: number, y: number) =>
    placed.some((other) => Math.abs(other.left - x) < size && Math.abs(other.top - y) < size);

  const ordered = [...pins].sort((a, b) => a.y - b.y || a.x - b.x || a.n - b.n);

  for (const pin of ordered) {
    const targetX = clamp((pin.x / 100) * frame.width, minX, maxX);
    const targetY = clamp((pin.y / 100) * frame.height, minY, maxY);
    let left = targetX;
    let top = targetY;

    if (collides(left, top)) {
      const found: { pin: { x: number; y: number; score: number } | null } = { pin: null };
      const consider = (dx: number, dy: number) => {
        const x = targetX + dx;
        const y = targetY + dy;
        if (x < minX || x > maxX || y < minY || y > maxY) return;
        if (collides(x, y)) return;
        const score = dx * dx + dy * dy;
        const current = found.pin;
        if (current && score >= current.score) return;
        found.pin = { x, y, score };
      };
      const reach = Math.ceil(Math.max(frame.width, frame.height));
      for (let radius = 1; radius <= reach && !found.pin; radius += 1) {
        for (let dx = -radius; dx <= radius; dx += 1) {
          consider(dx, radius);
          consider(dx, -radius);
        }
        for (let dy = -radius + 1; dy <= radius - 1; dy += 1) {
          consider(radius, dy);
          consider(-radius, dy);
        }
      }

      if (found.pin) {
        left = found.pin.x;
        top = found.pin.y;
      }
    }

    placed.push({ n: pin.n, left, top });
  }

  const byN = new Map(placed.map((pin) => [pin.n, pin]));
  return pins.map((pin) => byN.get(pin.n) ?? { n: pin.n, left: minX, top: minY });
}
