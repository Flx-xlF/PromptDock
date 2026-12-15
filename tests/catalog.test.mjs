import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const require = createRequire(import.meta.url);
const catalog = require('../shared/recipe-catalog.js');

test('suite integrity: 11 built-in recipes with valid profiles, modes, and category distribution', () => {
    assert.equal(catalog.RECIPES.length, 11, 'Expected exactly 11 built-in recipes');

    const validTones = new Set(['media', 'dialog', 'analytical']);
    const validModes = new Set(['full', 'graph-only', 'context-only']);
    const categoryCounts = { respond: 0, review: 0, plan: 0 };

    for (const recipe of catalog.RECIPES) {
        assert.ok(recipe.id, `Recipe missing id`);
        assert.ok(recipe.name, `Recipe ${recipe.id} missing name`);
        assert.ok(validTones.has(recipe.toneProfile), `Recipe ${recipe.id} invalid toneProfile: ${recipe.toneProfile}`);
        assert.ok(validModes.has(recipe.researchMode), `Recipe ${recipe.id} invalid researchMode: ${recipe.researchMode}`);
        const cat = catalog.resolveCategorySlug(recipe.family);
        assert.ok(cat in categoryCounts, `Recipe ${recipe.id} unexpected category: ${cat}`);
        categoryCounts[cat] += 1;
    }

    assert.deepEqual(categoryCounts, { respond: 4, review: 2, plan: 5 });
});

test('zero dead chunks and zero fork leftovers', () => {
    const referencedChunks = new Set();
    for (const recipe of catalog.RECIPES) {
        assert.equal(recipe.forks, undefined, `Recipe ${recipe.id} must not have forks`);
        assert.equal(recipe.excludeUniversalForks, undefined, `Recipe ${recipe.id} must not have excludeUniversalForks`);
        for (const turn of recipe.turns || []) {
            for (const c of turn.chunks || []) {
                referencedChunks.add(typeof c === 'string' ? c : c.chunkId);
            }
        }
    }

    for (const [chunkId, chunk] of Object.entries(catalog.CHUNKS)) {
        assert.ok(referencedChunks.has(chunkId), `Dead chunk found: ${chunkId}`);
        assert.equal(chunk.forkLabel, undefined, `Chunk ${chunkId} must not have forkLabel`);
    }

    assert.equal(catalog.compileFork, undefined);
    assert.equal(catalog.UNIVERSAL_FORKS, undefined);
    assert.equal(catalog.getForkLabel, undefined);
    assert.equal(catalog.getUniversalForksForRecipe, undefined);
});

test('strict de-CH orthography and anonymization', () => {
    const catalogSource = fs.readFileSync(path.join(rootDir, 'shared/recipe-catalog.js'), 'utf8');
    const cleanedSource = catalogSource.replace(/«ss» statt «ß»/g, '');
    assert.equal(cleanedSource.includes('ß'), false, 'Found unintended ß in shared/recipe-catalog.js');

    const anchors = [
        'STIL_ANKER_MEDIA',
        'STIL_ANKER_EMAIL',
        'STIL_ANKER_ARTIKEL',
        'STIL_ANKER_POST'
    ];
    const forbiddenNames = [
        'Moritz', 'Baas', 'Badische', 'Zeleny', 'Zenker', 'Google',
        'Europaallee', 'Altstetten', 'Dietikon', 'Oerlikon', 'Neugasse',
        'FHNW', 'Bichsel', 'Street Parade', 'Jacqueline', 'Transsicura',
        'Yooji', 'Migros', 'Saldo', 'Dahinden', 'Kreibich', 'Gurtner',
        'Balsamo', 'Häderli'
    ];

    for (const key of anchors) {
        const val = catalog[key];
        assert.equal(typeof val, 'string', `${key} must be exported as a string`);
        assert.ok(val.trim().length > 0, `${key} must be non-empty`);
        for (const name of forbiddenNames) {
            assert.equal(val.includes(name), false, `${key} leaked forbidden name: ${name}`);
        }
    }
});

