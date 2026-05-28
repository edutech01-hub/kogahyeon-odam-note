import { Geometry2DFigureSpec } from "./types";

function fmt(n: number): string {
  return parseFloat(n.toFixed(4)).toString();
}

function nodePos(
  name: string,
  points: Record<string, [number, number]>,
): string {
  const pt = points[name];
  if (!pt) return "above";
  const others = Object.values(points).filter(
    (p) => p !== pt && Array.isArray(p),
  );
  if (others.length === 0) return "above";

  const cx = others.reduce((s, p) => s + p[0], 0) / others.length;
  const cy = others.reduce((s, p) => s + p[1], 0) / others.length;

  const dx = pt[0] - cx;
  const dy = pt[1] - cy;
  const angle = Math.atan2(dy, dx) * (180 / Math.PI);

  if (angle > 135 || angle <= -135) return "left";
  if (angle > 45) return "above";
  if (angle > -45) return "right";
  return "below";
}

export function render2D(spec: Geometry2DFigureSpec): string {
  const lines: string[] = [];

  lines.push(`\\begin{tikzpicture}[scale=1]`);

  // circle figure
  if (spec.figureType === "circle") {
    const O = spec.points["O"] ?? [0, 0];
    const r =
      spec.measurements?.find((m) => m.type === "length")?.value ?? 3;
    lines.push(`  \\coordinate (O) at (${fmt(O[0])}, ${fmt(O[1])});`);
    lines.push(`  \\draw (O) circle (${fmt(r)});`);
    lines.push(`  \\fill (O) circle (1.5pt);`);
    lines.push(`  \\node[below left] at (O) {O};`);
    lines.push(`  \\draw (O) -- ++(${fmt(r)},0) node[midway, above] {$r=${fmt(r)}$};`);
    lines.push(`\\end{tikzpicture}`);
    return lines.join("\n");
  }

  // coordinate definitions
  for (const [name, [x, y]] of Object.entries(spec.points)) {
    lines.push(`  \\coordinate (${name}) at (${fmt(x)}, ${fmt(y)});`);
  }

  // segments
  for (const [a, b] of spec.segments) {
    lines.push(`  \\draw (${a}) -- (${b});`);
  }

  // length measurements on segments
  for (const m of spec.measurements ?? []) {
    if (m.type === "length" && m.target.includes("-")) {
      const [a, b] = m.target.split("-");
      const val = m.label ?? (m.value !== undefined ? String(m.value) : "");
      if (val) {
        lines.push(
          `  \\node[midway, above] at ($(${a})!0.5!(${b})$) {$${val}$};`,
        );
      }
    }
  }

  // angle measurements
  for (const m of spec.measurements ?? []) {
    if (m.type === "angle" && m.target) {
      const val = m.label ?? (m.value !== undefined ? `${m.value}°` : "");
      if (val) {
        lines.push(`  \\node[above right] at (${m.target}) {$${val}$};`);
      }
    }
  }

  // vertex labels
  for (const label of spec.labels ?? Object.keys(spec.points)) {
    const pos = nodePos(label, spec.points);
    lines.push(`  \\node[${pos}] at (${label}) {$${label}$};`);
  }

  lines.push(`\\end{tikzpicture}`);
  return lines.join("\n");
}
