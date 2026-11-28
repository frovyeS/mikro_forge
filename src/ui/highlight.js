/*
 * Hafif sözdizimi renklendirici (HTML / CSS / JS / JSON).
 * Bağımlılık yoktur; çıktı, `hl-*` sınıflarıyla güvenli biçimde kaçışlanmış HTML'dir.
 */
export const MAX_HIGHLIGHT_LENGTH = 90_000;

export const escapeHtml = (value) => String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const span = (cls, text) => (cls ? `<span class="hl-${cls}">${escapeHtml(text)}</span>` : escapeHtml(text));

/** Sticky regex kurallarıyla soldan sağa tarar. Kural: [sınıf, RegExp(y)] */
function scan(code, rules) {
  let out = '';
  let plain = '';
  let i = 0;
  while (i < code.length) {
    let hit = null;
    for (const [cls, re] of rules) {
      re.lastIndex = i;
      const match = re.exec(code);
      if (match && match[0].length) { hit = [cls, match[0]]; break; }
    }
    if (hit) {
      if (plain) { out += escapeHtml(plain); plain = ''; }
      out += span(hit[0], hit[1]);
      i += hit[1].length;
    } else { plain += code[i]; i += 1; }
  }
  return out + escapeHtml(plain);
}

const JS_RULES = [
  ['c', /\/\/[^\n]*|\/\*[\s\S]*?(?:\*\/|$)/y],
  ['s', /"(?:\\[\s\S]|[^"\\\n])*"?|'(?:\\[\s\S]|[^'\\\n])*'?|`(?:\\[\s\S]|[^`\\])*`?/y],
  ['n', /\b0x[\da-f]+\b|\b\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?\b/iy],
  ['k', /\b(?:const|let|var|function|return|if|else|for|while|do|switch|case|break|continue|new|delete|typeof|instanceof|in|of|class|extends|import|export|from|default|async|await|try|catch|finally|throw|this|super|yield|static)\b/y],
  ['l', /\b(?:true|false|null|undefined|NaN|Infinity)\b/y],
  ['f', /[A-Za-z_$][\w$]*(?=\s*\()/y],
  ['', /[A-Za-z_$][\w$]*/y],
];

export function highlightJs(code) { return scan(code, JS_RULES); }

export function highlightJson(code) {
  return scan(code, [
    ['p', /"(?:\\[\s\S]|[^"\\\n])*"(?=\s*:)/y],
    ['s', /"(?:\\[\s\S]|[^"\\\n])*"?/y],
    ['n', /-?\d+(?:\.\d+)?(?:e[+-]?\d+)?/iy],
    ['l', /\b(?:true|false|null)\b/y],
  ]);
}

export function highlightCss(code) {
  let out = '';
  let plain = '';
  let i = 0;
  let depth = 0;
  let atPrelude = false;
  const flush = () => { if (plain) { out += escapeHtml(plain); plain = ''; } };
  const push = (cls, text) => { flush(); out += span(cls, text); i += text.length; };
  const rules = {
    comment: /\/\*[\s\S]*?(?:\*\/|$)/y,
    string: /"(?:\\[\s\S]|[^"\\\n])*"?|'(?:\\[\s\S]|[^'\\\n])*'?/y,
    at: /@[\w-]+/y,
    hex: /#[\da-fA-F]{3,8}\b/y,
    variable: /--[\w-]+/y,
    prop: /[\w-]+(?=\s*:[^;{}]*[;}])/y,
    num: /-?(?:\d*\.)?\d+(?:%|[a-zA-Z]+)?/y,
    fn: /[\w-]+(?=\()/y,
    ident: /[\w-]+/y,
    selector: /[.#:]{1,2}[\w-]+|[\w-]+|\*/y,
  };
  const test = (name) => { const re = rules[name]; re.lastIndex = i; const m = re.exec(code); return m && m[0].length ? m[0] : null; };
  while (i < code.length) {
    const ch = code[i];
    let m;
    if ((m = test('comment'))) { push('c', m); continue; }
    if ((m = test('string'))) { push('s', m); continue; }
    if (ch === '{') { flush(); out += '{'; i += 1; depth += 1; atPrelude = false; continue; }
    if (ch === '}') { flush(); out += '}'; i += 1; depth = Math.max(0, depth - 1); continue; }
    if (ch === ';') { atPrelude = false; plain += ch; i += 1; continue; }
    if ((m = test('at'))) { atPrelude = true; push('at', m); continue; }
    if (depth > 0) {
      if ((m = test('hex'))) { push('n', m); continue; }
      if ((m = test('variable'))) { push('p', m); continue; }
      if ((m = test('prop'))) { push('p', m); continue; }
      if ((m = test('num'))) { push('n', m); continue; }
      if ((m = test('fn'))) { push('f', m); continue; }
      if ((m = test('ident'))) { plain += m; i += m.length; continue; }
    } else if (!atPrelude) {
      if ((m = test('selector'))) { push('sel', m); continue; }
    } else if ((m = test('ident'))) { plain += m; i += m.length; continue; }
    plain += ch; i += 1;
  }
  flush();
  return out;
}

