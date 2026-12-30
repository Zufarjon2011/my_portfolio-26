// Crisp 5x7 pixel font matrix matching Swiss-bitmap conference aesthetic

const GLYPHS: Record<string, string[]> = {
  A: ['.###.', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  B: ['####.', '#...#', '#...#', '####.', '#...#', '#...#', '####.'],
  C: ['.####', '#....', '#....', '#....', '#....', '#....', '.####'],
  D: ['####.', '#...#', '#...#', '#...#', '#...#', '#...#', '####.'],
  E: ['#####', '#....', '#....', '####.', '#....', '#....', '#####'],
  F: ['#####', '#....', '#....', '####.', '#....', '#....', '#....'],
  G: ['.####', '#....', '#....', '#.###', '#...#', '#...#', '.####'],
  H: ['#...#', '#...#', '#...#', '#####', '#...#', '#...#', '#...#'],
  I: ['###', '.#.', '.#.', '.#.', '.#.', '.#.', '###'],
  J: ['..###', '...#.', '...#.', '...#.', '#..#.', '#..#.', '.##..'],
  K: ['#...#', '#..#.', '#.#..', '##...', '#.#..', '#..#.', '#...#'],
  L: ['#....', '#....', '#....', '#....', '#....', '#....', '#####'],
  M: ['#...#', '##.##', '#.#.#', '#.#.#', '#...#', '#...#', '#...#'],
  N: ['#...#', '##..#', '#.#.#', '#..##', '#...#', '#...#', '#...#'],
  O: ['.###.', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  P: ['####.', '#...#', '#...#', '####.', '#....', '#....', '#....'],
  Q: ['.###.', '#...#', '#...#', '#...#', '#.#.#', '#..#.', '.##.#'],
  R: ['####.', '#...#', '#...#', '####.', '#.#..', '#..#.', '#...#'],
  S: ['.####', '#....', '#....', '.###.', '....#', '....#', '####.'],
  T: ['#####', '..#..', '..#..', '..#..', '..#..', '..#..', '..#..'],
  U: ['#...#', '#...#', '#...#', '#...#', '#...#', '#...#', '.###.'],
  V: ['#...#', '#...#', '#...#', '#...#', '.#.#.', '.#.#.', '..#..'],
  W: ['#...#', '#...#', '#...#', '#.#.#', '#.#.#', '##.##', '#...#'],
  X: ['#...#', '#...#', '.#.#.', '..#..', '.#.#.', '#...#', '#...#'],
  Y: ['#...#', '#...#', '.#.#.', '..#..', '..#..', '..#..', '..#..'],
  Z: ['#####', '....#', '...#.', '..#..', '.#...', '#....', '#####'],
  '0': ['.###.', '#..##', '#.#.#', '#.#.#', '##..#', '#...#', '.###.'],
  '1': ['.#.', '##.', '.#.', '.#.', '.#.', '.#.', '###'],
  '2': ['.###.', '#...#', '....#', '..##.', '.#...', '#....', '#####'],
  '3': ['####.', '....#', '....#', '.###.', '....#', '....#', '####.'],
  '4': ['#...#', '#...#', '#...#', '#####', '....#', '....#', '....#'],
  '5': ['#####', '#....', '####.', '....#', '....#', '#...#', '.###.'],
  '6': ['.###.', '#....', '####.', '#...#', '#...#', '#...#', '.###.'],
  '7': ['#####', '....#', '...#.', '..#..', '.#...', '.#...', '.#...'],
  '8': ['.###.', '#...#', '#...#', '.###.', '#...#', '#...#', '.###.'],
  '9': ['.###.', '#...#', '#...#', '.####', '....#', '...#.', '.##..'],
  '.': ['.', '.', '.', '.', '.', '.', '#'],
  '/': ['...#', '...#', '..#.', '..#.', '.#..', '#...', '#...'],
  '-': ['...', '...', '...', '###', '...', '...', '...'],
  '+': ['...', '.#.', '.#.', '###', '.#.', '.#.', '...'],
  ':': ['.', '.', '#', '.', '#', '.', '.'],
  ' ': ['..', '..', '..', '..', '..', '..', '..'],
};

export interface GlyphCell {
  x: number;
  y: number;
}

export interface GlyphLayout {
  cells: GlyphCell[];
  cols: number;
  rows: number;
}

export function layoutGlyphLines(lines: string[], gapCols = 1, lineGapRows = 2): GlyphLayout {
  const cells: GlyphCell[] = [];
  let maxCols = 0;
  const rows = lines.length * 7 + Math.max(0, lines.length - 1) * lineGapRows;

  lines.forEach((rawLine, lineIdx) => {
    const line = rawLine.toUpperCase();
    const yOffset = lineIdx * (7 + lineGapRows);
    let xCursor = 0;

    for (let i = 0; i < line.length; i++) {
      const ch = line[i];
      const glyph = GLYPHS[ch] ?? GLYPHS[' '];
      const gw = glyph[0].length;
      for (let r = 0; r < glyph.length; r++) {
        for (let c = 0; c < gw; c++) {
          if (glyph[r][c] === '#') {
            cells.push({ x: xCursor + c, y: yOffset + r });
          }
        }
      }
      xCursor += gw + gapCols;
    }

    const lineW = Math.max(0, xCursor - gapCols);
    if (lineW > maxCols) maxCols = lineW;
  });

  return { cells, cols: maxCols, rows };
}

export function svgBitmapText(
  text: string,
  cellSize: number,
  fill: string,
  opts?: { className?: string; ariaHidden?: boolean; ratio?: number; gapCols?: number }
): string {
  const layout = layoutGlyphLines([text], opts?.gapCols ?? 1);
  const ratio = opts?.ratio ?? 1;
  const cw = cellSize * ratio;
  const ch = cellSize;
  const w = layout.cols * cw;
  const h = layout.rows * ch;
  const rects = layout.cells
    .map(
      (cell) =>
        `<rect x="${(cell.x * cw).toFixed(2)}" y="${(cell.y * ch).toFixed(2)}" width="${(cw + 0.08).toFixed(2)}" height="${(ch + 0.08).toFixed(2)}" fill="${fill}"/>`
    )
    .join('');

  return `<svg class="${opts?.className ?? ''}" width="${w.toFixed(0)}" height="${h.toFixed(0)}" viewBox="0 0 ${w.toFixed(2)} ${h.toFixed(2)}" shape-rendering="crispEdges" ${
    opts?.ariaHidden ? 'aria-hidden="true"' : `role="img" aria-label="${text}"`
  }>${rects}</svg>`;
}

export function svgPixelIcon(name: 'plus' | 'minus' | 'arrow-ne' | 'arrow-right' | 'check' | 'close', size = 14): string {
  const paths: Record<typeof name, string> = {
    plus: '<rect x="3" y="1" width="1" height="5"/><rect x="1" y="3" width="5" height="1"/>',
    minus: '<rect x="1" y="3" width="5" height="1"/>',
    'arrow-ne':
      '<rect x="2" y="1" width="4" height="1"/><rect x="5" y="2" width="1" height="4"/><rect x="4" y="2" width="1" height="1"/><rect x="3" y="3" width="1" height="1"/><rect x="2" y="4" width="1" height="1"/><rect x="1" y="5" width="1" height="1"/>',
    'arrow-right':
      '<rect x="0" y="3" width="6" height="1"/><rect x="4" y="1" width="1" height="1"/><rect x="5" y="2" width="1" height="1"/><rect x="5" y="4" width="1" height="1"/><rect x="4" y="5" width="1" height="1"/>',
    check:
      '<rect x="0" y="3" width="1" height="1"/><rect x="1" y="4" width="1" height="1"/><rect x="2" y="5" width="1" height="1"/><rect x="3" y="4" width="1" height="1"/><rect x="4" y="3" width="1" height="1"/><rect x="5" y="2" width="1" height="1"/><rect x="6" y="1" width="1" height="1"/>',
    close:
      '<rect x="1" y="1" width="1" height="1"/><rect x="5" y="1" width="1" height="1"/><rect x="2" y="2" width="1" height="1"/><rect x="4" y="2" width="1" height="1"/><rect x="3" y="3" width="1" height="1"/><rect x="2" y="4" width="1" height="1"/><rect x="4" y="4" width="1" height="1"/><rect x="1" y="5" width="1" height="1"/><rect x="5" y="5" width="1" height="1"/>',
  };
  return `<svg width="${size}" height="${size}" viewBox="0 0 7 7" shape-rendering="crispEdges" fill="currentColor" aria-hidden="true">${paths[name]}</svg>`;
}

export function svgTrackArtwork(trackId: string, bg: string, ink: string): string {
  // Bold geometric Swiss-pixel poster patterns per track
  const patternMap: Record<string, string> = {
    java: `
      <rect x="0" y="0" width="24" height="12" fill="${bg}"/>
      <rect x="0" y="0" width="6" height="6" fill="${ink}"/>
      <rect x="6" y="6" width="6" height="6" fill="${ink}"/>
      <rect x="12" y="0" width="6" height="3" fill="${ink}"/>
      <rect x="15" y="3" width="3" height="6" fill="${ink}"/>
      <rect x="18" y="0" width="6" height="6" fill="${ink}"/>
      <rect x="18" y="9" width="6" height="3" fill="${ink}"/>
      <rect x="2" y="8" width="2" height="2" fill="${ink}"/>
    `,
    bots: `
      <rect x="0" y="0" width="24" height="12" fill="${bg}"/>
      <rect x="2" y="2" width="8" height="8" fill="${ink}"/>
      <rect x="4" y="4" width="1.5" height="1.5" fill="${bg}"/>
      <rect x="7" y="4" width="1.5" height="1.5" fill="${bg}"/>
      <rect x="4" y="7" width="4.5" height="1" fill="${bg}"/>
      <rect x="12" y="2" width="2" height="2" fill="${ink}"/>
      <rect x="16" y="2" width="2" height="2" fill="${ink}"/>
      <rect x="20" y="2" width="2" height="2" fill="${ink}"/>
      <rect x="14" y="6" width="8" height="2" fill="${ink}"/>
      <rect x="12" y="8" width="2" height="2" fill="${ink}"/>
      <rect x="18" y="8" width="4" height="2" fill="${ink}"/>
    `,
    data: `
      <rect x="0" y="0" width="24" height="12" fill="${bg}"/>
      <rect x="1" y="1" width="10" height="2" fill="${ink}"/>
      <rect x="1" y="4" width="14" height="2" fill="${ink}"/>
      <rect x="1" y="7" width="18" height="2" fill="${ink}"/>
      <rect x="1" y="10" width="22" height="1" fill="${ink}"/>
      <rect x="18" y="1" width="5" height="2" fill="${ink}"/>
      <rect x="20" y="4" width="3" height="2" fill="${ink}"/>
    `,
    web: `
      <rect x="0" y="0" width="24" height="12" fill="${bg}"/>
      <rect x="2" y="2" width="20" height="8" fill="none" stroke="#FFFFFF" stroke-width="0.9"/>
      <rect x="4" y="4" width="6" height="4" fill="#FFFFFF"/>
      <rect x="12" y="4" width="8" height="1.5" fill="#FFFFFF"/>
      <rect x="12" y="6.5" width="5" height="1.5" fill="#FFFFFF"/>
      <rect x="18" y="6.5" width="2" height="1.5" fill="#F3ACF0"/>
    `,
  };
  return `<svg class="track-panel-svg" viewBox="0 0 24 12" shape-rendering="crispEdges" aria-hidden="true">${patternMap[trackId] ?? patternMap.java}</svg>`;
}
