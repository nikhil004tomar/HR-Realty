"use client";

import Link from "next/link";
import { Inter } from "next/font/google";
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Crosshair,
  Download,
  FileText,
  FileUp,
  Layers,
  Lock,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Undo2,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

import API_URL from "@/lib/api";
import { getToken } from "@/lib/auth";
import { getImageUrl } from "@/lib/projects";

import {
  DEFAULT_PLAN_HEIGHT,
  DEFAULT_PLAN_WIDTH,
  DEFAULT_STARTER_PLOTS,
  getDefaultMasterplanSvgDataUrl,
  lookupPlotArea,
} from "./plotAreaLookup";
import {
  buildStandaloneLayoutHtml,
  estimatePlotDimensionsFt,
  formatArea,
  getPolygonBounds,
  getPolygonCentroid,
  pointsToSvgString,
  type DetectedPdfPlot,
  type MappedPlot,
  type PlotPoint,
  type PlotStatus,
} from "./types";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const PDFJS_CDN_URL =
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js";
const PDFJS_WORKER_URL =
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";

const ROAD_FRONTAGE_OPTIONS = [
  "7.5m Internal Road",
  "12m Cross Over Road",
  "Main Village Road",
  "18m Arterial Road",
  "Corner Dual Road",
];

interface PdfTextItem {
  str?: string;
  transform: number[];
  width?: number;
  height?: number;
}

interface PdfViewport {
  width: number;
  height: number;
  transform: number[];
}

interface PdfPageProxy {
  getViewport: (opts: { scale: number }) => PdfViewport;
  render: (opts: {
    canvasContext: CanvasRenderingContext2D;
    viewport: PdfViewport;
  }) => { promise: Promise<void> };
  getTextContent: () => Promise<{ items: PdfTextItem[] }>;
}

interface PdfDocumentProxy {
  numPages: number;
  getPage: (pageNumber: number) => Promise<PdfPageProxy>;
}

interface PdfJsLib {
  GlobalWorkerOptions: { workerSrc: string };
  Util: {
    transform: (m1: number[], m2: number[]) => number[];
  };
  getDocument: (src: { data: ArrayBuffer }) => {
    promise: Promise<PdfDocumentProxy>;
  };
}

declare global {
  interface Window {
    pdfjsLib?: PdfJsLib;
  }
}

let pdfJsLoadPromise: Promise<PdfJsLib> | null = null;

function ensurePdfJsLoaded(): Promise<PdfJsLib> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("PDF.js requires a browser environment."));
  }

  if (window.pdfjsLib) {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL;
    return Promise.resolve(window.pdfjsLib);
  }

  if (pdfJsLoadPromise) return pdfJsLoadPromise;

  pdfJsLoadPromise = new Promise<PdfJsLib>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = PDFJS_CDN_URL;
    script.async = true;
    script.onload = () => {
      if (window.pdfjsLib) {
        window.pdfjsLib.GlobalWorkerOptions.workerSrc = PDFJS_WORKER_URL;
        resolve(window.pdfjsLib);
      } else {
        pdfJsLoadPromise = null;
        reject(new Error("Failed to initialize PDF.js library."));
      }
    };
    script.onerror = () => {
      pdfJsLoadPromise = null;
      reject(new Error("Unable to load PDF.js from CDN."));
    };
    document.head.appendChild(script);
  });

  return pdfJsLoadPromise;
}

function getPlotColors(status: PlotStatus, isSelected: boolean) {
  if (isSelected) {
    return {
      fill: "rgba(59, 130, 246, 0.28)",
      stroke: "#3b82f6",
    };
  }
  switch (status) {
    case "Available":
      return {
        fill: "rgba(16, 185, 129, 0.28)",
        stroke: "#10b981",
      };
    case "On Hold":
      return {
        fill: "rgba(245, 158, 11, 0.30)",
        stroke: "#f59e0b",
      };
    case "Sold":
      return {
        fill: "rgba(239, 68, 68, 0.30)",
        stroke: "#ef4444",
      };
  }
}

function getStatusBadgeClasses(status: PlotStatus): string {
  switch (status) {
    case "Available":
      return "border-emerald-500/40 bg-emerald-500/15 text-emerald-300";
    case "On Hold":
      return "border-amber-500/40 bg-amber-500/15 text-amber-300";
    case "Sold":
      return "border-red-500/40 bg-red-500/15 text-red-300";
  }
}

interface ProjectLayoutPlanProps {
  projectId?: number;
  projectTitle: string;
  projectSlug: string;
  mode?: "viewer" | "admin";
}

