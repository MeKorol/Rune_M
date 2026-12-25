/* ============================================================
   1. КОНСТАНТЫ
   ============================================================ */
const RUNE_W = 60;
const RUNE_H = 100;
const RUNE_HALF_W = RUNE_W / 2;
const RUNE_HALF_H = RUNE_H / 2;
const GRID_INSET_L = 96;
const GRID_INSET_R = 24;
const GRID_INSET_T = 24;
const GRID_INSET_B = 24;

const HISTORY_LIMIT = 50;
const STORAGE_KEY = "runes_project_v14";
const STORAGE_VERSION = 14;

/* ============================================================
   2. СОСТОЯНИЕ (глобальные переменные)
   ============================================================ */
let nextRuneId = 1;
let isRestoring = false;

const history = [];
let historyIndex = -1;

let zoom = 1;
let panX = 0;
let panY = 0;
const activePointers = new Map();
let panLast = { x: null, y: null };

let rotMode = "individual";
let selectedRunes = new Set();
let primaryRune = null;
let deleteMode = false;

let lassoActive = false;
let lassoPointerDown = false;
let lassoStartClient = { x: 0, y: 0 };
let lassoStart = { x: 0, y: 0 };
let lassoRect  = { x: 0, y: 0, w: 0, h: 0 };
let lassoPressTimer = null;
let lassoTarget = null;
let lassoMoved = false;

let pinchStartDist = 0;
let pinchStartZoom = 1;

let contextMenuTarget = null;
let longPressTimer = null;
let dragGhost = null;
let startX = 0, startY = 0;
let isDragging = false;
let pressTimer = null;
let activeCard = null;

/* ============================================================
   3. DOM-ССЫЛКИ
   ============================================================ */
const workspace = document.getElementById('workspace');
const canvasLayer = document.getElementById('canvasLayer');
const lasso = document.getElementById('lasso');
const grid = document.getElementById('grid');
const runeTrack = document.getElementById('runeTrack');
const hint = document.getElementById('hint');

const gridDialog = document.getElementById('gridDialog');
const magnetDialog = document.getElementById('magnetDialog');

const contextMenu = document.getElementById('contextMenu');
const cmDelete = document.getElementById('cmDelete');
const cmDuplicate = document.getElementById('cmDuplicate');
const cmPin = document.getElementById('cmPin');
const cmCenter = document.getElementById('cmCenter');
const deleteBtn = document.getElementById('deleteBtn');

const transformPanel = document.getElementById('transformPanel');
const rotRange = document.getElementById('rotRange');
const scaleRange = document.getElementById('scaleRange');
const scaleOut   = document.getElementById('scaleOut');
const strokeRange = document.getElementById('strokeRange');
const strokeOut   = document.getElementById('strokeOut');
const rotOut = document.getElementById('rotOut');
const flipXBtn = document.getElementById('flipXBtn');
const flipYBtn = document.getElementById('flipYBtn');
const resetBtn = document.getElementById('resetBtn');
const rotModeBtn = document.getElementById('rotModeBtn');
const tpCount = document.getElementById('tpCount');

const colsRange = document.getElementById('colsRange');
const rowsRange = document.getElementById('rowsRange');
const opacityRange = document.getElementById('opacityRange');
const colsOut = document.getElementById('colsOut');
const rowsOut = document.getElementById('rowsOut');
const opacityOut = document.getElementById('opacityOut');

const ZOOM_STEPS = [0.5, 1, 1.5];
let zoomStepIndex = 1;  // стартуем со 100%

/* ============================================================
   4. СОСТОЯНИЕ СЕТКИ
   ============================================================ */
const state = {
  magnet: false,
  magnetMode: "no_grid_vert",
  gridVisible: true,
  gridCols: 3,
  gridRows: 3,
  gridOpacity: 0.25
};

/* ============================================================
   Все 24 руны Старшего Футарка (viewBox 0 0 40 90)
   ============================================================ */
const RUNES = {
  // ᚠ Феху — скот, богатство
  "ᚠ": { viewBox:"0 0 40 90", paths:[
    "M8 4 V86",
    "M8 22 L32 4",
    "M8 48 L32 30"
  ]},

  // ᚢ Уруз — тур, сила
  "ᚢ": { viewBox:"0 0 40 90", paths:[
    "M8 4 V86",
    "M8 4 L32 30",
    "M32 30 V86"
  ]},

  // ᚦ Турисаз — турс, защита
  "ᚦ": { viewBox:"0 0 40 90", paths:[
    "M8 4 V86",
    "M8 22 L32 45",
    "M8 68 L32 45"
  ]},

  // ᚨ Ансуз — бог, слово
  "ᚨ": { viewBox:"0 0 40 90", paths:[
    "M8 4 V86",
    "M8 4 L32 24",
    "M8 34 L32 54"
  ]},

  // ᚱ Райдо — путь, движение
  "ᚱ": { viewBox:"0 0 40 90", paths:[
    "M8 4 V86",
    "M8 48 L32 86",
    "M8 48 L30 30 L8 14"
  ]},

  // ᚲ Кано — факел, знание
  "ᚲ": { viewBox:"0 0 40 90", paths:[
    "M32 4 L8 45 L32 86"
  ]},

  // ᚷ Гебо — дар, партнёрство
  "ᚷ": { viewBox:"0 0 40 90", paths:[
    "M8 4 L32 86",
    "M32 4 L8 86"
  ]},

  // ᚹ Вуньо — радость
  "ᚹ": { viewBox:"0 0 40 90", paths:[
    "M8 4 V86",
    "M8 4 L32 28 L8 52"
  ]},

  // ᚺ Хагалаз — град, разрушение
  "ᚺ": { viewBox:"0 0 40 90", paths:[
    "M8 4 V86",
    "M32 4 V86",
    "M8 28 L32 54"
  ]},

  // ᚾ Наутиз — нужда, терпение
  "ᚾ": { viewBox:"0 0 40 90", paths:[
    "M20 4 V86",
    "M8 28 L32 54"
  ]},

  // ᛁ Иса — лёд, застой
  "ᛁ": { viewBox:"0 0 40 90", paths:[
    "M20 4 V86"
  ]},

  // ᛃ Йера — урожай, цикл
  "ᛃ": { viewBox:"0 0 40 90", paths:[
    "M16 35 L36 60 L16 86",
	"M20 5 L0 30 L20 55"
  ]},

  // ᛇ Эйваз — тигр, защита
  "ᛇ": { viewBox:"0 0 40 90", paths:[
    "M20 4 V80",
    "M20 4 L40 30",
    "M0 54 L20 80"
  ]},

  // ᛈ Перт — тайна, судьба
  "ᛈ": { viewBox:"0 0 40 90", paths:[
    "M8 4 V86",
    "M8 4 L24 20 L40 4",
    "M40 86 L24 66 L8 86"
  ]},

  // ᛉ Альгиз — лось, защита
  "ᛉ": { viewBox:"0 0 40 90", paths:[
    "M20 4 V86",
    "M0 4 L20 25 L40 4"
  ]},

  // ᛊ Соулу — солнце, победа
  "ᛊ": { viewBox:"0 0 40 90", paths:[
    "M38 8 L8 46 L38 46 L10 86"
  ]},

  // ᛏ Тейваз — Тюр, справедливость
  "ᛏ": { viewBox:"0 0 40 90", paths:[
    "M20 4 V86",
    "M0 25 L20 4 L40 24"
  ]},

  // ᛒ Беркана — берёза, рост
  "ᛒ": { viewBox:"0 0 40 90", paths:[
    "M8 4 V86",
    "M8 4 L32 24 L8 48",
    "M8 42 L32 66 L8 86"
  ]},

  // ᛖ Эваз — конь, движение
  "ᛖ": { viewBox:"0 0 40 90", paths:[
    "M0 4 V86",
    "M40 4 V86",
    "M0 4 L20 25 L40 4"
  ]},

  // ᛗ Манназ — человек
  "ᛗ": { viewBox:"0 0 40 90", paths:[
    "M0 4 V86",
    "M40 4 V86",
    "M0 4 L40 50",
    "M40 4 L0 50"
  ]},

  // ᛚ Лагуз — вода, поток
  "ᛚ": { viewBox:"0 0 40 90", paths:[
    "M12 4 V86",
    "M12 4 L32 32"
  ]},

  // ᛝ Ингуз — Инг, плодородие
  "ᛝ": { viewBox:"0 0 40 90", paths:[
    "M0 4 L20 25 L40 4",
    "M20 25 L0 45 L20 65",
    "M20 25 L40 45 L20 65",
    "M0 86 L20 65 L40 86"
  ]},

  // ᛟ Отал — наследие
  "ᛟ": { viewBox:"0 0 40 90", paths:[
    "M40 86 L0 30 L20 4",
    "M0 86 L40 30 L20 4"
  ]},

  // ᛞ Дагаз — день, трансформация
  "ᛞ": { viewBox:"0 0 40 90", paths:[
    "M0 4 V86",
    "M40 4 V86",
    "M0 4 L40 86",
    "M40 4 L0 86"
  ]}
};

