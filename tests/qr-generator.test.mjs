import test from 'node:test';
import assert from 'node:assert/strict';
import { generateQrMatrix, generateQrSvgDataUri } from '../shared/qr-generator.js';

function assertFinderPattern(matrix, top, left) {
    for (let r = 0; r < 7; r++) {
        for (let c = 0; c < 7; c++) {
            const isBorder = r === 0 || r === 6 || c === 0 || c === 6;
            const isCenter = r >= 2 && r <= 4 && c >= 2 && c <= 4;
            if (isBorder || isCenter) {
                assert.equal(matrix[top + r][left + c], 1, `Expected dark module at (${top + r}, ${left + c})`);
            } else {
                assert.equal(matrix[top + r][left + c], 0, `Expected light module at (${top + r}, ${left + c})`);
            }
        }
    }
}

test('generateQrMatrix: sizes, finder patterns, UTF-8, and max boundary', () => {
    const shortRes = generateQrMatrix('HELLO');
    assert.equal(shortRes.size, 21);
    assert.equal(shortRes.modules.length, 21);

    const gistRes = generateQrMatrix('https://api.github.com/gists/0123456789abcdef0123456789abcdef');
    assert.ok(gistRes.size >= 29, `Expected size >= 29 for Gist URL, got ${gistRes.size}`);
    assert.equal((gistRes.size - 17) % 4, 0);

    // Check all 3 corner 7x7 finder patterns
    assertFinderPattern(gistRes.modules, 0, 0);
    assertFinderPattern(gistRes.modules, 0, gistRes.size - 7);
    assertFinderPattern(gistRes.modules, gistRes.size - 7, 0);

    const utf8Res = generateQrMatrix('Grüezi! Massnahmen für die Zürcher S-Bahn.');
    assert.equal((utf8Res.size - 17) % 4, 0);

    const maxRes = generateQrMatrix('a'.repeat(213));
    assert.equal(maxRes.size, 57);
});

test('generateQrMatrix: rejects payloads > 213 bytes', () => {
    assert.throws(() => generateQrMatrix('a'.repeat(214)), /too long/i);
});

test('generateQrSvgDataUri: returns valid crispEdges SVG data URI with no external URLs', () => {
    const uri = generateQrSvgDataUri('https://api.github.com/gists/0123456789abcdef0123456789abcdef');
    assert.ok(uri.startsWith('data:image/svg+xml;charset=utf-8,'));
    const svg = decodeURIComponent(uri.slice('data:image/svg+xml;charset=utf-8,'.length));
    assert.ok(svg.includes('<svg'));
    assert.ok(svg.includes('shape-rendering="crispEdges"'));
    assert.ok(svg.includes('<path d="M'));
    const svgNoXmlns = svg.replace('xmlns="http://www.w3.org/2000/svg"', '');
    assert.equal(svgNoXmlns.includes('http://'), false);
    assert.equal(svgNoXmlns.includes('https://'), false);
});
