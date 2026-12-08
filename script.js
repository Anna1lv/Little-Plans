/* Little Plans — HTML/CSS/JS puro */
'use strict';

/* ===== Estado e persistência (localStorage) ===== */
const KEY = 'littleplans.v1';
const DEFAULT_COLORS = [
  { name: 'Rosa', hex: '#ffc9d9' }, { name: 'Amarelo', hex: '#fff1a8' },
  { name: 'Azul', hex: '#c4e3fb' }, { name: 'Verde', hex: '#c8f0dc' }, { name: 'Lilás', hex: '#e0d3fa' }
];
const STICKERS = ['⭐', '💖', '🌸', '☁️', '☀️', '🎀', '😊', '☕', '📖', '🦋', '🌷', '🍓', '🐱', '🧸', '🌈', '🍰', '✨', '🎧', '🌙', '🍀'];
const MONTHS = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const WEEK = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];

let state = { events: [], stickers: [], colors: [], custom: [], theme: 'pastel' }; // stickers: {id, emoji|cid, x, y, month}; custom: {id, src}
try { Object.assign(state, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { toast('Armazenamento cheio: apague alguns stickers com foto.'); } };
const allColors = () => [...DEFAULT_COLORS, ...state.colors];
const uid = () => Math.random().toString(36).slice(2, 9);
const $ = id => document.getElementById(id);
const pad2 = n => String(n).padStart(2, '0');
const iso = (y, m, d) => `${y}-${pad2(m + 1)}-${pad2(d)}`;

let justAdded = null; // id do sticker recém-colado (só ele anima)
const now = new Date();
let view = { y: now.getFullYear(), m: now.getMonth() };
const monthKey = () => `${view.y}-${pad2(view.m + 1)}`;

/* ===== Calendário ===== */
function renderWeekdays() {
  $('weekdays').innerHTML = WEEK.map((w, i) => `<div class="${i === now.getDay() ? 'now' : ''}">${w}</div>`).join('');
  $('todayTag').textContent = `hoje é ${['domingo','segunda','terça','quarta','quinta','sexta','sábado'][now.getDay()]}, ${now.getDate()} de ${MONTHS[now.getMonth()]}`;
}

function renderGrid() {
  $('monthTitle').textContent = `${MONTHS[view.m]} ${view.y}`;
  const first = new Date(view.y, view.m, 1).getDay();
  const total = Math.ceil((first + new Date(view.y, view.m + 1, 0).getDate()) / 7) * 7;
  let html = '';
  for (let i = 0; i < total; i++) {
    const d = new Date(view.y, view.m, i - first + 1);            // datas fora do mês também são reais
    const date = iso(d.getFullYear(), d.getMonth(), d.getDate());
    const isToday = date === iso(now.getFullYear(), now.getMonth(), now.getDate());
    const cls = ['day', d.getMonth() !== view.m && 'other', isToday && 'today'].filter(Boolean).join(' ');
    const evs = state.events.filter(e => e.date === date).sort((a, b) => a.start.localeCompare(b.start));
    html += `<div class="${cls}" data-date="${date}"><span class="num">${d.getDate()}</span>${evs.map(noteHTML).join('')}</div>`;
  }
  $('grid').innerHTML = html;
  renderStickers();
}

const noteHTML = e =>
  `<div class="note" data-id="${e.id}" style="background:${paint(e.color)}" title="${esc(e.desc || '')}">${esc(e.title)}<small>${e.start}${e.end ? '–' + e.end : ''}</small></div>`;
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* Troca de mês com transição suave */
function go(delta) {
  const g = $('grid'); g.classList.add('out');
  setTimeout(() => {
    if (delta === 0) view = { y: now.getFullYear(), m: now.getMonth() };
    else { view.m += delta; if (view.m < 0) { view.m = 11; view.y--; } if (view.m > 11) { view.m = 0; view.y++; } }
    renderGrid(); g.classList.remove('out');
  }, 200);
}
$('prev').onclick = () => go(-1);
$('next').onclick = () => go(1);
$('goToday').onclick = () => go(0);

/* ===== Seletor de mês e ano (clicar no título) ===== */
let popYear = view.y;
function jump(y, m) {
  const g = $('grid'); g.classList.add('out');
  setTimeout(() => { view = { y, m }; renderGrid(); g.classList.remove('out'); }, 200);
}
function renderMonthPop() {
  $('monthPop').innerHTML = `<div class="yr"><button type="button" data-y="-1" aria-label="Ano anterior">‹</button><strong>${popYear}</strong><button type="button" data-y="1" aria-label="Próximo ano">›</button></div>` +
    `<div class="months">${MONTHS.map((n, i) => `<button type="button" data-m="${i}" class="${popYear === view.y && i === view.m ? 'sel' : ''} ${popYear === now.getFullYear() && i === now.getMonth() ? 'cur' : ''}">${n.slice(0, 3)}</button>`).join('')}</div>`;
}
$('monthTitle').onclick = () => { popYear = view.y; renderMonthPop(); $('monthPop').hidden = !$('monthPop').hidden; };
$('monthPop').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.y) { popYear += +b.dataset.y; renderMonthPop(); }
  if (b.dataset.m) { $('monthPop').hidden = true; jump(popYear, +b.dataset.m); }
});
document.addEventListener('pointerdown', e => { if (!e.target.closest('.title-wrap')) $('monthPop').hidden = true; });
document.addEventListener('keydown', e => { if (e.key === 'Escape') $('monthPop').hidden = true; });
$('clearAll').onclick = async () => {
  if (await ask('Remover todos os compromissos e stickers colados?', 'Limpar tudo')) { state.events = []; state.stickers = []; save(); renderGrid(); }
};

