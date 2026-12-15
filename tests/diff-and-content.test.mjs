import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function createMockElement(tagName = 'div') {
    const el = {
        tagName: tagName.toUpperCase(),
        className: '',
        id: '',
        children: [],
        style: {},
        dataset: {},
        _textContent: '',
        set textContent(v) {
            this._textContent = String(v);
        },
        get textContent() {
            if (this.children.length === 0) return this._textContent;
            return this._textContent + this.children.map(c => c.textContent).join('');
        },
        set innerHTML(v) {
            if (v === '') {
                this.children = [];
                this._textContent = '';
            }
        },
        appendChild(child) {
            if (child && child.tagName === 'FRAGMENT') {
                this.children.push(...child.children);
            } else {
                this.children.push(child);
            }
            return child;
        },
        replaceChildren(...nodes) {
            this.children = [...nodes];
        },
        attachShadow() {
            return createMockElement('shadow');
        },
        addEventListener() {},
        querySelector() { return null; },
        querySelectorAll() { return []; },
        classList: { add() {}, remove() {}, contains() { return false; } },
        setAttribute() {},
        getAttribute() { return null; }
    };
    return el;
}

function loadContentExports() {
    const code = fs.readFileSync(path.join(rootDir, 'content.js'), 'utf8');
    const exportsObj = {};
    const noop = () => {};
    const mockDocument = {
        createElement: (tag) => createMockElement(tag),
        createTextNode: (text) => ({
            nodeType: 3,
            textContent: String(text),
            className: ''
        }),
        createDocumentFragment: () => createMockElement('fragment'),
        getElementById: () => null,
        querySelector: () => null,
        querySelectorAll: () => [],
        addEventListener: noop,
        body: createMockElement('body'),
        documentElement: createMockElement('html')
    };
    const mockWindow = {
        name: '',
        location: { href: 'https://chatgpt.com/', hostname: 'chatgpt.com' },
        addEventListener: noop,
        getSelection: () => null
    };
    const sandbox = {
        window: mockWindow,
        document: mockDocument,
        chrome: {
            runtime: { onMessage: { addListener: noop }, getURL: (p) => p },
            storage: { local: { get: async () => ({}) }, sync: { get: async () => ({}) } }
        },
        Node: { ELEMENT_NODE: 1, TEXT_NODE: 3 },
        CSS: { escape: (s) => String(s) },
        __PROMPTDOCK_TEST_EXPORTS__: exportsObj,
        console,
        setTimeout: () => 0,
        clearTimeout: noop,
        URL
    };
    sandbox.globalThis = sandbox;
    vm.runInNewContext(code, sandbox, { filename: 'content.js' });
    return exportsObj;
}

const { renderWordDiff, matchesPlatformUrl } = loadContentExports();

test('renderWordDiff: identical strings produce 0 changes', () => {
    const container = createMockElement('div');
    const stats = renderWordDiff('Grüezi mitenand', 'Grüezi mitenand', container);
    assert.equal(stats.addedWords, 0);
    assert.equal(stats.removedWords, 0);
    const spans = container.children.filter(c => c.className === 'diff-add' || c.className === 'diff-remove');
    assert.equal(spans.length, 0);
});

test('renderWordDiff: insertion, deletion, and de-CH replacement', () => {
    const container = createMockElement('div');
    const oldStr = 'Wir prüfen die Massnahmen mit freundlichen Grüssen.';
    const newStr = 'Wir prüfen die neuen Massnahmen mit besten Grüsse.';
    const stats = renderWordDiff(oldStr, newStr, container);

    assert.ok(stats.addedWords > 0);
    assert.ok(stats.removedWords > 0);

    let reconstructedOld = '';
    let reconstructedNew = '';
    for (const child of container.children) {
        if (child.className === 'diff-remove') {
            reconstructedOld += child.textContent;
        } else if (child.className === 'diff-add') {
            reconstructedNew += child.textContent;
        } else {
            reconstructedOld += child.textContent;
            reconstructedNew += child.textContent;
        }
    }
    assert.equal(reconstructedOld, oldStr);
    assert.equal(reconstructedNew, newStr);
});

test('renderWordDiff: large input guard (> 2500 tokens) completes fast with fallback blocks', () => {
    const container = createMockElement('div');
    const oldStr = Array.from({ length: 1300 }, (_, i) => `wort${i}`).join(' ');
    const newStr = Array.from({ length: 1300 }, (_, i) => `neu${i}`).join(' ');
    const start = performance.now();
    const stats = renderWordDiff(oldStr, newStr, container);
    const elapsed = performance.now() - start;

    assert.ok(elapsed < 50, `Expected < 50ms, took ${elapsed.toFixed(1)}ms`);
    assert.equal(stats.removedWords, 1300);
    assert.equal(stats.addedWords, 1300);
    assert.ok(container.children.some(c => c.className === 'diff-remove'));
    assert.ok(container.children.some(c => c.className === 'diff-add'));
});

test('matchesPlatformUrl: matches supported platforms and rejects others', () => {
    const valid = [
        'https://outlook.cloud.microsoft/mail/',
        'https://outlook.office.com/mail/',
        'https://copilot.cloud.microsoft/',
        'https://m365.cloud.microsoft/chat',
        'https://teams.microsoft.com/v2/',
        'https://gemini.google.com/app',
        'https://chatgpt.com/c/123',
        'https://claude.ai/new'
    ];
    for (const url of valid) {
        assert.equal(matchesPlatformUrl(url), true, `Expected match for ${url}`);
    }

    const invalid = [
        'https://example.com',
        'https://evil-chatgpt.com',
        '',
        'not-a-url'
    ];
    for (const url of invalid) {
        assert.equal(matchesPlatformUrl(url), false, `Expected rejection for ${url}`);
    }
});

test('static regressions: content.js and content.css hygiene', () => {
    const contentJs = fs.readFileSync(path.join(rootDir, 'content.js'), 'utf8');
    const contentCss = fs.readFileSync(path.join(rootDir, 'content.css'), 'utf8');

    assert.equal(contentJs.includes('View Diff'), false);
    assert.equal(contentJs.includes('Changes Made by'), false);
    assert.equal(contentJs.includes('compileFork'), false);
    assert.ok(contentJs.includes('«ss» statt «ß»'));

    assert.equal(contentCss.includes('top: 24px'), false);
    assert.equal(contentCss.includes('fork-select'), false);
});
