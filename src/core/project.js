export const PROJECT_TYPES = [
  { id: 'mini-app', label: 'Mini Uygulama', icon: 'app-window', tone: 'blue', description: 'Bağımsız küçük web uygulaması' },
  { id: 'script', label: 'Script', icon: 'braces', tone: 'orange', description: 'Forge destekli yüzeyler için izinli özelleştirme' },
  { id: 'widget', label: 'Widget', icon: 'widget', tone: 'green', description: 'Başka alanlarda kullanılabilen küçük bileşen' },
  { id: 'interactive', label: 'İnteraktif', icon: 'pointer', tone: 'purple', description: 'Demo, eğitim veya etkileşimli içerik' },
];

export const STATUSES = [
  { id: 'draft', label: 'Taslak' },
  { id: 'testing', label: 'Test' },
  { id: 'published', label: 'Yayında' },
];

export const PERMISSIONS = [
  { id: 'forge-storage', label: 'Forge Storage', icon: 'database', detail: 'Bu projeye özel anahtar-değer verisi kaydetme ve okuma.' },
  { id: 'local-storage', label: 'Yerel depolama', icon: 'drive', detail: 'Önizleme alanında tarayıcı depolamasını kullanma.' },
  { id: 'file-import', label: 'Dosya içe aktarma', icon: 'upload', detail: 'Kullanıcının seçtiği dosyayı okuma.' },
  { id: 'file-export', label: 'Dosya dışa aktarma', icon: 'download', detail: 'Kullanıcı etkileşimiyle dosya indirme.' },
  { id: 'network', label: 'Ağ erişimi', icon: 'globe', detail: 'Harici ağ istekleri. Güvenlik nedeniyle MVP çalışma ortamında kapalıdır.' },
];

/* Mini uygulama şablonlarının ortak stili. Açık/koyu tema, Forge önizlemesinden otomatik gelir. */
const BASE_CSS = `:root{color-scheme:dark;--bg:#0b0b0d;--card:#161618;--card-2:#1f1f22;--line:rgba(255,255,255,.1);--text:#f5f5f7;--muted:#a1a1a6;--accent:#0a84ff;--ok:#30d158;--bad:#ff453a}
:root[data-forge-theme="light"]{color-scheme:light;--bg:#f5f5f7;--card:#fff;--card-2:#f2f2f4;--line:rgba(0,0,0,.1);--text:#1d1d1f;--muted:#6e6e73;--accent:#0071e3;--ok:#248a3d;--bad:#d70015}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:var(--bg);color:var(--text);font-family:-apple-system,BlinkMacSystemFont,"SF Pro Text","Inter","Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;font-size:16px;line-height:1.55;-webkit-font-smoothing:antialiased}
main{width:100%;max-width:560px;padding:28px;background:var(--card);border:1px solid var(--line);border-radius:22px;box-shadow:0 18px 50px rgba(0,0,0,.18)}
.eyebrow{margin:0;font-size:12px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--muted)}
h1{margin:0;font-size:clamp(26px,5vw,34px);line-height:1.12;letter-spacing:-.025em}
h2{margin:0;font-size:20px;letter-spacing:-.015em}
p{margin:0;color:var(--muted)}
small{color:var(--muted)}
label{font-size:14px;font-weight:600}
button{min-height:44px;padding:10px 18px;border:0;border-radius:12px;background:var(--accent);color:#fff;font:inherit;font-weight:600;cursor:pointer;transition:filter .15s,transform .1s}
button:hover{filter:brightness(1.08)}
button:active{transform:scale(.98)}
button:focus-visible,input:focus-visible,textarea:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
button.secondary{background:var(--card-2);color:var(--text);box-shadow:inset 0 0 0 1px var(--line)}
input,textarea{width:100%;padding:11px 14px;border:1px solid var(--line);border-radius:12px;background:var(--card-2);color:var(--text);font:inherit}
textarea{resize:vertical}
.stack{display:grid;gap:14px}
.row{display:flex;flex-wrap:wrap;gap:10px}
.row>*{flex:1;min-width:96px}
.value{font-size:clamp(44px,12vw,72px);font-weight:700;letter-spacing:-.03em;line-height:1;font-variant-numeric:tabular-nums;color:var(--text)}
.meter{height:8px;border-radius:99px;background:var(--card-2);overflow:hidden}
.meter>div{height:100%;width:35%;border-radius:99px;background:var(--accent);transition:width .15s}`;

