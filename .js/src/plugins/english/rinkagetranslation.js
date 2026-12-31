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
var fetch_1 = require("@libs/fetch");
var cheerio_1 = require("cheerio");
// Hand-written WordPress.com blog. Every series is a post category and every
// chapter is a post in that category. The site has no series catalogue of its
// own that covers every novel, so the sidebar category list is the catalogue.
var NON_NOVEL_CATEGORIES = /^\/category\/news\/?$/;
var MAX_ARCHIVE_PAGES = 50;
// Upper bound on series pages fetched while looking for a novel's cover.
var MAX_SERIES_PAGES = 12;
// Longest the cover lookup may delay opening a novel.
var COVER_TIMEOUT_MS = 5000;
var RinkageTranslationPlugin = /** @class */ (function () {
    function RinkageTranslationPlugin() {
        var _this = this;
        this.id = 'rinkagetranslation';
        this.name = 'RinkageTranslation';
        this.icon = 'src/en/rinkagetranslation/icon.png';
        this.site = 'https://rinkagetranslation.com';
        this.version = '1.0.1';
        this.filters = undefined;
        this.resolveUrl = function (path) { return _this.site + path; };
    }
    RinkageTranslationPlugin.prototype.getHtml = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _a.sent();
                        if (!response.ok) {
                            throw new Error("RinkageTranslation: HTTP ".concat(response.status, " for ").concat(url));
                        }
                        return [2 /*return*/, response.text()];
                }
            });
        });
    };
    RinkageTranslationPlugin.prototype.clean = function (text) {
        return text.replace(/\s+/g, ' ').trim();
    };
    RinkageTranslationPlugin.prototype.pathOf = function (href) {
        return new URL(href, this.site).pathname;
    };
    /** Every translated series, taken from the sidebar category widget. */
    RinkageTranslationPlugin.prototype.listNovels = function () {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a, novels, seen;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.getHtml(this.site + '/')];
                    case 1:
                        $ = _a.apply(void 0, [_b.sent()]);
                        novels = [];
                        seen = new Set();
                        $('.widget_categories li.cat-item > a').each(function (_, el) {
                            var href = $(el).attr('href');
                            var name = _this.clean($(el).text());
                            if (!href || !name)
                                return;
                            var path = _this.pathOf(href);
                            if (NON_NOVEL_CATEGORIES.test(path) || seen.has(path))
                                return;
                            seen.add(path);
                            novels.push({ name: name, path: path });
                        });
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    RinkageTranslationPlugin.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                // The category list is a single page.
                if (pageNo > 1)
                    return [2 /*return*/, []];
                return [2 /*return*/, this.listNovels()];
            });
        });
    };
    RinkageTranslationPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var term;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        // The site's own search returns individual chapter posts, not series, so
                        // series are matched by name instead.
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        term = searchTerm.toLowerCase().trim();
                        return [4 /*yield*/, this.listNovels()];
                    case 1: return [2 /*return*/, (_a.sent()).filter(function (novel) {
                            return novel.name.toLowerCase().includes(term);
                        })];
                }
            });
        });
    };
    /** "Series (WN) Chapter 12" -> "Chapter 12"; other titles are kept. */
    RinkageTranslationPlugin.prototype.chapterName = function (title) {
        var name = this.clean(title);
        var marker = /\((?:WN|LN)\)\s*/i.exec(name);
        var rest = marker ? name.slice(marker.index + marker[0].length) : name;
        return rest.replace(/^[\s–—-]+/, '') || name;
    };
    /** Series pages linked from the site menu (illustration/character pages skipped). */
    RinkageTranslationPlugin.prototype.menuLinks = function ($) {
        var _this = this;
        var links = new Set();
        $('#site-navigation a[href]').each(function (_, el) {
            var href = $(el).attr('href') || '';
            if (!href.startsWith(_this.site) || /character|illustration/i.test(href)) {
                return;
            }
            links.add(href);
        });
        return Array.from(links);
    };
    /** Cover of the series page that links to this category's chapters, if any. */
    RinkageTranslationPlugin.prototype.coverFromSeriesPage = function (link, chapterPaths) {
        return __awaiter(this, void 0, void 0, function () {
            var $_1, _a, content, linksToChapter, src, _b;
            var _this = this;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _c.trys.push([0, 2, , 3]);
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.getHtml(link)];
                    case 1:
                        $_1 = _a.apply(void 0, [_c.sent()]);
                        content = $_1('.entry-content').first();
                        linksToChapter = content
                            .find('a[href]')
                            .toArray()
                            .some(function (a) { return chapterPaths.has(_this.pathOf($_1(a).attr('href') || '')); });
                        if (!linksToChapter)
                            return [2 /*return*/, undefined];
                        src = content.find('img').first().attr('src');
                        return [2 /*return*/, src ? new URL(src, this.site).href.split('?')[0] : undefined];
                    case 2:
                        _b = _c.sent();
                        return [2 /*return*/, undefined];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Categories carry no artwork, but the hand-written series page of the same
     * novel does. A series page is recognised by linking to the category's
     * chapters. The candidate pages are fetched in parallel and the lookup gives
     * up after COVER_TIMEOUT_MS, so optional artwork never holds up the chapter
     * list.
     */
    RinkageTranslationPlugin.prototype.findCover = function (candidates, chapterPaths) {
        return __awaiter(this, void 0, void 0, function () {
            var timer, timeout, lookup, cover;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        timeout = new Promise(function (resolve) {
                            timer = setTimeout(function () { return resolve(undefined); }, COVER_TIMEOUT_MS);
                        });
                        lookup = Promise.all(candidates
                            .slice(0, MAX_SERIES_PAGES)
                            .map(function (link) { return _this.coverFromSeriesPage(link, chapterPaths); })).then(function (covers) { return covers.find(Boolean); });
                        return [4 /*yield*/, Promise.race([lookup, timeout])];
                    case 1:
                        cover = _a.sent();
                        if (timer)
                            clearTimeout(timer);
                        return [2 /*return*/, cover];
                }
            });
        });
    };
    RinkageTranslationPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var chapters, seen, name, seriesLinks, url, _loop_1, this_1, page, novel;
            var _a;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        chapters = [];
                        seen = new Set();
                        name = '';
                        seriesLinks = [];
                        url = this.resolveUrl(novelPath);
                        _loop_1 = function (page) {
                            var $, _c, older;
                            return __generator(this, function (_d) {
                                switch (_d.label) {
                                    case 0:
                                        _c = cheerio_1.load;
                                        return [4 /*yield*/, this_1.getHtml(url)];
                                    case 1:
                                        $ = _c.apply(void 0, [_d.sent()]);
                                        if (!name) {
                                            seriesLinks = this_1.menuLinks($);
                                            name = this_1.clean($('.page-title, h1.archive-title').first().text())
                                                .replace(/^Category:\s*/i, '')
                                                .trim();
                                        }
                                        $('article').each(function (_, article) {
                                            var link = $(article).find('.entry-title a').first();
                                            var href = link.attr('href');
                                            if (!href)
                                                return;
                                            var path = _this.pathOf(href);
                                            if (seen.has(path))
                                                return;
                                            seen.add(path);
                                            var published = $(article)
                                                .find('time.entry-date.published')
                                                .first()
                                                .attr('datetime');
                                            chapters.push({
                                                name: _this.chapterName(link.text()),
                                                path: path,
                                                releaseTime: published ? new Date(published).toISOString() : null,
                                            });
                                        });
                                        older = $('.posts-navigation .nav-previous a').first().attr('href');
                                        url = older ? new URL(older, this_1.site).href : undefined;
                                        return [2 /*return*/];
                                }
                            });
                        };
                        this_1 = this;
                        page = 0;
                        _b.label = 1;
                    case 1:
                        if (!(url && page < MAX_ARCHIVE_PAGES)) return [3 /*break*/, 4];
                        return [5 /*yield**/, _loop_1(page)];
                    case 2:
                        _b.sent();
                        _b.label = 3;
                    case 3:
                        page++;
                        return [3 /*break*/, 1];
                    case 4:
                        if (!chapters.length) {
                            throw new Error('RinkageTranslation: no chapters found for this series.');
                        }
                        _a = {
                            path: novelPath,
                            name: name || novelPath
                        };
                        return [4 /*yield*/, this.findCover(seriesLinks, seen)];
                    case 5:
                        novel = (_a.cover = _b.sent(),
                            // Archive pages are newest first; the reader wants oldest first.
                            _a.chapters = chapters.reverse(),
                            _a);
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    RinkageTranslationPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a, content;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.getHtml(this.resolveUrl(chapterPath))];
                    case 1:
                        $ = _a.apply(void 0, [_b.sent()]);
                        content = $('article .entry-content').first();
                        if (!content.length) {
                            throw new Error('RinkageTranslation: chapter text not found.');
                        }
                        content
                            .find('script, style, noscript, iframe, .sharedaddy, #jp-post-flair, .wpcnt, [id^="atatags"], span[id^="more-"], #wordads-inline-marker')
                            .remove();
                        // Previous / Main Page / Next Chapter navigation row.
                        content.find('p, div').each(function (_, el) {
                            var text = _this.clean($(el).text());
                            if (/^(?:Previous Chapter\s*\|\s*)?Main Page(?:\s*\|\s*Next Chapter)?$/i.test(text)) {
                                $(el).remove();
                            }
                        });
                        return [2 /*return*/, content.html() || ''];
                }
            });
        });
    };
    return RinkageTranslationPlugin;
}());
exports.default = new RinkageTranslationPlugin();