function runeSVG(sym, mode = "field"){
  const r = RUNES[sym];
  const cls = mode === "preview" ? "rune-preview" : "rune-full";
  return `<svg class="${cls}" viewBox="${r.viewBox}">${
    r.paths.map(p=>`<path d="${p}"/>`).join("")
  }</svg>`;
}

/* ============================================================
   Zoom — три ступени: 50% / 100% / 150%
   ============================================================ */

function applyZoomPan(){
  canvasLayer.style.transform =
    `translate(${panX}px, ${panY}px) scale(${zoom})`;
  updateZoomIndicator();
}

function screenToWorld(clientX, clientY){
  const wsRect = workspace.getBoundingClientRect();
  return {
    x: (clientX - wsRect.left - panX) / zoom,
    y: (clientY - wsRect.top  - panY) / zoom
  };
}

function setZoomStep(index, centerClientX, centerClientY){
  index = Math.max(0, Math.min(ZOOM_STEPS.length - 1, index));
  if(index === zoomStepIndex) return;

  const newZoom = ZOOM_STEPS[index];

  const wsRect = workspace.getBoundingClientRect();
  const cx = (centerClientX ?? (wsRect.left + wsRect.width  / 2)) - wsRect.left;
  const cy = (centerClientY ?? (wsRect.top  + wsRect.height / 2)) - wsRect.top;

  const wx = (cx - panX) / zoom;
  const wy = (cy - panY) / zoom;

  zoom = newZoom;
  zoomStepIndex = index;

  panX = cx - wx * zoom;
  panY = cy - wy * zoom;

  applyZoomPan();
}

function zoomIn(centerClientX, centerClientY){
  setZoomStep(zoomStepIndex + 1, centerClientX, centerClientY);
}

function zoomOut(centerClientX, centerClientY){
  setZoomStep(zoomStepIndex - 1, centerClientX, centerClientY);
}

function resetZoomPan(){
  zoomStepIndex = 1;
  zoom = 1;
  panX = 0;
  panY = 0;
  applyZoomPan();
}

function updateZoomIndicator(){
  const el = document.getElementById('zoomIndicator');
  if(el) el.textContent = Math.round(zoom * 100) + '%';
  // блокируем кнопки на крайних ступенях
  const inBtn = document.getElementById('zoomIn');
  const outBtn = document.getElementById('zoomOut');
  if(inBtn)  inBtn.disabled  = (zoomStepIndex >= ZOOM_STEPS.length - 1);
  if(outBtn) outBtn.disabled = (zoomStepIndex <= 0);
}

document.getElementById('zoomIn').addEventListener('click', ()=> zoomIn());
document.getElementById('zoomOut').addEventListener('click', ()=> zoomOut());
document.getElementById('zoomReset').addEventListener('click', resetZoomPan);

/* ============================================================
   Сборка слайдера рун
   ============================================================ */
Object.keys(RUNES).forEach(sym=>{
  const card = document.createElement('div');
  card.className = 'rune-card';
  card.dataset.rune = sym;
  card.innerHTML = runeSVG(sym, "preview");   // ← preview
  runeTrack.appendChild(card);
});

/* ============================================================
   Боковая панель
   ============================================================ */
function bindToolBtn(id, onClick){
  const btn = document.getElementById(id);
  btn.addEventListener('pointerdown', ()=>{
    btn.classList.add('pressed');
    setTimeout(()=>btn.classList.remove('pressed'), 500);
  });
  btn.addEventListener('click', onClick);
}

bindToolBtn('gridBtn', ()=>{
  // Открываем диалог настроек сетки
  gridDialog.showModal();
});

bindToolBtn('magnetBtn', ()=>{
  // Открываем диалог настроек магнита
  // синхронизируем радио с текущим состоянием
  magnetDialog.querySelectorAll('input[name="magnetMode"]').forEach(r=>{
    r.checked = (r.value === state.magnetMode);
  });
  magnetDialog.showModal();
});

bindToolBtn('undoBtn', undo);
bindToolBtn('redoBtn', redo);

rotModeBtn.addEventListener('click', ()=>{
  rotMode = rotMode === 'individual' ? 'around-center' : 'individual';
  rotModeBtn.classList.toggle('on', rotMode === 'around-center');
  rotModeBtn.title = rotMode === 'individual'
    ? 'Режим поворота: индивидуально'
    : 'Режим поворота: от общего центра';
  if(navigator.vibrate) navigator.vibrate(10);
});

let rotDragStart = 0;
let rotDragStartValues = new Map();   // el → rot до начала
let rotDragStartPositions = new Map();// el → {x, y} до начала
let groupCenter = { x: 0, y: 0 };     // центр масс группы

rotRange.addEventListener('pointerdown', ()=>{
  if(selectedRunes.size === 0) return;
  rotDragStart = +rotRange.value;
  rotDragStartValues.clear();
  rotDragStartPositions.clear();

  let sumX = 0, sumY = 0, count = 0;
  selectedRunes.forEach(el=>{
    rotDragStartValues.set(el, parseFloat(el.dataset.rot || 0));
    const x = parseFloat(el.style.left) || 0;
    const y = parseFloat(el.style.top)  || 0;
    rotDragStartPositions.set(el, { x, y });
    sumX += x + RUNE_HALF_W;
    sumY += y + RUNE_HALF_H;
    count++;
  });
  groupCenter = { x: sumX / count, y: sumY / count };
});

rotRange.addEventListener('input', ()=>{
  if(selectedRunes.size === 0) return;
  const delta = (+rotRange.value) - rotDragStart;
  const rad = delta * Math.PI / 180;

  if(rotMode === 'individual'){
    // каждая руна — вокруг своего центра
    rotDragStartValues.forEach((startRot, el)=>{
      let newRot = startRot + delta;
      while(newRot > 180) newRot -= 360;
      while(newRot < -180) newRot += 360;
      el.dataset.rot = newRot;
      applyTransform(el);
    });
  } else {
    // группа — вокруг общего центра
    rotDragStartPositions.forEach((start, el)=>{
      const startRot = rotDragStartValues.get(el) || 0;

      // центр руны до поворота
      const cx = start.x + RUNE_HALF_W;
      const cy = start.y + RUNE_HALF_H;

      // вектор от центра группы до центра руны
      const dx = cx - groupCenter.x;
      const dy = cy - groupCenter.y;

      // поворачиваем вектор на delta
      const nx = groupCenter.x + dx * Math.cos(rad) - dy * Math.sin(rad);
      const ny = groupCenter.y + dx * Math.sin(rad) + dy * Math.cos(rad);

      // новая позиция левого верхнего угла
      let newX = nx - RUNE_HALF_W;
      let newY = ny - RUNE_HALF_H;

      // ограничиваем по краям
      const wsRect = workspace.getBoundingClientRect();
      newX = Math.max(0, Math.min(newX, wsRect.width  - RUNE_W));
      newY = Math.max(0, Math.min(newY, wsRect.height - RUNE_H));

      el.style.left = newX + 'px';
      el.style.top  = newY + 'px';

      // и поворачиваем саму руну
      let newRot = startRot + delta;
      while(newRot > 180) newRot -= 360;
      while(newRot < -180) newRot += 360;
      el.dataset.rot = newRot;
      applyTransform(el);
    });
  }
  rotOut.textContent = (+rotRange.value) + '°';
});

