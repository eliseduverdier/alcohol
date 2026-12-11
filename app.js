'use strict';

// ── Layout ────────────────────────────────────────────────────
const CELL   = 32;
const GAP    = 2;
const LBL_W  = 36;
const ROW_H  = 46;
const PAD    = 12;

const MONTHS = ['Jan','Fév','Mar','Avr','Mai','Jun','Jul','Aoû','Sep','Oct','Nov','Déc'];

// ── Colours ───────────────────────────────────────────────────
const COLOR = {
  inactive: { bg: '#F5F5F5', fg: '#BDBDBD' },
  empty:    { bg: '#E0E0E0', fg: '#9E9E9E' },
  green:    { bg: '#4CAF50', fg: '#ffffff' },
  yellow:   { bg: '#FFC107', fg: '#212121' },
  orange:   { bg: '#FF9800', fg: '#ffffff' },
  red:      { bg: '#F44336', fg: '#ffffff' },
};
const TODAY_BORDER = '#1565C0';

function colorFor(units) {
  if (units == null) return COLOR.empty;
  if (units === 0)   return COLOR.green;
  if (units <= 2)    return COLOR.yellow;
  if (units <= 6)    return COLOR.orange;
  return COLOR.red;
}

// ── Storage ───────────────────────────────────────────────────
const pad2 = n => String(n).padStart(2, '0');
const storageKey = (y, m, d) => `at:${y}-${pad2(m + 1)}-${pad2(d)}`;
const getU   = (y, m, d) => { const v = localStorage.getItem(storageKey(y,m,d)); return v === null ? null : +v; };
const setU   = (y, m, d, u) => localStorage.setItem(storageKey(y,m,d), u);
const clearU = (y, m, d) => localStorage.removeItem(storageKey(y,m,d));

// ── Canvas setup ──────────────────────────────────────────────
const canvas = document.getElementById('cal');
const ctx    = canvas.getContext('2d');
const year   = new Date().getFullYear();
const now    = new Date();

document.getElementById('year-label').textContent = year;

const W = PAD + LBL_W + 31 * (CELL + GAP) - GAP + PAD;
const H = PAD + 12 * ROW_H + PAD;
canvas.width  = W;
canvas.height = H;

const daysIn = (y, m) => new Date(y, m + 1, 0).getDate();

// ── Draw ──────────────────────────────────────────────────────
function fillRRect(x, y, w, h, r = 4) {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

function draw() {
  ctx.clearRect(0, 0, W, H);

  for (let m = 0; m < 12; m++) {
    const rowY   = PAD + m * ROW_H;
    const cellY  = rowY + (ROW_H - CELL) / 2;
    const maxDay = daysIn(year, m);

    ctx.fillStyle    = '#424242';
    ctx.font         = '600 12px system-ui,sans-serif';
    ctx.textAlign    = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(MONTHS[m], PAD, rowY + ROW_H / 2);

    for (let d = 1; d <= 31; d++) {
      const x       = PAD + LBL_W + (d - 1) * (CELL + GAP);
      const active  = d <= maxDay;
      const isToday = active
        && now.getFullYear() === year
        && now.getMonth()    === m
        && now.getDate()     === d;

      const color = active ? colorFor(getU(year, m, d)) : COLOR.inactive;

      ctx.fillStyle = color.bg;
      fillRRect(x, cellY, CELL, CELL);

      if (isToday) {
        ctx.strokeStyle = TODAY_BORDER;
        ctx.lineWidth   = 2;
        ctx.beginPath();
        ctx.roundRect(x + 1, cellY + 1, CELL - 2, CELL - 2, 3);
        ctx.stroke();
      }

      if (active) {
        ctx.fillStyle    = color.fg;
        ctx.font         = '500 11px system-ui,sans-serif';
        ctx.textAlign    = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(d, x + CELL / 2, cellY + CELL / 2);
      }
    }
  }
}

// ── Hit test ─────────────────────────────────────────────────
function hitTest(clientX, clientY) {
  const r   = canvas.getBoundingClientRect();
  const x   = clientX - r.left;
  const y   = clientY - r.top;
  const m   = Math.floor((y - PAD) / ROW_H);
  if (m < 0 || m > 11) return null;
  const col = Math.floor((x - PAD - LBL_W) / (CELL + GAP));
  if (col < 0 || col > 30) return null;
  const d = col + 1;
  return d <= daysIn(year, m) ? { m, d } : null;
}

// ── Modal ─────────────────────────────────────────────────────
const modal      = document.getElementById('modal');
const modalDate  = document.getElementById('modal-date');
const viewEntry  = document.getElementById('view-entry');
const viewConfirm = document.getElementById('view-confirm');
const unitsInput = document.getElementById('units-input');
const btnConfirm = document.getElementById('btn-confirm');
const btnCancel  = document.getElementById('btn-cancel');
const btnDelete  = document.getElementById('btn-delete');
const btnConfirmCancel = document.getElementById('btn-confirm-cancel');
const btnConfirmDelete = document.getElementById('btn-confirm-delete');

let active = null;

function openModal(m, d) {
  active = { m, d };
  const val = getU(year, m, d);

  modalDate.textContent = new Date(year, m, d)
    .toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });

  unitsInput.value      = val !== null ? String(val) : '';
  btnConfirm.disabled   = unitsInput.value === '';
  btnDelete.hidden      = val === null;

  viewEntry.hidden   = false;
  viewConfirm.hidden = true;
  modal.showModal();
  unitsInput.focus();
  unitsInput.select();
}

function closeModal() {
  modal.close();
  active = null;
}

unitsInput.addEventListener('input', () => {
  btnConfirm.disabled = unitsInput.value === '';
});

btnConfirm.addEventListener('click', () => {
  const v = parseInt(unitsInput.value, 10);
  if (!isNaN(v) && v >= 0 && v <= 99) {
    setU(year, active.m, active.d, v);
    draw();
    closeModal();
  }
});

btnCancel.addEventListener('click', closeModal);

btnDelete.addEventListener('click', () => {
  viewEntry.hidden   = true;
  viewConfirm.hidden = false;
});

btnConfirmCancel.addEventListener('click', () => {
  viewEntry.hidden   = false;
  viewConfirm.hidden = true;
});

btnConfirmDelete.addEventListener('click', () => {
  clearU(year, active.m, active.d);
  draw();
  closeModal();
});

unitsInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !btnConfirm.disabled) btnConfirm.click();
  if (e.key === 'Escape') closeModal();
});

canvas.addEventListener('click', e => {
  const cell = hitTest(e.clientX, e.clientY);
  if (cell) openModal(cell.m, cell.d);
});

// ── Go ────────────────────────────────────────────────────────
draw();