/* ===== Bandeja lateral ===== */
function renderPad() {
  $('pad').innerHTML = allColors().map((c, i) =>
    `<div class="pad-item" style="background:${paint(c.hex)}"><div class="note" data-color="${c.hex}" style="background:${paint(c.hex)};--r:${[-3, 2, -1, 3, -2][i % 5]}deg">${esc(labelOf(c, i))}</div>${i >= 5 ? `<button class="x" data-i="${i - 5}" aria-label="Apagar cor">×</button>` : ''}</div>`).join('');
}
/* Bandeja de stickers: ver renderTray() mais abaixo */

/* ===== Stickers colocados (posição em % da folha) ===== */
function renderStickers() {
  const fresh = justAdded; justAdded = null;
  $('stickersLayer').innerHTML = state.stickers.filter(s => s.month === monthKey())
    .map(s => { const c = s.cid && state.custom.find(k => k.id === s.cid);
      return `<span class="sticker placed${s.id === fresh ? ' new' : ''}" data-sid="${s.id}" style="left:${s.x}%;top:${s.y}%">${c ? `<img src="${c.src}" draggable="false">` : s.emoji}</span>`; }).join('');
}

/* ===== Arrastar e soltar (pointer events: mouse + toque) ===== */
let drag = null;
document.addEventListener('pointerdown', e => {
  if (e.button > 0) return;
  const t = e.target.closest('.note, .sticker');
  if (!t || e.target.closest('.overlay')) return;
  let kind, data;
  if (t.closest('.pad')) { kind = 'newnote'; data = { color: t.dataset.color }; }
  else if (t.closest('.day')) { kind = 'event'; data = { id: t.dataset.id }; }
  else if (t.closest('#tray')) { kind = 'newsticker'; data = { emoji: t.dataset.emoji, cid: t.dataset.cid }; }
  else if (t.closest('#stickersLayer')) { kind = 'sticker'; data = { id: t.dataset.sid }; }
  else return;
  drag = { kind, data, el: t, sx: e.clientX, sy: e.clientY, ghost: null, over: null };
  e.preventDefault();
});

document.addEventListener('pointermove', e => {
  if (!drag) return;
  if (!drag.ghost) {
    if (Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy) < 5) return; // limiar: diferencia clique de arrasto
    const g = drag.el.cloneNode(true); g.classList.add('ghost-drag');
    g.style.width = drag.el.offsetWidth + 'px'; g.style.animation = 'none';
    document.body.appendChild(g); drag.ghost = g;
    if (drag.kind.startsWith('new')) document.body.classList.add('dragging');
    if (drag.kind === 'event' || drag.kind === 'sticker') drag.el.style.opacity = .3;
  }
  drag.ghost.style.left = e.clientX - drag.ghost.offsetWidth / 2 + 'px';
  drag.ghost.style.top = e.clientY - drag.ghost.offsetHeight / 2 + 'px';
  // feedback visual no dia sob o cursor
  const day = drag.kind.includes('sticker') ? null : document.elementFromPoint(e.clientX, e.clientY)?.closest('.day');
  if (day !== drag.over) { drag.over?.classList.remove('over'); day?.classList.add('over'); drag.over = day; }
});

