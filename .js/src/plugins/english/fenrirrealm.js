"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
Object.defineProperty(exports, "__esModule", { value: true });
var fetchLib = __importStar(require("@libs/fetch"));
var fetchApi = fetchLib.fetchApi;
var cheerio_1 = require("cheerio");
var filterInputs_1 = require("@libs/filterInputs");
var storage_1 = require("@libs/storage");
var aes_1 = require("@libs/aes");
var pluginError_1 = require("@libs/pluginError");
var CONTENT_SALT_V1 = 'fr-content-v1';
var FRAG_SALT_V1 = 'fr-frag-v1';
var CONTENT_SALT_V2 = 'fr-content-v2';
var FRAG_SALT_V2 = 'fr-frag-v2';
var AES_GCM_IV_LENGTH = 12;
var AES_GCM_TAG_LENGTH = 16;
var MINT_403_COOLDOWN_MS = 2 * 60 * 1000;
var BASE64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
var BASE64_LOOKUP = new Int16Array(128);
for (var i = 0; i < BASE64_LOOKUP.length; i++) {
    BASE64_LOOKUP[i] = -1;
}
for (var i = 0; i < BASE64_CHARS.length; i++) {
    BASE64_LOOKUP[BASE64_CHARS.charCodeAt(i)] = i;
}
function utf8Encode(input) {
    var out = [];
    for (var i = 0; i < input.length; i++) {
        var code = input.charCodeAt(i);
        if (code < 0x80) {
            out.push(code);
        }
        else if (code < 0x800) {
            out.push(0xc0 | (code >> 6), 0x80 | (code & 0x3f));
        }
        else if (code >= 0xd800 &&
            code <= 0xdbff &&
            i + 1 < input.length &&
            input.charCodeAt(i + 1) >= 0xdc00 &&
            input.charCodeAt(i + 1) <= 0xdfff) {
            var low = input.charCodeAt(++i);
            code = 0x10000 + (((code - 0xd800) << 10) | (low - 0xdc00));
            out.push(0xf0 | (code >> 18), 0x80 | ((code >> 12) & 0x3f), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
        }
        else {
            out.push(0xe0 | (code >> 12), 0x80 | ((code >> 6) & 0x3f), 0x80 | (code & 0x3f));
        }
    }
    return new Uint8Array(out);
}
function utf8Decode(bytes) {
    var parts = [];
    var i = 0;
    while (i < bytes.length) {
        var b0 = bytes[i++];
        if (b0 < 0x80) {
            parts.push(String.fromCharCode(b0));
        }
        else if ((b0 & 0xe0) === 0xc0 && i < bytes.length) {
            var b1 = bytes[i++];
            parts.push(String.fromCharCode(((b0 & 0x1f) << 6) | (b1 & 0x3f)));
        }
        else if ((b0 & 0xf0) === 0xe0 && i + 1 < bytes.length) {
            var b1 = bytes[i++];
            var b2 = bytes[i++];
            parts.push(String.fromCharCode(((b0 & 0x0f) << 12) | ((b1 & 0x3f) << 6) | (b2 & 0x3f)));
        }
        else if ((b0 & 0xf8) === 0xf0 && i + 2 < bytes.length) {
            var b1 = bytes[i++];
            var b2 = bytes[i++];
            var b3 = bytes[i++];
            var cp = (((b0 & 0x07) << 18) |
                ((b1 & 0x3f) << 12) |
                ((b2 & 0x3f) << 6) |
                (b3 & 0x3f)) -
                0x10000;
            parts.push(String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff)));
        }
    }
    return parts.join('');
}
var SHA256_K = new Uint32Array([
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1,
    0x923f82a4, 0xab1c5ed5, 0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3,
    0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174, 0xe49b69c1, 0xefbe4786,
    0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147,
    0x06ca6351, 0x14292967, 0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13,
    0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85, 0xa2bfe8a1, 0xa81a664b,
    0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a,
    0x5b9cca4f, 0x682e6ff3, 0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208,
    0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);
function rotr32(x, n) {
    return (x >>> n) | (x << (32 - n));
}
function sha256Bytes(input) {
    var bytes = utf8Encode(input);
    var bitLen = bytes.length * 8;
    var padLen = (((bytes.length + 8) >> 6) + 1) << 6;
    var buf = new Uint8Array(padLen);
    buf.set(bytes);
    buf[bytes.length] = 0x80;
    var view = new DataView(buf.buffer);
    view.setUint32(padLen - 4, bitLen >>> 0, false);
    view.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000) >>> 0, false);
    var h0 = 0x6a09e667;
    var h1 = 0xbb67ae85;
    var h2 = 0x3c6ef372;
    var h3 = 0xa54ff53a;
    var h4 = 0x510e527f;
    var h5 = 0x9b05688c;
    var h6 = 0x1f83d9ab;
    var h7 = 0x5be0cd19;
    var w = new Uint32Array(64);
    for (var i = 0; i < padLen; i += 64) {
        for (var j = 0; j < 16; j++) {
            w[j] = view.getUint32(i + j * 4, false);
        }
        for (var j = 16; j < 64; j++) {
            var s0 = rotr32(w[j - 15], 7) ^ rotr32(w[j - 15], 18) ^ (w[j - 15] >>> 3);
            var s1 = rotr32(w[j - 2], 17) ^ rotr32(w[j - 2], 19) ^ (w[j - 2] >>> 10);
            w[j] = (w[j - 16] + s0 + w[j - 7] + s1) >>> 0;
        }
        var a = h0;
        var b = h1;
        var c = h2;
        var d = h3;
        var e = h4;
        var f = h5;
        var g = h6;
        var h = h7;
        for (var j = 0; j < 64; j++) {
            var S1 = rotr32(e, 6) ^ rotr32(e, 11) ^ rotr32(e, 25);
            var ch = (e & f) ^ (~e & g);
            var temp1 = (h + S1 + ch + SHA256_K[j] + w[j]) >>> 0;
            var S0 = rotr32(a, 2) ^ rotr32(a, 13) ^ rotr32(a, 22);
            var maj = (a & b) ^ (a & c) ^ (b & c);
            var temp2 = (S0 + maj) >>> 0;
            h = g;
            g = f;
            f = e;
            e = (d + temp1) >>> 0;
            d = c;
            c = b;
            b = a;
            a = (temp1 + temp2) >>> 0;
        }
        h0 = (h0 + a) >>> 0;
        h1 = (h1 + b) >>> 0;
        h2 = (h2 + c) >>> 0;
        h3 = (h3 + d) >>> 0;
        h4 = (h4 + e) >>> 0;
        h5 = (h5 + f) >>> 0;
        h6 = (h6 + g) >>> 0;
        h7 = (h7 + h) >>> 0;
    }
    var out = new Uint8Array(32);
    var outView = new DataView(out.buffer);
    outView.setUint32(0, h0, false);
    outView.setUint32(4, h1, false);
    outView.setUint32(8, h2, false);
    outView.setUint32(12, h3, false);
    outView.setUint32(16, h4, false);
    outView.setUint32(20, h5, false);
    outView.setUint32(24, h6, false);
    outView.setUint32(28, h7, false);
    return out;
}
function xorshift128Next(state) {
    var t = state[0];
    var r = (t ^ (t << 11)) >>> 0;
    r = (r ^ (r >>> 8)) >>> 0;
    var o = state[3];
    state[0] = state[1];
    state[1] = state[2];
    state[2] = o;
    var f = (o ^ (o >>> 19) ^ r) >>> 0;
    state[3] = f;
    return f;
}
function unshuffleFragments(fragments, seedStr) {
    var count = fragments.length;
    if (count < 2)
        return count === 1 ? fragments[0] : '';
    var digest = sha256Bytes(seedStr);
    var view = new DataView(digest.buffer, digest.byteOffset, digest.byteLength);
    var state = new Uint32Array([
        view.getUint32(0, true),
        view.getUint32(4, true),
        view.getUint32(8, true),
        view.getUint32(12, true),
    ]);
    var perm = new Array(count);
    for (var i = 0; i < count; i++) {
        perm[i] = i;
    }
    for (var i = count - 1; i > 0; i--) {
        var j = xorshift128Next(state) % (i + 1);
        var tmp = perm[i];
        perm[i] = perm[j];
        perm[j] = tmp;
    }
    var restored = new Array(count);
    for (var i = 0; i < count; i++) {
        restored[perm[i]] = fragments[i];
    }
    return restored.join('');
}
function decodeBase64Bytes(b64) {
    var clean = b64.replace(/[\s=]+$/g, '').replace(/\s+/g, '');
    var outLen = (clean.length * 3) >> 2;
    var bytes = new Uint8Array(outLen);
    var outIdx = 0;
    var buffer = 0;
    var bits = 0;
    for (var i = 0; i < clean.length; i++) {
        var code = clean.charCodeAt(i);
        var val = code < 128 ? BASE64_LOOKUP[code] : -1;
        if (val < 0)
            continue;
        buffer = (buffer << 6) | val;
        bits += 6;
        if (bits >= 8) {
            bits -= 8;
            bytes[outIdx++] = (buffer >> bits) & 0xff;
        }
    }
    return outIdx === bytes.length ? bytes : bytes.subarray(0, outIdx);
}
var INVISIBLE_CHARS_REGEX = 
// eslint-disable-next-line no-misleading-character-class
/[\u200B-\u200D\uFEFF\u200E\u200F\u202A-\u202E\u{E0000}-\u{E007F}\u{E0100}-\u{E01EF}]/gu;
function stripInvisibleChars(text) {
    return text.replace(INVISIBLE_CHARS_REGEX, '');
}
var WATERMARK_HOMOGLYPH_MAP = {
    '\u1D00': 'a',
    '\u0299': 'b',
    '\u1D04': 'c',
    '\u1D05': 'd',
    '\u1D07': 'e',
    '\uA730': 'f',
    '\u0262': 'g',
    '\u029C': 'h',
    '\u026A': 'i',
    '\u1D0A': 'j',
    '\u1D0B': 'k',
    '\u029F': 'l',
    '\u1D0D': 'm',
    '\u0274': 'n',
    '\u1D0F': 'o',
    '\u1D18': 'p',
    '\uA7AF': 'q',
    '\u0280': 'r',
    '\uA731': 's',
    '\u1D1B': 't',
    '\u1D1C': 'u',
    '\u1D20': 'v',
    '\u1D21': 'w',
    '\u028F': 'y',
    '\u1D22': 'z',
    '\u0430': 'a',
    '\u0410': 'a',
    '\u0435': 'e',
    '\u0415': 'e',
    '\u043E': 'o',
    '\u041E': 'o',
    '\u0440': 'p',
    '\u0420': 'p',
    '\u0441': 'c',
    '\u0421': 'c',
    '\u0445': 'x',
    '\u0425': 'x',
    '\u0456': 'i',
    '\u0406': 'i',
    '\u0443': 'y',
    '\u043D': 'h',
    '\u041D': 'h',
    '\u0422': 't',
    '\u041C': 'm',
};
function normalizeForWatermarkMatch(text) {
    var out = '';
    for (var _i = 0, text_1 = text; _i < text_1.length; _i++) {
        var ch = text_1[_i];
        var mapped = WATERMARK_HOMOGLYPH_MAP[ch];
        if (mapped) {
            out += mapped;
            continue;
        }
        var code = ch.charCodeAt(0);
        if (code >= 0x41 && code <= 0x5a) {
            out += String.fromCharCode(code + 32);
        }
        else if (code >= 0xff01 && code <= 0xff5e) {
            var ascii = code - 0xfee0;
            out += String.fromCharCode(ascii >= 0x41 && ascii <= 0x5a ? ascii + 32 : ascii);
        }
        else {
            out += ch;
        }
    }
    return out;
}
var WATERMARK_SEP = '[^a-z0-9\\s<>]{0,3}';
var WATERMARK_DOT = '(?:\\s*[^a-z0-9\\s<>]+\\s*)';
var WATERMARK_LEADIN_TERMS = '(?:this\\s+(?:chapter|novel|story|content)|read\\s+|original\\s+|get\\s+|find\\s+|visit\\s+|follow\\s+|continue\\s+|sourced?\\s+|the\\s+(?:source|original|official|latest|most)|new\\s+(?:novel|chapter)|for\\s+more|check\\s+out|discover\\s+|stay\\s+|enjoy\\s+|updated\\s+|published\\s+|hosted\\s+|exclusive\\s+|access\\s+|support\\s+|you\\s+can\\s+read|please\\s+read|if\\s+you\\s+want)';
var NOVELFIRE_DOMAIN_PATTERN = '(?:https?:\\/\\/)?(?:(?:www|m)\\.)?' +
    "n".concat(WATERMARK_SEP, "[o0]").concat(WATERMARK_SEP, "v").concat(WATERMARK_SEP, "[e3]").concat(WATERMARK_SEP, "[li1|]").concat(WATERMARK_SEP) +
    '(?:\\s*[^a-z0-9\\s<>]+\\s*)?' +
    "f".concat(WATERMARK_SEP, "[i1l|]").concat(WATERMARK_SEP, "r").concat(WATERMARK_SEP, "[e3]").concat(WATERMARK_SEP) +
    "".concat(WATERMARK_DOT, "(?:net|com|org)") +
    '(?:\\s+(?:for\\s+[^.!?\\u2026"\\u201C\\u201D\\n]{1,60}|to\\s+(?:read|continue|unlock|access|view|get)[^.!?\\u2026"\\u201C\\u201D\\n]{0,50}|directly|now|today))?' +
    '[)\\]}>]*[.!?]?';
