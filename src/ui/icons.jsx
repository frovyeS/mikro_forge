import React, { useId } from 'react';

/*
 * Mikro Forge ikon sistemi — 24×24 ızgara, 1.75 çizgi kalınlığı, yuvarlak uçlar.
 * Tüm ikonlar saf SVG'dir; emoji veya Unicode glif kullanılmaz.
 */
const FILLED = new Set(['play', 'stop', 'star-fill', 'dots']);

const ICONS = {
  grid: <><rect x="3.5" y="3.5" width="7" height="7" rx="2" /><rect x="13.5" y="3.5" width="7" height="7" rx="2" /><rect x="3.5" y="13.5" width="7" height="7" rx="2" /><rect x="13.5" y="13.5" width="7" height="7" rx="2" /></>,
  star: <path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z" />,
  'star-fill': <path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.9L12 16.9l-5.2 2.8 1-5.9-4.3-4.1 5.9-.8z" />,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  history: <><path d="M3.5 12a8.5 8.5 0 1 0 2.6-6.1L3.5 8.5" /><path d="M3.5 4v4.5H8" /><path d="M12 8v4.2l2.8 1.6" /></>,
  'arrow-up-right': <path d="M7 17L17 7M8.5 7H17v8.5" />,
  'arrow-right': <path d="M5 12h14M13 6l6 6-6 6" />,
  'arrow-left': <path d="M19 12H5M11 6l-6 6 6 6" />,
  'arrow-up': <path d="M12 19V5M6 11l6-6 6 6" />,
  'arrow-down': <path d="M12 5v14M6 13l6 6 6-6" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  search: <><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4 4" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></>,
  moon: <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />,
  monitor: <><rect x="3" y="4" width="18" height="12" rx="2.5" /><path d="M8 20h8M12 16v4" /></>,
  folder: <path d="M3.5 7.5a2 2 0 0 1 2-2h3.6l2 2.2h7.4a2 2 0 0 1 2 2v7.3a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z" />,
  file: <><path d="M14 3.5H7.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8z" /><path d="M14 3.5V8h4.5" /></>,
  'file-plus': <><path d="M14 3.5H7.5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2V8z" /><path d="M14 3.5V8h4.5M12 11.5v5M9.5 14h5" /></>,
  'chevron-down': <path d="M6 9.5l6 6 6-6" />,
  'chevron-right': <path d="M9.5 6l6 6-6 6" />,
  'chevron-left': <path d="M14.5 6l-6 6 6 6" />,
  play: <path d="M8 5.6v12.8a.8.8 0 0 0 1.2.7l10-6.4a.8.8 0 0 0 0-1.4l-10-6.4A.8.8 0 0 0 8 5.6z" />,
  stop: <rect x="6.5" y="6.5" width="11" height="11" rx="2.5" />,
  refresh: <><path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" /><path d="M21 3v5h-5" /></>,
  download: <path d="M12 4v11M7.5 10.5L12 15l4.5-4.5M5 19.5h14" />,
  upload: <path d="M12 15.5V4.5M7.5 9L12 4.5 16.5 9M5 19.5h14" />,
  shield: <><path d="M12 3.2l7 2.6v5.6c0 4.4-3 7.6-7 9.4-4-1.8-7-5-7-9.4V5.8z" /><path d="M9 12l2.2 2.2L15.3 10" /></>,
  lock: <><rect x="5" y="10.5" width="14" height="10" rx="2.5" /><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" /></>,
  dots: <><circle cx="5.5" cy="12" r="1.5" /><circle cx="12" cy="12" r="1.5" /><circle cx="18.5" cy="12" r="1.5" /></>,
  copy: <><rect x="9" y="9" width="11" height="11" rx="2.5" /><path d="M15 9V6.5a2 2 0 0 0-2-2H6.5a2 2 0 0 0-2 2V13a2 2 0 0 0 2 2H9" /></>,
  trash: <path d="M4.5 7h15M9.5 7V4.8a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V7M6.5 7l.8 12a2 2 0 0 0 2 1.9h5.4a2 2 0 0 0 2-1.9L17.5 7M10 11v5.5M14 11v5.5" />,
  settings: <><path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></>,
  x: <path d="M6.5 6.5l11 11M17.5 6.5l-11 11" />,
  check: <path d="M5.5 12.5l4.2 4.2L18.5 7.5" />,
  'check-circle': <><circle cx="12" cy="12" r="8.5" /><path d="M8.5 12.3l2.5 2.5 4.5-5" /></>,
  alert: <><path d="M12 4l9 15.5H3z" /><path d="M12 10v4M12 17.2v.01" /></>,
  info: <><circle cx="12" cy="12" r="8.5" /><path d="M12 11v5M12 8v.01" /></>,
  terminal: <><rect x="3" y="4.5" width="18" height="15" rx="2.5" /><path d="M7.5 10l3 2.5-3 2.5M13 15h4" /></>,
  code: <path d="M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5M13.5 5l-3 14" />,
  layout: <><rect x="3.5" y="4" width="17" height="16" rx="2.5" /><path d="M3.5 9.5h17M9.5 9.5V20" /></>,
  smartphone: <><rect x="7" y="2.5" width="10" height="19" rx="2.5" /><path d="M11 18.5h2" /></>,
  tablet: <><rect x="5" y="3" width="14" height="18" rx="2.5" /><path d="M11 18h2" /></>,
  eye: <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" /></>,
  heading: <path d="M6 4.5v15M18 4.5v15M6 12h12" />,
  text: <path d="M4.5 6.5h15M4.5 11h15M4.5 15.5h9" />,
  button: <><rect x="3" y="8" width="18" height="8" rx="4" /><path d="M8.5 12h7" /></>,
  card: <><rect x="3.5" y="5" width="17" height="14" rx="3" /><path d="M7.5 10h9M7.5 14h5" /></>,
  command: <path d="M15 6v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 1 0-3-3" />,
  'app-window': <><rect x="3" y="4.5" width="18" height="15" rx="3" /><path d="M3 9.5h18M6.8 7.1h.01M9.4 7.1h.01" /></>,
  braces: <path d="M8.5 4.5C6.5 4.5 6 5.5 6 7v2.5c0 1.2-.8 2.2-2 2.5 1.2.3 2 1.3 2 2.5V17c0 1.5.5 2.5 2.5 2.5M15.5 4.5c2 0 2.5 1 2.5 2.5v2.5c0 1.2.8 2.2 2 2.5-1.2.3-2 1.3-2 2.5V17c0 1.5-.5 2.5-2.5 2.5" />,
  widget: <><rect x="3.5" y="3.5" width="7" height="9" rx="2" /><rect x="13.5" y="3.5" width="7" height="5" rx="2" /><rect x="13.5" y="11.5" width="7" height="9" rx="2" /><rect x="3.5" y="15.5" width="7" height="5" rx="2" /></>,
  pointer: <path d="M5.5 4.5l5.8 14 2.2-5.6 5.6-2.2z" />,
  calculator: <><rect x="5" y="3" width="14" height="18" rx="2.5" /><rect x="8.5" y="6.5" width="7" height="3" rx=".8" /><path d="M9 13.5h.01M12 13.5h.01M15 13.5h.01M9 17h.01M12 17h.01M15 17h.01" /></>,
  timer: <><circle cx="12" cy="13.5" r="7.5" /><path d="M12 13.5V9.5M9.5 3h5M18.5 6l1.3-1.3" /></>,
  notebook: <><path d="M6 3.5h10.5a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H6a1.5 1.5 0 0 1-1.5-1.5v-14A1.5 1.5 0 0 1 6 3.5z" /><path d="M8.5 8.5h7M8.5 12h7M8.5 15.5h4" /></>,
  help: <><circle cx="12" cy="12" r="8.5" /><path d="M9.6 9.5a2.5 2.5 0 1 1 3.6 2.2c-.8.4-1.2 1-1.2 1.8M12 16.8v.01" /></>,
  'sliders-v': <><path d="M6.5 4v6M6.5 14v6M12 4v2M12 10v10M17.5 4v9M17.5 17v3" /><circle cx="6.5" cy="12" r="2" /><circle cx="12" cy="8" r="2" /><circle cx="17.5" cy="15" r="2" /></>,
  'plus-square': <><rect x="4" y="4" width="16" height="16" rx="3.5" /><path d="M12 8.5v7M8.5 12h7" /></>,
  database: <path d="M4.5 6.2c0-1.5 3.4-2.7 7.5-2.7s7.5 1.2 7.5 2.7-3.4 2.7-7.5 2.7S4.5 7.7 4.5 6.2zM4.5 6.2v11.6c0 1.5 3.4 2.7 7.5 2.7s7.5-1.2 7.5-2.7V6.2M4.5 12c0 1.5 3.4 2.7 7.5 2.7s7.5-1.2 7.5-2.7" />,
  globe: <><circle cx="12" cy="12" r="8.5" /><path d="M3.5 12h17M12 3.5c2.4 2.4 3.6 5.2 3.6 8.5s-1.2 6.1-3.6 8.5c-2.4-2.4-3.6-5.2-3.6-8.5S9.6 5.9 12 3.5z" /></>,
  drive: <><path d="M3.5 14.5l2.4-8.2A2 2 0 0 1 7.8 5h8.4a2 2 0 0 1 1.9 1.3l2.4 8.2" /><rect x="3.5" y="14.5" width="17" height="5" rx="2" /><path d="M7.5 17h.01" /></>,
  pencil: <path d="M4 20l1-4L16.5 4.5a2 2 0 0 1 2.8 0l.2.2a2 2 0 0 1 0 2.8L8 19z" />,
  template: <><rect x="3.5" y="3.5" width="17" height="6" rx="2" /><rect x="3.5" y="12.5" width="7" height="8" rx="2" /><rect x="13.5" y="12.5" width="7" height="8" rx="2" /></>,
  sort: <path d="M7 5v14M3.5 15.5L7 19l3.5-3.5M17 19V5M13.5 8.5L17 5l3.5 3.5" />,
  sparkle: <path d="M12 3.5l1.9 5.1 5.1 1.9-5.1 1.9L12 17.5l-1.9-5.1L5 10.5l5.1-1.9z" />,
};

