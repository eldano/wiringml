'use strict';

const SCALE    = 2.5;        // px per mm
const COMP_W   = 36 * SCALE; // 90px
const COMP_H   = 77 * SCALE; // 192.5px
const COMP_SEP = 2  * SCALE; // 5px  — horizontal gap between components
const DIN_H    = 30 * SCALE; // 75px
const RAIL_GAP    = 25 * SCALE; // 62.5px — vertical gap between rail rows
const RAIL_OFFSET = 10 * SCALE; // 25px  — left inset before first component
const MARGIN   = 40;
const TITLE_H  = 50;
const LINE_H   = 22;

function escapeXml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function render({ title, din_rails, din_slots, components, layout, notes }, _layoutResult) {
  const railCount = din_rails || 1;
  const slotCount = din_slots || 8;

  const dinW = RAIL_OFFSET + slotCount * COMP_W + (slotCount - 1) * COMP_SEP + RAIL_OFFSET;

  const titleH  = title ? TITLE_H : 0;
  const railsH  = railCount * COMP_H + Math.max(0, railCount - 1) * RAIL_GAP;
  const noteLines = notes
    ? notes.split('\n').filter((l, i, a) => i < a.length - 1 || l.trim() !== '')
    : [];
  const notesH  = noteLines.length > 0 ? LINE_H + noteLines.length * LINE_H : 0;

  const totalW = Math.round(dinW + MARGIN * 2);
  const totalH = Math.round(titleH + railsH + notesH + MARGIN * 2);

  const parts = [];

  parts.push(`  <rect width="${totalW}" height="${totalH}" fill="#F5F5F5"/>`);

  if (title) {
    parts.push(`  <text x="${MARGIN}" y="${MARGIN + 28}" font-family="sans-serif" font-size="20" font-weight="600" fill="#111">${escapeXml(title)}</text>`);
  }

  for (let r = 1; r <= railCount; r++) {
    const railId      = `din_${r}`;
    const railComps   = layout[railId] || [];
    const railCenterY = titleH + MARGIN + (r - 1) * (COMP_H + RAIL_GAP) + COMP_H / 2;

    const dinX = MARGIN;
    const dinY = Math.round(railCenterY - DIN_H / 2);
    parts.push(
      `  <rect x="${dinX}" y="${dinY}" width="${Math.round(dinW)}" height="${Math.round(DIN_H)}" fill="none" stroke="#666" stroke-width="1.5" stroke-dasharray="6,3"/>`
    );

    railComps.forEach((compId, i) => {
      if (!components[compId]) return;
      const cx = Math.round(MARGIN + RAIL_OFFSET + i * (COMP_W + COMP_SEP));
      const cy = Math.round(railCenterY - COMP_H / 2);
      parts.push(
        `  <rect x="${cx}" y="${cy}" width="${Math.round(COMP_W)}" height="${Math.round(COMP_H)}" fill="#DCDCDC" stroke="#333" stroke-width="1.5" rx="2"/>`
      );
    });
  }

  if (noteLines.length > 0) {
    const notesY = titleH + MARGIN + railsH + LINE_H;
    noteLines.forEach((line, i) => {
      parts.push(`  <text x="${MARGIN}" y="${notesY + i * LINE_H}" font-family="sans-serif" font-size="14" fill="#444">${escapeXml(line)}</text>`);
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