rotRange.addEventListener('change', ()=>{
  pushHistory();
});

function clearSelection(){
  selectedRunes.forEach(r => r.classList.remove('selected'));
  selectedRunes.clear();
  primaryRune = null;
  transformPanel.classList.remove('show');
  updateCount();

  rotMode = 'individual';
  rotModeBtn.classList.remove('on');
  rotModeBtn.title = 'Режим поворота: индивидуально';
}

/* ============================================================
   Кнопки Сохранить / Загрузить (клик + долгое нажатие)
   ============================================================ */
function bindSaveLoadBtn(id, onClick, onLongPress){
  const btn = document.getElementById(id);
  let lpTimer = null;
  let longPressed = false;

  btn.addEventListener('pointerdown', ()=>{
    longPressed = false;
    btn.classList.add('pressed');
    lpTimer = setTimeout(()=>{
      longPressed = true;
      btn.classList.remove('pressed');
      onLongPress();
    }, 600);
  });

  const cancel = ()=>{
    clearTimeout(lpTimer);
    btn.classList.remove('pressed');
  };
  btn.addEventListener('pointerup', cancel);
  btn.addEventListener('pointercancel', cancel);
  btn.addEventListener('pointerleave', cancel);

  btn.addEventListener('click', ()=>{
    if(longPressed){ longPressed = false; return; }  // долгое нажатие уже сработало
    onClick();
  });
}

bindSaveLoadBtn('saveBtn', saveToLocal, exportToFile);
bindSaveLoadBtn('loadBtn', loadFromLocal, importFromFile);

/* ============================================================
   Диалог сетки
   ============================================================ */

function syncGridDialog(){
  colsRange.value = state.gridCols;
  rowsRange.value = state.gridRows;
  opacityRange.value = Math.round(state.gridOpacity*100);
  colsOut.textContent = state.gridCols;
  rowsOut.textContent = state.gridRows;
  opacityOut.textContent = Math.round(state.gridOpacity*100)+'%';
}
colsRange.addEventListener('input', ()=>{
  colsOut.textContent = colsRange.value;
  grid.style.setProperty('--cols', colsRange.value); // превью
});
rowsRange.addEventListener('input', ()=>{
  rowsOut.textContent = rowsRange.value;
  grid.style.setProperty('--rows', rowsRange.value);
});
opacityRange.addEventListener('input', ()=>{
  opacityOut.textContent = opacityRange.value+'%';
  grid.style.setProperty('--grid-opacity', (opacityRange.value/100).toFixed(2));
});

gridDialog.addEventListener('close', ()=>{
  // если отменили — возвращаем прежние значения визуально
  applyGrid();
});

function applyGrid(){
  grid.style.setProperty('--cols', state.gridCols);
  grid.style.setProperty('--rows', state.gridRows);
  grid.style.setProperty('--grid-opacity', state.gridOpacity);
  // пересобираем ячейки
  grid.innerHTML = '';
  for(let i=0;i<state.gridCols*state.gridRows;i++){
    const c = document.createElement('div');
    c.className='cell';
    grid.appendChild(c);
  }
  document.getElementById('gridBtn').classList.toggle('active', state.gridVisible);
}

/* ============================================================
   Диалог магнита
   ============================================================ */
magnetDialog.addEventListener('close', ()=>{
  document.getElementById('magnetBtn').classList.toggle('active', state.magnet);
});

document.getElementById('gridApply').addEventListener('click', ()=>{
	exitDeleteMode(); 
  state.gridCols    = +colsRange.value;
  state.gridRows    = +rowsRange.value;
  state.gridOpacity = opacityRange.value / 100;
  applyGrid();
  gridDialog.close();
  pushHistory();                              // ← снимок
});

document.getElementById('magnetApply').addEventListener('click', ()=>{
	exitDeleteMode(); 
  const val = magnetDialog.querySelector('input[name="magnetMode"]:checked').value;
  state.magnetMode = val;
  state.magnet = (val !== 'no_grid_vert');
  document.getElementById('magnetBtn').classList.toggle('active', state.magnet);
  magnetDialog.close();
  pushHistory();                              // ← снимок
  if(navigator.vibrate) navigator.vibrate(10);
});

/* ============================================================
   Слайдер рун: выбор + вытягивание
   ВАЖНО: увеличенная зона захвата, меньше коллизий
   ============================================================ */
runeTrack.querySelectorAll('.rune-card').forEach(card=>{
  card.addEventListener('pointerdown', onRuneDown);
});

function onRuneDown(e){
	exitDeleteMode();  
  const card = e.currentTarget;
  activeCard = card;
  card.setPointerCapture(e.pointerId);
  startX = e.clientX;
  startY = e.clientY;
  isDragging = false;

  // Определяем намерение: если палец едет в основном по X — не мешаем скроллу
  let intent = null; // "h" | "v" | null

  pressTimer = setTimeout(()=>{
    if(intent === 'h') return;
    card.classList.add('active');
    if(navigator.vibrate) navigator.vibrate(15);
    hint.classList.add('show');
  }, 250);

  const move = (ev)=>{
    const dy = startY - ev.clientY;
    const dx = Math.abs(ev.clientX - startX);

    if(!intent && (Math.abs(dy) > 6 || dx > 6)){
      intent = (dx > Math.abs(dy)) ? 'h' : 'v';
      if(intent === 'h'){
        clearTimeout(pressTimer);
        hint.classList.remove('show');
      }
    }

    if(intent === 'v' && dy > 18){
      if(!isDragging){
        isDragging = true;
        clearTimeout(pressTimer);
        hint.classList.remove('show');
        card.classList.add('active');
        if(navigator.vibrate) navigator.vibrate(15);

        dragGhost = document.createElement('div');
        dragGhost.className = 'drag-ghost';
        dragGhost.innerHTML = runeSVG(card.dataset.rune, "field");
		dragGhost.style.left = ev.clientX + 'px';
		dragGhost.style.top  = ev.clientY + 'px';
        document.body.appendChild(dragGhost);
      }
	dragGhost.style.left = ev.clientX + 'px';
	dragGhost.style.top  = ev.clientY + 'px';
    }
  };

  const up = (ev)=>{
    clearTimeout(pressTimer);
    card.removeEventListener('pointermove', move);
    card.removeEventListener('pointerup', up);
    card.removeEventListener('pointercancel', up);
    hint.classList.remove('show');

    if(isDragging && dragGhost){
      const wsRect = workspace.getBoundingClientRect();
      if(ev.clientY > wsRect.top && ev.clientY < wsRect.bottom){
        placeRune(card.dataset.rune, ev.clientX, ev.clientY);
      }
      dragGhost.remove();
      dragGhost = null;
      isDragging = false;
    }
    setTimeout(()=>{
      card.classList.remove('active');
      activeCard = null;
    }, 200);
  };

  card.addEventListener('pointermove', move);
  card.addEventListener('pointerup', up);
  card.addEventListener('pointercancel', up);
}

/* ============================================================
   Привязка «к сетке»
   ============================================================ */
function snapToGrid(px, py){
  // мировые размеры workspace
  const worldW = workspace.clientWidth  / zoom;
  const worldH = workspace.clientHeight / zoom;

  const areaX = GRID_INSET_L;
  const areaY = GRID_INSET_T;
  const areaW = worldW - GRID_INSET_L - GRID_INSET_R;
  const areaH = worldH - GRID_INSET_T - GRID_INSET_B;
  const cellW = areaW / state.gridCols;
  const cellH = areaH / state.gridRows;

  const cx = px + RUNE_HALF_W;
  const cy = py + RUNE_HALF_H;

  const col = Math.max(0, Math.min(state.gridCols-1,
    Math.round((cx - areaX) / cellW - 0.5)));
  const row = Math.max(0, Math.min(state.gridRows-1,
    Math.round((cy - areaY) / cellH - 0.5)));

  return {
    x: areaX + col * cellW + cellW/2 - RUNE_HALF_W,
    y: areaY + row * cellH + cellH/2 - RUNE_HALF_H
  };
}

