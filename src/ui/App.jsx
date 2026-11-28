import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  createProject, createSnapshot, makeRuntimeDocument, PERMISSIONS, PROJECT_TYPES, projectTone,
  sanitizeImportedProject, STATUSES, TEMPLATES,
} from '../core/project.js';
import { BrandMark, EmptyArt, HeroArt, Icon } from './icons.jsx';
import {
  ActionMenu, CodeEditor, ConfirmDialog, formatDate, IconButton, Kbd, Modal, ProjectCard, Segmented,
  statusLabel, Switch, TemplateCard, Toast, typeLabel, TypeTile,
} from './components.jsx';
import { escapeHtml, languageOf, LANGUAGE_LABELS } from './highlight.js';

const STORAGE_KEY = 'mikro-forge.projects.v1';
const THEME_KEY = 'mikro-forge.theme.v1';
const EDITOR_SIZE_KEY = 'mikro-forge.editor-size.v1';
const CHANNEL = 'mikro-forge-runtime';

const SECTIONS = [
  { id: 'all', label: 'Tüm projeler', icon: 'grid' },
  { id: 'favorites', label: 'Favoriler', icon: 'star' },
  { id: 'drafts', label: 'Taslaklar', icon: 'pencil' },
  { id: 'published', label: 'Yayında', icon: 'arrow-up-right' },
];
const THEME_OPTIONS = [
  { value: 'system', label: 'Sistem', icon: 'monitor' },
  { value: 'light', label: 'Açık', icon: 'sun' },
  { value: 'dark', label: 'Koyu', icon: 'moon' },
];
const VIEWPORTS = [
  { value: 'desktop', label: 'Masaüstü', icon: 'monitor', hideLabel: true },
  { value: 'tablet', label: 'Tablet', icon: 'tablet', hideLabel: true },
  { value: 'mobile', label: 'Mobil', icon: 'smartphone', hideLabel: true },
];
const SORTS = [
  { value: 'updated', label: 'Son güncellenen' },
  { value: 'created', label: 'Oluşturulma' },
  { value: 'name', label: 'Ada göre' },
];
const VISUAL_TYPES = [
  { type: 'heading', label: 'Başlık', icon: 'heading', sample: 'Yeni başlık' },
  { type: 'text', label: 'Metin', icon: 'text', sample: 'Yeni metin' },
  { type: 'button', label: 'Buton', icon: 'button', sample: 'Buton' },
  { type: 'card', label: 'Kart', icon: 'card', sample: 'Bilgi kartı içeriği' },
];

/* ---------- Yardımcılar ---------- */

function readProjects() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.filter((project) => project?.manifest?.id && project?.files) : [];
  } catch { return []; }
}
function readStored(key, fallback) {
  try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
}
function writeStored(key, value) {
  try { localStorage.setItem(key, value); } catch { /* özel pencere / dolu depolama */ }
}
function downloadText(filename, text, type = 'application/json') {
  const blob = new Blob([text], { type });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url; anchor.download = filename; anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function slugify(value) {
  return String(value).toLowerCase().replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ı/g, 'i').replace(/ö/g, 'o').replace(/ş/g, 's').replace(/ü/g, 'u').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'forge-projesi';
}
function fileKind(name) {
  const lang = languageOf(name);
  return lang === 'text' ? 'js' : lang;
}
function sectionTitle(section) {
  return SECTIONS.find((item) => item.id === section)?.label || `${typeLabel(section)} projeleri`;
}
function sectionOfCount(projects, id) {
  if (id === 'all') return projects.length;
  if (id === 'favorites') return projects.filter((project) => project.favorite).length;
  if (id === 'drafts') return projects.filter((project) => project.manifest.status === 'draft').length;
  if (id === 'published') return projects.filter((project) => project.manifest.status === 'published').length;
  return projects.filter((project) => project.manifest.type === id).length;
}

