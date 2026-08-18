const PERIODS=[["all","All periods","Combined view of every period"],["1d","1 Day","09jun2026"],["range","Range","07jun2026_09jun2026"],["7d","7 Days","03jun2026_09jun2026"],["30d","30 Days","11may2026_09jun2026"],["60d","60 Days","11apr2026_09jun2026"],["90d","90 Days","12mar2026_09jun2026"],["180d","180 Days","12dec2025_09jun2026"],["365d","365 Days","10jun2025_09jun2026"]];
const CATEGORIES=[["all","All products","Pistachio, Kataifi & Chocos","#f8c94c"],["pistachio","Pistachio","Pistachio products only","#87cf63"],["kataifi","Kataifi","Kataifi products only","#ff9e5f"],["choco","Chocos","Chocolate products only","#c98cff"]];
const RANGES={"1d":[6,23],range:[24,41],"7d":[42,59],"30d":[60,77],"60d":[78,95],"90d":[96,113],"180d":[114,131],"365d":[132,149]};
const PERIOD_STARTS=[6,24,42,60,78,96,114,132];
const METRICS_PER_PERIOD=18;
const ZOOM_STEPS=[20,25,30,40,50,60,70,80,90,100,110,125,150];
const DATED_PERIODS=[{period:'1DAY',date:'09jun2026'},{period:'RANGE',date:'07jun2026_09jun2026'},{period:'7DAYS',date:'03jun2026_09jun2026'},{period:'30DAYS',date:'11may2026_09jun2026'},{period:'60DAYS',date:'11apr2026_09jun2026'},{period:'90DAYS',date:'12mar2026_09jun2026'},{period:'180DAYS',date:'12dec2025_09jun2026'},{period:'365DAYS',date:'10jun2025_09jun2026'}];
const METRIC_LABELS={'SALES_$':'SALES','ADS_$':'ADS'};
const rgb=(c,f)=>c?'rgb('+c[0]+' '+c[1]+' '+c[2]+')':f;
const align=v=>v==='LEFT'?'flex-start':v==='RIGHT'?'flex-end':'center';
const valign=v=>v==='TOP'?'flex-start':v==='BOTTOM'?'flex-end':'center';
const textalign=v=>v==='LEFT'?'left':v==='RIGHT'?'right':'center';
const isHeaderRow=row=>row[0]&&row[0].v==='IMG'&&row[1]&&row[1].v==='SKU'&&row[2]&&row[2].v==='PRICE'&&row[3]&&row[3].v==='COG';
const datedHeaderFor=(cell,ci)=>{if(ci<6)return null;const period=DATED_PERIODS[Math.floor((ci-6)/METRICS_PER_PERIOD)],sourceMetric=(cell.v||'').split('\n').at(-1);return period&&sourceMetric?{period:period.period,metric:METRIC_LABELS[sourceMetric]||sourceMetric,date:period.date}:null};
const CATEGORY_LABELS={PISTACHIO_TOTALS:'PISTACHIO',KATAIFI_TOTALS:'KATAIFI',CHOCO_TOTALS:'CHOCOS'};
const CATEGORY_KEYS={PISTACHIO_TOTALS:'pistachio',KATAIFI_TOTALS:'kataifi',CHOCO_TOTALS:'choco'};
const prepareRow=(row,isHeader)=>{const totalCell=row.slice(0,4).find(cell=>cell.v&&cell.v.endsWith('_TOTALS')),totalKey=totalCell&&totalCell.v,categoryLabel=totalKey&&CATEGORY_LABELS[totalKey];return row.map((cell,ci)=>{if(isHeader&&ci===0)return{...cell,v:''};if(categoryLabel&&ci===0)return{...cell,v:categoryLabel,fs:8,h:'CENTER',va:'MIDDLE'};if(categoryLabel&&ci>=1&&ci<=3)return{...cell,v:''};return cell})};
Promise.all([fetch('sheet-data.json').then(r=>r.json()),fetch('sheet-layout.json').then(r=>r.json())]).then(([sheet,layout])=>{
  const columns=layout.columnWidths,rows=layout.rowHeights,images=layout.images;
  const lastUsedRow=sheet.data.reduce((last,row,ri)=>row.some(cell=>String(cell.v||'').trim()!=='')||images[String(ri)]?ri:last,-1);
  const usedRows=sheet.data.slice(0,lastUsedRow+1),headerRowIndex=usedRows.findIndex(isHeaderRow),headerEntry=headerRowIndex>=0?{row:prepareRow(usedRows[headerRowIndex],true),sourceRowIndex:headerRowIndex,isHeader:true,category:null}:null;
  let activeCategory=null;
  const categorizedRows=usedRows.flatMap((row,sourceRowIndex)=>{if(isHeaderRow(row))return[];const totalCell=row.slice(0,4).find(cell=>cell.v&&cell.v.endsWith('_TOTALS')),totalKey=totalCell&&totalCell.v;if(totalKey&&CATEGORY_KEYS[totalKey])activeCategory=CATEGORY_KEYS[totalKey];return[{row:prepareRow(row,false),sourceRowIndex,isHeader:false,category:activeCategory}]});
  const mount=document.getElementById('sheet'),backdrop=document.getElementById('menu-backdrop'),closeButton=document.getElementById('menu-close'),applyButton=document.getElementById('apply-view'),status=document.getElementById('current-period'),categoryLabel=document.getElementById('selected-category-label'),periodLabel=document.getElementById('selected-period-label'),zoomOutButton=document.getElementById('zoom-out'),zoomInButton=document.getElementById('zoom-in'),zoomValue=document.getElementById('zoom-value');
  let selectedPeriod='all',selectedCategory='all',columnLayout='metric',zoomLevel=100,viewMode='desktop',trigger;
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
  const updateStatus=()=>{const periodName=PERIODS.find(p=>p[0]===selectedPeriod)[1],categoryName=CATEGORIES.find(c=>c[0]===selectedCategory)[1],viewName=viewMode==='mobile'?'Mobile':viewMode==='desktop'?'Desktop':'Custom';periodLabel.textContent=periodName;categoryLabel.textContent=categoryName;status.textContent=viewName+' · Showing '+categoryName+' · '+periodName+' · By '+(columnLayout==='metric'?'metric':'period')+' · '+zoomLevel+'% zoom'};
  const updateViewControls=()=>{mount.classList.toggle('mobile-view',viewMode==='mobile');mount.classList.toggle('desktop-view',viewMode!=='mobile');document.querySelectorAll('[data-view-mode]').forEach(item=>{const active=item.dataset.viewMode===viewMode;item.classList.toggle('selected',active);item.setAttribute('aria-pressed',String(active))})};
  const updateZoomControls=()=>{const zoomIndex=ZOOM_STEPS.indexOf(zoomLevel);zoomValue.textContent=zoomLevel+'%';zoomOutButton.disabled=zoomIndex===0;zoomInButton.disabled=zoomIndex===ZOOM_STEPS.length-1;document.querySelectorAll('[data-zoom]').forEach(item=>{const active=Number(item.dataset.zoom)===zoomLevel;item.classList.toggle('selected',active);item.setAttribute('aria-pressed',String(active))})};
  const setZoom=level=>{zoomLevel=level;viewMode=level===20?'mobile':level===100?'desktop':'custom';updateViewControls();updateZoomControls();updateStatus();requestAnimationFrame(render)};
  const setViewMode=mode=>{viewMode=mode;zoomLevel=mode==='mobile'?20:100;updateViewControls();updateZoomControls();updateStatus();requestAnimationFrame(()=>{render();mount.scrollTo({left:0,top:0,behavior:'smooth'})})};
  const openMenu=()=>{backdrop.hidden=false;backdrop.setAttribute('aria-hidden','false');requestAnimationFrame(()=>backdrop.classList.add('open'));trigger.setAttribute('aria-expanded','true');closeButton.focus()};
  const closeMenu=()=>{backdrop.classList.remove('open');backdrop.hidden=true;backdrop.setAttribute('aria-hidden','true');trigger.setAttribute('aria-expanded','false');trigger.focus()};
  const render=()=>{
    const visible=visibleColumns(),filteredRows=categorizedRows.filter(entry=>selectedCategory==='all'||entry.category===selectedCategory),renderRows=[...(headerEntry?[headerEntry]:[]),...filteredRows],grid=document.createElement('div');
    grid.className='sheet-grid';grid.setAttribute('role','table');grid.setAttribute('aria-rowcount',renderRows.length);grid.setAttribute('aria-colcount',visible.length);grid.style.gridTemplateColumns=visible.map(i=>columns[i]+'px').join(' ');grid.style.zoom=String(zoomLevel/100);
    renderRows.forEach(({row,sourceRowIndex,isHeader})=>visible.forEach(ci=>{
      const cell=row[ci],headerParts=isHeader?datedHeaderFor(cell,ci):null,el=document.createElement('div');el.className='sheet-cell'+(isHeader?' header-cell':'')+(ci===0?' frozen-cell':'');el.setAttribute('role',isHeader?'columnheader':'cell');
      Object.assign(el.style,{height:rows[sourceRowIndex]+'px',width:columns[ci]+'px',backgroundColor:rgb(cell.bg,'#fff'),color:rgb(cell.fg,'#111'),fontSize:(cell.fs||9)+'px',fontWeight:cell.b?'700':'400',fontStyle:cell.it?'italic':'normal',textDecoration:cell.u?'underline':'none',justifyContent:align(cell.h),alignItems:valign(cell.va),textAlign:textalign(cell.h),whiteSpace:cell.w==='WRAP'?'pre-line':'pre'});
      if(isHeader&&ci===0){trigger=document.createElement('button');trigger.className='menu-trigger';trigger.type='button';trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-expanded','false');trigger.innerHTML='<span class="menu-trigger-icon" aria-hidden="true">☰</span><span>Filters</span>';trigger.addEventListener('click',openMenu);el.append(trigger)}
      else if(headerParts){const wrapper=document.createElement('span');wrapper.className='dated-header-value';[['dated-header-period',headerParts.period],['dated-header-metric',headerParts.metric],['dated-header-date',headerParts.date]].forEach(([className,value])=>{const part=document.createElement('span');part.className=className;part.textContent=value;wrapper.append(part)});el.title=headerParts.period+'\n'+headerParts.metric+'\n'+headerParts.date;el.append(wrapper)}
      else if(ci===0&&images[String(sourceRowIndex)]){const img=document.createElement('img');img.className='product-image';img.src=images[String(sourceRowIndex)].replace(/^\//,'');img.alt=(row[1]&&row[1].v?row[1].v:'Product')+' product';img.loading='lazy';el.append(img)}
      else{const span=document.createElement('span');span.className='cell-value';span.textContent=cell.v||'';el.append(span)}
      grid.append(el)
    }));
    mount.replaceChildren(grid);mount.scrollLeft=0;
  };
  document.querySelectorAll('[data-category]').forEach(button=>button.addEventListener('click',()=>{selectedCategory=button.dataset.category;document.querySelectorAll('[data-category]').forEach(item=>{const active=item.dataset.category===selectedCategory;item.classList.toggle('selected',active);item.setAttribute('aria-pressed',String(active))});updateStatus();requestAnimationFrame(render)}));
  document.querySelectorAll('[data-period]').forEach(button=>button.addEventListener('click',()=>{selectedPeriod=button.dataset.period;document.querySelectorAll('[data-period]').forEach(item=>{const active=item.dataset.period===selectedPeriod;item.classList.toggle('selected',active);item.setAttribute('aria-pressed',String(active))});updateStatus();requestAnimationFrame(render)}));
  zoomOutButton.addEventListener('click',()=>{const zoomIndex=ZOOM_STEPS.indexOf(zoomLevel);setZoom(ZOOM_STEPS[Math.max(0,zoomIndex-1)])});
  zoomInButton.addEventListener('click',()=>{const zoomIndex=ZOOM_STEPS.indexOf(zoomLevel);setZoom(ZOOM_STEPS[Math.min(ZOOM_STEPS.length-1,zoomIndex+1)])});
  document.querySelectorAll('[data-zoom]').forEach(button=>button.addEventListener('click',()=>setZoom(Number(button.dataset.zoom))));
  document.querySelectorAll('[data-view-mode]').forEach(button=>button.addEventListener('click',()=>setViewMode(button.dataset.viewMode)));
  document.querySelectorAll('[data-layout]').forEach(button=>button.addEventListener('click',()=>{columnLayout=button.dataset.layout;document.querySelectorAll('[data-layout]').forEach(item=>{const active=item.dataset.layout===columnLayout;item.classList.toggle('selected',active);item.setAttribute('aria-pressed',String(active))});updateStatus();requestAnimationFrame(render)}));
  backdrop.addEventListener('mousedown',event=>{if(event.target===backdrop)closeMenu()});closeButton.addEventListener('click',closeMenu);applyButton.addEventListener('click',closeMenu);document.addEventListener('keydown',event=>{if(event.key==='Escape'&&!backdrop.hidden)closeMenu()});
  updateViewControls();updateZoomControls();render();
}).catch(error=>{document.querySelector('.loading').textContent='Unable to load the accounting sheet.';console.error(error)});