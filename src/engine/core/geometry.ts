export interface Point {
  readonly x: number;
  readonly y: number;
}

export interface Rect {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export type Bounds = Rect;

export interface AffineTransform {
  readonly a: number;
  readonly b: number;
  readonly c: number;
  readonly d: number;
  readonly e: number;
  readonly f: number;
}

export const IDENTITY_TRANSFORM: AffineTransform = Object.freeze({
  a: 1,
  b: 0,
  c: 0,
  d: 1,
  e: 0,
  f: 0,
});

function assertFinite(value: number, label: string): void {
  if (!Number.isFinite(value)) {
    throw new RangeError(`${label} must be a finite number.`);
  }
}

export function point(x: number, y: number): Point {
  assertFinite(x, "x");
  assertFinite(y, "y");
  return { x, y };
}

export function rect(
  x: number,
  y: number,
  width: number,
  height: number,
): Rect {
  assertFinite(x, "x");
  assertFinite(y, "y");
  assertFinite(width, "width");
  assertFinite(height, "height");

  if (width < 0 || height < 0) {
    throw new RangeError("Rectangle width and height cannot be negative.");
  }

  return { x, y, width, height };
}

export function boundsFromPoints(points: readonly Point[]): Bounds | null {
  if (points.length === 0) {
    return null;
  }

  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  for (const candidate of points) {
    assertFinite(candidate.x, "point.x");
    assertFinite(candidate.y, "point.y");
    minX = Math.min(minX, candidate.x);
    minY = Math.min(minY, candidate.y);
    maxX = Math.max(maxX, candidate.x);
    maxY = Math.max(maxY, candidate.y);
  }

  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
  };
}

export function unionBounds(
  ...items: readonly (Bounds | null)[]
): Bounds | null {
  const present = items.filter((item): item is Bounds => item !== null);

  if (present.length === 0) {
    return null;
  }

  let minX = Number.POSITIVE_INFINITY;
  let minY = Number.POSITIVE_INFINITY;
  let maxX = Number.NEGATIVE_INFINITY;
  let maxY = Number.NEGATIVE_INFINITY;

  for (const item of present) {
    assertFinite(item.x, "bounds.x");
    assertFinite(item.y, "bounds.y");
    assertFinite(item.width, "bounds.width");
    assertFinite(item.height, "bounds.height");

    if (item.width < 0 || item.height < 0) {
      throw new RangeError("Bounds width and height cannot be negative.");
    }

    minX = Math.min(minX, item.x);
    minY = Math.min(minY, item.y);
    maxX = Math.max(maxX, item.x + item.width);
    maxY = Math.max(maxY, item.y + item.height);
  }

  return {
    x: minX,
    y: minY,
    width: maxX - minX,
    height: maxY - minY,
  };
}

export function intersectBounds(a: Bounds, b: Bounds): Bounds | null {
  const left = Math.max(a.x, b.x);
  const top = Math.max(a.y, b.y);
  const right = Math.min(a.x + a.width, b.x + b.width);
  const bottom = Math.min(a.y + a.height, b.y + b.height);

  if (right < left || bottom < top) {
    return null;
  }

  return { x: left, y: top, width: right - left, height: bottom - top };
}

export function expandBounds(bounds: Bounds, padding: number): Bounds {
  assertFinite(padding, "padding");

  if (padding < 0) {
    throw new RangeError("Padding cannot be negative.");
  }

  return {
    x: bounds.x - padding,
    y: bounds.y - padding,
    width: bounds.width + padding * 2,
    height: bounds.height + padding * 2,
  };
}

export function translation(x: number, y: number): AffineTransform {
  assertFinite(x, "x");
  assertFinite(y, "y");
  return { a: 1, b: 0, c: 0, d: 1, e: x, f: y };
}

export function scaling(x: number, y = x): AffineTransform {
  assertFinite(x, "x scale");
  assertFinite(y, "y scale");
  return { a: x, b: 0, c: 0, d: y, e: 0, f: 0 };
}

export function rotation(radians: number): AffineTransform {
  assertFinite(radians, "radians");
  const cosine = Math.cos(radians);
  const sine = Math.sin(radians);

  return {
    a: cosine,
    b: sine,
    c: -sine,
    d: cosine,
    e: 0,
    f: 0,
  };
}

/** Returns the matrix product left × right (right is applied first). */
export function multiplyTransforms(
  left: AffineTransform,
  right: AffineTransform,
): AffineTransform {
  return {
    a: left.a * right.a + left.c * right.b,
    b: left.b * right.a + left.d * right.b,
    c: left.a * right.c + left.c * right.d,
    d: left.b * right.c + left.d * right.d,
    e: left.a * right.e + left.c * right.f + left.e,
    f: left.b * right.e + left.d * right.f + left.f,
  };
}

export function transformPoint(
  candidate: Point,
  transform: AffineTransform,
): Point {
  return {
    x: transform.a * candidate.x + transform.c * candidate.y + transform.e,
    y: transform.b * candidate.x + transform.d * candidate.y + transform.f,
  };
}

export function transformBounds(
  bounds: Bounds,
  transform: AffineTransform,
): Bounds {
  const left = bounds.x;
  const top = bounds.y;
  const right = bounds.x + bounds.width;
  const bottom = bounds.y + bounds.height;
  const transformed = boundsFromPoints([
    transformPoint({ x: left, y: top }, transform),
    transformPoint({ x: right, y: top }, transform),
    transformPoint({ x: right, y: bottom }, transform),
    transformPoint({ x: left, y: bottom }, transform),
  ]);

  if (transformed === null) {
    throw new Error("A rectangle must produce four transformed corners.");
  }

  return transformed;
}

/**
 * Canonical coordinate formatting for stable renderer serialization.
 * Values are rounded to four decimal places and negative zero becomes zero.
 */
export function formatNumber(value: number, precision = 4): string {
  assertFinite(value, "value");

  if (!Number.isInteger(precision) || precision < 0 || precision > 12) {
    throw new RangeError("Precision must be an integer between 0 and 12.");
  }

  const rounded = Number(value.toFixed(precision));
  return Object.is(rounded, -0) ? "0" : String(rounded);
}