/* ============================================================
   Размещение руны на поле
   ============================================================ */
function createRuneElement(symbol, x, y, id){
  const el = document.createElement('div');
  el.className = 'placed-rune';
  el.innerHTML = runeSVG(symbol, "field");
  el.dataset.id     = id ?? String(nextRuneId++);
  el.dataset.rune   = symbol;
  el.dataset.rot    = 0;
  el.dataset.flipX  = '0';
  el.dataset.flipY  = '0';
  el.dataset.pinned = '0';
  el.style.left = x + 'px';
  el.style.top  = y + 'px';
  el.dataset.scale  = '1';
  el.dataset.strokeWidth = '5';
  makeDraggable(el);
  makeSelectable(el);
  canvasLayer.appendChild(el);
  return el;
}   
   
function placeRune(symbol, clientX, clientY){
  const w = screenToWorld(clientX, clientY);
  let px = w.x - RUNE_HALF_W;
  let py = w.y - RUNE_HALF_H;

  if(state.magnet && state.magnetMode === 'grid'){
    const s = snapToGrid(px, py);
    px = s.x; py = s.y;
  }

  // мировые размеры
  const worldW = workspace.clientWidth  / zoom;
  const worldH = workspace.clientHeight / zoom;
  px = Math.max(0, Math.min(px, worldW - RUNE_W));
  py = Math.max(0, Math.min(py, worldH - RUNE_H));

  createRuneElement(symbol, px, py);
  pushHistory();
  if(navigator.vibrate) navigator.vibrate([10,30,10]);
}

function makeSelectable(el){
  let pressTimer = null;
  let startX = 0, startY = 0;
  let longPressed = false;

  el.addEventListener('pointerdown', e=>{
    if(deleteMode) return;
    startX = e.clientX;
    startY = e.clientY;
    longPressed = false;
    clearTimeout(pressTimer);
    pressTimer = setTimeout(()=>{
      longPressed = true;
      selectRune(el);            // долгое — одиночное
      openContextMenu(el);
      if(navigator.vibrate) navigator.vibrate(20);
    }, 500);
  });

  const cancel = ()=> clearTimeout(pressTimer);
  el.addEventListener('pointerup', cancel);
  el.addEventListener('pointercancel', cancel);

  el.addEventListener('pointermove', e=>{
    if(Math.hypot(e.clientX - startX, e.clientY - startY) > 8){
      clearTimeout(pressTimer);
    }
  });

  // тап без долгого нажатия, если уже есть выделение → toggle
  el.addEventListener('click', e=>{
    if(deleteMode) return;
    if(longPressed){ longPressed = false; return; }
    if(selectedRunes.size === 1 && selectedRunes.has(el)) return;  // уже выделена
    if(selectedRunes.size > 0){
      toggleRuneSelection(el);
    }
  });
}

/* ============================================================
   Перетаскивание уже размещённой руны
   ============================================================ */
function makeDraggable(el){
  let offX=0, offY=0, dragging=false;
  let dragStartX = 0, dragStartY = 0;
  let groupStart = new Map();   // el → {x, y}

  el.addEventListener('pointerdown', e=>{
  if(deleteMode) return;
  if(el.dataset.pinned === '1') return;
  el.setPointerCapture(e.pointerId);
  dragging = true;
  el.classList.add('dragging');
  const left = parseFloat(el.style.left) || 0;
  const top  = parseFloat(el.style.top)  || 0;
  dragStartX = left;
  dragStartY = top;
  const w = screenToWorld(e.clientX, e.clientY);
  offX = w.x - left;
  offY = w.y - top;

    // если руна в группе — тащим всю группу
    groupStart.clear();
    if(selectedRunes.has(el) && selectedRunes.size > 1){
      selectedRunes.forEach(r=>{
        groupStart.set(r, {
          x: parseFloat(r.style.left) || 0,
          y: parseFloat(r.style.top)  || 0
        });
        r.classList.add('dragging');
      });
    }

    e.stopPropagation();
  });

el.addEventListener('pointermove', e=>{
  if(!dragging) return;
  const w = screenToWorld(e.clientX, e.clientY);
  let px = w.x - offX;
  let py = w.y - offY;

  if(state.magnet && state.magnetMode === 'grid'){
    const s = snapToGrid(px, py);
    px = s.x; py = s.y;
  }

	const scale = parseFloat(el.dataset.scale || 1);
	const worldW = workspace.clientWidth  / zoom;
	const worldH = workspace.clientHeight / zoom;
	px = Math.max(0, Math.min(px, worldW - RUNE_W * scale));
	py = Math.max(0, Math.min(py, worldH - RUNE_H * scale));

  if(groupStart.size > 1){
    const dx = px - dragStartX;
    const dy = py - dragStartY;
    groupStart.forEach((start, r)=>{
      if(r.dataset.pinned === '1') return;
      const nx = Math.max(0, Math.min(start.x + dx, worldW - RUNE_W));
      const ny = Math.max(0, Math.min(start.y + dy, worldH - RUNE_H));
      r.style.left = nx + 'px';
      r.style.top  = ny + 'px';
    });
  } else {
    el.style.left = px + 'px';
    el.style.top  = py + 'px';
  }
});

  el.addEventListener('pointerup', ()=>{
    if(!dragging) return;
    dragging = false;
    el.classList.remove('dragging');

    let changed = false;
    if(groupStart.size > 1){
      groupStart.forEach((start, r)=>{
        r.classList.remove('dragging');
        const curX = parseFloat(r.style.left) || 0;
        const curY = parseFloat(r.style.top)  || 0;
        if(curX !== start.x || curY !== start.y) changed = true;
      });
      groupStart.clear();
    } else {
      const curX = parseFloat(el.style.left) || 0;
      const curY = parseFloat(el.style.top)  || 0;
      changed = (curX !== dragStartX || curY !== dragStartY);
    }
    if(changed) pushHistory();
    if(navigator.vibrate) navigator.vibrate(8);
  });

  el.addEventListener('pointercancel', ()=>{
    dragging = false;
    el.classList.remove('dragging');
    groupStart.forEach((start, r)=> r.classList.remove('dragging'));
    groupStart.clear();
  });
}

/* ============================================================
   Вращение рун
   ============================================================ */
   /* Применить трансформации к руне */
function applyTransform(rune){
  const rot   = parseFloat(rune.dataset.rot   || 0);
  const flipX = rune.dataset.flipX === '1' ? -1 : 1;
  const flipY = rune.dataset.flipY === '1' ? -1 : 1;
  const scale = parseFloat(rune.dataset.scale || 1);
  const sw    = parseFloat(rune.dataset.strokeWidth || 5);
  rune.style.transform = `rotate(${rot}deg) scale(${flipX * scale}, ${flipY * scale})`;
  const svg = rune.querySelector('svg');
  if(svg){
    svg.style.strokeWidth = (sw / scale) + '';
  }
}

/* Выделить руну */
function updateCount(){
  const n = selectedRunes.size;
  if(n <= 1){
    tpCount.classList.add('hidden');
  } else {
    tpCount.classList.remove('hidden');
    tpCount.textContent = n;
  }
}

/* Одиночное выделение */
function selectRune(el){
  if(!el) { clearSelection(); return; }
  if(selectedRunes.size === 1 && selectedRunes.has(el)) return;

  exitDeleteMode();
  closeContextMenu(); 

  selectedRunes.forEach(r => r.classList.remove('selected'));
  selectedRunes.clear();
  selectedRunes.add(el);
  primaryRune = el;
  el.classList.add('selected');
  syncPanel(el);
  transformPanel.classList.add('show');
  updateCount();
}

/* Добавить/убрать из группы */
function toggleRuneSelection(el){
  if(!el) return;
  
  exitDeleteMode();
  closeContextMenu();

  if(selectedRunes.has(el)){
    el.classList.remove('selected');
    selectedRunes.delete(el);
    if(primaryRune === el){
      primaryRune = selectedRunes.size
        ? Array.from(selectedRunes).pop()
        : null;
    }
  } else {
    selectedRunes.add(el);
    el.classList.add('selected');
    primaryRune = el;
  }

  if(selectedRunes.size === 0){
    transformPanel.classList.remove('show');
  } else {
    syncPanel(primaryRune);
    transformPanel.classList.add('show');
  }
  updateCount();
}

