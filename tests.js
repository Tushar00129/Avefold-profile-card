// Run with: node --test tests.js
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const html = fs.readFileSync('index.html', 'utf8');
const css = fs.readFileSync('styles.css', 'utf8');
const script = fs.readFileSync('script.js', 'utf8');

// A small simulated document lets us exercise the page's event handlers.
function createPage({ dark = false, saved = null, clipboard, fallback = true, storageFails = false } = {}) {
  const handlers = {};
  const icon = { textContent: '' };
  const theme = {
    querySelector: () => icon,
    setAttribute(name, value) { this[name] = value; },
    addEventListener(name, handler) { handlers.theme = handler; }
  };
  const copy = {
    addEventListener(name, handler) { handlers.copy = handler; },
    focus() { this.focused = true; }
  };
  const feedback = { textContent: '' };
  const root = { dataset: {} };
  const field = { style: {}, select() {}, remove() { this.removed = true; } };
  const storage = {
    getItem() { if (storageFails) throw Error('Unavailable'); return saved; },
    setItem(key, value) { if (storageFails) throw Error('Unavailable'); saved = value; }
  };
  const document = {
    documentElement: root,
    getElementById(id) {
      return { 'theme-toggle': theme, 'copy-email': copy, 'copy-feedback': feedback }[id];
    },
    createElement: () => field,
    body: { appendChild() {} },
    execCommand: () => fallback
  };
  vm.runInNewContext(script, {
    document, localStorage: storage, navigator: { clipboard },
    window: { matchMedia: () => ({ matches: dark }) },
    setTimeout: () => 1, clearTimeout() {}
  });
  return { handlers, root, theme, icon, copy, feedback, field, saved: () => saved };
}

test('profile content and links are present', () => {
  for (const value of [
    'Tushar Verma', 'Aspiring Software Engineer | AI &amp; ML',
    'Ghaziabad, India', 'mailto:vermatushar20mar@gmail.com',
    'https://github.com/Tushar00129',
    'https://www.linkedin.com/in/tushar-verma-086396309'
  ]) assert.ok(html.includes(value), value);
  const skills = html.match(/<ul class="skills">([\s\S]*?)<\/ul>/)[1];
  assert.equal((skills.match(/<li>/g) || []).length, 3);
  for (const skill of ['Python', 'JavaScript', 'SQL']) assert.ok(skills.includes(skill));
  assert.ok(css.includes('prefers-reduced-motion'));
  assert.ok(css.includes('@media (max-width: 600px)'));
});

test('theme follows device, toggles and saves the choice', () => {
  const page = createPage({ dark: true });
  assert.equal(page.root.dataset.theme, 'dark');
  assert.equal(page.theme['aria-pressed'], 'true');
  page.handlers.theme();
  assert.equal(page.root.dataset.theme, 'light');
  assert.equal(page.saved(), 'light');
  page.handlers.theme();
  assert.equal(page.root.dataset.theme, 'dark');
});

test('saved theme takes priority and storage failure is tolerated', () => {
  assert.equal(createPage({ dark: true, saved: 'light' }).root.dataset.theme, 'light');
  const page = createPage({ storageFails: true });
  page.handlers.theme();
  assert.equal(page.root.dataset.theme, 'dark');
});

test('copy uses the clipboard and reports success', async () => {
  let copied;
  const page = createPage({ clipboard: { writeText: async value => { copied = value; } } });
  await page.handlers.copy();
  assert.equal(copied, 'vermatushar20mar@gmail.com');
  assert.match(page.feedback.textContent, /copied/);
});

test('copy falls back and reports failure when copying is unavailable', async () => {
  const page = createPage({ clipboard: { writeText: async () => { throw Error('Denied'); } } });
  await page.handlers.copy();
  assert.equal(page.field.value, 'vermatushar20mar@gmail.com');
  assert.equal(page.field.removed, true);
  assert.match(page.feedback.textContent, /copied/);
  const failed = createPage({ fallback: false });
  await failed.handlers.copy();
  assert.match(failed.feedback.textContent, /Could not copy/);
});
