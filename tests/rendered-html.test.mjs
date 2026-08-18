import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const projectRoot = new URL("../", import.meta.url);
const readProjectFile = (relativePath) => readFile(new URL(relativePath, projectRoot), "utf8");

test("publishes the filter and zoom menu with cache-safe assets", async () => {
  const [html, css, javascript] = await Promise.all([
    readProjectFile("docs/index.html"),
    readProjectFile("docs/styles.css"),
    readProjectFile("docs/app.js"),
  ]);

  assert.match(html, /ACCOUNTING_ALL_PERIODS_V2 — Mobile \+ Desktop Views/);
  assert.match(html, /styles\.css\?v=4/);
  assert.match(html, /app\.js\?v=4/);
  assert.equal((html.match(/data-period=/g) ?? []).length, 9);
  assert.equal((html.match(/data-category=/g) ?? []).length, 4);
  assert.equal((html.match(/data-layout=/g) ?? []).length, 2);
  assert.match(javascript, /menu-trigger/);
  assert.match(javascript, /"365d":\[132,149\]/);
  assert.match(javascript, /PERIOD_STARTS=\[6,24,42,60,78,96,114,132\]/);
  assert.match(javascript, /METRICS_PER_PERIOD=18/);
  assert.match(javascript, /metricColumns\.push\(periodStart\+metricOffset\)/);
  assert.match(javascript, /period:'1DAY',date:'09jun2026'/);
  assert.match(javascript, /period:'RANGE',date:'07jun2026_09jun2026'/);
  assert.match(javascript, /period:'365DAYS',date:'10jun2025_09jun2026'/);
  assert.match(javascript, /'SALES_\$':'SALES'/);
  assert.match(css, /\.menu-backdrop\[hidden\]\s*\{[^}]*display:\s*none\s*!important/s);
  assert.match(css, /\.layout-option\.selected/);
  assert.match(css, /\.category-option\.selected/);
  assert.match(css, /\.apply-view-button/);
  assert.match(css, /\.dated-header-date/);
});

test("offers zoom-out-first controls and scales only the spreadsheet", async () => {
  const [html, css, javascript] = await Promise.all([
    readProjectFile("docs/index.html"),
    readProjectFile("docs/styles.css"),
    readProjectFile("docs/app.js"),
  ]);

  assert.match(html, /id="zoom-out"/);
  assert.match(html, /id="zoom-in"/);
  assert.equal((html.match(/data-zoom=/g) ?? []).length, 5);
  assert.match(html, /data-zoom="20"/);
  assert.match(html, /data-zoom="40"/);
  assert.match(html, /data-zoom="100"/);
  assert.match(javascript, /ZOOM_STEPS=\[20,25,30,40,50,60,70,80,90,100,110,125,150\]/);
  assert.match(javascript, /grid\.style\.zoom=String\(zoomLevel\/100\)/);
  assert.match(javascript, /setZoom\(ZOOM_STEPS\[Math\.max\(0,zoomIndex-1\)\]\)/);
  assert.match(javascript, /setZoom\(ZOOM_STEPS\[Math\.min\(ZOOM_STEPS\.length-1,zoomIndex\+1\)\]\)/);
  assert.match(css, /\.zoom-step-button/);
  assert.match(css, /\.zoom-preset\.selected/);
});

test("switches instantly between mobile and desktop views", async () => {
  const [html, css, javascript] = await Promise.all([
    readProjectFile("docs/index.html"),
    readProjectFile("docs/styles.css"),
    readProjectFile("docs/app.js"),
  ]);

  assert.equal((html.match(/data-view-mode=/g) ?? []).length, 2);
  assert.match(html, /data-view-mode="mobile"/);
  assert.match(html, /data-view-mode="desktop"/);
  assert.match(javascript, /zoomLevel=mode==='mobile'\?20:100/);
  assert.match(javascript, /mount\.classList\.toggle\('mobile-view',viewMode==='mobile'\)/);
  assert.match(javascript, /mount\.scrollTo\(\{left:0,top:0,behavior:'smooth'\}\)/);
  assert.match(css, /\.sheet-viewport\.mobile-view/);
  assert.match(css, /touch-action:\s*pan-x pan-y pinch-zoom/);
  assert.match(css, /overscroll-behavior:\s*auto/);
  assert.match(css, /\.view-mode-button\.selected/);
});

test("filters categories and periods independently", async () => {
  const [html, javascript] = await Promise.all([
    readProjectFile("docs/index.html"),
    readProjectFile("docs/app.js"),
  ]);

  assert.match(html, /data-category="kataifi"/);
  assert.match(html, /data-category="choco"/);
  assert.match(html, /data-period="1d"/);
  assert.match(html, /data-period="7d"/);
  assert.match(javascript, /selectedCategory='all',columnLayout='metric'/);
  assert.match(javascript, /selectedCategory==='all'\|\|entry\.category===selectedCategory/);
  assert.match(javascript, /selectedPeriod!=='all'/);
  assert.match(javascript, /CATEGORY_KEYS=\{PISTACHIO_TOTALS:'pistachio',KATAIFI_TOTALS:'kataifi',CHOCO_TOTALS:'choco'\}/);
  assert.match(javascript, /applyButton\.addEventListener\('click',closeMenu\)/);
});

test("uses a three-line period, metric, and date header", async () => {
  const javascript = await readProjectFile("docs/app.js");

  assert.match(javascript, /datedHeaderFor=/);
  assert.match(javascript, /dated-header-period/);
  assert.match(javascript, /dated-header-metric/);
  assert.match(javascript, /dated-header-date/);
  assert.match(javascript, /headerParts\.period\+'\\n'\+headerParts\.metric\+'\\n'\+headerParts\.date/);
});

test("orders all-period columns by metric and keeps every column once", () => {
  const base = [0, 1, 2, 3, 4, 5];
  const periodStarts = [6, 24, 42, 60, 78, 96, 114, 132];
  const metricColumns = [];

  for (let metricOffset = 0; metricOffset < 18; metricOffset += 1) {
    periodStarts.forEach((periodStart) => metricColumns.push(periodStart + metricOffset));
  }

  const visible = [...base, ...metricColumns];
  assert.equal(visible.length, 150);
  assert.equal(new Set(visible).size, 150);
  assert.deepEqual(visible.slice(0, 6), base);
  assert.deepEqual(visible.slice(6, 14), [6, 24, 42, 60, 78, 96, 114, 132]);
  assert.deepEqual(visible.slice(14, 22), [7, 25, 43, 61, 79, 97, 115, 133]);
});

test("supports every independent menu close path", async () => {
  const [html, javascript] = await Promise.all([
    readProjectFile("docs/index.html"),
    readProjectFile("docs/app.js"),
  ]);

  assert.match(html, /id="menu-close"/);
  assert.match(html, /id="apply-view"/);
  assert.match(javascript, /closeButton\.addEventListener\('click',closeMenu\)/);
  assert.match(javascript, /applyButton\.addEventListener\('click',closeMenu\)/);
  assert.match(javascript, /event\.target===backdrop/);
  assert.match(javascript, /event\.key==='Escape'/);
  assert.match(javascript, /backdrop\.hidden=true/);
});

test("keeps clean frozen category labels", async () => {
  const javascript = await readProjectFile("docs/app.js");

  assert.match(javascript, /PISTACHIO_TOTALS:'PISTACHIO'/);
  assert.match(javascript, /KATAIFI_TOTALS:'KATAIFI'/);
  assert.match(javascript, /CHOCO_TOTALS:'CHOCOS'/);
  assert.doesNotMatch(javascript, /v:totalLabel/);
});