export const TEMPLATES = [
  {
    id: 'blank', name: 'Boş Proje', type: 'mini-app', category: 'Başlangıç', description: 'Sıfırdan kendi uygulamanı oluştur.', icon: 'plus-square',
    files: {
      'index.html': `<main class="stack">
  <p class="eyebrow">Mini uygulama</p>
  <h1>Merhaba Forge</h1>
  <p>Bu alan senin uygulaman. HTML, CSS ve JavaScript dosyalarını düzenleyerek başla.</p>
  <button id="hello">Bana tıkla</button>
  <p id="result" aria-live="polite"></p>
</main>
`,
      'styles.css': BASE_CSS,
      'main.js': `const result = document.querySelector('#result');

document.querySelector('#hello').addEventListener('click', () => {
  result.textContent = 'İlk etkileşimin çalışıyor.';
  forge.ui.showToast('Buton çalıştı');
});
`,
    }, permissions: []
  },
  {
    id: 'calculator', name: 'Hesap Makinesi', type: 'mini-app', category: 'Araç', description: 'Dört işlem yapan sade hesap makinesi.', icon: 'calculator',
    files: {
      'index.html': `<main class="stack">
  <p class="eyebrow">Araç</p>
  <h1>Hesap makinesi</h1>
  <input id="a" type="number" inputmode="decimal" placeholder="İlk sayı" aria-label="İlk sayı">
  <input id="b" type="number" inputmode="decimal" placeholder="İkinci sayı" aria-label="İkinci sayı">
  <div class="row">
    <button data-op="+">Topla</button>
    <button data-op="-" class="secondary">Çıkar</button>
    <button data-op="*" class="secondary">Çarp</button>
    <button data-op="/" class="secondary">Böl</button>
  </div>
  <p class="value" id="result" aria-live="polite">—</p>
</main>
`,
      'styles.css': BASE_CSS,
      'main.js': `const first = document.querySelector('#a');
const second = document.querySelector('#b');
const result = document.querySelector('#result');

document.querySelectorAll('[data-op]').forEach((button) => {
  button.addEventListener('click', () => {
    if (!first.value || !second.value) {
      result.textContent = 'İki sayı da gerekli';
      return;
    }
    const a = Number(first.value);
    const b = Number(second.value);
    const op = button.dataset.op;
    if (op === '/' && b === 0) {
      result.textContent = 'Sıfıra bölünemez';
      return;
    }
    const value = op === '+' ? a + b : op === '-' ? a - b : op === '*' ? a * b : a / b;
    result.textContent = String(Number(value.toPrecision(12)));
  });
});
`
    }, permissions: []
  },
  {
    id: 'timer', name: 'Odak Zamanlayıcısı', type: 'mini-app', category: 'Verimlilik', description: 'Başlatılabilir ve sıfırlanabilir geri sayım.', icon: 'timer',
    files: {
      'index.html': `<main class="stack">
  <p class="eyebrow">Verimlilik</p>
  <h1>Odak zamanlayıcısı</h1>
  <p class="value" id="time" role="timer">05:00</p>
  <div class="row">
    <button id="start">Başlat</button>
    <button id="pause" class="secondary">Duraklat</button>
    <button id="reset" class="secondary">Sıfırla</button>
  </div>
  <p id="status" aria-live="polite">Hazır olduğunda başlat.</p>
</main>
`,
      'styles.css': BASE_CSS,
      'main.js': `const DURATION = 300; // saniye
let remaining = DURATION;
let interval = null;

const time = document.querySelector('#time');
const status = document.querySelector('#status');

function draw() {
  const minutes = String(Math.floor(remaining / 60)).padStart(2, '0');
  const seconds = String(remaining % 60).padStart(2, '0');
  time.textContent = minutes + ':' + seconds;
}

function stop() {
  clearInterval(interval);
  interval = null;
}

document.querySelector('#start').onclick = () => {
  if (interval) return;
  status.textContent = 'Zamanlayıcı çalışıyor.';
  interval = setInterval(() => {
    remaining = Math.max(0, remaining - 1);
    draw();
    if (remaining === 0) {
      stop();
      status.textContent = 'Süre tamamlandı.';
      forge.ui.showToast('Odak süresi tamamlandı');
    }
  }, 1000);
};

document.querySelector('#pause').onclick = () => {
  stop();
  status.textContent = 'Duraklatıldı.';
};

document.querySelector('#reset').onclick = () => {
  stop();
  remaining = DURATION;
  draw();
  status.textContent = 'Sıfırlandı.';
};

draw();
`
    }, permissions: []
  },
  {
    id: 'notes', name: 'Not Defteri', type: 'mini-app', category: 'Verimlilik', description: 'Notları projeye özel depolamada saklar.', icon: 'notebook',
    files: {
      'index.html': `<main class="stack">
  <p class="eyebrow">Verimlilik</p>
  <h1>Not defteri</h1>
  <textarea id="note" rows="8" placeholder="Notunu yaz..." aria-label="Not"></textarea>
  <div class="row">
    <button id="save">Kaydet</button>
    <button id="load" class="secondary">Yükle</button>
  </div>
  <p id="status" aria-live="polite">Notlar yalnızca bu projeye ait alanda saklanır.</p>
</main>
`,
      'styles.css': BASE_CSS,
      'main.js': `// Bu şablon "Forge Storage" iznini kullanır (proje izinlerinden açık olmalı).
const note = document.querySelector('#note');
const status = document.querySelector('#status');

document.querySelector('#save').onclick = async () => {
  try {
    await forge.storage.set('note', note.value);
    status.textContent = 'Kaydedildi.';
  } catch (error) {
    status.textContent = error.message;
  }
};

document.querySelector('#load').onclick = async () => {
  try {
    note.value = (await forge.storage.get('note')) || '';
    status.textContent = 'Kayıt yüklendi.';
  } catch (error) {
    status.textContent = error.message;
  }
};
`
    }, permissions: ['forge-storage']
  },
  {
    id: 'quiz', name: 'Mini Sınav', type: 'interactive', category: 'Eğitim', description: 'Soru ve seçeneklerle kısa bilgi testi.', icon: 'help',
    files: {
      'index.html': `<main class="stack">
  <p class="eyebrow">İnteraktif içerik</p>
  <h1>Mini bilgi testi</h1>
  <h2 id="question"></h2>
  <div id="answers" class="stack"></div>
  <p id="feedback" aria-live="polite"></p>
  <button id="next" hidden>Sonraki soru</button>
</main>
`,
      'styles.css': BASE_CSS + `

#answers button { background: var(--card-2); color: var(--text); text-align: left; box-shadow: inset 0 0 0 1px var(--line); }
#answers button.correct { background: color-mix(in srgb, var(--ok) 22%, transparent); box-shadow: inset 0 0 0 1.5px var(--ok); }
#answers button.wrong { background: color-mix(in srgb, var(--bad) 20%, transparent); box-shadow: inset 0 0 0 1.5px var(--bad); }`,
      'main.js': `const questions = [
  { q: 'HTML ne için kullanılır?', a: ['Web sayfasının yapısı', 'Veritabanı yönetimi', 'İşletim sistemi'], c: 0 },
  { q: 'CSS neyi tanımlar?', a: ['Sunucu rotası', 'Görsel stiller', 'Dosya sistemi'], c: 1 },
  { q: 'JavaScript ne ekler?', a: ['Etkileşim ve mantık', 'Sadece renk', 'Alan adı'], c: 0 },
];

let index = 0;
let answered = false;

const question = document.querySelector('#question');
const answers = document.querySelector('#answers');
const feedback = document.querySelector('#feedback');
const next = document.querySelector('#next');

function render() {
  answered = false;
  feedback.textContent = '';
  next.hidden = true;
  question.textContent = questions[index].q;
  answers.replaceChildren();
  questions[index].a.forEach((label, i) => {
    const button = document.createElement('button');
    button.textContent = label;
    button.onclick = () => {
      if (answered) return;
      answered = true;
      const correct = i === questions[index].c;
      button.classList.add(correct ? 'correct' : 'wrong');
      feedback.textContent = correct ? 'Doğru cevap.' : 'Yanlış cevap, tekrar deneyebilirsin.';
      next.hidden = false;
    };
    answers.append(button);
  });
}

next.onclick = () => {
  index = (index + 1) % questions.length;
  render();
};

render();
`
    }, permissions: []
  },
  {
    id: 'widget', name: 'Bilgi Kartı', type: 'widget', category: 'Widget', description: 'Başka alanlara taşınabilen küçük kart bileşeni.', icon: 'widget',
    files: {
      'index.html': `<main class="stack">
  <p class="eyebrow">Widget</p>
  <h1>Günün hedefi</h1>
  <p id="goal">Bugün küçük bir adım at.</p>
  <button id="change" class="secondary">Hedefi değiştir</button>
</main>
`,
      'styles.css': BASE_CSS + `

main { max-width: 420px; }`,
      'main.js': `const goals = [
  'Bugün küçük bir adım at.',
  'Merak ettiğin bir şeyi öğren.',
  'Bir fikrini not al.',
  'Kısa bir mola ver.',
];
let n = 0;

document.querySelector('#change').onclick = () => {
  n = (n + 1) % goals.length;
  document.querySelector('#goal').textContent = goals[n];
};
`
    }, permissions: []
  },
  {
    id: 'chart', name: 'Parametre Paneli', type: 'interactive', category: 'Eğitim', description: 'Kaydırıcı ile değişen etkileşimli gösterge.', icon: 'sliders-v',
    files: {
      'index.html': `<main class="stack">
  <p class="eyebrow">İnteraktif içerik</p>
  <h1>Değeri keşfet</h1>
  <label for="value">Parametre</label>
  <input id="value" type="range" min="0" max="100" value="35">
  <p class="value" id="readout">35</p>
  <div class="meter"><div id="bar"></div></div>
  <p>Kaydırıcıyı değiştirerek göstergeyi güncelle.</p>
</main>
`,
      'styles.css': BASE_CSS,
      'main.js': `const input = document.querySelector('#value');
const readout = document.querySelector('#readout');
const bar = document.querySelector('#bar');

input.oninput = () => {
  readout.textContent = input.value;
  bar.style.width = input.value + '%';
};
`
    }, permissions: []
  },
  {
    id: 'script', name: 'Forge Script', type: 'script', category: 'Script', description: 'Yalnızca Forge önizlemesinde çalışan izinli örnek script.', icon: 'braces',
    files: {
      'index.html': `<main class="stack">
  <p class="eyebrow">Script</p>
  <h1>Script çalışma alanı</h1>
  <p>Bu örnek script kendi önizlemesi içinde çalışır. Rastgele web sitelerine erişim tanımlı değildir.</p>
  <button id="ping">Forge bildirimi gönder</button>
</main>
`,
      'styles.css': BASE_CSS,
      'main.js': `document.querySelector('#ping').onclick = () => {
  forge.ui.showToast('Script yalnızca sandbox içinde çalışıyor.');
};
`
    }, permissions: [], scope: ['forge-preview']
  },
];

