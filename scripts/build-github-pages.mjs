import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const docs = path.join(root, "docs");
fs.mkdirSync(docs, { recursive: true });
fs.cpSync(path.join(root, "public", "product-images"), path.join(docs, "product-images"), { recursive: true });
fs.copyFileSync(path.join(root, "public", "og.png"), path.join(docs, "og.png"));
fs.copyFileSync(path.join(root, "app", "sheet-data.json"), path.join(docs, "sheet-data.json"));
fs.copyFileSync(path.join(root, "app", "sheet-layout.json"), path.join(docs, "sheet-layout.json"));

const periods = [
  ["all", "All periods", "Combined view of every period"],
  ["1d", "1 Day", "15aug2026"],
  ["range", "Range", "07jun2026_09jun2026"],
  ["7d", "7 Days", "03jun2026_09jun2026"],
  ["30d", "30 Days", "11may2026_09jun2026"],
  ["60d", "60 Days", "11apr2026_09jun2026"],
  ["90d", "90 Days", "12mar2026_09jun2026"],
  ["180d", "180 Days", "12dec2025_09jun2026"],
  ["365d", "365 Days", "10jun2025_09jun2026"],
];

const categories = [
  ["all", "All products", "Pistachio, Kataifi & Chocos", "#f8c94c"],
  ["pistachio", "Pistachio", "Pistachio products only", "#87cf63"],
  ["kataifi", "Kataifi", "Kataifi products only", "#ff9e5f"],
  ["choco", "Chocos", "Chocolate products only", "#c98cff"],
];

const periodButtons = periods.map(([key, label, detail]) => `
  <button class="period-option${key === "1d" ? " selected" : ""}" type="button" data-period="${key}" aria-pressed="${key === "1d"}">
    <span>${label}</span><small>${detail}</small>
  </button>`).join("");

const categoryButtons = categories.map(([key, label, detail, accent]) => `
  <button class="category-option${key === "kataifi" ? " selected" : ""}" type="button" data-category="${key}" aria-pressed="${key === "kataifi"}">
    <i style="background-color:${accent}" aria-hidden="true"></i><span>${label}</span><small>${detail}</small>
  </button>`).join("");

const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <title>VLADBOT Accounting — Mobile App</title>
  <meta name="description" content="An iPhone-focused VLADBOT accounting app with a compact settings bar, persistent bottom navigation, and the full spreadsheet experience.">
  <meta property="og:title" content="VLADBOT Accounting — Mobile App">
  <meta property="og:description" content="A focused mobile accounting interface with native-feeling navigation, zoom, filters, and frozen product images.">
  <meta property="og:type" content="website">
  <meta property="og:image" content="og.png">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="theme-color" content="#050713">
  <link rel="stylesheet" href="styles.css?v=10">