document.addEventListener('pointerup', e => {
  if (!drag) return;
  const d = drag; drag = null; document.body.classList.remove('dragging');
  d.over?.classList.remove('over');
  if (!d.ghost) { // foi só um clique
    if (d.kind === 'event') openModal({ id: d.data.id });
    return;
  }
  d.ghost.remove(); d.el.style.opacity = '';
  if (d.kind === 'newnote' && d.over) openModal({ date: d.over.dataset.date, color: d.data.color });
  if (d.kind === 'event' && d.over) { const ev = state.events.find(x => x.id === d.data.id); ev.date = d.over.dataset.date; save(); renderGrid(); }
  if (d.kind === 'newsticker' || d.kind === 'sticker') {
    const r = $('planner').getBoundingClientRect();
    const inside = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
    const x = ((e.clientX - r.left) / r.width * 100 - 1.5).toFixed(2), y = ((e.clientY - r.top) / r.height * 100 - 2).toFixed(2);
    if (d.kind === 'newsticker' && inside) state.stickers.push({ id: (justAdded = uid()), emoji: d.data.emoji, cid: d.data.cid, x, y, month: monthKey() });
    if (d.kind === 'sticker') {
      if (inside) Object.assign(state.stickers.find(s => s.id === d.data.id), { x, y });
      else state.stickers = state.stickers.filter(s => s.id !== d.data.id); // soltar fora remove
    }
    save(); renderStickers();
  }
});
$('stickersLayer').addEventListener('dblclick', e => {
  const s = e.target.closest('.sticker'); if (!s) return;
  state.stickers = state.stickers.filter(x => x.id !== s.dataset.sid); save(); renderStickers();
});

/* Clicar num dia vazio cria compromisso */
$('grid').addEventListener('click', e => {
  const day = e.target.closest('.day');
  if (day && !e.target.closest('.note')) openModal({ date: day.dataset.date });
});

/* ===== Modal de compromisso ===== */
let editing = null, pickedColor = DEFAULT_COLORS[1].hex;
function openModal({ id, date, color }) {
  const ev = id ? state.events.find(x => x.id === id) : null;
  editing = ev ? ev.id : null;
  editing && ($('modalTitle').textContent = 'Editar compromisso');
  if (!ev) $('modalTitle').textContent = 'Novo compromisso';
  $('form').dataset.date = ev ? ev.date : date;
  $('fTitle').value = ev?.title || ''; $('fStart').value = ev?.start || '09:00';
  $('fEnd').value = ev?.end || ''; $('fDesc').value = ev?.desc || '';
  $('fDelete').style.display = ev ? '' : 'none';
  pickColor(ev?.color || color || pickedColor);
  $('modal').hidden = false; $('fTitle').focus();
}
function pickColor(hex) {
  pickedColor = hex; $('form').style.background = paint(hex);
  $('fColors').innerHTML = allColors().map((c, i) =>
    `<button type="button" class="swatch ${c.hex === hex ? 'sel' : ''}" style="background:${paint(c.hex)}" data-hex="${c.hex}" title="${esc(labelOf(c, i))}"></button>`).join('');
}
$('fColors').onclick = e => { const b = e.target.closest('.swatch'); if (b) pickColor(b.dataset.hex); };
const closeModal = () => { $('modal').hidden = true; };
$('fCancel').onclick = closeModal;
$('modal').addEventListener('pointerdown', e => { if (e.target === $('modal')) closeModal(); });
$('form').onsubmit = e => {
  e.preventDefault();
  const data = { title: $('fTitle').value.trim(), start: $('fStart').value, end: $('fEnd').value, desc: $('fDesc').value.trim(), color: pickedColor };
  if (editing) Object.assign(state.events.find(x => x.id === editing), data);
  else state.events.push({ id: uid(), date: $('form').dataset.date, ...data });
  save(); closeModal(); renderGrid();
};
$('fDelete').onclick = () => {
  const el = document.querySelector(`.note[data-id="${editing}"]`); el?.classList.add('removing'); // animação de saída
  closeModal();
  setTimeout(() => { state.events = state.events.filter(x => x.id !== editing); save(); renderGrid(); }, 230);
};

