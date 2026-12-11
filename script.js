/* Little Plans — HTML/CSS/JS puro */
'use strict';

/* ===== Estado e persistência (localStorage) ===== */
const KEY = 'littleplans.v1';
const DEFAULT_COLORS = [
  { name: 'Rosa', hex: '#ffc9d9' }, { name: 'Amarelo', hex: '#fff1a8' },
  { name: 'Azul', hex: '#c4e3fb' }, { name: 'Verde', hex: '#c8f0dc' }, { name: 'Lilás', hex: '#e0d3fa' }
];
/* Adesivos em ícone (traço simples, herdam a cor do tema) */
const ICONS = {
  pin: ['Fixar', '<path d="M12 17v5"/><path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z"/>'],
  check: ['Feito', '<path d="M20 6 9 17l-5-5"/>'],
  star: ['Favorito', '<path d="m12 2 3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01z"/>'],
  flag: ['Prioridade', '<path d="M4 22V4"/><path d="M4 4h13l-2 4 2 4H4"/>'],
  alert: ['Atenção', '<circle cx="12" cy="12" r="10"/><path d="M12 8v4M12 16h.01"/>'],
  bell: ['Lembrete', '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>'],
  clock: ['Horário', '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'],
  calendar: ['Data', '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>'],
  work: ['Trabalho', '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>'],
  book: ['Estudo', '<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>'],
  coffee: ['Pausa', '<path d="M17 8h1a4 4 0 1 1 0 8h-1"/><path d="M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z"/><path d="M6 2v2M10 2v2M14 2v2"/>'],
  place: ['Local', '<path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z"/><circle cx="12" cy="10" r="3"/>'],
  plane: ['Viagem', '<path d="M17.8 19.2 16 11l3.5-3.5C21 6 21.5 4 21 3c-1-.5-3 0-4.5 1.5L13 8 4.8 6.2c-.5-.1-.9.1-1.1.5l-.3.5c-.2.5-.1 1 .3 1.3L9 12l-2 3H4l-1 1 3 2 2 3 1-1v-3l3-2 3.5 5.3c.3.4.8.5 1.3.3l.5-.2c.4-.3.6-.7.5-1.2z"/>'],
  mail: ['E-mail', '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>'],
  phone: ['Ligação', '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>'],
  cart: ['Compras', '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>'],
  money: ['Finanças', '<path d="M12 2v20"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/>'],
  gift: ['Presente', '<rect x="3" y="8" width="18" height="4" rx="1"/><path d="M12 8v13"/><path d="M19 12v7a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-7"/><path d="M7.5 8a2.5 2.5 0 0 1 0-5C11 3 12 8 12 8s1-5 4.5-5a2.5 2.5 0 0 1 0 5"/>'],
  heart: ['Pessoal', '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7z"/>'],
  bookmark: ['Guardar', '<path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"/>']
};
const iconSVG = k => ICONS[k] ? `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k][1]}</svg>` : '';
const MONTHS = ['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const WEEK = ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'];

let state = { events: [], stickers: [], colors: [], custom: [], theme: 'pastel' }; // stickers: {id, icon|cid, x, y, month}; custom: {id, src, ar, kind}
try { Object.assign(state, JSON.parse(localStorage.getItem(KEY)) || {}); } catch (e) {}
/* Valida os dados salvos: dados corrompidos ou de versões antigas nunca quebram o site */
(function sanitize() {
  ['events', 'stickers', 'colors', 'custom'].forEach(k => { if (!Array.isArray(state[k])) state[k] = []; });
  state.events = state.events.filter(e => e && typeof e.id === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(e.date) && typeof e.title === 'string' && typeof e.start === 'string');
  state.colors = state.colors.filter(c => c && typeof c.name === 'string' && /^#[0-9a-f]{6}$/i.test(c.hex));
  state.custom = state.custom.filter(c => c && c.id && typeof c.src === 'string' && c.src.startsWith('data:image/'));
  state.stickers = state.stickers.filter(s => s && s.id && /^\d{4}-\d{2}$/.test(s.month) && ((s.icon && ICONS[s.icon]) || (s.cid && state.custom.some(c => c.id === s.cid))));   // também descarta adesivos emoji antigos
  state.stickers.forEach(s => { s.x = Math.min(96, Math.max(0, +s.x || 0)); s.y = Math.min(96, Math.max(0, +s.y || 0)); });
  if (typeof state.theme !== 'string') state.theme = 'pastel';
})();
const isTxt = c => c.kind ? c.kind === 'txt' : (c.ar || 1) > 1.3;   // adesivos antigos sem "kind": deduz pela proporção
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { toast('Armazenamento cheio: apague alguns adesivos.'); } };
const allColors = () => [...DEFAULT_COLORS, ...state.colors];
const uid = () => Math.random().toString(36).slice(2, 9);
const $ = id => document.getElementById(id);
const pad2 = n => String(n).padStart(2, '0');
const iso = (y, m, d) => `${y}-${pad2(m + 1)}-${pad2(d)}`;

