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
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
var cheerio_1 = require("cheerio");
var fetch_1 = require("@libs/fetch");
var filterInputs_1 = require("@libs/filterInputs");
var novelStatus_1 = require("@libs/novelStatus");
var PAGE_SIZE = 24;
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
function sha256Bytes(bytes) {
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
            var s1 = rotr32(e, 6) ^ rotr32(e, 11) ^ rotr32(e, 25);
            var ch = (e & f) ^ (~e & g);
            var temp1 = (h + s1 + ch + SHA256_K[j] + w[j]) >>> 0;
            var s0 = rotr32(a, 2) ^ rotr32(a, 13) ^ rotr32(a, 22);
            var maj = (a & b) ^ (a & c) ^ (b & c);
            var temp2 = (s0 + maj) >>> 0;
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
function asciiBytes(str) {
    var out = new Uint8Array(str.length);
    for (var i = 0; i < str.length; i++) {
        out[i] = str.charCodeAt(i) & 0xff;
    }
    return out;
}
function hmacSha256Hex(keyStr, msgStr) {
    var keyBytes = asciiBytes(keyStr);
    if (keyBytes.length > 64) {
        keyBytes = sha256Bytes(keyBytes);
    }
    var ipad = new Uint8Array(64);
    var opad = new Uint8Array(64);
    for (var i = 0; i < 64; i++) {
        var b = i < keyBytes.length ? keyBytes[i] : 0;
        ipad[i] = b ^ 0x36;
        opad[i] = b ^ 0x5c;
    }
    var msgBytes = asciiBytes(msgStr);
    var inner = new Uint8Array(64 + msgBytes.length);
    inner.set(ipad);
    inner.set(msgBytes, 64);
    var innerHash = sha256Bytes(inner);
    var outer = new Uint8Array(64 + 32);
    outer.set(opad);
    outer.set(innerHash, 64);
    var digest = sha256Bytes(outer);
    var hex = '';
    for (var _i = 0, digest_1 = digest; _i < digest_1.length; _i++) {
        var byte = digest_1[_i];
        hex += byte.toString(16).padStart(2, '0');
    }
    return hex;
}
var BASE64_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
function decodeBase64UrlAscii(input) {
    var clean = input
        .replace(/-/g, '+')
        .replace(/_/g, '/')
        .replace(/[^A-Za-z0-9+/]/g, '');
    var out = '';
    var buffer = 0;
    var bits = 0;
    for (var i = 0; i < clean.length; i++) {
        var val = BASE64_CHARS.indexOf(clean.charAt(i));
        if (val < 0)
            continue;
        buffer = (buffer << 6) | val;
        bits += 6;
        if (bits >= 8) {
            bits -= 8;
            out += String.fromCharCode((buffer >>> bits) & 0xff);
        }
    }
    return out;
}
function extractTicketJti(ticket) {
    try {
        var parts = ticket.split('.');
        if (parts.length < 2 || !parts[1])
            return null;
        var payload = JSON.parse(decodeBase64UrlAscii(parts[1]));
        return typeof payload.jti === 'string' && payload.jti ? payload.jti : null;
    }
    catch (_a) {
        return null;
    }
}
var BLOCK_TAG_RE = /<(p|div|ul|ol|li|h[1-6]|blockquote|table|pre|figure|section|article|hr)[\s>/]/i;
function wrapPlainParagraphs(raw) {
    if (!raw)
        return '';
    var blocks = raw
        .split(/\r?\n\s*\r?\n/)
        .map(function (part) { return part.trim(); })
        .filter(Boolean);
    if (blocks.length < 2) {
        return BLOCK_TAG_RE.test(raw)
            ? raw
            : "<p>".concat(raw.replace(/\r?\n/g, '<br />'), "</p>");
    }
    return blocks
        .map(function (part) {
        return BLOCK_TAG_RE.test(part)
            ? part
            : "<p>".concat(part.replace(/\r?\n/g, '<br />'), "</p>");
    })
        .join('\n');
}
function cleanChapterHtml(raw) {
    if (!raw)
        return '';
    var dewatermarked = raw
        .replace(/[\uFE00-\uFE0F\u200B-\u200F\u202A-\u202E\u2060\uFEFF\u00AD]/g, '')
        .replace(/<!--[\s\S]*?-->/g, '')
        .replace(/\u00A0/g, ' ');
    var wrapped = wrapPlainParagraphs(dewatermarked);
    var loadedCheerio = (0, cheerio_1.load)(wrapped, null, false);
    loadedCheerio('script, style, iframe, ruby').remove();
    loadedCheerio('[data-fcnc-rev="1"]').each(function (_, el) {
        var text = loadedCheerio(el).text().trim();
        if (text) {
            loadedCheerio(el).replaceWith(__spreadArray([], text, true).reverse().join(''));
        }
    });
    loadedCheerio('span').each(function (_, el) {
        var span = loadedCheerio(el);
        if (!span.text().trim() && span.find('img').length === 0) {
            span.remove();
        }
    });
    loadedCheerio('[class]').each(function (_, el) {
        var node = loadedCheerio(el);
        var cls = (node.attr('class') || '')
            .split(/\s+/)
            .filter(function (c) { return c && !/^tx-[a-z2-7]+$/i.test(c); })
            .join(' ');
        if (cls) {
            node.attr('class', cls);
        }
        else {
            node.removeAttr('class');
        }
    });
    loadedCheerio('p').each(function (_, el) {
        var p = loadedCheerio(el);
        if (!p.text().trim() && p.find('img, hr').length === 0) {
            p.remove();
        }
    });
    return loadedCheerio.html().trim();
}
function cleanSummaryHtml(raw) {
    if (!raw)
        return '';
    var cleaned = raw.replace(/<!--[\s\S]*?-->/g, '');
    var loadedCheerio = (0, cheerio_1.load)("<div>".concat(cleaned, "</div>"));
    loadedCheerio('p').after('\n\n');
    loadedCheerio('br').after('\n');
    return loadedCheerio('div')
        .text()
        .replace(/\r\n/g, '\n')
        .replace(/[ \t]+\n/g, '\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
}
function mapStatus(status) {
    switch ((status || '').toLowerCase().trim()) {
        case 'ongoing':
            return novelStatus_1.NovelStatus.Ongoing;
        case 'completed':
        case 'oneshot':
            return novelStatus_1.NovelStatus.Completed;
        case 'hiatus':
            return novelStatus_1.NovelStatus.OnHiatus;
        case 'dropped':
        case 'cancelled':
        case 'canceled':
            return novelStatus_1.NovelStatus.Cancelled;
        default:
            return novelStatus_1.NovelStatus.Unknown;
    }
}
function normalizePath(path) {
    return path.replace(/^https?:\/\/[^/]+/i, '').replace(/^\/+|\/+$/g, '');
}
function resolveCover(series) {
    return series.cover_image_url || series.cover_thumb_url;
}
var CherryMistCafePlugin = /** @class */ (function () {
    function CherryMistCafePlugin() {
        var _this = this;
        this.id = 'cherrymistcafe';
        this.name = 'Cherry Mist Cafe';
        this.icon = 'src/en/cherrymistcafe/icon.png';
        this.site = 'https://cherrymist.cafe/';
        this.version = '2.0.1';
        this.apiBase = 'https://cherrymist.cafe/api';
        this.chapterIds = {};
        this.catalogueCache = null;
        this.filters = {
            sort: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Sort By',
                value: 'popular',
                options: [
                    { label: 'Popularity', value: 'popular' },
                    { label: 'Latest Update', value: 'latest' },
                ],
            },
            status: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Status',
                value: '',
                options: [
                    { label: 'Any', value: '' },
                    { label: 'Ongoing', value: 'ongoing' },
                    { label: 'Completed', value: 'completed' },
                    { label: 'Hiatus', value: 'hiatus' },
                    { label: 'Dropped', value: 'dropped' },
                ],
            },
            genre: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Genre',
                value: '',
                options: [
                    { label: 'Any', value: '' },
                    { label: 'Action', value: 'Action' },
                    { label: 'BG', value: 'BG' },
                    { label: 'BL', value: 'BL' },
                    { label: 'Comedy', value: 'Comedy' },
                    { label: 'Drama', value: 'Drama' },
                    { label: 'Fantasy', value: 'Fantasy' },
                    { label: 'Historical', value: 'Historical' },
                    { label: 'Modern', value: 'Modern' },
                    { label: 'Mystery', value: 'Mystery' },
                    { label: 'Rofan', value: 'Rofan' },
                    { label: 'Romance', value: 'Romance' },
                    { label: 'Slice of Life', value: 'Slice of Life' },
                ],
            },
        };
        this.resolveUrl = function (path) { return _this.site + normalizePath(path); };
    }
    CherryMistCafePlugin.prototype.getHeaders = function (extra) {
        return __assign({ 'Referer': this.site, 'X-CM-Reader': '1' }, extra);
    };
    CherryMistCafePlugin.prototype.requestJson = function (endpoint, init) {
        return __awaiter(this, void 0, void 0, function () {
            var url, res, err;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        url = "".concat(this.apiBase).concat(endpoint.startsWith('/') ? endpoint : "/".concat(endpoint));
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url, {
                                method: (init === null || init === void 0 ? void 0 : init.method) || 'GET',
                                body: init === null || init === void 0 ? void 0 : init.body,
                                headers: this.getHeaders(init === null || init === void 0 ? void 0 : init.headers),
                            })];
                    case 1:
                        res = _a.sent();
                        if (!res.ok) {
                            err = new Error("Cherry Mist Cafe API ".concat(endpoint, " failed with status ").concat(res.status));
                            err.status = res.status;
                            throw err;
                        }
                        return [4 /*yield*/, res.json()];
                    case 2: return [2 /*return*/, (_a.sent())];
                }
            });
        });
    };
    CherryMistCafePlugin.prototype.toNovelItem = function (series) {
        var slug = series.slug || String(series.id);
        return {
            name: series.title,
            path: "story/".concat(slug),
            cover: resolveCover(series),
        };
    };
    CherryMistCafePlugin.prototype.extractSeriesRows = function (data) {
        if (Array.isArray(data))
            return data;
        return Array.isArray(data === null || data === void 0 ? void 0 : data.rows) ? data.rows : [];
    };
    CherryMistCafePlugin.prototype.fetchSeriesPage = function (pageNo_1) {
        return __awaiter(this, arguments, void 0, function (pageNo, extraQuery) {
            var data;
            var _this = this;
            if (extraQuery === void 0) { extraQuery = ''; }
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.requestJson("/series?page=".concat(pageNo, "&limit=").concat(PAGE_SIZE).concat(extraQuery))];
                    case 1:
                        data = _a.sent();
                        return [2 /*return*/, this.extractSeriesRows(data).map(function (item) { return _this.toNovelItem(item); })];
                }
            });
        });
    };
    CherryMistCafePlugin.prototype.getCatalogue = function () {
        var _this = this;
        if (!this.catalogueCache) {
            this.catalogueCache = this.requestJson('/series')
                .then(function (data) { return _this.extractSeriesRows(data); })
                .catch(function (err) {
                _this.catalogueCache = null;
                throw err;
            });
        }
        return this.catalogueCache;
    };
    CherryMistCafePlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var genre, status, sort, allSeries, genreLower, filtered, sorted, start;
            var _this = this;
            var _c, _d, _e;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        genre = ((_c = filters === null || filters === void 0 ? void 0 : filters.genre) === null || _c === void 0 ? void 0 : _c.value) || '';
                        status = (((_d = filters === null || filters === void 0 ? void 0 : filters.status) === null || _d === void 0 ? void 0 : _d.value) || '').toLowerCase();
                        sort = showLatestNovels
                            ? 'latest'
                            : ((_e = filters === null || filters === void 0 ? void 0 : filters.sort) === null || _e === void 0 ? void 0 : _e.value) || 'popular';
                        if (!genre && !status) {
                            return [2 /*return*/, this.fetchSeriesPage(pageNo, sort === 'popular' ? '&sort=popular' : '')];
                        }
                        return [4 /*yield*/, this.getCatalogue()];
                    case 1:
                        allSeries = _f.sent();
                        genreLower = genre.toLowerCase();
                        filtered = allSeries.filter(function (item) {
                            if (status &&
                                (item.story_status || item.status || '').toLowerCase() !== status) {
                                return false;
                            }
                            if (genreLower) {
                                var allTags = __spreadArray(__spreadArray([], (item.genres || []), true), (item.tags || []), true).map(function (t) {
                                    return t.toLowerCase();
                                });
                                if (!allTags.includes(genreLower))
                                    return false;
                            }
                            return true;
                        });
                        sorted = __spreadArray([], filtered, true).sort(function (a, b) {
                            if (sort === 'latest') {
                                var timeA = new Date(a.last_release_at || a.updated_at || 0).getTime();
                                var timeB = new Date(b.last_release_at || b.updated_at || 0).getTime();
                                return timeB - timeA;
                            }
                            var popA = (a.library_count || 0) + (a.tracking_count || 0);
                            var popB = (b.library_count || 0) + (b.tracking_count || 0);
                            return popB - popA;
                        });
                        start = (pageNo - 1) * PAGE_SIZE;
                        return [2 /*return*/, sorted
                                .slice(start, start + PAGE_SIZE)
                                .map(function (item) { return _this.toNovelItem(item); })];
                }
            });
        });
    };
    CherryMistCafePlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var query;
            return __generator(this, function (_a) {
                query = encodeURIComponent(searchTerm.trim());
                return [2 /*return*/, this.fetchSeriesPage(pageNo, "&q=".concat(query))];
            });
        });
    };
    CherryMistCafePlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var slug, series, genresList, _i, _a, g, trimmed, rawChapters, seriesSlug, seriesPasswordLocked, chapters, _b, _c, ch, chId, chSlug, rawNum, chapterNumber, path;
            var _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        slug = normalizePath(novelPath).replace(/^story\//i, '');
                        return [4 /*yield*/, this.requestJson("/series/".concat(encodeURIComponent(slug)))];
                    case 1:
                        series = _e.sent();
                        genresList = [];
                        for (_i = 0, _a = __spreadArray(__spreadArray([], (series.genres || []), true), (series.tags || []), true); _i < _a.length; _i++) {
                            g = _a[_i];
                            trimmed = g.trim();
                            if (trimmed && !genresList.includes(trimmed)) {
                                genresList.push(trimmed);
                            }
                        }
                        return [4 /*yield*/, this.requestJson("/chapters?series_id=".concat(encodeURIComponent(String(series.id))))];
                    case 2:
                        rawChapters = _e.sent();
                        seriesSlug = series.slug || String(series.id);
                        seriesPasswordLocked = Boolean(series.chapters_locked);
                        chapters = [];
                        for (_b = 0, _c = rawChapters || []; _b < _c.length; _b++) {
                            ch = _c[_b];
                            if (ch.status !== 'published')
                                continue;
                            if (ch.price_type && ch.price_type !== 'free')
                                continue;
                            if (ch.has_access_password)
                                continue;
                            if (ch.is_locked && seriesPasswordLocked)
                                continue;
                            chId = String(ch.id);
                            chSlug = ch.slug ? String(ch.slug).trim() : '';
                            rawNum = Number(ch.chapter_number);
                            chapterNumber = ch.chapter_number != null && Number.isFinite(rawNum) && rawNum >= 0
                                ? rawNum
                                : chapters.length + 1;
                            path = chSlug
                                ? "chapter/".concat(chSlug)
                                : "story/".concat(seriesSlug, "/chapter/").concat(chapterNumber);
                            this.chapterIds[path] = chId;
                            if (chSlug) {
                                this.chapterIds[chSlug] = chId;
                            }
                            chapters.push({
                                name: (ch.title || '').trim() || "Chapter ".concat(chapterNumber),
                                path: path,
                                releaseTime: ch.published_at || ch.created_at || null,
                                chapterNumber: chapterNumber,
                            });
                        }
                        return [2 /*return*/, {
                                path: novelPath,
                                name: series.title,
                                cover: resolveCover(series),
                                author: series.original_author ||
                                    series.author_name ||
                                    ((_d = series.translator) === null || _d === void 0 ? void 0 : _d.name) ||
                                    series.translator_name ||
                                    undefined,
                                status: mapStatus(series.story_status || series.status),
                                genres: genresList.length ? genresList.join(', ') : undefined,
                                summary: cleanSummaryHtml(series.synopsis || series.description || series.short_synopsis) || undefined,
                                chapters: chapters,
                            }];
                }
            });
        });
    };
    CherryMistCafePlugin.prototype.resolveChapterId = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var cleaned, storyChapterMatch, seriesSlug, chapterKey_1, series, chapters, found, id_1, slug, bySlug, id;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        cleaned = normalizePath(chapterPath);
                        if (this.chapterIds[cleaned]) {
                            return [2 /*return*/, this.chapterIds[cleaned]];
                        }
                        storyChapterMatch = cleaned.match(/^story\/([^/]+)\/chapter\/([^/]+)$/i);
                        if (!storyChapterMatch) return [3 /*break*/, 3];
                        seriesSlug = storyChapterMatch[1], chapterKey_1 = storyChapterMatch[2];
                        return [4 /*yield*/, this.requestJson("/series/".concat(encodeURIComponent(seriesSlug)))];
                    case 1:
                        series = _a.sent();
                        return [4 /*yield*/, this.requestJson("/chapters?series_id=".concat(encodeURIComponent(String(series.id))))];
                    case 2:
                        chapters = _a.sent();
                        found = (chapters || []).find(function (c) {
                            return String(c.chapter_number) === chapterKey_1 ||
                                c.slug === chapterKey_1 ||
                                String(c.id) === chapterKey_1;
                        });
                        if (found) {
                            id_1 = String(found.id);
                            this.chapterIds[cleaned] = id_1;
                            return [2 /*return*/, id_1];
                        }
                        _a.label = 3;
                    case 3:
                        slug = cleaned.replace(/^chapter\//i, '');
                        if (this.chapterIds[slug]) {
                            return [2 /*return*/, this.chapterIds[slug]];
                        }
                        return [4 /*yield*/, this.requestJson("/chapters/by-slug/".concat(encodeURIComponent(slug)))];
                    case 4:
                        bySlug = _a.sent();
                        id = String(bySlug.id);
                        this.chapterIds[slug] = id;
                        return [2 /*return*/, id];
                }
            });
        });
    };
    CherryMistCafePlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var chapterId, chapter, rawContent, rawForeword, rawAfterword, jti, proof, payload, revealed, parts, forewordHtml, contentHtml, afterwordHtml;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.resolveChapterId(chapterPath)];
                    case 1:
                        chapterId = _a.sent();
                        return [4 /*yield*/, this.requestJson("/chapters/".concat(encodeURIComponent(chapterId)))];
                    case 2:
                        chapter = _a.sent();
                        rawContent = chapter.content || '';
                        rawForeword = chapter.foreword || '';
                        rawAfterword = chapter.afterword || '';
                        if (!((chapter.bodyWithheld || !rawContent.trim()) &&
                            chapter.revealTicket &&
                            chapter.revealKey)) return [3 /*break*/, 4];
                        jti = extractTicketJti(chapter.revealTicket);
                        proof = jti
                            ? hmacSha256Hex(chapter.revealKey, "chapter-reveal.v2.".concat(chapterId, ".").concat(jti))
                            : undefined;
                        payload = {
                            ticket: chapter.revealTicket,
                            frames: 25,
                            elapsedMs: 650,
                            visible: true,
                            focused: true,
                        };
                        if (proof) {
                            payload.proof = proof;
                            payload.proofScheme = 'v2';
                        }
                        return [4 /*yield*/, this.requestJson("/chapters/".concat(encodeURIComponent(chapterId), "/reveal"), {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify(payload),
                            })];
                    case 3:
                        revealed = _a.sent();
                        rawContent = revealed.content || rawContent;
                        rawForeword = revealed.foreword || rawForeword;
                        rawAfterword = revealed.afterword || rawAfterword;
                        _a.label = 4;
                    case 4:
                        parts = [];
                        forewordHtml = cleanChapterHtml(rawForeword);
                        contentHtml = cleanChapterHtml(rawContent);
                        afterwordHtml = cleanChapterHtml(rawAfterword);
                        if (forewordHtml)
                            parts.push(forewordHtml);
                        if (contentHtml)
                            parts.push(contentHtml);
                        if (afterwordHtml)
                            parts.push(afterwordHtml);
                        return [2 /*return*/, parts.join('<hr />')];
                }
            });
        });
    };
    return CherryMistCafePlugin;
}());
exports.default = new CherryMistCafePlugin();
