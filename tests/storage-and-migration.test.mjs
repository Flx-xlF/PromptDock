import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);

function createMemoryArea() {
    const store = new Map();
    return {
        store,
        async get(keys) {
            if (keys === null || keys === undefined) {
                return Object.fromEntries(store.entries());
            }
            const keyList = Array.isArray(keys) ? keys : [keys];
            const out = {};
            for (const k of keyList) {
                if (store.has(k)) out[k] = store.get(k);
            }
            return out;
        },
        async set(obj) {
            for (const [k, v] of Object.entries(obj)) {
                store.set(k, v);
            }
        },
        async remove(keys) {
            const keyList = Array.isArray(keys) ? keys : [keys];
            for (const k of keyList) {
                store.delete(k);
            }
        }
    };
}

const syncArea = createMemoryArea();
const localArea = createMemoryArea();
let lastFetchCall = null;

globalThis.chrome = {
    storage: {
        sync: syncArea,
        local: localArea
    }
};
globalThis.PromptDockCatalog = require('../shared/recipe-catalog.js');
globalThis.fetch = async (url, options) => {
    lastFetchCall = { url, options };
    return {
        ok: true,
        status: 200,
        async json() { return { id: 'mock-gist-id' }; }
    };
};

const { PromptStorage } = await import('../storage.js');

test('dual-tier save() and load() split sync p_* and local r_* and prune orphans', async () => {
    syncArea.store.clear();
    localArea.store.clear();

    const initial = [
        { id: '1', name: 'Sync Prompt', content: 'Hallo', autoSend: false },
        { id: '2', name: 'Custom Workflow', isCustomRecipe: true, turns: [{ label: 'T1', content: 'Step 1' }] }
    ];
    await PromptStorage.save(initial);

    assert.ok(syncArea.store.has('p_1'));
    assert.equal(syncArea.store.has('p_2'), false);
    assert.ok(localArea.store.has('r_2'));
    assert.deepEqual(syncArea.store.get('prompt_order'), ['1', '2']);

    const loaded = await PromptStorage.load();
    assert.equal(loaded.length, 2);
    assert.equal(loaded[0].name, 'Sync Prompt');
    assert.equal(loaded[1].name, 'Custom Workflow');
    assert.equal(loaded[1].isCustomRecipe, true);

    // Prune orphaned keys on subsequent save
    await PromptStorage.save([initial[0]]);
    assert.equal(localArea.store.has('r_2'), false);
    assert.deepEqual(syncArea.store.get('prompt_order'), ['1']);
});

test('exportAll() and importAll() round-trip both sync and local prompts', async () => {
    syncArea.store.clear();
    localArea.store.clear();

    const items = [
        { id: '10', name: 'Express', content: 'Kurz', autoSend: true },
        { id: '20', name: 'Lokal', isCustomRecipe: true, turns: [{ label: 'A', content: 'B' }] }
    ];
    await PromptStorage.save(items);
    const backup = await PromptStorage.exportAll();

    syncArea.store.clear();
    localArea.store.clear();

    await PromptStorage.importAll(backup);
    const restored = await PromptStorage.load();
    assert.equal(restored.length, 2);
    assert.equal(restored[0].name, 'Express');
    assert.equal(restored[1].name, 'Lokal');
    assert.equal(restored[1].isCustomRecipe, true);
});

test('syncGist() sends clean v2.1 JSON without forks or fork suffixes', async () => {
    syncArea.store.clear();
    localArea.store.clear();
    await localArea.set({ github_gist_id: 'abc123', github_pat: 'ghp_testtoken' });
    lastFetchCall = null;

    await PromptStorage.syncGist([
        { id: '1', name: 'Test', content: 'Body', recipeId: 'recipe-email', autoSend: false }
    ]);

    assert.ok(lastFetchCall, 'Expected fetch to be called');
    assert.equal(lastFetchCall.options.method, 'PATCH');
    const body = JSON.parse(lastFetchCall.options.body);
    const promptsPayload = JSON.parse(body.files.prompts.content);
    assert.equal(promptsPayload.version, '2.1');
    for (const item of promptsPayload.items) {
        assert.equal(item.forks, undefined);
        assert.equal(item.universalForks, undefined);
    }
    assert.equal(body.files.quick.content.includes('[⑂ Fork:'), false);
});