test('turn-1 compaction and genre isolation', () => {
    for (const recipe of catalog.RECIPES) {
        if ((recipe.turns || []).length > 1) {
            const turn0 = catalog.compileTurn(recipe, 0, {});
            assert.ok(
                turn0.includes('350–450 Wörter') || turn0.includes('450–550 Wörter'),
                `Multi-turn recipe ${recipe.id} Turn 0 missing word-budget cap`
            );
        }
    }

    const byId = Object.fromEntries(catalog.RECIPES.map(r => [r.id, r]));

    const emailTurn2 = catalog.compileTurn(byId['recipe-email'], byId['recipe-email'].turns.length - 1, {});
    assert.ok(emailTurn2.includes('STIL-ANKER E-MAIL'));
    assert.equal(emailTurn2.includes('STIL-ANKER ARTIKEL'), false);
    assert.equal(emailTurn2.includes('STIL-ANKER SOCIAL POST'), false);

    const artikelTurn2 = catalog.compileTurn(byId['recipe-artikel'], byId['recipe-artikel'].turns.length - 1, {});
    assert.ok(artikelTurn2.includes('STIL-ANKER ARTIKEL'));
    assert.equal(artikelTurn2.includes('STIL-ANKER E-MAIL'), false);
    assert.equal(artikelTurn2.includes('STIL-ANKER SOCIAL POST'), false);

    const postTurn2 = catalog.compileTurn(byId['recipe-social-post'], byId['recipe-social-post'].turns.length - 1, {});
    assert.ok(postTurn2.includes('STIL-ANKER SOCIAL POST'));
    assert.equal(postTurn2.includes('STIL-ANKER E-MAIL'), false);
    assert.equal(postTurn2.includes('STIL-ANKER ARTIKEL'), false);

    for (const recipe of catalog.RECIPES) {
        if (recipe.toneProfile === 'media' && (recipe.turns || []).length >= 3) {
            const t2 = catalog.compileTurn(recipe, 2, {});
            assert.ok(t2.includes('STIL-ANKER'), `Media recipe ${recipe.id} Turn 2 missing STIL-ANKER`);
            assert.ok(t2.includes('Sandwich-Prinzip'), `Media recipe ${recipe.id} Turn 2 missing Sandwich-Prinzip`);
            const express = catalog.compileExpress(recipe, {});
            assert.ok(express.includes('STIL-ANKER'), `Media recipe ${recipe.id} Express missing STIL-ANKER`);
            assert.ok(express.includes('Sandwich-Prinzip'), `Media recipe ${recipe.id} Express missing Sandwich-Prinzip`);
        }
    }
});

test('placeholder hygiene and chrome.storage.sync quota safety', () => {
    const sampleVars = {
        THEMA: 'Bahnausbau 2035',
        ZIELGRUPPE: 'Pendlerinnen und Pendler',
        KONTEXT: 'Medienanfrage',
        MEDIUM: 'Tageszeitung',
        FRIST: 'Heute 16:00'
    };

    let totalSyncBytes = 0;
    const orderIds = [];

    for (let i = 0; i < catalog.RECIPES.length; i++) {
        const recipe = catalog.RECIPES[i];
        for (let t = 0; t < (recipe.turns || []).length; t++) {
            const outEmpty = catalog.compileTurn(recipe, t, {});
            const outFilled = catalog.compileTurn(recipe, t, sampleVars);
            assert.equal(/\{[A-Z0-9_]+\}/.test(outEmpty), false, `${recipe.id} turn ${t} leaked placeholder (empty vars)`);
            assert.equal(/\{[A-Z0-9_]+\}/.test(outFilled), false, `${recipe.id} turn ${t} leaked placeholder (filled vars)`);
        }

        const expressEmpty = catalog.compileExpress(recipe, {});
        const expressFilled = catalog.compileExpress(recipe, sampleVars);
        assert.equal(/\{[A-Z0-9_]+\}/.test(expressEmpty), false, `${recipe.id} express leaked placeholder (empty vars)`);
        assert.equal(/\{[A-Z0-9_]+\}/.test(expressFilled), false, `${recipe.id} express leaked placeholder (filled vars)`);
        assert.ok(expressEmpty.length < 7800, `${recipe.id} express exceeds 7800 chars (${expressEmpty.length})`);

        const id = String(i + 1);
        orderIds.push(id);
        const key = `p_${id}`;
        const val = {
            id,
            name: recipe.name,
            content: expressEmpty,
            autoSend: false,
            recipeId: recipe.id
        };
        const itemBytes = key.length + Buffer.byteLength(JSON.stringify(val), 'utf8');
        assert.ok(itemBytes < 6300, `${recipe.id} sync item exceeds 6300 B (${itemBytes} B)`);
        totalSyncBytes += itemBytes;
    }

    totalSyncBytes += 'prompt_order'.length + Buffer.byteLength(JSON.stringify(orderIds), 'utf8');
    assert.ok(totalSyncBytes < 58000, `Total sync payload exceeds 58000 B (${totalSyncBytes} B)`);
});

