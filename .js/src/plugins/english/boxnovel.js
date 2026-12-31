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
 * BoxNovel moved to novelnice.com and, in December 2026, replaced the
 * Madara WordPress theme with a Next.js site (see #2982), so the Madara
 * multisrc entry could no longer read any page. Routes now are
 * `novels?sort=views&page=<n>` (popular), `latest-updates?page=<n>`,
 * `novels?q=<query>&page=<n>` (search), `read/<slug>` (novel),
 * `read/<slug>/chapters?page=<n>` (chapter index, 100 per page) and
 * `read/<slug>/chapter-<n>`. Cloudflare answers plain requests with a
 * check but lets a browser through, so pages are read in the app's
 * hidden WebView when the app has one (`fetchViaWebview`) and fetched
 * directly otherwise, like Asianovel.
 */
var WEBVIEW_TIMEOUT_MS = 45000;
var LIST_READY = 'a[href^="/read/"]';
var NOVEL_READY = 'h1';
var CHAPTER_READY = 'main p, article p';
var BoxNovelPlugin = /** @class */ (function () {
    function BoxNovelPlugin() {
        var _this = this;
        this.id = 'boxnovel';
        this.name = 'BoxNovel';
        this.icon = 'src/en/boxnovel/icon.png';
        this.site = 'https://novelnice.com/';
        this.version = '3.0.0';
        this.resolveUrl = function (path) { return _this.site + _this.normalizePath(path); };
        this.filters = {
            status: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Status',
                value: '',
                options: [
                    { label: 'All', value: '' },
                    { label: 'Completed', value: 'completed' },
                ],
            },
        };
    }
    /**
     * The page at `url` once `ready` matches, read the way the app allows. An
     * empty answer that is not ok means there is no WebView to read it with
     * (outside the app), so the page is fetched directly instead.
     */
    BoxNovelPlugin.prototype.page = function (url, ready) {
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
                                    message: "BoxNovel did not show its page in time: ".concat(url),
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
    /** Site-relative path for a same-site href, without a leading slash. */
    BoxNovelPlugin.prototype.toPath = function (href) {
        if (!href)
            return undefined;
        var url;
        try {
            url = new URL(href, this.site);
        }
        catch (_a) {
            return undefined;
        }
        if (url.origin + '/' !== this.site)
            return undefined;
        return url.pathname.replace(/^\/+/, '').replace(/\/+$/, '');
    };
    /**
     * Saved paths from the Madara version look like `novel/<slug>/...`;
     * the new site serves the same slug under `read/<slug>`, sometimes
     * with a `-boxnovel` suffix. Map the old shape onto the new one.
     */
    BoxNovelPlugin.prototype.normalizePath = function (path) {
        var clean = path.replace(/^\/+/, '').replace(/\/+$/, '');
        var legacy = clean.match(/^novel\/([^/]+)(\/.*)?$/);
        if (legacy)
            return "read/".concat(legacy[1]).concat(legacy[2] || '');
        return clean;
    };
    BoxNovelPlugin.prototype.cards = function ($) {
        var _this = this;
        var novels = [];
        var seen = new Set();
        $('a[href^="/read/"], a[href^="https://novelnice.com/read/"]').each(function (_, a) {
            var link = $(a);
            var path = _this.toPath(link.attr('href'));
            // Novel cards link to read/<slug>; chapter links have a third part.
            if (!path || !/^read\/[^/]+$/.test(path) || seen.has(path))
                return;
            var img = link.find('img').first();
            var name = (link.find('h3').first().text() ||
                img.attr('alt') ||
                link.attr('aria-label') ||
                '').trim();
            if (!name)
                return;
            seen.add(path);
            var cover = img.attr('src');
            novels.push({
                name: name,
                path: path,
                cover: cover ? new URL(cover, _this.site).href : undefined,
            });
        });
        return novels;
    };
    BoxNovelPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var _c, status, url, _d;
            var _e;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        if (!showLatestNovels) return [3 /*break*/, 2];
                        _c = this.cards;
                        return [4 /*yield*/, this.page("".concat(this.site, "latest-updates?page=").concat(pageNo), LIST_READY)];
                    case 1: return [2 /*return*/, _c.apply(this, [_f.sent()])];
                    case 2:
                        status = (_e = filters === null || filters === void 0 ? void 0 : filters.status) === null || _e === void 0 ? void 0 : _e.value;
                        url = status
                            ? "".concat(this.site, "novels?status=").concat(status, "&page=").concat(pageNo)
                            : "".concat(this.site, "novels?sort=views&page=").concat(pageNo);
                        _d = this.cards;
                        return [4 /*yield*/, this.page(url, LIST_READY)];
                    case 3: return [2 /*return*/, _d.apply(this, [_f.sent()])];
                }
            });
        });
    };
    BoxNovelPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var query, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        query = encodeURIComponent(searchTerm.trim());
                        _a = this.cards;
                        return [4 /*yield*/, this.page("".concat(this.site, "novels?q=").concat(query, "&page=").concat(pageNo), LIST_READY)];
                    case 1: return [2 /*return*/, _a.apply(this, [_b.sent()])];
                }
            });
        });
    };
    /** Novel page, retrying the `-boxnovel` slug the migration added. */
    BoxNovelPlugin.prototype.novelPage = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var path, error_1, slug, notFound, http404, retryPath;
            var _a, _b;
            var _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        path = this.normalizePath(novelPath);
                        _d.label = 1;
                    case 1:
                        _d.trys.push([1, 3, , 5]);
                        _a = {};
                        return [4 /*yield*/, this.page(this.site + path, NOVEL_READY)];
                    case 2: return [2 /*return*/, (_a.$ = _d.sent(), _a.path = path, _a)];
                    case 3:
                        error_1 = _d.sent();
                        slug = (_c = path.match(/^read\/([^/]+)$/)) === null || _c === void 0 ? void 0 : _c[1];
                        notFound = (0, pluginError_1.isPluginError)(error_1) && error_1.code === pluginError_1.PluginError.NovelNotFound;
                        http404 = /\(404\)|status 404/i.test(String(error_1));
                        if (!slug || slug.endsWith('-boxnovel') || !(notFound || http404)) {
                            throw error_1;
                        }
                        retryPath = "read/".concat(slug, "-boxnovel");
                        _b = {};
                        return [4 /*yield*/, this.page(this.site + retryPath, NOVEL_READY)];
                    case 4: return [2 /*return*/, (_b.$ = _d.sent(),
                            _b.path = retryPath,
                            _b)];
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    BoxNovelPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, $, path, name, pageText, status, genres, summary, cover, author;
            var _b;
            var _c, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0: return [4 /*yield*/, this.novelPage(novelPath)];
                    case 1:
                        _a = _e.sent(), $ = _a.$, path = _a.path;
                        name = $('h1')
                            .first()
                            .text()
                            .trim()
                            .replace(/\s+/g, ' ')
                            .replace(/\s*[\u2014-]\s*Read Novel Online Free.*$/i, '');
                        if (!name) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.NovelNotFound, {
                                url: this.site + path,
                            });
                        }
                        pageText = $('body').text().replace(/\s+/g, ' ');
                        status = /#COMPLETED|Completed[^A-Za-z]{0,3}Status/.test(pageText)
                            ? novelStatus_1.NovelStatus.Completed
                            : /Ongoing[^A-Za-z]{0,3}Status/.test(pageText)
                                ? novelStatus_1.NovelStatus.Ongoing
                                : novelStatus_1.NovelStatus.Unknown;
                        genres = $('a[href*="/novel-genre/"]')
                            .toArray()
                            .map(function (a) { return $(a).text().trim(); })
                            .filter(function (g, i, all) { return g && all.indexOf(g) === i; });
                        summary = '';
                        $('h2, h3').each(function (_, heading) {
                            if (summary || !/synopsis/i.test($(heading).text()))
                                return;
                            var parts = [];
                            $(heading)
                                .nextAll('p')
                                .each(function (__, p) {
                                var text = $(p).text().trim();
                                if (text)
                                    parts.push(text);
                            });
                            summary = parts.join('\n\n').replace(/^Description\s+/, '');
                        });
                        if (!summary) {
                            summary =
                                ((_c = $('meta[property="og:description"]').attr('content')) === null || _c === void 0 ? void 0 : _c.trim()) ||
                                    ((_d = $('meta[name="description"]').attr('content')) === null || _d === void 0 ? void 0 : _d.trim()) ||
                                    '';
                        }
                        cover = $('meta[property="og:image"]').attr('content') ||
                            $('main img, article img').first().attr('src') ||
                            undefined;
                        author = $('a[href*="/author/"]').first().text().trim();
                        _b = {
                            path: path,
                            name: name,
                            cover: cover ? new URL(cover, this.site).href : undefined,
                            author: author,
                            summary: summary,
                            genres: genres.join(', '),
                            status: status
                        };
                        return [4 /*yield*/, this.chapters(path)];
                    case 2: return [2 /*return*/, (_b.chapters = _e.sent(),
                            _b)];
                }
            });
        });
    };
    /** Every chapter from the index pages, in reading order. */
    BoxNovelPlugin.prototype.chapters = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var chapters, seen, totalPages, _loop_1, this_1, pageNo, state_1;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        chapters = [];
                        seen = new Set();
                        totalPages = 1;
                        _loop_1 = function (pageNo) {
                            var url, $, pageMatch, added;
                            return __generator(this, function (_b) {
                                switch (_b.label) {
                                    case 0:
                                        url = "".concat(this_1.site).concat(novelPath, "/chapters?page=").concat(pageNo);
                                        return [4 /*yield*/, this_1.page(url, 'a[href*="/chapter-"]')];
                                    case 1:
                                        $ = _b.sent();
                                        pageMatch = $('body')
                                            .text()
                                            .match(/Page\s+\d+\s+of\s+([\d,]+)/i);
                                        if (pageMatch) {
                                            totalPages = Math.max(totalPages, Number(pageMatch[1].replace(/,/g, '')) || 1);
                                        }
                                        added = 0;
                                        $('a[href*="/chapter-"]').each(function (_, a) {
                                            var _a;
                                            var link = $(a);
                                            var path = _this.toPath(link.attr('href'));
                                            if (!path || !/^read\/[^/]+\/chapter-[^/]+$/.test(path))
                                                return;
                                            if (seen.has(path))
                                                return;
                                            // Link text is "<name> <date>"; drop a trailing date.
                                            var chapterName = link
                                                .text()
                                                .trim()
                                                .replace(/\s+/g, ' ')
                                                .replace(/\s+(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\s+\d{1,2},\s+\d{4}$/, '');
                                            if (!chapterName)
                                                return;
                                            seen.add(path);
                                            added++;
                                            var number = Number((_a = path.match(/chapter-(\d+)/)) === null || _a === void 0 ? void 0 : _a[1]);
                                            chapters.push({
                                                name: chapterName,
                                                path: path,
                                                chapterNumber: Number.isFinite(number) ? number : undefined,
                                            });
                                        });
                                        if (!added)
                                            return [2 /*return*/, "break"];
                                        return [2 /*return*/];
                                }
                            });
                        };
                        this_1 = this;
                        pageNo = 1;
                        _a.label = 1;
                    case 1:
                        if (!(pageNo <= totalPages)) return [3 /*break*/, 4];
                        return [5 /*yield**/, _loop_1(pageNo)];
                    case 2:
                        state_1 = _a.sent();
                        if (state_1 === "break")
                            return [3 /*break*/, 4];
                        _a.label = 3;
                    case 3:
                        pageNo++;
                        return [3 /*break*/, 1];
                    case 4: return [2 /*return*/, chapters];
                }
            });
        });
    };
    BoxNovelPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var path, url, $, paragraphs;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        path = this.normalizePath(chapterPath);
                        url = this.site + path;
                        return [4 /*yield*/, this.page(url, CHAPTER_READY)];
                    case 1:
                        $ = _a.sent();
                        paragraphs = $('main p, article p')
                            .toArray()
                            .map(function (p) { return $(p); })
                            .filter(function (p) { return p.text().trim().length > 0; });
                        if (!paragraphs.length) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, { url: url });
                        }
                        return [2 /*return*/, paragraphs.map(function (p) { return "<p>".concat(p.html() || '', "</p>"); }).join('\n')];
                }
            });
        });
    };
    return BoxNovelPlugin;
}());
exports.default = new BoxNovelPlugin();
