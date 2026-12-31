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
Object.defineProperty(exports, "__esModule", { value: true });
var cheerio_1 = require("cheerio");
var fetch_1 = require("@libs/fetch");
var filterInputs_1 = require("@libs/filterInputs");
var storage_1 = require("@libs/storage");
var novelStatus_1 = require("@libs/novelStatus");
var novelCardPath = /^novels\/[^/]+$/;
var stripSlashPattern = /^\//;
var scriptStylePattern = /<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi;
var chapterPrefixPattern = /^(?:chapter|ch\.?|episode|ep\.?|prologue|epilogue)\b/i;
var unlockHeadingPattern = /unlock this chapter/i;
/**
 * Penguin Squad migrated from WordPress Fictioneer to a custom Next.js App
 * Router application.
 *
 * - Listing:      `/novels?sort=…&status=…&lang=…&genre=…&tag=…&illustrated=true`
 *                 renders all matching novels on a single page as `a.group` cards.
 * - Search:       `/search?q=<term>` renders matching `a.group` cards.
 * - Novel page:   `/novels/<slug>`. For novels with >20 chapters and no arcs,
 *                 SSR HTML only renders the first 10 and last 10 links; the
 *                 complete chapter list lives in the embedded RSC flight payload.
 * - Chapter page: `/novels/<slug>/<chapter-slug>`, body in `.reader-content`.
 */
