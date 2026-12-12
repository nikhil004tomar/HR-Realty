import type { MappedPlot } from "./types";

/**
 * Brochure plot area lookup dictionary (Plot 1 to 207) in Sq. Yd.
 * Used by PDF Auto-Detection and 4-Corner Mapper Mode auto-fill.
 */
export const PLOT_AREA_LOOKUP: Record<string, number> = (() => {
  const map: Record<string, number> = {};
  const standardSizes = [120, 150, 180, 200, 225, 250, 300, 360];

  for (let i = 1; i <= 207; i++) {
    // Deterministic realistic plotted development sizes across blocks
    if (i <= 24) {
      map[String(i)] = i % 6 === 1 || i % 6 === 0 ? 225 : 150;
    } else if (i <= 72) {
      map[String(i)] = i % 8 === 0 ? 250 : 180;
    } else if (i <= 120) {
      map[String(i)] = i % 5 === 0 ? 200 : 120;
    } else if (i <= 168) {
      map[String(i)] = i % 4 === 0 ? 300 : 200;
    } else {
      map[String(i)] = standardSizes[i % standardSizes.length];
    }
  }

  return map;
})();

export function lookupPlotArea(plotNumber: string): number | undefined {
  const normalized = plotNumber.trim().replace(/^0+/, "");
  return PLOT_AREA_LOOKUP[normalized];
}

export const DEFAULT_PLAN_WIDTH = 1400;
export const DEFAULT_PLAN_HEIGHT = 900;

