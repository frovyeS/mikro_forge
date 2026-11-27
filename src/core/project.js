export const PROJECT_TYPES = [
  { id: 'mini-app', label: 'Mini App', icon: '▣', description: 'Bağımsız küçük web uygulaması' },
  { id: 'script', label: 'Script', icon: '⌘', description: 'Forge destekli yüzeyler için izinli özelleştirme' },
  { id: 'widget', label: 'Widget', icon: '◫', description: 'Başka alanlarda kullanılabilen küçük bileşen' },
  { id: 'interactive', label: 'Interactive', icon: '✳', description: 'Demo, eğitim veya interaktif içerik' },
];

export const PERMISSIONS = [
  { id: 'forge-storage', label: 'Forge Storage', detail: 'Bu projeye özel anahtar-değer verisi kaydetme ve okuma.' },
  { id: 'local-storage', label: 'Local Storage', detail: 'Önizleme alanında tarayıcı depolamasını kullanma.' },
  { id: 'file-import', label: 'Dosya içe aktarma', detail: 'Kullanıcı tarafından seçilen dosyayı okuma.' },
  { id: 'file-export', label: 'Dosya dışa aktarma', detail: 'Kullanıcı etkileşimiyle dosya indirme.' },
  { id: 'network', label: 'Ağ erişimi', detail: 'Harici ağ istekleri. Güvenlik nedeniyle MVP runtime içinde kapalıdır.' },
];

const BASE_CSS = `:root{font-family:Inter,ui-sans-serif,system-ui,sans-serif;color:#e8ebf4;background:#101522;font-synthesis:none}*{box-sizing:border-box}body{margin:0;min-height:100vh;padding:32px;background:radial-gradient(circle at 20% 0%,#27314a 0,transparent 38%),#101522}main{max-width:820px;margin:5vh auto;padding:28px;border:1px solid #303b55;border-radius:20px;background:#182136;box-shadow:0 24px 70px #05081280}h1{margin:0 0 10px;font-size:clamp(28px,5vw,42px)}p{line-height:1.65;color:#b7c0d4}button{border:0;border-radius:10px;padding:11px 16px;background:#8b7cff;color:white;font-weight:700;cursor:pointer}button:hover{filter:brightness(1.1)}input{width:100%;padding:12px;border:1px solid #46516a;border-radius:10px;background:#101827;color:white}small{color:#93a0bb}.stack{display:grid;gap:12px}`;