let justAdded = null; // id do sticker recém-colado (só ele anima)
let now = new Date();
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
    html += `<div class="${cls}" data-date="${date}" tabindex="0" role="group" aria-label="${d.getDate()} de ${MONTHS[d.getMonth()]} de ${d.getFullYear()}${evs.length ? ', ' + evs.length + ' compromisso(s)' : ''}"><span class="num">${d.getDate()}</span>${evs.map(noteHTML).join('')}</div>`;
  }
  $('grid').innerHTML = html;
  renderStickers();
}

const noteHTML = e =>
  `<div class="note" data-id="${e.id}" tabindex="0" role="button" style="background:${paint(e.color)}" title="${esc(e.desc || '')}">${esc(e.title)}<small>${e.start}${e.end ? '–' + e.end : ''}</small></div>`;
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
$('clearAll').onclick = async () => {
  if (await ask('Remover todos os compromissos e stickers colados?', 'Limpar tudo')) { state.events = []; state.stickers = []; save(); renderGrid(); }
};

/* ===== Bandeja lateral ===== */
function renderPad() {
  $('pad').innerHTML = allColors().map((c, i) =>
    `<div class="pad-item" style="background:${paint(c.hex)}"><div class="note" tabindex="0" role="button" data-color="${c.hex}" style="background:${paint(c.hex)};--r:${[-3, 2, -1, 3, -2][i % 5]}deg">${esc(labelOf(c, i))}</div>${i >= 5 ? `<button class="x" data-i="${i - 5}" aria-label="Apagar cor">×</button>` : ''}</div>`).join('');
}
/* Bandeja de stickers: ver renderTray() mais abaixo */

/* ===== Adesivos colocados (posição em % da folha) ===== */
function renderStickers() {
  const fresh = justAdded; justAdded = null;
  $('stickersLayer').innerHTML = state.stickers.filter(s => s.month === monthKey()).map(s => {
    const c = s.cid && state.custom.find(k => k.id === s.cid);
    const cls = `sticker placed${s.id === fresh ? ' new' : ''}${s.icon ? ' ico' : ''}${s.id === selSticker ? ' sel' : ''}`;
    return `<span class="${cls}" data-sid="${s.id}" style="left:${s.x}%;top:${s.y}%">${c ? `<img class="${isTxt(c) ? 'txt' : ''}" src="${c.src}" alt="Adesivo" draggable="false">` : iconSVG(s.icon)}` +
      `<button type="button" class="x" data-rm aria-label="Remover adesivo">×</button></span>`;
  }).join('');
}
function removeSticker(id) { state.stickers = state.stickers.filter(s => s.id !== id); selSticker = null; save(); renderStickers(); }

