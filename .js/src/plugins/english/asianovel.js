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
var filterInputs_1 = require("@libs/filterInputs");
var novelStatus_1 = require("@libs/novelStatus");
var pluginError_1 = require("@libs/pluginError");
var cheerio_1 = require("cheerio");
/**
 * asianovel.net: a WordPress site (Fictioneer theme). Cloudflare answers
 * plain requests with a check but lets a browser through, so pages are read
 * in the app's hidden WebView when the app has one (`fetchViaWebview`) and
 * fetched directly otherwise. Lists: `stories/page/<n>/?orderby=<sort>`,
 * `genre/<slug>/page/<n>/` (genre pages cannot be sorted) and
 * `page/<n>/?s=<query>&post_type=fcn_story`. Paths: `story/<id>/` and
 * `chapter/<slug>/`.
 */
var WEBVIEW_TIMEOUT_MS = 45000;
var LIST_READY = 'article.fcv3-card .fcv3-card__title, .fcv3-listing__empty';
var NOVEL_READY = 'h1.story__identity-title';
var CHAPTER_READY = 'section#chapter-content p';
var AsianovelPlugin = /** @class */ (function () {
    function AsianovelPlugin() {
        this.id = 'asianovel';
        this.name = 'Asianovel';
        this.icon = 'src/en/asianovel/icon.png';
        this.site = 'https://www.asianovel.net/';
        this.version = '1.0.0';
        this.filters = {
            sort: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Sort (not with a genre)',
                value: 'likes',
                options: [
                    { label: 'Most liked', value: 'likes' },
                    { label: 'Recently updated', value: 'updated' },
                    { label: 'Newest', value: 'newest' },
                    { label: 'Title A-Z', value: 'title' },
                ],
            },
            genre: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Genre',
                value: '',
                options: [
                    { label: 'All', value: '' },
                    { label: 'Action', value: 'action' },
                    { label: 'Adult', value: 'adult' },
                    { label: 'Adventure', value: 'adventure' },
                    { label: 'BL', value: 'boylove' },
                    { label: 'Comedy', value: 'comedy' },
                    { label: 'Drama', value: 'drama' },
                    { label: 'Ecchi', value: 'ecchi' },
                    { label: 'Fantasy', value: 'fantasy' },
                    { label: 'Gender Bender', value: 'gender-bender' },
                    { label: 'GL', value: 'girllove' },
                    { label: 'Harem', value: 'harem' },
                    { label: 'Historical', value: 'historical' },
                    { label: 'Horror', value: 'horror' },
                    { label: 'Josei', value: 'josei' },
                    { label: 'Martial Arts', value: 'martial-arts' },
                    { label: 'Mature', value: 'mature' },
                    { label: 'Mecha', value: 'mecha' },
                    { label: 'Mystery', value: 'mystery' },
                    { label: 'Post-Editing', value: 'post-editing' },
                    { label: 'Psychological', value: 'psychological' },
                    { label: 'Romance', value: 'romance' },
                    { label: 'School Life', value: 'school-life' },
                    { label: 'Sci-fi', value: 'sci-fi' },
                    { label: 'Seinen', value: 'seinen' },
                    { label: 'Shoujo Ai', value: 'shoujo-ai' },
                    { label: 'Shounen', value: 'shounen' },
                    { label: 'Shounen Ai', value: 'shounen-ai' },
                    { label: 'Slice of Life', value: 'slice-of-life' },
                    { label: 'Smut', value: 'smut' },
                    { label: 'Sports', value: 'sports' },
                    { label: 'Supernatural', value: 'supernatural' },
                    { label: 'Tragedy', value: 'tragedy' },
                    { label: 'Wuxia', value: 'wuxia' },
                    { label: 'Xianxia', value: 'xianxia' },
                    { label: 'Xuanhuan', value: 'xuanhuan' },
                    { label: 'Yaoi', value: 'yaoi' },
                    { label: 'Yuri', value: 'yuri' },
                ],
            },
        };
    }
    /**
     * The page at `url` once `ready` matches, read the way the app allows. An
     * empty answer that is not ok means there is no WebView to read it with
     * (outside the app), so the page is fetched directly instead.
     */
    AsianovelPlugin.prototype.page = function (url, ready) {
        return __awaiter(this, void 0, void 0, function () {
            var res, _a, $, response, html;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!(typeof fetch_1.fetchViaWebview === 'function')) return [3 /*break*/, 2];
                        return [4 /*yield*/, (0, fetch_1.fetchViaWebview)(url, {
                                waitForSelector: ready,
                                timeoutMs: WEBVIEW_TIMEOUT_MS,
                                settleMs: 300,
                            })];
                    case 1:
                        _a = _b.sent();
                        return [3 /*break*/, 3];
                    case 2:
                        _a = undefined;
                        _b.label = 3;
                    case 3:
                        res = _a;
                        if (res && (res.ok || res.html)) {
                            (0, pluginError_1.assertNoChallenge)(res.html, url, url);
                            $ = (0, cheerio_1.load)(res.html);
                            if (!$(ready).length) {
                                throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                    message: "Asianovel did not show its page in time: ".concat(url),
                                    url: url,
                                });
                            }
                            return [2 /*return*/, $];
                        }
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 4:
                        response = _b.sent();
                        (0, pluginError_1.checkResponse)(response);
                        return [4 /*yield*/, response.text()];
                    case 5:
                        html = _b.sent();
                        (0, pluginError_1.assertNoChallenge)(html, url, response.url);
                        return [2 /*return*/, (0, cheerio_1.load)(html)];
                }
            });
        });
    };
    AsianovelPlugin.prototype.toPath = function (href) {
        if (!href)
            return undefined;
        var url = new URL(href, this.site);
        if (url.origin + '/' !== this.site)
            return undefined;
        return url.pathname.replace(/^\/+/, '');
    };
    AsianovelPlugin.prototype.cards = function ($) {
        var _this = this;
        var novels = [];
        var seen = new Set();
        $('article.fcv3-card').each(function (_, card) {
            var link = $(card).find('a.fcv3-card__link').first();
            var path = _this.toPath(link.attr('href'));
            if (!path || !path.startsWith('story/') || seen.has(path))
                return;
            var name = ($(card).find('.fcv3-card__title').first().text() ||
                link.attr('aria-label') ||
                '').trim();
            if (!name)
                return;
            seen.add(path);
            novels.push({
                name: name,
                path: path,
                cover: $(card).find('img').first().attr('src') || undefined,
            });
        });
        return novels;
    };
    AsianovelPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var genre, sort, pagePart, url, _c;
            var _d, _e;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        genre = showLatestNovels ? '' : ((_d = filters === null || filters === void 0 ? void 0 : filters.genre) === null || _d === void 0 ? void 0 : _d.value) || '';
                        sort = showLatestNovels ? 'updated' : ((_e = filters === null || filters === void 0 ? void 0 : filters.sort) === null || _e === void 0 ? void 0 : _e.value) || 'likes';
                        pagePart = pageNo > 1 ? "page/".concat(pageNo, "/") : '';
                        url = genre
                            ? "".concat(this.site, "genre/").concat(genre, "/").concat(pagePart)
                            : "".concat(this.site, "stories/").concat(pagePart, "?orderby=").concat(sort);
                        _c = this.cards;
                        return [4 /*yield*/, this.page(url, LIST_READY)];
                    case 1: return [2 /*return*/, _c.apply(this, [_f.sent()])];
                }
            });
        });
    };
    AsianovelPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var pagePart, query, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        pagePart = pageNo > 1 ? "page/".concat(pageNo, "/") : '';
                        query = encodeURIComponent(searchTerm.trim());
                        _a = this.cards;
                        return [4 /*yield*/, this.page("".concat(this.site).concat(pagePart, "?s=").concat(query, "&post_type=fcn_story"), LIST_READY)];
                    case 1: return [2 /*return*/, _a.apply(this, [_b.sent()])];
                }
            });
        });
    };
    AsianovelPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var url, $, name, statusClass, status, summary, genres, chapters;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        url = this.site + novelPath;
                        return [4 /*yield*/, this.page(url, NOVEL_READY)];
                    case 1:
                        $ = _a.sent();
                        name = $('h1.story__identity-title').first().text().trim();
                        if (!name) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.NovelNotFound, { url: url });
                        }
                        statusClass = $('.story__status').attr('class') || '';
                        status = /_completed/.test(statusClass)
                            ? novelStatus_1.NovelStatus.Completed
                            : /_ongoing/.test(statusClass)
                                ? novelStatus_1.NovelStatus.Ongoing
                                : /_hiatus/.test(statusClass)
                                    ? novelStatus_1.NovelStatus.OnHiatus
                                    : /_cancel/.test(statusClass)
                                        ? novelStatus_1.NovelStatus.Cancelled
                                        : novelStatus_1.NovelStatus.Unknown;
                        // The summary section also holds the site's related-posts block.
                        $('section.story__summary .yarpp').remove();
                        summary = $('section.story__summary p')
                            .toArray()
                            .map(function (p) { return $(p).text().trim(); })
                            .filter(Boolean)
                            .join('\n\n');
                        genres = $('a[href*="/genre/"]')
                            .toArray()
                            .map(function (a) { return $(a).text().trim(); })
                            .filter(function (g, i, all) { return g && all.indexOf(g) === i; });
                        chapters = [];
                        $('li.chapter-group__list-item').each(function (_, li) {
                            var a = $(li).find('a.chapter-group__list-item-link').first();
                            var path = _this.toPath(a.attr('href'));
                            // Some titles keep a Markdown heading mark ("### Chapter 1 ...").
                            var chapterName = a
                                .text()
                                .trim()
                                .replace(/^#+\s*/, '');
                            if (!path || !path.startsWith('chapter/') || !chapterName)
                                return;
                            var seconds = Number($(li).find('time').attr('datetime'));
                            chapters.push({
                                name: chapterName,
                                path: path,
                                releaseTime: Number.isFinite(seconds) && seconds > 0
                                    ? new Date(seconds * 1000).toISOString()
                                    : undefined,
                                chapterNumber: chapters.length + 1,
                            });
                        });
                        return [2 /*return*/, {
                                path: novelPath,
                                name: name,
                                cover: $('img.story__thumbnail-image').attr('src') ||
                                    $('img.wp-post-image').first().attr('src') ||
                                    undefined,
                                author: $('.story__identity-meta a.author').first().text().trim(),
                                summary: summary,
                                genres: genres.join(', '),
                                status: status,
                                chapters: chapters,
                            }];
                }
            });
        });
    };
    AsianovelPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var url, $, box, content, html;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        url = this.site + chapterPath;
                        return [4 /*yield*/, this.page(url, CHAPTER_READY)];
                    case 1:
                        $ = _a.sent();
                        box = $('section#chapter-content').first();
                        if (!box.length) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.ChapterNotFound, { url: url });
                        }
                        // Affiliate cards (`.asku-slot`) sit between paragraphs, hidden on the page.
                        box
                            .find('script, style, noscript, iframe, button, form, aside, [hidden]')
                            .remove();
                        box.find('[class*="asku-"], [data-asku-slot]').remove();
                        content = box.find('div.chapter-formatting').first();
                        html = (content.length ? content : box).html() || '';
                        if (!(0, cheerio_1.load)(html).text().trim()) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, { url: url });
                        }
                        return [2 /*return*/, html];
                }
            });
        });
    };
    return AsianovelPlugin;
}());
exports.default = new AsianovelPlugin();