/* ===== Post-it personalizado ===== */
$('newNote').onclick = () => { $('modal2').hidden = false; $('cName').focus(); };
$('cCancel').onclick = () => { $('modal2').hidden = true; };
$('form2').onsubmit = e => {
  e.preventDefault();
  state.colors.push({ name: $('cName').value.trim(), hex: $('cColor').value });
  save(); renderPad(); $('modal2').hidden = true; $('form2').reset();
};
document.addEventListener('keydown', e => { if (e.key === 'Escape') { closeModal(); $('modal2').hidden = true; } });

/* ===== Início ===== */
/* a inicialização acontece no fim do arquivo */

/* ===== Apagar post-its personalizados (cores criadas) ===== */
$('pad').addEventListener('click', async e => {
  const b = e.target.closest('.x'); if (!b) return;
  if (!(await ask('Apagar este post-it? Os compromissos já criados com essa cor continuam no calendário.'))) return;
  state.colors.splice(+b.dataset.i, 1); save(); renderPad();
});

/* ===== Bandeja de stickers (emojis + criados por você) ===== */
function renderTray() {
  $('tray').innerHTML = [...(THEMES[state.theme]?.stickers || []), ...STICKERS].map(s => `<span class="sticker" data-emoji="${s}">${s}</span>`).join('') +
    state.custom.map(c => `<span class="cwrap"><img class="sticker" src="${c.src}" data-cid="${c.id}" draggable="false">` +
      `<button type="button" class="x" data-cid="${c.id}" aria-label="Apagar sticker">×</button></span>`).join('');
}
$('tray').addEventListener('click', async e => {
  const b = e.target.closest('.x'); if (!b || !(await ask('Apagar este sticker? Os que já foram colados no calendário somem também.'))) return;
  state.custom = state.custom.filter(c => c.id !== b.dataset.cid);
  state.stickers = state.stickers.filter(s => s.cid !== b.dataset.cid);
  save(); renderTray(); renderStickers();
});

/* ===== Criador de stickers: foto + recorte em formas prontas ===== */
const SHAPES = { circle: 'Círculo', heart: 'Coração', star: 'Estrela', square: 'Quadrado', flower: 'Flor' };
const sk = { img: null, shape: 'circle', zoom: 1, ox: 0, oy: 0 };
const sCv = $('sCanvas');

/* Formas desenhadas numa caixa de 100x100 */
function shapePath(name) {
  const p = new Path2D();
  if (name === 'circle') p.arc(50, 50, 48, 0, Math.PI * 2);
  if (name === 'square') p.roundRect(3, 3, 94, 94, 24);
  if (name === 'heart') return new Path2D('M50 92C8 62 0 36 18 16C33 1 50 12 50 26C50 12 67 1 82 16C100 36 92 62 50 92Z');
  if (name === 'star') for (let i = 0; i < 10; i++) {
    const a = (-90 + i * 36) * Math.PI / 180, r = i % 2 ? 24 : 50;
    p[i ? 'lineTo' : 'moveTo'](50 + r * Math.cos(a), 52 + r * Math.sin(a));
  }
  if (name === 'star') p.closePath();
  if (name === 'flower') {
    for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4, x = 50 + 29 * Math.cos(a), y = 50 + 29 * Math.sin(a); p.moveTo(x + 20, y); p.arc(x, y, 20, 0, Math.PI * 2); }
    p.moveTo(80, 50); p.arc(50, 50, 30, 0, Math.PI * 2);
  }
  return p;
}

function drawSticker() {
  const c = sCv.getContext('2d'), S = sCv.width, pad = 8, k = (S - 2 * pad) / 100, p = shapePath(sk.shape);
  c.clearRect(0, 0, S, S); c.save(); c.translate(pad, pad); c.scale(k, k);
  c.fillStyle = c.strokeStyle = '#fff'; c.lineWidth = 10; c.lineJoin = 'round';
  c.fill(p); c.stroke(p);                      // borda branca de adesivo
  if (sk.img) {
    c.save(); c.clip(p);
    const base = Math.max(100 / sk.img.width, 100 / sk.img.height) * sk.zoom, w = sk.img.width * base, h = sk.img.height * base;
    c.drawImage(sk.img, 50 - w / 2 + sk.ox, 50 - h / 2 + sk.oy, w, h);
    c.restore();
  }
  c.restore();
}

$('shapes').innerHTML = Object.entries(SHAPES).map(([k, n]) => `<button type="button" class="pill ghost" data-s="${k}">${n}</button>`).join('');
const markShape = () => $('shapes').querySelectorAll('button').forEach(b => b.classList.toggle('sel', b.dataset.s === sk.shape));
$('shapes').onclick = e => { const b = e.target.closest('button'); if (b) { sk.shape = b.dataset.s; markShape(); drawSticker(); } };

