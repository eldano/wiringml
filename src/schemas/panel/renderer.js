'use strict';

const SCALE       = 2.5;        // px per mm
const COMP_W      = 36 * SCALE; // 90px
const COMP_H      = 77 * SCALE; // 192.5px
const COMP_SEP    = 2  * SCALE; // 5px  — horizontal gap between components
const DIN_H       = 30 * SCALE; // 75px
const RAIL_GAP    = 25 * SCALE; // 62.5px — vertical gap between rail rows
const RAIL_OFFSET = 10 * SCALE; // 25px  — left/right inset before first component
const MARGIN         = 40;   // vertical margin
const H_MARGIN       = 74;   // horizontal margin — 68px gap to enclosing rect (doubled from 34px)
const INNER_PAD      = 80;
const CONDUIT_LONG   = 20 * SCALE; // 2cm
const CONDUIT_SHORT  = 10 * SCALE; // 1cm         // vertical padding between enclosing rect and rails
const TITLE_H     = 50;
const LINE_H      = 22;

function r(v) { return Math.round(v); }

function escapeXml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// ── Component renderers ──────────────────────────────────────────────────────

function pushNumber(lines, comp, ctX, ctY, ctW) {
  if (comp.number == null) return;
  lines.push(`<text x="${r(ctX + ctW - 3)}" y="${r(ctY + 10)}" font-family="sans-serif" font-size="9" fill="#555" text-anchor="end">${escapeXml(String(comp.number))}</text>`);
}

// Returns { lines, lx, rx, topSY, botSY, ctX, ctY, ctW, ctH } — shared base for all types
function renderBase(x, y) {
  const w = COMP_W, h = COMP_H;

  const screwMargin = h * 0.08;
  const lx    = x + screwMargin;
  const rx    = x + w - screwMargin;
  const topSY = y + screwMargin;
  const botSY = y + h - screwMargin;
  const sR    = 8;

  const lines = [];

  // Body
  lines.push(`<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" fill="#F8F8F8" stroke="#333" stroke-width="1.5" rx="4"/>`);

  // 4 screw terminals
  for (const [sx, sy] of [[lx, topSY], [rx, topSY], [lx, botSY], [rx, botSY]]) {
    lines.push(`<circle cx="${r(sx)}" cy="${r(sy)}" r="${sR}" fill="#D0D0D0" stroke="#555" stroke-width="1"/>`);
    const d = sR * 0.65;
    lines.push(`<line x1="${r(sx - d)}" y1="${r(sy - d)}" x2="${r(sx + d)}" y2="${r(sy + d)}" stroke="#555" stroke-width="1.5"/>`);
  }

  // Inner rect
  const ctH = h * 0.60;
  const ctX = x, ctY = y + (h - ctH) / 2, ctW = w;
  lines.push(`<rect x="${r(ctX)}" y="${r(ctY)}" width="${r(ctW)}" height="${r(ctH)}" fill="#F8F8F8" stroke="#333" stroke-width="1"/>`);

  return { lines, lx, rx, topSY, botSY, ctX, ctY, ctW, ctH };
}

