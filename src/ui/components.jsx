import React, { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Icon } from './icons.jsx';
import { highlight } from './highlight.js';
import { PROJECT_TYPES, STATUSES, projectIconKey, projectTone } from '../core/project.js';

export const IS_MAC = typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent || '');

export function formatDate(value) {
  try { return new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(value)); }
  catch { return '—'; }
}

export function typeLabel(id) { return PROJECT_TYPES.find((item) => item.id === id)?.label || id; }
export function statusLabel(id) { return STATUSES.find((item) => item.id === id)?.label || 'Taslak'; }

/* ---------- Küçük yapı taşları ---------- */

export function Kbd({ keys }) {
  return (
    <span className="kbd" aria-hidden="true">
      {keys.map((key, index) => (key === 'mod'
        ? (IS_MAC ? <Icon key={index} name="command" size={11} strokeWidth={2} /> : <span key={index}>Ctrl</span>)
        : <span key={index}>{key}</span>))}
    </span>
  );
}

export function TypeTile({ manifest, size = 'md' }) {
  return <span className={`tile tile-${size} tone-${projectTone(manifest)}`}><Icon name={projectIconKey(manifest)} size={size === 'lg' ? 22 : size === 'sm' ? 15 : 19} /></span>;
}

export function Segmented({ value, onChange, options, label, className = '', role = 'radiogroup' }) {
  const isTabs = role === 'tablist';
  return (
    <div className={`segmented ${className}`} role={role} aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role={isTabs ? 'tab' : 'radio'}
          aria-checked={isTabs ? undefined : value === option.value}
          aria-selected={isTabs ? value === option.value : undefined}
          className={value === option.value ? 'active' : ''}
          title={option.title || option.label}
          onClick={() => onChange(option.value)}
        >
          {option.icon && <Icon name={option.icon} size={15} />}
          {option.label && <span className={option.hideLabel ? 'seg-label' : ''}>{option.label}</span>}
        </button>
      ))}
    </div>
  );
}

export function Switch({ checked, onChange, disabled, label }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} disabled={disabled} className="switch" onClick={() => onChange(!checked)}>
      <span />
    </button>
  );
}

export function IconButton({ icon, label, onClick, active, className = '', size = 18, disabled, ...rest }) {
  return (
    <button type="button" className={`icon-button ${active ? 'is-active' : ''} ${className}`} title={label} aria-label={label} onClick={onClick} disabled={disabled} {...rest}>
      <Icon name={icon} size={size} />
    </button>
  );
}

export function Toast({ toast }) {
  if (!toast) return null;
  const icon = toast.tone === 'error' ? 'alert' : toast.tone === 'info' ? 'info' : 'check-circle';
  return (
    <div className="toast-host" role="status" aria-live="polite">
      <div className={`toast tone-${toast.tone || 'success'}`} key={toast.id}><Icon name={icon} size={18} /><span>{toast.message}</span></div>
    </div>
  );
}

/* ---------- Modal / Sheet ---------- */

const modalStack = [];
let scrollLocks = 0;
const FOCUSABLE = 'a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex]:not([tabindex="-1"])';

export function Modal({ title, subtitle, children, footer, onClose, size = 'md' }) {
  const id = useId();
  const dialogRef = useRef(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const token = Symbol('modal');
    modalStack.push(token);
    const previous = document.activeElement;
    scrollLocks += 1;
    document.body.classList.add('scroll-lock');
    const dialog = dialogRef.current;
    const auto = dialog?.querySelector('[data-autofocus]') || dialog?.querySelector(FOCUSABLE);
    auto?.focus({ preventScroll: true });
    const onKey = (event) => {
      if (modalStack[modalStack.length - 1] !== token) return;
      if (event.key === 'Escape') { event.stopPropagation(); closeRef.current?.(); return; }
      if (event.key !== 'Tab' || !dialog) return;
      const nodes = [...dialog.querySelectorAll(FOCUSABLE)].filter((node) => node.offsetParent !== null);
      if (!nodes.length) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
    };
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      modalStack.splice(modalStack.indexOf(token), 1);
      scrollLocks -= 1;
      if (!scrollLocks) document.body.classList.remove('scroll-lock');
      if (previous && typeof previous.focus === 'function') previous.focus({ preventScroll: true });
    };
  }, []);

  return (
    <div className="modal-backdrop" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section ref={dialogRef} className={`modal modal-${size}`} role="dialog" aria-modal="true" aria-labelledby={`${id}-title`}>
        <span className="sheet-handle" aria-hidden="true" />
        <header className="modal-head">
          <div><h2 id={`${id}-title`}>{title}</h2>{subtitle && <p>{subtitle}</p>}</div>
          <IconButton icon="x" label="Kapat" onClick={onClose} />
        </header>
        <div className="modal-body">{children}</div>
        {footer && <footer className="modal-foot">{footer}</footer>}
      </section>
    </div>
  );
}

