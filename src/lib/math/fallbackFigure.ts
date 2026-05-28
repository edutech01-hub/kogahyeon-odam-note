import { MathFigureSpec } from "./types";

function extractNumbers(text: string): number[] {
  return [...text.matchAll(/(\d+(?:\.\d+)?)/g)]
    .map((m) => Number(m[1]))
    .filter((n) => n > 0 && n < 10000);
}

function first(text: string, fallback: number): number {
  return extractNumbers(text)[0] ?? fallback;
}

function two(text: string, d1: number, d2: number): [number, number] {
  const ns = extractNumbers(text);
  return [ns[0] ?? d1, ns[1] ?? d2];
}

function three(
  text: string,
  d1: number,
  d2: number,
  d3: number,
): [number, number, number] {
  const ns = extractNumbers(text);
  return [ns[0] ?? d1, ns[1] ?? d2, ns[2] ?? d3];
}

export function buildFallbackFigureFromText(
  text: string,
): MathFigureSpec | null {
  // ─── 3D solids ────────────────────────────────────────────────────────────
  if (/직육면체/.test(text)) {
    const [w, d, h] = three(text, 4, 3, 4);
    return { kind: "solid3d", solidType: "cuboid", width: w, depth: d, height: h };
  }
  if (/정육면체/.test(text)) {
    const s = first(text, 4);
    return { kind: "solid3d", solidType: "cube", width: s, depth: s, height: s };
  }
  if (/삼각기둥/.test(text)) {
    const edge = first(text, 4);
    const height = extractNumbers(text)[1] ?? 6;
    return {
      kind: "solid3d",
      solidType: "prism",
      base: { type: "regular", sides: 3, edge },
      height,
    };
  }
  if (/사각기둥/.test(text)) {
    const [edge, height] = two(text, 4, 6);
    return {
      kind: "solid3d",
      solidType: "prism",
      base: { type: "regular", sides: 4, edge },
      height,
    };
  }
  if (/각기둥/.test(text)) {
    const edge = first(text, 4);
    return {
      kind: "solid3d",
      solidType: "prism",
      base: { type: "regular", sides: 3, edge },
      height: 6,
    };
  }
  if (/원기둥/.test(text)) {
    const [r, h] = two(text, 3, 6);
    return { kind: "solid3d", solidType: "cylinder", radius: r, height: h };
  }
  if (/원뿔/.test(text)) {
    const [r, h] = two(text, 3, 6);
    return { kind: "solid3d", solidType: "cone", radius: r, height: h };
  }
  if (/\b구\b/.test(text)) {
    return { kind: "solid3d", solidType: "sphere", radius: first(text, 4) };
  }
  if (/삼각뿔/.test(text)) {
    const [edge, height] = two(text, 4, 5);
    return {
      kind: "solid3d",
      solidType: "pyramid",
      base: { sides: 3, edge },
      height,
    };
  }
  if (/사각뿔/.test(text)) {
    const [edge, height] = two(text, 4, 5);
    return {
      kind: "solid3d",
      solidType: "pyramid",
      base: { sides: 4, edge },
      height,
    };
  }

  // ─── 2D figures ───────────────────────────────────────────────────────────
  if (/삼각형/.test(text)) {
    const ns = extractNumbers(text);

    // Right triangle
    if (/직각/.test(text) && ns.length >= 2) {
      return {
        kind: "geometry2d",
        figureType: "triangle",
        points: { A: [0, 0], B: [ns[0], 0], C: [0, ns[1]] },
        segments: [["A", "B"], ["B", "C"], ["C", "A"]],
        labels: ["A", "B", "C"],
      };
    }

    // Isosceles triangle
    if (/이등변/.test(text) && ns.length >= 1) {
      const base = ns[0];
      const leg = ns[1] ?? base;
      const safe = Math.max(0, leg * leg - (base / 2) * (base / 2));
      const h = Math.sqrt(safe);
      return {
        kind: "geometry2d",
        figureType: "triangle",
        points: { A: [0, 0], B: [base, 0], C: [base / 2, h] },
        segments: [["A", "B"], ["B", "C"], ["C", "A"]],
        labels: ["A", "B", "C"],
      };
    }

    // SSS triangle
    if (ns.length >= 3) {
      const [a, b, c] = ns;
      const cosA = (b * b + c * c - a * a) / (2 * b * c);
      const clampedCosA = Math.max(-1, Math.min(1, cosA));
      const cx = b * clampedCosA;
      const cy = b * Math.sqrt(1 - clampedCosA * clampedCosA);
      return {
        kind: "geometry2d",
        figureType: "triangle",
        points: { A: [0, 0], B: [c, 0], C: [cx, cy] },
        segments: [["A", "B"], ["B", "C"], ["C", "A"]],
        labels: ["A", "B", "C"],
      };
    }

    return {
      kind: "geometry2d",
      figureType: "triangle",
      points: { A: [0, 0], B: [4, 0], C: [2, 3] },
      segments: [["A", "B"], ["B", "C"], ["C", "A"]],
      labels: ["A", "B", "C"],
    };
  }

  if (/원/.test(text) && !/원기둥|원뿔/.test(text)) {
    return {
      kind: "geometry2d",
      figureType: "circle",
      points: { O: [0, 0] },
      segments: [],
      labels: ["O"],
      measurements: [{ type: "length", target: "r", value: first(text, 5) }],
    };
  }

  if (/직사각형|정사각형|사각형/.test(text)) {
    const [w, h] = two(text, 4, 3);
    return {
      kind: "geometry2d",
      figureType: "quadrilateral",
      points: { A: [0, 0], B: [w, 0], C: [w, h], D: [0, h] },
      segments: [["A", "B"], ["B", "C"], ["C", "D"], ["D", "A"]],
      labels: ["A", "B", "C", "D"],
    };
  }

  return null;
}