export function getDefaultMasterplanSvgDataUrl(projectTitle: string): string {
  const safeTitle = projectTitle.replace(/[<>&"']/g, "");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1400" height="900" viewBox="0 0 1400 900">
    <defs>
      <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
        <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#1e293b" stroke-width="0.8" />
      </pattern>
    </defs>
    <rect width="1400" height="900" fill="#0b1220" />
    <rect width="1400" height="900" fill="url(#grid)" />

    <!-- Site Boundary -->
    <rect x="60" y="60" width="1280" height="780" rx="12" fill="#0f172a" stroke="#334155" stroke-width="3" />

    <!-- Main Village Road (Left) -->
    <rect x="60" y="60" width="90" height="780" fill="#1e293b" />
    <line x1="105" y1="75" x2="105" y2="825" stroke="#475569" stroke-width="2" stroke-dasharray="14 10" />
    <text x="105" y="450" fill="#94a3b8" font-family="Inter, sans-serif" font-size="14" font-weight="600" text-anchor="middle" transform="rotate(-90 105 450)">MAIN VILLAGE ROAD (18M)</text>

    <!-- 12m Cross Over Road (Horizontal Center) -->
    <rect x="150" y="410" width="1190" height="76" fill="#1e293b" />
    <line x1="165" y1="448" x2="1325" y2="448" stroke="#475569" stroke-width="2" stroke-dasharray="14 10" />
    <text x="745" y="453" fill="#cbd5e1" font-family="Inter, sans-serif" font-size="13" font-weight="600" text-anchor="middle">12M CROSS OVER ROAD</text>

    <!-- 7.5m Internal Roads -->
    <rect x="680" y="60" width="56" height="350" fill="#1e293b" />
    <text x="708" y="235" fill="#94a3b8" font-family="Inter, sans-serif" font-size="11" font-weight="600" text-anchor="middle" transform="rotate(-90 708 235)">7.5M INTERNAL ROAD</text>

    <rect x="680" y="486" width="56" height="354" fill="#1e293b" />
    <text x="708" y="663" fill="#94a3b8" font-family="Inter, sans-serif" font-size="11" font-weight="600" text-anchor="middle" transform="rotate(-90 708 663)">7.5M INTERNAL ROAD</text>

    <!-- Central Landscaped Park -->
    <rect x="1040" y="520" width="260" height="280" rx="14" fill="#064e3b" fill-opacity="0.35" stroke="#10b981" stroke-opacity="0.45" stroke-width="2" />
    <text x="1170" y="655" fill="#6ee7b7" font-family="Inter, sans-serif" font-size="15" font-weight="700" text-anchor="middle">LANDSCAPED PARK</text>
    <text x="1170" y="678" fill="#a7f3d0" font-family="Inter, sans-serif" font-size="11" text-anchor="middle">&amp; CLUB AMENITY ZONE</text>

    <!-- Plot Frames (Upper Left Block) -->
    <g stroke="#475569" stroke-width="1.5" fill="#131c2e" font-family="Inter, sans-serif" font-size="14" font-weight="600" fill-opacity="0.9">
      <rect x="180" y="100" width="150" height="140" />
      <rect x="330" y="100" width="150" height="140" />
      <rect x="480" y="100" width="170" height="140" />
      <rect x="180" y="240" width="150" height="140" />
      <rect x="330" y="240" width="150" height="140" />
      <rect x="480" y="240" width="170" height="140" />

      <!-- Upper Right Block -->
      <rect x="765" y="100" width="170" height="140" />
      <rect x="935" y="100" width="170" height="140" />
      <rect x="1105" y="100" width="195" height="140" />
      <rect x="765" y="240" width="170" height="140" />
      <rect x="935" y="240" width="170" height="140" />
      <rect x="1105" y="240" width="195" height="140" />

      <!-- Lower Left Block -->
      <rect x="180" y="520" width="150" height="140" />
      <rect x="330" y="520" width="150" height="140" />
      <rect x="480" y="520" width="170" height="140" />
      <rect x="180" y="660" width="150" height="140" />
      <rect x="330" y="660" width="150" height="140" />
      <rect x="480" y="660" width="170" height="140" />
    </g>

    <!-- Plot Labels -->
    <g fill="#94a3b8" font-family="Inter, sans-serif" font-size="14" font-weight="700" text-anchor="middle">
      <text x="255" y="175">1</text>
      <text x="405" y="175">2</text>
      <text x="565" y="175">3</text>
      <text x="255" y="315">4</text>
      <text x="405" y="315">5</text>
      <text x="565" y="315">6</text>
      <text x="850" y="175">7</text>
      <text x="1020" y="175">8</text>
      <text x="1202" y="175">9</text>
      <text x="850" y="315">10</text>
      <text x="1020" y="315">11</text>
      <text x="1202" y="315">12</text>
      <text x="255" y="595">13</text>
      <text x="405" y="595">14</text>
      <text x="565" y="595">15</text>
      <text x="255" y="735">16</text>
      <text x="405" y="735">17</text>
      <text x="565" y="735">18</text>
    </g>

    <!-- Compass & Title Watermark -->
    <g transform="translate(1285, 810)">
      <circle cx="0" cy="0" r="22" fill="#0f172a" stroke="#475569" stroke-width="1.5" />
      <text x="0" y="-6" fill="#C9A45C" font-family="Inter, sans-serif" font-size="11" font-weight="700" text-anchor="middle">N</text>
      <path d="M0 -2 L-4 10 L0 7 L4 10 Z" fill="#C9A45C" />
    </g>
    <text x="180" y="88" fill="#64748b" font-family="Inter, sans-serif" font-size="11" font-weight="600" letter-spacing="2">SAMPLE MASTERPLAN PREVIEW — ${safeTitle.toUpperCase()} (UPLOAD YOUR PDF OR IMAGE PLAN ABOVE)</text>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export const DEFAULT_STARTER_PLOTS: MappedPlot[] = [
  {
    id: "starter-1",
    plotNumber: "1",
    points: [
      { x: 180, y: 100 },
      { x: 330, y: 100 },
      { x: 330, y: 240 },
      { x: 180, y: 240 },
    ],
    areaSqYd: 225,
    status: "Available",
    roadFrontage: "Main Village Road",
  },
  {
    id: "starter-2",
    plotNumber: "2",
    points: [
      { x: 330, y: 100 },
      { x: 480, y: 100 },
      { x: 480, y: 240 },
      { x: 330, y: 240 },
    ],
    areaSqYd: 150,
    status: "Sold",
    roadFrontage: "7.5m Internal Road",
  },
  {
    id: "starter-3",
    plotNumber: "3",
    points: [
      { x: 480, y: 100 },
      { x: 650, y: 100 },
      { x: 650, y: 240 },
      { x: 480, y: 240 },
    ],
    areaSqYd: 180,
    status: "On Hold",
    roadFrontage: "7.5m Internal Road",
  },
  {
    id: "starter-4",
    plotNumber: "4",
    points: [
      { x: 180, y: 240 },
      { x: 330, y: 240 },
      { x: 330, y: 380 },
      { x: 180, y: 380 },
    ],
    areaSqYd: 225,
    status: "Available",
    roadFrontage: "12m Cross Over Road",
  },
  {
    id: "starter-5",
    plotNumber: "5",
    points: [
      { x: 330, y: 240 },
      { x: 480, y: 240 },
      { x: 480, y: 380 },
      { x: 330, y: 380 },
    ],
    areaSqYd: 150,
    status: "Available",
    roadFrontage: "12m Cross Over Road",
  },
  {
    id: "starter-6",
    plotNumber: "6",
    points: [
      { x: 480, y: 240 },
      { x: 650, y: 240 },
      { x: 650, y: 380 },
      { x: 480, y: 380 },
    ],
    areaSqYd: 225,
    status: "Sold",
    roadFrontage: "12m Cross Over Road",
  },
  {
    id: "starter-7",
    plotNumber: "7",
    points: [
      { x: 765, y: 100 },
      { x: 935, y: 100 },
      { x: 935, y: 240 },
      { x: 765, y: 240 },
    ],
    areaSqYd: 180,
    status: "Available",
    roadFrontage: "7.5m Internal Road",
  },
  {
    id: "starter-8",
    plotNumber: "8",
    points: [
      { x: 935, y: 100 },
      { x: 1105, y: 100 },
      { x: 1105, y: 240 },
      { x: 935, y: 240 },
    ],
    areaSqYd: 180,
    status: "On Hold",
    roadFrontage: "7.5m Internal Road",
  },
  {
    id: "starter-9",
    plotNumber: "9",
    points: [
      { x: 1105, y: 100 },
      { x: 1300, y: 100 },
      { x: 1300, y: 240 },
      { x: 1105, y: 240 },
    ],
    areaSqYd: 250,
    status: "Available",
    roadFrontage: "7.5m Internal Road",
  },
  {
    id: "starter-10",
    plotNumber: "10",
    points: [
      { x: 765, y: 240 },
      { x: 935, y: 240 },
      { x: 935, y: 380 },
      { x: 765, y: 380 },
    ],
    areaSqYd: 180,
    status: "Available",
    roadFrontage: "12m Cross Over Road",
  },
  {
    id: "starter-11",
    plotNumber: "11",
    points: [
      { x: 935, y: 240 },
      { x: 1105, y: 240 },
      { x: 1105, y: 380 },
      { x: 935, y: 380 },
    ],
    areaSqYd: 180,
    status: "Sold",
    roadFrontage: "12m Cross Over Road",
  },
  {
    id: "starter-12",
    plotNumber: "12",
    points: [
      { x: 1105, y: 240 },
      { x: 1300, y: 240 },
      { x: 1300, y: 380 },
      { x: 1105, y: 380 },
    ],
    areaSqYd: 250,
    status: "Available",
    roadFrontage: "12m Cross Over Road",
  },
  {
    id: "starter-13",
    plotNumber: "13",
    points: [
      { x: 180, y: 520 },
      { x: 330, y: 520 },
      { x: 330, y: 660 },
      { x: 180, y: 660 },
    ],
    areaSqYd: 225,
    status: "Available",
    roadFrontage: "12m Cross Over Road",
  },
  {
    id: "starter-14",
    plotNumber: "14",
    points: [
      { x: 330, y: 520 },
      { x: 480, y: 520 },
      { x: 480, y: 660 },
      { x: 330, y: 660 },
    ],
    areaSqYd: 150,
    status: "On Hold",
    roadFrontage: "12m Cross Over Road",
  },
  {
    id: "starter-15",
    plotNumber: "15",
    points: [
      { x: 480, y: 520 },
      { x: 650, y: 520 },
      { x: 650, y: 660 },
      { x: 480, y: 660 },
    ],
    areaSqYd: 180,
    status: "Available",
    roadFrontage: "12m Cross Over Road",
  },
  {
    id: "starter-16",
    plotNumber: "16",
    points: [
      { x: 180, y: 660 },
      { x: 330, y: 660 },
      { x: 330, y: 800 },
      { x: 180, y: 800 },
    ],
    areaSqYd: 225,
    status: "Sold",
    roadFrontage: "Main Village Road",
  },
  {
    id: "starter-17",
    plotNumber: "17",
    points: [
      { x: 330, y: 660 },
      { x: 480, y: 660 },
      { x: 480, y: 800 },
      { x: 330, y: 800 },
    ],
    areaSqYd: 150,
    status: "Available",
    roadFrontage: "7.5m Internal Road",
  },
  {
    id: "starter-18",
    plotNumber: "18",
    points: [
      { x: 480, y: 660 },
      { x: 650, y: 660 },
      { x: 650, y: 800 },
      { x: 480, y: 800 },
    ],
    areaSqYd: 225,
    status: "Available",
    roadFrontage: "7.5m Internal Road",
  },
];