export function ConfirmDialog({ title, message, confirmLabel = 'Onayla', danger, onConfirm, onClose }) {
  return (
    <Modal title={title} onClose={onClose} size="sm" footer={<>
      <button type="button" className="btn btn-secondary" onClick={onClose}>Vazgeç</button>
      <button type="button" data-autofocus className={`btn ${danger ? 'btn-danger' : 'btn-primary'}`} onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</button>
    </>}>
      <p className="muted-text">{message}</p>
    </Modal>
  );
}

/* ---------- Açılır menü ---------- */

export function ActionMenu({ label = 'Diğer işlemler', items, align = 'end' }) {
  const [open, setOpen] = useState(false);
  const wrapRef = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const onDown = (event) => { if (!wrapRef.current?.contains(event.target)) setOpen(false); };
    const onKey = (event) => { if (event.key === 'Escape') { setOpen(false); wrapRef.current?.querySelector('button')?.focus(); } };
    document.addEventListener('mousedown', onDown);
    document.addEventListener('keydown', onKey);
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey); };
  }, [open]);
  return (
    <div className="menu-wrap" ref={wrapRef}>
      <IconButton icon="dots" label={label} onClick={() => setOpen((value) => !value)} aria-haspopup="menu" aria-expanded={open} />
      {open && (
        <div className={`menu menu-${align}`} role="menu">
          {items.map((item) => (
            <button key={item.label} type="button" role="menuitem" className={item.danger ? 'danger' : ''} onClick={() => { setOpen(false); item.onSelect(); }}>
              <Icon name={item.icon} size={16} />{item.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------- Kartlar ---------- */

export function ProjectCard({ project, onOpen, onRun, onFavorite, onDuplicate, onExport, onDelete }) {
  const { manifest } = project;
  return (
    <article className="card project-card">
      <div className="project-card-top">
        <TypeTile manifest={manifest} />
        <div className="project-card-actions">
          <IconButton icon={project.favorite ? 'star-fill' : 'star'} label={project.favorite ? 'Favorilerden çıkar' : 'Favorilere ekle'} active={project.favorite} className="fav" onClick={onFavorite} />
          <ActionMenu items={[
            { label: 'Kopyala', icon: 'copy', onSelect: onDuplicate },
            { label: 'Dışa aktar', icon: 'download', onSelect: onExport },
            { label: 'Sil', icon: 'trash', danger: true, onSelect: onDelete },
          ]} />
        </div>
      </div>
      <button type="button" className="project-card-body" onClick={onOpen}>
        <span className="eyebrow">{typeLabel(manifest.type)}</span>
        <h3>{manifest.name}</h3>
        <p>{manifest.description || 'Açıklama eklenmemiş.'}</p>
      </button>
      <div className="project-card-foot">
        <div className="meta">
          <span className={`pill pill-${manifest.status}`}>{statusLabel(manifest.status)}</span>
          <small>v{manifest.version} · {formatDate(manifest.updatedAt)}</small>
        </div>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onRun} title="Önizlemeyi çalıştır"><Icon name="play" size={13} />Çalıştır</button>
      </div>
    </article>
  );
}

export function TemplateCard({ template, onUse }) {
  return (
    <button type="button" className="card template-card" onClick={onUse}>
      <span className="template-top">
        <span className={`tile tile-md tone-${PROJECT_TYPES.find((item) => item.id === template.type)?.tone || 'blue'}`}><Icon name={template.icon} size={19} /></span>
        <span className="template-cat">{template.category}</span>
      </span>
      <strong>{template.name}</strong>
      <span className="template-desc">{template.description}</span>
      <span className="template-use">Şablonu kullan<Icon name="arrow-right" size={14} /></span>
    </button>
  );
}

/* ---------- Kod editörü ---------- */

function replaceRange(el, start, end, text, selStart, selEnd) {
  el.focus();
  el.setSelectionRange(start, end);
  let done = false;
  try { done = document.execCommand('insertText', false, text); } catch { done = false; }
  if (!done) {
    el.setRangeText(text, start, end, 'end');
    el.dispatchEvent(new Event('input', { bubbles: true }));
  }
  const from = selStart ?? start + text.length;
  el.setSelectionRange(from, selEnd ?? from);
}

function indentSelection(el, outdent) {
  const { selectionStart: s, selectionEnd: e, value } = el;
  if (s === e && !outdent) { replaceRange(el, s, e, '  '); return; }
  const lineStart = value.lastIndexOf('\n', s - 1) + 1;
  const endPos = e > s && value[e - 1] === '\n' ? e - 1 : e;
  let lineEnd = value.indexOf('\n', endPos);
  if (lineEnd === -1) lineEnd = value.length;
  const block = value.slice(lineStart, lineEnd);
  const lines = block.split('\n');
  const next = lines.map((line) => {
    if (!outdent) return `  ${line}`;
    if (line.startsWith('  ')) return line.slice(2);
    if (line.startsWith('\t')) return line.slice(1);
    return line.replace(/^ /, '');
  });
  const joined = next.join('\n');
  const firstDelta = next[0].length - lines[0].length;
  const newStart = Math.max(lineStart, s + firstDelta);
  const newEnd = Math.max(newStart, e + (joined.length - block.length));
  replaceRange(el, lineStart, lineEnd, joined, newStart, newEnd);
}

function handleEnter(event) {
  const el = event.currentTarget;
  const { selectionStart: s, selectionEnd: e, value } = el;
  const lineStart = value.lastIndexOf('\n', s - 1) + 1;
  const indent = value.slice(lineStart, s).match(/^[ \t]*/)[0];
  const before = value[s - 1];
  const after = value[e];
  const pairs = { '{': '}', '[': ']', '(': ')' };
  const opens = before && pairs[before];
  if (opens && after === opens) {
    event.preventDefault();
    replaceRange(el, s, e, `\n${indent}  \n${indent}`, s + 1 + indent.length + 2);
  } else if (opens || indent) {
    event.preventDefault();
    replaceRange(el, s, e, `\n${indent}${opens ? '  ' : ''}`);
  }
}

export function CodeEditor({ value, fileName, onChange, onSave, onRun, fontSize = 13 }) {
  const textRef = useRef(null);
  const preRef = useRef(null);
  const gutterRef = useRef(null);
  const html = useMemo(() => highlight(value, fileName), [value, fileName]);
  const lineCount = useMemo(() => value.split('\n').length, [value]);
  const gutterText = useMemo(() => Array.from({ length: lineCount }, (_, index) => index + 1).join('\n'), [lineCount]);

  const sync = () => {
    const el = textRef.current;
    if (!el || !preRef.current || !gutterRef.current) return;
    preRef.current.style.transform = `translate(${-el.scrollLeft}px, ${-el.scrollTop}px)`;
    gutterRef.current.style.transform = `translateY(${-el.scrollTop}px)`;
  };
  useLayoutEffect(sync, [html, fileName]);

  const onKeyDown = (event) => {
    const el = event.currentTarget;
    const mod = event.metaKey || event.ctrlKey;
    if (mod && event.key.toLowerCase() === 's') { event.preventDefault(); onSave?.(); return; }
    if (mod && event.key === 'Enter') { event.preventDefault(); onRun?.(); return; }
    if (event.key === 'Escape') { el.blur(); return; }
    if (event.key === 'Tab' && !mod && !event.altKey) { event.preventDefault(); indentSelection(el, event.shiftKey); return; }
    if (event.key === 'Enter' && !mod && !event.shiftKey && !event.altKey && !event.nativeEvent.isComposing) handleEnter(event);
  };

  return (
    <div className="code-editor" style={{ '--editor-size': `${fontSize}px` }}>
      <div className="gutter" aria-hidden="true"><pre ref={gutterRef}>{gutterText}</pre></div>
      <div className="editor-surface">
        <pre className="editor-highlight" ref={preRef} aria-hidden="true"><code dangerouslySetInnerHTML={{ __html: html }} /></pre>
        <textarea
          ref={textRef}
          className="editor-input"
          value={value}
          spellCheck={false}
          autoCapitalize="off"
          autoCorrect="off"
          autoComplete="off"
          wrap="off"
          aria-label={`${fileName} kod editörü`}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={onKeyDown}
          onScroll={sync}
        />
      </div>
    </div>
  );
}