test('popup.js uses CATALOG_SCHEMA_VERSION and cleans up LEGACY_MIGRATION_FLAGS', () => {
    const popupJs = fs.readFileSync(path.join(rootDir, 'popup.js'), 'utf8');
    assert.ok(popupJs.includes('CATALOG_SCHEMA_VERSION = 36'));
    assert.ok(popupJs.includes('LEGACY_MIGRATION_FLAGS'));
    assert.ok(popupJs.includes("ext.storage.local.get(['catalog_schema_version'])"));
    assert.ok(popupJs.includes('ext.storage.local.set({ catalog_schema_version: CATALOG_SCHEMA_VERSION })'));
    assert.ok(popupJs.includes('ext.storage.local.remove(LEGACY_MIGRATION_FLAGS)'));
    assert.equal(popupJs.includes('v2_1_praesentation_seeded: true'), false);
});

test('saveStyleAnchors and loadStyleAnchors trim, omit defaults, and enforce 1200-char cap', async () => {
    const overLimit = 'A'.repeat(1300);
    const saved = await PromptStorage.saveStyleAnchors({
        media: '  Mein Medien-Stil  ',
        email: globalThis.PromptDockCatalog.DEFAULT_STYLE_ANCHORS.email,
        artikel: '   ',
        post: overLimit
    });

    assert.equal(saved.media, 'Mein Medien-Stil');
    assert.equal(saved.email, undefined);
    assert.equal(saved.artikel, undefined);
    assert.equal(saved.post.length, 1200);

    const loaded = await PromptStorage.loadStyleAnchors();
    assert.deepEqual(loaded, saved);

    // Clearing all overrides removes the key
    const cleared = await PromptStorage.saveStyleAnchors({});
    assert.deepEqual(cleared, {});
    assert.deepEqual(await PromptStorage.loadStyleAnchors(), {});
});

test('exportAll and importAll round-trip custom styleAnchors', async () => {
    await PromptStorage.saveStyleAnchors({ email: 'CUSTOM_BACKUP_EMAIL_STIL' });
    const items = [{ id: '1', name: 'Test', content: 'Body', isCustomRecipe: false }];
    await PromptStorage.save(items);

    const backup = await PromptStorage.exportAll(items);
    assert.deepEqual(backup.styleAnchors, { email: 'CUSTOM_BACKUP_EMAIL_STIL' });

    await PromptStorage.saveStyleAnchors({});
    assert.deepEqual(await PromptStorage.loadStyleAnchors(), {});

    await PromptStorage.importAll(backup);
    assert.deepEqual(await PromptStorage.loadStyleAnchors(), { email: 'CUSTOM_BACKUP_EMAIL_STIL' });
});

test('syncGist includes custom styleAnchors in Gist prompts turns and express content', async () => {
    await PromptStorage.saveStyleAnchors({ email: 'CUSTOM_GIST_EMAIL_STIL' });
    const emailRecipe = globalThis.PromptDockCatalog.RECIPES.find(r => r.id === 'recipe-email');
    const items = [{
        id: '10',
        recipeId: emailRecipe.id,
        name: emailRecipe.name,
        content: '',
        isCustomRecipe: false
    }];

    // Configure PAT and mock fetch
    await globalThis.chrome.storage.local.set({ github_pat: 'ghp_test_token' });
    let capturedBody = null;
    const origFetch = globalThis.fetch;
    globalThis.fetch = async (_url, opts) => {
        capturedBody = JSON.parse(opts.body);
        return { ok: true, json: async () => ({ id: 'gist_123' }) };
    };

    try {
        await PromptStorage.syncGist(items);
    } finally {
        globalThis.fetch = origFetch;
    }

    assert.ok(capturedBody, 'Expected syncGist to call fetch');
    const gistJson = JSON.parse(Object.values(capturedBody.files)[0].content);
    const list = Array.isArray(gistJson) ? gistJson : (gistJson.prompts || gistJson.items || []);
    const syncedItem = list[0];
    assert.ok(syncedItem, 'Expected at least one synced item in Gist');
    const expressText = syncedItem.express || syncedItem.content || '';
    assert.ok(expressText.includes('CUSTOM_GIST_EMAIL_STIL'));
    assert.ok(syncedItem.turns.some(t => t.content.includes('CUSTOM_GIST_EMAIL_STIL')));
});