function App() {
  const [projects, setProjects] = useState(readProjects);
  const [saveState, setSaveState] = useState('saved');
  const [activeProjectId, setActiveProjectId] = useState(null);
  const [page, setPage] = useState('home');
  const [section, setSection] = useState('all');
  const [homeView, setHomeView] = useState('projects');
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('updated');
  const [templateCategory, setTemplateCategory] = useState('all');

  const [themePref, setThemePref] = useState(() => { const stored = readStored(THEME_KEY, 'system'); return ['system', 'light', 'dark'].includes(stored) ? stored : 'system'; });
  const [systemDark, setSystemDark] = useState(() => (typeof matchMedia === 'function' ? matchMedia('(prefers-color-scheme: dark)').matches : true));
  const [editorSize, setEditorSize] = useState(() => Math.min(18, Math.max(12, Number(readStored(EDITOR_SIZE_KEY, '13')) || 13)));
  const [toast, setToast] = useState(null);

  const [createOpen, setCreateOpen] = useState(false);
  const [importOpen, setImportOpen] = useState(false);
  const [appSettingsOpen, setAppSettingsOpen] = useState(false);
  const [projectSettingsOpen, setProjectSettingsOpen] = useState(false);
  const [permissionOpen, setPermissionOpen] = useState(false);
  const [newFileOpen, setNewFileOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [confirm, setConfirm] = useState(null);
  const [createType, setCreateType] = useState('mini-app');
  const [selectedTemplate, setSelectedTemplate] = useState('blank');
  const [newName, setNewName] = useState('');
  const [newFileName, setNewFileName] = useState('');
  const [pendingPermissions, setPendingPermissions] = useState([]);

  const [panel, setPanel] = useState('edit');
  const [fileTab, setFileTab] = useState('index.html');
  const [showVisual, setShowVisual] = useState(false);
  const [selectedVisualId, setSelectedVisualId] = useState(null);
  const [runtimeActive, setRuntimeActive] = useState(false);
  const [runRevision, setRunRevision] = useState(0);
  const [renderFiles, setRenderFiles] = useState(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [runtimeLogs, setRuntimeLogs] = useState([]);
  const [viewport, setViewport] = useState('desktop');
  const [consoleOpen, setConsoleOpen] = useState(() => typeof window === 'undefined' || window.innerWidth >= 900);

  const frameRef = useRef(null);
  const importRef = useRef(null);
  const searchRef = useRef(null);
  const runtimeProjectRef = useRef(null);
  const actionsRef = useRef({});
  const pushedRef = useRef(false);

  const resolvedTheme = themePref === 'system' ? (systemDark ? 'dark' : 'light') : themePref;
  const themeRef = useRef(resolvedTheme);
  themeRef.current = resolvedTheme;

  const activeProject = projects.find((project) => project.id === activeProjectId) || null;
  runtimeProjectRef.current = activeProject;

  const notify = useCallback((message, tone = 'success') => setToast({ id: Date.now() + Math.random(), message, tone }), []);

  /* ---------- Kalıcılık ve tema ---------- */

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(projects)); setSaveState('saved'); }
    catch { setSaveState('error'); notify('Depolama alanı dolu olabilir. Projeyi dışa aktararak yedekle.', 'error'); }
  }, [projects, notify]);

  useEffect(() => {
    if (typeof matchMedia !== 'function') return undefined;
    const query = matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event) => setSystemDark(event.matches);
    query.addEventListener?.('change', onChange);
    return () => query.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = resolvedTheme;
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', resolvedTheme === 'dark' ? '#0b0b0d' : '#f5f5f7');
    writeStored(THEME_KEY, themePref);
    frameRef.current?.contentWindow?.postMessage({ channel: CHANNEL, kind: 'theme', theme: resolvedTheme }, '*');
  }, [resolvedTheme, themePref]);

  useEffect(() => { writeStored(EDITOR_SIZE_KEY, String(editorSize)); }, [editorSize]);

  useEffect(() => {
    if (!toast) return undefined;
    const id = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(id);
  }, [toast]);

  /* ---------- Projeler ---------- */

  const visibleProjects = useMemo(() => {
    const needle = query.trim().toLowerCase();
    const matchesSection = (project) => {
      if (section === 'all') return true;
      if (section === 'favorites') return Boolean(project.favorite);
      if (section === 'drafts') return project.manifest.status === 'draft';
      if (section === 'published') return project.manifest.status === 'published';
      return project.manifest.type === section;
    };
    const list = projects.filter((project) => matchesSection(project)
      && (!needle || `${project.manifest.name} ${project.manifest.description} ${typeLabel(project.manifest.type)}`.toLowerCase().includes(needle)));
    const byDate = (key) => (a, b) => String(b.manifest[key]).localeCompare(String(a.manifest[key]));
    if (sort === 'name') return [...list].sort((a, b) => a.manifest.name.localeCompare(b.manifest.name, 'tr'));
    return [...list].sort(byDate(sort === 'created' ? 'createdAt' : 'updatedAt'));
  }, [projects, section, query, sort]);

  const updateProject = useCallback((id, updater) => {
    setProjects((current) => current.map((project) => {
      if (project.id !== id) return project;
      const next = typeof updater === 'function' ? updater(project) : { ...project, ...updater };
      return { ...next, manifest: { ...next.manifest, updatedAt: new Date().toISOString() } };
    }));
  }, []);

  const resetRuntime = () => { setRuntimeActive(false); setRuntimeLogs([]); setRenderFiles(null); };

  const showEditor = (project, { run = false } = {}) => {
    setActiveProjectId(project.id);
    setShowVisual(false);
    setSelectedVisualId(null);
    setFileTab(project.manifest.entry || 'index.html');
    setPanel(run ? 'preview' : 'edit');
    setRuntimeLogs([]);
    setPage('editor');
    if (!pushedRef.current) { window.history.pushState({ mf: 'editor' }, ''); pushedRef.current = true; }
    window.scrollTo?.(0, 0);
    if (run) { setRenderFiles(project.files); setRuntimeActive(true); setRunRevision((value) => value + 1); }
    else { setRuntimeActive(false); setRenderFiles(null); }
  };

  const doHome = useCallback(() => { setPage('home'); setRuntimeActive(false); setRenderFiles(null); pushedRef.current = false; }, []);
  const goHome = () => { if (pushedRef.current) window.history.back(); else doHome(); };
  useEffect(() => {
    const onPop = () => { if (pushedRef.current) doHome(); };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [doHome]);

  const openCreate = (templateId = 'blank') => {
    const template = TEMPLATES.find((item) => item.id === templateId) || TEMPLATES[0];
    setCreateType(template.type);
    setSelectedTemplate(template.id);
    setNewName('');
    setCreateOpen(true);
  };
  const makeProjectAndOpen = (templateId, name) => {
    const project = createProject(templateId, name);
    setProjects((current) => [project, ...current]);
    setCreateOpen(false);
    showEditor(project);
    setPanel('edit');
    notify(`“${project.manifest.name}” oluşturuldu.`);
  };

  const runProject = () => {
    if (!activeProject) return;
    setRuntimeLogs([]);
    setRenderFiles(previewFiles);
    setRuntimeActive(true);
    setRunRevision((value) => value + 1);
    setPanel('preview');
  };
  const stopProject = () => { setRuntimeActive(false); notify('Önizleme durduruldu.', 'info'); };

  const addLog = (level, message) => {
    setRuntimeLogs((current) => [...current.slice(-149), {
      id: `${Date.now()}-${Math.random()}`, level, message: String(message).slice(0, 2000), time: new Date().toLocaleTimeString('tr-TR'),
    }]);
  };

  useEffect(() => {
    const onMessage = (event) => {
      const frame = frameRef.current;
      const currentProject = runtimeProjectRef.current;
      if (!frame?.contentWindow || event.source !== frame.contentWindow || !currentProject) return;
      const data = event.data;
      if (!data || data.channel !== CHANNEL || data.projectId !== currentProject.id || typeof data.kind !== 'string') return;
      if (data.kind === 'ready') {
        addLog('success', 'Çalışma ortamı hazır.');
        event.source.postMessage({ channel: CHANNEL, kind: 'theme', theme: themeRef.current }, '*');
      }
      if (data.kind === 'log') addLog(['error', 'warn', 'info'].includes(data.payload?.level) ? data.payload.level : 'log', data.payload?.message || '');
      if (data.kind === 'toast') notify(String(data.payload?.message || '').slice(0, 180), 'info');
      if (data.kind === 'api') {
        const { id, method, args = {} } = data.payload || {};
        const respond = (ok, value, error) => event.source.postMessage({ channel: CHANNEL, kind: 'response', id, ok, value, error }, '*');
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
          if (serialized === undefined) { respond(false, null, 'Değer JSON olarak saklanamıyor.'); return; }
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
  }, [updateProject, notify]);

  /* ---------- Dosyalar ---------- */

  const changeFile = (name, value) => updateProject(activeProject.id, (project) => ({ ...project, files: { ...project.files, [name]: value } }));
  const addFile = () => {
    const name = newFileName.trim().replace(/^\/+/, '');
    if (!/^[\w.-]+$/.test(name) || !name.includes('.') || name.startsWith('.')) { notify('Dosya adı uzantı içermeli; ör. helper.js', 'error'); return; }
    if (activeProject.files[name] !== undefined) { notify('Bu adla bir dosya zaten var.', 'error'); return; }
    if (Object.keys(activeProject.files).length >= 80) { notify('Bir projede en fazla 80 dosya olabilir.', 'error'); return; }
    changeFile(name, name.endsWith('.css') ? '/* Stil dosyan */\n' : name.endsWith('.json') ? '{\n  \n}\n' : name.endsWith('.html') ? '<!-- Yeni dosya -->\n' : '// Yeni dosya\n');
    setFileTab(name); setShowVisual(false); setNewFileName(''); setNewFileOpen(false);
  };
  const askDeleteFile = (name) => setConfirm({
    title: 'Dosya silinsin mi?', message: `“${name}” bu projeden kalıcı olarak kaldırılacak.`, confirmLabel: 'Dosyayı sil', danger: true,
    onConfirm: () => {
      updateProject(activeProject.id, (project) => { const files = { ...project.files }; delete files[name]; return { ...project, files }; });
      if (fileTab === name) setFileTab(activeProject.manifest.entry || 'index.html');
      notify('Dosya silindi.');
    },
  });

  const exportProject = (project) => {
    downloadText(`${slugify(project.manifest.name)}.mforge.json`, JSON.stringify(project, null, 2));
    notify('Proje dışa aktarıldı.');
  };
  const importProjectFile = async (file) => {
    try {
      if (!file) return;
      if (file.size > 5_000_000) throw new Error('Dosya en fazla 5 MB olabilir.');
      const imported = sanitizeImportedProject(JSON.parse(await file.text()));
      let next = imported;
      if (projects.some((project) => project.id === imported.id)) {
        const replacement = createProject('blank', `${imported.manifest.name} kopyası`);
        next = { ...imported, id: replacement.id, manifest: { ...imported.manifest, id: replacement.id, name: `${imported.manifest.name} kopyası`.slice(0, 80), createdAt: new Date().toISOString() } };
      }
      setProjects((current) => [next, ...current]);
      setImportOpen(false);
      showEditor(next);
      notify('Proje içe aktarıldı.');
    } catch (error) { notify(`İçe aktarma başarısız: ${error.message}`, 'error'); }
    if (importRef.current) importRef.current.value = '';
  };

  const takeSnapshot = () => {
    if (!activeProject) return;
    updateProject(activeProject.id, (project) => {
      const snap = createSnapshot(project);
      const [major, minor, patch] = project.manifest.version.split('.').map(Number);
      return { ...project, snapshots: [...(project.snapshots || []).slice(-19), snap], manifest: { ...project.manifest, version: `${major}.${minor}.${patch + 1}` } };
    });
    notify('Anlık görüntü kaydedildi.');
  };
  const restoreSnapshot = (snapshotId) => {
    const snapshot = activeProject?.snapshots?.find((item) => item.id === snapshotId);
    if (!snapshot) return;
    updateProject(activeProject.id, (project) => ({ ...project, files: structuredClone(snapshot.files), manifest: { ...project.manifest, version: snapshot.version } }));
    setFileTab(activeProject.manifest.entry || 'index.html'); setRuntimeActive(false); notify(`v${snapshot.version} geri yüklendi.`);
  };
  const toggleFavorite = (project) => updateProject(project.id, { favorite: !project.favorite });
  const duplicateProject = (project) => {
    const copy = createProject('blank', `${project.manifest.name} kopyası`);
    const now = new Date().toISOString();
    const cloned = { ...structuredClone(project), id: copy.id, manifest: { ...project.manifest, id: copy.id, name: `${project.manifest.name} kopyası`.slice(0, 80), createdAt: now, updatedAt: now, status: 'draft' }, snapshots: [], favorite: false };
    setProjects((current) => [cloned, ...current]);
    notify('Proje kopyalandı.');
  };
  const askDeleteProject = (project) => setConfirm({
    title: 'Proje silinsin mi?', message: `“${project.manifest.name}” ve tüm dosyaları bu tarayıcıdan kalıcı olarak silinecek. Önce dışa aktarmak isteyebilirsin.`, confirmLabel: 'Projeyi sil', danger: true,
    onConfirm: () => {
      setProjects((current) => current.filter((item) => item.id !== project.id));
      if (activeProjectId === project.id) { setProjectSettingsOpen(false); setActiveProjectId(null); goHome(); }
      notify('Proje silindi.');
    },
  });

  /* ---------- Önizleme ---------- */

  const previewFiles = useMemo(() => {
    if (!activeProject) return {};
    const visual = activeProject.visualTree || [];
    if (!visual.length) return activeProject.files;
    const box = 'border:1px solid color-mix(in srgb,currentColor 16%,transparent);background:color-mix(in srgb,currentColor 5%,transparent)';
    const html = visual.map((item) => {
      const text = escapeHtml(item.content || 'Bileşen');
      if (item.type === 'heading') return `<section style="padding:12px 0"><h2>${text}</h2></section>`;
      if (item.type === 'button') return `<section style="padding:8px 0"><button type="button">${text}</button></section>`;
      if (item.type === 'card') return `<article style="padding:18px;margin:10px 0;${box};border-radius:14px">${text}</article>`;
      return `<p>${text}</p>`;
    }).join('');
    return { ...activeProject.files, 'index.html': `${activeProject.files['index.html']}\n<section id="forge-visual-components">${html}</section>` };
  }, [activeProject?.files, activeProject?.visualTree]); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    if (!runtimeActive || !autoRefresh) return undefined;
    const id = window.setTimeout(() => setRenderFiles(previewFiles), 450);
    return () => window.clearTimeout(id);
  }, [previewFiles, runtimeActive, autoRefresh]);

  const runtimeSrcDoc = useMemo(
    () => (runtimeActive && activeProject && renderFiles ? makeRuntimeDocument(renderFiles, activeProject.id, { theme: themeRef.current }) : ''),
    [runtimeActive, activeProject?.id, renderFiles, runRevision], // eslint-disable-line react-hooks/exhaustive-deps
  );

  /* ---------- Görsel oluşturucu ---------- */

  const visualTree = activeProject?.visualTree || [];
  const selectedVisual = visualTree.find((item) => item.id === selectedVisualId) || null;
  const addVisual = (spec) => {
    const item = { id: `node_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`, type: spec.type, content: spec.sample };
    updateProject(activeProject.id, (project) => ({ ...project, visualTree: [...(project.visualTree || []), item] }));
    setSelectedVisualId(item.id);
  };
  const updateVisual = (id, content) => updateProject(activeProject.id, (project) => ({ ...project, visualTree: (project.visualTree || []).map((item) => (item.id === id ? { ...item, content } : item)) }));
  const removeVisual = (id) => { updateProject(activeProject.id, (project) => ({ ...project, visualTree: (project.visualTree || []).filter((item) => item.id !== id) })); setSelectedVisualId(null); };
  const moveVisual = (id, delta) => updateProject(activeProject.id, (project) => {
    const list = [...(project.visualTree || [])];
    const from = list.findIndex((item) => item.id === id);
    const to = from + delta;
    if (from < 0 || to < 0 || to >= list.length) return project;
    [list[from], list[to]] = [list[to], list[from]];
    return { ...project, visualTree: list };
  });

  const savePermissions = () => {
    updateProject(activeProject.id, (project) => ({ ...project, manifest: { ...project.manifest, permissions: pendingPermissions } }));
    setPermissionOpen(false); setRuntimeActive(false); notify('İzinler güncellendi. Önizlemeyi yeniden çalıştır.');
  };
  const openPermissions = () => { setPendingPermissions([...(activeProject.manifest.permissions || [])]); setPermissionOpen(true); };

  /* ---------- Kısayollar ---------- */

  actionsRef.current = { openCreate, runProject, page, notify, closeMore: () => setMoreOpen(false) };
  useEffect(() => {
    const onKey = (event) => {
      const mod = event.metaKey || event.ctrlKey;
      const { page: currentPage, openCreate: create, runProject: run, notify: say } = actionsRef.current;
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(event.target?.tagName || '');
      if (currentPage === 'home') {
        if (mod && event.key.toLowerCase() === 'k') { event.preventDefault(); create(); }
        else if (event.key === '/' && !typing && !mod) { event.preventDefault(); searchRef.current?.focus(); }
      } else if (currentPage === 'editor') {
        if (mod && event.key.toLowerCase() === 's') { event.preventDefault(); say('Değişiklikler otomatik kaydedildi.', 'info'); }
        else if (mod && event.key === 'Enter') { event.preventDefault(); run(); }
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  /* ---------- Ortak parçalar ---------- */

  const saveLabel = saveState === 'error' ? 'Kaydedilemedi' : 'Kaydedildi';
  const modals = (
    <>
      {createOpen && (
        <Modal
          title="Yeni proje" subtitle="Bir tür ve şablon seç. Dosyaları ve izinleri sonradan düzenleyebilirsin." size="lg" onClose={() => setCreateOpen(false)}
          footer={<>
            <button type="button" className="btn btn-secondary" onClick={() => setCreateOpen(false)}>Vazgeç</button>
            <button type="button" className="btn btn-primary" onClick={() => makeProjectAndOpen(selectedTemplate, newName)}>Projeyi oluştur<Icon name="arrow-right" size={15} /></button>
          </>}
        >
          <div className="type-grid" role="radiogroup" aria-label="Proje türü">
            {PROJECT_TYPES.map((type) => (
              <button
                key={type.id} type="button" role="radio" aria-checked={createType === type.id} className={`type-option ${createType === type.id ? 'selected' : ''}`}
                onClick={() => { setCreateType(type.id); setSelectedTemplate(TEMPLATES.find((item) => item.type === type.id)?.id || 'blank'); }}
              >
                <span className={`tile tile-md tone-${type.tone}`}><Icon name={type.icon} size={19} /></span>
                <strong>{type.label}</strong>
                <small>{type.description}</small>
              </button>
            ))}
          </div>
          <label className="field">
            <span>Proje adı</span>
            <input data-autofocus maxLength={80} placeholder={TEMPLATES.find((item) => item.id === selectedTemplate)?.name || 'Yeni proje'} value={newName} onChange={(event) => setNewName(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter') makeProjectAndOpen(selectedTemplate, newName); }} />
          </label>
          <div className="field"><span>Şablon</span>
            <div className="template-pick" role="radiogroup" aria-label="Şablon">
              {TEMPLATES.filter((item) => item.type === createType).map((template) => (
                <button key={template.id} type="button" role="radio" aria-checked={selectedTemplate === template.id} className={selectedTemplate === template.id ? 'selected' : ''} onClick={() => setSelectedTemplate(template.id)}>
                  <Icon name={template.icon} size={18} />
                  <span><strong>{template.name}</strong><small>{template.description}</small></span>
                  <Icon name="check" size={17} className="tick" />
                </button>
              ))}
            </div>
          </div>
        </Modal>
      )}

      {importOpen && (
        <Modal title="Projeyi içe aktar" subtitle="Daha önce dışa aktardığın .mforge.json dosyasını seç." size="sm" onClose={() => setImportOpen(false)}>
          <button
            type="button" className="dropzone" data-autofocus onClick={() => importRef.current?.click()}
            onDragOver={(event) => event.preventDefault()}
            onDrop={(event) => { event.preventDefault(); importProjectFile(event.dataTransfer.files?.[0]); }}
          >
            <Icon name="upload" size={26} /><strong>Dosya seç veya buraya bırak</strong><small>JSON · en fazla 5 MB</small>
          </button>
          <input ref={importRef} type="file" accept=".json,.mforge.json,application/json" hidden onChange={(event) => importProjectFile(event.target.files?.[0])} />
        </Modal>
      )}

      {appSettingsOpen && (
        <Modal title="Ayarlar" subtitle="Görünüm, editör ve yerel depolama." onClose={() => setAppSettingsOpen(false)} footer={<button type="button" className="btn btn-primary" onClick={() => setAppSettingsOpen(false)}>Tamam</button>}>
          <div className="setting-group">
            <div className="setting-row"><div><strong>Tema</strong><small>Sistem seçeneği cihazının görünümünü izler.</small></div><Segmented label="Tema" value={themePref} onChange={setThemePref} options={THEME_OPTIONS} /></div>
            <div className="setting-row"><div><strong>Editör yazı boyutu</strong><small>Mobil cihazlarda en az 16 px kullanılır.</small></div>
              <div className="stepper"><IconButton icon="minus" label="Yazıyı küçült" disabled={editorSize <= 12} onClick={() => setEditorSize((v) => Math.max(12, v - 1))} /><output aria-live="polite">{editorSize} px</output><IconButton icon="plus" label="Yazıyı büyüt" disabled={editorSize >= 18} onClick={() => setEditorSize((v) => Math.min(18, v + 1))} /></div>
            </div>
            <StorageRow projects={projects} />
          </div>
          <h3 className="group-title">Klavye kısayolları</h3>
          <dl className="shortcut-list">
            <div><dt>Yeni proje</dt><dd><Kbd keys={['mod', 'K']} /></dd></div>
            <div><dt>Projelerde ara</dt><dd><Kbd keys={['/']} /></dd></div>
            <div><dt>Önizlemeyi çalıştır</dt><dd><Kbd keys={['mod', 'Enter']} /></dd></div>
            <div><dt>Kaydet</dt><dd><Kbd keys={['mod', 'S']} /></dd></div>
            <div><dt>Girintile / geri al</dt><dd><Kbd keys={['Tab']} /><Kbd keys={['Shift', 'Tab']} /></dd></div>
          </dl>
          <p className="muted-text small-print">Mikro Forge MVP 0.2.0 · Veriler yalnızca bu tarayıcıda saklanır.</p>
        </Modal>
      )}

      {permissionOpen && activeProject && (
        <Modal title="Proje izinleri" subtitle="İzinler yalnızca bu proje için geçerlidir. Kaydedince önizleme durdurulur." onClose={() => setPermissionOpen(false)} footer={<>
          <button type="button" className="btn btn-secondary" onClick={() => setPermissionOpen(false)}>Vazgeç</button>
          <button type="button" className="btn btn-primary" onClick={savePermissions}>İzinleri kaydet</button>
        </>}>
          <div className="setting-group">
            {PERMISSIONS.map((permission) => {
              const locked = permission.id === 'network';
              return (
                <div className="setting-row permission" key={permission.id}>
                  <span className="tile tile-sm tone-blue"><Icon name={permission.icon} size={16} /></span>
                  <div><strong>{permission.label}{locked && <span className="pill pill-testing">MVP&apos;de kapalı</span>}</strong><small>{permission.detail}</small></div>
                  <Switch label={permission.label} disabled={locked} checked={pendingPermissions.includes(permission.id)} onChange={(on) => setPendingPermissions((current) => (on ? [...current, permission.id] : current.filter((item) => item !== permission.id)))} />
                </div>
              );
            })}
          </div>
        </Modal>
      )}

      {projectSettingsOpen && activeProject && (
        <Modal title="Proje ayarları" subtitle="Ad, açıklama, durum ve sürüm geçmişi." onClose={() => setProjectSettingsOpen(false)} footer={<>
          <button type="button" className="btn btn-danger-quiet" onClick={() => askDeleteProject(activeProject)}><Icon name="trash" size={15} />Projeyi sil</button>
          <span className="spacer" />
          <button type="button" className="btn btn-primary" onClick={() => setProjectSettingsOpen(false)}>Tamam</button>
        </>}>
          <label className="field"><span>Proje adı</span>
            <input data-autofocus value={activeProject.manifest.name} maxLength={80} onChange={(event) => updateProject(activeProject.id, (project) => ({ ...project, manifest: { ...project.manifest, name: event.target.value } }))} onBlur={(event) => { if (!event.target.value.trim()) updateProject(activeProject.id, (project) => ({ ...project, manifest: { ...project.manifest, name: 'Adsız proje' } })); }} />
          </label>
          <label className="field"><span>Açıklama</span>
            <textarea rows={3} maxLength={300} value={activeProject.manifest.description} onChange={(event) => updateProject(activeProject.id, (project) => ({ ...project, manifest: { ...project.manifest, description: event.target.value } }))} />
          </label>
          <div className="field"><span>Durum</span>
            <Segmented label="Proje durumu" value={activeProject.manifest.status} options={STATUSES.map((item) => ({ value: item.id, label: item.label }))} onChange={(status) => updateProject(activeProject.id, (project) => ({ ...project, manifest: { ...project.manifest, status } }))} />
          </div>
          <dl className="meta-grid">
            <div><dt>Tür</dt><dd>{typeLabel(activeProject.manifest.type)}</dd></div>
            <div><dt>Sürüm</dt><dd>v{activeProject.manifest.version}</dd></div>
            <div><dt>Oluşturulma</dt><dd>{formatDate(activeProject.manifest.createdAt)}</dd></div>
            <div><dt>Güncelleme</dt><dd>{formatDate(activeProject.manifest.updatedAt)}</dd></div>
          </dl>
          <div className="group-head"><h3 className="group-title">Sürüm geçmişi</h3><button type="button" className="btn btn-secondary btn-sm" onClick={takeSnapshot}><Icon name="history" size={14} />Anlık görüntü al</button></div>
          {activeProject.snapshots?.length ? (
            <div className="setting-group">{[...activeProject.snapshots].reverse().map((snap) => (
              <div className="setting-row" key={snap.id}><div><strong>v{snap.version}</strong><small>{formatDate(snap.createdAt)} · {Object.keys(snap.files).length} dosya</small></div><button type="button" className="btn btn-secondary btn-sm" onClick={() => restoreSnapshot(snap.id)}>Geri yükle</button></div>
            ))}</div>
          ) : <p className="muted-text">Henüz anlık görüntü yok.</p>}
        </Modal>
      )}

      {newFileOpen && activeProject && (
        <Modal title="Yeni dosya" subtitle="Projene yeni bir kaynak dosyası ekle." size="sm" onClose={() => setNewFileOpen(false)} footer={<>
          <button type="button" className="btn btn-secondary" onClick={() => setNewFileOpen(false)}>Vazgeç</button>
          <button type="button" className="btn btn-primary" onClick={addFile}>Dosya ekle</button>
        </>}>
          <label className="field"><span>Dosya adı</span>
            <input data-autofocus placeholder="helper.js" value={newFileName} onChange={(event) => setNewFileName(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && addFile()} autoCapitalize="off" autoCorrect="off" spellCheck={false} />
            <small>.html, .css, .js veya .json uzantısı kullan.</small>
          </label>
        </Modal>
      )}

      {moreOpen && activeProject && (
        <Modal title="Proje işlemleri" subtitle={activeProject.manifest.name} size="sm" onClose={() => setMoreOpen(false)}>
          <div className="action-list">
            <button type="button" onClick={() => { setMoreOpen(false); takeSnapshot(); }}><Icon name="history" size={18} />Anlık görüntü al</button>
            <button type="button" onClick={() => { setMoreOpen(false); openPermissions(); }}><Icon name="shield" size={18} />İzinler</button>
            <button type="button" onClick={() => { setMoreOpen(false); exportProject(activeProject); }}><Icon name="download" size={18} />Dışa aktar</button>
            <button type="button" onClick={() => { setMoreOpen(false); setProjectSettingsOpen(true); }}><Icon name="settings" size={18} />Proje ayarları</button>
            <button type="button" onClick={() => { setMoreOpen(false); setAppSettingsOpen(true); }}><Icon name="sun" size={18} />Uygulama ayarları</button>
          </div>
        </Modal>
      )}

      {confirm && <ConfirmDialog {...confirm} onClose={() => setConfirm(null)} />}
      <Toast toast={toast} />
    </>
  );

  /* ============================ EDİTÖR ============================ */

  if (page === 'editor' && activeProject) {
    const manifest = activeProject.manifest;
    const entry = manifest.entry || 'index.html';
    const current = activeProject.files[fileTab] ?? '';
    const language = languageOf(fileTab);
    const fileNames = Object.keys(activeProject.files);
    const panelTabs = [{ value: 'edit', label: 'Kod', icon: 'code' }, { value: 'preview', label: 'Önizleme', icon: 'eye' }];

    return (
      <div className="app editor-app" data-panel={panel}>
        <header className="topbar editor-topbar">
          <button type="button" className="back-button" onClick={goHome} aria-label="Projelere dön"><Icon name="chevron-left" size={20} /><span>Projeler</span></button>
          <button type="button" className="project-title" onClick={() => setProjectSettingsOpen(true)} title="Proje ayarlarını aç">
            <TypeTile manifest={manifest} size="sm" />
            <span><strong>{manifest.name}</strong><small>{typeLabel(manifest.type)} · v{manifest.version}</small></span>
          </button>
          <Segmented className="panel-switch" role="tablist" label="Panel" value={panel} onChange={setPanel} options={panelTabs} />
          <div className="topbar-actions">
            <span className={`save-state ${saveState}`}><i />{saveLabel}</span>
            <div className="desktop-only actions-group">
              <IconButton icon="history" label="Anlık görüntü al" onClick={takeSnapshot} />
              <IconButton icon="shield" label="İzinler" onClick={openPermissions} />
              <IconButton icon="download" label="Dışa aktar" onClick={() => exportProject(activeProject)} />
              <IconButton icon="settings" label="Proje ayarları" onClick={() => setProjectSettingsOpen(true)} />
            </div>
            <IconButton className="compact-only" icon="dots" label="Proje işlemleri" onClick={() => setMoreOpen(true)} />
            {runtimeActive
              ? <button type="button" className="btn btn-danger" onClick={stopProject}><Icon name="stop" size={14} /><span>Durdur</span></button>
              : <button type="button" className="btn btn-primary" onClick={runProject} title="Çalıştır"><Icon name="play" size={14} /><span>Çalıştır</span><Kbd keys={['mod', 'Enter']} /></button>}
          </div>
        </header>

        <div className="editor-grid">
          <aside className="file-sidebar" aria-label="Proje dosyaları">
            <div className="panel-head"><span>Dosyalar</span><IconButton icon="file-plus" label="Yeni dosya" size={17} onClick={() => setNewFileOpen(true)} /></div>
            <ul className="file-list">
              {fileNames.map((name) => (
                <li key={name} className={`file-row ${!showVisual && fileTab === name ? 'selected' : ''}`}>
                  <button type="button" className="file-open" onClick={() => { setFileTab(name); setShowVisual(false); }}>
                    <Icon name="file" size={16} className={`kind-${fileKind(name)}`} /><span>{name}</span>
                  </button>
                  {name !== entry && <IconButton className="file-del" icon="trash" size={14} label={`${name} dosyasını sil`} onClick={() => askDeleteFile(name)} />}
                </li>
              ))}
              <li className={`file-row ${showVisual ? 'selected' : ''}`}>
                <button type="button" className="file-open" onClick={() => setShowVisual(true)}><Icon name="layout" size={16} className="kind-visual" /><span>Görsel oluşturucu</span></button>
              </li>
            </ul>
            <div className="sidebar-bottom">
              <div className="note-card"><Icon name="drive" size={18} /><div><strong>Yerel depolama</strong><small>Bu tarayıcıda saklanır</small></div></div>
              <button type="button" className="nav-item" onClick={() => setProjectSettingsOpen(true)}><Icon name="settings" size={17} />Proje ayarları</button>
            </div>
          </aside>

          <section className="code-panel" aria-label="Kod paneli">
            <div className="file-tabs" role="tablist" aria-label="Dosyalar">
              {fileNames.map((name) => (
                <button key={name} type="button" role="tab" aria-selected={!showVisual && fileTab === name} className={!showVisual && fileTab === name ? 'active' : ''} onClick={() => { setFileTab(name); setShowVisual(false); }}>{name}</button>
              ))}
              <button type="button" role="tab" aria-selected={showVisual} className={showVisual ? 'active' : ''} onClick={() => setShowVisual(true)}>Görsel</button>
              <IconButton icon="plus" label="Yeni dosya" size={16} onClick={() => setNewFileOpen(true)} />
            </div>
            <div className="panel-toolbar">
              <div className="crumbs">{showVisual ? <><Icon name="layout" size={15} /><span>Görsel oluşturucu</span></> : <><Icon name="file" size={15} className={`kind-${fileKind(fileTab)}`} /><span>{fileTab}</span></>}</div>
              <Segmented label="Düzenleme modu" value={showVisual ? 'visual' : 'code'} onChange={(value) => setShowVisual(value === 'visual')} options={[{ value: 'code', label: 'Kod', icon: 'code' }, { value: 'visual', label: 'Görsel', icon: 'layout' }]} />
            </div>

            {showVisual ? (
              <div className="visual-builder">
                <div className="builder-intro"><h2>Görsel bileşenler</h2><p>Blok ekle, sırala ve düzenle. Bileşenler kodun altına eklenerek önizlemede görünür.</p></div>
                <div className="palette">{VISUAL_TYPES.map((spec) => <button key={spec.type} type="button" onClick={() => addVisual(spec)}><Icon name={spec.icon} size={18} /><span>{spec.label}</span><Icon name="plus" size={14} className="plus" /></button>)}</div>
                <div className="builder-grid">
                  <div className="builder-list">
                    <h3>Bileşen ağacı <span className="count">{visualTree.length}</span></h3>
                    {visualTree.length ? visualTree.map((item, index) => {
                      const spec = VISUAL_TYPES.find((entry2) => entry2.type === item.type) || VISUAL_TYPES[1];
                      return (
                        <div key={item.id} className={`builder-item ${selectedVisualId === item.id ? 'selected' : ''}`}>
                          <button type="button" className="builder-pick" onClick={() => setSelectedVisualId(item.id)}><Icon name={spec.icon} size={16} /><span><strong>{spec.label}</strong><small>{item.content}</small></span></button>
                          <div className="builder-tools">
                            <IconButton icon="arrow-up" size={14} label="Yukarı taşı" disabled={index === 0} onClick={() => moveVisual(item.id, -1)} />
                            <IconButton icon="arrow-down" size={14} label="Aşağı taşı" disabled={index === visualTree.length - 1} onClick={() => moveVisual(item.id, 1)} />
                          </div>
                        </div>
                      );
                    }) : <div className="empty-inline">Henüz bileşen yok. Yukarıdan bir blok ekle.</div>}
                  </div>
                  <div className="builder-inspector">
                    <h3>Özellikler</h3>
                    {selectedVisual ? (
                      <>
                        <label className="field"><span>İçerik</span><textarea rows={4} value={selectedVisual.content} onChange={(event) => updateVisual(selectedVisual.id, event.target.value)} /></label>
                        <button type="button" className="btn btn-danger-quiet" onClick={() => removeVisual(selectedVisual.id)}><Icon name="trash" size={15} />Bileşeni kaldır</button>
                      </>
                    ) : <p className="muted-text">Düzenlemek için listeden bir bileşen seç.</p>}
                  </div>
                </div>
              </div>
            ) : (
              <>
                <CodeEditor key={fileTab} value={current} fileName={fileTab} fontSize={editorSize} onChange={(value) => changeFile(fileTab, value)} onSave={() => notify('Değişiklikler otomatik kaydedildi.', 'info')} onRun={runProject} />
                <div className="statusbar"><span>{LANGUAGE_LABELS[language]}</span><span>UTF-8</span><span>{current.split('\n').length} satır</span><span className="push">Otomatik kayıt açık</span></div>
              </>
            )}
          </section>

          <section className="preview-panel" aria-label="Önizleme paneli">
            <div className="panel-toolbar">
              <div className="crumbs"><i className={`run-dot ${runtimeActive ? 'on' : ''}`} /><span>Önizleme</span><small>{runtimeActive ? 'Çalışıyor' : 'Durduruldu'}</small></div>
              <div className="preview-tools">
                <label className="auto-refresh"><span>Otomatik yenile</span><Switch label="Otomatik yenile" checked={autoRefresh} onChange={setAutoRefresh} /></label>
                <Segmented className="viewport-switch" label="Önizleme boyutu" value={viewport} onChange={setViewport} options={VIEWPORTS} />
                <IconButton icon="refresh" label="Yeniden başlat" onClick={runProject} />
              </div>
            </div>
            <div className="preview-stage">
              <div className={`device ${viewport}`}>
                {runtimeActive
                  ? <iframe key={runRevision} ref={frameRef} title="Mikro Forge izole proje önizlemesi" sandbox="allow-scripts" srcDoc={runtimeSrcDoc} />
                  : (
                    <div className="preview-empty">
                      <span className="tile tile-lg tone-blue"><Icon name="eye" size={24} /></span>
                      <h3>Önizleme hazır</h3>
                      <p>Çalıştırdığında proje, ana uygulamadan yalıtılmış bir sandbox içinde açılır.</p>
                      <button type="button" className="btn btn-primary" onClick={runProject}><Icon name="play" size={14} />Çalıştır</button>
                    </div>
                  )}
              </div>
            </div>
            <div className={`console ${consoleOpen ? 'open' : ''}`}>
              <div className="console-head">
                <button type="button" className="console-toggle" aria-expanded={consoleOpen} onClick={() => setConsoleOpen((value) => !value)}>
                  <Icon name="terminal" size={15} /><span>Konsol</span><span className="count">{runtimeLogs.length}</span><Icon name="chevron-down" size={15} className="chev" />
                </button>
                <button type="button" className="link-button" onClick={() => setRuntimeLogs([])} disabled={!runtimeLogs.length}>Temizle</button>
              </div>
              {consoleOpen && (
                <div className="console-lines" role="log" aria-live="off">
                  {runtimeLogs.length ? runtimeLogs.map((log) => <div key={log.id} className={`log ${log.level}`}><time>{log.time}</time><b>{log.level}</b><p>{log.message}</p></div>) : <div className="empty-inline">Çalışma ortamı mesajları burada görünür.</div>}
                </div>
              )}
            </div>
          </section>
        </div>

        <nav className="tabbar editor-tabbar" aria-label="Editör gezintisi">
          <button type="button" className={panel === 'edit' ? 'active' : ''} onClick={() => setPanel('edit')}><Icon name="code" size={22} /><span>Kod</span></button>
          <button type="button" className={panel === 'preview' ? 'active' : ''} onClick={() => setPanel('preview')}><Icon name="eye" size={22} /><span>Önizleme</span></button>
          <button type="button" onClick={() => setMoreOpen(true)}><Icon name="dots" size={22} /><span>Daha fazla</span></button>
        </nav>
        {modals}
      </div>
    );
  }

  /* ============================ ANA SAYFA ============================ */

  const typeCounts = (id) => sectionOfCount(projects, id);
  const categories = ['all', ...new Set(TEMPLATES.map((item) => item.category))];
  const visibleTemplates = TEMPLATES.filter((item) => templateCategory === 'all' || item.category === templateCategory);
  const goToTemplates = () => {
    setHomeView('templates');
    window.setTimeout(() => document.getElementById('sablonlar')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 30);
  };
  const chooseSection = (id) => { setSection(id); setHomeView('projects'); };
  const sectionHasProjects = visibleProjects.length > 0;

  return (
    <div className="app home-app" data-view={homeView}>
      <aside className="sidebar" aria-label="Ana gezinti">
        <div className="brand"><BrandMark size={34} /><div><strong>Mikro Forge</strong><small>Oluştur · Test et · Paylaş</small></div></div>
        <button type="button" className="btn btn-primary btn-block" onClick={() => openCreate()}><Icon name="plus" size={16} />Yeni proje<Kbd keys={['mod', 'K']} /></button>
        <nav className="nav">
          <span className="nav-label">Çalışma alanı</span>
          {SECTIONS.map((item) => (
            <button key={item.id} type="button" className={`nav-item ${section === item.id ? 'active' : ''}`} aria-current={section === item.id ? 'page' : undefined} onClick={() => chooseSection(item.id)}>
              <Icon name={item.icon} size={18} /><span>{item.label}</span><em>{typeCounts(item.id)}</em>
            </button>
          ))}
          <span className="nav-label">Proje türleri</span>
          {PROJECT_TYPES.map((type) => (
            <button key={type.id} type="button" className={`nav-item ${section === type.id ? 'active' : ''}`} aria-current={section === type.id ? 'page' : undefined} onClick={() => chooseSection(type.id)}>
              <Icon name={type.icon} size={18} /><span>{type.label}</span><em>{typeCounts(type.id)}</em>
            </button>
          ))}
        </nav>
        <div className="sidebar-foot">
          <div className="note-card"><Icon name="shield" size={18} /><div><strong>Güvenli alan</strong><small>Projeler sandbox içinde çalışır.</small></div></div>
          <Segmented className="icon-segmented" label="Tema" value={themePref} onChange={setThemePref} options={THEME_OPTIONS.map((option) => ({ ...option, hideLabel: true }))} />
          <button type="button" className="nav-item" onClick={() => setAppSettingsOpen(true)}><Icon name="settings" size={18} /><span>Ayarlar</span></button>
        </div>
      </aside>

      <div className="home-column">
        <header className="topbar home-topbar">
          <div className="mobile-brand"><BrandMark size={28} /><strong>Mikro Forge</strong></div>
          <h1 className="crumb">{sectionTitle(section)}</h1>
          <div className="topbar-actions">
            <button type="button" className="btn btn-secondary" onClick={() => setImportOpen(true)}><Icon name="upload" size={15} /><span>İçe aktar</span></button>
            <button type="button" className="btn btn-primary" onClick={() => openCreate()} aria-label="Yeni proje"><Icon name="plus" size={16} /><span>Yeni proje</span></button>
          </div>
        </header>

        <main className="home-main" id="main">
          <div className="chip-row" role="tablist" aria-label="Bölümler">
            {[...SECTIONS, ...PROJECT_TYPES.map((type) => ({ id: type.id, label: type.label }))].map((item) => (
              <button key={item.id} type="button" role="tab" aria-selected={section === item.id} className={`chip ${section === item.id ? 'active' : ''}`} onClick={() => chooseSection(item.id)}>{item.label}</button>
            ))}
          </div>

          {section === 'all' && !query && (
            <section className="hero view-projects" aria-labelledby="hero-title">
              <div className="hero-copy">
                <span className="eyebrow">Mikro ekosistemi</span>
                <h2 id="hero-title">Fikirden çalışan ürüne.</h2>
                <p>Mini uygulamalar, widget&apos;lar ve interaktif deneyimler oluştur. Kodla yaz ya da hazır bir şablonla başla; her şey yalıtılmış bir önizlemede çalışır.</p>
                <div className="hero-actions">
                  <button type="button" className="btn btn-primary btn-lg" onClick={() => openCreate()}><Icon name="plus" size={17} />Yeni proje</button>
                  <button type="button" className="btn btn-secondary btn-lg" onClick={goToTemplates}>Şablonlara göz at<Icon name="arrow-right" size={16} /></button>
                </div>
              </div>
              <HeroArt />
            </section>
          )}

          <section className="stats view-projects" aria-label="Özet">
            <div><span className="tile tile-sm tone-blue"><Icon name="grid" size={16} /></span><div><small>Toplam proje</small><strong>{projects.length}</strong></div></div>
            <div><span className="tile tile-sm tone-orange"><Icon name="braces" size={16} /></span><div><small>Script ve widget</small><strong>{projects.filter((p) => ['script', 'widget'].includes(p.manifest.type)).length}</strong></div></div>
            <div><span className="tile tile-sm tone-green"><Icon name="history" size={16} /></span><div><small>Anlık görüntü</small><strong>{projects.reduce((sum, p) => sum + (p.snapshots?.length || 0), 0)}</strong></div></div>
            <div><span className="tile tile-sm tone-purple"><Icon name="shield" size={16} /></span><div><small>Çalışma ortamı</small><strong>İzole</strong></div></div>
          </section>

          <section className="block view-projects" aria-labelledby="projects-title">
            <div className="block-head">
              <div><h2 id="projects-title">{section === 'all' ? 'Projelerin' : sectionTitle(section)}</h2><p>{visibleProjects.length} proje{query ? ` · “${query}” araması` : ''}</p></div>
              <div className="block-tools">
                <label className="search"><Icon name="search" size={16} /><input ref={searchRef} type="search" aria-label="Projelerde ara" placeholder="Proje ara" value={query} onChange={(event) => setQuery(event.target.value)} /><Kbd keys={['/']} /></label>
                <label className="select"><Icon name="sort" size={15} /><select aria-label="Sıralama" value={sort} onChange={(event) => setSort(event.target.value)}>{SORTS.map((item) => <option key={item.value} value={item.value}>{item.label}</option>)}</select><Icon name="chevron-down" size={14} /></label>
              </div>
            </div>
            {sectionHasProjects ? (
              <div className="project-grid">
                {visibleProjects.map((project) => (
                  <ProjectCard
                    key={project.id} project={project}
                    onOpen={() => showEditor(project)} onRun={() => showEditor(project, { run: true })}
                    onFavorite={() => toggleFavorite(project)} onDuplicate={() => duplicateProject(project)}
                    onExport={() => exportProject(project)} onDelete={() => askDeleteProject(project)}
                  />
                ))}
              </div>
            ) : (
              <div className="empty-state">
                <EmptyArt />
                <h3>{query ? 'Eşleşen proje bulunamadı' : projects.length ? 'Bu bölümde proje yok' : 'Henüz bir proje yok'}</h3>
                <p>{query ? 'Arama terimini değiştirmeyi dene.' : 'Bir şablon seç ya da boş bir projeyle başla.'}</p>
                <button type="button" className="btn btn-primary" onClick={() => openCreate()}><Icon name="plus" size={16} />Yeni proje</button>
              </div>
            )}
          </section>

          <section className="block view-templates" id="sablonlar" aria-labelledby="templates-title">
            <div className="block-head">
              <div><h2 id="templates-title">Şablon galerisi</h2><p>Hazır bir başlangıç seç, ihtiyacına göre düzenle.</p></div>
            </div>
            <div className="chip-row filter-chips" role="tablist" aria-label="Şablon kategorileri">
              {categories.map((category) => (
                <button key={category} type="button" role="tab" aria-selected={templateCategory === category} className={`chip ${templateCategory === category ? 'active' : ''}`} onClick={() => setTemplateCategory(category)}>{category === 'all' ? 'Tümü' : category}</button>
              ))}
            </div>
            <div className="template-grid">
              {visibleTemplates.map((template) => <TemplateCard key={template.id} template={template} onUse={() => makeProjectAndOpen(template.id)} />)}
            </div>
          </section>

          <footer className="home-footer"><span>Mikro Forge · MVP 0.2.0</span><span>Veriler bu tarayıcıda saklanır</span></footer>
        </main>

        <nav className="tabbar home-tabbar" aria-label="Ana gezinti">
          <button type="button" className={homeView === 'projects' ? 'active' : ''} onClick={() => { setHomeView('projects'); window.scrollTo?.(0, 0); }}><Icon name="grid" size={22} /><span>Projeler</span></button>
          <button type="button" className={homeView === 'templates' ? 'active' : ''} onClick={goToTemplates}><Icon name="template" size={22} /><span>Şablonlar</span></button>
          <button type="button" className="tab-create" onClick={() => openCreate()} aria-label="Yeni proje"><span><Icon name="plus" size={22} strokeWidth={2.2} /></span></button>
          <button type="button" onClick={() => setImportOpen(true)}><Icon name="upload" size={22} /><span>İçe aktar</span></button>
          <button type="button" onClick={() => setAppSettingsOpen(true)}><Icon name="settings" size={22} /><span>Ayarlar</span></button>
        </nav>
      </div>
      {modals}
    </div>
  );
}

function StorageRow({ projects }) {
  const bytes = useMemo(() => new Blob([JSON.stringify(projects)]).size, [projects]);
  const limit = 5 * 1024 * 1024;
  const percent = Math.min(100, Math.max(1, Math.round((bytes / limit) * 100)));
  const size = bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(2)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return (
    <div className="setting-row storage-row">
      <div><strong>Yerel depolama</strong><small>{size} kullanılıyor · tarayıcı sınırı yaklaşık 5 MB</small>
        <div className="meter" role="progressbar" aria-label="Depolama kullanımı" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent}><span style={{ width: `${percent}%` }} /></div>
      </div>
    </div>
  );
}

export default App;
