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
var novelStatus_1 = require("@libs/novelStatus");
var cheerio_1 = require("cheerio");
var filterInputs_1 = require("@libs/filterInputs");
/**
 * Drop markup that would execute instead of display, keeping everything else
 * as the site sent it. Mirrors the epub exporter (src/lib/epub.ts) so a
 * chapter reads the same in the app as it does in an exported file.
 */
function sanitizeHtml(html) {
    return html
        .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
        .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '')
        .replace(/<(\w+)([^>]*?)\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '<$1$2')
        .replace(/javascript\s*:/gi, '');
}
/**
 * Azora Manga.
 *
 * The site used to run Madara (WP Reader) at azoramoon.com, but it has since
 * moved to azorafly.com and rebuilt on Astro. Listing, series detail and
 * chapter text are all server-rendered, so they can be scraped directly.
 *
 * Two limits are worth knowing about:
 *  - a series page lists the newest 20 chapters plus chapter 1 as a
 *    "featured" link, so a long novel's middle chapters need a page the
 *    plugin does not have;
 *  - the listing pages carry no pagination, so both popularNovels and
 *    searchNovels return the first page only.
 */
var AzoraFly = /** @class */ (function () {
    function AzoraFly() {
        this.id = 'azorafly';
        this.name = 'Azora Manga';
        this.version = '1.0.0';
        this.icon = 'src/ar/azorafly/icon.png';
        this.site = 'https://azorafly.com/';
        this.filters = {
            sort: {
                label: 'Sort By',
                value: 'novels',
                options: [
                    { label: 'Novels', value: 'novels' },
                    { label: 'Manga', value: 'comics' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
        };
        this.baseUrl = 'https://azorafly.com';
        /**
         * The two catalogues. They are separate routes — the comics listing is at
         * /comics, not /mangas, which is a 404 that answers with a normal-looking
         * page and so reads as "this site has no comics" rather than as an error.
         */
        this.catalogs = {
            novels: '/novels',
            manga: '/comics',
        };
    }
    /**
     * The site sits behind Cloudflare, which answers plain HTTP clients with a
     * 403 challenge page. The shared multisrc templates point users at the
     * app's webview in that case, because a real browser passes the challenge
     * and the plugin's own request never will — so the message has to name the
     * way out rather than dead-end on a bare status code.
     */
    AzoraFly.prototype.fetchHtml = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        res = _a.sent();
                        if (!res.ok) {
                            throw new Error("Could not reach site (".concat(res.status, ") try to open in webview."));
                        }
                        return [2 /*return*/, res.text()];
                }
            });
        });
    };
    /**
     * Every listing card links to /series/<slug> and carries the title in the
     * anchor's title attribute; the cover is the first <img> inside it.
     */
    AzoraFly.prototype.parseCards = function (html) {
        var $ = (0, cheerio_1.load)(html);
        var novels = [];
        var seen = new Set();
        $('a[href^="/series/"]').each(function (_, el) {
            var _a, _b;
            var $el = $(el);
            var href = $el.attr('href') || '';
            var slug = href.replace('/series/', '').replace(/\/$/, '');
            // Skip the deeper /series/<slug>/chapter-<n> links that share the prefix.
            if (!slug || slug.includes('/'))
                return;
            if (seen.has(slug))
                return;
            var name = ((_a = $el.attr('title')) === null || _a === void 0 ? void 0 : _a.trim()) ||
                ((_b = $el.find('img').first().attr('alt')) === null || _b === void 0 ? void 0 : _b.trim());
            if (!name)
                return;
            seen.add(slug);
            novels.push({
                name: name,
                path: "/series/".concat(slug),
                cover: $el.find('img').first().attr('src') || undefined,
            });
        });
        return novels;
    };
    AzoraFly.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var html;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        // `?page=` is accepted but ignored by the site, so there is only one page
                        // of results to hand back. Returning [] past the first page is what tells
                        // the browse list there is nothing more to load.
                        if (pageNo > 1) {
                            return [2 /*return*/, []];
                        }
                        void showLatestNovels;
                        return [4 /*yield*/, this.fetchHtml("".concat(this.baseUrl, "/").concat(filters.sort.value === 'manga'
                                ? this.catalogs.manga
                                : this.catalogs.novels))];
                    case 1:
                        html = _c.sent();
                        return [2 /*return*/, this.parseCards(html)];
                }
            });
        });
    };
    AzoraFly.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var html, $, headings, name, cover, tileValue, statusValue, statusMap, statusKey, genres, description, summary, chapters, seen;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.fetchHtml("".concat(this.baseUrl).concat(novelPath))];
                    case 1:
                        html = _a.sent();
                        $ = (0, cheerio_1.load)(html);
                        headings = $('h1')
                            .toArray()
                            .map(function (el) { return $(el).text().trim(); })
                            .filter(Boolean);
                        name = headings[headings.length - 1] || novelPath;
                        cover = $('img[src*="/upload/series/"]').first().attr('src') ||
                            $('img[alt*="Cover"]').first().attr('src');
                        tileValue = function (label) {
                            var heading = $('h1')
                                .toArray()
                                .find(function (el) { return $(el).text().trim() === label; });
                            if (!heading)
                                return '';
                            var tile = $(heading).closest('div').text().replace(/\s+/g, ' ').trim();
                            return tile.slice(label.length).trim();
                        };
                        statusValue = tileValue('الحالة');
                        statusMap = {
                            COMPLETED: novelStatus_1.NovelStatus.Completed,
                            ONGOING: novelStatus_1.NovelStatus.Ongoing,
                            HIATUS: novelStatus_1.NovelStatus.OnHiatus,
                            CANCELLED: novelStatus_1.NovelStatus.Cancelled,
                        };
                        statusKey = Object.keys(statusMap).find(function (k) {
                            return statusValue.toUpperCase().includes(k);
                        });
                        genres = __spreadArray([], new Set($('a[href^="/series?genres="]')
                            .toArray()
                            .map(function (el) { return $(el).text().replace(/\s+/g, ' ').trim(); })
                            .filter(Boolean)), true);
                        description = $('meta[property="og:description"]').attr('content') ||
                            $('meta[name="description"]').attr('content') ||
                            '';
                        summary = (0, cheerio_1.load)("<div>".concat(description, "</div>"))('div')
                            .text()
                            .replace(/\s+/g, ' ')
                            .trim();
                        chapters = [];
                        seen = new Set();
                        $("a[href^=\"".concat(novelPath, "/chapter-\"]")).each(function (_, el) {
                            var _a, _b, _c;
                            var href = $(el).attr('href') || '';
                            if (seen.has(href))
                                return;
                            seen.add(href);
                            var number = Number((_b = (_a = href.match(/chapter-(\d+)/)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : 0);
                            chapters.push({
                                name: $(el).text().trim().replace(/\s+/g, ' ') ||
                                    ((_c = $(el).attr('title')) === null || _c === void 0 ? void 0 : _c.trim()) ||
                                    "Chapter ".concat(number),
                                path: href,
                                chapterNumber: number,
                            });
                        });
                        chapters.sort(function (a, b) { return a.chapterNumber - b.chapterNumber; });
                        return [2 /*return*/, {
                                path: novelPath,
                                name: name,
                                cover: cover,
                                author: 'Unknown',
                                genres: genres.join(', '),
                                summary: summary,
                                status: statusKey ? statusMap[statusKey] : novelStatus_1.NovelStatus.Unknown,
                                chapters: chapters,
                            }];
                }
            });
        });
    };
    AzoraFly.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var html, $, content, paragraphs;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, this.fetchHtml("".concat(this.baseUrl).concat(chapterPath))];
                    case 1:
                        html = _b.sent();
                        $ = (0, cheerio_1.load)(html);
                        content = $('.novel-reader-content').first();
                        if (!content.length) {
                            // The site answers a locked chapter with 200 and a page that has the
                            // reader's chrome but no prose, so this is the paywall rather than a
                            // broken selector. Locked chapters are rare — none of the first twelve
                            // novels in /novels had one — but the reader should be told which it
                            // is, and the page shows the paywall, not the text.
                            throw new Error('This chapter is not available on the site (locked). Open the chapter in the webview to read it.');
                        }
                        paragraphs = content
                            .find('p')
                            .toArray()
                            .map(function (el) { return $(el).html() || ''; })
                            .map(function (html) { return html.trim(); })
                            .filter(function (html) { return html.length > 0; });
                        // The reader renders chapter text as HTML, so a response carrying a script
                        // or style block inside a paragraph would execute rather than display.
                        // Strip those before the text leaves the plugin, the same way the epub
                        // exporter does (src/lib/epub.ts).
                        return [2 /*return*/, sanitizeHtml(paragraphs.join('\n') || ((_a = content.html()) === null || _a === void 0 ? void 0 : _a.trim()) || '')];
                }
            });
        });
    };
    AzoraFly.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var term, match, results, _a, _b, _c, _d, _e, _f;
            var _this = this;
            return __generator(this, function (_g) {
                switch (_g.label) {
                    case 0:
                        // The site's ?s= is not wired to the series catalogue, so match against
                        // the listing pages themselves. Manga are searchable too, otherwise a
                        // title browsable under the Manga filter could never be found.
                        if (pageNo > 1) {
                            return [2 /*return*/, []];
                        }
                        term = searchTerm.toLowerCase();
                        match = function (html) {
                            return _this.parseCards(html).filter(function (novel) {
                                return novel.name.toLowerCase().includes(term);
                            });
                        };
                        _a = match;
                        return [4 /*yield*/, this.fetchHtml("".concat(this.baseUrl).concat(this.catalogs.novels))];
                    case 1: return [4 /*yield*/, _a.apply(void 0, [_g.sent()])];
                    case 2:
                        results = _g.sent();
                        _g.label = 3;
                    case 3:
                        _g.trys.push([3, 5, , 6]);
                        _c = (_b = results.push).apply;
                        _d = [results];
                        _e = match;
                        return [4 /*yield*/, this.fetchHtml("".concat(this.baseUrl).concat(this.catalogs.manga))];
                    case 4:
                        _c.apply(_b, _d.concat([_e.apply(void 0, [_g.sent()])]));
                        return [3 /*break*/, 6];
                    case 5:
                        _f = _g.sent();
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/, results];
                }
            });
        });
    };
    return AzoraFly;
}());
exports.default = new AzoraFly();
