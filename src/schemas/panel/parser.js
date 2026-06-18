'use strict';

const yaml = require('js-yaml');

function parse(source) {
  const doc = yaml.load(source);
  const components = {};
  for (const [id, c] of Object.entries(doc.components || {})) {
    components[id] = { ...c };
  }

  const conduits = {};
  for (const [id, c] of Object.entries(doc.conduits || {})) {
    conduits[id] = { ...c };
  }

  const layout = {};
  for (const [rail, items] of Object.entries(doc.layout || {})) {
    layout[rail] = Array.isArray(items) ? items : [];
  }

  return {
    title:      doc.title     || '',
    din_rails:  doc.din_rails ?? null,
    din_slots:  doc.din_slots ?? null,
    components,
    conduits,
    layout,
    notes:      doc.notes     || '',
  };
}

module.exports = { parse };