</head>
<body>
  <main class="workbook-shell">
    <header class="mobile-app-bar">
      <div class="mobile-app-title"><span>VLADBOT</span><strong><span id="app-category">Kataifi</span> · <span id="app-period">1 Day</span></strong></div>
      <button id="mobile-settings" class="mobile-settings-button" type="button" aria-label="Open settings"><span aria-hidden="true">⚙</span></button>
    </header>
    <section id="sheet" class="sheet-viewport mobile-view" aria-label="ACCOUNTING_ALL_PERIODS_V2 spreadsheet">
      <div class="loading">Loading ACCOUNTING_ALL_PERIODS_V2…</div>
    </section>

    <nav class="mobile-tab-bar" aria-label="Accounting navigation">
      <button id="mobile-sheet-home" class="mobile-tab active" type="button" aria-current="page"><span aria-hidden="true">▦</span><small>Sheet</small></button>
      <button class="mobile-tab" type="button" data-mobile-menu><span aria-hidden="true">◉</span><small>Products</small></button>
      <button class="mobile-tab" type="button" data-mobile-menu><span aria-hidden="true">◷</span><small>Periods</small></button>
      <button class="mobile-tab" type="button" data-mobile-menu><span aria-hidden="true">⚙</span><small>Settings</small></button>
    </nav>

    <div id="menu-backdrop" class="menu-backdrop" role="presentation" hidden>
      <aside class="period-menu" role="dialog" aria-modal="true" aria-labelledby="period-menu-title">
        <div class="period-menu-header">
          <div><p class="period-menu-eyebrow">ACCOUNTING VIEW</p><h2 id="period-menu-title">Settings</h2></div>
          <button id="menu-close" class="menu-close" type="button" aria-label="Close menu">×</button>
        </div>
        <div class="selection-summary" aria-live="polite"><span id="selected-category-label">Kataifi</span><b aria-hidden="true">+</b><span id="selected-period-label">1 Day</span></div>
        <div class="menu-divider"><span>Product category</span></div>
        <div class="category-grid" role="group" aria-label="Product category">${categoryButtons}</div>
        <div class="menu-divider period-divider"><span>Reporting period</span></div>
        <div class="period-grid">${periodButtons}</div>
        <div class="menu-divider zoom-divider"><span>Spreadsheet zoom</span></div>
        <section class="zoom-panel" aria-label="Spreadsheet zoom controls">
          <div class="zoom-stepper">
            <button id="zoom-out" class="zoom-step-button" type="button" aria-label="Zoom out"><span aria-hidden="true">−</span></button>
            <output id="zoom-value" class="zoom-value" aria-live="polite">Fit</output>
            <button id="zoom-in" class="zoom-step-button" type="button" aria-label="Zoom in"><span aria-hidden="true">+</span></button>
          </div>
          <div class="zoom-presets" role="group" aria-label="Zoom presets">
            <button class="zoom-preset" type="button" data-zoom="10" aria-pressed="false">10%</button>
            <button class="zoom-preset selected" type="button" data-zoom="20" aria-pressed="true">20%</button>
            <button class="zoom-preset" type="button" data-zoom="40" aria-pressed="false">40%</button>
            <button class="zoom-preset" type="button" data-zoom="60" aria-pressed="false">60%</button>
            <button class="zoom-preset" type="button" data-zoom="100" aria-pressed="false">100%</button>
          </div>
          <p>Drag with one finger. Pinch with two fingers to zoom around the point you touch.</p>
        </section>
        <div class="menu-divider layout-divider"><span>Column order</span></div>
        <div class="layout-switch" role="group" aria-label="Column order">
          <button class="layout-option selected" type="button" data-layout="metric" aria-pressed="true">
            <span>By metric</span><small>Sales together, ads together, and so on</small>
          </button>
          <button class="layout-option" type="button" data-layout="period" aria-pressed="false">
            <span>By period</span><small>All columns for each period together</small>
          </button>
        </div>
        <p id="current-period" class="current-period">Mobile · Showing Kataifi · 1 Day · By metric · fit width</p>
        <button id="apply-view" class="apply-view-button" type="button">Open this view</button>
      </aside>
    </div>
  </main>
  <script src="app.js?v=10" defer></script>