/* ===== Arrastar e soltar (Pointer Events: mouse, toque e caneta) ===== */
let drag = null, selSticker = null, noClickUntil = 0;   // noClickUntil: ignora o "clique fantasma" que o navegador dispara após um toque já tratado
const LONGPRESS = 260;   // no toque, itens do calendário só "soltam" após segurar um instante: assim a página ainda rola
const dayAt = (x, y) => document.elementsFromPoint(x, y).find(el => el.classList?.contains('day')) || null;   // atravessa adesivos por cima do dia
function cancelDrag() {
  if (!drag) return;
  clearTimeout(drag.timer); drag.ghost?.remove(); drag.over?.classList.remove('over');
  drag.el.style.opacity = ''; drag.el.classList.remove('armed'); drag = null; document.body.classList.remove('dragging');
}
function pickSticker(id) {
  selSticker = id;
  $('stickersLayer').querySelectorAll('.sticker').forEach(el => el.classList.toggle('sel', el.dataset.sid === id));
}
document.addEventListener('pointerdown', e => {
  if (e.button > 0) return;
  if (!e.target.closest('#stickersLayer')) pickSticker(null);
  const t = e.target.closest('.note, .sticker');
  if (!t || e.target.closest('.overlay')) return;
  cancelDrag();   // nunca deixa um arrasto anterior preso
  let kind, data;
  if (t.closest('.pad')) { kind = 'newnote'; data = { color: t.dataset.color }; }
  else if (t.closest('.day')) { kind = 'event'; data = { id: t.dataset.id }; }
  else if (t.closest('#tray')) { kind = 'newsticker'; data = { icon: t.dataset.icon, cid: t.dataset.cid }; }
  else if (t.closest('#stickersLayer')) { kind = 'sticker'; data = { id: t.dataset.sid }; }
  else return;
  const hold = e.pointerType === 'touch' && (kind === 'event' || kind === 'sticker');
  drag = { kind, data, el: t, sx: e.clientX, sy: e.clientY, ghost: null, over: null, armed: !hold, timer: 0, rm: !!e.target.closest('[data-rm]') };
  if (hold) drag.timer = setTimeout(() => { if (drag) { drag.armed = true; t.classList.add('armed'); navigator.vibrate?.(8); } }, LONGPRESS);
  else e.preventDefault();
});

document.addEventListener('pointermove', e => {
  if (!drag) return;
  if (e.pointerType === 'mouse' && e.buttons === 0) return cancelDrag();   // soltou o botão fora da janela
  if (!drag.ghost) {
    const moved = Math.hypot(e.clientX - drag.sx, e.clientY - drag.sy);
    if (!drag.armed) { if (moved > 8) cancelDrag(); return; }   // mexeu antes da hora no toque: era rolagem
    if (moved < 5) return;                                      // limiar: diferencia clique de arrasto
    const g = drag.el.cloneNode(true); g.classList.add('ghost-drag'); g.classList.remove('sel', 'armed');
    g.querySelector('.x')?.remove(); g.style.width = drag.el.offsetWidth + 'px'; g.style.animation = 'none';
    document.body.appendChild(g); drag.ghost = g;
    if (drag.kind.startsWith('new')) document.body.classList.add('dragging');
    if (drag.kind === 'event' || drag.kind === 'sticker') drag.el.style.opacity = .3;
  }
  drag.ghost.style.left = e.clientX - drag.ghost.offsetWidth / 2 + 'px';
  drag.ghost.style.top = e.clientY - drag.ghost.offsetHeight / 2 + 'px';
  const day = drag.kind.includes('sticker') ? null : dayAt(e.clientX, e.clientY);   // feedback visual no dia sob o dedo/cursor
  if (day !== drag.over) { drag.over?.classList.remove('over'); day?.classList.add('over'); drag.over = day; }
});
/* durante um arrasto armado, bloqueia a rolagem da página */
document.addEventListener('touchmove', e => { if (drag?.armed) e.preventDefault(); }, { passive: false });

document.addEventListener('pointerup', e => {
  if (!drag) return;
  const d = drag; clearTimeout(d.timer); drag = null;
  document.body.classList.remove('dragging'); d.over?.classList.remove('over'); d.el.classList.remove('armed');
  if (!d.ghost) {   // toque ou clique simples
    noClickUntil = performance.now() + 450;
    if (d.kind === 'event') openModal({ id: d.data.id });
    if (d.kind === 'sticker') { if (d.rm) removeSticker(d.data.id); else pickSticker(selSticker === d.data.id ? null : d.data.id); }
    return;
  }
  const gw = d.ghost.offsetWidth, gh = d.ghost.offsetHeight;
  d.ghost.remove(); d.el.style.opacity = '';
  const day = dayAt(e.clientX, e.clientY);
  if (d.kind === 'newnote' && day) openModal({ date: day.dataset.date, color: d.data.color });
  if (d.kind === 'event' && day) { const ev = state.events.find(x => x.id === d.data.id); if (ev) { ev.date = day.dataset.date; save(); renderGrid(); } }
  if (d.kind === 'newsticker' || d.kind === 'sticker') {
    const r = $('planner').getBoundingClientRect();
    const inside = e.clientX > r.left && e.clientX < r.right && e.clientY > r.top && e.clientY < r.bottom;
    const clamp = (v, hi) => +Math.max(0, Math.min(Math.max(0, hi), v)).toFixed(2);
    const x = clamp((e.clientX - r.left - gw / 2) / r.width * 100, 100 - gw / r.width * 100);    // o adesivo fica centrado no dedo/cursor
    const y = clamp((e.clientY - r.top - gh / 2) / r.height * 100, 100 - gh / r.height * 100);
    if (d.kind === 'newsticker' && inside) state.stickers.push({ id: (justAdded = uid()), icon: d.data.icon, cid: d.data.cid, x, y, month: monthKey() });
    if (d.kind === 'sticker' && inside) { const s = state.stickers.find(k => k.id === d.data.id); if (s) Object.assign(s, { x, y }); }
    save(); renderStickers();   // solto fora da folha: o adesivo volta ao lugar (remover = botão × ou duplo clique)
  }
});
/* cancelamentos: sistema assumiu o toque, janela perdeu o foco... */
document.addEventListener('pointercancel', cancelDrag);
window.addEventListener('blur', cancelDrag);
$('stickersLayer').addEventListener('dblclick', e => { const s = e.target.closest('.sticker'); if (s) removeSticker(s.dataset.sid); });