/* Выделить всё */
function selectAllRunes(){
	
  exitDeleteMode();
  closeContextMenu();
  
  selectedRunes.forEach(r => r.classList.remove('selected'));
  selectedRunes.clear();
  const all = canvasLayer.querySelectorAll('.placed-rune');
  if(all.length === 0) return;
  all.forEach(el => {
    el.classList.add('selected');
    selectedRunes.add(el);
  });
  primaryRune = Array.from(selectedRunes).pop();
  syncPanel(primaryRune);
  transformPanel.classList.add('show');
  updateCount();
  if(navigator.vibrate) navigator.vibrate(10);
}

/* ============ Обработчик панели ======== */ 
flipXBtn.addEventListener('click', ()=>{
  if(selectedRunes.size === 0) return;
  selectedRunes.forEach(el=>{
    el.dataset.flipX = el.dataset.flipX === '1' ? '0' : '1';
    applyTransform(el);
  });
  syncPanel(primaryRune);
  pushHistory();
  if(navigator.vibrate) navigator.vibrate(10);
});

flipYBtn.addEventListener('click', ()=>{
  if(selectedRunes.size === 0) return;
  selectedRunes.forEach(el=>{
    el.dataset.flipY = el.dataset.flipY === '1' ? '0' : '1';
    applyTransform(el);
  });
  syncPanel(primaryRune);
  pushHistory();
  if(navigator.vibrate) navigator.vibrate(10);
});

rotRange.addEventListener('change', ()=>{
  pushHistory();                              // ← добавить
});

let scaleDragStart = 0;
let scaleDragStartValues = new Map();   // el → scale до начала

scaleRange.addEventListener('pointerdown', ()=>{
  if(selectedRunes.size === 0) return;
  scaleDragStart = +scaleRange.value;
  scaleDragStartValues.clear();
  selectedRunes.forEach(el=>{
    scaleDragStartValues.set(el, parseFloat(el.dataset.scale || 1));
  });
});

scaleRange.addEventListener('input', ()=>{
  if(selectedRunes.size === 0) return;
  const factor = (+scaleRange.value) / scaleDragStart;
  scaleDragStartValues.forEach((startScale, el)=>{
    const newScale = Math.max(0.1, Math.min(5, startScale * factor));
    const oldScale = parseFloat(el.dataset.scale || 1);

    // центр руны до масштабирования
    const cx = (parseFloat(el.style.left) || 0) + (RUNE_W * oldScale) / 2;
    const cy = (parseFloat(el.style.top)  || 0) + (RUNE_H * oldScale) / 2;

    el.dataset.scale = newScale;

    // новый left/top — центр на месте
    el.style.left = (cx - (RUNE_W * newScale) / 2) + 'px';
    el.style.top  = (cy - (RUNE_H * newScale) / 2) + 'px';

    applyTransform(el);
  });
  scaleOut.textContent = (+scaleRange.value) + '%';
});

scaleRange.addEventListener('change', ()=>{
  pushHistory();
});

let strokeDragStart = 0;
let strokeDragStartValues = new Map();

strokeRange.addEventListener('pointerdown', ()=>{
  if(selectedRunes.size === 0) return;
  strokeDragStart = +strokeRange.value;
  strokeDragStartValues.clear();
  selectedRunes.forEach(el=>{
  strokeDragStartValues.set(el, parseFloat(el.dataset.strokeWidth || 5));
  });
});

strokeRange.addEventListener('input', ()=>{
  if(selectedRunes.size === 0) return;
  const factor = (+strokeRange.value) / strokeDragStart;
  strokeDragStartValues.forEach((startSW, el)=>{
    const newSW = Math.max(0.5, Math.min(20, startSW * factor));
    el.dataset.strokeWidth = newSW;
    applyTransform(el);
  });
  strokeOut.textContent = strokeRange.value;
});

strokeRange.addEventListener('change', ()=>{
  pushHistory();
});

resetBtn.addEventListener('click', ()=>{
  if(selectedRunes.size === 0) return;
  selectedRunes.forEach(el=>{
    el.dataset.rot   = 0;
    el.dataset.flipX = '0';
    el.dataset.flipY = '0';
    el.dataset.scale = '1';
    el.dataset.strokeWidth = '5';
    applyTransform(el);
  });
  syncPanel(primaryRune);
  rotRange.value = 0;
  rotOut.textContent = '0°';
  scaleRange.value = 100;
  scaleOut.textContent = '100%';
  strokeRange.value = 5;
  strokeOut.textContent = '5';
  pushHistory();
  if(navigator.vibrate) navigator.vibrate([10,30,10]);
});
   
/* ============================================================
   Контекстное меню
   ============================================================ */
function openContextMenu(el){
	exitDeleteMode(); 
  contextMenuTarget = el;
  contextMenu.classList.add('show');

  // позиция: рядом с руной, но в пределах экрана
  const rect = el.getBoundingClientRect();
  const menuW = 180;   // примерная ширина
  const menuH = 130;   // примерная высота
  let x = rect.right + 8;
  let y = rect.top;
  if(x + menuW > window.innerWidth)  x = rect.left - menuW - 8;
  if(y + menuH > window.innerHeight) y = window.innerHeight - menuH - 8;
  if(y < 8) y = 8;
  if(x < 8) x = 8;
  contextMenu.style.left = x + 'px';
  contextMenu.style.top  = y + 'px';

  // обновить состояние кнопки «Закрепить»
  cmPin.textContent = el.dataset.pinned === '1' ? '🔓 Открепить' : '📌 Закрепить';
}

function closeContextMenu(){
  contextMenu.classList.remove('show');
  contextMenuTarget = null;
}

/* --- Удалить руну --- */
function deleteRune(el){
  if(!el) return;
  const toRemove = selectedRunes.has(el) && selectedRunes.size > 1
    ? Array.from(selectedRunes)
    : [el];
  toRemove.forEach(r=>{
    if(selectedRunes.has(r)) selectedRunes.delete(r);
    r.remove();   // ← удаляет и руну, и фигуру
  });
  if(selectedRunes.size === 0){
    primaryRune = null;
    transformPanel.classList.remove('show');
  }
  updateCount();
  pushHistory();
  if(navigator.vibrate) navigator.vibrate([10,30,10]);
}

/* --- Дублировать руну --- */
function duplicateRune(el){
  if(!el) return;
  const x = (parseFloat(el.style.left) || 0) + 20;
  const y = (parseFloat(el.style.top)  || 0) + 20;
  const clone = createRuneElement(el.dataset.rune, x, y);
  clone.dataset.rot    = el.dataset.rot    || 0;
  clone.dataset.flipX  = el.dataset.flipX  || '0';
  clone.dataset.flipY  = el.dataset.flipY  || '0';
  clone.dataset.pinned = el.dataset.pinned || '0';
  clone.dataset.scale  = el.dataset.scale  || 1;
  clone.dataset.strokeWidth = el.dataset.strokeWidth || 5;
  applyTransform(clone);
  if(clone.dataset.pinned === '1') clone.classList.add('pinned');
  pushHistory();
  if(navigator.vibrate) navigator.vibrate([10,30,10]);
}

/* --- Закрепить / открепить руну --- */
function togglePinRune(el){
  if(!el) return;
  const pinned = el.dataset.pinned === '1';
  if(pinned){
    el.dataset.pinned = '0';
    el.classList.remove('pinned');
  } else {
    el.dataset.pinned = '1';
    el.classList.add('pinned');
    // ← НЕ двигаем в центр!
  }
  pushHistory();
  if(navigator.vibrate) navigator.vibrate(10);
}

/* --- Обработчики меню --- */
cmDelete.addEventListener('click', ()=>{
  const t = contextMenuTarget;
  closeContextMenu();
  deleteRune(t);
});

cmDuplicate.addEventListener('click', ()=>{
  const t = contextMenuTarget;
  closeContextMenu();
  duplicateRune(t);
});