var PenguinSquad = /** @class */ (function () {
    function PenguinSquad() {
        var _this = this;
        this.id = 'penguinsquad';
        this.name = 'Penguin Squad';
        this.version = '2.0.1';
        this.icon = 'src/en/penguinsquad/icon.png';
        this.site = 'https://penguin-squad.com/';
        this.pluginSettings = {
            hideLocked: {
                value: '',
                label: 'Hide locked chapters',
                type: 'Switch',
            },
        };
        this.resolveUrl = function (path) { return _this.site + _this.stripLeadingSlash(path); };
        this.filters = {
            sort: {
                label: 'Sort By',
                value: 'trending',
                options: [
                    { label: 'Trending', value: 'trending' },
                    { label: 'Recently Updated', value: 'updated' },
                    { label: 'Newest', value: 'newest' },
                    { label: 'Most Viewed', value: 'views' },
                    { label: 'Most Saved', value: 'bookmarks' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            status: {
                label: 'Status',
                value: '',
                options: [
                    { label: 'All', value: '' },
                    { label: 'Ongoing', value: 'ongoing' },
                    { label: 'Completed', value: 'completed' },
                    { label: 'Dropped', value: 'dropped' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            lang: {
                label: 'Language',
                value: '',
                options: [
                    { label: 'All', value: '' },
                    { label: 'Korean', value: 'ko' },
                    { label: 'Japanese', value: 'ja' },
                    { label: 'Chinese', value: 'zh' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            genre: {
                label: 'Genre',
                value: '',
                options: [
                    { label: 'All', value: '' },
                    { label: 'Action', value: 'Action' },
                    { label: 'Adventure', value: 'Adventure' },
                    { label: 'Alternate History', value: 'Alternate History' },
                    { label: "Boys' Love", value: "Boys' Love" },
                    { label: 'Comedy', value: 'Comedy' },
                    { label: 'Drama', value: 'Drama' },
                    { label: 'Fantasy', value: 'Fantasy' },
                    { label: 'Gender Bender', value: 'Gender Bender' },
                    { label: "Girls' Love", value: "Girls' Love" },
                    { label: 'Harem', value: 'Harem' },
                    { label: 'Horror', value: 'Horror' },
                    { label: 'Martial Arts', value: 'Martial Arts' },
                    { label: 'Modern Fantasy', value: 'Modern Fantasy' },
                    { label: 'Murim', value: 'Murim' },
                    { label: 'Romance', value: 'Romance' },
                    { label: 'Sci-Fi', value: 'Sci-Fi' },
                    { label: 'Slice of Life', value: 'Slice of Life' },
                    { label: 'Supernatural', value: 'Supernatural' },
                    { label: 'Tragedy', value: 'Tragedy' },
                    { label: 'Xianxia', value: 'Xianxia' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            illustrated: {
                label: 'Illustrated Only',
                value: false,
                type: filterInputs_1.FilterTypes.Switch,
            },
            tags: {
                label: 'Tags',
                value: [],
                options: [
                    { label: 'Academy', value: 'Academy' },
                    { label: 'Dungeon', value: 'Dungeon' },
                    { label: 'Game', value: 'Game' },
                    { label: 'Medieval', value: 'Medieval' },
                    { label: 'Military', value: 'Military' },
                    { label: 'Misunderstandings', value: 'Misunderstandings' },
                    { label: 'Modern', value: 'Modern' },
                    { label: 'Obsessive Characters', value: 'Obsessive Characters' },
                    { label: 'Overpowered MC', value: 'Overpowered MC' },
                    { label: 'Post-Apocalyptic', value: 'Post-Apocalyptic' },
                    { label: 'Rebirth', value: 'Rebirth' },
                    { label: 'Redemption', value: 'Redemption' },
                    { label: 'Regression', value: 'Regression' },
                    { label: 'Regret', value: 'Regret' },
                    { label: 'Sports', value: 'Sports' },
                    { label: 'Streaming', value: 'Streaming' },
                    { label: 'System', value: 'System' },
                    { label: 'Transmigration', value: 'Transmigration' },
                ],
                type: filterInputs_1.FilterTypes.CheckboxGroup,
            },
        };
    }
    PenguinSquad.prototype.fetchHtml = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        res = _a.sent();
                        if (!res.ok) {
                            throw new Error('Request failed: ' + res.status);
                        }
                        return [2 /*return*/, res.text()];
                }
            });
        });
    };
    PenguinSquad.prototype.stripLeadingSlash = function (path) {
        return path.replace(stripSlashPattern, '');
    };
    PenguinSquad.prototype.parseDocument = function (html) {
        // Strip Next.js RSC flight scripts and inline styles before Cheerio parses
        // the DOM, avoiding ~350–930 KB of non-content nodes on mobile.
        return (0, cheerio_1.load)(html.replace(scriptStylePattern, ''));
    };
    PenguinSquad.prototype.resolveCoverUrl = function (src) {
        var trimmed = src === null || src === void 0 ? void 0 : src.trim();
        if (!trimmed)
            return undefined;
        try {
            return new URL(trimmed, this.site).toString();
        }
        catch (_a) {
            return undefined;
        }
    };
    PenguinSquad.prototype.buildChapterItem = function (params) {
        var _a;
        if (params.locked && params.hideLocked)
            return undefined;
        var title = params.rawTitle.trim();
        var num = params.chapterNumber;
        var baseName = !title
            ? "Chapter ".concat(num !== null && num !== void 0 ? num : '').trim()
            : chapterPrefixPattern.test(title) || num === undefined
                ? title
                : "Chapter ".concat(num, " - ").concat(title);
        return {
            name: params.locked ? "\uD83D\uDD12 ".concat(baseName) : baseName,
            path: params.path,
            releaseTime: (_a = params.releaseTime) !== null && _a !== void 0 ? _a : null,
            chapterNumber: num,
        };
    };
    PenguinSquad.prototype.parsePayloadFromFlightText = function (flightText) {
        for (var _i = 0, _a = flightText.split('\n'); _i < _a.length; _i++) {
            var line = _a[_i];
            if (!line.includes('"chapters":['))
                continue;
            var colon = line.indexOf(':');
            if (colon === -1)
                continue;
            try {
                var parsed = JSON.parse(line.slice(colon + 1));
                var payload = this.findChapterPayload(parsed);
                if (payload)
                    return payload;
            }
            catch (_b) {
                continue;
            }
        }
        return undefined;
    };
    PenguinSquad.prototype.extractChapterPayload = function (html) {
        var chunks = [];
        var flightPushPattern = /self\.__next_f\.push\(\[1,("(?:\\.|[^"\\])*")\]\)/g;
        var match;
        while ((match = flightPushPattern.exec(html)) !== null) {
            var decoded = void 0;
            try {
                decoded = JSON.parse(match[1]);
            }
            catch (_a) {
                continue;
            }
            // Fast-path: return immediately if the complete chapters row lives in
            // this chunk without concatenating the full flight stream.
            if (decoded.includes('"chapters":[')) {
                var payload = this.parsePayloadFromFlightText(decoded);
                if (payload)
                    return payload;
            }
            chunks.push(decoded);
        }
        return this.parsePayloadFromFlightText(chunks.join(''));
    };
    PenguinSquad.prototype.findChapterPayload = function (node) {
        if (!node || typeof node !== 'object')
            return undefined;
        if (Array.isArray(node)) {
            for (var _i = 0, node_1 = node; _i < node_1.length; _i++) {
                var item = node_1[_i];
                var found = this.findChapterPayload(item);
                if (found)
                    return found;
            }
            return undefined;
        }
        var record = node;
        if (typeof record.novelSlug === 'string' &&
            Array.isArray(record.chapters)) {
            return record;
        }
        for (var key in record) {
            var found = this.findChapterPayload(record[key]);
            if (found)
                return found;
        }
        return undefined;
    };
    PenguinSquad.prototype.parseCards = function ($) {
        var _this = this;
        var novels = [];
        var seen = new Set();
        $('a.group[href^="/novels/"]').each(function (_, el) {
            var href = $(el).attr('href');
            if (!href)
                return;
            var path = _this.stripLeadingSlash(href);
            if (!novelCardPath.test(path) || seen.has(path))
                return;
            seen.add(path);
            var name = $(el).find('h3').first().text().trim();
            if (!name)
                return;
            var cover = _this.resolveCoverUrl($(el).find('img').first().attr('src'));
            novels.push({ name: name, path: path, cover: cover });
        });
        return novels;
    };
    PenguinSquad.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var url, _i, _c, tag, html;
            var _d, _e, _f, _g, _h, _j;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_k) {
                switch (_k.label) {
                    case 0:
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        url = new URL('novels', this.site);
                        if (!showLatestNovels && filters) {
                            if ((_d = filters.genre) === null || _d === void 0 ? void 0 : _d.value) {
                                url.searchParams.set('genre', filters.genre.value);
                            }
                            for (_i = 0, _c = ((_e = filters.tags) === null || _e === void 0 ? void 0 : _e.value) || []; _i < _c.length; _i++) {
                                tag = _c[_i];
                                url.searchParams.append('tag', tag);
                            }
                            if ((_f = filters.lang) === null || _f === void 0 ? void 0 : _f.value) {
                                url.searchParams.set('lang', filters.lang.value);
                            }
                            if ((_g = filters.status) === null || _g === void 0 ? void 0 : _g.value) {
                                url.searchParams.set('status', filters.status.value);
                            }
                            if ((_h = filters.illustrated) === null || _h === void 0 ? void 0 : _h.value) {
                                url.searchParams.set('illustrated', 'true');
                            }
                            if (((_j = filters.sort) === null || _j === void 0 ? void 0 : _j.value) && filters.sort.value !== 'updated') {
                                url.searchParams.set('sort', filters.sort.value);
                            }
                        }
                        return [4 /*yield*/, this.fetchHtml(url.toString())];
                    case 1:
                        html = _k.sent();
                        return [2 /*return*/, this.parseCards(this.parseDocument(html))];
                }
            });
        });
    };
    PenguinSquad.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var cleanPath, html, $, genreSet, genres, status, novel, hideLocked, chapters, payload, _i, _a, ch, item;
            var _this = this;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        cleanPath = this.stripLeadingSlash(novelPath).replace(/\/+$/, '');
                        return [4 /*yield*/, this.fetchHtml(this.site + cleanPath)];
                    case 1:
                        html = _c.sent();
                        $ = this.parseDocument(html);
                        genreSet = new Set();
                        $('a[href^="/novels?genre="], a[href^="/novels?tag="]').each(function (_, el) {
                            var text = $(el).text().trim();
                            if (text)
                                genreSet.add(text);
                        });
                        genres = Array.from(genreSet).join(', ');
                        status = novelStatus_1.NovelStatus.Unknown;
                        $('span[data-slot="badge"]').each(function (_, el) {
                            var badgeText = $(el).text().trim().toLowerCase();
                            if (badgeText === 'ongoing')
                                status = novelStatus_1.NovelStatus.Ongoing;
                            else if (badgeText === 'completed')
                                status = novelStatus_1.NovelStatus.Completed;
                            else if (badgeText === 'dropped')
                                status = novelStatus_1.NovelStatus.Cancelled;
                        });
                        novel = {
                            path: novelPath,
                            name: $('h1').first().text().trim() || 'Untitled',
                            cover: this.resolveCoverUrl($('meta[property="og:image"]').attr('content') ||
                                $('img[src*="/covers/"]').first().attr('src')),
                            author: $('a[href^="/search?q="]').first().text().trim() || undefined,
                            summary: $('p.line-clamp-10').first().text().trim() ||
                                ((_b = $('meta[name="description"]').attr('content')) === null || _b === void 0 ? void 0 : _b.trim()) ||
                                undefined,
                            genres: genres || undefined,
                            status: status,
                        };
                        hideLocked = Boolean(storage_1.storage.get('hideLocked'));
                        chapters = [];
                        payload = this.extractChapterPayload(html);
                        if (payload) {
                            for (_i = 0, _a = payload.chapters; _i < _a.length; _i++) {
                                ch = _a[_i];
                                if (!ch.slug)
                                    continue;
                                item = this.buildChapterItem({
                                    rawTitle: ch.title || '',
                                    path: "novels/".concat(payload.novelSlug, "/").concat(ch.slug),
                                    chapterNumber: typeof ch.chapter_number === 'number'
                                        ? ch.chapter_number
                                        : undefined,
                                    locked: Boolean(ch.premium),
                                    releaseTime: ch.published_at || null,
                                    hideLocked: hideLocked,
                                });
                                if (item)
                                    chapters.push(item);
                            }
                        }
                        if (!payload || payload.chapters.length === 0) {
                            $("a[href^=\"/".concat(cleanPath, "/\"]")).each(function (_, el) {
                                var href = $(el).attr('href');
                                if (!href)
                                    return;
                                var numText = $(el).find('span').first().text().trim();
                                var chNum = numText ? Number(numText) : undefined;
                                var item = _this.buildChapterItem({
                                    rawTitle: $(el).find('p').first().text().trim(),
                                    path: _this.stripLeadingSlash(href),
                                    chapterNumber: chNum !== undefined && Number.isFinite(chNum) ? chNum : undefined,
                                    locked: $(el).find('svg.lucide-lock').length > 0,
                                    hideLocked: hideLocked,
                                });
                                if (item)
                                    chapters.push(item);
                            });
                        }
                        novel.chapters = chapters;
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    PenguinSquad.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var cleanPath, html, $, isLocked, content;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        cleanPath = this.stripLeadingSlash(chapterPath);
                        return [4 /*yield*/, this.fetchHtml(this.site + cleanPath)];
                    case 1:
                        html = _b.sent();
                        $ = this.parseDocument(html);
                        isLocked = false;
                        $('h2').each(function (_, el) {
                            if (unlockHeadingPattern.test($(el).text())) {
                                isLocked = true;
                                return false;
                            }
                        });
                        if (isLocked) {
                            throw new Error('This chapter is locked. Unlock it on Penguin Squad to read it.');
                        }
                        content = $('.reader-content').first();
                        if (!content.length) {
                            throw new Error('Could not find chapter content.');
                        }
                        content.find('p').each(function (_, el) {
                            if (!$(el).text().trim() && !$(el).find('img').length) {
                                $(el).remove();
                            }
                        });
                        return [2 /*return*/, ((_a = content.html()) === null || _a === void 0 ? void 0 : _a.trim()) || ''];
                }
            });
        });
    };
    PenguinSquad.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var query, html;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        query = searchTerm.trim();
                        if (pageNo > 1 || !query)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, this.fetchHtml("".concat(this.site, "search?q=").concat(encodeURIComponent(query)))];
                    case 1:
                        html = _a.sent();
                        return [2 /*return*/, this.parseCards(this.parseDocument(html))];
                }
            });
        });
    };
    return PenguinSquad;
}());
exports.default = new PenguinSquad();