/* Clicar num dia vazio cria compromisso */
$('grid').addEventListener('click', e => {
  if (performance.now() < noClickUntil) return;
  const day = e.target.closest('.day');
  if (day && !e.target.closest('.note')) openModal({ date: day.dataset.date });
});

/* ===== Modal de compromisso ===== */
let editing = null, pickedColor = DEFAULT_COLORS[1].hex;
function openModal({ id, date, color }) {
  const ev = id ? state.events.find(x => x.id === id) : null;
  if (id && !ev) return;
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
$('form').onsubmit = e => {
  e.preventDefault();
  const data = { title: $('fTitle').value.trim(), start: $('fStart').value, end: $('fEnd').value, desc: $('fDesc').value.trim(), color: pickedColor };
  if (!data.title) return toast('Dê um título ao compromisso.');
  if (data.end && data.end <= data.start) return toast('O término precisa ser depois do início.');
  const ev = editing && state.events.find(x => x.id === editing);
  if (ev) Object.assign(ev, data); else state.events.push({ id: uid(), date: $('form').dataset.date, ...data });
  save(); closeModal(); renderGrid();
};
$('fDelete').onclick = () => {
  const id = editing, el = document.querySelector(`.note[data-id="${id}"]`); el?.classList.add('removing'); // animação de saída
  closeModal();
  setTimeout(() => { state.events = state.events.filter(x => x.id !== id); save(); renderGrid(); }, 230);
};

/* ===== Post-it personalizado ===== */
$('newNote').onclick = () => { $('modal2').hidden = false; $('cName').focus(); };
$('cCancel').onclick = () => { $('modal2').hidden = true; };
$('form2').onsubmit = e => {
  e.preventDefault();
  const name = $('cName').value.trim(); if (!name) return toast('Dê um nome ao post-it.');
  state.colors.push({ name, hex: $('cColor').value });
  save(); renderPad(); $('modal2').hidden = true; $('form2').reset();
};

/* ===== Início ===== */
/* a inicialização acontece no fim do arquivo */

/* ===== Apagar post-its personalizados (cores criadas) ===== */
$('pad').addEventListener('click', async e => {
  const b = e.target.closest('.x'); if (!b) return;
  if (!(await ask('Apagar este post-it? Os compromissos já criados com essa cor continuam no calendário.'))) return;
  state.colors.splice(+b.dataset.i, 1); save(); renderPad();
});

/* ===== Bandeja de adesivos: ícones prontos + os que você criou ===== */
function renderTray() {
  $('tray').innerHTML = Object.entries(ICONS).map(([k, v]) => `<span class="sticker ico" data-icon="${k}" title="${v[0]}" role="img" aria-label="${v[0]}">${iconSVG(k)}</span>`).join('') +
    state.custom.map(c => `<span class="cwrap${isTxt(c) ? ' txt' : ''}"><img class="sticker${isTxt(c) ? ' txt' : ''}" src="${c.src}" alt="Adesivo criado" data-cid="${c.id}" draggable="false">` +
      `<button type="button" class="x" data-cid="${c.id}" aria-label="Apagar adesivo">×</button></span>`).join('');
}
$('tray').addEventListener('click', async e => {
  const b = e.target.closest('.x'); if (!b || !(await ask('Apagar este adesivo? Os que já foram colados no calendário somem também.'))) return;
  state.custom = state.custom.filter(c => c.id !== b.dataset.cid);
  state.stickers = state.stickers.filter(s => s.cid !== b.dataset.cid);
  save(); renderTray(); renderStickers();
});

/* ===== Criador de adesivos: imagem recortada em formas, ou etiqueta de texto ===== */
const SHAPES = { circle: 'Círculo', square: 'Quadrado', portrait: 'Retrato', landscape: 'Paisagem', hexagon: 'Hexágono', heart: 'Coração', star: 'Estrela' };
const sk = { mode: 'img', img: null, shape: 'circle', zoom: 1, ox: 0, oy: 0, border: 5, text: '', color: '#888888' };
const sCv = $('sCanvas');
const cssVar = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
const lum = hex => { const n = parseInt(hex.replace('#', ''), 16); return (0.299 * (n >> 16 & 255) + 0.587 * (n >> 8 & 255) + 0.114 * (n & 255)) / 255; };

/* retângulo arredondado (funciona em Path2D e no contexto, inclusive em navegadores sem roundRect) */
const rrect = (p, x, y, w, h, r) => { p.moveTo(x + r, y); p.arcTo(x + w, y, x + w, y + h, r); p.arcTo(x + w, y + h, x, y + h, r); p.arcTo(x, y + h, x, y, r); p.arcTo(x, y, x + w, y, r); p.closePath(); };

/* Formas desenhadas numa caixa de 100x100 */
function shapePath(name) {
  const p = new Path2D();
  if (name === 'circle') p.arc(50, 50, 48, 0, Math.PI * 2);
  if (name === 'square') rrect(p, 4, 4, 92, 92, 22);
  if (name === 'portrait') rrect(p, 20, 3, 60, 94, 14);
  if (name === 'landscape') rrect(p, 3, 20, 94, 60, 14);
  if (name === 'hexagon') { for (let i = 0; i < 6; i++) { const a = (-90 + i * 60) * Math.PI / 180; p[i ? 'lineTo' : 'moveTo'](50 + 48 * Math.cos(a), 50 + 48 * Math.sin(a)); } p.closePath(); }
  if (name === 'heart') return new Path2D('M50 92C8 62 0 36 18 16C33 1 50 12 50 26C50 12 67 1 82 16C100 36 92 62 50 92Z');
  if (name === 'star') { for (let i = 0; i < 10; i++) { const a = (-90 + i * 36) * Math.PI / 180, r = i % 2 ? 24 : 50; p[i ? 'lineTo' : 'moveTo'](50 + r * Math.cos(a), 52 + r * Math.sin(a)); } p.closePath(); }
  return p;
}

/* Etiqueta de texto: cantos arredondados, cor à escolha, texto com contraste automático */
function textCanvas() {
  const t = sk.text.trim() || 'Texto', H = 72, PX = 26, MAXW = 380, M = 6;   // altura fixa; largura segue o texto, com limite
  const font = s => `700 ${s}px Nunito, system-ui, sans-serif`;
  const m = document.createElement('canvas').getContext('2d');
  let size = 40; m.font = font(size); let tw = m.measureText(t).width;
  if (tw > MAXW - 2 * PX) { size = Math.max(18, Math.floor(size * (MAXW - 2 * PX) / tw)); m.font = font(size); tw = m.measureText(t).width; }   // texto longo encolhe para caber
  const w = Math.ceil(tw) + 2 * PX;
  const cv = document.createElement('canvas'); cv.width = w + 2 * M; cv.height = H + 2 * M;
  const c = cv.getContext('2d'); c.translate(M, M);
  c.fillStyle = sk.color; c.beginPath(); rrect(c, 0, 0, w, H, 16); c.fill();
  c.font = font(size); c.textAlign = 'center'; c.textBaseline = 'middle';
  c.fillStyle = lum(sk.color) > .55 ? '#23262b' : '#ffffff';
  c.fillText(t, w / 2, H / 2 + 2, w - PX);   // maxWidth: o texto nunca passa da etiqueta
  return cv;
}

function drawSticker() {
  const c = sCv.getContext('2d'), S = sCv.width; c.clearRect(0, 0, S, S);
  if (sk.mode === 'txt') {
    const t = textCanvas(), sc = Math.min((S - 20) / t.width, (S - 20) / t.height, 1.2);
    c.drawImage(t, (S - t.width * sc) / 2, (S - t.height * sc) / 2, t.width * sc, t.height * sc); return;
  }
  const pad = 22, k = (S - 2 * pad) / 100, p = shapePath(sk.shape);
  c.save(); c.translate(pad, pad); c.scale(k, k);
  c.fillStyle = c.strokeStyle = '#fff'; c.lineJoin = 'round'; c.lineWidth = sk.border * 2;
  c.fill(p); if (sk.border) c.stroke(p);            // borda branca de adesivo
  if (sk.img) {
    const iw = sk.img.naturalWidth, ih = sk.img.naturalHeight, base = Math.max(100 / iw, 100 / ih) * sk.zoom, w = iw * base, h = ih * base;
    sk.ox = Math.max(-(w - 100) / 2, Math.min((w - 100) / 2, sk.ox)); sk.oy = Math.max(-(h - 100) / 2, Math.min((h - 100) / 2, sk.oy));
    c.save(); c.clip(p); c.drawImage(sk.img, 50 - w / 2 + sk.ox, 50 - h / 2 + sk.oy, w, h); c.restore();
  }
  c.restore();
  if (!sk.img) { c.fillStyle = 'rgba(110,110,110,.7)'; c.font = '600 15px system-ui,sans-serif'; c.textAlign = 'center'; c.fillText('Escolha uma imagem', S / 2, S / 2 + 5); }
}

function renderShapes() {
  $('shapes').innerHTML = Object.entries(SHAPES).map(([k, n]) => `<button type="button" class="pill ghost ${k === sk.shape ? 'sel' : ''}" data-s="${k}">${n}</button>`).join('');
}
$('shapes').onclick = e => { const b = e.target.closest('button'); if (b) { sk.shape = b.dataset.s; renderShapes(); drawSticker(); } };

function renderTextColors() {
  const cols = ['--n1', '--n2', '--n3', '--n4', '--n5', '--logo', '--ink'].map(cssVar);
  if (!cols.includes(sk.color)) sk.color = cols[5];
  $('tColors').innerHTML = cols.map(x => `<button type="button" class="swatch ${x === sk.color ? 'sel' : ''}" style="background:${x}" data-c="${x}"></button>`).join('');
}
$('tColors').onclick = e => { const b = e.target.closest('.swatch'); if (b) { sk.color = b.dataset.c; renderTextColors(); drawSticker(); } };
$('tText').oninput = e => { sk.text = e.target.value; drawSticker(); };

function setMode(m) {
  sk.mode = m;
  $('sTabs').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.m === m));
  $('paneImg').hidden = m !== 'img'; $('paneTxt').hidden = m !== 'txt'; $('imgCtl').hidden = m !== 'img';
  sCv.style.cursor = m === 'img' && sk.img ? 'move' : 'default';
  drawSticker(); if (m === 'txt') $('tText').focus();
}
$('sTabs').onclick = e => { const b = e.target.closest('button'); if (b) setMode(b.dataset.m); };

