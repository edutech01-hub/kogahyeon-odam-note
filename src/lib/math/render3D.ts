import { Solid3DFigureSpec } from "./types";

function finite(n: number | undefined, fallback: number): number {
  return Number.isFinite(n) ? (n as number) : fallback;
}

function f(n: number): string {
  return parseFloat(n.toFixed(4)).toString();
}

export function render3D(spec: Solid3DFigureSpec): string {
  switch (spec.solidType) {
    case "prism":
      return spec.base?.sides === 3 || (spec.base?.sides ?? 3) <= 3
        ? renderTriangularPrism(spec)
        : renderCuboid({
            ...spec,
            solidType: "cuboid",
            width: spec.base?.edge ?? 4,
            depth: spec.base?.edge ?? 4,
            height: spec.height ?? 6,
          });
    case "cube":
    case "cuboid":
      return renderCuboid(spec);
    case "pyramid":
      return renderPyramid(spec);
    case "cylinder":
      return renderCylinder(spec);
    case "cone":
      return renderCone(spec);
    case "sphere":
      return renderSphere(spec);
    default:
      return renderCuboid({ ...spec, solidType: "cuboid", width: 4, depth: 3, height: 4 });
  }
}

// ─── Triangular Prism ────────────────────────────────────────────────────────

function renderTriangularPrism(spec: Solid3DFigureSpec): string {
  const edge = finite(spec.base?.edge, 4);
  const height = finite(spec.height, 6);
  const h = (Math.sqrt(3) * edge) / 2;
  const dx = edge * 0.55;
  const dy = edge * 0.38;

  const A = [0, 0];
  const B = [edge, 0];
  const C = [edge / 2, f(h)];
  const D = [dx, dy];
  const E = [edge + dx, dy];
  const F = [edge / 2 + dx, +h + dy];

  return `\\begin{tikzpicture}[scale=0.9]
  \\coordinate (A) at (${f(A[0])},${f(A[1])});
  \\coordinate (B) at (${f(B[0])},${f(+B[1])});
  \\coordinate (C) at (${f(+C[0])},${f(+h)});
  \\coordinate (D) at (${f(+D[0])},${f(+D[1])});
  \\coordinate (E) at (${f(edge + dx)},${f(dy)});
  \\coordinate (F) at (${f(edge / 2 + dx)},${f(h + dy)});

  % front face
  \\draw (A) -- (B) -- (C) -- cycle;
  % back face
  \\draw (D) -- (E) -- (F) -- cycle;
  % lateral edges
  \\draw (A) -- (D);
  \\draw (B) -- (E);
  \\draw (C) -- (F);

  \\node[left] at (A) {$A$};
  \\node[right] at (B) {$B$};
  \\node[above] at (C) {$C$};
  \\node[left] at (D) {$D$};
  \\node[right] at (E) {$E$};
  \\node[above] at (F) {$F$};

  \\node[below] at ($(A)!0.5!(B)$) {${f(edge)}};
  \\node[right] at ($(B)!0.5!(E)$) {${f(height)}};
\\end{tikzpicture}`;
}

// ─── Cuboid / Cube ────────────────────────────────────────────────────────────

function renderCuboid(spec: Solid3DFigureSpec): string {
  const w = finite(spec.width, 4);
  const d = finite(spec.depth, 3);
  const h = finite(spec.height, 4);
  const dx = d * 0.6;
  const dy = d * 0.45;

  return `\\begin{tikzpicture}[scale=0.9]
  \\coordinate (A) at (0,0);
  \\coordinate (B) at (${f(w)},0);
  \\coordinate (C) at (${f(w)},${f(h)});
  \\coordinate (D) at (0,${f(h)});
  \\coordinate (E) at (${f(dx)},${f(dy)});
  \\coordinate (F) at (${f(w + dx)},${f(dy)});
  \\coordinate (G) at (${f(w + dx)},${f(h + dy)});
  \\coordinate (H) at (${f(dx)},${f(h + dy)});

  % visible edges
  \\draw (A)--(B)--(C)--(D)--cycle;
  \\draw (E)--(F)--(G)--(H)--cycle;
  \\draw (B)--(F);
  \\draw (C)--(G);
  \\draw (D)--(H);
  % hidden edge
  \\draw[dashed] (A)--(E);

  \\node[left] at (A) {$A$};
  \\node[right] at (B) {$B$};
  \\node[right] at (C) {$C$};
  \\node[left] at (D) {$D$};
  \\node[above left] at (H) {$A'$};
  \\node[above right] at (G) {$B'$};

  \\node[below] at ($(A)!0.5!(B)$) {${f(w)}};
  \\node[right] at ($(B)!0.5!(F)$) {${f(d)}};
  \\node[right] at ($(B)!0.5!(C)$) {${f(h)}};
\\end{tikzpicture}`;
}