const KNOWN_ICONS = new Set([...TEMPLATES.map((item) => item.icon), ...PROJECT_TYPES.map((item) => item.icon)]);

/** Manifest'teki ikon anahtarını çözer; eski sürümlerde saklanan metin glifleri türün ikonuna döner. */
export function projectIconKey(manifest) {
  if (manifest && KNOWN_ICONS.has(manifest.icon)) return manifest.icon;
  return PROJECT_TYPES.find((type) => type.id === manifest?.type)?.icon || 'app-window';
}

export function projectTone(manifest) {
  return PROJECT_TYPES.find((type) => type.id === manifest?.type)?.tone || 'blue';
}

export function createProject(templateId = 'blank', name) {
  const template = TEMPLATES.find((item) => item.id === templateId) || TEMPLATES[0];
  const now = new Date().toISOString();
  const id = `mf_${Math.random().toString(36).slice(2, 8)}${Date.now().toString(36).slice(-4)}`;
  return {
    id,
    manifest: {
      id,
      name: name?.trim() || template.name,
      description: template.description,
      icon: template.icon,
      version: '0.1.0',
      type: template.type,
      entry: 'index.html',
      runtimeVersion: '1.0.0',
      apiVersion: '1',
      schemaVersion: 1,
      permissions: [...(template.permissions || [])],
      scope: template.scope || [],
      status: 'draft',
      createdAt: now,
      updatedAt: now,
    },
    files: structuredClone(template.files),
    runtimeStorage: {},
    snapshots: [],
    favorite: false,
  };
}

