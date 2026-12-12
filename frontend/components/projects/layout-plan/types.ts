export type PlotStatus = "Available" | "On Hold" | "Sold";

export interface PlotPoint {
  x: number;
  y: number;
}

export interface MappedPlot {
  id: string;
  plotNumber: string;
  points: PlotPoint[];
  areaSqYd: number;
  status: PlotStatus;
  roadFrontage: string;
  ratePerSqYd?: number;
}

export interface DetectedPdfPlot {
  plotNumber: string;
  x: number;
  y: number;
  width: number;
  height: number;
  areaSqYd: number;
}

export function formatINR(amount: number): string {
  if (!Number.isFinite(amount)) return "₹0";
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export function formatArea(value: number): string {
  if (!Number.isFinite(value)) return "0";
  return value.toLocaleString("en-IN", {
    minimumFractionDigits: value % 1 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

export function getPolygonCentroid(points: PlotPoint[]): PlotPoint {
  if (points.length === 0) return { x: 0, y: 0 };
  let sumX = 0;
  let sumY = 0;
  for (const pt of points) {
    sumX += pt.x;
    sumY += pt.y;
  }
  return {
    x: sumX / points.length,
    y: sumY / points.length,
  };
}

export function getPolygonBounds(points: PlotPoint[]) {
  if (points.length === 0) {
    return { minX: 0, minY: 0, maxX: 0, maxY: 0, width: 0, height: 0 };
  }
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;

  for (const pt of points) {
    if (pt.x < minX) minX = pt.x;
    if (pt.y < minY) minY = pt.y;
    if (pt.x > maxX) maxX = pt.x;
    if (pt.y > maxY) maxY = pt.y;
  }

  return {
    minX,
    minY,
    maxX,
    maxY,
    width: Math.max(1, maxX - minX),
    height: Math.max(1, maxY - minY),
  };
}

/**
 * Estimates Width x Depth in feet from the polygon's visual aspect ratio and area in Sq. Yd.
 */
export function estimatePlotDimensionsFt(
  points: PlotPoint[],
  areaSqYd: number
): { widthFt: number; depthFt: number } {
  const areaSqFt = Math.max(1, areaSqYd * 9);
  const bounds = getPolygonBounds(points);
  const ratio = bounds.width / Math.max(1, bounds.height);
  const clampedRatio = Math.max(0.35, Math.min(2.8, ratio));

  const widthFt = Math.sqrt(areaSqFt * clampedRatio);
  const depthFt = areaSqFt / Math.max(1, widthFt);

  return {
    widthFt: Math.round(widthFt * 10) / 10,
    depthFt: Math.round(depthFt * 10) / 10,
  };
}

export function pointsToSvgString(points: PlotPoint[]): string {
  return points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
}

/**
 * Builds a standalone, client-ready HTML file with the rendered plan image
 * and mapped plot coordinates baked in.
 */
export function buildStandaloneLayoutHtml(params: {
  projectTitle: string;
  planImageUrl: string;
  planWidth: number;
  planHeight: number;
  plots: MappedPlot[];
}): string {
  const {
    projectTitle,
    planImageUrl,
    planWidth,
    planHeight,
    plots,
  } = params;

  const safeTitle = projectTitle.replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const serializedData = JSON.stringify({
    projectTitle,
    planImageUrl,
    planWidth,
    planHeight,
    plots,
  }).replace(/</g, "\\u003c");

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle} — Approved Layout Plan</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { font-family: 'Inter', system-ui, sans-serif; background: #090d16; color: #e2e8f0; height: 100vh; display: flex; flex-direction: column; overflow: hidden; }
    header { background: #0d1320; border-bottom: 1px solid #1e293b; padding: 14px 20px; display: flex; justify-content: space-between; align-items: center; gap: 16px; }
    .title { font-size: 16px; font-weight: 700; color: #fff; }
    .subtitle { font-size: 11px; letter-spacing: 0.14em; color: #94a3b8; margin-top: 2px; text-transform: uppercase; }
    .workspace { flex: 1; display: flex; min-height: 0; }
    .stage { flex: 1; position: relative; overflow: hidden; cursor: grab; background: #090d16; }
    .stage:active { cursor: grabbing; }
    .transform-layer { position: absolute; top: 0; left: 0; transform-origin: 0 0; }
    .sidebar { width: 340px; background: #111827; border-left: 1px solid #1e293b; padding: 20px; overflow-y: auto; display: flex; flex-direction: column; gap: 16px; }
    @media (max-width: 900px) { .workspace { flex-direction: column; } .sidebar { width: 100%; height: 42vh; border-left: none; border-top: 1px solid #1e293b; } }
    .card { background: #0d1320; border: 1px solid #1e293b; border-radius: 12px; padding: 14px; }
    .muted { font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.08em; }
    .val { font-size: 16px; font-weight: 700; color: #fff; margin-top: 4px; }
    .btn { background: #1e293b; color: #e2e8f0; border: 1px solid #334155; border-radius: 9999px; padding: 6px 14px; font-size: 12px; font-weight: 600; cursor: pointer; }
    .btn:hover { background: #334155; }
    .tooltip { position: fixed; pointer-events: none; background: rgba(13, 19, 32, 0.95); border: 1px solid #334155; color: #fff; padding: 8px 12px; border-radius: 8px; font-size: 12px; z-index: 50; display: none; }
    .reset-btn { position: absolute; top: 14px; right: 14px; z-index: 20; display: none; }
  </style>
</head>
<body>
  <header>
    <div>
      <div class="title">${safeTitle}</div>
      <div class="subtitle">APPROVED LAYOUT PLAN · NA / NOC / TITLE CLEAR</div>
    </div>
  </header>
  <div class="workspace">
    <div class="stage" id="stage">
      <button class="btn reset-btn" id="resetBtn">Reset view</button>
      <div class="transform-layer" id="layer">
        <img id="planImg" alt="Layout Plan" style="display:block;max-width:none;user-select:none;" draggable="false" />
        <svg id="svgLayer" style="position:absolute;inset:0;width:100%;height:100%;"></svg>
      </div>
    </div>
    <aside class="sidebar">
      <div id="inspector"></div>
    </aside>
  </div>
  <div class="tooltip" id="tooltip"></div>
  <script>
    const DATA = ${serializedData};
    const stage = document.getElementById('stage');
    const layer = document.getElementById('layer');
    const planImg = document.getElementById('planImg');
    const svgLayer = document.getElementById('svgLayer');
    const tooltip = document.getElementById('tooltip');
    const resetBtn = document.getElementById('resetBtn');
    const inspector = document.getElementById('inspector');

    planImg.src = DATA.planImageUrl;
    planImg.width = DATA.planWidth;
    planImg.height = DATA.planHeight;
    svgLayer.setAttribute('viewBox', '0 0 ' + DATA.planWidth + ' ' + DATA.planHeight);

    let scale = 1, tx = 0, ty = 0, selectedId = null, dragging = false, sx = 0, sy = 0;

    function fitView() {
      const rect = stage.getBoundingClientRect();
      scale = Math.min(rect.width / DATA.planWidth, rect.height / DATA.planHeight) * 0.94;
      tx = (rect.width - DATA.planWidth * scale) / 2;
      ty = (rect.height - DATA.planHeight * scale) / 2;
      applyTransform();
      resetBtn.style.display = 'none';
    }

    function applyTransform() {
      layer.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + scale + ')';
    }

    function colorsFor(status, isSel) {
      if (isSel) return { fill: 'rgba(59,130,246,0.28)', stroke: '#3b82f6' };
      if (status === 'Available') return { fill: 'rgba(16,185,129,0.28)', stroke: '#10b981' };
      if (status === 'On Hold') return { fill: 'rgba(245,158,11,0.30)', stroke: '#f59e0b' };
      return { fill: 'rgba(239,68,68,0.30)', stroke: '#ef4444' };
    }

    function renderPlots() {
      svgLayer.innerHTML = '';
      DATA.plots.forEach(p => {
        const poly = document.createElementNS('http://www.w3.org/2000/svg', 'polygon');
        const isSel = p.id === selectedId;
        const c = colorsFor(p.status, isSel);
        poly.setAttribute('points', p.points.map(pt => pt.x + ',' + pt.y).join(' '));
        poly.setAttribute('fill', c.fill);
        poly.setAttribute('stroke', c.stroke);
        poly.setAttribute('stroke-width', isSel ? '3' : '2');
        if (isSel) poly.setAttribute('stroke-dasharray', '6 4');
        poly.style.cursor = 'pointer';
        poly.addEventListener('mousemove', e => {
          tooltip.style.display = 'block';
          tooltip.style.left = (e.clientX + 14) + 'px';
          tooltip.style.top = (e.clientY + 14) + 'px';
          tooltip.textContent = 'Plot ' + p.plotNumber + ' · ' + p.status + ' · ' + p.areaSqYd + ' Sq. Yd. (' + (p.areaSqYd * 9).toLocaleString('en-IN') + ' Sq. Ft.)';
        });
        poly.addEventListener('mouseleave', () => { tooltip.style.display = 'none'; });
        poly.addEventListener('click', e => {
          e.stopPropagation();
          selectedId = p.id;
          zoomToPlot(p);
          renderPlots();
          renderInspector(p);
        });
        svgLayer.appendChild(poly);
      });
    }

    function zoomToPlot(p) {
      const xs = p.points.map(pt => pt.x), ys = p.points.map(pt => pt.y);
      const minX = Math.min(...xs), maxX = Math.max(...xs), minY = Math.min(...ys), maxY = Math.max(...ys);
      const cx = (minX + maxX) / 2, cy = (minY + maxY) / 2;
      const rect = stage.getBoundingClientRect();
      scale = Math.min(3.5, Math.max(1.2, Math.min(rect.width / Math.max(80, maxX - minX), rect.height / Math.max(80, maxY - minY)) * 0.4));
      tx = rect.width / 2 - cx * scale;
      ty = rect.height / 2 - cy * scale;
      applyTransform();
      resetBtn.style.display = 'inline-block';
    }

    function renderInspector(p) {
      if (!p) {
        inspector.innerHTML = '<div class="card"><div class="muted">Inspector</div><p style="font-size:13px;color:#94a3b8;margin-top:8px;">Click any plot on the layout plan to view dimensions and super built-up area.</p></div>';
        return;
      }
      const sqFt = p.areaSqYd * 9;
      const sbuYd = p.areaSqYd * 1.405;
      const sbuFt = sqFt * 1.405;
      inspector.innerHTML =
        '<div class="card"><div class="muted">Plot #' + p.plotNumber + '</div><div class="val">' + p.status + '</div><div style="font-size:12px;color:#94a3b8;margin-top:4px;">' + p.roadFrontage + '</div></div>' +
        '<div class="card"><div class="muted">Saleable Area</div><div class="val">' + p.areaSqYd + ' Sq. Yd. (' + sqFt.toLocaleString('en-IN') + ' Sq. Ft.)</div><div style="font-size:12px;color:#34d399;margin-top:6px;">Super Built-Up (+40.50%): ' + sbuYd.toFixed(2) + ' Sq. Yd. (' + Math.round(sbuFt).toLocaleString('en-IN') + ' Sq. Ft.)</div></div>';
    }

    stage.addEventListener('wheel', e => {
      e.preventDefault();
      const rect = stage.getBoundingClientRect();
      const mx = e.clientX - rect.left, my = e.clientY - rect.top;
      const factor = e.deltaY < 0 ? 1.12 : 0.89;
      const next = Math.min(6, Math.max(0.3, scale * factor));
      tx = mx - (mx - tx) * (next / scale);
      ty = my - (my - ty) * (next / scale);
      scale = next;
      applyTransform();
      resetBtn.style.display = 'inline-block';
    }, { passive: false });

    stage.addEventListener('pointerdown', e => { dragging = true; sx = e.clientX - tx; sy = e.clientY - ty; });
    window.addEventListener('pointermove', e => { if (!dragging) return; tx = e.clientX - sx; ty = e.clientY - sy; applyTransform(); resetBtn.style.display = 'inline-block'; });
    window.addEventListener('pointerup', () => { dragging = false; });
    resetBtn.addEventListener('click', fitView);

    window.addEventListener('load', () => { fitView(); renderPlots(); renderInspector(null); });
    window.addEventListener('resize', fitView);
  </script>
</body>
</html>`;
}