/* Carregar imagem: botão, arrastar para dentro da janela ou Ctrl+V (inclusive itens do Win+V) */
function loadBlob(f) {
  if (!f) return;
  if (!/^image\//.test(f.type)) return toast('Esse arquivo não é uma imagem.');
  if (f.size > 40 * 1024 * 1024) return toast('Imagem muito grande (máximo 40 MB).');
  const url = URL.createObjectURL(f), im = new Image();
  im.onload = () => {
    URL.revokeObjectURL(url);
    if (!im.naturalWidth || !im.naturalHeight) return toast('Não foi possível ler as dimensões dessa imagem.');
    Object.assign(sk, { img: im, zoom: 1, ox: 0, oy: 0 }); $('sZoom').value = 1; setMode('img');
  };
  im.onerror = () => { URL.revokeObjectURL(url); toast('Não consegui abrir essa imagem. Tente PNG, JPG ou WebP.'); };
  im.src = url;
}
$('sPick').onclick = () => $('sFile').click();
$('sFile').onchange = e => loadBlob(e.target.files[0]);
/* arrastar arquivo: com o criador aberto carrega a imagem; fora dele impede o navegador de abrir o arquivo */
document.addEventListener('dragover', e => e.preventDefault());
document.addEventListener('drop', e => {
  e.preventDefault();
  if (!$('modal3').hidden) loadBlob([...e.dataTransfer.files].find(x => x.type.startsWith('image/')));
});
document.addEventListener('paste', e => {
  if ($('modal3').hidden) return;
  const f = [...e.clipboardData.files].find(x => x.type.startsWith('image/'));
  if (f) { e.preventDefault(); loadBlob(f); }
});
$('sZoom').oninput = e => { sk.zoom = +e.target.value; drawSticker(); };
$('sBorder').oninput = e => { sk.border = +e.target.value; drawSticker(); };

/* Arrastar a imagem dentro da forma para enquadrar */
let pan = null;
sCv.addEventListener('pointerdown', e => { if (sk.mode === 'img' && sk.img) { pan = { x: e.clientX, y: e.clientY }; sCv.setPointerCapture(e.pointerId); } });
sCv.addEventListener('pointermove', e => {
  if (!pan) return;
  const r = sCv.getBoundingClientRect(), u = 100 / (r.width * (sCv.width - 44) / sCv.width);   // unidades da forma por pixel da tela
  sk.ox += (e.clientX - pan.x) * u; sk.oy += (e.clientY - pan.y) * u; pan = { x: e.clientX, y: e.clientY }; drawSticker();
});
['pointerup', 'pointercancel', 'lostpointercapture'].forEach(t => sCv.addEventListener(t, () => { pan = null; }));

const closeSticker = () => { $('modal3').hidden = true; };
$('newSticker').onclick = () => {
  Object.assign(sk, { img: null, shape: 'circle', zoom: 1, ox: 0, oy: 0, border: 5, text: '', color: cssVar('--logo') });
  $('form3').reset(); $('sZoom').value = 1; $('sBorder').value = 5;
  renderShapes(); renderTextColors(); $('modal3').hidden = false; setMode('img');
  document.fonts?.load('700 40px Nunito').then(drawSticker);   // garante a fonte antes de desenhar texto
};
$('sCancel').onclick = closeSticker;
$('form3').onsubmit = e => {
  e.preventDefault();
  let src, ar = 1;
  if (sk.mode === 'txt') {
    if (!sk.text.trim()) return toast('Digite o texto do adesivo.');
    const t = textCanvas(); src = t.toDataURL('image/png'); ar = t.width / t.height;
  } else {
    if (!sk.img) return toast('Escolha ou cole uma imagem primeiro.');
    src = sCv.toDataURL('image/png');
  }
  state.custom.push({ id: uid(), src, ar, kind: sk.mode }); save(); renderTray(); closeSticker();
};

/* ===== Confirmação bonita e avisos (no lugar de confirm/alert) ===== */
let dlgCancel = null, toastT;
function ask(msg, okLabel = 'Apagar') {
  if (!$('dlg').hidden) return Promise.resolve(false);
  return new Promise(res => {
    $('dlgMsg').textContent = msg; $('dlgOk').textContent = okLabel; $('dlg').hidden = false; $('dlgNo').focus();
    const done = v => { $('dlg').hidden = true; dlgCancel = null; res(v); };
    $('dlgOk').onclick = () => done(true); $('dlgNo').onclick = () => done(false); dlgCancel = () => done(false);
  });
}
$('dlg').addEventListener('pointerdown', e => { if (e.target === $('dlg') && dlgCancel) dlgCancel(); });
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

/* ===== Temas: cada tema tem paleta, fontes, formas, post-its e stickers próprios ===== */
const THEMES = {
  pastel:  { name: 'Aquarela',   sw: ['#fbf5ea', '#ffc9d9', '#c4e3fb', '#bf7992'], names: ['Rosa', 'Amarelo', 'Azul', 'Verde', 'Lilás'] },
  dark:    { name: 'Meia-noite', sw: ['#12151b', '#3d6fd1', '#86aee0', '#7fb0ff'], names: ['Cobre', 'Ouro', 'Azul', 'Verde', 'Índigo'] },
  neutral: { name: 'Linho',      sw: ['#ebe8e1', '#3d5a6c', '#a9c4d6', '#e7b7a8'], names: ['Argila', 'Ocre', 'Ardósia', 'Sálvia', 'Malva'] },
  neon:    { name: 'Circuito',   sw: ['#070b10', '#00e5ff', '#f4e04d', '#7dff9b'], names: ['Laranja', 'Amarelo', 'Ciano', 'Verde', 'Violeta'] },
  sage:    { name: 'Floresta',   sw: ['#eef0e6', '#6b8f5a', '#f1e7b5', '#b9cfa5'], names: ['Samambaia', 'Mel', 'Névoa', 'Argila', 'Lavanda'] },
  ocean:   { name: 'Maré',       sw: ['#e8f1f7', '#2f7fb0', '#d6f0e8', '#a9d3ec'], names: ['Céu', 'Espuma', 'Areia', 'Concha', 'Pervinca'] },
  vintage: { name: 'Kraft',      sw: ['#e9dcc3', '#a8582f', '#bdd0cf', '#e3b985'], names: ['Terracota', 'Mostarda', 'Petróleo', 'Oliva', 'Barro'] },
  sunset:  { name: 'Âmbar',      sw: ['#1b1612', '#d98a2b', '#8fb0b8', '#f0a944'], names: ['Cobre', 'Âmbar', 'Aço', 'Oliva', 'Argila'] }
};

/* Post-its padrão trocam de cor com o tema; cores criadas por você ficam fixas */
function paint(hex) { const i = DEFAULT_COLORS.findIndex(c => c.hex === hex); return i >= 0 ? `var(--n${i + 1})` : hex; }
function labelOf(c, i) { return (i < 5 && THEMES[state.theme]?.names[i]) || c.name; }

function applyTheme() {
  if (!THEMES[state.theme]) state.theme = 'pastel';
  document.documentElement.dataset.theme = state.theme;
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', THEMES[state.theme].sw[0]);
}
function renderThemes() {   // cada cartão já mostra o próprio tema como prévia
  $('themeList').innerHTML = Object.entries(THEMES).map(([k, t]) =>
    `<button type="button" class="theme ${k === state.theme ? 'on' : ''}" data-t="${k}" style="background:${t.sw[0]};color:${lum(t.sw[0]) > .5 ? '#2a2a2a' : '#f3f3f3'}"><span class="sw">${t.sw.slice(1).map(x => `<i style="background:${x}"></i>`).join('')}</span><b>${t.name}</b></button>`).join('');
}
$('themeBtn').onclick = () => { renderThemes(); $('modal4').hidden = false; };
$('themeList').addEventListener('click', e => {
  const b = e.target.closest('.theme'); if (!b) return;
  state.theme = b.dataset.t; save(); applyTheme(); renderThemes(); renderPad(); renderTray();
});
const closeThemes = () => { $('modal4').hidden = true; };
$('themeClose').onclick = closeThemes;


/* ===== Teclado, Esc e virada de dia ===== */
document.addEventListener('keydown', e => {   // Esc fecha apenas o item mais "acima"
  if (e.key !== 'Escape') return;
  if (dlgCancel) return dlgCancel();
  if (!$('monthPop').hidden) { $('monthPop').hidden = true; return; }
  for (const [id, close] of [['modal4', closeThemes], ['modal3', closeSticker], ['modal2', () => { $('modal2').hidden = true; }], ['modal', closeModal]])
    if (!$(id).hidden) return close();
});
document.querySelectorAll('.overlay').forEach(o => o.addEventListener('pointerdown', e => { if (e.target === o && o.id !== 'dlg') o.hidden = true; }));
$('grid').addEventListener('keydown', e => {
  if (e.key !== 'Enter' && e.key !== ' ') return;
  const n = e.target.closest('.note'), d = e.target.closest('.day');
  if (n) openModal({ id: n.dataset.id }); else if (d && e.target === d) openModal({ date: d.dataset.date }); else return;
  e.preventDefault();
});
$('pad').addEventListener('keydown', e => {
  const n = e.target.closest('.note'); if (!n || (e.key !== 'Enter' && e.key !== ' ')) return;
  openModal({ date: iso(now.getFullYear(), now.getMonth(), now.getDate()), color: n.dataset.color }); e.preventDefault();
});
function refreshToday() {   // se a página ficou aberta e o dia virou, atualiza o destaque de "hoje"
  const n = new Date();
  if (n.toDateString() !== now.toDateString()) { now = n; renderWeekdays(); renderGrid(); }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshToday(); });
window.addEventListener('focus', refreshToday);

/* ===== Início ===== */
applyTheme(); renderWeekdays(); renderPad(); renderTray(); renderGrid();