cmPin.addEventListener('click', ()=>{
  const t = contextMenuTarget;
  closeContextMenu();
  togglePinRune(t);
});

cmCenter.addEventListener('click', ()=>{
  const t = contextMenuTarget;
  closeContextMenu();
  centerRune(t);
});

function centerRune(el){
  if(!el) return;
  const wsRect = workspace.getBoundingClientRect();
  const scale = parseFloat(el.dataset.scale || 1);
  const w = RUNE_W * scale;
  const h = RUNE_H * scale;
  el.style.left = (wsRect.width  / 2 - w / 2) + 'px';
  el.style.top  = (wsRect.height / 2 - h / 2) + 'px';
  pushHistory();
  if(navigator.vibrate) navigator.vibrate(10);
}

/* --- Закрытие меню по клику вне --- */
document.addEventListener('pointerdown', (e)=>{
  if(!e.target.closest('.context-menu') && !e.target.closest('.placed-rune')){
    closeContextMenu();
  }
}, true);   // capture: true — чтобы сработало раньше других   

/* ============================================================
   Undo / Redo — снимки состояния
   ============================================================ */
function takeSnapshot(){
  const runes = [];
  canvasLayer.querySelectorAll('.placed-rune').forEach(el=>{
    runes.push({
      id:     el.dataset.id,
      symbol: el.dataset.rune,
      x:      parseFloat(el.style.left) || 0,
      y:      parseFloat(el.style.top)  || 0,
      rot:    parseFloat(el.dataset.rot   || 0),
      flipX:  el.dataset.flipX === '1',
      flipY:  el.dataset.flipY === '1',
      scale:  parseFloat(el.dataset.scale || 1),
      z:      parseInt(el.style.zIndex || 0, 10) || 0,
      pinned: el.dataset.pinned === '1',
      strokeWidth: parseFloat(el.dataset.strokeWidth || 5)
    });
  });
  return {
    runes,
    grid:   { cols: state.gridCols, rows: state.gridRows,
              opacity: state.gridOpacity, visible: state.gridVisible },
    magnet: { enabled: state.magnet, mode: state.magnetMode }
  };
}

function pushHistory(){
  if(isRestoring) return;
  if(historyIndex < history.length - 1){
    history.splice(historyIndex + 1);
  }
  history.push(takeSnapshot());
  if(history.length > HISTORY_LIMIT) history.shift();
  historyIndex = history.length - 1;
  updateHistoryButtons();
}
function restoreSnapshot(snap){
  isRestoring = true;

  canvasLayer.querySelectorAll('.placed-rune').forEach(el=> el.remove());
  clearSelection();

  state.gridCols    = snap.grid.cols;
  state.gridRows    = snap.grid.rows;
  state.gridOpacity = snap.grid.opacity;
  state.gridVisible = snap.grid.visible;
  state.magnet      = snap.magnet.enabled;
  state.magnetMode  = snap.magnet.mode;
  applyGrid();
  document.getElementById('magnetBtn')
    .classList.toggle('active', state.magnet);

  (snap.runes || []).forEach(o=>{
    const el = createRuneElement(o.symbol, o.x, o.y, o.id);
    el.dataset.rot    = o.rot;
    el.dataset.flipX  = o.flipX ? '1' : '0';
    el.dataset.flipY  = o.flipY ? '1' : '0';
    el.dataset.pinned = o.pinned ? '1' : '0';
    el.dataset.scale  = o.scale ?? 1;
    el.dataset.strokeWidth = o.strokeWidth ?? 5;
    if(o.z) el.style.zIndex = o.z;
    if(o.pinned) el.classList.add('pinned');
    applyTransform(el);
  });

  isRestoring = false;
  updateHistoryButtons();
}

function undo(){
  if(historyIndex <= 0) return;
  historyIndex--;
  restoreSnapshot(history[historyIndex]);
  if(navigator.vibrate) navigator.vibrate(8);
}

function redo(){
  if(historyIndex >= history.length - 1) return;
  historyIndex++;
  restoreSnapshot(history[historyIndex]);
  if(navigator.vibrate) navigator.vibrate(8);
}

function updateHistoryButtons(){
  document.getElementById('undoBtn').disabled = historyIndex <= 0;
  document.getElementById('redoBtn').disabled = historyIndex >= history.length - 1;
}

/* ============================================================
   Сохранение / Загрузка / Экспорт / Импорт
   ============================================================ */

