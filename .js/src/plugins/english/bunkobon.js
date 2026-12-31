"use strict";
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
var fetch_1 = require("@libs/fetch");
var filterInputs_1 = require("@libs/filterInputs");
var novelStatus_1 = require("@libs/novelStatus");
var pluginError_1 = require("@libs/pluginError");
var cheerio_1 = require("cheerio");
/** Per-entry and whole-chapter caps, so a compressed EPUB cannot exhaust memory. */
var MAX_DECOMPRESSED_BYTES = 8 * 1024 * 1024;
var MAX_CHAPTER_HTML = 4 * 1024 * 1024;
var LENGTH_BASE = [
    3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67,
    83, 99, 115, 131, 163, 195, 227, 258,
];
var LENGTH_EXTRA = [
    0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5,
    5, 5, 0,
];
var DIST_BASE = [
    1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769,
    1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577,
];
var DIST_EXTRA = [
    0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11,
    11, 12, 12, 13, 13,
];
var CODE_LENGTH_ORDER = [
    16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15,
];
var buildHuffman = function (lengths) {
    var counts = [];
    for (var i = 0; i <= 15; i++)
        counts.push(0);
    for (var _i = 0, lengths_1 = lengths; _i < lengths_1.length; _i++) {
        var length_1 = lengths_1[_i];
        counts[length_1]++;
    }
    counts[0] = 0;
    var offsets = [0, 0];
    for (var i = 1; i < 15; i++)
        offsets.push(offsets[i] + counts[i]);
    var symbols = [];
    for (var i = 0; i < lengths.length; i++) {
        if (lengths[i])
            symbols[offsets[lengths[i]]++] = i;
    }
    return { counts: counts, symbols: symbols };
};
var FIXED_LITERALS = (function () {
    var lengths = [];
    for (var i = 0; i < 288; i++)
        lengths.push(i < 144 ? 8 : i < 256 ? 9 : i < 280 ? 7 : 8);
    return buildHuffman(lengths);
})();
var FIXED_DISTANCES = buildHuffman(new Array(30).fill(5));
/** Raw DEFLATE (RFC 1951) decoder. Hermes has no DecompressionStream. */
var inflate = function (input, expectedSize) {
    if (expectedSize > MAX_DECOMPRESSED_BYTES) {
        throw new Error('Decompressed data exceeded the size limit');
    }
    var initial = expectedSize > 0
        ? expectedSize
        : Math.min(Math.max(input.length * 4, 1), MAX_DECOMPRESSED_BYTES);
    var out = new Uint8Array(initial);
    var outPos = 0;
    var inPos = 0;
    var bitBuf = 0;
    var bitCount = 0;
    var bits = function (n) {
        while (bitCount < n) {
            if (inPos >= input.length)
                throw new Error('Unexpected end of data');
            bitBuf |= input[inPos++] << bitCount;
            bitCount += 8;
        }
        var value = bitBuf & ((1 << n) - 1);
        bitBuf >>>= n;
        bitCount -= n;
        return value;
    };
    var decode = function (table) {
        var code = 0;
        var first = 0;
        var index = 0;
        for (var len = 1; len <= 15; len++) {
            code |= bits(1);
            var count = table.counts[len];
            if (code - count < first)
                return table.symbols[index + (code - first)];
            index += count;
            first += count;
            first <<= 1;
            code <<= 1;
        }
        throw new Error('Invalid Huffman code');
    };
    var ensure = function (extra) {
        if (outPos + extra > MAX_DECOMPRESSED_BYTES) {
            throw new Error('Decompressed data exceeded the size limit');
        }
        if (outPos + extra <= out.length)
            return;
        var grown = new Uint8Array(Math.min(Math.max(out.length * 2, outPos + extra), MAX_DECOMPRESSED_BYTES));
        grown.set(out);
        out = grown;
    };
    var readBlock = function (literals, distances) {
        for (;;) {
            var symbol = decode(literals);
            if (symbol < 256) {
                ensure(1);
                out[outPos++] = symbol;
            }
            else if (symbol === 256) {
                return;
            }
            else {
                var lengthIndex = symbol - 257;
                if (lengthIndex >= 29)
                    throw new Error('Invalid length symbol');
                var length_2 = LENGTH_BASE[lengthIndex] + bits(LENGTH_EXTRA[lengthIndex]);
                var distIndex = decode(distances);
                if (distIndex >= 30)
                    throw new Error('Invalid distance symbol');
                var distance = DIST_BASE[distIndex] + bits(DIST_EXTRA[distIndex]);
                if (distance > outPos)
                    throw new Error('Invalid distance');
                ensure(length_2);
                for (var i = 0; i < length_2; i++) {
                    out[outPos] = out[outPos - distance];
                    outPos++;
                }
            }
        }
    };
    var last = 0;
    while (!last) {
        last = bits(1);
        var type = bits(2);
        if (type === 0) {
            bitBuf = 0;
            bitCount = 0;
            var len = input[inPos] | (input[inPos + 1] << 8);
            inPos += 4;
            ensure(len);
            out.set(input.subarray(inPos, inPos + len), outPos);
            outPos += len;
            inPos += len;
        }
        else if (type === 1) {
            readBlock(FIXED_LITERALS, FIXED_DISTANCES);
        }
        else if (type === 2) {
            var literalCount = bits(5) + 257;
            var distanceCount = bits(5) + 1;
            var codeLengthCount = bits(4) + 4;
            var codeLengths = new Array(19).fill(0);
            for (var i = 0; i < codeLengthCount; i++) {
                codeLengths[CODE_LENGTH_ORDER[i]] = bits(3);
            }
            var codeLengthTable = buildHuffman(codeLengths);
            var lengths = [];
            while (lengths.length < literalCount + distanceCount) {
                var symbol = decode(codeLengthTable);
                if (symbol < 16) {
                    lengths.push(symbol);
                }
                else {
                    var repeat = void 0;
                    var value = 0;
                    if (symbol === 16) {
                        if (!lengths.length)
                            throw new Error('Invalid repeat');
                        value = lengths[lengths.length - 1];
                        repeat = 3 + bits(2);
                    }
                    else if (symbol === 17) {
                        repeat = 3 + bits(3);
                    }
                    else {
                        repeat = 11 + bits(7);
                    }
                    for (var i = 0; i < repeat; i++)
                        lengths.push(value);
                }
            }
            readBlock(buildHuffman(lengths.slice(0, literalCount)), buildHuffman(lengths.slice(literalCount)));
        }
        else {
            throw new Error('Invalid block type');
        }
    }
    return out.subarray(0, outPos);
};
var decodeUtf8 = function (bytes) {
    var parts = [];
    var codes = [];
    var i = 0;
    while (i < bytes.length) {
        var b = bytes[i];
        if (b < 0x80) {
            codes.push(b);
            i += 1;
        }
        else if (b < 0xe0) {
            codes.push(((b & 0x1f) << 6) | (bytes[i + 1] & 0x3f));
            i += 2;
        }
        else if (b < 0xf0) {
            codes.push(((b & 0x0f) << 12) |
                ((bytes[i + 1] & 0x3f) << 6) |
                (bytes[i + 2] & 0x3f));
            i += 3;
        }
        else {
            var surrogate = (((b & 0x07) << 18) |
                ((bytes[i + 1] & 0x3f) << 12) |
                ((bytes[i + 2] & 0x3f) << 6) |
                (bytes[i + 3] & 0x3f)) -
                0x10000;
            codes.push(0xd800 + (surrogate >> 10), 0xdc00 + (surrogate & 0x3ff));
            i += 4;
        }
        if (codes.length >= 1024) {
            parts.push(String.fromCharCode.apply(undefined, codes));
            codes = [];
        }
    }
    if (codes.length)
        parts.push(String.fromCharCode.apply(undefined, codes));
    return parts.join('');
};
/** Minimal read-only ZIP reader (central directory, stored/deflate only). */
var ZipArchive = /** @class */ (function () {
    function ZipArchive(bytes) {
        this.bytes = bytes;
        this.entries = {};
        this.view = new DataView(bytes.buffer, bytes.byteOffset, bytes.length);
        var eocd = bytes.length - 22;
        while (eocd >= 0 && this.view.getUint32(eocd, true) !== 0x06054b50)
            eocd--;
        if (eocd < 0)
            throw new Error('Not a ZIP archive');
        var count = this.view.getUint16(eocd + 10, true);
        var pos = this.view.getUint32(eocd + 16, true);
        for (var i = 0; i < count; i++) {
            if (this.view.getUint32(pos, true) !== 0x02014b50)
                break;
            var nameLength = this.view.getUint16(pos + 28, true);
            var extraLength = this.view.getUint16(pos + 30, true);
            var commentLength = this.view.getUint16(pos + 32, true);
            var name_1 = decodeUtf8(bytes.subarray(pos + 46, pos + 46 + nameLength));
            this.entries[name_1] = {
                method: this.view.getUint16(pos + 10, true),
                compressedSize: this.view.getUint32(pos + 20, true),
                uncompressedSize: this.view.getUint32(pos + 24, true),
                offset: this.view.getUint32(pos + 42, true),
            };
            pos += 46 + nameLength + extraLength + commentLength;
        }
    }
    ZipArchive.prototype.readText = function (name) {
        var entry = this.entries[name];
        if (!entry)
            return undefined;
        var nameLength = this.view.getUint16(entry.offset + 26, true);
        var extraLength = this.view.getUint16(entry.offset + 28, true);
        var start = entry.offset + 30 + nameLength + extraLength;
        var data = this.bytes.subarray(start, start + entry.compressedSize);
        if ((entry.method === 0 ? data.length : entry.uncompressedSize) >
            MAX_DECOMPRESSED_BYTES) {
            throw new Error('Decompressed data exceeded the size limit');
        }
        var raw = entry.method === 0 ? data : inflate(data, entry.uncompressedSize);
        return decodeUtf8(raw);
    };
    return ZipArchive;
}());
/** Resolves `href` against the directory of `base` (both ZIP-style paths). */
var resolveZipPath = function (base, href) {
    var parts = base.split('/');
    parts.pop();
    var segments = href.split('#')[0].split('/');
    for (var _i = 0, segments_1 = segments; _i < segments_1.length; _i++) {
        var segment = segments_1[_i];
        if (segment === '..')
            parts.pop();
        else if (segment && segment !== '.')
            parts.push(segment);
    }
    return decodeURIComponent(parts.join('/'));
};
var COLLECTIONS = [
    { label: 'All', value: 'all' },
    { label: 'Official English', value: 'en' },
    { label: 'Unofficial translations', value: 'ut' },
    { label: 'Japanese (日本語)', value: 'jp' },
];
var GENRES = [
    'action',
    'adventure',
    'boys love',
    'comedy',
    'drama',
    'ecchi',
    'fantasy',
    'girls love',
    'horror',
    'mystery',
    'romance',
    'sci-fi',
    'slice of life',
    'supernatural',
    'thriller',
];
var STATUS = {
    ongoing: novelStatus_1.NovelStatus.Ongoing,
    completed: novelStatus_1.NovelStatus.Completed,
    hiatus: novelStatus_1.NovelStatus.OnHiatus,
    cancelled: novelStatus_1.NovelStatus.Cancelled,
    stalled: novelStatus_1.NovelStatus.OnHiatus,
};
var BunkobonPlugin = /** @class */ (function () {
    function BunkobonPlugin() {
        var _this = this;
        this.id = 'bunkobon';
        this.name = 'Bunkobon';
        this.icon = 'src/en/bunkobon/icon.png';
        this.site = 'https://bunkobon.moe';
        this.version = '1.0.1';
        this.filters = {
            cat: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Collection',
                value: 'all',
                options: __spreadArray([], COLLECTIONS, true),
            },
            sort: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Sort by',
                value: 'popular',
                options: [
                    { label: 'Popular', value: 'popular' },
                    { label: 'Trending', value: 'trending' },
                    { label: 'Newest', value: 'newest' },
                    { label: 'Oldest', value: 'oldest' },
                    { label: 'A-Z', value: 'az' },
                ],
            },
            genre: {
                type: filterInputs_1.FilterTypes.CheckboxGroup,
                label: 'Genres',
                value: [],
                options: GENRES.map(function (genre) { return ({ label: genre, value: genre }); }),
            },
        };
        this.pageSize = 80;
        this.resolveUrl = function (path, isNovel) {
            var _a = path.split('/'), lang = _a[0], id = _a[1];
            return isNovel
                ? "".concat(_this.site, "/series/").concat(id, "/").concat(lang)
                : "".concat(_this.site, "/api/reader-epub?id=").concat(id, "&lang=").concat(lang);
        };
    }
    BunkobonPlugin.prototype.headers = function () {
        return { Referer: this.site + '/', Accept: 'application/json' };
    };
    BunkobonPlugin.prototype.getJson = function (path) {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(this.site + path, {
                            headers: this.headers(),
                        })];
                    case 1:
                        response = _a.sent();
                        (0, pluginError_1.checkResponse)(response);
                        return [4 /*yield*/, response.json()];
                    case 2: return [2 /*return*/, (_a.sent())];
                }
            });
        });
    };
    /** Paths are `<lang>/<ranobedb id>`, e.g. `en/3343`. */
    BunkobonPlugin.prototype.fetchCatalog = function (pageNo, params) {
        return __awaiter(this, void 0, void 0, function () {
            var query, data;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        query = [
                            "limit=".concat(this.pageSize),
                            "offset=".concat((pageNo - 1) * this.pageSize),
                        ];
                        Object.keys(params).forEach(function (key) {
                            var value = params[key];
                            var values = Array.isArray(value) ? value : [value];
                            values.forEach(function (item) {
                                if (item)
                                    query.push("".concat(key, "=").concat(encodeURIComponent(item)));
                            });
                        });
                        return [4 /*yield*/, this.getJson('/api/catalog?' + query.join('&'))];
                    case 1:
                        data = _a.sent();
                        return [2 /*return*/, data.items.map(function (item) { return ({
                                name: item.title,
                                path: "".concat(item.lang, "/").concat(item.ranobedbId),
                                cover: "".concat(_this.site, "/data/official/covers/").concat(item.ranobedbId, ".webp"),
                            }); })];
                }
            });
        });
    };
    BunkobonPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_c) {
                return [2 /*return*/, this.fetchCatalog(pageNo, {
                        cat: (filters === null || filters === void 0 ? void 0 : filters.cat.value) || 'all',
                        sort: showLatestNovels ? 'newest' : (filters === null || filters === void 0 ? void 0 : filters.sort.value) || 'popular',
                        genre: (filters === null || filters === void 0 ? void 0 : filters.genre.value) || [],
                    })];
            });
        });
    };
    BunkobonPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, this.fetchCatalog(pageNo, { q: searchTerm })];
            });
        });
    };
    BunkobonPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, lang, id, series, staff, novel;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        _a = novelPath.split('/'), lang = _a[0], id = _a[1];
                        return [4 /*yield*/, this.getJson("/api/series?id=".concat(id, "&lang=").concat(lang))];
                    case 1:
                        series = _d.sent();
                        staff = function (role) {
                            return (series.staff || [])
                                .filter(function (person) { return person.role_type === role; })
                                .map(function (person) { return person.romaji || person.name; })
                                .filter(function (name, index, all) { return all.indexOf(name) === index; })
                                .join(', ');
                        };
                        novel = {
                            path: novelPath,
                            name: series.title,
                            cover: "".concat(this.site, "/data/official/covers/").concat(id, ".webp"),
                            author: staff('author') || undefined,
                            artist: staff('artist') || undefined,
                            status: STATUS[series.publication_status || ''] || novelStatus_1.NovelStatus.Unknown,
                            genres: (series.tags || [])
                                .filter(function (tag) { return tag.ttype === 'genre'; })
                                .map(function (tag) { return tag.name; })
                                .join(',') || undefined,
                            summary: ((_c = (_b = series.book_description) === null || _b === void 0 ? void 0 : _b.description) === null || _c === void 0 ? void 0 : _c.trim()) || undefined,
                        };
                        // Each volume is one chapter: the site only ships whole EPUB volumes.
                        novel.chapters = (series.books || [])
                            .slice()
                            .sort(function (a, b) { return a.sort_order - b.sort_order; })
                            .map(function (book) {
                            var date = String(book.c_release_date || '');
                            return {
                                name: book.title,
                                path: "".concat(lang, "/").concat(book.id),
                                chapterNumber: book.sort_order,
                                releaseTime: date.length === 8
                                    ? "".concat(date.slice(0, 4), "-").concat(date.slice(4, 6), "-").concat(date.slice(6, 8))
                                    : undefined,
                            };
                        });
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    BunkobonPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, lang, id, url, response, zip, _b, _c, container, opfPath, opf, $opf, manifest, sections, chapterSize;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        _a = chapterPath.split('/'), lang = _a[0], id = _a[1];
                        url = "".concat(this.site, "/api/reader-epub?id=").concat(id, "&lang=").concat(lang);
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url, {
                                headers: { Referer: this.site + '/' },
                            })];
                    case 1:
                        response = _d.sent();
                        (0, pluginError_1.checkResponse)(response, { notFoundCode: pluginError_1.PluginError.ChapterNotFound });
                        _b = ZipArchive.bind;
                        _c = Uint8Array.bind;
                        return [4 /*yield*/, response.arrayBuffer()];
                    case 2:
                        zip = new (_b.apply(ZipArchive, [void 0, new (_c.apply(Uint8Array, [void 0, _d.sent()]))()]))();
                        container = zip.readText('META-INF/container.xml') || '';
                        opfPath = (0, cheerio_1.load)(container, { xmlMode: true })('rootfile').attr('full-path');
                        opf = opfPath ? zip.readText(opfPath) : undefined;
                        if (!opfPath || !opf) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, { url: url });
                        }
                        $opf = (0, cheerio_1.load)(opf, { xmlMode: true });
                        manifest = {};
                        $opf('manifest > item').each(function (_, el) {
                            var item = $opf(el);
                            var props = item.attr('properties') || '';
                            if (!/\bnav\b/.test(props)) {
                                manifest[item.attr('id') || ''] = item.attr('href') || '';
                            }
                        });
                        sections = [];
                        chapterSize = 0;
                        $opf('spine > itemref').each(function (_, el) {
                            var href = manifest[$opf(el).attr('idref') || ''];
                            if (!href || $opf(el).attr('linear') === 'no')
                                return;
                            var xhtml = zip.readText(resolveZipPath(opfPath, href));
                            if (!xhtml)
                                return;
                            var $ = (0, cheerio_1.load)(xhtml);
                            // Illustrations are separate binary files inside the EPUB; they are
                            // left out to keep the chapter small enough for the reader.
                            $('script, style, img, svg, image').remove();
                            if (!$('body').text().trim())
                                return;
                            var html = $('body').html() || '';
                            chapterSize += html.length;
                            if (chapterSize > MAX_CHAPTER_HTML) {
                                throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                    url: url,
                                    message: 'Chapter text exceeded the size limit',
                                });
                            }
                            sections.push(html);
                        });
                        if (!sections.length) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, { url: url });
                        }
                        return [2 /*return*/, sections.join('<hr>')];
                }
            });
        });
    };
    return BunkobonPlugin;
}());
exports.default = new BunkobonPlugin();
