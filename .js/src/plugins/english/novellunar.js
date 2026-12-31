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
/**
 * novellunar.com is a Next.js app behind a Cloudflare check (pass it once in
 * WebView). Lists (`/ranking`, `/latest`, `/new`, `/completed`, and
 * `/<genre>-online-novel`) support `?page=<n>` pagination. Search uses
 * `/api/novels/search?q=<term>`. Novel metadata comes from the novel page's
 * server-component stream (`"novel":{...}`, with `<meta>` fallbacks) and
 * chapters load in parallel from `/api/novels/chapters`. Chapter text comes
 * from the chapter page's server-component stream (`"content"` inline, or a
 * `$<id>` reference to a text row).
 */
var SITE = 'https://novellunar.com/';
var IMG = 'https://img.novellunar.com/';
var CHAPTER_PAGE_LIMIT = 10000;
var MAX_CHAPTER_PAGES = 20;
var clean = function (s) {
    return typeof s === 'string' || typeof s === 'number'
        ? String(s).replace(/\s+/g, ' ').trim()
        : '';
};
var stripSlashes = function (p) { return p.replace(/^\/+|\/+$/g, ''); };
var toSiteUrl = function (path) {
    var trimmed = clean(path);
    if (/^https?:/i.test(trimmed))
        return trimmed;
    if (/^\/\//.test(trimmed))
        return 'https:' + trimmed;
    return SITE + stripSlashes(trimmed);
};
var escapeHtml = function (s) {
    return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
};
var slugOf = function (path) {
    var m = path.match(/novel\/([^/]+)/);
    return m ? m[1] : stripSlashes(path);
};
var normalizeSummary = function (raw) {
    return raw
        .replace(/\r\n?/g, '\n')
        .split('\n')
        .map(function (line) { return line.replace(/[ \t\f\v]+/g, ' ').trim(); })
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
};
var mapStatus = function (raw) {
    var status = clean(raw).toLowerCase();
    if (!status)
        return undefined;
    if (status === 'ongoing')
        return novelStatus_1.NovelStatus.Ongoing;
    if (status === 'completed')
        return novelStatus_1.NovelStatus.Completed;
    if (status === 'hiatus' || status === 'on hiatus') {
        return novelStatus_1.NovelStatus.OnHiatus;
    }
    if (status === 'cancelled' || status === 'canceled' || status === 'dropped') {
        return novelStatus_1.NovelStatus.Cancelled;
    }
    return novelStatus_1.NovelStatus.Unknown;
};
/** The page's server-component stream, as one string. */
function rscStream(html) {
    var re = /__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)/g;
    var out = '';
    var m;
    while ((m = re.exec(html)) !== null) {
        try {
            out += JSON.parse('"' + m[1] + '"');
        }
        catch (_a) {
            out += m[1];
        }
    }
    return out;
}
/** A matching JSON object after `"key":{` in the stream, or null. */
function jsonObject(stream, key, predicate) {
    var marker = '"' + key + '":{';
    var pos = 0;
    var fallback = null;
    while (pos < stream.length) {
        var start = stream.indexOf(marker, pos);
        if (start === -1)
            break;
        pos = start + marker.length;
        var j = start + marker.length - 1;
        var depth = 0;
        var inString = false;
        var escaped = false;
        for (; j < stream.length; j++) {
            var c = stream[j];
            if (escaped) {
                escaped = false;
                continue;
            }
            if (c === '\\') {
                escaped = true;
                continue;
            }
            if (c === '"') {
                inString = !inString;
                continue;
            }
            if (inString)
                continue;
            if (c === '{')
                depth++;
            else if (c === '}' && --depth === 0) {
                j++;
                break;
            }
        }
        if (depth !== 0)
            continue;
        try {
            var value = JSON.parse(stream.substring(start + marker.length - 1, j));
            if (value && typeof value === 'object' && !Array.isArray(value)) {
                var obj = value;
                if (!predicate || predicate(obj))
                    return obj;
                if (!fallback)
                    fallback = obj;
            }
        }
        catch (_a) {
            // ignore non-JSON candidate and continue scanning
        }
    }
    return fallback;
}
/** A text row `<id>:T<UTF-8 byte length in hex>,<text>` of the stream. */
function textRow(stream, id) {
    var m = new RegExp('(?:^|[\\n}\\]"])' + id + ':T([0-9a-fA-F]+),').exec(stream);
    if (!m)
        return null;
    var need = parseInt(m[1], 16);
    var start = m.index + m[0].length;
    var bytes = 0;
    var i = start;
    for (; i < stream.length && bytes < need; i++) {
        var c = stream.charCodeAt(i);
        if (c < 0x80)
            bytes += 1;
        else if (c < 0x800)
            bytes += 2;
        else if (c >= 0xd800 && c <= 0xdbff) {
            bytes += 4;
            i++;
        }
        else
            bytes += 3;
    }
    return stream.substring(start, i);
}
function resolveRscString(stream, value) {
    if (typeof value !== 'string')
        return '';
    if (value === '$undefined' || /^\$[A-Z]/.test(value))
        return '';
    if (/^\$(\w+)$/.test(value)) {
        return textRow(stream, value.slice(1)) || '';
    }
    return value;
}
function chapterText(stream) {
    var ref = stream.match(/"content":"\$(\w+)"/);
    if (ref) {
        var text = textRow(stream, ref[1]);
        if (text)
            return text;
    }
    var m = stream.match(/"content":"((?:[^"\\]|\\.)*)","contentLength"/);
    if (m) {
        try {
            return JSON.parse('"' + m[1] + '"');
        }
        catch (_a) {
            return '';
        }
    }
    return '';
}
var NovellunarPlugin = /** @class */ (function () {
    function NovellunarPlugin() {
        this.id = 'novellunar';
        this.name = 'Novellunar';
        this.icon = 'src/en/novellunar/icon.png';
        this.site = SITE;
        this.version = '1.1.1';
        this.filters = {
            sort: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Sort',
                value: 'ranking',
                options: [
                    { label: 'Ranking', value: 'ranking' },
                    { label: 'Latest', value: 'latest' },
                    { label: 'New', value: 'new' },
                    { label: 'Completed', value: 'completed' },
                ],
            },
            genre: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Genre (ignores Sort)',
                value: '',
                options: [
                    { label: 'All', value: '' },
                    { label: 'Action', value: 'action-online-novel' },
                    { label: 'Adult', value: 'adult-online-novel' },
                    { label: 'Adventure', value: 'adventure-online-novel' },
                    { label: 'Anime & Comics', value: 'anime-and-comics-online-novel' },
                    { label: 'Baby', value: 'baby-online-novel' },
                    { label: 'Badboy', value: 'badboy-online-novel' },
                    { label: 'Betrayal', value: 'betrayal-online-novel' },
                    { label: 'Bully Love', value: 'bully-love-online-novel' },
                    { label: 'Chinese', value: 'chinese-online-novel' },
                    { label: 'Comedy', value: 'comedy-online-novel' },
                    { label: 'Drama', value: 'drama-online-novel' },
                    { label: 'Eastern', value: 'eastern-online-novel' },
                    { label: 'Ecchi', value: 'ecchi-online-novel' },
                    { label: 'Fan Fiction', value: 'fan-fiction-online-novel' },
                    { label: 'Fantasy', value: 'fantasy-online-novel' },
                    { label: 'Game', value: 'game-online-novel' },
                    { label: 'Gender Bender', value: 'gender-bender-online-novel' },
                    { label: 'Harem', value: 'harem-online-novel' },
                    { label: 'Historical', value: 'historical-online-novel' },
                    { label: 'Horror', value: 'horror-online-novel' },
                    { label: 'Isekai', value: 'isekai-online-novel' },
                    { label: 'Josei', value: 'josei-online-novel' },
                    { label: 'Kidnapping', value: 'kidnapping-online-novel' },
                    { label: 'LitRPG', value: 'litrpg-online-novel' },
                    { label: 'Love Triangle', value: 'love-triangle-online-novel' },
                    { label: 'Magic', value: 'magic-online-novel' },
                    { label: 'Magical Realism', value: 'magical-realism-online-novel' },
                    { label: 'Martial Arts', value: 'martial-arts-online-novel' },
                    { label: 'Mature', value: 'mature-online-novel' },
                    { label: 'Mecha', value: 'mecha-online-novel' },
                    { label: 'Military', value: 'military-online-novel' },
                    { label: 'Modern Life', value: 'modern-life-online-novel' },
                    { label: 'Mystery', value: 'mystery-online-novel' },
                    { label: 'Other', value: 'other-online-novel' },
                    { label: 'Possessive', value: 'possessive-online-novel' },
                    { label: 'Psychological', value: 'psychological-online-novel' },
                    { label: 'Reincarnation', value: 'reincarnation-online-novel' },
                    { label: 'Rejected', value: 'rejected-online-novel' },
                    { label: 'Romance', value: 'romance-online-novel' },
                    { label: 'School Life', value: 'school-life-online-novel' },
                    { label: 'Sci-Fi', value: 'sci-fi-online-novel' },
                    { label: 'Seinen', value: 'seinen-online-novel' },
                    { label: 'Shoujo', value: 'shoujo-online-novel' },
                    { label: 'Shoujo Ai', value: 'shoujo-ai-online-novel' },
                    { label: 'Shounen', value: 'shounen-online-novel' },
                    { label: 'Shounen Ai', value: 'shounen-ai-online-novel' },
                    { label: 'Slice of Life', value: 'slice-of-life-online-novel' },
                    { label: 'Smut', value: 'smut-online-novel' },
                    { label: 'Sports', value: 'sports-online-novel' },
                    { label: 'Supernatural', value: 'supernatural-online-novel' },
                    { label: 'System', value: 'system-online-novel' },
                    { label: 'Teen', value: 'teen-online-novel' },
                    { label: 'Thriller', value: 'thriller-online-novel' },
                    { label: 'Tragedy', value: 'tragedy-online-novel' },
                    { label: 'Transmigration', value: 'transmigration-online-novel' },
                    { label: 'Urban', value: 'urban-online-novel' },
                    { label: 'Vampire', value: 'vampire-online-novel' },
                    { label: 'Video Games', value: 'video-games-online-novel' },
                    { label: 'War', value: 'war-online-novel' },
                    { label: 'Werewolf', value: 'werewolf-online-novel' },
                    { label: 'Wuxia', value: 'wuxia-online-novel' },
                    { label: 'Xianxia', value: 'xianxia-online-novel' },
                    { label: 'Xuanhuan', value: 'xuanhuan-online-novel' },
                    { label: 'Yaoi', value: 'yaoi-online-novel' },
                    { label: 'Yuri', value: 'yuri-online-novel' },
                ],
            },
        };
        this.resolveUrl = function (path) { return toSiteUrl(path); };
    }
    NovellunarPlugin.prototype.fetchText = function (url, options) {
        return __awaiter(this, void 0, void 0, function () {
            var r, text;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url, { headers: { Referer: SITE } })];
                    case 1:
                        r = _a.sent();
                        (0, pluginError_1.checkResponse)(r, options);
                        return [4 /*yield*/, r.text()];
                    case 2:
                        text = _a.sent();
                        (0, pluginError_1.assertNoChallenge)(text, url, r.url);
                        return [2 /*return*/, { text: text, status: r.status }];
                }
            });
        });
    };
    NovellunarPlugin.prototype.fetchHtml = function (url, options) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.fetchText(url, options)];
                    case 1: return [2 /*return*/, (_a.sent()).text];
                }
            });
        });
    };
    NovellunarPlugin.prototype.fetchJson = function (url, options) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, text, status;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, this.fetchText(url, options)];
                    case 1:
                        _a = _b.sent(), text = _a.text, status = _a.status;
                        try {
                            return [2 /*return*/, JSON.parse(text)];
                        }
                        catch (_c) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                status: status,
                                message: 'Invalid JSON response from Novellunar.',
                                url: url,
                            });
                        }
                        return [2 /*return*/];
                }
            });
        });
    };
    NovellunarPlugin.prototype.toPath = function (href) {
        if (!href)
            return null;
        var url = toSiteUrl(href);
        if (!url.startsWith(SITE))
            return null;
        return stripSlashes(url.slice(SITE.length).replace(/#.*$/, ''));
    };
    NovellunarPlugin.prototype.toCover = function (src, slug) {
        var cleaned = clean(src);
        if (cleaned && !/^data:/i.test(cleaned)) {
            return toSiteUrl(cleaned);
        }
        return IMG + slug + '.webp';
    };
    NovellunarPlugin.prototype.cards = function (html) {
        var _this = this;
        var $ = (0, cheerio_1.load)(html);
        var links = $('main').length
            ? $('main a[href^="/novel/"]')
            : $('a[href^="/novel/"]');
        var novels = [];
        var seen = {};
        links.each(function (_, el) {
            var a = $(el);
            var path = _this.toPath(a.attr('href'));
            if (!path || seen[path] || path.split('/').length !== 2)
                return;
            var img = a.find('img').first();
            var name = clean(img.attr('alt') || a.attr('title') || a.text()).replace(/\s+Novel$/i, '');
            if (!name)
                return;
            seen[path] = true;
            var src = img.attr('src') || img.attr('data-src');
            novels.push({
                name: name,
                path: path,
                cover: _this.toCover(src, slugOf(path)),
            });
        });
        return novels;
    };
    NovellunarPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var segment, url, _c;
            var _d, _e;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        segment = showLatestNovels
                            ? 'latest'
                            : ((_d = filters === null || filters === void 0 ? void 0 : filters.genre) === null || _d === void 0 ? void 0 : _d.value) || ((_e = filters === null || filters === void 0 ? void 0 : filters.sort) === null || _e === void 0 ? void 0 : _e.value) || 'ranking';
                        url = SITE + segment + (pageNo > 1 ? '?page=' + pageNo : '');
                        _c = this.cards;
                        return [4 /*yield*/, this.fetchHtml(url)];
                    case 1: return [2 /*return*/, _c.apply(this, [_f.sent()])];
                }
            });
        });
    };
    NovellunarPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var term, url, payload, found, seen, _i, _a, n, slug, name_1, path;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        term = clean(searchTerm);
                        if (!term)
                            return [2 /*return*/, []];
                        url = SITE + 'api/novels/search?q=' + encodeURIComponent(term);
                        return [4 /*yield*/, this.fetchJson(url)];
                    case 1:
                        payload = _b.sent();
                        if (!Array.isArray(payload.data)) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                message: "Novellunar's search API returned an unexpected payload.",
                                url: url,
                            });
                        }
                        found = [];
                        seen = {};
                        for (_i = 0, _a = payload.data; _i < _a.length; _i++) {
                            n = _a[_i];
                            if (!n)
                                continue;
                            slug = stripSlashes(clean(n.slug));
                            name_1 = clean(n.title);
                            if (!slug || !name_1)
                                continue;
                            path = 'novel/' + slug;
                            if (seen[path])
                                continue;
                            seen[path] = true;
                            found.push({
                                name: name_1,
                                path: path,
                                cover: this.toCover(n.coverImage, slug),
                            });
                        }
                        return [2 /*return*/, found];
                }
            });
        });
    };
    NovellunarPlugin.prototype.fetchChapters = function (slug) {
        return __awaiter(this, void 0, void 0, function () {
            var byNumber, page, url, payload, prevCount, _i, _a, c, n, nextCount, reportedLimit, pageSize;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        byNumber = {};
                        page = 1;
                        _d.label = 1;
                    case 1:
                        if (!(page <= MAX_CHAPTER_PAGES)) return [3 /*break*/, 4];
                        url = SITE +
                            'api/novels/chapters?novelSlug=' +
                            encodeURIComponent(slug) +
                            '&page=' +
                            page +
                            '&limit=' +
                            CHAPTER_PAGE_LIMIT +
                            '&sort=asc';
                        return [4 /*yield*/, this.fetchJson(url, {
                                notFoundCode: pluginError_1.PluginError.NovelNotFound,
                            })];
                    case 2:
                        payload = _d.sent();
                        if (!payload || !Array.isArray(payload.data)) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                message: "Novellunar's chapters API returned an unexpected payload.",
                                url: url,
                            });
                        }
                        prevCount = Object.keys(byNumber).length;
                        for (_i = 0, _a = payload.data; _i < _a.length; _i++) {
                            c = _a[_i];
                            if (!c)
                                continue;
                            n = (_b = c.chapterNumber) !== null && _b !== void 0 ? _b : c.number;
                            if (n === undefined || n === null)
                                continue;
                            byNumber[n] = {
                                name: clean(c.title) || 'Chapter ' + n,
                                path: 'novel/' + slug + '/chapter/' + n,
                                chapterNumber: n,
                                releaseTime: c.createdAt ? c.createdAt.slice(0, 10) : undefined,
                            };
                        }
                        nextCount = Object.keys(byNumber).length;
                        reportedLimit = (_c = payload.pagination) === null || _c === void 0 ? void 0 : _c.limit;
                        pageSize = typeof reportedLimit === 'number' && reportedLimit > 0
                            ? Math.min(CHAPTER_PAGE_LIMIT, reportedLimit)
                            : CHAPTER_PAGE_LIMIT;
                        if (payload.data.length === 0 ||
                            nextCount === prevCount ||
                            payload.data.length < pageSize) {
                            return [3 /*break*/, 4];
                        }
                        _d.label = 3;
                    case 3:
                        page++;
                        return [3 /*break*/, 1];
                    case 4: return [2 /*return*/, Object.keys(byNumber)
                            .map(function (k) { return byNumber[Number(k)]; })
                            .sort(function (a, b) { return (a.chapterNumber || 0) - (b.chapterNumber || 0); })];
                }
            });
        });
    };
    NovellunarPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var cleanPath, slug, novelUrl, _a, html, chapters, $, stream, meta, metaTitle, name, metaCover, novel, author, status, category, rawGenres, genreSeen, genres, _i, rawGenres_1, g, label, key, metaSummary, summary;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        cleanPath = stripSlashes(novelPath);
                        slug = slugOf(cleanPath);
                        novelUrl = toSiteUrl(cleanPath);
                        return [4 /*yield*/, Promise.all([
                                this.fetchHtml(novelUrl, { notFoundCode: pluginError_1.PluginError.NovelNotFound }),
                                this.fetchChapters(slug),
                            ])];
                    case 1:
                        _a = _b.sent(), html = _a[0], chapters = _a[1];
                        $ = (0, cheerio_1.load)(html);
                        stream = rscStream(html);
                        meta = jsonObject(stream, 'novel', function (obj) {
                            return Boolean(clean(resolveRscString(stream, obj.title))) &&
                                ['description', 'author', 'status', 'genres', 'category'].some(function (k) {
                                    return Boolean(obj[k]);
                                });
                        });
                        metaTitle = clean(resolveRscString(stream, meta === null || meta === void 0 ? void 0 : meta.title));
                        name = metaTitle ||
                            clean($('meta[property="og:title"]').attr('content') ||
                                $('h1').first().text()).replace(/\s+Novel$/i, '');
                        if (!name) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.NovelNotFound, { url: novelUrl });
                        }
                        metaCover = clean(resolveRscString(stream, meta === null || meta === void 0 ? void 0 : meta.coverImage));
                        novel = {
                            path: novelPath,
                            name: name,
                            cover: this.toCover(metaCover && !/^data:/i.test(metaCover)
                                ? metaCover
                                : $('meta[property="og:image"]').attr('content'), slug),
                            chapters: chapters,
                        };
                        author = clean(resolveRscString(stream, meta === null || meta === void 0 ? void 0 : meta.author));
                        if (author)
                            novel.author = author;
                        status = mapStatus(resolveRscString(stream, meta === null || meta === void 0 ? void 0 : meta.status));
                        if (status)
                            novel.status = status;
                        category = resolveRscString(stream, meta === null || meta === void 0 ? void 0 : meta.category);
                        rawGenres = Array.isArray(meta === null || meta === void 0 ? void 0 : meta.genres) && meta.genres.length > 0
                            ? meta.genres
                            : __spreadArray(__spreadArray([], (category ? [category] : []), true), (Array.isArray(meta === null || meta === void 0 ? void 0 : meta.tags) ? meta.tags : []), true);
                        genreSeen = {};
                        genres = [];
                        for (_i = 0, rawGenres_1 = rawGenres; _i < rawGenres_1.length; _i++) {
                            g = rawGenres_1[_i];
                            label = clean(resolveRscString(stream, g));
                            key = label.toLowerCase();
                            if (!label || genreSeen[key])
                                continue;
                            genreSeen[key] = true;
                            genres.push(label);
                        }
                        if (genres.length > 0)
                            novel.genres = genres.join(', ');
                        metaSummary = normalizeSummary(resolveRscString(stream, meta === null || meta === void 0 ? void 0 : meta.description));
                        summary = metaSummary ||
                            clean($('meta[name="description"]').attr('content')).replace(/^Read\s+'.*?'\s+Novel Online for Free[,.]?\s*/i, '');
                        if (summary)
                            novel.summary = summary;
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    NovellunarPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var cleanPath, url, html, text, paragraphs, htmlContent;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        cleanPath = stripSlashes(chapterPath);
                        url = toSiteUrl(cleanPath);
                        return [4 /*yield*/, this.fetchHtml(url, {
                                notFoundCode: pluginError_1.PluginError.ChapterNotFound,
                            })];
                    case 1:
                        html = _a.sent();
                        text = chapterText(rscStream(html)).replace(/\r\n?/g, '\n');
                        paragraphs = text.split(/\n{2,}/);
                        if (paragraphs.length < 2)
                            paragraphs = text.split(/\n/);
                        htmlContent = paragraphs
                            .map(clean)
                            .filter(function (p) { return p.length; })
                            .map(function (p) { return '<p>' + escapeHtml(p) + '</p>'; })
                            .join('\n');
                        if (!htmlContent) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, { url: url });
                        }
                        return [2 /*return*/, htmlContent];
                }
            });
        });
    };
    return NovellunarPlugin;
}());
exports.default = new NovellunarPlugin();