export const TEMPLATES = [
  {
    id: 'blank', name: 'Boş Mini App', type: 'mini-app', category: 'Başlangıç', description: 'Sıfırdan kendi uygulamanı oluştur.', icon: '＋',
    files: {
      'index.html': '<main class="stack"><small>MIKRO FORGE · MINI APP</small><h1>Merhaba Forge 👋</h1><p>Bu alan senin uygulaman. HTML, CSS ve JavaScript dosyalarını düzenleyerek başla.</p><button id="hello">Bana tıkla</button><p id="result" aria-live="polite"></p></main>',
      'styles.css': BASE_CSS,
      'main.js': `document.querySelector('#hello').addEventListener('click',()=>{document.querySelector('#result').textContent='İlk etkileşimin çalışıyor!';forge.ui.showToast('Buton çalıştı');});`,
    }, permissions: []
  },
  {
    id: 'calculator', name: 'Hesap Makinesi', type: 'mini-app', category: 'Araç', description: 'Dört işlem yapan sade hesap makinesi.', icon: '＋',
    files: {
      'index.html': '<main class="stack"><small>ARAÇ ŞABLONU</small><h1>Hesap makinesi</h1><input id="a" type="number" placeholder="İlk sayı"><input id="b" type="number" placeholder="İkinci sayı"><div class="actions"><button data-op="+">Topla</button><button data-op="-">Çıkar</button><button data-op="*">Çarp</button><button data-op="/">Böl</button></div><h2 id="result" aria-live="polite">Sonuç burada</h2></main>',
      'styles.css': BASE_CSS + '.actions{display:flex;gap:8px;flex-wrap:wrap}.actions button{flex:1;min-width:80px}',
      'main.js': `const result=document.querySelector('#result');document.querySelectorAll('[data-op]').forEach(button=>button.addEventListener('click',()=>{const a=Number(document.querySelector('#a').value),b=Number(document.querySelector('#b').value),op=button.dataset.op;if(!document.querySelector('#a').value||!document.querySelector('#b').value){result.textContent='İki sayı da gerekli.';return;}if(op==='/'&&b===0){result.textContent='Sıfıra bölme yapılamaz.';return;}const value=op==='+'?a+b:op==='-'?a-b:op==='*'?a*b:a/b;result.textContent='Sonuç: '+value;}));`
    }, permissions: []
  },
  {
    id: 'timer', name: 'Odak Zamanlayıcısı', type: 'mini-app', category: 'Verimlilik', description: 'Başlatılabilir ve sıfırlanabilir sayaç.', icon: '◷',
    files: {
      'index.html': '<main class="stack"><small>VERİMLİLİK</small><h1>Odak sayacı</h1><h2 id="time">05:00</h2><div class="actions"><button id="start">Başlat</button><button id="pause">Duraklat</button><button id="reset">Sıfırla</button></div><p id="status">Hazır olduğunda başlat.</p></main>',
      'styles.css': BASE_CSS + 'h2{font-size:clamp(48px,12vw,90px);font-variant-numeric:tabular-nums;margin:12px 0}.actions{display:flex;gap:8px;flex-wrap:wrap}',
      'main.js': `let remaining=300,interval=null;const time=document.querySelector('#time'),status=document.querySelector('#status');function draw(){time.textContent=String(Math.floor(remaining/60)).padStart(2,'0')+':'+String(remaining%60).padStart(2,'0')}document.querySelector('#start').onclick=()=>{if(interval)return;status.textContent='Zamanlayıcı çalışıyor.';interval=setInterval(()=>{remaining=Math.max(0,remaining-1);draw();if(!remaining){clearInterval(interval);interval=null;status.textContent='Süre tamamlandı.';forge.ui.showToast('Odak süresi tamamlandı');}},1000)};document.querySelector('#pause').onclick=()=>{clearInterval(interval);interval=null;status.textContent='Duraklatıldı.'};document.querySelector('#reset').onclick=()=>{clearInterval(interval);interval=null;remaining=300;draw();status.textContent='Sıfırlandı.'};draw();`
    }, permissions: []
  },
  {
    id: 'notes', name: 'Not Defteri', type: 'mini-app', category: 'Verimlilik', description: 'Notlarını bu projeye özel depolamada sakla.', icon: '▤',
    files: {
      'index.html': '<main class="stack"><small>VERİMLİLİK</small><h1>Not defterim</h1><textarea id="note" rows="8" placeholder="Notunu yaz..."></textarea><div class="actions"><button id="save">Kaydet</button><button id="load">Yükle</button></div><p id="status" aria-live="polite">Notlar yalnızca bu projeye ait alanda saklanır.</p></main>',
      'styles.css': BASE_CSS + 'textarea{width:100%;padding:14px;border-radius:12px;border:1px solid #46516a;background:#101827;color:white;font:inherit;resize:vertical}.actions{display:flex;gap:8px}',
      'main.js': `const note=document.querySelector('#note'),status=document.querySelector('#status');document.querySelector('#save').onclick=async()=>{await forge.storage.set('note',note.value);status.textContent='Kaydedildi.'};document.querySelector('#load').onclick=async()=>{note.value=(await forge.storage.get('note'))||'';status.textContent='Kayıt yüklendi.'};`
    }, permissions: ['forge-storage']
  },
  {
    id: 'quiz', name: 'Mini Quiz', type: 'interactive', category: 'Eğitim', description: 'Soru ve seçeneklerle küçük bir bilgi testi.', icon: '✳',
    files: {
      'index.html': '<main class="stack"><small>İNTERAKTİF İÇERİK</small><h1>Mini bilgi testi</h1><p id="question"></p><div id="answers" class="stack"></div><p id="feedback" aria-live="polite"></p><button id="next" hidden>Sonraki soru</button></main>',
      'styles.css': BASE_CSS + '#answers button{background:#263653;text-align:left}#answers button.correct{background:#23785e}#answers button.wrong{background:#9a4d5a}',
      'main.js': `const questions=[{q:'HTML ne için kullanılır?',a:['Web sayfasının yapısı','Veritabanı yönetimi','İşletim sistemi'],c:0},{q:'CSS neyi tanımlar?',a:['Sunucu rotası','Görsel stiller','Dosya sistemi'],c:1},{q:'JavaScript ne ekler?',a:['Etkileşim ve mantık','Sadece renk','Alan adı'],c:0}];let index=0,answered=false;const question=document.querySelector('#question'),answers=document.querySelector('#answers'),feedback=document.querySelector('#feedback'),next=document.querySelector('#next');function render(){answered=false;feedback.textContent='';next.hidden=true;question.textContent=questions[index].q;answers.replaceChildren();questions[index].a.forEach((label,i)=>{const b=document.createElement('button');b.textContent=label;b.onclick=()=>{if(answered)return;answered=true;b.classList.add(i===questions[index].c?'correct':'wrong');feedback.textContent=i===questions[index].c?'Doğru cevap!':'Tekrar deneyebilirsin.';next.hidden=false};answers.append(b)})}next.onclick=()=>{index=(index+1)%questions.length;render()};render();`
    }, permissions: []
  },
  {
    id: 'widget', name: 'Bilgi Kartı Widget', type: 'widget', category: 'Widget', description: 'Başka alanlara taşınabilecek küçük bilgi kartı.', icon: '◫',
    files: {
      'index.html': '<main class="stack"><small>WIDGET</small><h1>Günün hedefi</h1><p id="goal">Bugün küçük bir adım at.</p><button id="change">Hedefi değiştir</button></main>',
      'styles.css': BASE_CSS + 'main{max-width:480px}button{width:100%}',
      'main.js': `const goals=['Bugün küçük bir adım at.','Merak ettiğin bir şeyi öğren.','Bir fikrini not al.','Kısa bir mola ver.'];let n=0;document.querySelector('#change').onclick=()=>{n=(n+1)%goals.length;document.querySelector('#goal').textContent=goals[n]};`
    }, permissions: []
  },
  {
    id: 'chart', name: 'Parametre Kartı', type: 'interactive', category: 'Eğitim', description: 'Slider ile değişen interaktif değer gösterimi.', icon: '⌁',
    files: {
      'index.html': '<main class="stack"><small>İNTERAKTİF GRAFİK</small><h1>Değeri keşfet</h1><label for="value">Parametre</label><input id="value" type="range" min="0" max="100" value="35"><h2 id="readout">35</h2><div class="meter"><div id="bar"></div></div><p>Kaydırıcıyı değiştirerek gösterimi güncelle.</p></main>',
      'styles.css': BASE_CSS + '.meter{height:16px;border-radius:20px;background:#303c55;overflow:hidden}.meter div{height:100%;width:35%;background:#8b7cff;transition:width .15s}',
      'main.js': `const input=document.querySelector('#value'),readout=document.querySelector('#readout'),bar=document.querySelector('#bar');input.oninput=()=>{readout.textContent=input.value;bar.style.width=input.value+'%'};`
    }, permissions: []
  },
  {
    id: 'script', name: 'Forge UI Script', type: 'script', category: 'Script', description: 'Yalnızca Forge içindeki izinli hedefte çalışan örnek script.', icon: '⌘',
    files: {
      'index.html': '<main class="stack"><small>SCRIPT SANDBOX DEMOSU</small><h1>Script çalışma alanı</h1><p>Bu örnek script kendi önizlemesi içinde çalışır. Rastgele web sitelerine erişim tanımlı değildir.</p><button id="ping">Forge bildirimi gönder</button></main>',
      'styles.css': BASE_CSS,
      'main.js': `document.querySelector('#ping').onclick=()=>forge.ui.showToast('Script yalnızca sandbox içinde çalışıyor.');`
    }, permissions: [], scope: ['forge-preview']
  },
];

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
  return project;
}

export function makeRuntimeDocument(files, projectId) {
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
    window.addEventListener('message', (event) => {
      const data = event.data;
      if (!data || data.channel !== CHANNEL || data.kind !== 'response' || !pending.has(data.id)) return;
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