export function validateManifest(manifest) {
  const errors = [];
  if (!manifest || typeof manifest !== 'object') return ['Manifest bir nesne olmalıdır.'];
  if (typeof manifest.id !== 'string' || !/^mf_[a-z0-9]+$/i.test(manifest.id)) errors.push('Geçerli bir proje ID gerekli.');
  if (typeof manifest.name !== 'string' || !manifest.name.trim() || manifest.name.length > 80) errors.push('Proje adı 1–80 karakter olmalıdır.');
  if (!PROJECT_TYPES.some((type) => type.id === manifest.type)) errors.push('Desteklenmeyen proje türü.');
  if (typeof manifest.version !== 'string' || !/^\d+\.\d+\.\d+$/.test(manifest.version)) errors.push('Sürüm SemVer benzeri x.y.z biçiminde olmalıdır.');
  if (typeof manifest.entry !== 'string' || !manifest.entry || manifest.entry.startsWith('/') || manifest.entry.split('/').includes('..')) errors.push('Geçerli bir entry point gerekli.');
  if (!Array.isArray(manifest.permissions) || manifest.permissions.some((permission) => !PERMISSIONS.some((item) => item.id === permission))) errors.push('Manifest izin listesi geçersiz.');
  return errors;
}

export function validateProject(project) {
  const errors = validateManifest(project?.manifest);
  if (!project || typeof project !== 'object' || !project.files || typeof project.files !== 'object' || Array.isArray(project.files)) {
    errors.push('Proje dosyaları geçersiz.');
    return errors;
  }
  const names = Object.keys(project.files);
  if (!names.length) errors.push('Projede en az bir dosya olmalıdır.');
  if (names.length > 80) errors.push('Bir projede en fazla 80 dosya olabilir.');
  for (const name of names) {
    if (typeof name !== 'string' || name.length > 120 || name.startsWith('/') || name.split('/').includes('..') || !/^[\w./-]+$/.test(name)) {
      errors.push(`Güvenli olmayan dosya yolu: ${name}`);
      break;
    }
    if (typeof project.files[name] !== 'string' || project.files[name].length > 500_000) {
      errors.push(`Dosya içeriği geçersiz veya çok büyük: ${name}`);
      break;
    }
  }
  if (!project.files['index.html']) errors.push('index.html dosyası zorunludur.');
  if (project.manifest?.entry && typeof project.files[project.manifest.entry] !== 'string') errors.push('Manifest entry point dosyası bulunamadı.');
  return errors;
}