const TAG_RE = /<(?:!doctype[^>]*|\/?[A-Za-z][\w:-]*(?:"[^"]*"|'[^']*'|[^'">])*)>?/iy;
const TAG_NAME_RE = /^<(?:!doctype|\/?[A-Za-z][\w:-]*)/i;
const ATTR_RULES = [
  ['s', /"[^"]*"?|'[^']*'?/y],
  ['a', /[^\s=<>"'/]+/y],
];

export function highlightHtml(code) {
  let out = '';
  let i = 0;
  while (i < code.length) {
    const lt = code.indexOf('<', i);
    if (lt < 0) { out += escapeHtml(code.slice(i)); break; }
    out += escapeHtml(code.slice(i, lt));
    if (code.startsWith('<!--', lt)) {
      const close = code.indexOf('-->', lt + 4);
      const end = close < 0 ? code.length : close + 3;
      out += span('c', code.slice(lt, end));
      i = end;
      continue;
    }
    TAG_RE.lastIndex = lt;
    const match = TAG_RE.exec(code);
    if (!match) { out += '&lt;'; i = lt + 1; continue; }
    const text = match[0];
    const nameMatch = TAG_NAME_RE.exec(text);
    const name = nameMatch[0];
    out += span('t', name) + scan(text.slice(name.length), ATTR_RULES);
    i = lt + text.length;
    const lower = name.toLowerCase();
    if ((lower === '<script' || lower === '<style') && !text.endsWith('/>')) {
      const closeTag = lower === '<script' ? '</script' : '</style';
      const close = code.toLowerCase().indexOf(closeTag, i);
      const end = close < 0 ? code.length : close;
      const inner = code.slice(i, end);
      out += lower === '<script' ? highlightJs(inner) : highlightCss(inner);
      i = end;
    }
  }
  return out;
}

export function languageOf(fileName = '') {
  const lower = fileName.toLowerCase();
  if (/\.html?$/.test(lower)) return 'html';
  if (lower.endsWith('.css')) return 'css';
  if (/\.m?js$/.test(lower)) return 'js';
  if (lower.endsWith('.json')) return 'json';
  return 'text';
}

export const LANGUAGE_LABELS = { html: 'HTML', css: 'CSS', js: 'JavaScript', json: 'JSON', text: 'Düz metin' };

export function highlight(code, fileName) {
  if (code.length > MAX_HIGHLIGHT_LENGTH) return escapeHtml(code);
  switch (languageOf(fileName)) {
    case 'html': return highlightHtml(code);
    case 'css': return highlightCss(code);
    case 'js': return highlightJs(code);
    case 'json': return highlightJson(code);
    default: return escapeHtml(code);
  }
}