function renderDiferencial(x, y, comp) {
  const { lines, ctX, ctY, ctW, ctH } = renderBase(x, y);

  // Test button (small, blue, near top-left of container)
  const btnX = ctX + 5, btnY = ctY + 5;
  const btnS = ctW * 0.28; // square side
  lines.push(`<rect x="${r(btnX)}" y="${r(btnY)}" width="${r(btnS)}" height="${r(btnS)}" fill="#1565C0" stroke="#0D47A1" stroke-width="1" rx="2"/>`);

  // Main switch (blue paddle, taller, right side of container)
  const swW = ctW * 0.30,           swH = ctH * 0.38;
  const swX = ctX + ctW - swW - 8,  swY = ctY + (ctH - swH) / 2;
  lines.push(`<rect x="${r(swX)}" y="${r(swY)}" width="${r(swW)}" height="${r(swH)}" fill="#1565C0" stroke="#0D47A1" stroke-width="1" rx="3"/>`);
  // Lighter paddle face on upper half
  lines.push(`<rect x="${r(swX + 3)}" y="${r(swY + 3)}" width="${r(swW - 6)}" height="${r(swH * 0.5)}" fill="#42A5F5" stroke="none" rx="2"/>`);

  // Specs below the test button
  const specX    = btnX;
  const specFs   = 9;
  const specLineH = specFs + 2;
  const specY0   = ctY + (ctH - specLineH * 2) / 2 + specFs;
  if (comp.capacity)    lines.push(`<text x="${r(specX)}" y="${r(specY0)}"           font-family="sans-serif" font-size="${specFs}" fill="#333">${escapeXml(String(comp.capacity))}</text>`);
  if (comp.sensitivity) lines.push(`<text x="${r(specX)}" y="${r(specY0 + specLineH)}" font-family="sans-serif" font-size="${specFs}" fill="#333">${escapeXml(String(comp.sensitivity))}</text>`);

  pushNumber(lines, comp, ctX, ctY, ctW);

  return lines.map(l => `  ${l}`).join('\n');
}

function renderTermica(x, y, comp) {
  const { lines, ctX, ctY, ctW, ctH } = renderBase(x, y);

  const swH     = ctH * 0.38;
  const swW     = ctW * 0.30;
  const swGap   = 12;
  const totalSW = swW * 2 + swGap;
  const swX1    = ctX + (ctW - totalSW) / 2;
  const swX2    = swX1 + swW + swGap;
  const swY     = ctY + ctH * 0.62 - swH / 2;

  // Left slit
  lines.push(`<rect x="${r(swX1)}" y="${r(swY)}" width="${r(swW)}" height="${r(swH)}" fill="#1565C0" stroke="#0D47A1" stroke-width="1" rx="3"/>`);
  // Right slit
  lines.push(`<rect x="${r(swX2)}" y="${r(swY)}" width="${r(swW)}" height="${r(swH)}" fill="#1565C0" stroke="#0D47A1" stroke-width="1" rx="3"/>`);
  // Joined handle — slightly wider than combined slits, overhanging each side
  lines.push(`<rect x="${r(swX1 - 4)}" y="${r(swY + 3)}" width="${r(totalSW + 8)}" height="${r(swH * 0.5)}" fill="#42A5F5" stroke="#0D47A1" stroke-width="1" rx="2"/>`);

  // Kind label — top of inner rect, left-aligned with left slit
  if (comp.kind) {
    lines.push(`<text x="${r(swX1)}" y="${r((ctY + swY) / 2 + 4)}" font-family="sans-serif" font-size="9" fill="#333">${escapeXml(String(comp.kind))}</text>`);
  }

  pushNumber(lines, comp, ctX, ctY, ctW);

  return lines.map(l => `  ${l}`).join('\n');
}

function renderComponent(comp, x, y) {
  if (comp.type === 'diferencial') return renderDiferencial(x, y, comp);
  if (comp.type === 'termica')     return renderTermica(x, y, comp);
  return `  <rect x="${r(x)}" y="${r(y)}" width="${r(COMP_W)}" height="${r(COMP_H)}" fill="#DCDCDC" stroke="#333" stroke-width="1.5" rx="2"/>`;
}

// ── Main render ──────────────────────────────────────────────────────────────

