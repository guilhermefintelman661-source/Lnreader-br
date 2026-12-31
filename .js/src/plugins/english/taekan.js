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
var novelStatus_1 = require("@libs/novelStatus");
var cheerio_1 = require("cheerio");
// Menu pages that are not light-novel series.
var NON_NOVEL_PATHS = new Set([
    '/dropped-series',
    '/commission-a-translation',
    '/megane-no-kanojo-chapters-3-to-8',
]);
// Illustration galleries are image-only pages, and the manga links on the
// Hundred page are image chapters, not text.
var NON_CHAPTER_PATH = /ill+ustration/i;
var NON_CHAPTER_NAME = /^Read Chapter/i;
var NON_SUMMARY_TEXT = /^(\*|Volume|Description|Synopsis:?$|\(Extracted|Read online|I.ve dropped|I.m afraid|As of|These two links)/i;
var PAGE_SIZE = 20;
var Taekan = /** @class */ (function () {
    function Taekan() {
        this.id = 'taekan';
        this.name = 'Taekan';
        this.icon = 'src/en/taekan/icon.png';
        this.site = 'https://taekan.wordpress.com';
        this.version = '1.0.1';
        this.filters = undefined;
    }
    Taekan.prototype.loadPage = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var response, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _b.sent();
                        if (!response.ok) {
                            throw new Error("Taekan: HTTP ".concat(response.status, "."));
                        }
                        _a = cheerio_1.load;
                        return [4 /*yield*/, response.text()];
                    case 2: return [2 /*return*/, _a.apply(void 0, [_b.sent()])];
                }
            });
        });
    };
    Taekan.prototype.pathOf = function (href) {
        try {
            var url = new URL(href, this.site);
            if (url.hostname !== 'taekan.wordpress.com')
                return undefined;
            return url.pathname.replace(/\/+$/, '') || undefined;
        }
        catch (_a) {
            return undefined;
        }
    };
    /** The site's series are the pages linked from its top menu. */
    Taekan.prototype.novelList = function () {
        return __awaiter(this, void 0, void 0, function () {
            var $, novels, seen, ongoing;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.loadPage(this.site)];
                    case 1:
                        $ = _a.sent();
                        novels = [];
                        seen = new Set();
                        $('#primary-menu a').each(function (_, el) {
                            var anchor = $(el);
                            var path = _this.pathOf(anchor.attr('href') || '');
                            // Series pages live at a single-segment address, e.g. /dragon-crisis.
                            if (!path || path.split('/').length !== 2)
                                return;
                            if (NON_NOVEL_PATHS.has(path) || seen.has(path))
                                return;
                            var name = anchor.text().replace(/\s+/g, ' ').trim();
                            if (!name)
                                return;
                            seen.add(path);
                            // The menu nests finished series under "Completed / Dropped Series"
                            // and abandoned ones under "Dropped Series"; anything outside that
                            // group is still being translated.
                            var parents = anchor
                                .parents('li')
                                .toArray()
                                .map(function (li) { return _this.pathOf($(li).children('a').first().attr('href') || ''); });
                            var dropped = parents.includes('/dropped-series');
                            var grouped = anchor.parents('ul.sub-menu').length > 0;
                            novels.push({
                                name: name,
                                path: path,
                                status: dropped
                                    ? novelStatus_1.NovelStatus.Cancelled
                                    : grouped
                                        ? novelStatus_1.NovelStatus.Completed
                                        : novelStatus_1.NovelStatus.Ongoing,
                            });
                        });
                        ongoing = novels.filter(function (n) { return n.status === novelStatus_1.NovelStatus.Ongoing; });
                        return [2 /*return*/, ongoing.concat(novels.filter(function (n) { return n.status !== novelStatus_1.NovelStatus.Ongoing; }))];
                }
            });
        });
    };
    Taekan.prototype.coverOf = function ($) {
        var src = $('.entry-content img').first().attr('src') || '';
        return src.startsWith('http') ? src : undefined;
    };
    Taekan.prototype.toNovelItems = function (novels) {
        return __awaiter(this, void 0, void 0, function () {
            var _this = this;
            return __generator(this, function (_a) {
                return [2 /*return*/, Promise.all(novels.map(function (novel) { return __awaiter(_this, void 0, void 0, function () {
                        var $;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0: return [4 /*yield*/, this.loadPage(this.resolveUrl(novel.path)).catch(function () { return undefined; })];
                                case 1:
                                    $ = _a.sent();
                                    return [2 /*return*/, {
                                            name: novel.name,
                                            path: novel.path,
                                            cover: $ ? this.coverOf($) : undefined,
                                        }];
                            }
                        });
                    }); }))];
            });
        });
    };
    Taekan.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var novels;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.novelList()];
                    case 1:
                        novels = (_a.sent()).slice((pageNo - 1) * PAGE_SIZE, pageNo * PAGE_SIZE);
                        return [2 /*return*/, this.toNovelItems(novels)];
                }
            });
        });
    };
    Taekan.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, $, entries, entry, content, chapters, seen, novel, summary, reachedChapters;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, Promise.all([
                            this.loadPage(this.resolveUrl(novelPath)),
                            this.novelList(),
                        ])];
                    case 1:
                        _a = _b.sent(), $ = _a[0], entries = _a[1];
                        entry = entries.find(function (item) { return item.path === novelPath; });
                        content = $('.entry-content').first();
                        content.find('script,style,noscript,.sharedaddy,#jp-post-flair').remove();
                        chapters = [];
                        seen = new Set();
                        content.find('a').each(function (_, el) {
                            var anchor = $(el);
                            var path = _this.pathOf(anchor.attr('href') || '');
                            var name = anchor.text().replace(/\s+/g, ' ').trim();
                            if (!path || !name || seen.has(path))
                                return;
                            if (!/^\/[^/]+$/.test(path) || path === novelPath)
                                return;
                            if (NON_CHAPTER_PATH.test(path) || NON_CHAPTER_NAME.test(name))
                                return;
                            if (NON_NOVEL_PATHS.has(path))
                                return;
                            if (entries.some(function (item) { return item.path === path; }))
                                return;
                            seen.add(path);
                            chapters.push({ name: name, path: path });
                        });
                        novel = {
                            path: novelPath,
                            name: (entry === null || entry === void 0 ? void 0 : entry.name) ||
                                $('.entry-title').first().text().replace(/\s+/g, ' ').trim(),
                            cover: this.coverOf($),
                            chapters: chapters,
                            status: (entry === null || entry === void 0 ? void 0 : entry.status) || novelStatus_1.NovelStatus.Unknown,
                        };
                        summary = [];
                        reachedChapters = false;
                        content.find('p').each(function (_, el) {
                            var paragraph = $(el);
                            if (reachedChapters)
                                return;
                            var linksChapter = paragraph
                                .find('a[href]')
                                .toArray()
                                .some(function (a) { return seen.has(_this.pathOf($(a).attr('href') || '') || ''); });
                            if (linksChapter) {
                                reachedChapters = true;
                                return;
                            }
                            if (paragraph.find('a[href]').length)
                                return;
                            var text = paragraph.text().replace(/\s+/g, ' ').trim();
                            if (text.length < 40 || NON_SUMMARY_TEXT.test(text))
                                return;
                            summary.push(text);
                        });
                        novel.summary = summary.join('\n\n') || undefined;
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    Taekan.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, content, chapter;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.loadPage(this.resolveUrl(chapterPath))];
                    case 1:
                        $ = _a.sent();
                        content = $('.entry-content').first();
                        content
                            .find('script,style,iframe,noscript,form,.sharedaddy,#jp-post-flair,[id^="more-"]')
                            .remove();
                        content.find('p').each(function (_, el) {
                            var paragraph = $(el);
                            if (!paragraph.text().trim() && !paragraph.find('img').length)
                                paragraph.remove();
                        });
                        chapter = content.html() || '';
                        if (!content.find('img').length && content.text().trim().length < 200)
                            throw new Error('Taekan: no readable chapter text found.');
                        return [2 /*return*/, chapter];
                }
            });
        });
    };
    Taekan.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var terms, novels;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        terms = searchTerm.toLowerCase().split(/\s+/).filter(Boolean);
                        if (!terms.length)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, this.novelList()];
                    case 1:
                        novels = (_a.sent()).filter(function (novel) {
                            return terms.every(function (term) { return novel.name.toLowerCase().includes(term); });
                        });
                        return [2 /*return*/, this.toNovelItems(novels.slice((pageNo - 1) * PAGE_SIZE, pageNo * PAGE_SIZE))];
                }
            });
        });
    };
    Taekan.prototype.resolveUrl = function (path) {
        var url = new URL(path, this.site);
        if (url.hostname !== 'taekan.wordpress.com')
            throw new Error('Taekan: invalid page address.');
        return "".concat(this.site).concat(url.pathname).concat(url.search);
    };
    return Taekan;
}());
exports.default = new Taekan();
