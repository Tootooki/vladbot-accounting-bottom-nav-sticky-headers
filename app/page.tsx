"use client";

import type { CSSProperties } from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import sheet from "./sheet-data.json";
import layout from "./sheet-layout.json";

type Cell = {
  v?: string;
  bg?: number[];
  fg?: number[];
  fs?: number;
  b?: number;
  it?: number;
  u?: number;
  h?: "LEFT" | "CENTER" | "RIGHT";
  va?: "TOP" | "MIDDLE" | "BOTTOM";
  w?: "WRAP" | "CLIP" | "OVERFLOW_CELL";
};

type PeriodKey = "all" | "1d" | "range" | "7d" | "30d" | "60d" | "90d" | "180d" | "365d";
type CategoryKey = "all" | "pistachio" | "kataifi" | "choco";
type ColumnLayout = "period" | "metric";
type ViewMode = "mobile" | "desktop" | "custom";

const CATEGORIES: Array<{ key: CategoryKey; label: string; detail: string; accent: string }> = [
  { key: "all", label: "All products", detail: "Pistachio, Kataifi & Chocos", accent: "#f8c94c" },
  { key: "pistachio", label: "Pistachio", detail: "Pistachio products only", accent: "#87cf63" },
  { key: "kataifi", label: "Kataifi", detail: "Kataifi products only", accent: "#ff9e5f" },
  { key: "choco", label: "Chocos", detail: "Chocolate products only", accent: "#c98cff" },
];

const PERIODS: Array<{ key: PeriodKey; label: string; detail: string }> = [
  { key: "all", label: "All periods", detail: "Combined view" },
  { key: "1d", label: "1 Day", detail: "09jun2026" },
  { key: "range", label: "Range", detail: "07jun2026_09jun2026" },
  { key: "7d", label: "7 Days", detail: "03jun2026_09jun2026" },
  { key: "30d", label: "30 Days", detail: "11may2026_09jun2026" },
  { key: "60d", label: "60 Days", detail: "11apr2026_09jun2026" },
  { key: "90d", label: "90 Days", detail: "12mar2026_09jun2026" },
  { key: "180d", label: "180 Days", detail: "12dec2025_09jun2026" },
  { key: "365d", label: "365 Days", detail: "10jun2025_09jun2026" },
];

const DATED_PERIOD_HEADERS = [
  { period: "1DAY", date: "09jun2026" },
  { period: "RANGE", date: "07jun2026_09jun2026" },
  { period: "7DAYS", date: "03jun2026_09jun2026" },
  { period: "30DAYS", date: "11may2026_09jun2026" },
  { period: "60DAYS", date: "11apr2026_09jun2026" },
  { period: "90DAYS", date: "12mar2026_09jun2026" },
  { period: "180DAYS", date: "12dec2025_09jun2026" },
  { period: "365DAYS", date: "10jun2025_09jun2026" },
] as const;

const METRIC_LABELS: Record<string, string> = {
  "SALES_$": "SALES",
  "ADS_$": "ADS",
};

const PERIOD_RANGES: Record<Exclude<PeriodKey, "all">, [number, number]> = {
  "1d": [6, 23],
  range: [24, 41],
  "7d": [42, 59],
  "30d": [60, 77],
  "60d": [78, 95],
  "90d": [96, 113],
  "180d": [114, 131],
  "365d": [132, 149],
};

const PERIOD_STARTS = [6, 24, 42, 60, 78, 96, 114, 132];
const METRICS_PER_PERIOD = 18;
const ZOOM_STEPS = [20, 25, 30, 40, 50, 60, 70, 80, 90, 100, 110, 125, 150] as const;
const ZOOM_PRESETS = [20, 40, 60, 80, 100] as const;

const datedHeaderFor = (cell: Cell, columnIndex: number) => {
  if (columnIndex < 6) return null;
  const periodIndex = Math.floor((columnIndex - 6) / METRICS_PER_PERIOD);
  const period = DATED_PERIOD_HEADERS[periodIndex];
  const sourceMetric = cell.v?.split("\n").at(-1) ?? "";
  if (!period || !sourceMetric) return null;
  return {
    period: period.period,
    metric: METRIC_LABELS[sourceMetric] ?? sourceMetric,
    date: period.date,
  };
};

const rgb = (color: number[] | undefined, fallback: string) =>
  color ? `rgb(${color[0]} ${color[1]} ${color[2]})` : fallback;

const align = (value: Cell["h"]) =>
  value === "LEFT" ? "flex-start" : value === "RIGHT" ? "flex-end" : "center";

const verticalAlign = (value: Cell["va"]) =>
  value === "TOP" ? "flex-start" : value === "BOTTOM" ? "flex-end" : "center";

const textAlign = (value: Cell["h"]) =>
  value === "LEFT" ? "left" : value === "RIGHT" ? "right" : "center";