/* --- Тост (короткое уведомление) --- */
function showToast(msg){
  let t = document.getElementById('appToast');
  if(!t){
    t = document.createElement('div');
    t.id = 'appToast';
    t.style.cssText = `
      position:fixed; left:50%; bottom:170px;
      transform:translateX(-50%) translateY(10px);
      background:rgba(124,156,255,.18);
      color:var(--accent);
      padding:8px 16px; border-radius:20px;
      font-size:13px; pointer-events:none;
      opacity:0; transition:opacity .2s, transform .2s;
      z-index:1000;
    `;
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.style.opacity = '1';
  t.style.transform = 'translateX(-50%) translateY(0)';
  clearTimeout(t._timer);
  t._timer = setTimeout(()=>{
    t.style.opacity = '0';
    t.style.transform = 'translateX(-50%) translateY(10px)';
  }, 1500);
}

/* --- Сохранить в localStorage --- */
function saveToLocal(){
  try{
    const project = {
      version: STORAGE_VERSION,
      savedAt: new Date().toISOString(),
      state: takeSnapshot()
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(project));
    showToast('Сохранено');
    if(navigator.vibrate) navigator.vibrate([10,30,10]);
  } catch(err){
    console.error(err);
    showToast('Ошибка сохранения');
  }
}

/* --- Загрузить из localStorage --- */
function loadFromLocal(){
  const raw = localStorage.getItem(STORAGE_KEY);
  if(!raw){
    showToast('Нет сохранений');
    return;
  }
  try{
    const project = JSON.parse(raw);
    if(project.version !== STORAGE_VERSION){
      showToast('Несовместимая версия');
      return;
    }
    restoreSnapshot(project.state);
    pushHistory();                       // чтобы загрузку можно было откатить
    showToast('Загружено');
    if(navigator.vibrate) navigator.vibrate([10,30,10]);
  } catch(err){
    console.error(err);
    showToast('Ошибка загрузки');
  }
}

/* --- Экспорт в файл .json --- */
function exportToFile(){
  const project = {
    version: STORAGE_VERSION,
    savedAt: new Date().toISOString(),
    state: takeSnapshot()
  };
  const blob = new Blob(
    [JSON.stringify(project, null, 2)],
    { type: "application/json" }
  );
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `runes_${new Date().toISOString().slice(0,19).replace(/[:T]/g,'-')}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
  showToast('Экспортировано в файл');
  if(navigator.vibrate) navigator.vibrate(10);
}

/* --- Импорт из файла .json --- */
function importFromFile(){
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json,application/json';
  input.addEventListener('change', async ()=>{
    const file = input.files[0];
    if(!file) return;
    try{
      const text = await file.text();
      const project = JSON.parse(text);
      if(project.version !== STORAGE_VERSION){
        showToast('Несовместимая версия файла');
        return;
      }
      restoreSnapshot(project.state);
      pushHistory();
      showToast('Импортировано из файла');
      if(navigator.vibrate) navigator.vibrate([10,30,10]);
    } catch(err){
      console.error(err);
      showToast('Ошибка чтения файла');
    }
  });
  input.click();
}

/* ============================================================
   Режим удаления (двойной тап: подсветка → удаление)
   ============================================================ */
function enterDeleteMode(){
  deleteMode = true;
  deleteBtn.classList.add('active', 'danger');
  workspace.classList.add('deleting');
  clearSelection();           // снять обычное выделение
  closeContextMenu();
  showToast('Коснитесь руны для удаления');
  if(navigator.vibrate) navigator.vibrate(15);
}

function exitDeleteMode(){
  deleteMode = false;
  deleteBtn.classList.remove('active', 'danger');
  workspace.classList.remove('deleting');
  workspace.querySelectorAll('.placed-rune.tap-target')
    .forEach(el=> el.classList.remove('tap-target'));
}

/* Тап по руне в режиме удаления */
function handleDeleteTap(el){
  if(el.classList.contains('tap-target')){
    el.classList.remove('tap-target');
    deleteRune(el);
    // если рун больше нет — выйти из режима
    if(canvasLayer.querySelectorAll('.placed-rune').length === 0){
      exitDeleteMode();
    }
  } else {
    // первый тап → подсветка
    workspace.querySelectorAll('.placed-rune.tap-target')
      .forEach(e=> e.classList.remove('tap-target'));
    el.classList.add('tap-target');
    if(navigator.vibrate) navigator.vibrate(10);
  }
}

/* ============================================================
   Кнопка «Удалить»
   ============================================================ */
function bindDeleteBtn(){
  let lpTimer = null;
  let longPressed = false;

  deleteBtn.addEventListener('pointerdown', ()=>{
    longPressed = false;
    deleteBtn.classList.add('pressed');
    lpTimer = setTimeout(()=>{
      longPressed = true;
      deleteBtn.classList.remove('pressed');
      // долгое нажатие — удалить ВСЕ
      const count = canvasLayer.querySelectorAll('.placed-rune').length;
      if(count === 0){
        showToast('Поле уже пустое');
        return;
      }
      if(confirm(`Удалить все руны (${count})?`)){
        canvasLayer.querySelectorAll('.placed-rune').forEach(el=> el.remove());
        clearSelection();
        closeContextMenu();
        exitDeleteMode();
        pushHistory();
        if(navigator.vibrate) navigator.vibrate([10,50,10]);
      }
    }, 600);
  });

  const cancel = ()=>{
    clearTimeout(lpTimer);
    deleteBtn.classList.remove('pressed');
  };
  deleteBtn.addEventListener('pointerup', cancel);
  deleteBtn.addEventListener('pointercancel', cancel);
  deleteBtn.addEventListener('pointerleave', cancel);

deleteBtn.addEventListener('click', ()=>{
  if(longPressed){ longPressed = false; return; }

  // если есть выделенные руны — удалить их все
  if(selectedRunes.size > 0){
    const toDelete = Array.from(selectedRunes);
    exitDeleteMode();
    toDelete.forEach(r => deleteRune(r));
    return;
  }

  if(deleteMode) exitDeleteMode();
  else enterDeleteMode();
});
}
bindDeleteBtn();
bindToolBtn('selectAllBtn', selectAllRunes);

/* ============================================================
   Перехват тапа в режиме удаления
   ============================================================ */
workspace.addEventListener('pointerdown', (e)=>{
  if(!deleteMode) return;

  const rune = e.target.closest('.placed-rune');
  if(rune){
    e.stopPropagation();
    e.preventDefault();
    handleDeleteTap(rune);
  } else {
    exitDeleteMode();
  }
}, true);   // capture: true — перехватываем раньше drag

/* ============================================================
   Снятие выделения по клику вне
   ============================================================ */
workspace.addEventListener('pointerdown', (e)=>{
  if(deleteMode) return;

  // сброс залипшего лассо
  if(lassoActive){
    lasso.style.display = 'none';
    workspace.classList.remove('lasso-active');
    canvasLayer.querySelectorAll('.placed-rune.in-lasso')
      .forEach(el => el.classList.remove('in-lasso'));
    lassoActive = false;
  }
 lassoPointerDown = false; 
  if(e.target.closest('.placed-rune')) return;
  if(!e.target.closest('.placed-rune') && !e.target.closest('.transform-panel')){
    clearSelection();
  }
});

document.getElementById('helpBtn').addEventListener('click', ()=>{
  document.getElementById('helpDialog').showModal();
});

/* ============================================================
   Лассо: долгое нажатие на пустом месте → рамка
   ============================================================ */
// pointerdown на workspace — запуск таймера
workspace.addEventListener('pointerdown', (e)=>{
  if(deleteMode) return;
  if(e.target.closest('.placed-rune')) return;
  if(e.target.closest('.transform-panel')) return;
  if(e.target.closest('.context-menu')) return;
  if(e.target.closest('.toolbar')) return;        
  if(e.target.closest('.zoom-controls')) return;  
  if(e.target.closest('.help-btn')) return;  

  // трекинг указателей для pinch/pan
  if(e.pointerType === 'touch'){
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if(activePointers.size === 2){
      panLast = { x: null, y: null };
      clearTimeout(lassoPressTimer);
      if(lassoActive) { lassoActive = false; lasso.style.display = 'none'; }
      const pts = Array.from(activePointers.values());
      pinchStartDist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
      pinchStartZoom = zoom;
      return;
    }
  }
  
  lassoPointerDown = true;
  lassoStartClient = { x: e.clientX, y: e.clientY };
  lassoMoved = false;

  const w = screenToWorld(e.clientX, e.clientY);
  lassoStart = { x: w.x, y: w.y };     // ← ИСПОЛЬЗУЕМ lassoStart, а не startX
  lassoTarget = { shiftKey: e.shiftKey };

  clearTimeout(lassoPressTimer);
  lassoPressTimer = setTimeout(()=>{
    if(!lassoPointerDown) return;
    startLasso(lassoStart.x, lassoStart.y);   // ← lassoStart.x/y
  }, 500);
});

// pointermove на DOCUMENT — работает даже если палец ушёл с workspace
document.addEventListener('pointermove', (e)=>{
  if(lassoActive && lassoPointerDown){
    const w = screenToWorld(e.clientX, e.clientY);
    updateLasso(w.x, w.y);
  }
  if(!lassoPointerDown) return;

  const dx = Math.abs(e.clientX - lassoStartClient.x);
  const dy = Math.abs(e.clientY - lassoStartClient.y);
  if(dx > 10 || dy > 10){
    lassoMoved = true;
    clearTimeout(lassoPressTimer);
  }
});

// pointerup на DOCUMENT — завершение
document.addEventListener('pointerup', (e)=>{
  if(!lassoPointerDown) return;
  clearTimeout(lassoPressTimer);
  if(lassoActive){
    endLasso();          // endLasso сам сбросит lassoActive
  }
  lassoPointerDown = false;   // ← сброс ПОСЛЕ
});

// pointercancel — сброс
document.addEventListener('pointercancel', ()=>{
  lassoPointerDown = false;
  clearTimeout(lassoPressTimer);
  if(lassoActive){
    lasso.style.display = 'none';
    workspace.classList.remove('lasso-active');
    workspace.querySelectorAll('.placed-rune.in-lasso')
      .forEach(el => el.classList.remove('in-lasso'));
    lassoActive = false;
  }
});

// авто-загрузка последнего сохранения (если есть)
// раскомментируйте, если хотите авто-восстановление
// (function autoLoad(){
//   const raw = localStorage.getItem(STORAGE_KEY);
//   if(!raw) return;
//   try{
//     const project = JSON.parse(raw);
//     if(project.version === STORAGE_VERSION){
//       restoreSnapshot(project.state);
//       pushHistory();
//     }
//   } catch(e){ console.error(e); }
// })();


/* ============================================================
   Лассо-рамка
   ============================================================ */
function startLasso(x, y){
  lassoActive = true;
  lassoStart = { x, y };
  lassoRect  = { x, y, w: 0, h: 0 };
  lasso.style.display = 'block';
  lasso.style.left = x + 'px';
  lasso.style.top  = y + 'px';
  lasso.style.width  = '0px';
  lasso.style.height = '0px';
  workspace.classList.add('lasso-active');
  if(navigator.vibrate) navigator.vibrate(15);
}

function updateLasso(x, y){
  if(!lassoActive) return;
  const x1 = Math.min(lassoStart.x, x);
  const y1 = Math.min(lassoStart.y, y);
  const x2 = Math.max(lassoStart.x, x);
  const y2 = Math.max(lassoStart.y, y);

  lassoRect = { x: x1, y: y1, w: x2 - x1, h: y2 - y1 };
  lasso.style.left   = x1 + 'px';
  lasso.style.top    = y1 + 'px';
  lasso.style.width  = lassoRect.w + 'px';
  lasso.style.height = lassoRect.h + 'px';

  // предпросмотр: руны внутри
  canvasLayer.querySelectorAll('.placed-rune').forEach(el=>{
    el.classList.toggle('in-lasso', isRuneInLasso(el));
  });
}

function isRuneInLasso(el){
  const wsRect = workspace.getBoundingClientRect();   // ← не нужно
  const x = parseFloat(el.style.left) || 0;
  const y = parseFloat(el.style.top)  || 0;
  const cx = x + RUNE_HALF_W;
  const cy = y + RUNE_HALF_H;
  return cx >= lassoRect.x && cx <= lassoRect.x + lassoRect.w
      && cy >= lassoRect.y && cy <= lassoRect.y + lassoRect.h;
}

function endLasso(){
  if(!lassoActive) return;

  try {
    const inside = [];
    canvasLayer.querySelectorAll('.placed-rune').forEach(el=>{
      if(isRuneInLasso(el)) inside.push(el);
      el.classList.remove('in-lasso');
    });

    lasso.style.display = 'none';
    workspace.classList.remove('lasso-active');

    if(lassoRect.w < 8 && lassoRect.h < 8){
      clearSelection();
      return;
    }

    exitDeleteMode();
    closeContextMenu();

    if(!lassoTarget || !lassoTarget.shiftKey){
      selectedRunes.forEach(r => r.classList.remove('selected'));
      selectedRunes.clear();
    }

    inside.forEach(el=>{
      if(!selectedRunes.has(el)){
        selectedRunes.add(el);
        el.classList.add('selected');
      }
    });

    primaryRune = inside.length ? inside[inside.length - 1] : null;
    if(primaryRune){
      syncPanel(primaryRune);
      transformPanel.classList.add('show');
    } else {
      transformPanel.classList.remove('show');
    }
    updateCount();
    if(navigator.vibrate && inside.length) navigator.vibrate(10);
  } finally {
	lasso.style.display = 'none';
    workspace.classList.remove('lasso-active');
    lassoActive = false;
  }
}

workspace.addEventListener('wheel', (e)=>{
  if(e.ctrlKey || e.metaKey){
    e.preventDefault();
    if(e.deltaY < 0) zoomIn(e.clientX, e.clientY);
    else             zoomOut(e.clientX, e.clientY);
  }
}, { passive: false });

workspace.addEventListener('pointerdown', (e)=>{
  if(e.pointerType === 'touch'){
    activePointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
  }
});

workspace.addEventListener('pointermove', (e)=>{
  if(e.pointerType === 'touch' && activePointers.size === 2){
    const pts = Array.from(activePointers.values());
    const dist = Math.hypot(pts[1].x - pts[0].x, pts[1].y - pts[0].y);
    if(pinchStartDist > 0){
      const factor = dist / pinchStartDist;
      const mx = (pts[0].x + pts[1].x) / 2;
      const my = (pts[0].y + pts[1].y) / 2;
      // при pinch — переключаем ступень по направлению
      if(factor > 1.15) zoomIn(mx, my);
      else if(factor < 0.85) zoomOut(mx, my);
    }
  }
});

workspace.addEventListener('pointerup', (e)=>{
  activePointers.delete(e.pointerId);
  if(activePointers.size < 2) panLast = { x: null, y: null };
});

function syncPanel(el){
  const rot   = parseFloat(el.dataset.rot   || 0);
  const scale = parseFloat(el.dataset.scale || 1);
  const sw    = parseFloat(el.dataset.strokeWidth || 5);
  rotRange.value = rot;
  rotOut.textContent = rot + '°';
  scaleRange.value = Math.round(scale * 100);
  scaleOut.textContent = Math.round(scale * 100) + '%';
  strokeRange.value = Math.round(sw);
  strokeOut.textContent = Math.round(sw);
  flipXBtn.classList.toggle('on', el.dataset.flipX === '1');
  flipYBtn.classList.toggle('on', el.dataset.flipY === '1');
}

// TODO: доработать масштабирование по отношению к группе выделенных рун
// (сейчас каждая руна масштабируется вокруг своего центра,
//  нужно — вокруг общего центра масс группы, как в повороте around-center)

/* ============================================================
   v1.2 — Генератор ставов
   ============================================================ */
const STAVES = {
  protect_circle: {
    name: "Круг защиты",
    runes: [
      { sym:"ᛉ", angle:0 },
      { sym:"ᛏ", angle:45 },
      { sym:"ᚦ", angle:90 },
      { sym:"ᛊ", angle:135 },
      { sym:"ᛇ", angle:180 },
      { sym:"ᛉ", angle:225 },
      { sym:"ᚨ", angle:270 },
      { sym:"ᛉ", angle:315 }
    ],
    center: { sym:"ᛉ" },
    layout: "circle"
  },
  power_tower: {
    name: "Башня силы",
    runes: [
      { sym:"ᚢ" }, { sym:"ᚦ" }, { sym:"ᚨ" }, { sym:"ᚱ" }, { sym:"ᛏ" }
    ],
    layout: "column"
  },
  money_seal: {
    name: "Печать денег",
    runes: [
      { sym:"ᚠ", angle:0 }, { sym:"ᚷ", angle:60 }, { sym:"ᚹ", angle:120 },
      { sym:"ᛃ", angle:180 }, { sym:"ᛈ", angle:240 }, { sym:"ᛟ", angle:300 }
    ],
    center: { sym:"ᚠ" },
    layout: "circle"
  }
};

const stavesDialog = document.getElementById('stavesDialog');
const stavesBtn = document.getElementById('stavesBtn');

stavesBtn.addEventListener('click', ()=>{
  exitDeleteMode();
  stavesDialog.showModal();
});

stavesDialog.addEventListener('close', ()=>{
  // ничего не делаем — диалог закрыт
});

document.getElementById('stavesApply').addEventListener('click', ()=>{
  exitDeleteMode();
  const key = stavesDialog.querySelector('input[name="stave"]:checked').value;
  const stave = STAVES[key];
  if(!stave) return;
  applyStave(stave);
  stavesDialog.close();
  pushHistory();
  showToast(`Став «${stave.name}» создан`);
  if(navigator.vibrate) navigator.vibrate([10,30,10]);
});

function applyStave(stave){
  clearSelection();
  const wsRect = workspace.getBoundingClientRect();
  const worldW = wsRect.width  / zoom;
  const worldH = wsRect.height / zoom;
  const cx = worldW / 2;
  const cy = worldH / 2;
  const baseScale = 1;
  const gap = RUNE_W * 1.35;
  const radius = RUNE_W * 2.2;

  if(stave.layout === "circle"){
    // внешние руны по окружности
    stave.runes.forEach(r=>{
      const rad = (r.angle || 0) * Math.PI / 180;
      const x = cx + Math.cos(rad) * radius - RUNE_HALF_W * baseScale;
      const y = cy + Math.sin(rad) * radius - RUNE_HALF_H * baseScale;
      const el = createRuneElement(r.sym, x, y);
      el.dataset.scale = baseScale;
      el.dataset.rot = (r.angle || 0) + 90; // руна «смотрит» от центра
      applyTransform(el);
    });
    // центральная
    if(stave.center){
      const x = cx - RUNE_HALF_W * baseScale;
      const y = cy - RUNE_HALF_H * baseScale;
      const el = createRuneElement(stave.center.sym, x, y);
      el.dataset.scale = baseScale;
      applyTransform(el);
    }
  } else if(stave.layout === "column"){
    const total = stave.runes.length;
    const startY = cy - (total * gap) / 2;
    stave.runes.forEach((r, i)=>{
      const x = cx - RUNE_HALF_W * baseScale;
      const y = startY + i * gap - RUNE_HALF_H * baseScale;
      const el = createRuneElement(r.sym, x, y);
      el.dataset.scale = baseScale;
      applyTransform(el);
    });
  }
}
// Требуется добавить возможность группировки рун и окно отображения слоев
// Соответсвенно добавить возмоность работать с группами рун

   /* ============================================================
   Инициализация
   ============================================================ */


applyGrid();
syncGridDialog();
grid.style.setProperty('--cols', state.gridCols);
grid.style.setProperty('--rows', state.gridRows);
grid.style.setProperty('--grid-opacity', state.gridOpacity);

// первый снимок — «пустое» состояние
pushHistory();