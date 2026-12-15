import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function readText(relPath) {
    return fs.readFileSync(path.join(rootDir, relPath), 'utf8');
}

function readJson(relPath) {
    return JSON.parse(readText(relPath));
}

test('manifest.json and package.json share the exact same semantic version', () => {
    const manifest = readJson('manifest.json');
    const pkg = readJson('package.json');

    assert.match(manifest.version, /^\d+\.\d+\.\d+$/);
    assert.equal(pkg.version, manifest.version);
});

test('storage.js exportAll() backup version matches manifest.json', () => {
    const { version } = readJson('manifest.json');
    const storageJs = readText('storage.js');

    assert.match(storageJs, new RegExp(`version:\\s*["']${version.replace(/\./g, '\\.')}["']`));
});

test('popup.html header badge matches major.minor version', () => {
    const { version } = readJson('manifest.json');
    const [major, minor] = version.split('.');
    const popupHtml = readText('popup.html');

    assert.ok(popupHtml.includes(`>v${major}.${minor}<`));
});

test('README.md references current version and ZIP artifact without stale v2.1.0', () => {
    const { version } = readJson('manifest.json');
    const readme = readText('README.md');

    assert.ok(readme.includes(`v${version}`));
    assert.ok(readme.includes(`release/promptdock-v${version}.zip`));
    assert.equal(readme.includes('v2.1.0'), false);
});

test('CHANGELOG.md includes a heading for the current release version', () => {
    const { version } = readJson('manifest.json');
    const changelog = readText('CHANGELOG.md');

    assert.ok(changelog.includes(`## [${version}]`));
});

test('background.js passes styleAnchors via PromptStorage.loadStyleAnchors()', () => {
    const backgroundJs = readText('background.js');

    assert.ok(backgroundJs.includes('PromptStorage.loadStyleAnchors()'));
    assert.ok(backgroundJs.includes('styleAnchors: promptData.styleAnchors'));
});
