/* Little Plans — HTML/CSS/JS puro */
'use strict';

/* ===== Estado e persistência (localStorage) ===== */
const KEY = 'littleplans.v1';
const DEFAULT_COLORS = [
  { name: 'Rosa', hex: '#ffc9d9' }, { name: 'Amarelo', hex: '#fff1a8' },
  { name: 'Azul', hex: '#c4e3fb' }, { name: 'Verde', hex: '#c8f0dc' }, { name: 'Lilás', hex: '#e0d3fa' }
];
const STICKERS = ['⭐', '💖', '🌸', '☁️', '☀️', '🎀', '😊', '☕', '📖', '🦋'];
const MONTHS = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const WEEK = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];

let state = { events: [], stickers: [], colors: [] }; // stickers: {id, emoji, x, y, month} (x,y em % da folha)
try { Object.assign(state, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {} };
const allColors = () => [...DEFAULT_COLORS, ...state.colors];
const uid = () => Math.random().toString(36).slice(2, 9);
const $ = id => document.getElementById(id);
const pad2 = n => String(n).padStart(2, '0');
const iso = (y, m, d) => `${y}-${pad2(m + 1)}-${pad2(d)}`;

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
  `<div class="note" data-id="${e.id}" style="background:${e.color}" title="${esc(e.desc || '')}">${esc(e.title)}<small>${e.start}${e.end ? '–' + e.end : ''}</small></div>`;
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
$('clearAll').onclick = () => {
  if (confirm('Remover todos os compromissos e stickers?')) { state.events = []; state.stickers = []; save(); renderGrid(); }
};

/* ===== Bandeja lateral ===== */
function renderPad() {
  $('pad').innerHTML = allColors().map((c, i) =>
    `<div class="pad-item" style="background:${c.hex}"><div class="note" data-color="${c.hex}" style="background:${c.hex};--r:${[-3, 2, -1, 3, -2][i % 5]}deg">${esc(c.name)}</div></div>`).join('');
}
$('tray').innerHTML = STICKERS.map(s => `<span class="sticker" data-emoji="${s}">${s}</span>`).join('');

/* ===== Stickers colocados (posição em % da folha) ===== */
function renderStickers() {
  $('stickersLayer').innerHTML = state.stickers.filter(s => s.month === monthKey())
    .map(s => `<span class="sticker placed" data-sid="${s.id}" style="left:${s.x}%;top:${s.y}%">${s.emoji}</span>`).join('');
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
  else if (t.closest('#tray')) { kind = 'newsticker'; data = { emoji: t.dataset.emoji }; }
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
  const d = drag; drag = null;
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
    if (d.kind === 'newsticker' && inside) state.stickers.push({ id: uid(), emoji: d.data.emoji, x, y, month: monthKey() });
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
  pickedColor = hex; $('form').style.background = hex;
  $('fColors').innerHTML = allColors().map(c =>
    `<button type="button" class="swatch ${c.hex === hex ? 'sel' : ''}" style="background:${c.hex}" data-hex="${c.hex}" title="${esc(c.name)}"></button>`).join('');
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
renderWeekdays(); renderPad(); renderGrid();