// ─── Pyramid ─────────────────────────────────────────────────────────────────

function renderPyramid(spec: Solid3DFigureSpec): string {
  const edge = finite(spec.base?.edge, 4);
  const height = finite(spec.height, 5);
  const dx = edge * 0.55;
  const dy = edge * 0.38;

  // Base: A (front-left), B (front-right), C (back-right), D (back-left)
  // Apex: P
  const Ax = 0, Ay = 0;
  const Bx = edge, By = 0;
  const Cx = edge + dx, Cy = dy;
  const Dx = dx, Dy = dy;
  const Px = edge / 2 + dx / 2;
  const Py = height + dy / 2;

  return `\\begin{tikzpicture}[scale=0.9]
  \\coordinate (A) at (${f(Ax)},${f(Ay)});
  \\coordinate (B) at (${f(Bx)},${f(By)});
  \\coordinate (C) at (${f(Cx)},${f(Cy)});
  \\coordinate (D) at (${f(Dx)},${f(Dy)});
  \\coordinate (P) at (${f(Px)},${f(Py)});

  % visible base edges
  \\draw (A)--(B)--(C);
  \\draw[dashed] (C)--(D)--(A);
  % lateral edges
  \\draw (A)--(P);
  \\draw (B)--(P);
  \\draw (C)--(P);
  \\draw[dashed] (D)--(P);

  \\node[below left] at (A) {$A$};
  \\node[below right] at (B) {$B$};
  \\node[right] at (C) {$C$};
  \\node[left] at (D) {$D$};
  \\node[above] at (P) {$P$};

  \\node[below] at ($(A)!0.5!(B)$) {${f(edge)}};
  \\node[right] at ($(B)!0.5!(P)$) {${f(height)}};
\\end{tikzpicture}`;
}

// ─── Cylinder ────────────────────────────────────────────────────────────────

function renderCylinder(spec: Solid3DFigureSpec): string {
  const r = finite(spec.radius, 3);
  const h = finite(spec.height, 6);
  const ry = r * 0.35;

  return `\\begin{tikzpicture}[scale=0.9]
  % bottom ellipse: front arc solid, back arc dashed
  \\draw[dashed] (${f(r)},0) arc (0:180:${f(r)} and ${f(ry)});
  \\draw (${f(r)},0) arc (0:-180:${f(r)} and ${f(ry)});
  % side lines
  \\draw (-${f(r)},0) -- (-${f(r)},${f(h)});
  \\draw (${f(r)},0) -- (${f(r)},${f(h)});
  % top ellipse (fully visible)
  \\draw (0,${f(h)}) ellipse (${f(r)} and ${f(ry)});

  \\draw[|<->|] (${f(r + 0.3)},0) -- (${f(r + 0.3)},${f(h)}) node[midway, right] {$h=${f(h)}$};
  \\draw (0,0) -- (${f(r)},0) node[midway, below] {$r=${f(r)}$};
\\end{tikzpicture}`;
}

// ─── Cone ────────────────────────────────────────────────────────────────────

function renderCone(spec: Solid3DFigureSpec): string {
  const r = finite(spec.radius, 3);
  const h = finite(spec.height, 6);
  const ry = r * 0.35;

  return `\\begin{tikzpicture}[scale=0.9]
  % base ellipse
  \\draw[dashed] (${f(r)},0) arc (0:180:${f(r)} and ${f(ry)});
  \\draw (${f(r)},0) arc (0:-180:${f(r)} and ${f(ry)});
  % slant lines to apex
  \\draw (-${f(r)},0) -- (0,${f(h)});
  \\draw (${f(r)},0) -- (0,${f(h)});

  \\node[above] at (0,${f(h)}) {$A$};
  \\node[below] at (0,0) {$O$};
  \\draw (0,0) -- (${f(r)},0) node[midway, below] {$r=${f(r)}$};
  \\node[right] at (${f(r * 0.5)},${f(h * 0.5)}) {$l$};
\\end{tikzpicture}`;
}

// ─── Sphere ──────────────────────────────────────────────────────────────────

function renderSphere(spec: Solid3DFigureSpec): string {
  const r = finite(spec.radius, 4);
  const ry = r * 0.35;

  return `\\begin{tikzpicture}[scale=0.9]
  % outer circle
  \\draw (0,0) circle (${f(r)});
  % equator ellipse (dashed for hidden half)
  \\draw[dashed] (${f(r)},0) arc (0:180:${f(r)} and ${f(ry)});
  \\draw (${f(r)},0) arc (0:-180:${f(r)} and ${f(ry)});
  % center and radius
  \\fill (0,0) circle (1.5pt) node[below left] {$O$};
  \\draw (0,0) -- (${f(r * 0.707)},${f(r * 0.707)}) node[midway, above left] {$r=${f(r)}$};
\\end{tikzpicture}`;
}
