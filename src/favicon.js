'use strict';

// Favicon: "circuit-board" icon from Lucide (https://lucide.dev), ISC License,
// Copyright (c) Lucide Contributors. Coloured in the app's blue (#1565C0).
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" ' +
  'stroke="#1565C0" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' +
  '<rect width="18" height="18" x="3" y="3" rx="2"/>' +
  '<path d="M11 9h4a2 2 0 0 0 2-2V3"/>' +
  '<circle cx="9" cy="9" r="2"/>' +
  '<path d="M7 21v-4a2 2 0 0 1 2-2h4"/>' +
  '<circle cx="15" cy="15" r="2"/>' +
  '</svg>';

const FAVICON_LINK =
  `<link rel="icon" type="image/svg+xml" href="data:image/svg+xml,${encodeURIComponent(SVG)}">`;

module.exports = { FAVICON_LINK };