</body>
</html>`;

const css = fs.readFileSync(path.join(root, "app", "globals.css"), "utf8")
  .replace(/^@import\s+"tailwindcss";\s*/m, "");

const javascript = `const PERIODS=${JSON.stringify(periods)};
const CATEGORIES=${JSON.stringify(categories)};
const RANGES={"1d":[6,23],range:[24,41],"7d":[42,59],"30d":[60,77],"60d":[78,95],"90d":[96,113],"180d":[114,131],"365d":[132,149]};
const PERIOD_STARTS=[6,24,42,60,78,96,114,132];
const METRICS_PER_PERIOD=18;
const ZOOM_STEPS=[5,8,10,12,15,20,25,30,40,50,60,70,80,90,100,110,125,150,175,200];
const DATED_PERIODS=[{period:'1DAY',date:'15aug2026'},{period:'RANGE',date:'07jun2026_09jun2026'},{period:'7DAYS',date:'03jun2026_09jun2026'},{period:'30DAYS',date:'11may2026_09jun2026'},{period:'60DAYS',date:'11apr2026_09jun2026'},{period:'90DAYS',date:'12mar2026_09jun2026'},{period:'180DAYS',date:'12dec2025_09jun2026'},{period:'365DAYS',date:'10jun2025_09jun2026'}];
const METRIC_HEADERS=['PRONE','SALES$','ADS$','SALESQTY','CTR','CPC','ACOS','TACOS','REFUNQTY','REFUN$','VELDAYS','VELNEED','PROMO','REIMB','PRA+P','PRALL','NETPAY','SHIP'];
const LIVE_HEADERS={2:'PRICE',3:'COG',4:'BSR',5:'STOCK'};
const rgb=(c,f)=>c?'rgb('+c[0]+' '+c[1]+' '+c[2]+')':f;
const align=v=>v==='LEFT'?'flex-start':v==='RIGHT'?'flex-end':'center';
const valign=v=>v==='TOP'?'flex-start':v==='BOTTOM'?'flex-end':'center';
const textalign=v=>v==='LEFT'?'left':v==='RIGHT'?'right':'center';
const isHeaderRow=row=>row[0]&&row[0].v==='IMG'&&row[1]&&row[1].v==='SKU'&&row[2]&&row[2].v==='PRICE'&&row[3]&&row[3].v==='COG';
const datedHeaderFor=(cell,ci)=>{if(ci<6)return null;const period=DATED_PERIODS[Math.floor((ci-6)/METRICS_PER_PERIOD)],metric=METRIC_HEADERS[(ci-6)%METRICS_PER_PERIOD];return period&&metric?{period:period.period,metric,date:period.date}:null};
const liveHeaderFor=ci=>LIVE_HEADERS[ci]?{period:'LIVE',metric:LIVE_HEADERS[ci],date:'15aug2026'}:null;
const CATEGORY_LABELS={PISTACHIO_TOTALS:'PISTACHIO',KATAIFI_TOTALS:'KATAIFI',CHOCO_TOTALS:'CHOCOS'};
const CATEGORY_KEYS={PISTACHIO_TOTALS:'pistachio',KATAIFI_TOTALS:'kataifi',CHOCO_TOTALS:'choco'};
const prepareRow=(row,isHeader)=>{const totalCell=row.slice(0,4).find(cell=>cell.v&&cell.v.endsWith('_TOTALS')),totalKey=totalCell&&totalCell.v,categoryLabel=totalKey&&CATEGORY_LABELS[totalKey];return row.map((cell,ci)=>{if(isHeader&&ci===0)return{...cell,v:''};if(categoryLabel&&ci===0)return{...cell,v:categoryLabel,fs:8,h:'CENTER',va:'MIDDLE'};if(categoryLabel&&ci>=1&&ci<=3)return{...cell,v:''};return cell})};
Promise.all([fetch('sheet-data.json').then(r=>r.json()),fetch('sheet-layout.json').then(r=>r.json())]).then(([sheet,layout])=>{
  const columns=layout.columnWidths,rows=layout.rowHeights,images=layout.images;
  const measureContext=document.createElement('canvas').getContext('2d');
  const lastUsedRow=sheet.data.reduce((last,row,ri)=>row.some(cell=>String(cell.v||'').trim()!=='')||images[String(ri)]?ri:last,-1);
  const usedRows=sheet.data.slice(0,lastUsedRow+1),headerRowIndex=usedRows.findIndex(isHeaderRow),headerEntry=headerRowIndex>=0?{row:prepareRow(usedRows[headerRowIndex],true),sourceRowIndex:headerRowIndex,isHeader:true,isTotal:false,category:null}:null;
  let activeCategory=null;
  const categorizedRows=usedRows.flatMap((row,sourceRowIndex)=>{if(isHeaderRow(row))return[];const totalCell=row.slice(0,4).find(cell=>cell.v&&cell.v.endsWith('_TOTALS')),totalKey=totalCell&&totalCell.v;if(totalKey&&CATEGORY_KEYS[totalKey])activeCategory=CATEGORY_KEYS[totalKey];return[{row:prepareRow(row,false),sourceRowIndex,isHeader:false,isTotal:Boolean(totalKey),category:activeCategory}]});
  const mount=document.getElementById('sheet'),backdrop=document.getElementById('menu-backdrop'),closeButton=document.getElementById('menu-close'),applyButton=document.getElementById('apply-view'),status=document.getElementById('current-period'),categoryLabel=document.getElementById('selected-category-label'),periodLabel=document.getElementById('selected-period-label'),appCategory=document.getElementById('app-category'),appPeriod=document.getElementById('app-period'),zoomOutButton=document.getElementById('zoom-out'),zoomInButton=document.getElementById('zoom-in'),zoomValue=document.getElementById('zoom-value'),trigger=document.getElementById('mobile-settings');
  let selectedPeriod='1d',selectedCategory='kataifi',columnLayout='metric',zoomLevel=20,viewMode='mobile';
  const visibleColumns=()=>{
    const base=[0,1,2,3,4,5];
    if(selectedPeriod!=='all')return[...base,...Array.from({length:RANGES[selectedPeriod][1]-RANGES[selectedPeriod][0]+1},(_,i)=>RANGES[selectedPeriod][0]+i)];
    if(columnLayout==='period')return columns.map((_,i)=>i);
    const metricColumns=[];
    for(let metricOffset=0;metricOffset<METRICS_PER_PERIOD;metricOffset+=1){
      PERIOD_STARTS.forEach(periodStart=>metricColumns.push(periodStart+metricOffset));
    }
    return[...base,...metricColumns];
  };
  const adaptiveWidths=renderRows=>columns.map((fallbackWidth,ci)=>{if(ci===0)return Math.max(54,fallbackWidth);let widest=ci===1?86:28;renderRows.forEach(({row,isHeader})=>{const cell=row[ci];if(!cell)return;const headerParts=isHeader?datedHeaderFor(cell,ci):null,liveParts=isHeader?liveHeaderFor(ci):null,lines=headerParts?[headerParts.period,headerParts.metric,headerParts.date]:liveParts?[liveParts.period,liveParts.metric,liveParts.date]:[String(cell.v||'').replace(/\\s+/g,' ')],fontSize=headerParts||liveParts?7:(cell.fs||9);measureContext.font=(cell.b?'700 ':'400 ')+fontSize+'px Arial';lines.forEach(line=>{widest=Math.max(widest,measureContext.measureText(line).width+9)})});return Math.min(220,Math.ceil(widest))});
  const updateStatus=()=>{const periodName=PERIODS.find(p=>p[0]===selectedPeriod)[1],categoryName=CATEGORIES.find(c=>c[0]===selectedCategory)[1],viewName=viewMode==='mobile'?'Mobile':viewMode==='desktop'?'Desktop':viewMode==='full'?'Full':'Custom';periodLabel.textContent=periodName;categoryLabel.textContent=categoryName;appPeriod.textContent=periodName;appCategory.textContent=categoryName;status.textContent=viewName+' · Showing '+categoryName+' · '+periodName+' · By '+(columnLayout==='metric'?'metric':'period')+' · '+Math.round(zoomLevel)+'% zoom'};
  const updateViewControls=()=>{mount.classList.toggle('mobile-view',viewMode!=='desktop');mount.classList.toggle('desktop-view',viewMode==='desktop');document.querySelectorAll('[data-view-mode]').forEach(item=>{const active=item.dataset.viewMode===viewMode;item.classList.toggle('selected',active);item.setAttribute('aria-pressed',String(active))})};
  const updateZoomControls=()=>{zoomValue.textContent=Math.round(zoomLevel)+'%';zoomOutButton.disabled=zoomLevel<=2;zoomInButton.disabled=zoomLevel>=300;document.querySelectorAll('[data-zoom]').forEach(item=>{const active=Number(item.dataset.zoom)===zoomLevel;item.classList.toggle('selected',active);item.setAttribute('aria-pressed',String(active))})};
  const fitCurrentView=()=>{const grid=mount.querySelector('.sheet-grid'),contentWidth=Number(grid&&grid.dataset.baseWidth)||1;zoomLevel=Math.max(2,Math.min(100,Math.floor((mount.clientWidth/contentWidth)*100)));if(grid)grid.style.setProperty('--sheet-scale',String(zoomLevel/100));updateZoomControls();updateStatus()};
  const syncPeriodButtons=()=>document.querySelectorAll('[data-period]').forEach(item=>{const active=item.dataset.period===selectedPeriod;item.classList.toggle('selected',active);item.setAttribute('aria-pressed',String(active))});
  const setZoom=level=>{zoomLevel=level;viewMode=level===100?'desktop':'custom';updateViewControls();updateZoomControls();updateStatus();const grid=mount.querySelector('.sheet-grid');if(grid)grid.style.setProperty('--sheet-scale',String(zoomLevel/100))};
  const setViewMode=mode=>{viewMode=mode;if(mode==='desktop')zoomLevel=100;if(mode==='full'){selectedPeriod='all';syncPeriodButtons()}updateViewControls();render();if(mode!=='desktop')fitCurrentView();else{updateZoomControls();updateStatus()}mount.scrollTo({left:0,top:0,behavior:'smooth'})};
  const openMenu=()=>{backdrop.hidden=false;backdrop.setAttribute('aria-hidden','false');requestAnimationFrame(()=>backdrop.classList.add('open'));trigger.setAttribute('aria-expanded','true');closeButton.focus()};
  const closeMenu=()=>{backdrop.classList.remove('open');backdrop.hidden=true;backdrop.setAttribute('aria-hidden','true');trigger.setAttribute('aria-expanded','false');trigger.focus()};
  const render=()=>{
    const visible=visibleColumns(),filteredRows=categorizedRows.filter(entry=>selectedCategory==='all'||entry.category===selectedCategory),renderRows=[...(headerEntry?[headerEntry]:[]),...filteredRows],contentWidths=adaptiveWidths(renderRows),grid=document.createElement('div');
    grid.className='sheet-grid';grid.setAttribute('role','table');grid.setAttribute('aria-rowcount',renderRows.length);grid.setAttribute('aria-colcount',visible.length);grid.style.setProperty('--sheet-scale',String(zoomLevel/100));grid.style.setProperty('--header-height',rows[headerRowIndex]+'px');grid.style.gridTemplateColumns=visible.map(i=>'calc('+contentWidths[i]+'px * var(--sheet-scale))').join(' ');grid.dataset.baseWidth=String(visible.reduce((total,i)=>total+contentWidths[i],0));
    renderRows.forEach(({row,sourceRowIndex,isHeader,isTotal})=>visible.forEach(ci=>{
      const cell=row[ci],headerParts=isHeader?datedHeaderFor(cell,ci):null,liveParts=isHeader?liveHeaderFor(ci):null,el=document.createElement('div');el.className='sheet-cell'+(isHeader?' header-cell':'')+(isTotal?' total-cell':'')+(ci===0?' frozen-cell':'');el.setAttribute('role',isHeader?'columnheader':'cell');
      Object.assign(el.style,{height:'calc('+rows[sourceRowIndex]+'px * var(--sheet-scale))',width:'calc('+contentWidths[ci]+'px * var(--sheet-scale))',backgroundColor:rgb(cell.bg,'#fff'),color:rgb(cell.fg,'#111'),fontSize:'calc('+(cell.fs||9)+'px * var(--sheet-scale))',fontWeight:cell.b?'700':'400',fontStyle:cell.it?'italic':'normal',textDecoration:cell.u?'underline':'none',justifyContent:align(cell.h),alignItems:valign(cell.va),textAlign:textalign(cell.h),whiteSpace:isHeader?'normal':'nowrap'});
      if(isHeader&&ci===0){const label=document.createElement('span');label.className='image-column-header';label.textContent='IMG';label.setAttribute('aria-hidden','true');el.append(label)}
      else if(liveParts){const wrapper=document.createElement('span');wrapper.className='live-header-value';[['live-header-period',liveParts.period],['live-header-metric',liveParts.metric],['live-header-date',liveParts.date]].forEach(([className,value])=>{const part=document.createElement('span');part.className=className;part.textContent=value;wrapper.append(part)});el.title=liveParts.period+'\\n'+liveParts.metric+'\\n'+liveParts.date;el.append(wrapper)}
      else if(headerParts){const wrapper=document.createElement('span');wrapper.className='dated-header-value';[['dated-header-period',headerParts.period],['dated-header-metric',headerParts.metric],['dated-header-date',headerParts.date]].forEach(([className,value])=>{const part=document.createElement('span');part.className=className;part.textContent=value;wrapper.append(part)});el.title=headerParts.period+'\\n'+headerParts.metric+'\\n'+headerParts.date;el.append(wrapper)}
      else if(ci===0&&images[String(sourceRowIndex)]){const img=document.createElement('img');img.className='product-image';img.src=images[String(sourceRowIndex)].replace(/^\\//,'');img.alt=(row[1]&&row[1].v?row[1].v:'Product')+' product';img.loading='lazy';el.append(img)}
      else{const span=document.createElement('span');span.className='cell-value';span.textContent=cell.v||'';el.append(span)}
      grid.append(el)
    }));
    mount.replaceChildren(grid);
  };
  document.querySelectorAll('[data-category]').forEach(button=>button.addEventListener('click',()=>{selectedCategory=button.dataset.category;document.querySelectorAll('[data-category]').forEach(item=>{const active=item.dataset.category===selectedCategory;item.classList.toggle('selected',active);item.setAttribute('aria-pressed',String(active))});render();if(viewMode!=='desktop')fitCurrentView();else updateStatus();mount.scrollTop=0}));
  document.querySelectorAll('[data-period]').forEach(button=>button.addEventListener('click',()=>{selectedPeriod=button.dataset.period;syncPeriodButtons();render();if(viewMode!=='desktop')fitCurrentView();else updateStatus();mount.scrollLeft=0}));
  zoomOutButton.addEventListener('click',()=>setZoom([...ZOOM_STEPS].reverse().find(level=>level<zoomLevel)||2));
  zoomInButton.addEventListener('click',()=>setZoom(ZOOM_STEPS.find(level=>level>zoomLevel)||300));
  document.querySelectorAll('[data-zoom]').forEach(button=>button.addEventListener('click',()=>setZoom(Number(button.dataset.zoom))));
  document.querySelectorAll('[data-view-mode]').forEach(button=>button.addEventListener('click',()=>setViewMode(button.dataset.viewMode)));
  document.querySelectorAll('[data-layout]').forEach(button=>button.addEventListener('click',()=>{columnLayout=button.dataset.layout;document.querySelectorAll('[data-layout]').forEach(item=>{const active=item.dataset.layout===columnLayout;item.classList.toggle('selected',active);item.setAttribute('aria-pressed',String(active))});render();if(viewMode!=='desktop')fitCurrentView();else updateStatus();mount.scrollLeft=0}));
  trigger.addEventListener('click',openMenu);document.querySelectorAll('[data-mobile-menu]').forEach(button=>button.addEventListener('click',openMenu));document.getElementById('mobile-sheet-home').addEventListener('click',()=>mount.scrollTo({left:0,top:0,behavior:'smooth'}));
  backdrop.addEventListener('mousedown',event=>{if(event.target===backdrop)closeMenu()});closeButton.addEventListener('click',closeMenu);applyButton.addEventListener('click',closeMenu);document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!backdrop.hidden)closeMenu()});
  let pinchStart=null;
  const touchDistance=touches=>Math.hypot(touches[1].clientX-touches[0].clientX,touches[1].clientY-touches[0].clientY);
  const touchCenter=touches=>{const bounds=mount.getBoundingClientRect();return{x:(touches[0].clientX+touches[1].clientX)/2-bounds.left,y:(touches[0].clientY+touches[1].clientY)/2-bounds.top}};
  mount.addEventListener('touchstart',event=>{if(event.touches.length!==2)return;const midpoint=touchCenter(event.touches),scale=zoomLevel/100;pinchStart={distance:touchDistance(event.touches),zoom:zoomLevel,contentX:(mount.scrollLeft+midpoint.x)/scale,contentY:(mount.scrollTop+midpoint.y)/scale}},{passive:true});
  mount.addEventListener('touchmove',event=>{if(!pinchStart||event.touches.length!==2)return;event.preventDefault();const midpoint=touchCenter(event.touches),nextZoom=Math.max(2,Math.min(300,pinchStart.zoom*(touchDistance(event.touches)/pinchStart.distance)));zoomLevel=Math.round(nextZoom*10)/10;viewMode='custom';const grid=mount.querySelector('.sheet-grid');if(grid)grid.style.setProperty('--sheet-scale',String(zoomLevel/100));updateViewControls();updateZoomControls();updateStatus();const scale=zoomLevel/100;mount.scrollLeft=pinchStart.contentX*scale-midpoint.x;mount.scrollTop=pinchStart.contentY*scale-midpoint.y},{passive:false});
  const endPinch=event=>{if(event.touches.length<2)pinchStart=null};mount.addEventListener('touchend',endPinch,{passive:true});mount.addEventListener('touchcancel',endPinch,{passive:true});
  window.addEventListener('resize',()=>{if(viewMode==='mobile'||viewMode==='full')fitCurrentView()});
  updateViewControls();render();requestAnimationFrame(fitCurrentView);
}).catch(error=>{document.querySelector('.loading').textContent='Unable to load the accounting sheet.';console.error(error)});`;

fs.writeFileSync(path.join(docs, "index.html"), html);
fs.writeFileSync(path.join(docs, "styles.css"), css);
fs.writeFileSync(path.join(docs, "app.js"), javascript);
fs.writeFileSync(path.join(docs, ".nojekyll"), "");
console.log(JSON.stringify({ output: docs, files: fs.readdirSync(docs).length, periods: periods.length }));