test('STYLE_ANCHOR_META, DEFAULT_STYLE_ANCHORS, and formatStyleAnchor cover all 4 genres', () => {
    const genres = ['media', 'email', 'artikel', 'post'];
    for (const g of genres) {
        assert.ok(catalog.STYLE_ANCHOR_META[g], `Missing STYLE_ANCHOR_META.${g}`);
        assert.ok(catalog.DEFAULT_STYLE_ANCHORS[g], `Missing DEFAULT_STYLE_ANCHORS.${g}`);
        const formattedDefault = catalog.formatStyleAnchor(g);
        assert.ok(formattedDefault.includes(catalog.STYLE_ANCHOR_META[g].header));
        assert.ok(formattedDefault.includes(catalog.DEFAULT_STYLE_ANCHORS[g]));
        assert.equal(catalog.formatStyleAnchor(g, { [g]: '   ' }), formattedDefault);
        assert.ok(catalog.formatStyleAnchor(g, { [g]: 'CUSTOM_BODY' }).includes('CUSTOM_BODY'));
    }
});

test('compileTurn and compileExpress inject custom styleAnchors without cross-genre bleed', () => {
    const customAnchors = {
        media: 'CUSTOM_MEDIA_ANCHOR_XYZ',
        email: 'CUSTOM_EMAIL_ANCHOR_XYZ',
        artikel: 'CUSTOM_ARTIKEL_ANCHOR_XYZ',
        post: 'CUSTOM_POST_ANCHOR_XYZ'
    };

    const mediaRecipe = catalog.RECIPES.find(r => r.id === 'recipe-medienanfrage');
    const emailRecipe = catalog.RECIPES.find(r => r.id === 'recipe-email');
    const artikelRecipe = catalog.RECIPES.find(r => r.id === 'recipe-artikel');
    const postRecipe = catalog.RECIPES.find(r => r.id === 'recipe-social-post');

    const mediaTurn2 = catalog.compileTurn(mediaRecipe, 1, { styleAnchors: customAnchors });
    assert.ok(mediaTurn2.includes('CUSTOM_MEDIA_ANCHOR_XYZ'));
    assert.ok(!mediaTurn2.includes('CUSTOM_EMAIL_ANCHOR_XYZ'));
    assert.ok(!mediaTurn2.includes('CUSTOM_ARTIKEL_ANCHOR_XYZ'));
    assert.ok(!mediaTurn2.includes('CUSTOM_POST_ANCHOR_XYZ'));

    const emailExpress = catalog.compileExpress(emailRecipe, {}, { styleAnchors: customAnchors });
    assert.ok(emailExpress.includes('CUSTOM_EMAIL_ANCHOR_XYZ'));
    assert.ok(!emailExpress.includes('CUSTOM_MEDIA_ANCHOR_XYZ'));

    const artikelTurn2 = catalog.compileTurn(artikelRecipe, 1, { styleAnchors: customAnchors });
    assert.ok(artikelTurn2.includes('CUSTOM_ARTIKEL_ANCHOR_XYZ'));
    assert.ok(!artikelTurn2.includes('CUSTOM_MEDIA_ANCHOR_XYZ'));

    const postTurn2 = catalog.compileTurn(postRecipe, 1, { styleAnchors: customAnchors });
    assert.ok(postTurn2.includes('CUSTOM_POST_ANCHOR_XYZ'));
    assert.ok(!postTurn2.includes('CUSTOM_MEDIA_ANCHOR_XYZ'));

    // Backward compatibility: omitting styleAnchors matches default output byte-for-byte
    assert.equal(
        catalog.compileExpress(mediaRecipe),
        catalog.compileExpress(mediaRecipe, {}, { styleAnchors: {} })
    );
});