function render({ title, din_rails, din_slots, components, conduits, layout, notes }, _layoutResult) {
  const railCount = din_rails || 1;
  const slotCount = din_slots || 8;

  const dinW = RAIL_OFFSET + slotCount * COMP_W + (slotCount - 1) * COMP_SEP + RAIL_OFFSET;

  const titleH    = INNER_PAD;
  const railsH    = railCount * COMP_H + Math.max(0, railCount - 1) * RAIL_GAP;
  const noteLines = notes
    ? notes.split('\n').filter((l, i, a) => i < a.length - 1 || l.trim() !== '')
    : [];
  const totalW     = r(dinW + H_MARGIN * 2);
  const rectBottom = (MARGIN - 4) + r(railsH + INNER_PAD * 2 + 8);
  const totalH     = r(rectBottom + (noteLines.length > 0 ? noteLines.length * LINE_H + 10 : 15));

  const parts = [];

  parts.push(`  <rect width="${totalW}" height="${totalH}" fill="#F5F5F5"/>`);

  if (title) {
    parts.push(`  <text x="${totalW - H_MARGIN}" y="${MARGIN - 10}" font-family="sans-serif" font-size="12" fill="#888" text-anchor="end">${escapeXml(title)}</text>`);
  }

  // Enclosing rectangle around the rails area
  const encX = 6, encY = MARGIN - 4;
  const encW = totalW - 12, encH = r(railsH + INNER_PAD * 2 + 8);
  parts.push(`  <rect x="${encX}" y="${encY}" width="${encW}" height="${encH}" fill="none" stroke="#333" stroke-width="1.5"/>`);

  // Conduits — orange boxes aligned with the enclosing rect edges
  for (const c of Object.values(conduits || {})) {
    const [wall, pctStr] = c.location.split('-');
    const pct = Number(pctStr) / 100;
    let cx, cy, cw, ch;
    if (wall === 'T') {
      cw = CONDUIT_LONG;  ch = CONDUIT_SHORT;
      cx = encX + encW * pct - cw / 2;  cy = encY;
    } else if (wall === 'B') {
      cw = CONDUIT_LONG;  ch = CONDUIT_SHORT;
      cx = encX + encW * pct - cw / 2;  cy = encY + encH - ch;
    } else if (wall === 'L') {
      cw = CONDUIT_SHORT; ch = CONDUIT_LONG;
      cx = encX;  cy = encY + encH * pct - ch / 2;
    } else if (wall === 'R') {
      cw = CONDUIT_SHORT; ch = CONDUIT_LONG;
      cx = encX + encW - cw;  cy = encY + encH * pct - ch / 2;
    }
    parts.push(`  <rect x="${r(cx)}" y="${r(cy)}" width="${r(cw)}" height="${r(ch)}" fill="#FF8C00" stroke="#333" stroke-width="1"/>`);
  }

  for (let i = 1; i <= railCount; i++) {
    const railId      = `din_${i}`;
    const railComps   = layout[railId] || [];
    const railCenterY = titleH + MARGIN + (i - 1) * (COMP_H + RAIL_GAP) + COMP_H / 2;

    // DIN rail (dashed rectangle)
    parts.push(
      `  <rect x="${H_MARGIN}" y="${r(railCenterY - DIN_H / 2)}" width="${r(dinW)}" height="${r(DIN_H)}" fill="none" stroke="#666" stroke-width="1.5" stroke-dasharray="6,3"/>`
    );

    railComps.forEach((compId, j) => {
      const comp = components[compId];
      if (!comp) return;
      const cx = r(H_MARGIN + RAIL_OFFSET + j * (COMP_W + COMP_SEP));
      const cy = r(railCenterY - COMP_H / 2);
      parts.push(renderComponent(comp, cx, cy));
    });
  }

  if (noteLines.length > 0) {
    const notesY = totalH - 5 - (noteLines.length - 1) * LINE_H;
    noteLines.forEach((line, i) => {
      parts.push(`  <text x="5" y="${r(notesY + i * LINE_H)}" font-family="sans-serif" font-size="14" fill="#444">${escapeXml(line)}</text>`);
    });
  }

  return [
    `<?xml version="1.0" encoding="UTF-8"?>`,
    `<svg xmlns="http://www.w3.org/2000/svg" width="100%" height="100%" viewBox="0 0 ${totalW} ${totalH}">`,
    ...parts,
    `</svg>`,
  ].join('\n');
}

module.exports = { render };