export function Icon({ name, size = 18, strokeWidth = 1.75, className = '' }) {
  const node = ICONS[name] || ICONS.file;
  const filled = FILLED.has(name);
  return (
    <svg
      className={`icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={filled ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={filled && name !== 'dots' ? 1.5 : strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {node}
    </svg>
  );
}

export const ICON_NAMES = Object.keys(ICONS);
export const hasIcon = (name) => typeof name === 'string' && Object.prototype.hasOwnProperty.call(ICONS, name);

/** Marka işareti: gradyanlı kare üzerinde geometrik "M". */
export function BrandMark({ size = 36, className = '' }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg className={`brand-mark ${className}`} width={size} height={size} viewBox="0 0 40 40" role="img" aria-label="Mikro Forge">
      <defs>
        <linearGradient id={`bg${uid}`} x1="6" y1="0" x2="34" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#4aa8ff" />
          <stop offset="1" stopColor="#0a5fe0" />
        </linearGradient>
        <linearGradient id={`sh${uid}`} x1="0" y1="0" x2="0" y2="40" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#fff" stopOpacity=".28" />
          <stop offset=".55" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="40" height="40" rx="10.5" fill={`url(#bg${uid})`} />
      <rect width="40" height="40" rx="10.5" fill={`url(#sh${uid})`} />
      <rect x=".5" y=".5" width="39" height="39" rx="10" fill="none" stroke="#fff" strokeOpacity=".18" />
      <path d="M11 28.5V13.5l9 8.5 9-8.5v15" fill="none" stroke="#fff" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

const CODE_LINES = [
  { i: 0, s: [[34, 'a'], [52, 'd']] },
  { i: 1, s: [[26, 'a'], [38, 'b'], [30, 'd']] },
  { i: 2, s: [[44, 'c'], [18, 'd'], [58, 'b']] },
  { i: 2, s: [[30, 'd'], [64, 'd']] },
  { i: 1, s: [[22, 'a'], [48, 'd']] },
  { i: 0, s: [[34, 'a'], [40, 'd']] },
  { i: 1, s: [[54, 'c'], [26, 'd'], [36, 'b']] },
  { i: 1, s: [[40, 'd'], [22, 'd']] },
  { i: 0, s: [[20, 'a']] },
];

/** Karşılama alanı çizimi: kod penceresi + telefon önizlemesi. */
export function HeroArt({ className = '' }) {
  const uid = useId().replace(/:/g, '');
  return (
    <svg className={`hero-art ${className}`} viewBox="0 0 560 360" role="img" aria-label="Kod editörü ve mobil önizleme çizimi">
      <defs>
        <radialGradient id={`glow${uid}`} cx=".5" cy=".5" r=".5">
          <stop offset="0" stopColor="var(--accent)" stopOpacity=".22" />
          <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`fade${uid}`} cx=".5" cy=".5" r=".55">
          <stop offset="0" stopColor="#fff" />
          <stop offset="1" stopColor="#000" />
        </radialGradient>
        <mask id={`mask${uid}`}><rect width="560" height="360" fill={`url(#fade${uid})`} /></mask>
        <pattern id={`dots${uid}`} width="18" height="18" patternUnits="userSpaceOnUse"><circle cx="1.5" cy="1.5" r="1.2" className="art-dot" /></pattern>
      </defs>
      <rect width="560" height="360" fill={`url(#dots${uid})`} mask={`url(#mask${uid})`} />
      <ellipse cx="300" cy="190" rx="270" ry="150" fill={`url(#glow${uid})`} />

      <g transform="translate(28 40)" className="art-shadow">
        <rect width="372" height="252" rx="16" className="art-card" />
        <path d="M0 42h372" className="art-line" />
        <circle cx="22" cy="21" r="4.5" className="art-dot-strong" />
        <circle cx="38" cy="21" r="4.5" className="art-dot-strong" />
        <circle cx="54" cy="21" r="4.5" className="art-dot-strong" />
        <rect x="86" y="9" width="96" height="24" rx="7" className="art-chip" />
        <rect x="98" y="18" width="52" height="6" rx="3" className="tk-d" />
        {CODE_LINES.map((line, row) => {
          let x = 56 + line.i * 16;
          const y = 64 + row * 20;
          return (
            <g key={row}>
              <rect x="22" y={y} width="10" height="7" rx="3.5" className="tk-g" />
              {line.s.map(([w, c], k) => {
                const el = <rect key={k} x={x} y={y} width={w} height="7" rx="3.5" className={`tk-${c}`} />;
                x += w + 8;
                return el;
              })}
            </g>
          );
        })}
      </g>

      <g transform="translate(40 292)" className="art-shadow">
        <rect width="176" height="38" rx="19" className="art-card" />
        <circle cx="22" cy="19" r="5" className="tk-ok" />
        <rect x="38" y="14" width="64" height="10" rx="5" className="tk-d" />
        <rect x="110" y="14" width="40" height="10" rx="5" className="tk-g" />
      </g>

      <g transform="translate(372 72)" className="art-shadow">
        <rect width="156" height="272" rx="30" className="art-phone" />
        <rect x="8" y="8" width="140" height="256" rx="23" className="art-screen" />
        <rect x="52" y="16" width="52" height="14" rx="7" className="art-notch" />
        <rect x="22" y="48" width="74" height="9" rx="4.5" className="tk-g" />
        <rect x="22" y="64" width="108" height="16" rx="8" className="tk-t" />
        <rect x="22" y="90" width="112" height="6" rx="3" className="tk-g" />
        <rect x="22" y="102" width="86" height="6" rx="3" className="tk-g" />
        <rect x="22" y="124" width="112" height="70" rx="14" className="art-card2" />
        <rect x="34" y="138" width="40" height="8" rx="4" className="tk-a" />
        <rect x="34" y="154" width="88" height="6" rx="3" className="tk-g" />
        <rect x="34" y="166" width="64" height="6" rx="3" className="tk-g" />
        <rect x="22" y="208" width="112" height="32" rx="16" className="tk-fill-a" />
        <rect x="52" y="220" width="52" height="8" rx="4" fill="#fff" fillOpacity=".92" />
      </g>
    </svg>
  );
}

export function EmptyArt({ className = '' }) {
  return (
    <svg className={`empty-art ${className}`} viewBox="0 0 160 120" role="img" aria-label="Boş çalışma alanı">
      <rect x="30" y="14" width="100" height="70" rx="12" className="art-card art-faint" transform="rotate(-6 80 49)" />
      <rect x="30" y="22" width="100" height="70" rx="12" className="art-card art-faint" transform="rotate(5 80 57)" />
      <rect x="26" y="30" width="108" height="72" rx="14" className="art-card" />
      <rect x="40" y="46" width="44" height="8" rx="4" className="tk-d" />
      <rect x="40" y="62" width="76" height="6" rx="3" className="tk-g" />
      <rect x="40" y="74" width="58" height="6" rx="3" className="tk-g" />
      <circle cx="122" cy="92" r="15" className="tk-fill-a" />
      <path d="M122 85v14M115 92h14" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" fill="none" />
    </svg>
  );
}
