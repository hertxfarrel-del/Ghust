// Iconos SVG propios, trazo fino y consistente. Sin dependencias externas.
const P = {
  essence: '<path d="M12 2.5c2.6 2.6 5 5.8 5 9.2A5 5 0 0 1 12 17a5 5 0 0 1-5-5.3c0-3.4 2.4-6.6 5-9.2Z"/><path d="M12 7v13M8.5 20.5h7"/><path d="M9.5 11.5c.3 1.5 1.2 2.4 2.5 2.6"/>',
  gem: '<path d="M6 3.5h12l3 6-9 11.5L3 9.5l3-6Z"/><path d="M3 9.5h18M9 3.5l-2 6 5 11.5 5-11.5-2-6M9.5 9.5 12 21M14.5 9.5 12 21"/>',
  level: '<path d="M12 2.8 14.9 9l6.6.7-5 4.5 1.5 6.5L12 17.4l-6 3.3 1.5-6.5-5-4.5L9.1 9 12 2.8Z"/>',
  map: '<path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20V6.5Z"/><path d="M9 4v13.5M15 6.5V20"/><circle cx="15.5" cy="11" r="1.4"/>',
  codex: '<path d="M4 5.5c2.8-1 5.5-.7 8 1 2.5-1.7 5.2-2 8-1v13c-2.8-1-5.5-.7-8 1-2.5-1.7-5.2-2-8-1v-13Z"/><path d="M12 6.5v13M7 9.2c1.2-.2 2.3 0 3.3.5M7 12.3c1.2-.2 2.3 0 3.3.5M13.7 9.7c1-.5 2.1-.7 3.3-.5M13.7 12.8c1-.5 2.1-.7 3.3-.5"/>',
  shop: '<path d="M4.5 8.5h15l-1.2 11.2H5.7L4.5 8.5Z"/><path d="M8.5 9V7a3.5 3.5 0 0 1 7 0v2"/><path d="M9 13h6M12 10.5V16"/>',
  fusion: '<path d="M9 3h6M10 3v5.2L5.3 17a3 3 0 0 0 2.6 4.2h8.2a3 3 0 0 0 2.6-4.2L14 8.2V3"/><path d="M7.6 15.3h8.8"/><circle cx="10.5" cy="18" r=".8" fill="currentColor" stroke="none"/><circle cx="13.5" cy="17.2" r=".55" fill="currentColor" stroke="none"/>',
  training: '<path d="M6.5 8v8M17.5 8v8M3.5 10v4M20.5 10v4M6.5 12h11"/><path d="M4.5 7.2 6.5 6l2 1.2M19.5 7.2 17.5 6l-2 1.2M4.5 16.8 6.5 18l2-1.2M19.5 16.8 17.5 18l-2-1.2"/>',
  battlegrounds: '<path d="M12 2.5 21 7v5c0 5.3-3.7 8.4-9 9.8C6.7 20.4 3 17.3 3 12V7l9-4.5Z"/><path d="M12 7.5 13.6 11l3.9.4-2.9 2.6.8 3.8L12 15.9 8.6 17.8l.8-3.8-2.9-2.6 3.9-.4L12 7.5Z"/>',
  sword: '<path d="M14.5 3.5 20.5 3l-.5 6-9.2 9.2-2.6-2.6L14.5 3.5Z"/><path d="m6.5 13.5 4 4M4.5 15.5l4 4M3.5 20.5l3-3"/>',
  shield: '<path d="M12 2.8 20 6v5.3c0 4.8-3.2 7.8-8 9.9-4.8-2.1-8-5.1-8-9.9V6l8-3.2Z"/><path d="M12 7v9M8.5 10.5h7"/>',
  heart: '<path d="M12 20.5S3.5 15.4 3.5 9.3A4.8 4.8 0 0 1 12 6.4a4.8 4.8 0 0 1 8.5 2.9c0 6.1-8.5 11.2-8.5 11.2Z"/>',
  power: '<path d="M13.5 2.5 5 13.2h6l-1.2 8.3L19 10.6h-6.1l.6-8.1Z"/>',
  heal: '<path d="M12 21s-7.8-4.6-7.8-10.2A4.4 4.4 0 0 1 12 7.9a4.4 4.4 0 0 1 7.8 2.9C19.8 16.4 12 21 12 21Z"/><path d="M12 10.5v5M9.5 13h5"/>',
  dash: '<path d="M3 8h9M3 12h6M3 16h9"/><path d="m13.5 7 5 5-5 5M18 12H9"/>',
  lock: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8.2 10.5V8a3.8 3.8 0 0 1 7.6 0v2.5"/><circle cx="12" cy="15.5" r="1.2" fill="currentColor" stroke="none"/>',
  check: '<path d="m4.5 12.5 5 5 10-11"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  back: '<path d="M14.5 5 7.5 12l7 7"/><path d="M8 12h12"/>',
  home: '<path d="m3.5 11 8.5-8 8.5 8"/><path d="M5.5 9.5v10h13v-10M9.5 19.5v-6h5v6"/>',
  search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/>',
  spark: '<path d="M12 2.5c.7 4.8 2.2 6.3 7 7-4.8.7-6.3 2.2-7 7-.7-4.8-2.2-6.3-7-7 4.8-.7 6.3-2.2 7-7Z"/><path d="M19 15.5c.3 2 .9 2.6 2.9 2.9-2 .3-2.6.9-2.9 2.9-.3-2-.9-2.6-2.9-2.9 2-.3 2.6-.9 2.9-2.9ZM5 15c.3 1.7.8 2.2 2.5 2.5C5.8 17.8 5.3 18.3 5 20c-.3-1.7-.8-2.2-2.5-2.5C4.2 17.2 4.7 16.7 5 15Z"/>',
  arrow: '<path d="M4 12h15M13 6l6 6-6 6"/>',
  sound: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4v-5Z"/><path d="M15.5 9a4.3 4.3 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/>',
  mute: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4v-5Z"/><path d="m16 9.5 5 5M21 9.5l-5 5"/>',
  save: '<path d="M5 3.5h11l3.5 3.5v13.5h-15V3.5Z"/><path d="M8 3.5V9h7V3.5M8 20.5v-6h8v6"/>',
  trash: '<path d="M4.5 6.5h15M9 6.5V4h6v2.5M6.5 6.5l1 14h9l1-14M10 10.5v6M14 10.5v6"/>',
  trophy: '<path d="M7 4h10v5.5a5 5 0 0 1-10 0V4Z"/><path d="M7 6H3.5v1.5A3.5 3.5 0 0 0 7 11M17 6h3.5v1.5A3.5 3.5 0 0 1 17 11M12 14.5V19M8 20.5h8"/>',
  dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><circle cx="8.5" cy="8.5" r="1" fill="currentColor" stroke="none"/><circle cx="15.5" cy="15.5" r="1" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/><circle cx="15.5" cy="8.5" r="1" fill="currentColor" stroke="none"/><circle cx="8.5" cy="15.5" r="1" fill="currentColor" stroke="none"/>',
  portal: '<ellipse cx="12" cy="12" rx="6.5" ry="9.2"/><ellipse cx="12" cy="12" rx="3" ry="6.5"/><path d="M3 8.5c1.8-1 3.6-.8 5 .4M21 15.5c-1.8 1-3.6.8-5-.4M18 4.5l1.2 1.2M4.5 19l1.3-1.3"/>',
  target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none"/>',
  flame: '<path d="M12 2.5c1 3.2 5.7 5.3 5.7 10.8A5.7 5.7 0 0 1 12 19c-3.3 0-5.7-2.5-5.7-5.7 0-2.2 1.2-3.6 2.2-4.7.4 1.6 1 2.4 1.8 2.9C10 8.8 10.5 5.5 12 2.5Z"/><path d="M12 21.5c-2.2 0-3.5-1.6-3.5-3.3 0-1.8 1.7-2.7 2.2-4.4.8.8 1.2 1.7 1.5 2.6.4-.7.8-1.4 1-2.3 1.3 1.1 2.3 2.4 2.3 4.1 0 1.7-1.4 3.3-3.5 3.3Z"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z"/>',
  bolt: '<path d="M13.5 2.5 5 13.2h6l-1.2 8.3L19 10.6h-6.1l.6-8.1Z"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.2v.6"/>',
  chevron: '<path d="m9 5.5 6.5 6.5L9 18.5"/>',
  joystick: '<circle cx="12" cy="7" r="4"/><path d="M12 11v9M7.5 20h9"/>',
  crown: '<path d="m3.5 7.5 4.4 3.6L12 4l4.1 7.1 4.4-3.6-1.6 11H5.1l-1.6-11Z"/><path d="M6 15.5h12"/>',
  lockOpen: '<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8.2 10.5V8a3.8 3.8 0 0 1 7.2-1.5"/>',
  fusionStar: '<path d="m12 2.5 2.4 6.2 6.6.4-5.1 4.2 1.7 6.4L12 16.1l-5.6 3.6 1.7-6.4L3 9.1l6.6-.4L12 2.5Z"/>',
};

export function icon(name, size = 22, cls = '') {
  const body = P[name] || P.spark;
  return `<svg class="ico ${cls}" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;
}

export function sigilElement(el, size = 48, extraClass = '') {
  // Orbe con el color del elemento y su inicial. CSS se encarga del brillo.
  const letter = (el?.name || '?').trim().charAt(0).toUpperCase();
  return `<span class="sigil ${extraClass}" style="--c1:${el?.c1 || '#888'};--c2:${el?.c2 || '#ccc'};--sz:${size}px" aria-hidden="true"><i class="sigil-core"></i><i class="sigil-ring"></i><b>${letter}</b></span>`;
}

export function essenceIcon(size = 18) {
  return `<span class="cur cur-essence">${icon('essence', size)}</span>`;
}
export function gemIcon(size = 18) {
  return `<span class="cur cur-gem">${icon('gem', size)}</span>`;
}
