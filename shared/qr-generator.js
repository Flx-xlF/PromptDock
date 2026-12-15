/**
 * PromptDock Offline QR Code Generator (ES Module)
 * Zero-dependency QR Code Model 2 (Byte mode, ECC Level M, Versions 1–10)
 * Outputs crisp SVG data URIs for <img> elements with zero external network calls.
 */

// GF(256) with primitive polynomial 0x11D (x^8 + x^4 + x^3 + x^2 + 1)
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
    let x = 1;
    for (let i = 0; i < 255; i++) {
        GF_EXP[i] = x;
        GF_LOG[x] = i;
        x <<= 1;
        if (x & 0x100) x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++) {
        GF_EXP[i] = GF_EXP[i - 255];
    }
})();

function gfMul(a, b) {
    if (a === 0 || b === 0) return 0;
    return GF_EXP[GF_LOG[a] + GF_LOG[b]];
}

function rsGeneratorPoly(degree) {
    let poly = [1];
    for (let i = 0; i < degree; i++) {
        const next = new Array(poly.length + 1).fill(0);
        const factor = GF_EXP[i];
        for (let j = 0; j < poly.length; j++) {
            next[j] ^= poly[j];
            next[j + 1] ^= gfMul(poly[j], factor);
        }
        poly = next;
    }
    return poly;
}

function rsComputeEcc(data, ecCount) {
    const gen = rsGeneratorPoly(ecCount);
    const res = new Uint8Array(ecCount);
    for (let i = 0; i < data.length; i++) {
        const factor = data[i] ^ res[0];
        res.copyWithin(0, 1);
        res[ecCount - 1] = 0;
        for (let j = 0; j < ecCount; j++) {
            res[j] ^= gfMul(gen[j + 1], factor);
        }
    }
    return res;
}

// Level M capacity & block structure for Versions 1..10:
// [totalCodewords, ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data, byteCapacity]
const VERSION_TABLE_M = [
    null,
    [26, 10, 1, 16, 0, 0, 14],    // V1 (21x21)
    [44, 16, 1, 28, 0, 0, 26],    // V2 (25x25)
    [70, 26, 1, 44, 0, 0, 42],    // V3 (29x29)
    [100, 18, 2, 32, 0, 0, 62],   // V4 (33x33)
    [134, 24, 2, 43, 0, 0, 84],   // V5 (37x37)
    [172, 16, 4, 27, 0, 0, 106],  // V6 (41x41)
    [196, 18, 4, 31, 0, 0, 122],  // V7 (45x45)
    [242, 22, 2, 38, 2, 39, 152], // V8 (49x49)
    [292, 22, 3, 36, 2, 37, 180], // V9 (53x53)
    [346, 26, 4, 43, 1, 44, 213]  // V10 (57x57)
];

const ALIGNMENT_CENTERS = [
    null,
    [],
    [6, 18],
    [6, 22],
    [6, 26],
    [6, 30],
    [6, 34],
    [6, 22, 38],
    [6, 24, 42],
    [6, 26, 46],
    [6, 28, 50]
];

function selectVersion(byteLen) {
    for (let v = 1; v < VERSION_TABLE_M.length; v++) {
        if (byteLen <= VERSION_TABLE_M[v][6]) return v;
    }
    throw new Error(`QR payload too long (${byteLen} bytes; max 213 bytes for Version 10-M).`);
}

function encodeDataCodewords(bytes, version) {
    const [, , g1Blocks, g1Data, g2Blocks, g2Data] = VERSION_TABLE_M[version];
    const totalDataCodewords = g1Blocks * g1Data + g2Blocks * g2Data;
    const bits = [];
    const pushBits = (val, len) => {
        for (let i = len - 1; i >= 0; i--) {
            bits.push((val >>> i) & 1);
        }
    };

    // Byte mode indicator (0100) + 8-bit character count (versions 1..9) or 16-bit (version 10)
    pushBits(0b0100, 4);
    pushBits(bytes.length, version >= 10 ? 16 : 8);
    for (let i = 0; i < bytes.length; i++) {
        pushBits(bytes[i], 8);
    }

    const maxBits = totalDataCodewords * 8;
    const terminatorLen = Math.min(4, maxBits - bits.length);
    pushBits(0, terminatorLen);

    while (bits.length % 8 !== 0) bits.push(0);

    const codewords = [];
    for (let i = 0; i < bits.length; i += 8) {
        let byte = 0;
        for (let b = 0; b < 8; b++) byte = (byte << 1) | bits[i + b];
        codewords.push(byte);
    }

    const padBytes = [0xec, 0x11];
    let padIdx = 0;
    while (codewords.length < totalDataCodewords) {
        codewords.push(padBytes[padIdx % 2]);
        padIdx++;
    }
    return codewords;
}

