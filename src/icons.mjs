// Набір іконок (24×24, лінійні 1.7px — єдиний стиль). Підключаються як SVG-спрайт.
export const ICONS = {
  ruler: '<path d="M3 15.5 15.5 3 21 8.5 8.5 21z"/><path d="M7 11.5l2 2M10 8.5l2 2M13 5.5l2 2M5.5 14l1.5 1.5"/>',
  photo: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="9" cy="10" r="1.8"/><path d="m21 15-5-5-8 9"/>',
  factory: '<path d="M3 21V10l5 3V10l5 3V6l8 4v11z"/><path d="M7 17h2M12 17h2M17 17h1"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.4-4 4.4-6 8-6s6.6 2 8 6"/>',
  shield: '<path d="M12 3 4.5 6v6c0 4.4 3.2 7.8 7.5 9 4.3-1.2 7.5-4.6 7.5-9V6z"/><path d="m8.8 12 2.2 2.2 4.4-4.4"/>',
  arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  arrowUR: '<path d="M7 17 17 7M8 7h9v9"/>',
  chev: '<path d="m6 9 6 6 6-6"/>',
  chevl: '<path d="m15 6-6 6 6 6"/>',
  chevr: '<path d="m9 6 6 6-6 6"/>',
  close: '<path d="M6 6l12 12M18 6 6 18"/>',
  phone: '<path d="M5 4h3.5l1.8 4.5-2.3 1.4a11 11 0 0 0 6.1 6.1l1.4-2.3L20 15.5V19a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z"/>',
  telegram: '<path d="M21 4 3 11l6.5 2.2M21 4l-3 16-8.5-6.8M21 4 9.5 13.2m0 0V19l3.2-3.4"/>',
  mail: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6 8.5 7 8.5-7"/>',
  pin: '<path d="M12 21s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="9" r="2.5"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  route: '<circle cx="6" cy="18" r="2.5"/><circle cx="18" cy="6" r="2.5"/><path d="M8.5 18H15a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h6.5"/>',
  check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
  zoom: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2M11 8.5v5M8.5 11h5"/>',
  pen: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/>',
  calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8.5 11h.01M12 11h.01M15.5 11h.01M8.5 14.5h.01M12 14.5h.01M15.5 14.5v3M8.5 18h.01M12 18h.01"/>',
  kitchen: '<rect x="3" y="11" width="18" height="10" rx="1"/><path d="M3 15h18M9 11v10M5 3h14v5H5zM12 18h0M7.5 13h0"/>',
  wardrobe: '<rect x="4" y="3" width="16" height="18" rx="1"/><path d="M12 3v18M10 11v2M14 11v2M6 21v1M18 21v1"/>',
  dressing: '<path d="M3 4h18M5 4v17M19 4v17M5 9h14M9 9v3.5M9 12.5l-2 3h4z"/><path d="M14 9v6h3V9"/>',
  kids: '<rect x="3" y="12" width="18" height="6" rx="1"/><path d="M3 18v2M21 18v2M3 12V7a2 2 0 0 1 2-2h2v7M15 5h4a2 2 0 0 1 2 2v5"/>',
  other: '<path d="M4 10h16v8H4zM6 18v2M18 18v2M7 10V6h10v4"/><path d="M12 13v2"/>',
  play: '<path d="M8 5.5v13l11-6.5z"/>',
  instagram: '<path d="M12 7.3A4.7 4.7 0 1 0 12 16.7 4.7 4.7 0 0 0 12 7.3zm0 7.7a3 3 0 1 1 0-6 3 3 0 0 1 0 6zm6-7.9a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM21 8c-.1-1.5-.4-2.8-1.5-3.9S17 2.7 15.5 2.6C14 2.5 10 2.5 8.5 2.6 7 2.7 5.6 3 4.5 4.1S3 6.5 2.9 8C2.8 9.5 2.8 14.5 2.9 16c.1 1.5.4 2.8 1.6 3.9 1.1 1.1 2.4 1.4 3.9 1.5 1.5.1 5.5.1 7 0 1.5-.1 2.9-.4 4-1.5s1.4-2.4 1.5-3.9c.1-1.5.1-6.5 0-8zm-2 9.9a3 3 0 0 1-1.7 1.7c-1.2.5-4 .4-5.3.4s-4.1.1-5.3-.4A3 3 0 0 1 5 17.9c-.5-1.2-.4-4-.4-5.3s-.1-4.1.4-5.3A3 3 0 0 1 6.7 5.6c1.2-.5 4-.4 5.3-.4s4.1-.1 5.3.4A3 3 0 0 1 19 7.3c.5 1.2.4 4 .4 5.3s.1 4.1-.4 5.3z"/>',
  facebook: '<path d="M14 8.5V6.6c0-.9.6-1.1 1-1.1h2.6V2.1L14 2c-4 0-4.9 3-4.9 4.9v1.6H6.8V12h2.3v10H14V12h3.3l.4-3.5z"/>',
  tiktok: '<path d="M16.6 2h-3.4v13.2a2.9 2.9 0 1 1-2-2.8V8.9a6.4 6.4 0 1 0 5.4 6.3V8.4a8.2 8.2 0 0 0 4.8 1.6V6.6a4.8 4.8 0 0 1-4.8-4.6z"/>',
  youtube: '<path d="M22 8.2a3 3 0 0 0-2.1-2.1C18 5.6 12 5.6 12 5.6s-6 0-7.9.5A3 3 0 0 0 2 8.2 31 31 0 0 0 1.6 12 31 31 0 0 0 2 15.8a3 3 0 0 0 2.1 2.1c1.9.5 7.9.5 7.9.5s6 0 7.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .4-3.8 31 31 0 0 0-.4-3.8zM9.9 15.2V8.8l5.2 3.2z"/>',
};

export const SPRITE = `<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>${Object.entries(ICONS)
  .map(([k, v]) => `<symbol id="i-${k}" viewBox="0 0 24 24">${v}</symbol>`).join('')}</defs></svg>`;

export const icon = (name, cls = 'i') => {
  if (!ICONS[name]) throw new Error('Unknown icon ' + name);
  return `<svg class="${cls}" aria-hidden="true" focusable="false"><use href="#i-${name}"/></svg>`;
};