$('sFile').onchange = e => loadBlob(e.target.files[0]);
$('sZoom').oninput = e => { sk.zoom = +e.target.value; drawSticker(); };

/* Arrastar a imagem dentro da forma para enquadrar */
let pan = null;
sCv.addEventListener('pointerdown', e => { pan = { x: e.clientX, y: e.clientY }; sCv.setPointerCapture(e.pointerId); });
sCv.addEventListener('pointermove', e => {
  if (!pan) return;
  const k = (sCv.width - 16) / 100 * (sCv.width / sCv.getBoundingClientRect().width);
  sk.ox += (e.clientX - pan.x) * (sCv.width / sCv.getBoundingClientRect().width) / k; sk.oy += (e.clientY - pan.y) * (sCv.width / sCv.getBoundingClientRect().width) / k;
  pan = { x: e.clientX, y: e.clientY }; drawSticker();
});
sCv.addEventListener('pointerup', () => { pan = null; });

const closeSticker = () => { $('modal3').hidden = true; };
$('newSticker').onclick = () => { Object.assign(sk, { img: null, shape: 'circle', zoom: 1, ox: 0, oy: 0 }); $('form3').reset(); markShape(); drawSticker(); $('modal3').hidden = false; };
$('sCancel').onclick = closeSticker;
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeSticker(); });
$('form3').onsubmit = e => {
  e.preventDefault();
  if (!sk.img) { toast('Escolha ou cole uma imagem primeiro.'); return; }
  state.custom.push({ id: uid(), src: sCv.toDataURL('image/png') });
  save(); renderTray(); closeSticker();
};

/* ===== Carregar imagem (arquivo ou área de transferência) ===== */
function loadBlob(f) {
  if (!f) return;
  const url = URL.createObjectURL(f), im = new Image();
  im.onload = () => { Object.assign(sk, { img: im, zoom: 1, ox: 0, oy: 0 }); $('sZoom').value = 1; drawSticker(); URL.revokeObjectURL(url); };
  im.src = url;
}
/* Botão único: abre direto a janela de arquivos (Ctrl+V também cola, inclusive itens do Win+V) */
$('sPick').onclick = () => $('sFile').click();
/* Ctrl+V (ou item escolhido no Win+V) com o criador aberto */
document.addEventListener('paste', e => {
  if ($('modal3').hidden) return;
  const f = [...e.clipboardData.files].find(x => x.type.startsWith('image/'));
  if (f) { e.preventDefault(); loadBlob(f); };
});

/* ===== Confirmação bonita e avisos (no lugar de confirm/alert) ===== */
let dlgCancel = null, toastT;
function ask(msg, okLabel = 'Apagar') {
  return new Promise(res => {
    $('dlgMsg').textContent = msg; $('dlgOk').textContent = okLabel; $('dlg').hidden = false; $('dlgNo').focus();
    const done = v => { $('dlg').hidden = true; dlgCancel = null; res(v); };
    $('dlgOk').onclick = () => done(true); $('dlgNo').onclick = () => done(false); dlgCancel = () => done(false);
  });
}
$('dlg').addEventListener('pointerdown', e => { if (e.target === $('dlg') && dlgCancel) dlgCancel(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && dlgCancel) dlgCancel(); });
function toast(msg) {
  const t = $('toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 3400);
}

/* ===== Gaveta do celular: abas Post-its / Stickers ===== */
const side = document.querySelector('.side');
document.querySelector('.dock').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  side.dataset.open = side.dataset.open === b.dataset.tab ? '' : b.dataset.tab;
  document.querySelectorAll('.dock button').forEach(x => x.classList.toggle('on', x.dataset.tab === side.dataset.open));
});
/* Se o toque for cancelado pelo sistema, limpa o arrasto */
document.addEventListener('pointercancel', () => {
  if (drag) { drag.ghost?.remove(); drag.el.style.opacity = ''; drag.over?.classList.remove('over'); drag = null; }
  document.body.classList.remove('dragging');
});