function buildFinalCodewords(dataCodewords, version) {
    const [, ecPerBlock, g1Blocks, g1Data, g2Blocks, g2Data] = VERSION_TABLE_M[version];
    const dataBlocks = [];
    const ecBlocks = [];
    let offset = 0;

    for (let i = 0; i < g1Blocks; i++) {
        const block = dataCodewords.slice(offset, offset + g1Data);
        offset += g1Data;
        dataBlocks.push(block);
        ecBlocks.push(rsComputeEcc(block, ecPerBlock));
    }
    for (let i = 0; i < g2Blocks; i++) {
        const block = dataCodewords.slice(offset, offset + g2Data);
        offset += g2Data;
        dataBlocks.push(block);
        ecBlocks.push(rsComputeEcc(block, ecPerBlock));
    }

    const result = [];
    const maxDataLen = Math.max(g1Data, g2Data);
    for (let i = 0; i < maxDataLen; i++) {
        for (const block of dataBlocks) {
            if (i < block.length) result.push(block[i]);
        }
    }
    for (let i = 0; i < ecPerBlock; i++) {
        for (const ec of ecBlocks) {
            result.push(ec[i]);
        }
    }
    return result;
}

function createMatrix(version) {
    const size = version * 4 + 17;
    const modules = Array.from({ length: size }, () => new Uint8Array(size));
    const isFunction = Array.from({ length: size }, () => new Uint8Array(size));

    const setFunc = (r, c, val) => {
        if (r >= 0 && r < size && c >= 0 && c < size) {
            modules[r][c] = val ? 1 : 0;
            isFunction[r][c] = 1;
        }
    };

    const drawFinder = (top, left) => {
        for (let r = -1; r <= 7; r++) {
            for (let c = -1; c <= 7; c++) {
                const inOuter = r >= 0 && r <= 6 && c >= 0 && c <= 6;
                const onBorder = r === 0 || r === 6 || c === 0 || c === 6;
                const inInner = r >= 2 && r <= 4 && c >= 2 && c <= 4;
                setFunc(top + r, left + c, inOuter && (onBorder || inInner));
            }
        }
    };

    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    // Timing patterns
    for (let i = 8; i < size - 8; i++) {
        setFunc(6, i, i % 2 === 0);
        setFunc(i, 6, i % 2 === 0);
    }

    // Alignment patterns
    const centers = ALIGNMENT_CENTERS[version];
    for (const r of centers) {
        for (const c of centers) {
            if (isFunction[r][c]) continue;
            for (let dr = -2; dr <= 2; dr++) {
                for (let dc = -2; dc <= 2; dc++) {
                    const isDark = Math.abs(dr) === 2 || Math.abs(dc) === 2 || (dr === 0 && dc === 0);
                    setFunc(r + dr, c + dc, isDark);
                }
            }
        }
    }

    // Reserve format info areas + dark module
    for (let i = 0; i < 9; i++) {
        if (i !== 6) {
            setFunc(8, i, 0);
            setFunc(i, 8, 0);
        }
    }
    for (let i = 0; i < 8; i++) {
        setFunc(8, size - 1 - i, 0);
        if (i < 7) setFunc(size - 1 - i, 8, 0);
    }
    setFunc(size - 8, 8, 1);

    // Reserve version info areas for Version >= 7
    if (version >= 7) {
        for (let i = 0; i < 6; i++) {
            for (let j = 0; j < 3; j++) {
                setFunc(i, size - 11 + j, 0);
                setFunc(size - 11 + j, i, 0);
            }
        }
    }

    return { size, modules, isFunction };
}

function placeDataBits(matrix, codewords) {
    const { size, modules, isFunction } = matrix;
    let bitIdx = 0;
    const totalBits = codewords.length * 8;

    for (let right = size - 1; right >= 1; right -= 2) {
        if (right === 6) right = 5;
        for (let vert = 0; vert < size; vert++) {
            const upward = ((right + 1) & 2) === 0;
            const r = upward ? size - 1 - vert : vert;
            for (let j = 0; j < 2; j++) {
                const c = right - j;
                if (!isFunction[r][c]) {
                    let bit = 0;
                    if (bitIdx < totalBits) {
                        bit = (codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1;
                        bitIdx++;
                    }
                    modules[r][c] = bit;
                }
            }
        }
    }
}

function applyMask(matrix, maskPattern) {
    const { size, modules, isFunction } = matrix;
    const masked = modules.map(row => new Uint8Array(row));
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (isFunction[r][c]) continue;
            let invert = false;
            switch (maskPattern) {
                case 0: invert = (r + c) % 2 === 0; break;
                case 1: invert = r % 2 === 0; break;
                case 2: invert = c % 3 === 0; break;
                case 3: invert = (r + c) % 3 === 0; break;
                case 4: invert = (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0; break;
                case 5: invert = ((r * c) % 2) + ((r * c) % 3) === 0; break;
                case 6: invert = (((r * c) % 2) + ((r * c) % 3)) % 2 === 0; break;
                case 7: invert = (((r + c) % 2) + ((r * c) % 3)) % 2 === 0; break;
            }
            if (invert) masked[r][c] ^= 1;
        }
    }
    return masked;
}

