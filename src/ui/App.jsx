import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  createProject, createSnapshot, makeRuntimeDocument, PERMISSIONS, PROJECT_TYPES,
  sanitizeImportedProject, TEMPLATES,
} from '../core/project.js';

const STORAGE_KEY = 'mikro-forge.projects.v1';
const THEME_KEY = 'mikro-forge.theme.v1';

function readProjects() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((project) => project?.manifest?.id && project?.files) : [];
  } catch { return []; }
}
function formatDate(value) {
  try { return new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value)); }
  catch { return '—'; }
}
function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}
function downloadText(filename, text, type = 'application/json') {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url; anchor.download = filename; anchor.click();
  URL.revokeObjectURL(url);
}
function Icon({ children, className = '' }) { return <span aria-hidden="true" className={`icon ${className}`}>{children}</span>; }

function App() {
  const [projects, setProjects] = useState(readProjects);
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [page, setPage] = useState('home');
  const [section, setSection] = useState('all');
  const [query, setQuery] = useState('');
  const [theme, setTheme] = useState(() => localStorage.getItem(THEME_KEY) || 'dark');
  const [toast, setToast] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [permissionOpen, setPermissionOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [selectedTemplate, setSelectedTemplate] = useState('blank');
  const [mobilePanel, setMobilePanel] = useState('files');
  const [fileTab, setFileTab] = useState('index.html');
  const [runRevision, setRunRevision] = useState(0);
  const [runtimeActive, setRuntimeActive] = useState(false);
  const [runtimeLogs, setRuntimeLogs] = useState([]);
  const [viewport, setViewport] = useState('desktop');
  const [showVisualBuilder, setShowVisualBuilder] = useState(false);
  const [newFileOpen, setNewFileOpen] = useState(false);
  const [newFileName, setNewFileName] = useState('');
  const [pendingPermissions, setPendingPermissions] = useState([]);
  const [selectedVisualId, setSelectedVisualId] = useState(null);
  const frameRef = useRef(null);
  const importRef = useRef(null);
  const runtimeProjectRef = useRef(null);

  const activeProject = projects.find((project) => project.id === activeProjectId) || null;
  runtimeProjectRef.current = activeProject;

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(projects)); } catch { setToast('Depolama alanı dolu olabilir. Proje dışa aktarımını kullan.'); }
  }, [projects]);
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem(THEME_KEY, theme);
  }, [theme]);
  useEffect(() => {
    if (!toast) return undefined;
    const id = window.setTimeout(() => setToast(''), 3000);
    return () => window.clearTimeout(id);
  }, [toast]);
  const visibleProjects = useMemo(() => projects.filter((project) => {
    const typeMatches = section === 'all' || section === 'favorites' ? true
      : section === 'drafts' ? project.manifest.status === 'draft'
      : section === 'published' ? project.manifest.status === 'published'
      : project.manifest.type === section;
    const favoriteMatches = section !== 'favorites' || project.favorite;
    const searchMatches = `${project.manifest.name} ${project.manifest.description} ${project.manifest.type}`.toLowerCase().includes(query.toLowerCase());
    return typeMatches && favoriteMatches && searchMatches;
  }), [projects, section, query]);

  const updateProject = useCallback((id, updater) => {
    setProjects((current) => current.map((project) => {
      if (project.id !== id) return project;
      const next = typeof updater === 'function' ? updater(project) : { ...project, ...updater };
      return { ...next, manifest: { ...next.manifest, updatedAt: new Date().toISOString() } };
    }));
  }, []);

  const makeProjectAndOpen = (templateId, name) => {
    const project = createProject(templateId, name);
    setProjects((current) => [project, ...current]);
    setActiveProjectId(project.id);
    setFileTab('index.html');
    setPage('editor');
    setRuntimeActive(false);
    setRuntimeLogs([]);
    setCreateOpen(false);
    setNewName('');
    setToast(`${project.manifest.name} oluşturuldu.`);
  };

  const openProject = (project, run = false) => {
    setActiveProjectId(project.id);
    setShowVisualBuilder(false);
    setPage('editor');
    setFileTab(project.manifest.entry || 'index.html');
    setMobilePanel(run ? 'preview' : 'files');
    setRuntimeLogs([]);
    if (run) { setRuntimeActive(true); setRunRevision((value) => value + 1); }
    else setRuntimeActive(false);
  };

  const runProject = () => {
    if (!activeProject) return;
    setRuntimeLogs([]);
    setRuntimeActive(true);
    setRunRevision((value) => value + 1);
    setMobilePanel('preview');
    setToast('Önizleme başlatıldı. Runtime izole iframe içinde çalışır.');
  };
  const stopProject = () => { setRuntimeActive(false); setToast('Runtime durduruldu.'); };

  const addLog = (level, message) => {
    setRuntimeLogs((current) => [...current.slice(-149), { id: `${Date.now()}-${Math.random()}`, level, message: String(message).slice(0, 2000), time: new Date().toLocaleTimeString('tr-TR') }]);
  };

  useEffect(() => {
    const onMessage = (event) => {
      const frame = frameRef.current;
      const currentProject = runtimeProjectRef.current;
      if (!frame?.contentWindow || event.source !== frame.contentWindow || !currentProject) return;
      const data = event.data;
      if (!data || data.channel !== 'mikro-forge-runtime' || data.projectId !== currentProject.id || typeof data.kind !== 'string') return;
      if (data.kind === 'ready') addLog('success', 'Runtime hazır.');
      if (data.kind === 'log') addLog(['error', 'warn', 'info'].includes(data.payload?.level) ? data.payload.level : 'log', data.payload?.message || '');
      if (data.kind === 'toast') setToast(String(data.payload?.message || '').slice(0, 180));
      if (data.kind === 'api') {
        const { id, method, args = {} } = data.payload || {};
        const respond = (ok, value, error) => event.source.postMessage({ channel: 'mikro-forge-runtime', kind: 'response', id, ok, value, error }, '*');
        if (!Number.isInteger(id) || typeof method !== 'string') return;
        if (!currentProject.manifest.permissions?.includes('forge-storage')) {
          respond(false, null, 'Forge Storage izni verilmedi.');
          addLog('warn', 'API isteği reddedildi: Forge Storage izni yok.');
          return;
        }
        if (method === 'storage.get') {
          const key = String(args.key || '').slice(0, 120);
          respond(true, currentProject.runtimeStorage?.[key] ?? null);
        } else if (method === 'storage.set') {
          const key = String(args.key || '').slice(0, 120);
          let serialized;
          try { serialized = JSON.stringify(args.value); } catch { respond(false, null, 'Değer JSON olarak saklanamıyor.'); return; }
          if (serialized.length > 10000) { respond(false, null, 'Tek bir değer en fazla 10 KB olabilir.'); return; }
          const existing = currentProject.runtimeStorage || {};
          const total = Object.entries({ ...existing, [key]: args.value }).reduce((sum, [k, v]) => sum + k.length + JSON.stringify(v).length, 0);
          if (total > 50000) { respond(false, null, 'Proje depolama kotası 50 KB.'); return; }
          updateProject(currentProject.id, (project) => ({ ...project, runtimeStorage: { ...(project.runtimeStorage || {}), [key]: args.value } }));
          respond(true, true);
        } else respond(false, null, 'Bilinmeyen Forge API metodu.');
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [updateProject]);

  const changeFile = (name, value) => updateProject(activeProject.id, (project) => ({ ...project, files: { ...project.files, [name]: value } }));
  const addFile = () => {
    const name = newFileName.trim().replace(/^\/+/, '');
    if (!/^[\w.-]+$/.test(name) || !name.includes('.')) { setToast('Dosya adı uzantı içermeli; ör. helper.js'); return; }
    if (activeProject.files[name]) { setToast('Bu dosya zaten var.'); return; }
    changeFile(name, name.endsWith('.css') ? '/* Stil dosyan */\n' : name.endsWith('.json') ? '{\n  \n}\n' : '// Yeni dosyan\n');
    setFileTab(name); setNewFileName(''); setNewFileOpen(false);
  };

  const exportActiveProject = () => {
    if (!activeProject) return;
    downloadText(`${activeProject.manifest.name.toLowerCase().replace(/[^a-z0-9]+/g, '-') || 'forge-project'}.mforge.json`, JSON.stringify(activeProject, null, 2));
    setToast('Proje dışa aktarıldı.');
  };
  const importProjectFile = async (file) => {
    try {
      if (!file || file.size > 5_000_000) throw new Error('Dosya en fazla 5 MB olabilir.');
      const imported = sanitizeImportedProject(JSON.parse(await file.text()));
      let next = imported;
      if (projects.some((project) => project.id === imported.id)) {
        const replacement = createProject('blank', `${imported.manifest.name} kopyası`);
        next = { ...imported, id: replacement.id, manifest: { ...imported.manifest, id: replacement.id, name: `${imported.manifest.name} kopyası`, createdAt: new Date().toISOString() } };
      }
      setProjects((current) => [next, ...current]);
      openProject(next);
      setImportOpen(false);
      setToast('Proje içe aktarıldı.');
    } catch (error) { setToast(`İçe aktarma başarısız: ${error.message}`); }
    if (importRef.current) importRef.current.value = '';
  };

  const takeSnapshot = () => {
    if (!activeProject) return;
    updateProject(activeProject.id, (project) => {
      const snap = createSnapshot(project);
      const [major, minor, patch] = project.manifest.version.split('.').map(Number);
      return { ...project, snapshots: [...(project.snapshots || []).slice(-19), snap], manifest: { ...project.manifest, version: `${major}.${minor}.${patch + 1}` } };
    });
    setToast('Sürüm anlık görüntüsü kaydedildi.');
  };
  const restoreSnapshot = (snapshotId) => {
    const snapshot = activeProject?.snapshots?.find((item) => item.id === snapshotId);
    if (!snapshot) return;
    updateProject(activeProject.id, (project) => ({ ...project, files: structuredClone(snapshot.files), manifest: { ...project.manifest, version: snapshot.version } }));
    setFileTab('index.html'); setRuntimeActive(false); setToast('Anlık görüntü geri yüklendi.');
  };
  const toggleFavorite = (project) => updateProject(project.id, { favorite: !project.favorite });
  const duplicateProject = (project) => {
    const copy = createProject('blank', `${project.manifest.name} kopyası`);
    const cloned = { ...project, id: copy.id, manifest: { ...project.manifest, id: copy.id, name: `${project.manifest.name} kopyası`, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), status: 'draft' }, snapshots: [], favorite: false };
    setProjects((current) => [cloned, ...current]); setToast('Proje kopyalandı.');
  };
  const deleteProject = (project) => {
    if (!window.confirm(`“${project.manifest.name}” projesi kalıcı olarak silinsin mi?`)) return;
    setProjects((current) => current.filter((item) => item.id !== project.id));
    if (activeProjectId === project.id) { setActiveProjectId(null); setRuntimeActive(false); setRuntimeLogs([]); setPage('home'); }
    setToast('Proje silindi.');
  };

  const previewFiles = useMemo(() => {
    if (!activeProject) return {};
    const visual = activeProject.visualTree || [];
    if (!visual.length) return activeProject.files;
    const visualHtml = visual.map((item) => {
      const text = escapeHTML(item.content || 'Bileşen');
      if (item.type === 'heading') return `<section style="padding:12px 0"><h2>${text}</h2></section>`;
      if (item.type === 'button') return `<section style="padding:8px 0"><button type="button">${text}</button></section>`;
      if (item.type === 'card') return `<article style="padding:18px;margin:10px 0;border:1px solid #64748b55;border-radius:14px;background:#64748b18">${text}</article>`;
      return `<p>${text}</p>`;
    }).join('');
    return { ...activeProject.files, 'index.html': `${activeProject.files['index.html']}\n<section id="forge-visual-components">${visualHtml}</section>` };
  }, [activeProject]);
  const runtimeSrcDoc = useMemo(() => runtimeActive && activeProject ? makeRuntimeDocument(previewFiles, activeProject.id) : '', [runtimeActive, activeProject?.id, previewFiles, runRevision]);

  const visualTree = activeProject?.visualTree || [];
  const addVisual = (type) => {
    if (!activeProject) return;
    const item = { id: `node_${Date.now().toString(36)}`, type, content: type === 'heading' ? 'Yeni başlık' : type === 'button' ? 'Buton' : type === 'card' ? 'Bilgi kartı içeriği' : 'Yeni metin' };
    updateProject(activeProject.id, (project) => ({ ...project, visualTree: [...(project.visualTree || []), item] }));
    setSelectedVisualId(item.id);
  };
  const updateVisual = (id, content) => updateProject(activeProject.id, (project) => ({ ...project, visualTree: (project.visualTree || []).map((item) => item.id === id ? { ...item, content } : item) }));
  const removeVisual = (id) => { updateProject(activeProject.id, (project) => ({ ...project, visualTree: (project.visualTree || []).filter((item) => item.id !== id) })); setSelectedVisualId(null); };

  const setPermissions = () => {
    updateProject(activeProject.id, (project) => ({ ...project, manifest: { ...project.manifest, permissions: pendingPermissions } }));
    setPermissionOpen(false); setRuntimeActive(false); setToast('İzinler güncellendi. Runtime yeniden başlatılmalı.');
  };

  if (page === 'editor' && activeProject) {
    return <div className="app-shell" data-theme={theme}>
      <header className="editor-topbar">
        <button className="back-button" onClick={() => { setPage('home'); setRuntimeActive(false); }}><Icon>←</Icon><span>Forge</span></button>
        <div className="project-heading"><span className="project-glyph">{activeProject.manifest.icon || '▣'}</span><div><strong>{activeProject.manifest.name}</strong><small>{activeProject.manifest.type} · v{activeProject.manifest.version}</small></div></div>
        <div className="top-actions">
          <span className="save-indicator"><i /> Kaydedildi</span>
          <button className="button-quiet hide-small" onClick={takeSnapshot}><Icon>◷</Icon> Snapshot</button>
          <button className="button-quiet hide-small" onClick={() => { setPendingPermissions([...(activeProject.manifest.permissions || [])]); setPermissionOpen(true); }}><Icon>♧</Icon> İzinler</button>
          <button className="button-quiet hide-small" onClick={exportActiveProject}><Icon>↓</Icon> Export</button>
          {runtimeActive ? <button className="button-danger" onClick={stopProject}><Icon>■</Icon> Durdur</button> : <button className="button-primary" onClick={runProject}><Icon>▶</Icon> Çalıştır</button>}
        </div>
      </header>

      <div className="editor-workspace">
        <aside className={`file-sidebar ${mobilePanel === 'files' ? 'mobile-visible' : ''}`}>
          <div className="panel-title"><span>PROJE DOSYALARI</span><button className="icon-button" title="Dosya ekle" onClick={() => setNewFileOpen(true)}>＋</button></div>
          <div className="file-tree">
            <div className="tree-folder"><span>⌄</span> {activeProject.manifest.name.toLowerCase().replace(/\s+/g, '-')}</div>
            {Object.keys(activeProject.files).map((name) => <button key={name} className={`file-row ${fileTab === name ? 'selected' : ''}`} onClick={() => { setFileTab(name); setShowVisualBuilder(false); }}><span className={`file-dot ${name.endsWith('.css') ? 'css' : name.endsWith('.html') ? 'html' : name.endsWith('.json') ? 'json' : 'js'}`} />{name}</button>)}
            <button className={`file-row visual-row ${showVisualBuilder ? 'selected' : ''}`} onClick={() => setShowVisualBuilder(true)}><span className="file-dot visual" />Visual Builder</button>
          </div>
          <div className="sidebar-bottom"><div className="storage-card"><span className="storage-icon">◈</span><div><strong>Yerel proje alanı</strong><small>Bu tarayıcıda saklanır</small></div><span className="storage-status">●</span></div><button className="sidebar-link" onClick={() => setSettingsOpen(true)}>⚙ Proje ayarları</button></div>
        </aside>

        <main className="editor-main">
          <div className="editor-tabs-mobile"><button className={mobilePanel === 'files' ? 'active' : ''} onClick={() => setMobilePanel('files')}>Dosyalar</button><button className={mobilePanel === 'edit' ? 'active' : ''} onClick={() => setMobilePanel('edit')}>Editör</button><button className={mobilePanel === 'preview' ? 'active' : ''} onClick={() => setMobilePanel('preview')}>Önizleme</button></div>
          <div className="workbench">
            <section className={`code-panel ${mobilePanel === 'edit' ? 'mobile-visible' : ''}`}>
              <div className="panel-toolbar"><div className="breadcrumbs">{showVisualBuilder ? 'Builder / Canvas' : `src / ${fileTab}`}</div><div className="panel-tools"><button className={`tool-tab ${!showVisualBuilder ? 'active' : ''}`} onClick={() => setShowVisualBuilder(false)}>Code</button><button className={`tool-tab ${showVisualBuilder ? 'active' : ''}`} onClick={() => setShowVisualBuilder(true)}>Visual</button><button className="icon-button" title="Yeni dosya" onClick={() => setNewFileOpen(true)}>＋</button></div></div>
              {showVisualBuilder ? <div className="visual-builder">
                <div className="builder-intro"><span className="eyebrow">NO-CODE CANVAS</span><h2>Görsel bileşenler</h2><p>Basit içerik blokları ekle, sıralarını yönet ve önizlemede gör. Bu MVP’de kod editöründen bağımsız, hafif bir bileşen modeli kullanılır.</p></div>
                <div className="component-picker">{[['heading','Başlık'],['text','Metin'],['button','Buton'],['card','Kart']].map(([type,label]) => <button key={type} onClick={() => addVisual(type)}><b>＋</b>{label}</button>)}</div>
                <div className="builder-grid"><div className="builder-tree"><h3>Bileşen ağacı <small>{visualTree.length}</small></h3>{visualTree.length ? visualTree.map((item,index) => <button key={item.id} className={selectedVisualId === item.id ? 'selected' : ''} onClick={() => setSelectedVisualId(item.id)}><span>{String(index+1).padStart(2,'0')}</span>{item.type} <b>›</b></button>) : <div className="empty-builder">Henüz bileşen yok. Yukarıdan bir blok ekle.</div>}</div><div className="builder-inspector"><h3>Özellikler</h3>{visualTree.find((item) => item.id === selectedVisualId) ? <><label>İçerik</label><textarea value={visualTree.find((item) => item.id === selectedVisualId).content} onChange={(event) => updateVisual(selectedVisualId,event.target.value)} rows={4}/><button className="text-danger" onClick={() => removeVisual(selectedVisualId)}>Bileşeni kaldır</button></> : <p className="muted">Düzenlemek için bileşen ağacından bir öğe seç.</p>}</div></div>
              </div> : <>
                <div className="editor-filebar"><span className={`file-dot ${fileTab.endsWith('.css') ? 'css' : fileTab.endsWith('.html') ? 'html' : fileTab.endsWith('.json') ? 'json' : 'js'}`} />{fileTab}<span className="filebar-spacer"/><span className="line-count">{(activeProject.files[fileTab] || '').split('\n').length} satır</span></div>
                <div className="code-editor"><div className="line-numbers" aria-hidden="true">{(activeProject.files[fileTab] || '').split('\n').map((_,index) => <span key={index}>{index+1}</span>)}</div><textarea spellCheck="false" aria-label={`${fileTab} kod editörü`} value={activeProject.files[fileTab] || ''} onChange={(event) => changeFile(fileTab,event.target.value)} onKeyDown={(event) => { if (event.key === 'Tab') { event.preventDefault(); const el=event.currentTarget;const start=el.selectionStart;const end=el.selectionEnd;const value=el.value;changeFile(fileTab,value.slice(0,start)+'  '+value.slice(end));requestAnimationFrame(()=>{el.selectionStart=el.selectionEnd=start+2;}); } if ((event.ctrlKey||event.metaKey) && event.key.toLowerCase()==='s') { event.preventDefault(); setToast('Değişiklikler otomatik kaydedildi.'); } }} /></div>
                <div className="editor-statusbar"><span>UTF-8</span><span>{fileTab.endsWith('.html') ? 'HTML' : fileTab.endsWith('.css') ? 'CSS' : fileTab.endsWith('.json') ? 'JSON' : 'JavaScript'}</span><span>Otomatik kayıt açık</span></div>
              </>}
            </section>
            <section className={`preview-panel ${mobilePanel === 'preview' ? 'mobile-visible' : ''}`}>
              <div className="preview-toolbar"><div><span className={`runtime-dot ${runtimeActive ? 'running' : ''}`} />ÖNİZLEME <span className="preview-state">{runtimeActive ? 'Çalışıyor' : 'Durduruldu'}</span></div><div className="preview-actions"><select value={viewport} onChange={(event) => setViewport(event.target.value)} aria-label="Önizleme boyutu"><option value="desktop">Desktop</option><option value="tablet">Tablet</option><option value="mobile">Mobile</option></select><button className="icon-button" title="Yenile" onClick={runProject}>↻</button></div></div>
              <div className="preview-stage"><div className={`device-frame ${viewport}`}>{runtimeActive ? <iframe key={runRevision} ref={frameRef} title="Mikro Forge izole proje önizlemesi" sandbox="allow-scripts" srcDoc={runtimeSrcDoc} /> : <div className="preview-placeholder"><div className="placeholder-icon">▷</div><h3>Önizleme hazır</h3><p>Projeni çalıştırdığında gerçek HTML/CSS/JS, ana Forge arayüzünden ayrı sandbox içinde açılır.</p><button className="button-primary" onClick={runProject}>▶ Çalıştır</button></div>}</div></div>
              <div className="console-panel"><div className="console-header"><div><span className="console-indicator"/> CONSOLE <span className="console-count">{runtimeLogs.length}</span></div><button onClick={() => setRuntimeLogs([])}>Temizle</button></div><div className="console-lines">{runtimeLogs.length ? runtimeLogs.map((log) => <div key={log.id} className={`console-line ${log.level}`}><time>{log.time}</time><span>{log.level.toUpperCase()}</span><p>{log.message}</p></div>) : <div className="console-empty">Runtime mesajları burada görünecek.</div>}</div></div>
            </section>
          </div>
        </main>
      </div>

      {permissionOpen && <Modal title="Proje izinleri" subtitle="İzinler yalnızca bu proje için geçerlidir. Değişiklik kaydedildiğinde runtime durdurulur." onClose={() => setPermissionOpen(false)}><div className="permission-list">{PERMISSIONS.map((permission) => <label key={permission.id} className="permission-row"><div><strong>{permission.label}</strong><small>{permission.detail}</small>{permission.id === 'network' && <em>MVP: Sandbox ağ erişimi kapalıdır.</em>}</div><input type="checkbox" checked={pendingPermissions.includes(permission.id)} disabled={permission.id === 'network'} onChange={(event) => setPendingPermissions((current) => event.target.checked ? [...current, permission.id] : current.filter((item) => item !== permission.id))}/></label>)}</div><div className="modal-footer"><button className="button-quiet" onClick={() => setPermissionOpen(false)}>Vazgeç</button><button className="button-primary" onClick={setPermissions}>İzinleri kaydet</button></div></Modal>}
      {settingsOpen && <Modal title="Proje ayarları" subtitle="Proje metadata bilgileri ve sürüm geçmişi." onClose={() => setSettingsOpen(false)}><div className="settings-form"><label>Proje adı<input value={activeProject.manifest.name} maxLength={80} onChange={(event) => updateProject(activeProject.id,(project) => ({...project,manifest:{...project.manifest,name:event.target.value}}))}/></label><label>Açıklama<textarea rows={3} value={activeProject.manifest.description} onChange={(event) => updateProject(activeProject.id,(project) => ({...project,manifest:{...project.manifest,description:event.target.value}}))}/></label><div className="settings-meta"><span>Proje ID <b>{activeProject.id}</b></span><span>Oluşturulma <b>{formatDate(activeProject.manifest.createdAt)}</b></span><span>Güncelleme <b>{formatDate(activeProject.manifest.updatedAt)}</b></span></div><h3>Sürüm geçmişi</h3>{activeProject.snapshots?.length ? [...activeProject.snapshots].reverse().map((snap) => <div className="snapshot-row" key={snap.id}><div><b>v{snap.version}</b><small>{formatDate(snap.createdAt)}</small></div><button className="button-quiet" onClick={() => restoreSnapshot(snap.id)}>Geri yükle</button></div>) : <p className="muted">Henüz snapshot yok. Üst bardaki Snapshot düğmesiyle oluştur.</p>}</div><div className="modal-footer"><button className="button-primary" onClick={() => setSettingsOpen(false)}>Tamam</button></div></Modal>}
      {newFileOpen && <Modal title="Yeni dosya" subtitle="Projene bir kaynak dosyası ekle." onClose={() => setNewFileOpen(false)}><label className="form-label">Dosya adı<input autoFocus placeholder="helper.js" value={newFileName} onChange={(event) => setNewFileName(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && addFile()}/></label><div className="modal-footer"><button className="button-quiet" onClick={() => setNewFileOpen(false)}>Vazgeç</button><button className="button-primary" onClick={addFile}>Dosya ekle</button></div></Modal>}
      {toast && <div className="toast"><span>✓</span>{toast}</div>}
    </div>;
  }

  return <div className="app-shell" data-theme={theme}>
    <aside className="home-sidebar">
      <div className="brand-lockup"><div className="brand-mark">M<span>F</span></div><div><strong>mikro forge</strong><small>CREATE · TEST · SHARE</small></div></div>
      <button className="new-project-button" onClick={() => setCreateOpen(true)}><span>＋</span> Yeni proje <kbd>⌘ K</kbd></button>
      <nav className="main-nav">
        <span className="nav-label">ÇALIŞMA ALANI</span>
        <button className={section==='all'?'active':''} onClick={() => {setSection('all');setPage('home')}}><Icon>▦</Icon> Tüm projeler <span>{projects.length}</span></button>
        <button className={section==='favorites'?'active':''} onClick={() => {setSection('favorites');setPage('home')}}><Icon>☆</Icon> Favoriler</button>
        <button className={section==='drafts'?'active':''} onClick={() => {setSection('drafts');setPage('home')}}><Icon>◷</Icon> Taslaklar</button>
        <button className={section==='published'?'active':''} onClick={() => {setSection('published');setPage('home')}}><Icon>↗</Icon> Yayınlananlar</button>
        <span className="nav-label nav-spaced">PROJE TİPLERİ</span>
        {PROJECT_TYPES.map((type) => <button key={type.id} className={section===type.id?'active':''} onClick={() => {setSection(type.id);setPage('home')}}><Icon>{type.icon}</Icon> {type.label}</button>)}
      </nav>
      <div className="sidebar-footer"><div className="safety-note"><span>⬡</span><div><strong>Güvenli alan</strong><small>Projeler sandbox içinde çalışır.</small></div></div><button className="theme-switch" onClick={() => setTheme(theme==='dark'?'light':'dark')}><span>{theme==='dark'?'☼':'☾'}</span> {theme==='dark'?'Açık temaya geç':'Koyu temaya geç'}<kbd>{theme==='dark'?'Dark':'Light'}</kbd></button><div className="profile-row"><div className="avatar">MF</div><div><strong>Yerel çalışma alanı</strong><small>Hesap bağlantısı yok</small></div><span className="online-dot"/></div></div>
    </aside>

    <main className="home-main">
      <header className="home-header"><div className="breadcrumb-home">Çalışma alanı <span>/</span> <b>{section==='all'?'Genel Bakış':section==='favorites'?'Favoriler':section==='drafts'?'Taslaklar':section==='published'?'Yayınlananlar':PROJECT_TYPES.find((item)=>item.id===section)?.label}</b></div><div className="header-right"><button className="icon-button" title="Yardım" onClick={() => setImportOpen(true)} title="Proje içe aktar">↑</button><div className="avatar small-avatar">MF</div></div></header>
      <div className="home-content">
        <section className="welcome-section"><div><span className="eyebrow">MİKRO EKOSİSTEMİ · ÜRETİM ALANI</span><h1>Fikirlerini <span>çalışan</span><br className="desktop-break"/> projelere dönüştür.</h1><p>Mini araçlar, widget’lar ve interaktif deneyimler oluştur. Kodla veya hazır şablonlardan başla.</p><div className="welcome-actions"><button className="button-primary large" onClick={() => setCreateOpen(true)}>＋ Yeni proje oluştur</button><button className="button-quiet large" onClick={() => {setSection('all');setQuery('');document.getElementById('template-gallery')?.scrollIntoView({behavior:'smooth'});}}>Şablonları keşfet <span>→</span></button></div></div><div className="hero-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="hero-square square-one">&lt;/&gt;</div><div className="hero-square square-two">✳</div><div className="hero-square square-three">◫</div><div className="hero-core"><div className="core-inner">M<span>F</span></div></div><div className="art-label label-top">BUILD SOMETHING</div><div className="art-label label-bottom">YOUR CREATIVE SPACE</div></div></section>

        <section className="stats-row"><div className="stat-card"><span className="stat-icon purple">▦</span><div><small>Toplam proje</small><strong>{projects.length}</strong></div><span className="stat-caption">yerel kayıt</span></div><div className="stat-card"><span className="stat-icon blue">⌘</span><div><small>Script & Widget</small><strong>{projects.filter((p)=>['script','widget'].includes(p.manifest.type)).length}</strong></div><span className="stat-caption">aktif alanlar</span></div><div className="stat-card"><span className="stat-icon green">◷</span><div><small>Snapshot</small><strong>{projects.reduce((sum,p)=>sum+(p.snapshots?.length||0),0)}</strong></div><span className="stat-caption">kaydedilmiş sürüm</span></div><div className="stat-card safety-stat"><span className="stat-icon teal">⬡</span><div><small>Runtime koruması</small><strong>İzole</strong></div><span className="stat-caption">sandbox iframe</span></div></section>

        <section className="projects-section"><div className="section-heading"><div><span className="eyebrow">ÇALIŞMA ALANIN</span><h2>{section==='all'?'Projelerin':section==='favorites'?'Favorilerin':section==='drafts'?'Taslak projeler':section==='published'?'Yayınlanan projeler':`${PROJECT_TYPES.find((item)=>item.id===section)?.label} projeleri`}</h2><p>Projelerini aç, çalıştır veya düzenlemeye devam et.</p></div><div className="project-controls"><div className="search-box"><span>⌕</span><input placeholder="Proje ara..." value={query} onChange={(event)=>setQuery(event.target.value)}/><kbd>⌘ F</kbd></div><button className="filter-button" onClick={() => setSection('all')}>Filtre <span>⌄</span></button></div></div>
          {visibleProjects.length ? <div className="project-grid">{visibleProjects.map((project) => <ProjectCard key={project.id} project={project} onOpen={() => openProject(project)} onRun={() => openProject(project,true)} onFavorite={() => toggleFavorite(project)} onDuplicate={() => duplicateProject(project)} onDelete={() => deleteProject(project)}/>)}</div> : <div className="empty-projects"><div className="empty-graphic"><span>▣</span><i>＋</i></div><h3>{query?'Eşleşen proje bulunamadı':'Burada henüz bir proje yok'}</h3><p>{query?'Arama terimini değiştirmeyi deneyebilirsin.':'İlk projen için bir şablon seç veya boş bir çalışma alanı oluştur.'}</p><button className="button-primary" onClick={() => setCreateOpen(true)}>＋ İlk projemi oluştur</button></div>}
        </section>

        <section className="template-section" id="template-gallery"><div className="section-heading"><div><span className="eyebrow">HIZLI BAŞLANGIÇ</span><h2>Şablon galerisi</h2><p>Hazır örneklerle başla, ihtiyacına göre düzenle.</p></div><button className="button-quiet" onClick={() => setCreateOpen(true)}>Tüm şablonlar <span>→</span></button></div><div className="template-grid">{TEMPLATES.slice(1,5).map((template) => <button className="template-card" key={template.id} onClick={() => makeProjectAndOpen(template.id)}><span className={`template-icon icon-${template.id}`}>{template.icon}</span><span className="template-title">{template.name}</span><span className="template-description">{template.description}</span><span className="template-link">Şablonu kullan <b>↗</b></span></button>)}</div></section>

        <footer className="home-footer"><span>MIKRO FORGE <b>·</b> MVP 0.1.0</span><span>Yerel geliştirme ortamı <b>·</b> Verilerin bu tarayıcıda saklanır</span></footer>
      </div>
    </main>

    {createOpen && <Modal title="Yeni proje oluştur" subtitle="Bir proje türü seç. Daha sonra dosyalarını ve izinlerini düzenleyebilirsin." onClose={() => setCreateOpen(false)}><div className="create-type-grid">{PROJECT_TYPES.map((type) => <button key={type.id} className={`create-type ${TEMPLATES.find((t)=>t.type===type.id)?.id===selectedTemplate?'selected':''}`} onClick={() => setSelectedTemplate(TEMPLATES.find((t)=>t.type===type.id)?.id || 'blank')}><span>{type.icon}</span><b>{type.label}</b><small>{type.description}</small></button>)}</div><label className="form-label">Proje adı<input placeholder={TEMPLATES.find((item)=>item.id===selectedTemplate)?.name || 'Yeni proje'} value={newName} onChange={(event)=>setNewName(event.target.value)} maxLength={80}/></label><div className="modal-template-list"><span>ŞABLON</span><div>{TEMPLATES.filter((template)=>template.type===TEMPLATES.find((item)=>item.id===selectedTemplate)?.type).map((template)=><button key={template.id} className={selectedTemplate===template.id?'chosen':''} onClick={()=>setSelectedTemplate(template.id)}>{template.icon} {template.name}</button>)}</div></div><div className="modal-footer"><button className="button-quiet" onClick={()=>setCreateOpen(false)}>Vazgeç</button><button className="button-primary" onClick={()=>makeProjectAndOpen(selectedTemplate,newName)}>Projeyi oluştur <span>→</span></button></div></Modal>}
    {importOpen && <Modal title="Proje içe aktar" subtitle="Daha önce dışa aktarılan .mforge.json dosyasını seç." onClose={()=>setImportOpen(false)}><div className="import-drop" onClick={()=>importRef.current?.click()}><span>↑</span><b>Dosya seçmek için tıkla</b><small>JSON · En fazla 5 MB</small></div><input ref={importRef} type="file" accept=".json,.mforge.json,application/json" hidden onChange={(event)=>importProjectFile(event.target.files?.[0])}/></Modal>}
    {toast && <div className="toast"><span>✓</span>{toast}</div>}
  </div>;
}

function ProjectCard({ project, onOpen, onRun, onFavorite, onDuplicate, onDelete }) {
  const [menuOpen, setMenuOpen] = useState(false);
  return <article className="project-card"><div className="project-card-top"><div className={`card-type-icon type-${project.manifest.type}`}>{project.manifest.icon || '▣'}</div><div className="project-card-actions"><button className={`icon-button favorite-button ${project.favorite?'favorited':''}`} title="Favori" onClick={onFavorite}>{project.favorite?'★':'☆'}</button><div className="menu-wrap"><button className="icon-button" title="Diğer işlemler" onClick={()=>setMenuOpen(!menuOpen)}>···</button>{menuOpen&&<><button className="menu-dismiss" aria-label="Menüyü kapat" onClick={()=>setMenuOpen(false)}/><div className="project-menu"><button onClick={()=>{onDuplicate();setMenuOpen(false)}}>Kopyala</button><button className="danger-menu" onClick={()=>{onDelete();setMenuOpen(false)}}>Sil</button></div></>}</div></div></div><button className="project-card-body" onClick={onOpen}><div className="project-type-label">{PROJECT_TYPES.find((item)=>item.id===project.manifest.type)?.label || project.manifest.type}</div><h3>{project.manifest.name}</h3><p>{project.manifest.description}</p></button><div className="project-card-footer"><div><span className={`status-pill ${project.manifest.status}`}>{project.manifest.status==='draft'?'Taslak':project.manifest.status==='published'?'Yayınlandı':'Test'}</span><small>v{project.manifest.version} · {formatDate(project.manifest.updatedAt)}</small></div><button className="run-card-button" title="Çalıştır" onClick={onRun}>▶</button><button className="open-card-button" onClick={onOpen}>Düzenle <span>↗</span></button></div></article>;
}

function Modal({ title, subtitle, children, onClose }) {
  useEffect(() => { const onKey=(event)=>{if(event.key==='Escape')onClose()};window.addEventListener('keydown',onKey);return()=>window.removeEventListener('keydown',onKey); }, [onClose]);
  return <div className="modal-backdrop" onMouseDown={(event)=>{if(event.target===event.currentTarget)onClose()}}><section className="modal-card"><div className="modal-heading"><div><h2>{title}</h2><p>{subtitle}</p></div><button className="icon-button" onClick={onClose} aria-label="Kapat">×</button></div>{children}</section></div>;
}

export default App;