/* ===== Temas: cada tema tem paleta, fontes, formas, post-its e stickers próprios ===== */
const THEMES = {
  pastel:  { name: 'Pastel',  emoji: '🌸', tag: 'Delicado e doce',
    sw: ['#fbf5ea', '#ffc9d9', '#c4e3fb', '#c8f0dc'], names: ['Rosa', 'Amarelo', 'Azul', 'Verde', 'Lilás'], stickers: [] },
  dark:    { name: 'Escuro',  emoji: '🌙', tag: 'Noite aconchegante',
    sw: ['#1d1a24', '#7a4a68', '#8fb4e0', '#f2a7c6'], names: ['Rosé', 'Ouro', 'Céu', 'Menta', 'Ametista'], stickers: ['🦉', '🔮', '🕯️', '🌌', '🪐'] },
  neutral: { name: 'Minimal', emoji: '🤍', tag: 'Limpo e elegante',
    sw: ['#eeedea', '#d9d7d0', '#d7dde2', '#6d6a63'], names: ['Blush', 'Areia', 'Névoa', 'Oliva', 'Pedra'], stickers: ['✏️', '📎', '📌', '🗓️', '✔️'] },
  neon:    { name: 'Neon dev', emoji: '👾', tag: 'Gamer e terminal',
    sw: ['#070812', '#ff2fd1', '#6ae6ff', '#00ffa3'], names: ['Pink', 'Limão', 'Ciano', 'Menta', 'Violeta'], stickers: ['🎮', '👾', '⚡', '💾', '🚀', '🔥'] },
  sage:    { name: 'Natureza', emoji: '🌿', tag: 'Calmo e natural',
    sw: ['#eef0e6', '#b9cfa5', '#f1e7b5', '#6b8f5a'], names: ['Samambaia', 'Mel', 'Névoa', 'Argila', 'Lavanda'], stickers: ['🌿', '🪴', '🍃', '🌻', '🐝', '🍄'] },
  ocean:   { name: 'Oceano',  emoji: '🌊', tag: 'Fresco e sereno',
    sw: ['#e8f1f7', '#a9d3ec', '#d6f0e8', '#2f7fb0'], names: ['Céu', 'Espuma', 'Areia', 'Coral', 'Pervinca'], stickers: ['🌊', '🐚', '⚓', '🐬', '🏝️', '⛵'] },
  vintage: { name: 'Vintage', emoji: '📜', tag: 'Papel kraft retrô',
    sw: ['#e9dcc3', '#e3b985', '#bdd0cf', '#a8582f'], names: ['Terracota', 'Mostarda', 'Petróleo', 'Oliva', 'Malva'], stickers: ['🕰️', '📜', '🗝️', '🖋️', '📮', '🎞️'] },
  sunset:  { name: 'Pôr do sol', emoji: '🌅', tag: 'Quente e acolhedor',
    sw: ['#fdeee2', '#ffb59a', '#ffe19a', '#e0674f'], names: ['Pêssego', 'Sol', 'Rosa', 'Orquídea', 'Entardecer'], stickers: ['🌅', '🍑', '🧡', '🎈', '🌴', '🍹'] }
};

/* Post-its padrão trocam de cor com o tema; cores criadas por você ficam fixas */
function paint(hex) { const i = DEFAULT_COLORS.findIndex(c => c.hex === hex); return i >= 0 ? `var(--n${i + 1})` : hex; }
function labelOf(c, i) { return (i < 5 && THEMES[state.theme]?.names[i]) || c.name; }

function applyTheme() {
  if (!THEMES[state.theme]) state.theme = 'pastel';
  document.documentElement.dataset.theme = state.theme;
}
function renderThemes() {
  $('themeList').innerHTML = Object.entries(THEMES).map(([k, t]) =>
    `<button type="button" class="theme ${k === state.theme ? 'on' : ''}" data-t="${k}"><span class="sw">${t.sw.map(x => `<i style="background:${x}"></i>`).join('')}</span><b>${t.emoji} ${t.name}</b><small>${t.tag}</small></button>`).join('');
}
$('themeBtn').onclick = () => { renderThemes(); $('modal4').hidden = false; };
$('themeList').addEventListener('click', e => {
  const b = e.target.closest('.theme'); if (!b) return;
  state.theme = b.dataset.t; save(); applyTheme(); renderThemes(); renderPad(); renderTray();
});
const closeThemes = () => { $('modal4').hidden = true; };
$('themeClose').onclick = closeThemes;
$('modal4').addEventListener('pointerdown', e => { if (e.target === $('modal4')) closeThemes(); });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeThemes(); });

/* ===== Início ===== */
applyTheme(); renderWeekdays(); renderPad(); renderTray(); renderGrid();