function computeFormatBits(maskPattern) {
    // Error correction level M = 00
    const data = (0b00 << 3) | maskPattern;
    let rem = data << 10;
    for (let i = 4; i >= 0; i--) {
        if (rem & (1 << (i + 10))) {
            rem ^= 0x537 << i;
        }
    }
    return ((data << 10) | rem) ^ 0x5412;
}

function writeFormatInfo(modules, size, maskPattern) {
    const bits = computeFormatBits(maskPattern);
    for (let i = 0; i <= 5; i++) modules[8][i] = (bits >>> i) & 1;
    modules[8][7] = (bits >>> 6) & 1;
    modules[8][8] = (bits >>> 7) & 1;
    modules[7][8] = (bits >>> 8) & 1;
    for (let i = 9; i < 15; i++) modules[14 - i][8] = (bits >>> i) & 1;

    for (let i = 0; i < 8; i++) modules[size - 1 - i][8] = (bits >>> i) & 1;
    for (let i = 8; i < 15; i++) modules[8][size - 15 + i] = (bits >>> i) & 1;
    modules[size - 8][8] = 1;
}

function writeVersionInfo(modules, size, version) {
    if (version < 7) return;
    let rem = version << 12;
    for (let i = 5; i >= 0; i--) {
        if (rem & (1 << (i + 12))) {
            rem ^= 0x1f25 << i;
        }
    }
    const bits = (version << 12) | rem;
    for (let i = 0; i < 18; i++) {
        const bit = (bits >>> i) & 1;
        const a = size - 11 + (i % 3);
        const b = Math.floor(i / 3);
        modules[b][a] = bit;
        modules[a][b] = bit;
    }
}

function penaltyScore(modules, size) {
    let score = 0;
    // Rule 1: 5+ same-color modules in a row/col
    for (let r = 0; r < size; r++) {
        let runColor = modules[r][0];
        let runLen = 1;
        for (let c = 1; c < size; c++) {
            if (modules[r][c] === runColor) {
                runLen++;
            } else {
                if (runLen >= 5) score += 3 + (runLen - 5);
                runColor = modules[r][c];
                runLen = 1;
            }
        }
        if (runLen >= 5) score += 3 + (runLen - 5);
    }
    for (let c = 0; c < size; c++) {
        let runColor = modules[0][c];
        let runLen = 1;
        for (let r = 1; r < size; r++) {
            if (modules[r][c] === runColor) {
                runLen++;
            } else {
                if (runLen >= 5) score += 3 + (runLen - 5);
                runColor = modules[r][c];
                runLen = 1;
            }
        }
        if (runLen >= 5) score += 3 + (runLen - 5);
    }
    // Rule 2: 2x2 blocks
    for (let r = 0; r < size - 1; r++) {
        for (let c = 0; c < size - 1; c++) {
            const color = modules[r][c];
            if (color === modules[r][c + 1] && color === modules[r + 1][c] && color === modules[r + 1][c + 1]) {
                score += 3;
            }
        }
    }
    // Rule 4: Dark module ratio
    let dark = 0;
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) dark += modules[r][c];
    }
    const percent = (dark * 100) / (size * size);
    score += Math.floor(Math.abs(percent - 50) / 5) * 10;
    return score;
}

export function generateQrMatrix(text) {
    const bytes = new TextEncoder().encode(String(text || ''));
    const version = selectVersion(bytes.length);
    const dataCodewords = encodeDataCodewords(bytes, version);
    const finalCodewords = buildFinalCodewords(dataCodewords, version);
    const matrix = createMatrix(version);
    placeDataBits(matrix, finalCodewords);

    let bestModules = null;
    let bestScore = Infinity;
    for (let mask = 0; mask < 8; mask++) {
        const candidate = applyMask(matrix, mask);
        writeFormatInfo(candidate, matrix.size, mask);
        writeVersionInfo(candidate, matrix.size, version);
        const s = penaltyScore(candidate, matrix.size);
        if (s < bestScore) {
            bestScore = s;
            bestModules = candidate;
        }
    }
    return { size: matrix.size, modules: bestModules };
}

export function generateQrSvgDataUri(text, options = { size: 150, margin: 4 }) {
    const pixelSize = options?.size || 150;
    const margin = options?.margin ?? 4;
    const { size, modules } = generateQrMatrix(text);
    const viewBoxSize = size + margin * 2;

    let pathData = '';
    for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
            if (modules[r][c]) {
                pathData += `M${c + margin},${r + margin}h1v1h-1z`;
            }
        }
    }

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${viewBoxSize} ${viewBoxSize}" width="${pixelSize}" height="${pixelSize}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#ffffff"/><path d="${pathData}" fill="#0e0e12"/></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
