"use client";

import { useEffect, useRef, useState } from "react";
import {
  BarChart3,
  Building2,
  CheckCircle2,
  Clock,
  Coins,
  Flame,
  Landmark,
  TrendingUp,
} from "lucide-react";

interface PricePoint {
  year: string;
  price: number;
  note: string;
}

const PRICE_TREND: PricePoint[] = [
  { year: "2015", price: 185, note: "Early activation zoning" },
  { year: "2016", price: 245, note: "DICDL execution starts" },
  { year: "2018", price: 370, note: "Trunk roads underway" },
  { year: "2020", price: 540, note: "TP-2 Phase 1 infra complete" },
  { year: "2022", price: 790, note: "ABCD Command Centre live" },
  { year: "2023", price: 1020, note: "Tata chip fab announced" },
  { year: "2024", price: 1240, note: "Airport Phase 1 complete" },
  { year: "2025", price: 1390, note: "6-lane expressway open" },
  { year: "2026", price: 1550, note: "Rail + AI data centre boost" },
];

const PHASE_2_PLOTTED_DATA: {
  year: string;
  entryRate: number;
  primeRate: number;
  primeGrowth: number | null;
}[] = [
  { year: "2016", entryRate: 800, primeRate: 2500, primeGrowth: null },
  { year: "2017", entryRate: 1100, primeRate: 3000, primeGrowth: 20.0 },
  { year: "2018", entryRate: 1300, primeRate: 3400, primeGrowth: 13.33 },
  { year: "2019", entryRate: 1600, primeRate: 4000, primeGrowth: 17.65 },
  { year: "2020", entryRate: 1800, primeRate: 4500, primeGrowth: 12.5 },
  { year: "2021", entryRate: 2300, primeRate: 6000, primeGrowth: 33.33 },
  { year: "2022", entryRate: 2800, primeRate: 7000, primeGrowth: 16.67 },
  { year: "2023", entryRate: 3300, primeRate: 8000, primeGrowth: 14.29 },
  { year: "2024", entryRate: 3600, primeRate: 9000, primeGrowth: 12.5 },
  { year: "2025", entryRate: 4100, primeRate: 10500, primeGrowth: 16.67 },
  { year: "2026", entryRate: 4700, primeRate: 15000, primeGrowth: 42.86 },
];

const ROI_ASSETS = [
  {
    name: "Fixed Deposit",
    pct: 65,
    barColor: "bg-gray-400",
    textColor: "text-gray-600",
    sub: "10-year average",
  },
  {
    name: "Gold",
    pct: 140,
    barColor: "bg-amber-600",
    textColor: "text-amber-700",
    sub: "10-year average",
  },
  {
    name: "Mutual Funds",
    pct: 170,
    barColor: "bg-teal-600",
    textColor: "text-teal-700",
    sub: "10-year average",
  },
  {
    name: "Nifty 50",
    pct: 185,
    barColor: "bg-blue-700",
    textColor: "text-blue-700",
    sub: "10-year average",
  },
  {
    name: "Dholera Land",
    pct: 775,
    barColor: "bg-gradient-to-r from-[#043927] via-[#0b5a3e] to-[#C9A45C]",
    textColor: "text-[#043927]",
    sub: "TP-2 Activation Zone",
    winner: true,
  },
];

const ROI_CALLOUTS = [
  {
    name: "Fixed Deposit",
    pct: "~65%",
    note: "10-year average",
    color: "text-gray-600",
    icon: Landmark,
    winner: false,
  },
  {
    name: "Gold",
    pct: "~140%",
    note: "10-year average",
    color: "text-amber-700",
    icon: Coins,
    winner: false,
  },
  {
    name: "Nifty 50",
    pct: "~185%",
    note: "10-year average",
    color: "text-blue-700",
    icon: TrendingUp,
    winner: false,
  },
  {
    name: "Dholera Land",
    pct: "~775%",
    note: "TP-2 Activation Zone",
    color: "text-[#C9A45C]",
    icon: Building2,
    winner: true,
  },
];

interface Milestone {
  year: string;
  title: string;
  subtitle: string;
  badge?: {
    label: string;
    tone: "done" | "now" | "coming";
  };
  big?: boolean;
}