export function sanitizeImportedProject(input) {
  if (!input || typeof input !== 'object') throw new Error('Dosya biçimi tanınmadı.');
  const project = {
    id: input.id,
    manifest: input.manifest,
    files: input.files,
    runtimeStorage: input.runtimeStorage && typeof input.runtimeStorage === 'object' && !Array.isArray(input.runtimeStorage) ? input.runtimeStorage : {},
    snapshots: Array.isArray(input.snapshots) ? input.snapshots.slice(-20) : [],
    favorite: Boolean(input.favorite),
  };
  const storageSize = JSON.stringify(project.runtimeStorage).length;
  if (storageSize > 50000) throw new Error('İçe aktarılan runtime verisi 50 KB sınırını aşıyor.');
  const errors = validateProject(project);
  if (errors.length) throw new Error(errors.join(' '));
  // Keep project id and manifest id consistent after import.
  if (project.id !== project.manifest.id) throw new Error('Proje ID ile manifest ID eşleşmiyor.');
  if (!STATUSES.some((item) => item.id === project.manifest.status)) project.manifest = { ...project.manifest, status: 'draft' };
  return project;
}

export function makeRuntimeDocument(files, projectId, options = {}) {
  const theme = options.theme === 'light' ? 'light' : 'dark';
  let output = files['index.html'] || '<main><h1>Boş proje</h1></main>';
  const includedScripts = new Set();
  const includedStyles = new Set();
  const normalizeAssetPath = (value) => String(value).replace(/\\/g, '/').replace(/[?#].*$/, '').replace(/^\.\//, '').replace(/^\/+/, '');
  const safeStyle = (value) => String(value).replace(/<\/style/gi, '<\\/style');
  const safeScript = (value) => String(value).replace(/<\/script/gi, '<\\/script');

  // Resolve simple local file references into inline content. External URLs remain blocked by CSP.
  output = output.replace(/<script\b([^>]*)>\s*<\/script>/gi, (whole, attributes) => {
    const match = attributes.match(/\bsrc\s*=\s*(["'])(.*?)\1/i);
    if (!match) return whole;
    const path = normalizeAssetPath(match[2]);
    if (!Object.prototype.hasOwnProperty.call(files, path) || !path.endsWith('.js')) return whole;
    includedScripts.add(path);
    const remainingAttributes = attributes.replace(/\s*\bsrc\s*=\s*(["']).*?\1/i, '');
    return `<script${remainingAttributes}>${safeScript(files[path])}</script>`;
  });

  output = output.replace(/<link\b([^>]*)>/gi, (whole, attributes) => {
    const rel = attributes.match(/\brel\s*=\s*(["'])(.*?)\1/i)?.[2] || '';
    const href = attributes.match(/\bhref\s*=\s*(["'])(.*?)\1/i)?.[2];
    if (!href || !rel.toLowerCase().split(/\s+/).includes('stylesheet')) return whole;
    const path = normalizeAssetPath(href);
    if (!Object.prototype.hasOwnProperty.call(files, path) || !path.endsWith('.css')) return whole;
    includedStyles.add(path);
    const media = attributes.match(/\bmedia\s*=\s*(["'])(.*?)\1/i)?.[2];
    return `<style${media ? ` media="${media.replace(/["<>]/g, '')}"` : ''}>${safeStyle(files[path])}</style>`;
  });

  const bridge = `(() => {
    const CHANNEL = 'mikro-forge-runtime';
    let counter = 0;
    const pending = new Map();
    const send = (kind, payload = {}) => parent.postMessage({ channel: CHANNEL, projectId: ${JSON.stringify(projectId)}, kind, payload }, '*');
    const safeError = (value) => String(value && value.message ? value.message : value).slice(0, 2000);
    const original = { log: console.log.bind(console), info: console.info.bind(console), warn: console.warn.bind(console), error: console.error.bind(console) };
    for (const level of Object.keys(original)) console[level] = (...args) => { original[level](...args); send('log', { level, message: args.map((v) => { try { return typeof v === 'string' ? v : JSON.stringify(v); } catch { return String(v); } }).join(' ').slice(0, 2000) }); };
    window.addEventListener('error', (event) => send('log', { level: 'error', message: safeError(event.message) }));
    window.addEventListener('unhandledrejection', (event) => send('log', { level: 'error', message: safeError(event.reason) }));
    const root = document.documentElement;
    const setTheme = (value) => { if (value === 'light' || value === 'dark') root.setAttribute('data-forge-theme', value); };
    setTheme(${JSON.stringify(theme)});
    window.addEventListener('message', (event) => {
      const data = event.data;
      if (!data || data.channel !== CHANNEL) return;
      if (data.kind === 'theme' && event.source === parent) { setTheme(data.theme); return; }
      if (data.kind !== 'response' || !pending.has(data.id)) return;
      const item = pending.get(data.id); pending.delete(data.id);
      data.ok ? item.resolve(data.value) : item.reject(new Error(data.error || 'Forge API hatası'));
    });
    const request = (method, args) => new Promise((resolve, reject) => {
      const id = ++counter; pending.set(id, { resolve, reject }); send('api', { id, method, args });
      setTimeout(() => { if (pending.has(id)) { pending.delete(id); reject(new Error('Forge API zaman aşımı')); } }, 4000);
    });
    window.forge = Object.freeze({
      version: '1',
      ui: Object.freeze({ showToast: (message) => send('toast', { message: String(message).slice(0, 180) }) }),
      storage: Object.freeze({ get: (key) => request('storage.get', { key: String(key).slice(0, 120) }), set: (key, value) => request('storage.set', { key: String(key).slice(0, 120), value }) }),
      log: (message) => send('log', { level: 'info', message: String(message).slice(0, 2000) }),
    });
    send('ready', {});
  })();`;
  const extraStyles = Object.keys(files).filter((path) => path.endsWith('.css') && !includedStyles.has(path));
  const fallbackStyles = extraStyles.includes('styles.css') ? ['styles.css'] : [];
  const headAdditions = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:; connect-src 'none'; media-src data: blob:; base-uri 'none'; form-action 'none'"><script>${safeScript(bridge)}</script>${fallbackStyles.map((path) => `<style>${safeStyle(files[path])}</style>`).join('')}`;
  const bodyScript = includedScripts.has('main.js') || !files['main.js'] ? '' : `<script>${safeScript(files['main.js'])}</script>`;
  const bodyAdditions = bodyScript;

  if (/<html[\s>]/i.test(output)) {
    if (/<head[\s>]/i.test(output)) output = output.replace(/<head([^>]*)>/i, `<head$1>${headAdditions}`);
    else output = output.replace(/<html([^>]*)>/i, `<html$1><head>${headAdditions}</head>`);
    if (/<\/body>/i.test(output)) output = output.replace(/<\/body>/i, `${bodyAdditions}</body>`);
    else output += bodyAdditions;
  } else {
    output = `<!doctype html><html lang="tr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">${headAdditions}</head><body>${output}${bodyAdditions}</body></html>`;
  }
  return output;
}

export function createSnapshot(project) {
  return {
    id: `snap_${Date.now().toString(36)}`,
    version: project.manifest.version,
    createdAt: new Date().toISOString(),
    files: structuredClone(project.files),
    manifest: structuredClone(project.manifest),
  };
}