export default function ProjectLayoutPlan({
  projectId,
  projectTitle,
  projectSlug,
  mode = "viewer",
}: ProjectLayoutPlanProps) {
  const isAdminMode = mode === "admin";

  const defaultPlanUrl = useMemo(
    () => getDefaultMasterplanSvgDataUrl(projectTitle),
    [projectTitle]
  );

  const [planImageUrl, setPlanImageUrl] = useState<string>(defaultPlanUrl);
  const [planSize, setPlanSize] = useState({
    width: DEFAULT_PLAN_WIDTH,
    height: DEFAULT_PLAN_HEIGHT,
  });
  const [plots, setPlots] = useState<MappedPlot[]>(DEFAULT_STARTER_PLOTS);
  const [selectedPlotId, setSelectedPlotId] = useState<string | null>(
    DEFAULT_STARTER_PLOTS[0]?.id ?? null
  );

  // Saved / admin verification state
  const [savingPlan, setSavingPlan] = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [hasVerifiedAdminSession, setHasVerifiedAdminSession] = useState(false);

  // PDF state
  const [pdfDoc, setPdfDoc] = useState<PdfDocumentProxy | null>(null);
  const [pdfFileName, setPdfFileName] = useState<string>("");
  const [pdfPage, setPdfPage] = useState(1);
  const [pdfTotalPages, setPdfTotalPages] = useState(0);
  const [dpiScale, setDpiScale] = useState<2 | 2.5 | 3>(2.5);
  const [pdfRendering, setPdfRendering] = useState(false);
  const [pdfError, setPdfError] = useState("");
  const [detectedPdfPlots, setDetectedPdfPlots] = useState<DetectedPdfPlot[]>(
    []
  );
  const [isDragOver, setIsDragOver] = useState(false);

  // Pan & zoom state
  const stageRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [transform, setTransform] = useState({ scale: 0.72, tx: 24, ty: 24 });
  const [isViewModified, setIsViewModified] = useState(false);
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    originTx: number;
    originTy: number;
    moved: boolean;
  }>({
    active: false,
    startX: 0,
    startY: 0,
    originTx: 0,
    originTy: 0,
    moved: false,
  });

  // Hover tooltip
  const [hoveredPlot, setHoveredPlot] = useState<{
    plot: MappedPlot;
    x: number;
    y: number;
  } | null>(null);

  // Copy feedback
  const [copiedJson, setCopiedJson] = useState(false);

  // 4-Corner Mapper Mode state
  const [mapperMode, setMapperMode] = useState(false);
  const [draftCorners, setDraftCorners] = useState<PlotPoint[]>([]);
  const [cursorPlanPoint, setCursorPlanPoint] = useState<PlotPoint | null>(null);
  const [mapperModalOpen, setMapperModalOpen] = useState(false);
  const [mapperPlotNumber, setMapperPlotNumber] = useState("");
  const [mapperAreaSqYd, setMapperAreaSqYd] = useState("");
  const [mapperFrontage, setMapperFrontage] = useState(
    ROAD_FRONTAGE_OPTIONS[0]
  );
  const [mapperStatus, setMapperStatus] = useState<PlotStatus>("Available");
  const [mapperError, setMapperError] = useState("");

  // Load persisted layout plan (backend API -> localStorage fallback -> starter sample)
  useEffect(() => {
    let active = true;

    async function loadSavedPlan() {
      if (projectId && projectSlug !== "sample-dholera-metro-city") {
        try {
          const response = await fetch(
            `${API_URL}/api/projects/${projectId}/layout-plan`,
            { cache: "no-store" }
          );
          if (response.ok) {
            const data = await response.json();
            if (!active) return;
            if (data?.plan_image_url && Array.isArray(data?.plots)) {
              setPlanImageUrl(getImageUrl(data.plan_image_url));
              setPlanSize({
                width: Number(data.plan_width) || DEFAULT_PLAN_WIDTH,
                height: Number(data.plan_height) || DEFAULT_PLAN_HEIGHT,
              });
              setPlots(data.plots);
              setSelectedPlotId(data.plots[0]?.id ?? null);
              return;
            }
          }
        } catch {
          // Fall back to localStorage/starter plan
        }
      }

      try {
        const raw = window.localStorage.getItem(
          `hr_layout_plan_${projectSlug}`
        );
        if (raw && active) {
          const parsed = JSON.parse(raw);
          if (parsed?.planImageUrl && Array.isArray(parsed?.plots)) {
            setPlanImageUrl(parsed.planImageUrl);
            setPlanSize({
              width: Number(parsed.planWidth) || DEFAULT_PLAN_WIDTH,
              height: Number(parsed.planHeight) || DEFAULT_PLAN_HEIGHT,
            });
            setPlots(parsed.plots);
            setSelectedPlotId(parsed.plots[0]?.id ?? null);
          }
        }
      } catch {
        // Ignore storage errors
      }
    }

    loadSavedPlan();

    return () => {
      active = false;
    };
  }, [projectId, projectSlug]);

  // Quietly verify admin token in viewer mode to show optional "Edit in Admin" link only to verified admins
  useEffect(() => {
    if (isAdminMode || !projectId || projectSlug === "sample-dholera-metro-city") {
      return;
    }

    const token = getToken();
    if (!token) return;

    let active = true;

    async function verifyAdmin() {
      try {
        const res = await fetch(`${API_URL}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });
        if (active && res.ok) {
          setHasVerifiedAdminSession(true);
        }
      } catch {
        // Not an active admin session
      }
    }

    verifyAdmin();

    return () => {
      active = false;
    };
  }, [isAdminMode, projectId, projectSlug]);

  // Fit plan smoothly inside viewport stage
  const fitPlanToStage = useCallback(
    (targetWidth = planSize.width, targetHeight = planSize.height) => {
      const stage = stageRef.current;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const scale =
        Math.min(rect.width / targetWidth, rect.height / targetHeight) * 0.92;
      const tx = (rect.width - targetWidth * scale) / 2;
      const ty = (rect.height - targetHeight * scale) / 2;

      setTransform({ scale, tx, ty });
      setIsViewModified(false);
    },
    [planSize.width, planSize.height]
  );

  useEffect(() => {
    const raf = window.requestAnimationFrame(() => {
      fitPlanToStage(planSize.width, planSize.height);
    });
    const handleResize = () => fitPlanToStage(planSize.width, planSize.height);
    window.addEventListener("resize", handleResize);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener("resize", handleResize);
    };
  }, [fitPlanToStage, planSize.width, planSize.height]);

  // Smooth zoom-to-plot helper
  const zoomToPlot = useCallback((plot: MappedPlot) => {
    const stage = stageRef.current;
    if (!stage) return;
    const rect = stage.getBoundingClientRect();
    const bounds = getPolygonBounds(plot.points);
    const centroid = getPolygonCentroid(plot.points);

    const targetScale = Math.min(
      3.5,
      Math.max(
        1.15,
        Math.min(
          rect.width / Math.max(90, bounds.width),
          rect.height / Math.max(90, bounds.height)
        ) * 0.36
      )
    );

    setTransform({
      scale: targetScale,
      tx: rect.width / 2 - centroid.x * targetScale,
      ty: rect.height / 2 - centroid.y * targetScale,
    });
    setIsViewModified(true);
  }, []);

  // Render a specific PDF page at a given DPI scale and scan text content for plots 1..207
  const renderPdfPage = useCallback(
    async (
      doc: PdfDocumentProxy,
      pageNum: number,
      scaleFactor: 2 | 2.5 | 3,
      rescaleExistingPlots: boolean
    ) => {
      try {
        setPdfRendering(true);
        setPdfError("");

        const pdfjs = await ensurePdfJsLoaded();
        const page = await doc.getPage(pageNum);
        const viewport = page.getViewport({ scale: scaleFactor });

        const canvas = document.createElement("canvas");
        canvas.width = Math.round(viewport.width);
        canvas.height = Math.round(viewport.height);

        const ctx = canvas.getContext("2d");
        if (!ctx) {
          throw new Error("Could not initialize 2D canvas context.");
        }

        await page.render({ canvasContext: ctx, viewport }).promise;
        const dataUrl = canvas.toDataURL("image/png");

        // Scan vector text content for numeric plot labels (1 to 207)
        const textContent = await page.getTextContent();
        const rawMatches: {
          plotNumber: string;
          x: number;
          y: number;
        }[] = [];

        const marginX = viewport.width * 0.03;
        const marginY = viewport.height * 0.03;

        for (const item of textContent.items) {
          const text = (item.str || "").trim();
          if (!/^\d{1,3}$/.test(text)) continue;
          const numeric = Number(text);
          if (numeric < 1 || numeric > 207) continue;

          const txMatrix = pdfjs.Util.transform(
            viewport.transform,
            item.transform
          );
          const x = txMatrix[4];
          const y = txMatrix[5];

          if (
            x < marginX ||
            x > viewport.width - marginX ||
            y < marginY ||
            y > viewport.height - marginY
          ) {
            continue;
          }

          rawMatches.push({
            plotNumber: String(numeric),
            x,
            y,
          });
        }

        // Deduplicate plot numbers keeping first occurrence
        const uniqueMap = new Map<string, { plotNumber: string; x: number; y: number }>();
        for (const m of rawMatches) {
          if (!uniqueMap.has(m.plotNumber)) {
            uniqueMap.set(m.plotNumber, m);
          }
        }
        const uniqueLabels = Array.from(uniqueMap.values());

        // Estimate typical plot box size from nearest-neighbor label spacing
        let boxW = Math.max(46, Math.round(viewport.width * 0.036));
        let boxH = Math.max(46, Math.round(viewport.height * 0.042));

        if (uniqueLabels.length >= 4) {
          const nearestDists: number[] = [];
          for (let i = 0; i < uniqueLabels.length; i++) {
            let best = Infinity;
            for (let j = 0; j < uniqueLabels.length; j++) {
              if (i === j) continue;
              const dx = uniqueLabels[i].x - uniqueLabels[j].x;
              const dy = uniqueLabels[i].y - uniqueLabels[j].y;
              const d = Math.hypot(dx, dy);
              if (d > 14 && d < best) best = d;
            }
            if (Number.isFinite(best)) nearestDists.push(best);
          }
          if (nearestDists.length > 0) {
            nearestDists.sort((a, b) => a - b);
            const medianSpacing =
              nearestDists[Math.floor(nearestDists.length * 0.35)] || 64;
            const clampedBox = Math.max(
              30,
              Math.min(180, Math.round(medianSpacing * 0.84))
            );
            boxW = clampedBox;
            boxH = clampedBox;
          }
        }

        const detected: DetectedPdfPlot[] = uniqueLabels.map((lbl) => ({
          plotNumber: lbl.plotNumber,
          x: lbl.x - boxW / 2,
          y: lbl.y - boxH / 2,
          width: boxW,
          height: boxH,
          areaSqYd: lookupPlotArea(lbl.plotNumber) ?? 150,
        }));

        setDetectedPdfPlots(detected);

        setPlanSize((prevSize) => {
          if (
            rescaleExistingPlots &&
            prevSize.width > 0 &&
            prevSize.height > 0
          ) {
            const rx = canvas.width / prevSize.width;
            const ry = canvas.height / prevSize.height;
            setPlots((prevPlots) =>
              prevPlots.map((p) => ({
                ...p,
                points: p.points.map((pt) => ({
                  x: pt.x * rx,
                  y: pt.y * ry,
                })),
              }))
            );
          }
          return { width: canvas.width, height: canvas.height };
        });

        setPlanImageUrl(dataUrl);
        setPdfPage(pageNum);
        fitPlanToStage(canvas.width, canvas.height);
      } catch (err) {
        console.error("PDF render error:", err);
        setPdfError(
          err instanceof Error
            ? err.message
            : "Unable to render PDF layout plan."
        );
      } finally {
        setPdfRendering(false);
      }
    },
    [fitPlanToStage]
  );

  // Handle file upload (PDF or Image)
  const handlePlanFile = useCallback(
    async (file: File) => {
      setPdfError("");
      const lower = file.name.toLowerCase();

      if (file.type === "application/pdf" || lower.endsWith(".pdf")) {
        try {
          setPdfRendering(true);
          const pdfjs = await ensurePdfJsLoaded();
          const buffer = await file.arrayBuffer();
          const doc = await pdfjs.getDocument({ data: buffer }).promise;

          setPdfDoc(doc);
          setPdfFileName(file.name);
          setPdfTotalPages(doc.numPages);
          setPlots([]);
          setSelectedPlotId(null);
          setDraftCorners([]);

          await renderPdfPage(doc, 1, dpiScale, false);
        } catch (err) {
          console.error("PDF load error:", err);
          setPdfError(
            err instanceof Error
              ? err.message
              : "Could not read the uploaded PDF file."
          );
          setPdfRendering(false);
        }
        return;
      }

      if (file.type.startsWith("image/")) {
        const reader = new FileReader();
        reader.onload = () => {
          const result = String(reader.result || "");
          const img = new window.Image();
          img.onload = () => {
            setPdfDoc(null);
            setPdfFileName(file.name);
            setPdfTotalPages(0);
            setDetectedPdfPlots([]);
            setPlots([]);
            setSelectedPlotId(null);
            setDraftCorners([]);
            setPlanSize({
              width: img.naturalWidth || 1400,
              height: img.naturalHeight || 900,
            });
            setPlanImageUrl(result);
            fitPlanToStage(
              img.naturalWidth || 1400,
              img.naturalHeight || 900
            );
          };
          img.src = result;
        };
        reader.readAsDataURL(file);
        return;
      }

      setPdfError("Please upload a .pdf file or an image (.png, .jpg, .webp).");
    },
    [dpiScale, fitPlanToStage, renderPdfPage]
  );

  // Auto-generate interactive overlays from PDF vector plot numbers
  function handleAutoDetectPlots() {
    if (detectedPdfPlots.length === 0) return;

    const generated: MappedPlot[] = detectedPdfPlots
      .sort((a, b) => Number(a.plotNumber) - Number(b.plotNumber))
      .map((item, idx) => ({
        id: `pdf-plot-${item.plotNumber}-${idx}`,
        plotNumber: item.plotNumber,
        points: [
          { x: item.x, y: item.y },
          { x: item.x + item.width, y: item.y },
          { x: item.x + item.width, y: item.y + item.height },
          { x: item.x, y: item.y + item.height },
        ],
        areaSqYd: item.areaSqYd,
        status: "Available",
        roadFrontage: "7.5m Internal Road",
      }));

    setPlots(generated);
    setSelectedPlotId(generated[0]?.id ?? null);
    if (generated[0]) {
      zoomToPlot(generated[0]);
    }
  }

  // Wheel zoom around cursor
  function handleWheel(event: React.WheelEvent<HTMLDivElement>) {
    event.preventDefault();
    const stage = stageRef.current;
    if (!stage) return;

    const rect = stage.getBoundingClientRect();
    const mx = event.clientX - rect.left;
    const my = event.clientY - rect.top;
    const zoomFactor = event.deltaY < 0 ? 1.14 : 0.88;

    setTransform((prev) => {
      const nextScale = Math.min(6.5, Math.max(0.25, prev.scale * zoomFactor));
      const ratio = nextScale / prev.scale;
      return {
        scale: nextScale,
        tx: mx - (mx - prev.tx) * ratio,
        ty: my - (my - prev.ty) * ratio,
      };
    });
    setIsViewModified(true);
  }

  function screenToPlanPoint(clientX: number, clientY: number): PlotPoint | null {
    const stage = stageRef.current;
    if (!stage) return null;
    const rect = stage.getBoundingClientRect();
    const rawX = (clientX - rect.left - transform.tx) / transform.scale;
    const rawY = (clientY - rect.top - transform.ty) / transform.scale;
    return {
      x: Math.max(0, Math.min(planSize.width, Math.round(rawX * 10) / 10)),
      y: Math.max(0, Math.min(planSize.height, Math.round(rawY * 10) / 10)),
    };
  }

  function handlePointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    dragStateRef.current = {
      active: true,
      startX: event.clientX,
      startY: event.clientY,
      originTx: transform.tx,
      originTy: transform.ty,
      moved: false,
    };
  }

  function handlePointerMove(event: React.PointerEvent<HTMLDivElement>) {
    if (mapperMode) {
      setCursorPlanPoint(screenToPlanPoint(event.clientX, event.clientY));
    }

    const drag = dragStateRef.current;
    if (!drag.active) return;

    const dx = event.clientX - drag.startX;
    const dy = event.clientY - drag.startY;
    if (Math.hypot(dx, dy) > 4) {
      drag.moved = true;
      setTransform((prev) => ({
        ...prev,
        tx: drag.originTx + dx,
        ty: drag.originTy + dy,
      }));
      setIsViewModified(true);
    }
  }

  function handlePointerUp(event: React.PointerEvent<HTMLDivElement>) {
    const drag = dragStateRef.current;
    const wasClick = drag.active && !drag.moved;
    drag.active = false;

    if (!isAdminMode || !wasClick || !mapperMode || mapperModalOpen) return;

    const pt = screenToPlanPoint(event.clientX, event.clientY);
    if (!pt) return;

    const nextCorners = [...draftCorners, pt];
    setDraftCorners(nextCorners);

    if (nextCorners.length === 4) {
      const suggestedNum = String(plots.length + 1);
      const lookupArea = lookupPlotArea(suggestedNum);
      setMapperPlotNumber(suggestedNum);
      setMapperAreaSqYd(lookupArea ? String(lookupArea) : "150");
      setMapperFrontage(ROAD_FRONTAGE_OPTIONS[0]);
      setMapperStatus("Available");
      setMapperError("");
      setMapperModalOpen(true);
    }
  }

  function handleMapperPlotNumberChange(val: string) {
    setMapperPlotNumber(val);
    const matchedArea = lookupPlotArea(val);
    if (matchedArea !== undefined) {
      setMapperAreaSqYd(String(matchedArea));
    }
  }

  function handleSaveMappedPlot(event: React.FormEvent) {
    event.preventDefault();
    const num = mapperPlotNumber.trim();
    const area = parseFloat(mapperAreaSqYd);

    if (!num) {
      setMapperError("Please enter a plot number.");
      return;
    }
    if (!Number.isFinite(area) || area <= 0) {
      setMapperError("Please enter a valid area in Sq. Yd.");
      return;
    }
    if (draftCorners.length !== 4) {
      setMapperError("4 corners are required.");
      return;
    }

    const newPlot: MappedPlot = {
      id: `mapped-${num}-${Date.now()}`,
      plotNumber: num,
      points: draftCorners,
      areaSqYd: area,
      status: mapperStatus,
      roadFrontage: mapperFrontage.trim() || "7.5m Internal Road",
    };

    setPlots((prev) => [...prev, newPlot]);
    setSelectedPlotId(newPlot.id);
    setDraftCorners([]);
    setMapperModalOpen(false);
  }

  function handleCancelMapperModal() {
    setMapperModalOpen(false);
    setDraftCorners([]);
  }

  async function handleCopyJson() {
    try {
      const payload = {
        project: projectTitle,
        slug: projectSlug,
        dimensions: planSize,
        plots,
      };
      await navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
      setCopiedJson(true);
      window.setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      alert("Unable to copy JSON to clipboard.");
    }
  }

  function handleDownloadHtml() {
    const html = buildStandaloneLayoutHtml({
      projectTitle,
      planImageUrl,
      planWidth: planSize.width,
      planHeight: planSize.height,
      plots,
    });

    const blob = new Blob([html], { type: "text/html;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${projectSlug || "layout-plan"}-interactive-plan.html`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  const selectedPlot = useMemo(
    () => plots.find((p) => p.id === selectedPlotId) || null,
    [plots, selectedPlotId]
  );

  const selectedMetrics = useMemo(() => {
    if (!selectedPlot) return null;
    const areaSqYd = selectedPlot.areaSqYd;
    const areaSqFt = areaSqYd * 9;
    const superBuiltUpSqYd = areaSqYd * 1.405;
    const superBuiltUpSqFt = areaSqFt * 1.405;
    const dims = estimatePlotDimensionsFt(selectedPlot.points, areaSqYd);

    return {
      areaSqYd,
      areaSqFt,
      superBuiltUpSqYd,
      superBuiltUpSqFt,
      dims,
    };
  }, [selectedPlot]);

  async function handleSaveLayoutPlan() {
    if (!isAdminMode) return;
    setSavingPlan(true);
    setSaveMessage("");
    setPdfError("");

    const localSnapshot = {
      planImageUrl,
      planWidth: planSize.width,
      planHeight: planSize.height,
      plots,
    };

    try {
      window.localStorage.setItem(
        `hr_layout_plan_${projectSlug}`,
        JSON.stringify(localSnapshot)
      );
    } catch {
      // Image data URL might exceed localStorage quota; backend handles large plans
    }

    if (!projectId) {
      setSaveMessage("Saved locally");
      setSavingPlan(false);
      window.setTimeout(() => setSaveMessage(""), 2500);
      return;
    }

    const token = getToken();
    if (!token) {
      setPdfError("Admin login required to save layout plan.");
      setSavingPlan(false);
      return;
    }

    try {
      const payload = planImageUrl.startsWith("data:image/")
        ? {
            plan_image_data_url: planImageUrl,
            plan_width: Math.round(planSize.width),
            plan_height: Math.round(planSize.height),
            plots,
          }
        : {
            plan_image_url: planImageUrl,
            plan_width: Math.round(planSize.width),
            plan_height: Math.round(planSize.height),
            plots,
          };

      const response = await fetch(
        `${API_URL}/api/projects/${projectId}/layout-plan`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        if (response.status === 404) {
          setSaveMessage("Saved locally (deploy backend for server sync)");
          window.setTimeout(() => setSaveMessage(""), 3200);
          return;
        }
        const errData = await response.json().catch(() => null);
        throw new Error(
          errData?.detail || "Failed to save layout plan to server."
        );
      }

      const saved = await response.json();
      if (saved?.plan_image_url) {
        setPlanImageUrl(getImageUrl(saved.plan_image_url));
      }
      setSaveMessage("Layout plan saved!");
      window.setTimeout(() => setSaveMessage(""), 2500);
    } catch (err) {
      setPdfError(
        err instanceof Error
          ? err.message
          : "Unable to save layout plan."
      );
    } finally {
      setSavingPlan(false);
    }
  }

  function updateSelectedStatus(nextStatus: PlotStatus) {
    if (!isAdminMode || !selectedPlotId) return;
    setPlots((prev) =>
      prev.map((p) =>
        p.id === selectedPlotId ? { ...p, status: nextStatus } : p
      )
    );
  }

  function deleteSelectedPlot() {
    if (!isAdminMode || !selectedPlotId) return;
    setPlots((prev) => prev.filter((p) => p.id !== selectedPlotId));
    setSelectedPlotId(null);
  }

  return (
    <section
      id="layout-plan"
      aria-labelledby="layout-plan-heading"
      className={`${inter.className} bg-[#090d16] py-14 text-slate-100 md:py-20`}
    >
      <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
        {/* Section Intro */}
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#b2965d]">
              Interactive Masterplan
            </p>
            <h2
              id="layout-plan-heading"
              className="mt-2 text-2xl font-bold tracking-tight text-white md:text-4xl"
            >
              Project Layout Plan &amp; Plot Explorer
            </h2>
          </div>
          <p className="text-xs text-slate-400 sm:text-sm">
            {isAdminMode
              ? "Upload a PDF/image layout plan, map plots, update statuses, and save changes for viewers."
              : "Pan & zoom the layout plan or click any plot to inspect dimensions and area details."}
          </p>
        </div>

        {/* Main Dashboard Frame */}
        <div className="overflow-hidden rounded-2xl border border-slate-800 bg-[#090d16] shadow-2xl">
          {/* Top Header Bar */}
          <header className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 bg-[#0d1320] px-5 py-4">
            <div>
              <div className="flex items-center gap-2.5">
                <Layers className="h-5 w-5 text-emerald-400" />
                <h3 className="text-base font-bold text-white sm:text-lg">
                  {projectTitle}
                </h3>
              </div>
              <p className="mt-1 text-[11px] font-medium uppercase tracking-[0.16em] text-slate-400">
                APPROVED LAYOUT PLAN · NA / NOC / TITLE CLEAR
                {isAdminMode && pdfFileName ? ` · ${pdfFileName}` : ""}
              </p>
            </div>

            {/* Action Buttons */}
            {isAdminMode ? (
              <div className="flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,application/pdf,image/*"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) handlePlanFile(file);
                    e.target.value = "";
                  }}
                />

                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-slate-100 transition hover:border-emerald-500/60 hover:bg-slate-800"
                >
                  <FileUp className="h-4 w-4 text-emerald-400" />
                  Upload PDF Plan
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    try {
                      setPdfRendering(true);
                      setPdfError("");
                      const res = await fetch("/samples/sample-layout-plan.pdf");
                      if (!res.ok) {
                        throw new Error("Could not load sample PDF plan.");
                      }
                      const blob = await res.blob();
                      const file = new File([blob], "sample-layout-plan.pdf", {
                        type: "application/pdf",
                      });
                      await handlePlanFile(file);
                    } catch (err) {
                      setPdfError(
                        err instanceof Error
                          ? err.message
                          : "Unable to load sample PDF."
                      );
                      setPdfRendering(false);
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2 text-xs font-semibold text-amber-300 transition hover:bg-amber-500/20"
                >
                  <FileText className="h-4 w-4" />
                  Load Sample PDF
                </button>

                {detectedPdfPlots.length > 0 && (
                  <button
                    type="button"
                    onClick={handleAutoDetectPlots}
                    className="inline-flex items-center gap-2 rounded-lg border border-emerald-500/50 bg-emerald-500/15 px-3.5 py-2 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
                  >
                    <Sparkles className="h-4 w-4" />
                    Auto-Detect Plots from PDF ({detectedPdfPlots.length})
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setMapperMode((prev) => !prev);
                    setDraftCorners([]);
                    setMapperModalOpen(false);
                  }}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition ${
                    mapperMode
                      ? "border-blue-500 bg-blue-500/20 text-blue-300"
                      : "border-slate-700 bg-slate-800/80 text-slate-300 hover:border-slate-600"
                  }`}
                >
                  <Crosshair className="h-4 w-4" />
                  Mapper Mode: {mapperMode ? "ON" : "OFF"}
                </button>

                <button
                  type="button"
                  onClick={handleCopyJson}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
                >
                  {copiedJson ? (
                    <Check className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Copy className="h-4 w-4 text-slate-400" />
                  )}
                  {copiedJson ? "Copied JSON" : "Copy Plots JSON"}
                </button>

                <button
                  type="button"
                  onClick={handleDownloadHtml}
                  className="inline-flex items-center gap-2 rounded-lg border border-slate-700 bg-slate-800/80 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-slate-600 hover:bg-slate-800"
                >
                  <Download className="h-4 w-4 text-emerald-400" />
                  Download Website HTML
                </button>

                <button
                  type="button"
                  disabled={savingPlan}
                  onClick={handleSaveLayoutPlan}
                  className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-60"
                >
                  <Save className="h-4 w-4" />
                  {savingPlan ? "Saving..." : saveMessage || "Save Layout Plan"}
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-800/80 px-3 py-1.5 text-xs font-medium text-slate-300">
                  <Lock className="h-3.5 w-3.5 text-emerald-400" />
                  Read-Only View
                </span>
                {hasVerifiedAdminSession && projectId && (
                  <Link
                    href={`/admin/projects/${projectId}/layout-plan`}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/40 bg-emerald-500/15 px-3 py-1.5 text-xs font-semibold text-emerald-300 transition hover:bg-emerald-500/25"
                  >
                    Edit Layout Plan (Admin)
                  </Link>
                )}
              </div>
            )}
          </header>

          {/* Error Banner */}
          {pdfError && (
            <div className="flex items-center justify-between border-b border-red-900/50 bg-red-950/50 px-5 py-3 text-xs text-red-300">
              <span>{pdfError}</span>
              <button
                type="button"
                onClick={() => setPdfError("")}
                aria-label="Dismiss error"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Main Split Workspace */}
          <div className="flex flex-col lg:flex-row">
            {/* Left Interactive Pan/Zoom Canvas */}
            <div
              ref={stageRef}
              onWheel={handleWheel}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onDragOver={(e) => {
                if (!isAdminMode) return;
                e.preventDefault();
                setIsDragOver(true);
              }}
              onDragLeave={() => setIsDragOver(false)}
              onDrop={(e) => {
                if (!isAdminMode) return;
                e.preventDefault();
                setIsDragOver(false);
                const file = e.dataTransfer.files?.[0];
                if (file) handlePlanFile(file);
              }}
              className={`relative h-[540px] flex-1 overflow-hidden select-none bg-[#090d16] lg:h-[680px] ${
                isAdminMode && mapperMode
                  ? "cursor-crosshair"
                  : "cursor-grab active:cursor-grabbing"
              }`}
            >
              {/* Drag & Drop Overlay (Admin Only) */}
              {isAdminMode && isDragOver && (
                <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center border-2 border-dashed border-emerald-400 bg-emerald-950/70 backdrop-blur-sm">
                  <div className="rounded-2xl bg-[#0d1320] px-6 py-4 text-center shadow-xl">
                    <FileUp className="mx-auto h-8 w-8 text-emerald-400" />
                    <p className="mt-2 text-sm font-semibold text-white">
                      Drop your PDF or Image Layout Plan
                    </p>
                  </div>
                </div>
              )}

              {/* PDF Rendering Loader */}
              {pdfRendering && (
                <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#090d16]/80 backdrop-blur-sm">
                  <div className="rounded-2xl border border-slate-700 bg-[#0d1320] px-6 py-4 text-center shadow-xl">
                    <div className="mx-auto h-8 w-8 animate-spin rounded-full border-2 border-slate-700 border-t-emerald-400" />
                    <p className="mt-3 text-xs font-semibold text-slate-200">
                      Rendering high-DPI layout plan ({dpiScale}x)...
                    </p>
                  </div>
                </div>
              )}

              {/* Mapper Mode Banner (Admin Only) */}
              {isAdminMode && mapperMode && (
                <div className="absolute left-4 top-4 z-20 flex flex-wrap items-center gap-3 rounded-xl border border-blue-500/40 bg-[#0d1320]/95 px-4 py-2.5 text-xs shadow-lg backdrop-blur">
                  <span className="font-semibold text-blue-300">
                    4-Corner Mapper Mode · {draftCorners.length}/4 corners
                  </span>
                  <button
                    type="button"
                    disabled={draftCorners.length === 0}
                    onClick={(e) => {
                      e.stopPropagation();
                      setDraftCorners((prev) => prev.slice(0, -1));
                    }}
                    className="inline-flex items-center gap-1 rounded-md border border-slate-700 bg-slate-800 px-2.5 py-1 font-medium text-slate-200 transition hover:bg-slate-700 disabled:opacity-40"
                  >
                    <Undo2 className="h-3.5 w-3.5" />
                    Undo
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMapperMode(false);
                      setDraftCorners([]);
                    }}
                    className="rounded-md bg-slate-800 px-2.5 py-1 font-medium text-slate-300 hover:bg-slate-700"
                  >
                    Exit
                  </button>
                </div>
              )}

              {/* Floating Top-Right Reset View & Zoom Controls */}
              <div className="absolute right-4 top-4 z-20 flex items-center gap-2">
                {isViewModified && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      fitPlanToStage(planSize.width, planSize.height);
                    }}
                    className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-[#0d1320]/95 px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg backdrop-blur transition hover:border-blue-500 hover:text-blue-300"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reset view
                  </button>
                )}

                <div className="flex items-center rounded-full border border-slate-700 bg-[#0d1320]/95 p-1 shadow-lg backdrop-blur">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setTransform((prev) => ({
                        ...prev,
                        scale: Math.max(0.25, prev.scale * 0.85),
                      }));
                      setIsViewModified(true);
                    }}
                    aria-label="Zoom out"
                    className="rounded-full p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
                  >
                    <ZoomOut className="h-3.5 w-3.5" />
                  </button>
                  <span className="px-2 text-[11px] font-semibold tabular-nums text-slate-300">
                    {Math.round(transform.scale * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setTransform((prev) => ({
                        ...prev,
                        scale: Math.min(6.5, prev.scale * 1.18),
                      }));
                      setIsViewModified(true);
                    }}
                    aria-label="Zoom in"
                    className="rounded-full p-1.5 text-slate-300 hover:bg-slate-800 hover:text-white"
                  >
                    <ZoomIn className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              {/* Floating PDF DPI & Multi-page Toolbar (Admin Only) */}
              {isAdminMode && pdfDoc && (
                <div className="absolute bottom-4 left-4 z-20 flex flex-wrap items-center gap-3 rounded-xl border border-slate-700 bg-[#0d1320]/95 px-3.5 py-2 text-xs shadow-lg backdrop-blur">
                  <div className="flex items-center gap-1.5">
                    <span className="text-slate-400">DPI:</span>
                    {([2, 2.5, 3] as const).map((dpi) => (
                      <button
                        key={dpi}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setDpiScale(dpi);
                          renderPdfPage(pdfDoc, pdfPage, dpi, true);
                        }}
                        className={`rounded-md px-2 py-1 font-semibold transition ${
                          dpiScale === dpi
                            ? "bg-emerald-600 text-white"
                            : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                        }`}
                      >
                        {dpi}x
                      </button>
                    ))}
                  </div>

                  {pdfTotalPages > 1 && (
                    <div className="flex items-center gap-1.5 border-l border-slate-700 pl-3">
                      <button
                        type="button"
                        disabled={pdfPage <= 1 || pdfRendering}
                        onClick={(e) => {
                          e.stopPropagation();
                          renderPdfPage(pdfDoc, pdfPage - 1, dpiScale, false);
                        }}
                        className="rounded-md bg-slate-800 p-1 text-slate-300 hover:bg-slate-700 disabled:opacity-40"
                        aria-label="Previous PDF page"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>
                      <span className="font-medium text-slate-200 tabular-nums">
                        Page {pdfPage} / {pdfTotalPages}
                      </span>
                      <button
                        type="button"
                        disabled={pdfPage >= pdfTotalPages || pdfRendering}
                        onClick={(e) => {
                          e.stopPropagation();
                          renderPdfPage(pdfDoc, pdfPage + 1, dpiScale, false);
                        }}
                        className="rounded-md bg-slate-800 p-1 text-slate-300 hover:bg-slate-700 disabled:opacity-40"
                        aria-label="Next PDF page"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Legend Bar */}
              <div className="pointer-events-none absolute bottom-4 right-4 z-20 hidden items-center gap-3 rounded-full border border-slate-800 bg-[#0d1320]/90 px-3.5 py-1.5 text-[11px] text-slate-300 backdrop-blur sm:flex">
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" />
                  Available
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-amber-500" />
                  On Hold
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="h-2.5 w-2.5 rounded-full bg-red-500" />
                  Sold
                </span>
              </div>

              {/* Transform Layer: Masterplan Image + Exact-Dimension SVG Layer */}
              <div
                style={{
                  transform: `translate(${transform.tx}px, ${transform.ty}px) scale(${transform.scale})`,
                  transformOrigin: "0 0",
                  width: planSize.width,
                  height: planSize.height,
                }}
                className="relative"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={planImageUrl}
                  alt={`${projectTitle} Approved Layout Plan`}
                  width={planSize.width}
                  height={planSize.height}
                  draggable={false}
                  className="block max-w-none select-none"
                />

                <svg
                  viewBox={`0 0 ${planSize.width} ${planSize.height}`}
                  className="absolute inset-0 h-full w-full"
                >
                  {plots.map((plot) => {
                    const isSelected = plot.id === selectedPlotId;
                    const colors = getPlotColors(plot.status, isSelected);
                    const centroid = getPolygonCentroid(plot.points);

                    return (
                      <g key={plot.id}>
                        <polygon
                          points={pointsToSvgString(plot.points)}
                          fill={colors.fill}
                          stroke={colors.stroke}
                          strokeWidth={isSelected ? 3.5 : 2}
                          strokeDasharray={isSelected ? "8 5" : undefined}
                          className="cursor-pointer transition-opacity hover:opacity-90"
                          onMouseMove={(e) => {
                            setHoveredPlot({
                              plot,
                              x: e.clientX,
                              y: e.clientY,
                            });
                          }}
                          onMouseLeave={() => setHoveredPlot(null)}
                          onClick={(e) => {
                            if (mapperMode) return;
                            e.stopPropagation();
                            setSelectedPlotId(plot.id);
                            zoomToPlot(plot);
                          }}
                        />

                        <text
                          x={centroid.x}
                          y={centroid.y}
                          textAnchor="middle"
                          dominantBaseline="central"
                          fill="#ffffff"
                          fontSize={Math.max(
                            11,
                            Math.min(18, getPolygonBounds(plot.points).width * 0.16)
                          )}
                          fontWeight="700"
                          className="pointer-events-none select-none"
                          style={{
                            textShadow: "0 1px 3px rgba(0,0,0,0.9)",
                          }}
                        >
                          {plot.plotNumber}
                        </text>
                      </g>
                    );
                  })}

                  {/* Selected Plot Floating Dimension Callout Badge */}
                  {selectedPlot &&
                    selectedMetrics &&
                    (() => {
                      const bounds = getPolygonBounds(selectedPlot.points);
                      const cx = (bounds.minX + bounds.maxX) / 2;
                      const badgeY = Math.max(26, bounds.minY - 12);
                      const label = `Plot ${selectedPlot.plotNumber} · ≈ ${selectedMetrics.dims.widthFt} × ${selectedMetrics.dims.depthFt} ft`;
                      const pillWidth = Math.max(150, label.length * 7.2);

                      return (
                        <g className="pointer-events-none">
                          <rect
                            x={cx - pillWidth / 2}
                            y={badgeY - 22}
                            width={pillWidth}
                            height={24}
                            rx={12}
                            fill="#0d1320"
                            stroke="#3b82f6"
                            strokeWidth={1.5}
                          />
                          <text
                            x={cx}
                            y={badgeY - 10}
                            textAnchor="middle"
                            dominantBaseline="central"
                            fill="#93c5fd"
                            fontSize="11"
                            fontWeight="700"
                          >
                            {label}
                          </text>
                        </g>
                      );
                    })()}

                  {/* 4-Corner Mapper Live Guide Lines (Admin Only) */}
                  {isAdminMode && mapperMode && draftCorners.length > 0 && (
                    <g className="pointer-events-none">
                      <polyline
                        points={pointsToSvgString(
                          cursorPlanPoint
                            ? [...draftCorners, cursorPlanPoint]
                            : draftCorners
                        )}
                        fill="rgba(59, 130, 246, 0.16)"
                        stroke="#60a5fa"
                        strokeWidth={2.5}
                        strokeDasharray="6 4"
                      />
                      {draftCorners.length >= 2 && cursorPlanPoint && (
                        <line
                          x1={cursorPlanPoint.x}
                          y1={cursorPlanPoint.y}
                          x2={draftCorners[0].x}
                          y2={draftCorners[0].y}
                          stroke="#60a5fa"
                          strokeWidth={1.5}
                          strokeDasharray="4 4"
                          opacity={0.7}
                        />
                      )}
                      {draftCorners.map((pt, idx) => (
                        <g key={`${pt.x}-${pt.y}-${idx}`}>
                          <circle
                            cx={pt.x}
                            cy={pt.y}
                            r={6}
                            fill="#3b82f6"
                            stroke="#ffffff"
                            strokeWidth={2}
                          />
                          <text
                            x={pt.x + 10}
                            y={pt.y - 8}
                            fill="#93c5fd"
                            fontSize="12"
                            fontWeight="700"
                          >
                            {idx + 1}
                          </text>
                        </g>
                      ))}
                    </g>
                  )}
                </svg>
              </div>
            </div>

            {/* Right-Hand Inspector Sidebar */}
            <aside className="flex w-full flex-col gap-4 border-t border-slate-800 bg-[#111827] p-5 lg:h-[680px] lg:w-[360px] lg:overflow-y-auto lg:border-l lg:border-t-0">
              {/* Selected Plot Inspector */}
              {selectedPlot && selectedMetrics ? (
                <div className="space-y-4">
                  {/* Plot Header & Status */}
                  <div className="rounded-xl border border-slate-800 bg-[#0d1320] p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                          Selected Plot
                        </p>
                        <h4 className="mt-0.5 text-2xl font-bold text-white">
                          Plot #{selectedPlot.plotNumber}
                        </h4>
                      </div>

                      {isAdminMode && (
                        <button
                          type="button"
                          onClick={deleteSelectedPlot}
                          title="Remove plot"
                          aria-label={`Remove Plot ${selectedPlot.plotNumber}`}
                          className="rounded-lg border border-slate-800 p-2 text-slate-400 transition hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      )}
                    </div>

                    {isAdminMode ? (
                      <div className="mt-3">
                        <label
                          htmlFor="plot-status-switcher"
                          className="block text-[11px] font-medium text-slate-400"
                        >
                          Live Status Switcher
                        </label>
                        <select
                          id="plot-status-switcher"
                          value={selectedPlot.status}
                          onChange={(e) =>
                            updateSelectedStatus(e.target.value as PlotStatus)
                          }
                          className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090d16] px-3 py-2 text-sm font-semibold text-white outline-none focus:border-blue-500"
                        >
                          <option value="Available">Available</option>
                          <option value="On Hold">On Hold</option>
                          <option value="Sold">Sold</option>
                        </select>
                      </div>
                    ) : (
                      <div className="mt-3 flex items-center justify-between">
                        <span className="text-[11px] font-medium text-slate-400">
                          Availability Status
                        </span>
                        <span
                          className={`rounded-full border px-3 py-1 text-xs font-semibold ${getStatusBadgeClasses(
                            selectedPlot.status
                          )}`}
                        >
                          {selectedPlot.status}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Area Breakdown */}
                  <div className="rounded-xl border border-slate-800 bg-[#0d1320] p-4 space-y-3">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Area Breakdown
                    </p>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">
                        Built-Up Saleable Area
                      </span>
                      <span className="font-bold text-white tabular-nums">
                        {formatArea(selectedMetrics.areaSqYd)} Sq. Yd.
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">
                        Saleable Area (Sq. Ft.)
                      </span>
                      <span className="font-semibold text-slate-200 tabular-nums">
                        {formatArea(selectedMetrics.areaSqFt)} Sq. Ft.
                      </span>
                    </div>

                    <div className="border-t border-slate-800 pt-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-emerald-400">
                          Super Built-Up (+40.50%)
                        </span>
                        <span className="font-bold text-emerald-300 tabular-nums">
                          {formatArea(selectedMetrics.superBuiltUpSqYd)} Sq. Yd.
                        </span>
                      </div>
                      <p className="mt-1 text-right text-[11px] text-slate-400 tabular-nums">
                        {formatArea(selectedMetrics.superBuiltUpSqFt)} Sq. Ft.
                      </p>
                    </div>
                  </div>

                  {/* Dimensions & Frontage */}
                  <div className="rounded-xl border border-slate-800 bg-[#0d1320] p-4 space-y-2.5">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Dimensions &amp; Frontage
                    </p>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">
                        Est. Width × Depth
                      </span>
                      <span className="font-semibold text-blue-300 tabular-nums">
                        ≈ {selectedMetrics.dims.widthFt} ×{" "}
                        {selectedMetrics.dims.depthFt} ft
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-400">Road Frontage</span>
                      <span className="font-semibold text-slate-200">
                        {selectedPlot.roadFrontage}
                      </span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-slate-800 bg-[#0d1320] p-5 text-center">
                  <p className="text-sm font-semibold text-white">
                    No Plot Selected
                  </p>
                  <p className="mt-2 text-xs leading-5 text-slate-400">
                    Click any mapped plot on the plan to zoom in and inspect
                    saleable area, super built-up area, and frontage.
                  </p>
                </div>
              )}

              {/* Quick Plot Jump List */}
              {plots.length > 0 && (
                <div className="rounded-xl border border-slate-800 bg-[#0d1320] p-4">
                  <p className="mb-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                    Mapped Plots ({plots.length})
                  </p>
                  <div className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto">
                    {plots.map((p) => {
                      const active = p.id === selectedPlotId;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => {
                            setSelectedPlotId(p.id);
                            zoomToPlot(p);
                          }}
                          className={`rounded-md border px-2.5 py-1 text-xs font-semibold transition ${
                            active
                              ? "border-blue-500 bg-blue-500/20 text-blue-300"
                              : "border-slate-700 bg-slate-900 text-slate-300 hover:border-slate-500"
                          }`}
                        >
                          #{p.plotNumber}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      </div>

      {/* Hover Tooltip */}
      {hoveredPlot && !mapperMode && (
        <div
          className="pointer-events-none fixed z-50 rounded-lg border border-slate-700 bg-[#0d1320]/95 px-3 py-2 text-xs font-medium text-white shadow-xl backdrop-blur"
          style={{
            left: hoveredPlot.x + 14,
            top: hoveredPlot.y + 14,
          }}
        >
          <span className="font-bold">
            Plot {hoveredPlot.plot.plotNumber}
          </span>{" "}
          · {hoveredPlot.plot.status} ·{" "}
          {formatArea(hoveredPlot.plot.areaSqYd)} Sq. Yd. (
          {formatArea(hoveredPlot.plot.areaSqYd * 9)} Sq. Ft.)
        </div>
      )}

      {/* 4-Corner Mapper Modal (Admin Only) */}
      {isAdminMode && mapperModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="mapper-modal-title"
          className="fixed inset-0 z-[1200] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={handleCancelMapperModal}
        >
          <form
            onSubmit={handleSaveMappedPlot}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl border border-slate-700 bg-[#111827] p-6 text-slate-100 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3
                id="mapper-modal-title"
                className="text-lg font-bold text-white"
              >
                Save Mapped Plot
              </h3>
              <button
                type="button"
                onClick={handleCancelMapperModal}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label
                  htmlFor="mapper-plot-number"
                  className="block text-xs font-semibold text-slate-300"
                >
                  Plot Number *
                </label>
                <input
                  id="mapper-plot-number"
                  type="text"
                  value={mapperPlotNumber}
                  onChange={(e) => handleMapperPlotNumberChange(e.target.value)}
                  placeholder="e.g. 42"
                  required
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090d16] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="mapper-area-sqyd"
                  className="block text-xs font-semibold text-slate-300"
                >
                  Area (Sq. Yd.) *
                </label>
                <input
                  id="mapper-area-sqyd"
                  type="number"
                  step="0.01"
                  min="1"
                  value={mapperAreaSqYd}
                  onChange={(e) => setMapperAreaSqYd(e.target.value)}
                  placeholder="e.g. 180"
                  required
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090d16] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                />
              </div>

              <div>
                <label
                  htmlFor="mapper-frontage"
                  className="block text-xs font-semibold text-slate-300"
                >
                  Road Frontage
                </label>
                <select
                  id="mapper-frontage"
                  value={mapperFrontage}
                  onChange={(e) => setMapperFrontage(e.target.value)}
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090d16] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                >
                  {ROAD_FRONTAGE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label
                  htmlFor="mapper-status"
                  className="block text-xs font-semibold text-slate-300"
                >
                  Status
                </label>
                <select
                  id="mapper-status"
                  value={mapperStatus}
                  onChange={(e) =>
                    setMapperStatus(e.target.value as PlotStatus)
                  }
                  className="mt-1.5 w-full rounded-lg border border-slate-700 bg-[#090d16] px-3 py-2.5 text-sm text-white outline-none focus:border-blue-500"
                >
                  <option value="Available">Available</option>
                  <option value="On Hold">On Hold</option>
                  <option value="Sold">Sold</option>
                </select>
              </div>

              {mapperError && (
                <p className="text-xs text-red-400">{mapperError}</p>
              )}
            </div>

            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={handleCancelMapperModal}
                className="flex-1 rounded-lg border border-slate-700 px-4 py-2.5 text-xs font-semibold text-slate-300 hover:bg-slate-800"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 rounded-lg bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-500"
              >
                Save Plot
              </button>
            </div>
          </form>
        </div>
      )}
    </section>
  );
}