const MILESTONES: Milestone[] = [
  {
    year: "2009",
    title: "Gujarat SIR Act Passed",
    subtitle:
      "Legal foundation laid for India's first Greenfield Smart City",
  },
  {
    year: "2012",
    title: "DMIC Corridor Announced",
    subtitle:
      "Delhi–Mumbai Industrial Corridor officially maps Dholera as a node",
  },
  {
    year: "2016",
    title: "DICDL Formed",
    subtitle:
      "Dholera Industrial City Development Ltd. established — execution begins",
  },
  {
    year: "2020",
    title: "Phase 1 Infrastructure Complete",
    subtitle:
      "All roads, underground utilities, water supply, power in TP-2 — 100% done",
  },
  {
    year: "2022",
    title: "ABCD Building Goes Live",
    subtitle:
      "India's first Smart City Command Centre becomes operational",
  },
  {
    year: "2023",
    title: "Tata Semiconductor Plant — ₹91,000 Cr",
    subtitle:
      "India's first chip fab announced at Dholera, partnered with Intel & ASML",
  },
  {
    year: "2024",
    title: "Airport Phase 1 Complete",
    subtitle:
      "Dholera International Airport — runway & terminal construction confirmed complete",
    badge: { label: "Done", tone: "done" },
    big: true,
  },
  {
    year: "2025",
    title: "PM Modi Inaugurates Expressway",
    subtitle:
      "Ahmedabad–Dholera 6-lane expressway officially opened. Travel time: 40 min",
    badge: { label: "Done", tone: "done" },
    big: true,
  },
  {
    year: "2026",
    title: "Tata Plant Under Construction + Rail Approved",
    subtitle:
      "₹20,667 Cr semi-high-speed rail corridor approved. Semiconductor fab active. L&T AI data centre MoU signed",
    badge: { label: "Now", tone: "now" },
    big: true,
  },
  {
    year: "2027–30",
    title: "First Flights + Rail + Semiconductor Production",
    subtitle:
      "Airport first commercial flights expected. Rail corridor begins. Tata chips roll out. Population influx begins.",
    badge: { label: "Coming", tone: "coming" },
  },
];

