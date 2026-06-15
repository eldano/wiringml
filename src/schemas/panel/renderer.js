'use strict';

const SCALE       = 2.5;        // px per mm
const COMP_W      = 36 * SCALE; // 90px
const COMP_H      = 77 * SCALE; // 192.5px
const COMP_SEP    = 2  * SCALE; // 5px  — horizontal gap between components
const DIN_H       = 30 * SCALE; // 75px
const RAIL_GAP    = 25 * SCALE; // 62.5px — vertical gap between rail rows
const RAIL_OFFSET = 10 * SCALE; // 25px  — left/right inset before first component
const MARGIN      = 40;
const INNER_PAD   = 40;         // vertical padding between enclosing rect and rails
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

function renderDiferencial(x, y, comp) {
  const w = COMP_W, h = COMP_H;

  // Screw margin — vertical distance drives both axes
  const screwMargin = h * 0.08;
  const lx    = x + screwMargin;
  const rx    = x + w - screwMargin;
  const topSY = y + screwMargin;
  const botSY = y + h - screwMargin;
  const sR    = 8; // screw circle radius px

  const lines = [];

  // Body
  lines.push(`<rect x="${r(x)}" y="${r(y)}" width="${r(w)}" height="${r(h)}" fill="#F8F8F8" stroke="#333" stroke-width="1.5" rx="4"/>`);

  // 4 screw terminals
  for (const [sx, sy] of [[lx, topSY], [rx, topSY], [lx, botSY], [rx, botSY]]) {
    lines.push(`<circle cx="${r(sx)}" cy="${r(sy)}" r="${sR}" fill="#D0D0D0" stroke="#555" stroke-width="1"/>`);
    const d = sR * 0.65;
    lines.push(`<line x1="${r(sx - d)}" y1="${r(sy - d)}" x2="${r(sx + d)}" y2="${r(sy + d)}" stroke="#555" stroke-width="1.5"/>`);
  }

  // Yellow test button (left-center)
  // Inset container (holds test button + switch)
  const ctH = h * 0.60;
  const ctX = x,        ctY = y + (h - ctH) / 2;
  const ctW = w;
  lines.push(`<rect x="${r(ctX)}" y="${r(ctY)}" width="${r(ctW)}" height="${r(ctH)}" fill="#F8F8F8" stroke="#333" stroke-width="1"/>`);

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

  return lines.map(l => `  ${l}`).join('\n');
}

function renderGeneric(x, y) {
  return `  <rect x="${r(x)}" y="${r(y)}" width="${r(COMP_W)}" height="${r(COMP_H)}" fill="#DCDCDC" stroke="#333" stroke-width="1.5" rx="2"/>`;
}

function renderComponent(comp, x, y) {
  if (comp.type === 'diferencial') return renderDiferencial(x, y, comp);
  return renderGeneric(x, y);
}

// ── Main render ──────────────────────────────────────────────────────────────

function render({ title, din_rails, din_slots, components, layout, notes }, _layoutResult) {
  const railCount = din_rails || 1;
  const slotCount = din_slots || 8;

  const dinW = RAIL_OFFSET + slotCount * COMP_W + (slotCount - 1) * COMP_SEP + RAIL_OFFSET;

  const titleH    = INNER_PAD;
  const railsH    = railCount * COMP_H + Math.max(0, railCount - 1) * RAIL_GAP;
  const noteLines = notes
    ? notes.split('\n').filter((l, i, a) => i < a.length - 1 || l.trim() !== '')
    : [];
  const notesH = noteLines.length > 0 ? LINE_H + noteLines.length * LINE_H : 0;

  const totalW   = r(dinW + MARGIN * 2);
  const rectBottom = (MARGIN - 4) + r(railsH + INNER_PAD * 2 + 8);
  const totalH   = r(rectBottom + notesH + MARGIN);

  const parts = [];

  parts.push(`  <rect width="${totalW}" height="${totalH}" fill="#F5F5F5"/>`);

  if (title) {
    parts.push(`  <text x="${totalW - MARGIN}" y="${MARGIN - 10}" font-family="sans-serif" font-size="12" fill="#888" text-anchor="end">${escapeXml(title)}</text>`);
  }

  // Enclosing rectangle around the rails area
  parts.push(`  <rect x="6" y="${MARGIN - 4}" width="${totalW - 12}" height="${r(railsH + INNER_PAD * 2 + 8)}" fill="none" stroke="#333" stroke-width="1.5"/>`);

  for (let i = 1; i <= railCount; i++) {
    const railId      = `din_${i}`;
    const railComps   = layout[railId] || [];
    const railCenterY = titleH + MARGIN + (i - 1) * (COMP_H + RAIL_GAP) + COMP_H / 2;

    // DIN rail (dashed rectangle)
    parts.push(
      `  <rect x="${MARGIN}" y="${r(railCenterY - DIN_H / 2)}" width="${r(dinW)}" height="${r(DIN_H)}" fill="none" stroke="#666" stroke-width="1.5" stroke-dasharray="6,3"/>`
    );

    railComps.forEach((compId, j) => {
      const comp = components[compId];
      if (!comp) return;
      const cx = r(MARGIN + RAIL_OFFSET + j * (COMP_W + COMP_SEP));
      const cy = r(railCenterY - COMP_H / 2);
      parts.push(renderComponent(comp, cx, cy));
    });
  }

  if (noteLines.length > 0) {
    const notesY = rectBottom + LINE_H;
    noteLines.forEach((line, i) => {
      parts.push(`  <text x="${MARGIN}" y="${r(notesY + i * LINE_H)}" font-family="sans-serif" font-size="14" fill="#444">${escapeXml(line)}</text>`);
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