var NOVELFIRE_DOMAIN_REGEX = new RegExp(NOVELFIRE_DOMAIN_PATTERN);
var KNOWN_LEADIN_WATERMARK_REGEX = new RegExp("(?:^|\\s+)".concat(WATERMARK_LEADIN_TERMS, "(?:[^.!?\\u2026\"\\u201C\\u201D]|\\.(?=\\S)){0,90}").concat(NOVELFIRE_DOMAIN_PATTERN), 'g');
var AFTER_BOUNDARY_WATERMARK_REGEX = new RegExp("([.!?\\u2026][\"\\u201D'\\u2019)\\]]*)(\\s+(?:[^.!?\\u2026\"\\u201C\\u201D]|\\.(?=\\S)){0,100}".concat(NOVELFIRE_DOMAIN_PATTERN, ")"), 'g');
var LEADING_WATERMARK_REGEX = new RegExp("^\\s*(?:[^.!?\\u2026\"\\u201C\\u201D]|\\.(?=\\S)){0,80}".concat(NOVELFIRE_DOMAIN_PATTERN, "\\s*$"), 'g');
var STANDALONE_PROMO_CUE_REGEX = /\b(?:at|on|from|by|via|visit|read|only|source|free|chapter|story|novel|available|updated|published|content|hosted|original)\b/;
var BARE_DOMAIN_WATERMARK_REGEX = new RegExp("\\s*".concat(NOVELFIRE_DOMAIN_PATTERN), 'g');
var FLAT_ARIA_HIDDEN_DIV_REGEX = /<div\b[^>]*\baria-hidden=(?:"true"|'true')[^>]*>[^<]*<\/div>/gi;
var STYLE_TAG_REGEX = /<style\b[^>]*>[\s\S]*?<\/style>/gi;
var HIDDEN_ELEMENTS_SELECTOR = '[aria-hidden="true"], .reader-attribution, [data-fr-attr], style, script';
var READER_CONTAINER_SELECTOR = '[id^="reader-area-"], .reader-area.touch-manipulation, div.content-area';
var FIRST_NON_WS_BRACE_REGEX = /^\s*\{/;
var CHAPTER_TITLE_PREFIX_REGEX = /^chapter [0-9]+ . /i;
var WATERMARK_TLD_FAST_REGEX = /[^a-z0-9\s<>]\s*(?:[n\u0274\uFF2E\uFF4E][e\u1D07\u0435\u0415\uFF25\uFF45][t\u1D1B\u0422\uFF34\uFF54]|[c\u1D04\u0441\u0421\uFF23\uFF43][o\u1D0F\u043E\u041E\uFF2F\uFF4F][m\u1D0D\u041C\uFF2D\uFF4D]|[o\u1D0F\u043E\u041E\uFF2F\uFF4F][r\u0280\uFF32\uFF52][g\u0262\uFF27\uFF47])/i;
function removeMatchesFromText(text, regex, keepGroup1) {
    var normalized = normalizeForWatermarkMatch(text);
    regex.lastIndex = 0;
    var result = '';
    var lastIndex = 0;
    var match;
    while ((match = regex.exec(normalized)) !== null) {
        if (match[0].length === 0) {
            regex.lastIndex++;
            continue;
        }
        var keepLen = keepGroup1 && match[1] ? match[1].length : 0;
        var cutStart = match.index + keepLen;
        var cutEnd = match.index + match[0].length;
        result += text.slice(lastIndex, cutStart);
        lastIndex = cutEnd;
    }
    if (lastIndex === 0)
        return text;
    result += text.slice(lastIndex);
    return result;
}
function stripScrapedWatermarks(text) {
    if (text.length < 13 || !WATERMARK_TLD_FAST_REGEX.test(text)) {
        return text;
    }
    var normalizedInitial = normalizeForWatermarkMatch(text);
    if (!NOVELFIRE_DOMAIN_REGEX.test(normalizedInitial)) {
        return text;
    }
    var out = removeMatchesFromText(text, KNOWN_LEADIN_WATERMARK_REGEX, false);
    if (NOVELFIRE_DOMAIN_REGEX.test(normalizeForWatermarkMatch(out))) {
        out = removeMatchesFromText(out, AFTER_BOUNDARY_WATERMARK_REGEX, true);
    }
    if (out.length <= 120 &&
        STANDALONE_PROMO_CUE_REGEX.test(normalizeForWatermarkMatch(out)) &&
        NOVELFIRE_DOMAIN_REGEX.test(normalizeForWatermarkMatch(out))) {
        out = removeMatchesFromText(out, LEADING_WATERMARK_REGEX, false);
    }
    if (NOVELFIRE_DOMAIN_REGEX.test(normalizeForWatermarkMatch(out))) {
        out = removeMatchesFromText(out, BARE_DOMAIN_WATERMARK_REGEX, false);
    }
    if (out.trim() === '')
        return '';
    if (/^[\s\u00A0]/.test(text)) {
        out = out.replace(/^[\s\u00A0]+/, ' ');
    }
    else {
        out = out.replace(/^[\s\u00A0]+/, '');
    }
    if (!/[\s\u00A0]$/.test(text)) {
        out = out.replace(/[\s\u00A0]+$/, '');
    }
    return out;
}
function preStripRawHtml(html) {
    return html
        .replace(FLAT_ARIA_HIDDEN_DIV_REGEX, '')
        .replace(STYLE_TAG_REGEX, '');
}
function isAttributionText(text) {
    var trimmed = text.trim();
    return (trimmed.startsWith('Copy reference:') || trimmed.startsWith('Bookmark:'));
}
function removeAttributionElements($, root) {
    var targets = root ? root.find('span, small') : $('p, div, span, small');
    targets.each(function (_, el) {
        if (isAttributionText($(el).text())) {
            $(el).remove();
        }
    });
}
var BLOCK_OR_BREAK_TAGS = new Set([
    'br',
    'hr',
    'img',
    'p',
    'div',
    'h1',
    'h2',
    'h3',
    'h4',
    'h5',
    'h6',
    'li',
    'blockquote',
    'section',
    'article',
    'pre',
    'table',
    'ul',
    'ol',
]);
function applyRegexCutsToSegments(segments, regex, keepGroup1) {
    var fullText = segments.map(function (s) { return s.text; }).join('');
    var normalized = normalizeForWatermarkMatch(fullText);
    regex.lastIndex = 0;
    var cuts = [];
    var match;
    while ((match = regex.exec(normalized)) !== null) {
        if (match[0].length === 0) {
            regex.lastIndex++;
            continue;
        }
        var keepLen = keepGroup1 && match[1] ? match[1].length : 0;
        var cutStart = match.index + keepLen;
        var cutEnd = match.index + match[0].length;
        if (cutEnd > cutStart) {
            cuts.push([cutStart, cutEnd]);
        }
    }
    if (cuts.length === 0) {
        return false;
    }
    var offset = 0;
    var cutIdx = 0;
    for (var _i = 0, segments_1 = segments; _i < segments_1.length; _i++) {
        var seg = segments_1[_i];
        var segStart = offset;
        var segEnd = offset + seg.text.length;
        offset = segEnd;
        while (cutIdx < cuts.length && cuts[cutIdx][1] <= segStart) {
            cutIdx++;
        }
        if (cutIdx >= cuts.length || cuts[cutIdx][0] >= segEnd) {
            continue;
        }
        var rebuilt = '';
        var pos = segStart;
        var idx = cutIdx;
        while (idx < cuts.length && cuts[idx][0] < segEnd) {
            var cutStart = cuts[idx][0];
            var cutEnd = cuts[idx][1];
            if (cutStart > pos) {
                rebuilt += seg.text.slice(pos - segStart, cutStart - segStart);
            }
            if (cutEnd > pos) {
                pos = cutEnd;
            }
            if (cutEnd > segEnd) {
                break;
            }
            idx++;
        }
        if (pos < segEnd) {
            rebuilt += seg.text.slice(pos - segStart);
        }
        seg.text = rebuilt;
    }
    return true;
}
function cleanTextSegments(segments) {
    if (segments.length === 0) {
        return false;
    }
    if (segments.length === 1) {
        var seg = segments[0];
        var cleaned = stripScrapedWatermarks(seg.text);
        if (cleaned !== seg.text) {
            seg.node.data = cleaned;
            return true;
        }
        return false;
    }
    var originalFull = segments.map(function (s) { return s.text; }).join('');
    if (originalFull.length < 13 ||
        !WATERMARK_TLD_FAST_REGEX.test(originalFull) ||
        !NOVELFIRE_DOMAIN_REGEX.test(normalizeForWatermarkMatch(originalFull))) {
        return false;
    }
    var changed = applyRegexCutsToSegments(segments, KNOWN_LEADIN_WATERMARK_REGEX, false);
    var currentJoined = function () { return segments.map(function (s) { return s.text; }).join(''); };
    var joined = currentJoined();
    if (NOVELFIRE_DOMAIN_REGEX.test(normalizeForWatermarkMatch(joined))) {
        if (applyRegexCutsToSegments(segments, AFTER_BOUNDARY_WATERMARK_REGEX, true)) {
            changed = true;
            joined = currentJoined();
        }
    }
    if (joined.length <= 120 &&
        STANDALONE_PROMO_CUE_REGEX.test(normalizeForWatermarkMatch(joined)) &&
        NOVELFIRE_DOMAIN_REGEX.test(normalizeForWatermarkMatch(joined))) {
        if (applyRegexCutsToSegments(segments, LEADING_WATERMARK_REGEX, false)) {
            changed = true;
            joined = currentJoined();
        }
    }
    if (NOVELFIRE_DOMAIN_REGEX.test(normalizeForWatermarkMatch(joined))) {
        if (applyRegexCutsToSegments(segments, BARE_DOMAIN_WATERMARK_REGEX, false)) {
            changed = true;
            joined = currentJoined();
        }
    }
    if (!changed) {
        return false;
    }
    if (joined.trim() === '') {
        for (var _i = 0, segments_2 = segments; _i < segments_2.length; _i++) {
            var seg = segments_2[_i];
            seg.node.data = '';
        }
        return true;
    }
    var firstIdx = segments.findIndex(function (s) { return s.text.length > 0; });
    if (firstIdx !== -1) {
        if (firstIdx === 0 && /^[\s\u00A0]/.test(originalFull)) {
            segments[firstIdx].text = segments[firstIdx].text.replace(/^[\s\u00A0]+/, ' ');
        }
        else if (!/^[\s\u00A0]/.test(originalFull)) {
            segments[firstIdx].text = segments[firstIdx].text.replace(/^[\s\u00A0]+/, '');
        }
    }
    var lastIdx = -1;
    for (var i = segments.length - 1; i >= 0; i--) {
        if (segments[i].text.length > 0) {
            lastIdx = i;
            break;
        }
    }
    if (lastIdx !== -1 && !/[\s\u00A0]$/.test(originalFull)) {
        segments[lastIdx].text = segments[lastIdx].text.replace(/[\s\u00A0]+$/, '');
    }
    for (var _a = 0, segments_3 = segments; _a < segments_3.length; _a++) {
        var seg = segments_3[_a];
        if (seg.node.data !== seg.text) {
            seg.node.data = seg.text;
        }
    }
    return true;
}
function cleanNodeWatermarks($, node, stripInvisible) {
    var _a;
    var watermarkRemoved = false;
    var run = [];
    var inlineTags = [];
    var flushRun = function () {
        if (run.length > 0) {
            if (cleanTextSegments(run)) {
                watermarkRemoved = true;
            }
            run = [];
        }
    };
    var collect = function (child) {
        if (child.type === 'text') {
            var original = child.data || '';
            var base = stripInvisible ? stripInvisibleChars(original) : original;
            if (base !== original) {
                child.data = base;
            }
            run.push({ node: child, text: base });
            return;
        }
        if (child.type === 'tag') {
            if (BLOCK_OR_BREAK_TAGS.has(child.name)) {
                flushRun();
                if (child.name !== 'br' &&
                    child.name !== 'hr' &&
                    child.name !== 'img') {
                    if (cleanNodeWatermarks($, child, stripInvisible)) {
                        watermarkRemoved = true;
                    }
                }
                return;
            }
            inlineTags.push(child);
            var grandChildren = child.children ? child.children.slice() : [];
            for (var _i = 0, grandChildren_1 = grandChildren; _i < grandChildren_1.length; _i++) {
                var gc = grandChildren_1[_i];
                collect(gc);
            }
        }
    };
    if (node.type === 'text') {
        collect(node);
        flushRun();
        return watermarkRemoved;
    }
    if ('children' in node && Array.isArray(node.children)) {
        var children = node.children.slice();
        for (var _i = 0, children_1 = children; _i < children_1.length; _i++) {
            var child = children_1[_i];
            collect(child);
        }
        flushRun();
        if (watermarkRemoved) {
            for (var i = inlineTags.length - 1; i >= 0; i--) {
                var inlineEl = $(inlineTags[i]);
                if (inlineEl.text().trim() === '' &&
                    inlineEl.find('img, br, hr').length === 0) {
                    inlineEl.remove();
                }
            }
            if (node.type === 'tag') {
                var $el = $(node);
                if ($el.text().trim() === '' && $el.find('img, br, hr').length === 0) {
                    $el.remove();
                }
                else if (node.name === 'p' && ((_a = node.children) === null || _a === void 0 ? void 0 : _a.length)) {
                    var last = node.children[node.children.length - 1];
                    if (last.type === 'text' && last.data) {
                        last.data = last.data.replace(/[\s\u00A0]+$/, '');
                    }
                }
            }
        }
    }
    return watermarkRemoved;
}
function cleanChapterHtml(html) {
    var sanitized = stripInvisibleChars(preStripRawHtml(html));
    var $ = (0, cheerio_1.load)(sanitized, null, false);
    $(HIDDEN_ELEMENTS_SELECTOR).remove();
    if (sanitized.indexOf('Copy reference:') !== -1 ||
        sanitized.indexOf('Bookmark:') !== -1) {
        removeAttributionElements($);
    }
    if (WATERMARK_TLD_FAST_REGEX.test(sanitized) ||
        sanitized.indexOf('&#') !== -1) {
        var rootNode = $.root()[0];
        if (rootNode) {
            cleanNodeWatermarks($, rootNode, false);
        }
    }
    return $.html().trim();
}
function extractFromHtml(sourceHtml, isFragment) {
    var pre = preStripRawHtml(sourceHtml);
    var $ = (0, cheerio_1.load)(pre, null, !isFragment);
    var containers = $(READER_CONTAINER_SELECTOR);
    if (containers.length === 0) {
        return '';
    }
    containers.find(HIDDEN_ELEMENTS_SELECTOR).remove();
    var paragraphs = $(readerParagraphSelector);
    if (paragraphs.length === 0) {
        return '';
    }
    var hasAttribText = pre.indexOf('Copy reference:') !== -1 || pre.indexOf('Bookmark:') !== -1;
    var parts = [];
    paragraphs.each(function (_, el) {
        var _a;
        var $el = $(el);
        if (hasAttribText) {
            if (isAttributionText($el.text())) {
                return;
            }
            removeAttributionElements($, $el);
        }
        cleanNodeWatermarks($, el, true);
        if (el.parent == null) {
            return;
        }
        var innerHtml = (_a = $el.html()) === null || _a === void 0 ? void 0 : _a.trim();
        if (innerHtml) {
            parts.push("<p>".concat(innerHtml, "</p>"));
        }
    });
    return parts.join('\n');
}
function normalizeSlugPath(path) {
    return path.replace(/^([^/]+)\/([^/]+)\/\2\//, '$1/$2/');
}
function parseReadTokenPayload(token) {
    var _a;
    try {
        var payloadPart = (_a = token.split('.')[0]) !== null && _a !== void 0 ? _a : '';
        if (!payloadPart)
            return { vid: '', cid: null, exp: null };
        var b64 = payloadPart.replace(/-/g, '+').replace(/_/g, '/');
        var padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
        var decoded = utf8Decode(decodeBase64Bytes(padded));
        var parsed = JSON.parse(decoded);
        return {
            vid: typeof (parsed === null || parsed === void 0 ? void 0 : parsed.vid) === 'string' ? parsed.vid : '',
            cid: typeof (parsed === null || parsed === void 0 ? void 0 : parsed.cid) === 'number' && parsed.cid > 0 ? parsed.cid : null,
            exp: typeof (parsed === null || parsed === void 0 ? void 0 : parsed.exp) === 'number' && parsed.exp > 0 ? parsed.exp : null,
        };
    }
    catch (_b) {
        return { vid: '', cid: null, exp: null };
    }
}
function extractVidFromReadToken(token) {
    return parseReadTokenPayload(token).vid;
}
// The reader box also holds hidden decoy paragraphs that have text before the
// chapter does; waiting on them would read the page too early.
var visibleParagraph = 'p:not([aria-hidden="true"]):not([aria-hidden="true"] p)';
var readerParagraphSelector = [
    '[id^="reader-area-"]',
    '.reader-area.touch-manipulation',
    'div.content-area',
]
    .map(function (box) { return "".concat(box, " ").concat(visibleParagraph); })
    .join(', ');
/** The reader page runs the site's own check first; this is the most it gets. */
var WEBVIEW_TIMEOUT_MS = 60000;
var FenrirRealmPlugin = /** @class */ (function () {
    function FenrirRealmPlugin() {
        this.id = 'fenrir';
        this.name = 'Fenrir Realm';
        this.icon = 'src/en/fenrirrealm/icon.png';
        this.site = 'https://fenrirealm.com';
        this.version = '1.2.3';
        this.imageRequestInit = undefined;
        this.cachedReadToken = null;
        this.lastMintRefusal = null;
        this.readTokenGetUnsupported = false;
        this.consecutiveMint403 = 0;
        this.mintCooldownUntil = 0;
        this.hideLocked = storage_1.storage.get('hideLocked');
        this.pluginSettings = {
            hideLocked: {
                value: '',
                label: 'Hide locked chapters',
                type: 'Switch',
            },
        };
        this.filters = {
            status: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Status',
                value: '',
                options: [
                    { label: 'All', value: '' },
                    { label: 'Ongoing', value: 'on-going' },
                    { label: 'Completed', value: 'completed' },
                    { label: 'Hiatus', value: 'hiatus' },
                    { label: 'On Hold', value: 'on-hold' },
                    { label: 'Dropped', value: 'dropped' },
                ],
            },
            sort: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Sort',
                value: 'popular',
                options: [
                    { label: 'Popular', value: 'popular' },
                    { label: 'Latest', value: 'latest' },
                    { label: 'Updated', value: 'updated' },
                ],
            },
            genres: {
                type: filterInputs_1.FilterTypes.CheckboxGroup,
                label: 'Genres',
                value: [],
                options: [
                    { 'label': 'Action', 'value': '1' },
                    { 'label': 'Adult', 'value': '2' },
                    {
                        'label': 'Adventure',
                        'value': '3',
                    },
                    { 'label': 'Comedy', 'value': '4' },
                    { 'label': 'Drama', 'value': '5' },
                    {
                        'label': 'Ecchi',
                        'value': '6',
                    },
                    { 'label': 'Fantasy', 'value': '7' },
                    { 'label': 'Gender Bender', 'value': '8' },
                    {
                        'label': 'Harem',
                        'value': '9',
                    },
                    { 'label': 'Historical', 'value': '10' },
                    { 'label': 'Horror', 'value': '11' },
                    {
                        'label': 'Josei',
                        'value': '12',
                    },
                    { 'label': 'Martial Arts', 'value': '13' },
                    { 'label': 'Mature', 'value': '14' },
                    {
                        'label': 'Mecha',
                        'value': '15',
                    },
                    { 'label': 'Mystery', 'value': '16' },
                    { 'label': 'Psychological', 'value': '17' },
                    {
                        'label': 'Romance',
                        'value': '18',
                    },
                    { 'label': 'School Life', 'value': '19' },
                    { 'label': 'Sci-fi', 'value': '20' },
                    {
                        'label': 'Seinen',
                        'value': '21',
                    },
                    { 'label': 'Shoujo', 'value': '22' },
                    { 'label': 'Shoujo Ai', 'value': '23' },
                    {
                        'label': 'Shounen',
                        'value': '24',
                    },
                    { 'label': 'Shounen Ai', 'value': '25' },
                    { 'label': 'Slice of Life', 'value': '26' },
                    {
                        'label': 'Smut',
                        'value': '27',
                    },
                    { 'label': 'Sports', 'value': '28' },
                    { 'label': 'Supernatural', 'value': '29' },
                    {
                        'label': 'Tragedy',
                        'value': '30',
                    },
                    { 'label': 'Wuxia', 'value': '31' },
                    { 'label': 'Xianxia', 'value': '32' },
                    {
                        'label': 'Xuanhuan',
                        'value': '33',
                    },
                    { 'label': 'Yaoi', 'value': '34' },
                    { 'label': 'Yuri', 'value': '35' },
                ],
            },
        };
    }
    FenrirRealmPlugin.prototype.setCachedReadToken = function (token, expiresAt) {
        if (!token)
            return;
        var parsed = parseReadTokenPayload(token);
        var resolvedExp = typeof expiresAt === 'number' && expiresAt > 0
            ? expiresAt
            : parsed.exp !== null
                ? parsed.exp
                : Math.floor(Date.now() / 1000) + 300;
        this.cachedReadToken = {
            value: token,
            vid: parsed.vid,
            expiresAt: resolvedExp,
            cid: parsed.cid !== null ? parsed.cid : null,
        };
    };
    FenrirRealmPlugin.prototype.getActiveTokenValue = function () {
        if (!this.cachedReadToken)
            return null;
        if (this.cachedReadToken.expiresAt * 1000 - Date.now() < 5000) {
            this.cachedReadToken = null;
            return null;
        }
        return this.cachedReadToken.value;
    };
    FenrirRealmPlugin.prototype.getCachedReadToken = function (chapterId) {
        var value = this.getActiveTokenValue();
        if (!value || !this.cachedReadToken)
            return null;
        if (chapterId != null &&
            this.cachedReadToken.cid !== null &&
            this.cachedReadToken.cid !== chapterId) {
            return null;
        }
        return value;
    };
    FenrirRealmPlugin.prototype.captureReadTokenHeader = function (res) {
        var _a, _b, _c, _d;
        var issued = (_b = (_a = res.headers) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, 'x-read-token-issued');
        if (!issued)
            return;
        this.consecutiveMint403 = 0;
        this.mintCooldownUntil = 0;
        var expHeader = (_d = (_c = res.headers) === null || _c === void 0 ? void 0 : _c.get) === null || _d === void 0 ? void 0 : _d.call(_c, 'x-read-token-expires-at');
        var parsedExp = expHeader ? parseInt(expHeader, 10) : NaN;
        this.setCachedReadToken(issued, Number.isFinite(parsedExp) ? parsedExp : null);
    };
    FenrirRealmPlugin.prototype.resolveRemintTarget = function (data, fallbackId) {
        return (data.remint_chapter_uuid ||
            data.remint_chapter_id ||
            data.uuid ||
            data.id ||
            fallbackId ||
            null);
    };
    FenrirRealmPlugin.prototype.buildChapterHeaders = function () {
        var headers = {
            'Accept': 'application/json',
            'X-Accepts-Encrypted-Content': '3',
        };
        var activeToken = this.getActiveTokenValue();
        if (activeToken) {
            headers['Cookie'] = "fr_read=".concat(activeToken);
        }
        return headers;
    };
    FenrirRealmPlugin.prototype.hasFetchViaWebview = function () {
        var fetchViaWebview = fetchLib
            .fetchViaWebview;
        return typeof fetchViaWebview === 'function';
    };
    FenrirRealmPlugin.prototype.canAttemptMint = function (remintTarget, attemptedTarget, initialRefused403) {
        if (Date.now() < this.mintCooldownUntil) {
            return false;
        }
        if (initialRefused403 &&
            (remintTarget == null ||
                String(remintTarget) === String(attemptedTarget !== null && attemptedTarget !== void 0 ? attemptedTarget : ''))) {
            return false;
        }
        return true;
    };
    FenrirRealmPlugin.prototype.createRateLimitedError = function () {
        return (0, pluginError_1.createPluginError)(pluginError_1.PluginError.RateLimited, {
            status: 429,
            message: 'Rate limited by Fenrir Realm (Too Many Attempts). Please wait a moment before loading more chapters.',
        });
    };
    FenrirRealmPlugin.prototype.remintAndRefetch = function (apiUrl, remintTarget) {
        return __awaiter(this, void 0, void 0, function () {
            var retryRes;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.mintReadToken(remintTarget)];
                    case 1:
                        if (!(_a.sent())) {
                            return [2 /*return*/, null];
                        }
                        return [4 /*yield*/, fetchApi(apiUrl, {
                                headers: this.buildChapterHeaders(),
                            })];
                    case 2:
                        retryRes = _a.sent();
                        if (retryRes.status === 429) {
                            throw this.createRateLimitedError();
                        }
                        this.captureReadTokenHeader(retryRes);
                        return [2 /*return*/, retryRes];
                }
            });
        });
    };
    FenrirRealmPlugin.prototype.mintReadToken = function (chapterTarget) {
        return __awaiter(this, void 0, void 0, function () {
            var payload_1, requestMint, activeToken, data, _a;
            var _this = this;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        this.lastMintRefusal = null;
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 5, , 6]);
                        payload_1 = {};
                        if (chapterTarget !== null &&
                            chapterTarget !== undefined &&
                            chapterTarget !== '') {
                            payload_1.chapter_id = String(chapterTarget);
                        }
                        requestMint = function (cookieToken) { return __awaiter(_this, void 0, void 0, function () {
                            var headers, res, data;
                            return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0:
                                        headers = {
                                            'Content-Type': 'application/json',
                                            'Accept': 'application/json',
                                        };
                                        if (cookieToken) {
                                            headers['Cookie'] = "fr_read=".concat(cookieToken);
                                        }
                                        return [4 /*yield*/, fetchApi("".concat(this.site, "/api/read-token"), {
                                                method: 'POST',
                                                headers: headers,
                                                body: JSON.stringify(payload_1),
                                            })];
                                    case 1:
                                        res = _a.sent();
                                        if (!res.ok) {
                                            this.lastMintRefusal = res;
                                            return [2 /*return*/, null];
                                        }
                                        return [4 /*yield*/, res.json()];
                                    case 2:
                                        data = _a.sent();
                                        return [2 /*return*/, (data === null || data === void 0 ? void 0 : data.active) &&
                                                typeof data.token === 'string' &&
                                                data.token !== ''
                                                ? data
                                                : null];
                                }
                            });
                        }); };
                        activeToken = this.getActiveTokenValue();
                        return [4 /*yield*/, requestMint(activeToken)];
                    case 2:
                        data = _c.sent();
                        if (!(!data && activeToken)) return [3 /*break*/, 4];
                        this.cachedReadToken = null;
                        return [4 /*yield*/, requestMint(null)];
                    case 3:
                        data = _c.sent();
                        _c.label = 4;
                    case 4:
                        if (data) {
                            this.lastMintRefusal = null;
                            this.consecutiveMint403 = 0;
                            this.mintCooldownUntil = 0;
                            this.setCachedReadToken(data.token, data.expires_at);
                            return [2 /*return*/, true];
                        }
                        this.cachedReadToken = null;
                        if (((_b = this.lastMintRefusal) === null || _b === void 0 ? void 0 : _b.status) === 403 && this.hasFetchViaWebview()) {
                            this.consecutiveMint403++;
                            if (this.consecutiveMint403 >= 2) {
                                this.mintCooldownUntil = Date.now() + MINT_403_COOLDOWN_MS;
                            }
                        }
                        return [2 /*return*/, false];
                    case 5:
                        _a = _c.sent();
                        return [2 /*return*/, false];
                    case 6: return [2 /*return*/];
                }
            });
        });
    };
    FenrirRealmPlugin.prototype.verifyInWebViewError = function (refusal) {
        var error = new Error('Chapter is protected by Cloudflare Turnstile. Please open this chapter in WebView to verify and try again.');
        if (refusal && !refusal.ok) {
            error.status = refusal.status;
            error.response = refusal;
        }
        else {
            error.status = 403;
        }
        return error;
    };
    FenrirRealmPlugin.prototype.getReadToken = function (chapterId) {
        return __awaiter(this, void 0, void 0, function () {
            var cached, headers, activeToken, res, data, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        cached = this.getCachedReadToken(chapterId);
                        if (cached !== null)
                            return [2 /*return*/, cached];
                        if (this.readTokenGetUnsupported)
                            return [2 /*return*/, null];
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 4, , 5]);
                        headers = {
                            'Accept': 'application/json',
                        };
                        activeToken = this.getActiveTokenValue();
                        if (activeToken) {
                            headers['Cookie'] = "fr_read=".concat(activeToken);
                        }
                        return [4 /*yield*/, fetchApi("".concat(this.site, "/api/read-token"), {
                                method: 'GET',
                                headers: headers,
                            })];
                    case 2:
                        res = _b.sent();
                        if (res.status === 405) {
                            this.readTokenGetUnsupported = true;
                            return [2 /*return*/, null];
                        }
                        if (!res.ok)
                            return [2 /*return*/, null];
                        return [4 /*yield*/, res.json()];
                    case 3:
                        data = _b.sent();
                        if ((data === null || data === void 0 ? void 0 : data.active) && typeof data.token === 'string' && data.token !== '') {
                            this.setCachedReadToken(data.token, typeof data.expires_at === 'number' ? data.expires_at : null);
                            return [2 /*return*/, data.token];
                        }
                        return [2 /*return*/, null];
                    case 4:
                        _a = _b.sent();
                        return [2 /*return*/, null];
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    FenrirRealmPlugin.prototype.getChapterCid = function (data) {
        if (typeof data.content_cid === 'number' && data.content_cid > 0) {
            return data.content_cid;
        }
        if (typeof data.id === 'number' && data.id > 0) {
            return data.id;
        }
        return null;
    };
    FenrirRealmPlugin.prototype.decryptWithToken = function (chapterData, token) {
        var _a;
        try {
            var isV2 = chapterData.content_scheme === 'fragmented-v2';
            var vid = isV2
                ? ((_a = this.cachedReadToken) === null || _a === void 0 ? void 0 : _a.value) === token
                    ? this.cachedReadToken.vid
                    : extractVidFromReadToken(token)
                : '';
            var cid = this.getChapterCid(chapterData);
            var saltTarget = cid !== null && cid !== undefined
                ? cid
                : chapterData.uuid || chapterData.id || '';
            var b64Cipher = Array.isArray(chapterData.content)
                ? unshuffleFragments(chapterData.content, isV2
                    ? "".concat(token, ":").concat(vid, ":").concat(saltTarget, ":").concat(FRAG_SALT_V2)
                    : "".concat(token, ":").concat(saltTarget, ":").concat(FRAG_SALT_V1))
                : typeof chapterData.content === 'string'
                    ? chapterData.content
                    : '';
            if (!b64Cipher)
                return null;
            var raw = decodeBase64Bytes(b64Cipher);
            if (raw.length <= AES_GCM_IV_LENGTH + AES_GCM_TAG_LENGTH)
                return null;
            var keySeed = isV2 && vid !== ''
                ? "".concat(token, ":").concat(vid, ":").concat(saltTarget, ":").concat(CONTENT_SALT_V2)
                : "".concat(token, ":").concat(saltTarget, ":").concat(CONTENT_SALT_V1);
            var keyBytes = sha256Bytes(keySeed);
            var iv = raw.subarray(0, AES_GCM_IV_LENGTH);
            var ciphertextWithTag = raw.subarray(AES_GCM_IV_LENGTH);
            var decrypted = (0, aes_1.gcm)(keyBytes, iv).decrypt(ciphertextWithTag);
            return utf8Decode(decrypted);
        }
        catch (_b) {
            return null;
        }
    };
    FenrirRealmPlugin.prototype.formatChapterContent = function (content) {
        if (FIRST_NON_WS_BRACE_REGEX.test(content)) {
            try {
                // Attempt 1: Handle legacy stringified TipTap JSON AST schema
                var parsedContent = JSON.parse(content);
                if (parsedContent.type === 'doc' ||
                    parsedContent.type === 'systemWindow') {
                    var rendered = parsedContent.content
                        .map(function (node) {
                        var _a, _b, _c;
                        if (node.type === 'paragraph') {
                            var innerHtml = ((_a = node.content) === null || _a === void 0 ? void 0 : _a.map(function (c) {
                                var _a;
                                if (c.type === 'text') {
                                    var text = c.text;
                                    if (c.marks) {
                                        for (var _i = 0, _b = c.marks; _i < _b.length; _i++) {
                                            var mark = _b[_i];
                                            if (mark.type === 'bold')
                                                text = "<b>".concat(text, "</b>");
                                            if (mark.type === 'italic')
                                                text = "<i>".concat(text, "</i>");
                                            if (mark.type === 'underline')
                                                text = "<u>".concat(text, "</u>");
                                            if (mark.type === 'strike')
                                                text = "<strike>".concat(text, "</strike>");
                                            if (mark.type === 'link')
                                                text = "<a href=\"".concat((_a = mark.attrs) === null || _a === void 0 ? void 0 : _a.href, "\">").concat(text, "</a>");
                                        }
                                    }
                                    return text;
                                }
                                if (c.type === 'hardBreak')
                                    return '<br>';
                                return '';
                            }).join('')) || '';
                            return "<p>".concat(innerHtml, "</p>");
                        }
                        if (node.type === 'heading') {
                            var level = ((_b = node.attrs) === null || _b === void 0 ? void 0 : _b.level) || 1;
                            var innerHtml = ((_c = node.content) === null || _c === void 0 ? void 0 : _c.map(function (c) { return c.text; }).join('')) || '';
                            return "<h".concat(level, ">").concat(innerHtml, "</h").concat(level, ">");
                        }
                        return '';
                    })
                        .join('\n');
                    return cleanChapterHtml(rendered);
                }
            }
            catch (_a) {
                // Fall through to HTML cleaner
            }
        }
        /**
         * HTML Response Cleaner:
         * Fenrir Realm inserts anti-scraping & watermark elements:
         * 1. Scramble hidden divs (`[aria-hidden="true"]`)
         * 2. Inline `<style>` blocks
         * 3. Reader attributions / Copy references (`.reader-attribution`, `[data-fr-attr]`)
         * 4. Zero-width characters (`\u200B-\u200D\uFEFF`)
         * 5. Scraped aggregator watermarks (e.g. `novel•fire.net`)
         */
        return cleanChapterHtml(content);
    };
    FenrirRealmPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var params, res;
            var _this = this;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        params = new URLSearchParams({
                            page: pageNo.toString(),
                            per_page: '20',
                            sort: showLatestNovels ? 'latest' : filters.sort.value,
                        });
                        if (filters.status.value) {
                            params.append('statuses[]', filters.status.value);
                        }
                        filters.genres.value.forEach(function (g) { return params.append('genres[]', g); });
                        return [4 /*yield*/, fetchApi("".concat(this.site, "/api/new/v2/series?").concat(params.toString())).then(function (r) { return __awaiter(_this, void 0, void 0, function () {
                                var error;
                                return __generator(this, function (_a) {
                                    error = new Error('There was an error fetching the data from the server. Please try to open it in WebView');
                                    // Keep the real HTTP status so a block page is distinguishable from a
                                    // parsing failure.
                                    if (!r.ok) {
                                        error.status = r.status;
                                        throw error;
                                    }
                                    return [2 /*return*/, r.json().catch(function () {
                                            throw error;
                                        })];
                                });
                            }); })];
                    case 1:
                        res = _c.sent();
                        return [2 /*return*/, (res.data || []).map(function (r) { return _this.parseNovelFromApi(r); })];
                }
            });
        });
    };
    FenrirRealmPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var cleanNovelPath, _a, initialChaptersRes, initialSeriesRes, apiRes, slugMatch, searchSlug, words, SearchStr, searchRes, seriesUrl, _b, seriesData, rawChapters, summaryCheerio, summaryParagraphs, novel, chapters;
            var _c, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        cleanNovelPath = novelPath;
                        return [4 /*yield*/, Promise.all([
                                fetchApi("".concat(this.site, "/api/new/v2/series/").concat(novelPath, "/chapters"), {}),
                                fetchApi("".concat(this.site, "/api/new/v2/series/").concat(novelPath), {}),
                            ])];
                    case 1:
                        _a = _e.sent(), initialChaptersRes = _a[0], initialSeriesRes = _a[1];
                        apiRes = initialChaptersRes;
                        if (!!apiRes.ok) return [3 /*break*/, 6];
                        slugMatch = novelPath.match(/^\d+-(.+)$/);
                        searchSlug = slugMatch ? slugMatch[1] : novelPath;
                        return [4 /*yield*/, fetchApi("".concat(this.site, "/api/new/v2/series/").concat(searchSlug, "/chapters"), {})];
                    case 2:
                        apiRes = _e.sent();
                        cleanNovelPath = searchSlug;
                        if (!!apiRes.ok) return [3 /*break*/, 5];
                        words = searchSlug.replace(/-/g, ' ').split(' ');
                        SearchStr = words.find(function (w) { return w.length > 3; }) || words[0];
                        return [4 /*yield*/, fetchApi("".concat(this.site, "/api/series/filter?page=1&per_page=20&search=").concat(encodeURIComponent(SearchStr))).then(function (r) { return r.json(); })];
                    case 3:
                        searchRes = _e.sent();
                        if (!(searchRes.data && searchRes.data.length > 0)) return [3 /*break*/, 5];
                        cleanNovelPath = searchRes.data[0].slug;
                        return [4 /*yield*/, fetchApi("".concat(this.site, "/api/new/v2/series/").concat(cleanNovelPath, "/chapters"), {})];
                    case 4:
                        apiRes = _e.sent();
                        _e.label = 5;
                    case 5:
                        if (!apiRes.ok) {
                            throw new Error('Novel not found. It may have been removed or its URL changed significantly.');
                        }
                        _e.label = 6;
                    case 6:
                        seriesUrl = "".concat(this.site, "/api/new/v2/series/").concat(cleanNovelPath);
                        return [4 /*yield*/, Promise.all([
                                cleanNovelPath === novelPath && initialSeriesRes.ok
                                    ? initialSeriesRes.json()
                                    : fetchApi(seriesUrl).then(function (r) {
                                        (0, pluginError_1.checkResponse)(r);
                                        return r.json();
                                    }),
                                apiRes.json(),
                            ])];
                    case 7:
                        _b = _e.sent(), seriesData = _b[0], rawChapters = _b[1];
                        summaryCheerio = (0, cheerio_1.load)(seriesData.description || '');
                        summaryParagraphs = summaryCheerio('p');
                        novel = {
                            path: cleanNovelPath,
                            name: seriesData.title || '',
                            summary: summaryParagraphs.length > 0
                                ? summaryParagraphs
                                    .map(function (_, el) { return summaryCheerio(el).text(); })
                                    .get()
                                    .join('\n\n')
                                : summaryCheerio.text() || '',
                            author: ((_c = seriesData.user) === null || _c === void 0 ? void 0 : _c.name) || ((_d = seriesData.user) === null || _d === void 0 ? void 0 : _d.username) || '',
                            cover: seriesData.cover ? this.site + '/' + seriesData.cover : undefined,
                            genres: (seriesData.genres || []).map(function (g) { return g.name; }).join(','),
                            status: seriesData.status || 'Unknown',
                        };
                        chapters = rawChapters;
                        if (this.hideLocked) {
                            chapters = chapters.filter(function (c) { var _a; return !((_a = c.locked) === null || _a === void 0 ? void 0 : _a.price); });
                        }
                        novel.chapters = chapters
                            .map(function (c) {
                            var _a, _b, _c, _d, _e, _f;
                            var rawPath = cleanNovelPath +
                                (((_a = c.group) === null || _a === void 0 ? void 0 : _a.index) == null ? '' : '/' + ((_b = c.group) === null || _b === void 0 ? void 0 : _b.slug)) +
                                '/' +
                                (c.slug || 'chapter-' + c.number);
                            var resolvedPath = normalizeSlugPath(rawPath);
                            var chapterTarget = c.uuid || c.id;
                            return {
                                name: (((_c = c.locked) === null || _c === void 0 ? void 0 : _c.price) ? '🔒 ' : '') +
                                    (((_d = c.group) === null || _d === void 0 ? void 0 : _d.index) == null ? '' : 'Vol ' + ((_e = c.group) === null || _e === void 0 ? void 0 : _e.index) + ' ') +
                                    'Chapter ' +
                                    c.number +
                                    (c.title && c.title.trim() != 'Chapter ' + c.number
                                        ? ' - ' + c.title.replace(CHAPTER_TITLE_PREFIX_REGEX, '')
                                        : ''),
                                path: resolvedPath + (chapterTarget ? "~~".concat(chapterTarget) : ''),
                                releaseTime: c.created_at,
                                chapterNumber: c.number + (((_f = c.group) === null || _f === void 0 ? void 0 : _f.index) || 0) * 10000,
                            };
                        })
                            .sort(function (a, b) { return a.chapterNumber - b.chapterNumber; });
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    FenrirRealmPlugin.prototype.extractChapterHtml = function (body) {
        if (/confirm you['’]re human to continue reading/i.test(body)) {
            return '';
        }
        var markerIdx = body.indexOf('id="reader-area-');
        if (markerIdx !== -1) {
            var tagStart = body.lastIndexOf('<', markerIdx);
            if (tagStart !== -1) {
                var sliced = extractFromHtml(body.slice(tagStart), true);
                if (sliced) {
                    return sliced;
                }
            }
        }
        return extractFromHtml(body, false);
    };
    FenrirRealmPlugin.prototype.fetchChapterViaWebview = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var fetchViaWebview, res, extracted, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        fetchViaWebview = fetchLib.fetchViaWebview;
                        if (typeof fetchViaWebview !== 'function') {
                            return [2 /*return*/, null];
                        }
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, fetchViaWebview(this.resolveUrl(chapterPath), {
                                waitForSelector: readerParagraphSelector,
                                timeoutMs: WEBVIEW_TIMEOUT_MS,
                                settleMs: 400,
                            })];
                    case 2:
                        res = _b.sent();
                        if (!(res === null || res === void 0 ? void 0 : res.ok) || !res.html) {
                            return [2 /*return*/, null];
                        }
                        extracted = this.extractChapterHtml(res.html);
                        if (extracted) {
                            this.consecutiveMint403 = 0;
                            this.mintCooldownUntil = 0;
                            return [2 /*return*/, extracted];
                        }
                        return [2 /*return*/, null];
                    case 3:
                        _a = _b.sent();
                        return [2 /*return*/, null];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    FenrirRealmPlugin.prototype.fetchViaWebviewOrThrow = function (chapterPath, res) {
        return __awaiter(this, void 0, void 0, function () {
            var webviewContent;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.fetchChapterViaWebview(chapterPath)];
                    case 1:
                        webviewContent = _a.sent();
                        if (webviewContent) {
                            return [2 /*return*/, webviewContent];
                        }
                        throw this.verifyInWebViewError(res);
                }
            });
        });
    };
    FenrirRealmPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, rawSlugPath, rawChapterId, slugPath, chapterId, apiUrl, initialCid, attemptedMintTarget, initialMintRefused403, minted, res, novelSlug, chaptersRes, list, targetSlug_1, matched, targetId, _b, retryRes, json, remintTarget, retryRes, tokenCid, token, decrypted, remintTarget, retryRes, retryJson, retryCid, freshToken, url, result, body, chapterText, webviewContent, jsonUrl, jsonRes, json, nodes, data, contentStr, _c;
            var _d, _e, _f, _g, _h;
            return __generator(this, function (_j) {
                switch (_j.label) {
                    case 0:
                        _a = chapterPath.split('~~'), rawSlugPath = _a[0], rawChapterId = _a[1];
                        slugPath = normalizeSlugPath(rawSlugPath);
                        chapterId = rawChapterId && rawChapterId !== 'undefined' ? rawChapterId : undefined;
                        this.lastMintRefusal = null;
                        apiUrl = chapterId
                            ? "".concat(this.site, "/api/new/v2/chapters/").concat(chapterId)
                            : "".concat(this.site, "/api/new/v2/series/").concat(slugPath);
                        initialCid = chapterId && /^\d+$/.test(chapterId) ? parseInt(chapterId, 10) : null;
                        initialMintRefused403 = false;
                        if (!(this.getCachedReadToken(initialCid) === null &&
                            Date.now() >= this.mintCooldownUntil)) return [3 /*break*/, 2];
                        attemptedMintTarget = chapterId || null;
                        return [4 /*yield*/, this.mintReadToken(attemptedMintTarget)];
                    case 1:
                        minted = _j.sent();
                        if (!minted && ((_d = this.lastMintRefusal) === null || _d === void 0 ? void 0 : _d.status) === 403) {
                            initialMintRefused403 = true;
                        }
                        _j.label = 2;
                    case 2: return [4 /*yield*/, fetchApi(apiUrl, { headers: this.buildChapterHeaders() })];
                    case 3:
                        res = _j.sent();
                        if (!(!res.ok && res.status === 404)) return [3 /*break*/, 10];
                        novelSlug = slugPath.split('/')[0];
                        _j.label = 4;
                    case 4:
                        _j.trys.push([4, 9, , 10]);
                        return [4 /*yield*/, fetchApi("".concat(this.site, "/api/new/v2/series/").concat(novelSlug, "/chapters"))];
                    case 5:
                        chaptersRes = _j.sent();
                        if (!chaptersRes.ok) return [3 /*break*/, 8];
                        return [4 /*yield*/, chaptersRes.json()];
                    case 6:
                        list = _j.sent();
                        targetSlug_1 = slugPath.split('/').slice(1).join('/');
                        matched = list.find(function (c) {
                            var _a;
                            var chSlug = c.slug || "chapter-".concat(c.number);
                            return ((c.uuid && c.uuid === chapterId) ||
                                (c.id && String(c.id) === chapterId) ||
                                chSlug === targetSlug_1 ||
                                (((_a = c.group) === null || _a === void 0 ? void 0 : _a.slug) ? "".concat(c.group.slug, "/").concat(chSlug) : chSlug) ===
                                    targetSlug_1 ||
                                chSlug === slugPath);
                        });
                        targetId = (matched === null || matched === void 0 ? void 0 : matched.uuid) || (matched === null || matched === void 0 ? void 0 : matched.id);
                        if (!targetId) return [3 /*break*/, 8];
                        apiUrl = "".concat(this.site, "/api/new/v2/chapters/").concat(targetId);
                        return [4 /*yield*/, fetchApi(apiUrl, {
                                headers: this.buildChapterHeaders(),
                            })];
                    case 7:
                        res = _j.sent();
                        _j.label = 8;
                    case 8: return [3 /*break*/, 10];
                    case 9:
                        _b = _j.sent();
                        return [3 /*break*/, 10];
                    case 10:
                        if (res.status === 429) {
                            throw this.createRateLimitedError();
                        }
                        this.captureReadTokenHeader(res);
                        if (!(res.status === 403)) return [3 /*break*/, 13];
                        if (!(!initialMintRefused403 && Date.now() >= this.mintCooldownUntil)) return [3 /*break*/, 12];
                        return [4 /*yield*/, this.remintAndRefetch(apiUrl, chapterId || null)];
                    case 11:
                        retryRes = _j.sent();
                        if (retryRes) {
                            res = retryRes;
                        }
                        _j.label = 12;
                    case 12:
                        if (!res.ok && res.status === 403) {
                            return [2 /*return*/, this.fetchViaWebviewOrThrow(chapterPath, ((_e = this.lastMintRefusal) === null || _e === void 0 ? void 0 : _e.status) === 403 ? this.lastMintRefusal : res)];
                        }
                        _j.label = 13;
                    case 13:
                        if (res.status === 401 || res.status === 503) {
                            return [2 /*return*/, this.fetchViaWebviewOrThrow(chapterPath, res)];
                        }
                        if (!res.ok) return [3 /*break*/, 25];
                        return [4 /*yield*/, res.json()];
                    case 14:
                        json = _j.sent();
                        this.captureReadTokenHeader(res);
                        if (!(json.content_format === 'locked')) return [3 /*break*/, 17];
                        if (((_f = json.locked) === null || _f === void 0 ? void 0 : _f.price) &&
                            json.locked.price > 0 &&
                            !((_g = json.bought) === null || _g === void 0 ? void 0 : _g.bought_at) &&
                            !json.bypass) {
                            throw new Error('This chapter is locked (paid). Please unlock it on Fenrir Realm first.');
                        }
                        remintTarget = this.resolveRemintTarget(json, chapterId);
                        if (!this.canAttemptMint(remintTarget, attemptedMintTarget, initialMintRefused403)) return [3 /*break*/, 17];
                        return [4 /*yield*/, this.remintAndRefetch(apiUrl, remintTarget)];
                    case 15:
                        retryRes = _j.sent();
                        if (!(retryRes === null || retryRes === void 0 ? void 0 : retryRes.ok)) return [3 /*break*/, 17];
                        return [4 /*yield*/, retryRes.json()];
                    case 16:
                        json = _j.sent();
                        _j.label = 17;
                    case 17:
                        if (!(json.content_format === 'encrypted')) return [3 /*break*/, 24];
                        tokenCid = this.getChapterCid(json);
                        return [4 /*yield*/, this.getReadToken(tokenCid)];
                    case 18:
                        token = _j.sent();
                        decrypted = token ? this.decryptWithToken(json, token) : null;
                        if (!!decrypted) return [3 /*break*/, 23];
                        remintTarget = this.resolveRemintTarget(json, chapterId);
                        if (!this.canAttemptMint(remintTarget, attemptedMintTarget, initialMintRefused403)) return [3 /*break*/, 23];
                        return [4 /*yield*/, this.remintAndRefetch(apiUrl, remintTarget)];
                    case 19:
                        retryRes = _j.sent();
                        if (!(retryRes === null || retryRes === void 0 ? void 0 : retryRes.ok)) return [3 /*break*/, 23];
                        return [4 /*yield*/, retryRes.json()];
                    case 20:
                        retryJson = _j.sent();
                        retryCid = this.getChapterCid(retryJson);
                        if (!(retryJson.content_format === 'encrypted')) return [3 /*break*/, 22];
                        return [4 /*yield*/, this.getReadToken(retryCid)];
                    case 21:
                        freshToken = _j.sent();
                        decrypted = freshToken
                            ? this.decryptWithToken(retryJson, freshToken)
                            : null;
                        return [3 /*break*/, 23];
                    case 22:
                        if (retryJson.content_format !== 'locked' &&
                            typeof retryJson.content === 'string' &&
                            retryJson.content) {
                            decrypted = retryJson.content;
                        }
                        _j.label = 23;
                    case 23:
                        if (decrypted) {
                            return [2 /*return*/, this.formatChapterContent(decrypted)];
                        }
                        json = __assign(__assign({}, json), { content: '', content_format: 'locked' });
                        _j.label = 24;
                    case 24:
                        if (json.content_format === 'locked') {
                            this.cachedReadToken = null;
                            return [2 /*return*/, this.fetchViaWebviewOrThrow(chapterPath, this.lastMintRefusal)];
                        }
                        if (typeof json.content === 'string' && json.content) {
                            return [2 /*return*/, this.formatChapterContent(json.content)];
                        }
                        _j.label = 25;
                    case 25:
                        url = this.resolveUrl(chapterPath);
                        return [4 /*yield*/, fetchApi(url)];
                    case 26:
                        result = _j.sent();
                        return [4 /*yield*/, result.text()];
                    case 27:
                        body = _j.sent();
                        chapterText = this.extractChapterHtml(body);
                        if (chapterText) {
                            return [2 /*return*/, chapterText];
                        }
                        return [4 /*yield*/, this.fetchChapterViaWebview(chapterPath)];
                    case 28:
                        webviewContent = _j.sent();
                        if (webviewContent) {
                            return [2 /*return*/, webviewContent];
                        }
                        _j.label = 29;
                    case 29:
                        _j.trys.push([29, 32, , 33]);
                        jsonUrl = "".concat(this.resolveUrl(chapterPath), "/__data.json?x-sveltekit-invalidated=001");
                        return [4 /*yield*/, fetchApi(jsonUrl)];
                    case 30:
                        jsonRes = _j.sent();
                        return [4 /*yield*/, jsonRes.json()];
                    case 31:
                        json = _j.sent();
                        nodes = json.nodes;
                        data = (_h = nodes === null || nodes === void 0 ? void 0 : nodes.find(function (n) { return n.type === 'data'; })) === null || _h === void 0 ? void 0 : _h.data;
                        if (data) {
                            contentStr = data.find(function (d) { return typeof d === 'string' && d.includes('{"type":"doc"'); });
                            if (contentStr) {
                                return [2 /*return*/, this.formatChapterContent(contentStr)];
                            }
                        }
                        return [3 /*break*/, 33];
                    case 32:
                        _c = _j.sent();
                        return [3 /*break*/, 33];
                    case 33: throw this.verifyInWebViewError(this.lastMintRefusal);
                }
            });
        });
    };
    FenrirRealmPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var url, res, words, fallbackTerm;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        url = "".concat(this.site, "/api/series/filter?page=").concat(pageNo, "&per_page=20&search=").concat(encodeURIComponent(searchTerm));
                        return [4 /*yield*/, fetchApi(url).then(function (r) { return r.json(); })];
                    case 1:
                        res = _a.sent();
                        if (!(pageNo === 1 && (!res.data || res.data.length === 0))) return [3 /*break*/, 3];
                        words = searchTerm.split(' ');
                        fallbackTerm = words.find(function (w) { return w.length > 3; }) || words[0];
                        if (!(fallbackTerm && fallbackTerm !== searchTerm)) return [3 /*break*/, 3];
                        url = "".concat(this.site, "/api/series/filter?page=").concat(pageNo, "&per_page=20&search=").concat(encodeURIComponent(fallbackTerm));
                        return [4 /*yield*/, fetchApi(url).then(function (r) { return r.json(); })];
                    case 2:
                        res = _a.sent();
                        _a.label = 3;
                    case 3: return [2 /*return*/, (res.data || []).map(function (novel) {
                            return _this.parseNovelFromApi(novel);
                        })];
                }
            });
        });
    };
    FenrirRealmPlugin.prototype.parseNovelFromApi = function (apiData) {
        return {
            name: apiData.title,
            path: apiData.slug,
            cover: this.site + '/' + apiData.cover,
            summary: apiData.description,
            status: apiData.status,
            genres: apiData.genres.map(function (g) { return g.name; }).join(','),
        };
    };
    FenrirRealmPlugin.prototype.resolveUrl = function (path) {
        var chapterPath = normalizeSlugPath(path.split('~~')[0]);
        return "".concat(this.site, "/series/").concat(chapterPath);
    };
    return FenrirRealmPlugin;
}());
exports.default = new FenrirRealmPlugin();
