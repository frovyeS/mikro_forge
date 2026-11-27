import test from 'node:test';
import assert from 'node:assert/strict';
import { createProject, makeRuntimeDocument, sanitizeImportedProject, validateProject } from '../src/core/project.js';

test('blank template creates valid project metadata and files', () => {
  const project = createProject('blank', 'Test proje');
  assert.equal(project.manifest.name, 'Test proje');
  assert.deepEqual(validateProject(project), []);
  assert.ok(project.files['index.html']);
});

test('project importer rejects traversal paths', () => {
  const project = createProject('blank');
  project.files['../outside.txt'] = 'no';
  assert.throws(() => sanitizeImportedProject(project), /Güvenli olmayan dosya yolu/);
});

test('project importer rejects manifest permission escalation', () => {
  const project = createProject('blank');
  project.manifest.permissions = ['admin-root'];
  assert.throws(() => sanitizeImportedProject(project), /izin listesi geçersiz/);
});

test('runtime document contains CSP, bridge and project code', () => {
  const project = createProject('blank');
  const html = makeRuntimeDocument(project.files, project.id);
  assert.match(html, /Content-Security-Policy/);
  assert.match(html, /mikro-forge-runtime/);
  assert.match(html, /document\.querySelector/);
});


test('runtime inlines linked local script and stylesheet files', () => {
  const project = createProject('blank');
  project.files['index.html'] = '<!doctype html><html><head><link rel="stylesheet" href="styles.css"><script src="helper.js"></script></head><body><h1>Demo</h1></body></html>';
  project.files['helper.js'] = 'window.helperLoaded = true;';
  const html = makeRuntimeDocument(project.files, project.id);
  assert.match(html, /window\.helperLoaded = true/);
  assert.match(html, /font-family:Inter/);
  assert.doesNotMatch(html, /src="helper\.js"/);
  assert.ok(html.indexOf('window.forge') < html.indexOf('window.helperLoaded'));
});

test('manifest entry point must exist', () => {
  const project = createProject('blank');
  project.manifest.entry = 'missing.html';
  assert.ok(validateProject(project).some((message) => message.includes('entry point dosyası')));
});