const isHeaderRow = (row: Cell[]) =>
  row[0]?.v === "IMG" && row[1]?.v === "SKU" && row[2]?.v === "PRICE" && row[3]?.v === "COG";

const CATEGORY_LABELS: Record<string, string> = {
  PISTACHIO_TOTALS: "PISTACHIO",
  KATAIFI_TOTALS: "KATAIFI",
  CHOCO_TOTALS: "CHOCOS",
};

const CATEGORY_KEYS: Record<string, Exclude<CategoryKey, "all">> = {
  PISTACHIO_TOTALS: "pistachio",
  KATAIFI_TOTALS: "kataifi",
  CHOCO_TOTALS: "choco",
};

const prepareRow = (row: Cell[], isHeader: boolean) => {
  const totalKey = row.slice(0, 4).find((cell) => cell.v?.endsWith("_TOTALS"))?.v;
  const categoryLabel = totalKey ? CATEGORY_LABELS[totalKey] : undefined;
  return row.map((cell, columnIndex) => {
    if (isHeader && columnIndex === 0) return { ...cell, v: "" };
    if (categoryLabel && columnIndex === 0) {
      return { ...cell, v: categoryLabel, fs: 8, h: "CENTER" as const, va: "MIDDLE" as const };
    }
    if (categoryLabel && columnIndex >= 1 && columnIndex <= 3) return { ...cell, v: "" };
    return cell;
  });
};

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<CategoryKey>("all");
  const [selectedPeriod, setSelectedPeriod] = useState<PeriodKey>("all");
  const [columnLayout, setColumnLayout] = useState<ColumnLayout>("metric");
  const [zoomLevel, setZoomLevel] = useState<number>(100);
  const [viewMode, setViewMode] = useState<ViewMode>("desktop");
  const viewportRef = useRef<HTMLElement>(null);
  const columns = layout.columnWidths as number[];
  const rows = layout.rowHeights as number[];
  const images = layout.images as Record<string, string>;
  const allRows = sheet.data as Cell[][];

  useEffect(() => {
    if (!menuOpen) return;
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    return () => window.removeEventListener("keydown", closeOnEscape);
  }, [menuOpen]);

  const lastUsedRow = allRows.reduce(
    (last, row, rowIndex) =>
      row.some((cell) => String(cell.v ?? "").trim() !== "") || images[String(rowIndex)] ? rowIndex : last,
    -1,
  );
  const usedRows = allRows.slice(0, lastUsedRow + 1);
  const headerRowIndex = usedRows.findIndex(isHeaderRow);
  let activeCategory: Exclude<CategoryKey, "all"> | null = null;
  const categorizedRows = usedRows.flatMap((cells, sourceRowIndex) => {
    if (isHeaderRow(cells)) return [];
    const totalKey = cells.slice(0, 4).find((cell) => cell.v?.endsWith("_TOTALS"))?.v;
    if (totalKey && CATEGORY_KEYS[totalKey]) activeCategory = CATEGORY_KEYS[totalKey];
    return [{ cells, sourceRowIndex, isHeader: false, category: activeCategory }];
  });
  const renderRows = [
    ...(headerRowIndex >= 0
      ? [{ cells: usedRows[headerRowIndex], sourceRowIndex: headerRowIndex, isHeader: true, category: null }]
      : []),
    ...categorizedRows.filter((row) => selectedCategory === "all" || row.category === selectedCategory),
  ].map((row) => ({ ...row, cells: prepareRow(row.cells, row.isHeader) }));

  const visibleColumns = useMemo(() => {
    const baseColumns = Array.from({ length: 6 }, (_, index) => index);
    if (selectedPeriod !== "all") {
      const [start, end] = PERIOD_RANGES[selectedPeriod];
      return [...baseColumns, ...Array.from({ length: end - start + 1 }, (_, i) => start + i)];
    }
    if (columnLayout === "period") return columns.map((_, index) => index);
    const metricColumns = Array.from({ length: METRICS_PER_PERIOD }, (_, metricOffset) =>
      PERIOD_STARTS.map((periodStart) => periodStart + metricOffset),
    ).flat();
    return [...baseColumns, ...metricColumns];
  }, [columnLayout, columns, selectedPeriod]);

  const gridStyle = {
    gridTemplateColumns: visibleColumns.map((index) => `${columns[index]}px`).join(" "),
    zoom: zoomLevel / 100,
  } satisfies CSSProperties;

  const zoomIndex = ZOOM_STEPS.findIndex((level) => level === zoomLevel);
  const applyZoom = (level: number) => {
    setZoomLevel(level);
    setViewMode(level === 20 ? "mobile" : level === 100 ? "desktop" : "custom");
  };
  const zoomOut = () => applyZoom(ZOOM_STEPS[Math.max(0, zoomIndex - 1)]);
  const zoomIn = () => applyZoom(ZOOM_STEPS[Math.min(ZOOM_STEPS.length - 1, zoomIndex + 1)]);

  const chooseViewMode = (mode: Exclude<ViewMode, "custom">) => {
    setViewMode(mode);
    setZoomLevel(mode === "mobile" ? 20 : 100);
    requestAnimationFrame(() => {
      viewportRef.current?.scrollTo({ left: 0, top: 0, behavior: "smooth" });
    });
  };

  const choosePeriod = (period: PeriodKey) => {
    setSelectedPeriod(period);
    requestAnimationFrame(() => {
      if (viewportRef.current) viewportRef.current.scrollLeft = 0;
    });
  };

  const chooseCategory = (category: CategoryKey) => {
    setSelectedCategory(category);
    requestAnimationFrame(() => {
      if (viewportRef.current) viewportRef.current.scrollTop = 0;
    });
  };

  const chooseLayout = (nextLayout: ColumnLayout) => {
    setColumnLayout(nextLayout);
    requestAnimationFrame(() => {
      if (viewportRef.current) viewportRef.current.scrollLeft = 0;
    });
  };

  return (
    <main className="workbook-shell">
      <section ref={viewportRef} className={`sheet-viewport ${viewMode === "mobile" ? "mobile-view" : "desktop-view"}`} aria-label={`${sheet.tab} spreadsheet`}>
        <div
          className="sheet-grid"
          style={gridStyle}
          role="table"
          aria-rowcount={renderRows.length}
          aria-colcount={visibleColumns.length}
        >
          {renderRows.map(({ cells: row, sourceRowIndex, isHeader }) => (
            <div className="sheet-row" role="row" key={`row-${sourceRowIndex}`}>
              {visibleColumns.map((columnIndex) => {
                const cell = row[columnIndex];
                const image = columnIndex === 0 ? images[String(sourceRowIndex)] : undefined;
                const datedHeader = isHeader ? datedHeaderFor(cell, columnIndex) : null;
                const cellStyle = {
                  height: rows[sourceRowIndex],
                  width: columns[columnIndex],
                  backgroundColor: rgb(cell.bg, "#fff"),
                  color: rgb(cell.fg, "#111"),
                  fontSize: `${cell.fs ?? 9}px`,
                  fontWeight: cell.b ? 700 : 400,
                  fontStyle: cell.it ? "italic" : "normal",
                  textDecoration: cell.u ? "underline" : "none",
                  justifyContent: align(cell.h),
                  alignItems: verticalAlign(cell.va),
                  textAlign: textAlign(cell.h),
                  whiteSpace: cell.w === "WRAP" ? "pre-line" : "pre",
                } satisfies CSSProperties;
                return (
                  <div
                    className={`sheet-cell${isHeader ? " header-cell" : ""}${columnIndex === 0 ? " frozen-cell" : ""}`}
                    key={`${sourceRowIndex}-${columnIndex}`}
                    style={cellStyle}
                    role={isHeader ? "columnheader" : "cell"}
                    title={datedHeader ? `${datedHeader.period}\n${datedHeader.metric}\n${datedHeader.date}` : cell.v || undefined}
                  >
                    {isHeader && columnIndex === 0 ? (
                      <button
                        className="menu-trigger"
                        type="button"
                        aria-haspopup="dialog"
                        aria-expanded={menuOpen}
                        onClick={() => setMenuOpen(true)}
                      >
                        <span className="menu-trigger-icon" aria-hidden="true">☰</span>
                        <span>Filters</span>
                      </button>
                    ) : datedHeader ? (
                      <span className="dated-header-value">
                        <span className="dated-header-period">{datedHeader.period}</span>
                        <span className="dated-header-metric">{datedHeader.metric}</span>
                        <span className="dated-header-date">{datedHeader.date}</span>
                      </span>
                    ) : image ? (
                      <img
                        className="product-image"
                        src={image}
                        alt={row[1]?.v ? `${row[1].v} product` : "Product"}
                        loading="lazy"
                      />
                    ) : (
                      <span className="cell-value">{cell.v ?? ""}</span>
                    )}
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      </section>

      {menuOpen ? (
        <div className="menu-backdrop" role="presentation" onMouseDown={() => setMenuOpen(false)}>
          <aside
            className="period-menu"
            role="dialog"
            aria-modal="true"
            aria-labelledby="period-menu-title"
            onMouseDown={(event) => event.stopPropagation()}
          >
            <div className="period-menu-header">
              <div>
                <p className="period-menu-eyebrow">ACCOUNTING VIEW</p>
                <h2 id="period-menu-title">Choose what to see</h2>
              </div>
              <button className="menu-close" type="button" aria-label="Close menu" onClick={() => setMenuOpen(false)}>×</button>
            </div>

            <div className="view-mode-switch" role="group" aria-label="Display mode">
              <button
                className={`view-mode-button${viewMode === "mobile" ? " selected" : ""}`}
                type="button"
                aria-pressed={viewMode === "mobile"}
                onClick={() => chooseViewMode("mobile")}
              >
                <span>MOBILE</span>
                <small>20% · free movement</small>
              </button>
              <button
                className={`view-mode-button${viewMode === "desktop" ? " selected" : ""}`}
                type="button"
                aria-pressed={viewMode === "desktop"}
                onClick={() => chooseViewMode("desktop")}
              >
                <span>DESKTOP</span>
                <small>100% · standard view</small>
              </button>
            </div>

            <div className="selection-summary" aria-live="polite">
              <span>{CATEGORIES.find((category) => category.key === selectedCategory)?.label}</span>
              <b aria-hidden="true">+</b>
              <span>{PERIODS.find((period) => period.key === selectedPeriod)?.label}</span>
            </div>

            <div className="menu-divider"><span>Product category</span></div>
            <div className="category-grid" role="group" aria-label="Product category">
              {CATEGORIES.map((category) => (
                <button
                  className={`category-option${selectedCategory === category.key ? " selected" : ""}`}
                  type="button"
                  aria-pressed={selectedCategory === category.key}
                  key={category.key}
                  onClick={() => chooseCategory(category.key)}
                >
                  <i style={{ backgroundColor: category.accent }} aria-hidden="true" />
                  <span>{category.label}</span>
                  <small>{category.detail}</small>
                </button>
              ))}
            </div>

            <div className="menu-divider period-divider"><span>Reporting period</span></div>
            <div className="period-grid">
              {PERIODS.map((period) => (
                <button
                  className={`period-option${selectedPeriod === period.key ? " selected" : ""}`}
                  type="button"
                  aria-pressed={selectedPeriod === period.key}
                  key={period.key}
                  onClick={() => choosePeriod(period.key)}
                >
                  <span>{period.label}</span>
                  <small>{period.detail}</small>
                </button>
              ))}
            </div>

            <div className="menu-divider zoom-divider"><span>Spreadsheet zoom</span></div>
            <section className="zoom-panel" aria-label="Spreadsheet zoom controls">
              <div className="zoom-stepper">
                <button
                  className="zoom-step-button"
                  type="button"
                  aria-label="Zoom out"
                  disabled={zoomIndex === 0}
                  onClick={zoomOut}
                >
                  <span aria-hidden="true">−</span>
                </button>
                <output className="zoom-value" aria-live="polite">{zoomLevel}%</output>
                <button
                  className="zoom-step-button"
                  type="button"
                  aria-label="Zoom in"
                  disabled={zoomIndex === ZOOM_STEPS.length - 1}
                  onClick={zoomIn}
                >
                  <span aria-hidden="true">+</span>
                </button>
              </div>
              <div className="zoom-presets" role="group" aria-label="Zoom presets">
                {ZOOM_PRESETS.map((level) => (
                  <button
                    className={`zoom-preset${zoomLevel === level ? " selected" : ""}`}
                    type="button"
                    aria-pressed={zoomLevel === level}
                    key={level}
                    onClick={() => applyZoom(level)}
                  >
                    {level}%
                  </button>
                ))}
              </div>
              <p>Zoom out to fit more products and columns on screen.</p>
            </section>

            <div className="menu-divider layout-divider"><span>Column order</span></div>
            <div className="layout-switch" role="group" aria-label="Column order">
              <button
                className={`layout-option${columnLayout === "metric" ? " selected" : ""}`}
                type="button"
                aria-pressed={columnLayout === "metric"}
                onClick={() => chooseLayout("metric")}
              >
                <span>By metric</span>
                <small>Sales together, ads together, and so on</small>
              </button>
              <button
                className={`layout-option${columnLayout === "period" ? " selected" : ""}`}
                type="button"
                aria-pressed={columnLayout === "period"}
                onClick={() => chooseLayout("period")}
              >
                <span>By period</span>
                <small>All columns for each period together</small>
              </button>
            </div>

            <p className="current-period">
              {viewMode === "mobile" ? "Mobile" : viewMode === "desktop" ? "Desktop" : "Custom"} · Showing {CATEGORIES.find((category) => category.key === selectedCategory)?.label} · {PERIODS.find((period) => period.key === selectedPeriod)?.label} · {columnLayout === "metric" ? "By metric" : "By period"} · {zoomLevel}% zoom
            </p>
            <button className="apply-view-button" type="button" onClick={() => setMenuOpen(false)}>
              Open this view
            </button>
          </aside>
        </div>
      ) : null}
    </main>
  );
}