export default function DholeraGrowthSection() {
  const headerRef = useRef<HTMLDivElement | null>(null);
  const chartsRef = useRef<HTMLDivElement | null>(null);
  const yoyChartRef = useRef<HTMLDivElement | null>(null);
  const calloutsRef = useRef<HTMLDivElement | null>(null);
  const timelineHeaderRef = useRef<HTMLDivElement | null>(null);
  const timelineRef = useRef<HTMLDivElement | null>(null);
  const milestoneRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [headerInView, setHeaderInView] = useState(false);
  const [chartsInView, setChartsInView] = useState(false);
  const [yoyInView, setYoyInView] = useState(false);
  const [calloutsInView, setCalloutsInView] = useState(false);
  const [timelineHeaderInView, setTimelineHeaderInView] = useState(false);
  const [timelineProgress, setTimelineProgress] = useState(0);
  const [revealedMilestones, setRevealedMilestones] = useState<boolean[]>(() =>
    Array.from({ length: MILESTONES.length }, () => false)
  );
  const [hoveredIdx, setHoveredIdx] = useState<number>(PRICE_TREND.length - 1);
  const [hoveredPhaseIdx, setHoveredPhaseIdx] = useState<number>(
    PHASE_2_PLOTTED_DATA.length - 1
  );
  const [showPhaseTable, setShowPhaseTable] = useState(false);

  // Bidirectional reveal helper for every section block (animates on scroll down & up)
  useEffect(() => {
    const targets: {
      el: HTMLElement | null;
      setVisible: (visible: boolean) => void;
    }[] = [
      { el: headerRef.current, setVisible: setHeaderInView },
      { el: chartsRef.current, setVisible: setChartsInView },
      { el: yoyChartRef.current, setVisible: setYoyInView },
      { el: calloutsRef.current, setVisible: setCalloutsInView },
      { el: timelineHeaderRef.current, setVisible: setTimelineHeaderInView },
    ];

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const match = targets.find((t) => t.el === entry.target);
          if (match) {
            match.setVisible(entry.isIntersecting);
          }
        }
      },
      { threshold: 0.1, rootMargin: "-4% 0px -6% 0px" }
    );

    for (const target of targets) {
      if (target.el) observer.observe(target.el);
    }

    return () => observer.disconnect();
  }, []);

  // Bidirectional per-milestone smooth scroll-reveal observer (animates on scroll down & up)
  useEffect(() => {
    const nodes = milestoneRefs.current.filter(
      (node): node is HTMLDivElement => node !== null
    );
    if (nodes.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        setRevealedMilestones((prev) => {
          let changed = false;
          const next = [...prev];
          for (const entry of entries) {
            const idxAttr = entry.target.getAttribute("data-milestone-idx");
            const idx = idxAttr ? Number(idxAttr) : -1;
            if (idx >= 0 && next[idx] !== entry.isIntersecting) {
              next[idx] = entry.isIntersecting;
              changed = true;
            }
          }
          return changed ? next : prev;
        });
      },
      { threshold: 0.12, rootMargin: "-4% 0px -6% 0px" }
    );

    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  // Smooth scroll-linked center progress line drawing
  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      rafId = 0;
      const el = timelineRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      if (rect.height <= 0) return;

      const focalY = window.innerHeight * 0.68;
      const raw = (focalY - rect.top) / rect.height;
      const clamped = Math.max(0, Math.min(1, raw));
      setTimelineProgress(clamped);
    };

    const scheduleUpdate = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    updateProgress();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  // SVG Price Chart coordinates
  const svgW = 540;
  const svgH = 250;
  const padL = 48;
  const padR = 20;
  const padT = 26;
  const padB = 34;
  const plotW = svgW - padL - padR;
  const plotH = svgH - padT - padB;
  const maxPrice = 1650;

  const coords = PRICE_TREND.map((pt, index) => {
    const x = padL + (index / (PRICE_TREND.length - 1)) * plotW;
    const y = padT + plotH - (pt.price / maxPrice) * plotH;
    return { ...pt, x, y };
  });

  const linePath = coords
    .map((c, idx) => `${idx === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
    .join(" ");

  const areaPath = `${linePath} L${coords[coords.length - 1].x.toFixed(1)},${(
    padT + plotH
  ).toFixed(1)} L${coords[0].x.toFixed(1)},${(padT + plotH).toFixed(1)} Z`;

  const activePoint = coords[hoveredIdx] ?? coords[coords.length - 1];

  return (
    <section
      aria-labelledby="dholera-growth-heading"
      className="relative overflow-hidden bg-[#f7f5ef] py-16 sm:py-20 lg:py-24"
    >
      {/* Subtle Ambient Accents */}
      <div className="pointer-events-none absolute -left-24 top-16 h-72 w-72 rounded-full bg-[#043927]/8 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-24 h-80 w-80 rounded-full bg-[#C9A45C]/15 blur-3xl" />

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8 lg:px-12">
        {/* SECTION HEADER */}
        <div
          ref={headerRef}
          className={`mx-auto mb-12 max-w-3xl text-center transition-all duration-700 ease-out will-change-transform motion-reduce:transform-none motion-reduce:transition-none ${
            headerInView
              ? "translate-y-0 opacity-100"
              : "translate-y-6 opacity-0"
          }`}
        >
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-[#043927]/15 bg-white px-4 py-1.5 text-xs font-bold uppercase tracking-[0.22em] text-[#a17d37] shadow-xs">
            <span className="h-2 w-2 rounded-full bg-[#C9A45C]" />
            Proven Track Record
          </div>

          <h2
            id="dholera-growth-heading"
            className="text-3xl font-black tracking-tight text-[#043927] sm:text-4xl lg:text-5xl"
          >
            Dholera Land Has Grown{" "}
            <span className="text-[#b2965d]">8x Since 2015</span>
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-7 text-gray-600 sm:text-base">
            Every major infrastructure milestone has pushed prices higher. See
            why analysts call it India&apos;s most underleveraged land
            investment.
          </p>
        </div>

        {/* CHARTS GRID */}
        <div ref={chartsRef} className="grid gap-6 lg:grid-cols-2">
          {/* CHART 1: LAND PRICE TREND */}
          <div
            className={`rounded-3xl border border-[#043927]/12 bg-white p-6 shadow-sm transition-all duration-700 ease-out will-change-transform sm:p-7 motion-reduce:transform-none motion-reduce:transition-none ${
              chartsInView
                ? "translate-x-0 translate-y-0 opacity-100"
                : "translate-y-6 opacity-0 lg:-translate-x-6"
            }`}
          >
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div>
                <h3 className="flex items-center gap-2 text-lg font-bold text-[#043927]">
                  <TrendingUp size={18} className="text-[#C9A45C]" />
                  Land Price Trend (₹ / sq ft)
                </h3>
                <p className="mt-1 text-xs text-gray-500">
                  Dholera SIR Activation Area (TP 2A &amp; TP 4A) · 2015 – 2026
                </p>
              </div>

              <div className="rounded-xl border border-[#C9A45C]/40 bg-[#f7f5ef] px-3 py-1.5 text-right">
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#a17d37]">
                  {activePoint.year}
                </p>
                <p className="text-sm font-bold text-[#043927]">
                  ₹{activePoint.price.toLocaleString("en-IN")}/sq ft
                </p>
              </div>
            </div>

            <div className="relative w-full">
              <svg
                viewBox={`0 0 ${svgW} ${svgH}`}
                className="h-auto w-full overflow-visible"
              >
                <defs>
                  <linearGradient id="priceAreaGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#043927" stopOpacity="0.28" />
                    <stop offset="100%" stopColor="#C9A45C" stopOpacity="0.02" />
                  </linearGradient>
                </defs>

                {/* Horizontal Grid Lines & Y Labels */}
                {[0, 400, 800, 1200, 1600].map((val) => {
                  const y = padT + plotH - (val / maxPrice) * plotH;
                  return (
                    <g key={val}>
                      <line
                        x1={padL}
                        y1={y}
                        x2={svgW - padR}
                        y2={y}
                        stroke="#e5e7eb"
                        strokeDasharray="3 3"
                      />
                      <text
                        x={padL - 8}
                        y={y + 4}
                        textAnchor="end"
                        fontSize="10"
                        fill="#6b7280"
                      >
                        ₹{val}
                      </text>
                    </g>
                  );
                })}

                {/* Area Fill */}
                <path
                  d={areaPath}
                  fill="url(#priceAreaGrad)"
                  className="transition-opacity duration-1000 ease-out"
                  style={{ opacity: chartsInView ? 1 : 0 }}
                />

                {/* Animated Self-Drawing Trend Line */}
                <path
                  d={linePath}
                  fill="none"
                  stroke="#043927"
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="900"
                  strokeDashoffset={chartsInView ? 0 : 900}
                  className="transition-[stroke-dashoffset] duration-[1200ms] ease-out motion-reduce:transition-none"
                />

                {/* Vertical Active Guide Line */}
                <line
                  x1={activePoint.x}
                  y1={padT}
                  x2={activePoint.x}
                  y2={padT + plotH}
                  stroke="#C9A45C"
                  strokeWidth="1.2"
                  strokeDasharray="3 3"
                />

                {/* Interactive Data Points */}
                {coords.map((c, index) => {
                  const isActive = index === hoveredIdx;
                  return (
                    <g
                      key={c.year}
                      className="cursor-pointer"
                      onMouseEnter={() => setHoveredIdx(index)}
                      onClick={() => setHoveredIdx(index)}
                    >
                      <text
                        x={c.x}
                        y={svgH - 10}
                        textAnchor="middle"
                        fontSize="10"
                        fontWeight={isActive ? "700" : "500"}
                        fill={isActive ? "#043927" : "#6b7280"}
                      >
                        {c.year}
                      </text>
                      <circle cx={c.x} cy={c.y} r="14" fill="transparent" />
                      <circle
                        cx={c.x}
                        cy={c.y}
                        r={isActive ? 6.5 : 4.5}
                        fill={isActive ? "#C9A45C" : "#043927"}
                        stroke="#ffffff"
                        strokeWidth="2"
                      />
                    </g>
                  );
                })}
              </svg>
            </div>

            <p className="mt-2 text-center text-xs text-gray-500">
              Milestone highlight:{" "}
              <span className="font-semibold text-[#043927]">
                {activePoint.note}
              </span>{" "}
              (hover points to inspect)
            </p>
          </div>

          {/* CHART 2: 10-YEAR ROI VS OTHER ASSETS */}
          <div
            className={`flex flex-col justify-between rounded-3xl border border-[#043927]/12 bg-white p-6 shadow-sm transition-all duration-700 ease-out will-change-transform sm:p-7 motion-reduce:transform-none motion-reduce:transition-none ${
              chartsInView
                ? "translate-x-0 translate-y-0 opacity-100"
                : "translate-y-6 opacity-0 lg:translate-x-6"
            }`}
          >
            <div>
              <h3 className="flex items-center gap-2 text-lg font-bold text-[#043927]">
                <BarChart3 size={18} className="text-[#C9A45C]" />
                10-Year ROI vs Other Assets
              </h3>
              <p className="mt-1 text-xs text-gray-500">
                Dholera Land vs FD · Gold · Nifty 50 · Mutual Funds (2015–2025)
              </p>
            </div>

            <div className="my-6 space-y-4">
              {ROI_ASSETS.map((asset, idx) => {
                const widthPct = chartsInView
                  ? `${Math.max(8, Math.round((asset.pct / 800) * 100))}%`
                  : "4%";

                return (
                  <div key={asset.name}>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span
                        className={`font-semibold ${
                          asset.winner ? "text-[#043927]" : "text-gray-700"
                        }`}
                      >
                        {asset.name}
                        {asset.winner && (
                          <span className="ml-2 rounded-full bg-[#C9A45C]/25 px-2 py-0.5 text-[10px] font-bold text-[#8a6520]">
                            8x Growth
                          </span>
                        )}
                      </span>
                      <span className={`font-bold ${asset.textColor}`}>
                        ~{asset.pct}%
                      </span>
                    </div>

                    <div className="h-3.5 w-full overflow-hidden rounded-full bg-gray-100">
                      <div
                        className={`h-full rounded-full transition-all duration-1000 ease-out ${asset.barColor}`}
                        style={{
                          width: widthPct,
                          transitionDelay: `${idx * 90}ms`,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <p className="text-xs text-gray-500">
              Historical comparative asset returns indexed over 10 years
              (2015–2025).
            </p>
          </div>
        </div>

        {/* CHART 3: PHASE 2 — PLOTTED DEVELOPMENT (2016–2026) */}
        <div
          ref={yoyChartRef}
          className={`mt-6 rounded-3xl border border-[#043927]/12 bg-white p-6 shadow-sm transition-all duration-700 ease-out will-change-transform sm:p-8 motion-reduce:transform-none motion-reduce:transition-none ${
            yoyInView
              ? "translate-y-0 opacity-100"
              : "translate-y-8 opacity-0"
          }`}
        >
          {(() => {
            const activePhase =
              PHASE_2_PLOTTED_DATA[hoveredPhaseIdx] ??
              PHASE_2_PLOTTED_DATA[PHASE_2_PLOTTED_DATA.length - 1];
            const chartW = 920;
            const plotLeft = 60;
            const plotRight = 860;
            const plotTop = 28;
            const plotBottom = 248;
            const maxRate = 16000;
            const maxGrowth = 50;
            const maxH = plotBottom - plotTop;
            const slotW =
              (plotRight - plotLeft) / PHASE_2_PLOTTED_DATA.length;

            const growthPts = PHASE_2_PLOTTED_DATA.map((d, idx) => {
              const cx = plotLeft + idx * slotW + slotW / 2;
              if (d.primeGrowth === null) return null;
              const cy = plotBottom - (d.primeGrowth / maxGrowth) * maxH;
              return { cx, cy, year: d.year, growth: d.primeGrowth, idx };
            }).filter(
              (
                pt
              ): pt is {
                cx: number;
                cy: number;
                year: string;
                growth: number;
                idx: number;
              } => pt !== null
            );

            const growthLinePath = growthPts
              .map(
                (pt, i) =>
                  `${i === 0 ? "M" : "L"}${pt.cx.toFixed(1)},${pt.cy.toFixed(1)}`
              )
              .join(" ");

            return (
              <>
                <div className="mb-6 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
                  <div>
                    <h3 className="flex items-center gap-2 text-lg font-bold text-[#043927] sm:text-xl">
                      <BarChart3 size={19} className="text-[#C9A45C]" />
                      Phase 2 — Plotted Development (2016–2026)
                    </h3>
                    <p className="mt-1 text-xs text-gray-500">
                      Entry-level rate vs. Prime rate appreciation &amp; Prime
                      annual growth (%)
                    </p>
                  </div>

                  {/* Interactive Year Readout Strip */}
                  <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-[#C9A45C]/40 bg-[#f7f5ef] px-4 py-2.5 text-xs">
                    <div className="pr-2 font-black text-[#043927] text-sm">
                      {activePhase.year}
                    </div>
                    <div className="h-6 w-px bg-[#C9A45C]/40" />
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-gray-500">
                        Entry-level rate
                      </span>
                      <span className="font-bold text-[#043927]">
                        ₹{activePhase.entryRate.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="h-6 w-px bg-[#C9A45C]/40" />
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-gray-500">
                        Prime rate
                      </span>
                      <span className="font-bold text-[#9a7226]">
                        ₹{activePhase.primeRate.toLocaleString("en-IN")}
                      </span>
                    </div>
                    <div className="h-6 w-px bg-[#C9A45C]/40" />
                    <div>
                      <span className="block text-[10px] uppercase tracking-wider text-gray-500">
                        Prime growth
                      </span>
                      <span className="font-bold text-rose-700">
                        {activePhase.primeGrowth !== null
                          ? `+${activePhase.primeGrowth.toFixed(2)}%`
                          : "—"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Legend + Table Toggle */}
                <div className="mb-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex flex-wrap items-center gap-4">
                    <span className="inline-flex items-center gap-1.5 font-medium text-gray-700">
                      <span className="h-3 w-3 rounded-xs bg-[#043927]" />
                      Entry-level rate (₹)
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-gray-700">
                      <span className="h-3 w-3 rounded-xs bg-[#C9A45C]" />
                      Prime rate (₹)
                    </span>
                    <span className="inline-flex items-center gap-1.5 font-medium text-gray-700">
                      <span className="h-0.5 w-4 bg-rose-600" />
                      Prime annual growth (%)
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowPhaseTable((prev) => !prev)}
                    className="rounded-full border border-[#043927]/20 bg-[#f7f5ef] px-3.5 py-1 text-[11px] font-semibold text-[#043927] transition hover:border-[#C9A45C] hover:bg-[#043927] hover:text-white"
                  >
                    {showPhaseTable ? "Hide Data Table" : "View Data Table"}
                  </button>
                </div>

                {/* Merged Dual-Axis SVG Chart */}
                <div className="w-full overflow-x-auto">
                  <svg
                    viewBox={`0 0 ${chartW} 282`}
                    className="min-w-[640px] h-auto w-full overflow-visible"
                    role="img"
                    aria-label="Phase 2 Plotted Development 2016 to 2026 Entry-level rate, Prime rate, and Prime annual growth chart"
                  >
                    <defs>
                      <linearGradient
                        id="yoyBarEmerald"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#147e54" />
                        <stop offset="100%" stopColor="#043927" />
                      </linearGradient>
                      <linearGradient
                        id="yoyBarGold"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop offset="0%" stopColor="#fde047" />
                        <stop offset="45%" stopColor="#C9A45C" />
                        <stop offset="100%" stopColor="#9a7226" />
                      </linearGradient>
                    </defs>

                    {/* Left Y-Axis (Rate ₹) & Right Y-Axis (Growth %) Gridlines */}
                    {[0, 4000, 8000, 12000, 16000].map((val, gridIdx) => {
                      const y = plotBottom - (val / maxRate) * maxH;
                      const pctLabel = gridIdx * 12.5;
                      return (
                        <g key={val}>
                          <line
                            x1={plotLeft}
                            y1={y}
                            x2={plotRight}
                            y2={y}
                            stroke={val === 0 ? "#cbd5e1" : "#e5e7eb"}
                            strokeDasharray={val === 0 ? undefined : "4 4"}
                          />
                          <text
                            x={plotLeft - 8}
                            y={y + 4}
                            textAnchor="end"
                            fontSize="10.5"
                            fill="#6b7280"
                          >
                            ₹{val.toLocaleString("en-IN")}
                          </text>
                          <text
                            x={plotRight + 8}
                            y={y + 4}
                            textAnchor="start"
                            fontSize="10.5"
                            fill="#be123c"
                          >
                            {pctLabel % 1 === 0
                              ? `${pctLabel}%`
                              : `${pctLabel.toFixed(1)}%`}
                          </text>
                        </g>
                      );
                    })}

                    {/* Grouped Bars (Entry-level & Prime rate per year) */}
                    {PHASE_2_PLOTTED_DATA.map((item, idx) => {
                      const groupCenterX = plotLeft + idx * slotW + slotW / 2;
                      const barW = Math.min(22, slotW * 0.3);
                      const gap = 4;
                      const entryX = groupCenterX - barW - gap / 2;
                      const primeX = groupCenterX + gap / 2;

                      const entryH = yoyInView
                        ? Math.max(4, (item.entryRate / maxRate) * maxH)
                        : 0;
                      const primeH = yoyInView
                        ? Math.max(6, (item.primeRate / maxRate) * maxH)
                        : 0;

                      const entryY = plotBottom - entryH;
                      const primeY = plotBottom - primeH;
                      const isSelected = hoveredPhaseIdx === idx;

                      return (
                        <g
                          key={item.year}
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredPhaseIdx(idx)}
                          onClick={() => setHoveredPhaseIdx(idx)}
                        >
                          {/* Hover Column Highlight */}
                          {isSelected && (
                            <rect
                              x={plotLeft + idx * slotW + 4}
                              y={plotTop - 8}
                              width={slotW - 8}
                              height={maxH + 38}
                              rx="10"
                              fill="rgba(201, 164, 92, 0.1)"
                            />
                          )}

                          {/* Full Hitbox */}
                          <rect
                            x={plotLeft + idx * slotW}
                            y={plotTop - 8}
                            width={slotW}
                            height={maxH + 40}
                            fill="transparent"
                          />

                          {/* Entry-Level Bar */}
                          <rect
                            x={entryX}
                            y={entryY}
                            width={barW}
                            height={entryH}
                            rx="5"
                            fill="url(#yoyBarEmerald)"
                            style={{
                              transition: `y 750ms cubic-bezier(0.22, 1, 0.36, 1) ${
                                idx * 55
                              }ms, height 750ms cubic-bezier(0.22, 1, 0.36, 1) ${
                                idx * 55
                              }ms`,
                            }}
                          />

                          {/* Prime Rate Bar */}
                          <rect
                            x={primeX}
                            y={primeY}
                            width={barW}
                            height={primeH}
                            rx="5"
                            fill="url(#yoyBarGold)"
                            style={{
                              transition: `y 750ms cubic-bezier(0.22, 1, 0.36, 1) ${
                                idx * 55 + 40
                              }ms, height 750ms cubic-bezier(0.22, 1, 0.36, 1) ${
                                idx * 55 + 40
                              }ms`,
                            }}
                          />

                          {/* Year Label */}
                          <text
                            x={groupCenterX}
                            y={270}
                            textAnchor="middle"
                            fontSize="11.5"
                            fontWeight={isSelected ? "800" : "600"}
                            fill={isSelected ? "#043927" : "#4b5563"}
                          >
                            {item.year}
                          </text>
                        </g>
                      );
                    })}

                    {/* Prime Annual Growth Trend Line */}
                    <path
                      d={growthLinePath}
                      fill="none"
                      stroke="#e11d48"
                      strokeWidth="2.6"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeDasharray="1100"
                      strokeDashoffset={yoyInView ? 0 : 1100}
                      className="pointer-events-none transition-[stroke-dashoffset] duration-[1200ms] ease-out motion-reduce:transition-none"
                    />

                    {/* Prime Growth Nodes & Value Labels */}
                    {growthPts.map((pt) => {
                      const isSelected = hoveredPhaseIdx === pt.idx;
                      return (
                        <g
                          key={pt.year}
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredPhaseIdx(pt.idx)}
                          onClick={() => setHoveredPhaseIdx(pt.idx)}
                        >
                          <circle
                            cx={pt.cx}
                            cy={pt.cy}
                            r={isSelected ? 6 : 4.2}
                            fill={isSelected ? "#be123c" : "#ffffff"}
                            stroke="#e11d48"
                            strokeWidth="2.2"
                            style={{
                              opacity: yoyInView ? 1 : 0,
                              transition: "opacity 450ms ease 350ms",
                            }}
                          />
                          <text
                            x={pt.cx}
                            y={Math.max(14, pt.cy - 10)}
                            textAnchor="middle"
                            fontSize="10"
                            fontWeight="700"
                            fill="#9f1239"
                            style={{
                              opacity: yoyInView ? 1 : 0,
                              transition: "opacity 450ms ease 400ms",
                            }}
                          >
                            {pt.growth.toFixed(2)}%
                          </text>
                        </g>
                      );
                    })}
                  </svg>
                </div>

                {/* Optional Collapsible Exact Reference Table */}
                {showPhaseTable && (
                  <div className="mt-6 overflow-x-auto rounded-2xl border border-gray-200">
                    <table className="w-full min-w-[520px] text-left text-xs">
                      <thead className="bg-[#043927] text-white">
                        <tr>
                          <th className="px-4 py-3 font-semibold">Year</th>
                          <th className="px-4 py-3 font-semibold">
                            Entry-level rate
                          </th>
                          <th className="px-4 py-3 font-semibold">Prime rate</th>
                          <th className="px-4 py-3 font-semibold">
                            Prime annual growth
                          </th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 bg-white">
                        {PHASE_2_PLOTTED_DATA.map((row, idx) => (
                          <tr
                            key={row.year}
                            onMouseEnter={() => setHoveredPhaseIdx(idx)}
                            className={`transition ${
                              hoveredPhaseIdx === idx
                                ? "bg-[#f7f5ef]"
                                : "hover:bg-gray-50"
                            }`}
                          >
                            <td className="px-4 py-2.5 font-bold text-[#043927]">
                              {row.year}
                            </td>
                            <td className="px-4 py-2.5 font-medium text-gray-800">
                              ₹{row.entryRate.toLocaleString("en-IN")}
                            </td>
                            <td className="px-4 py-2.5 font-semibold text-[#9a7226]">
                              ₹{row.primeRate.toLocaleString("en-IN")}
                            </td>
                            <td className="px-4 py-2.5 font-semibold text-rose-700">
                              {row.primeGrowth !== null
                                ? `${row.primeGrowth.toFixed(2)}%`
                                : "—"}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </>
            );
          })()}
        </div>

        {/* 4 ROI CALLOUT BOXES */}
        <div
          ref={calloutsRef}
          className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4"
        >
          {ROI_CALLOUTS.map((box, idx) => {
            const Icon = box.icon;
            return (
              <div
                key={box.name}
                style={{ transitionDelay: `${idx * 90}ms` }}
                className={`rounded-2xl border p-5 text-center transition-all duration-700 ease-out will-change-transform hover:-translate-y-1 motion-reduce:transform-none motion-reduce:transition-none ${
                  box.winner
                    ? "border-[#C9A45C] bg-[#043927] text-white shadow-lg"
                    : "border-[#043927]/10 bg-white text-[#111111] shadow-xs"
                } ${
                  calloutsInView
                    ? "translate-y-0 scale-100 opacity-100"
                    : "translate-y-6 scale-95 opacity-0"
                }`}
              >
                <div
                  className={`mx-auto mb-3 flex h-11 w-11 items-center justify-center rounded-xl ${
                    box.winner
                      ? "bg-[#C9A45C] text-[#043927]"
                      : "bg-[#f7f5ef] text-[#043927]"
                  }`}
                >
                  <Icon size={20} />
                </div>

                <p
                  className={`text-sm font-semibold ${
                    box.winner ? "text-white/90" : "text-gray-700"
                  }`}
                >
                  {box.name}
                </p>

                <p className={`mt-1 text-3xl font-extrabold ${box.color}`}>
                  {box.pct}
                </p>

                <p
                  className={`mt-1 text-xs ${
                    box.winner ? "text-white/70" : "text-gray-500"
                  }`}
                >
                  {box.note}
                </p>
              </div>
            );
          })}
        </div>

        {/* KEY MILESTONES TIMELINE */}
        <div className="mt-14 rounded-3xl border border-[#043927]/12 bg-white p-6 shadow-sm sm:p-10 lg:p-12">
          <div
            ref={timelineHeaderRef}
            className={`mx-auto mb-12 max-w-2xl text-center transition-all duration-700 ease-out will-change-transform motion-reduce:transform-none motion-reduce:transition-none ${
              timelineHeaderInView
                ? "translate-y-0 opacity-100"
                : "translate-y-6 opacity-0"
            }`}
          >
            <h3 className="text-2xl font-bold text-[#043927] sm:text-3xl">
              The Dholera Story — Key Milestones
            </h3>
            <p className="mt-2 text-sm text-gray-500">
              Every milestone below has driven land prices higher. More are
              coming.
            </p>
          </div>

          <div ref={timelineRef} className="relative mx-auto max-w-5xl">
            {/* Center Vertical Timeline Track (Desktop) / Left Track (Mobile) */}
            <div className="absolute bottom-0 left-4 top-0 w-0.5 bg-gray-200 md:left-1/2 md:-translate-x-1/2">
              <div
                className="h-full w-full origin-top bg-gradient-to-b from-[#043927] via-[#b2965d] to-[#C9A45C] transition-transform duration-150 ease-out will-change-transform motion-reduce:transition-none"
                style={{ transform: `scaleY(${timelineProgress})` }}
              />
              {timelineProgress > 0.02 && timelineProgress < 0.99 && (
                <span
                  className="pointer-events-none absolute left-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#C9A45C] shadow-[0_0_12px_rgba(201,164,92,0.95)] ring-4 ring-[#C9A45C]/25 transition-[top] duration-150 ease-out"
                  style={{ top: `${timelineProgress * 100}%` }}
                />
              )}
            </div>

            <div className="space-y-8">
              {MILESTONES.map((item, idx) => {
                const isLeft = idx % 2 === 0;
                const isRevealed = revealedMilestones[idx];

                const badgeNode = item.badge && (
                  <span
                    className={`mb-2 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                      item.badge.tone === "done"
                        ? "bg-emerald-100 text-emerald-800"
                        : item.badge.tone === "now"
                        ? "bg-[#C9A45C]/25 text-[#8a6520]"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {item.badge.tone === "done" && <CheckCircle2 size={11} />}
                    {item.badge.tone === "now" && <Flame size={11} />}
                    {item.badge.tone === "coming" && <Clock size={11} />}
                    {item.badge.label}
                  </span>
                );

                const cardContent = (
                  <div
                    className={`rounded-2xl border p-5 transition-all duration-700 ease-out will-change-transform hover:border-[#C9A45C] hover:shadow-md motion-reduce:transform-none motion-reduce:transition-none ${
                      item.badge?.tone === "now"
                        ? "border-[#C9A45C] bg-[#f7f5ef]"
                        : "border-gray-200 bg-[#fafaf8]"
                    } ${
                      isRevealed
                        ? "translate-x-0 translate-y-0 opacity-100"
                        : isLeft
                        ? "translate-y-4 opacity-0 md:-translate-x-6"
                        : "translate-y-4 opacity-0 md:translate-x-6"
                    }`}
                  >
                    {badgeNode}
                    <div className="text-xl font-black text-[#b2965d]">
                      {item.year}
                    </div>
                    <h4 className="mt-1 text-base font-bold text-[#043927]">
                      {item.title}
                    </h4>
                    <p className="mt-1.5 text-xs leading-relaxed text-gray-600 sm:text-sm">
                      {item.subtitle}
                    </p>
                  </div>
                );

                return (
                  <div
                    key={item.year}
                    ref={(el) => {
                      milestoneRefs.current[idx] = el;
                    }}
                    data-milestone-idx={idx}
                    className="relative grid grid-cols-[32px_1fr] items-center gap-4 md:grid-cols-[1fr_48px_1fr] md:gap-0"
                  >
                    {/* Desktop Left Side */}
                    <div className="hidden pr-8 md:block">
                      {isLeft && cardContent}
                    </div>

                    {/* Timeline Center Dot */}
                    <div className="relative z-10 flex justify-center">
                      <span
                        className={`flex items-center justify-center rounded-full border-4 border-white shadow transition-all duration-500 ease-out ${
                          item.big
                            ? "h-6 w-6 bg-[#C9A45C] ring-4 ring-[#C9A45C]/30"
                            : "h-4 w-4 bg-[#043927]"
                        } ${
                          isRevealed
                            ? "scale-100 opacity-100"
                            : "scale-50 opacity-40"
                        }`}
                      />
                    </div>

                    {/* Mobile Always / Desktop Right Side */}
                    <div className="md:pl-8">
                      <div className="md:hidden">{cardContent}</div>
                      <div className="hidden md:block">
                        {!isLeft && cardContent}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
