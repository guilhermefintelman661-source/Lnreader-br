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
var novelStatus_1 = require("@libs/novelStatus");
var LightNovelVFPlugin = /** @class */ (function () {
    function LightNovelVFPlugin() {
        this.id = 'lightnovelvf';
        this.name = 'LightNovelVF';
        this.icon = 'src/fr/lightnovelvf/icon.png';
        this.site = 'https://www.lightnovelvf.com/';
        this.version = '1.0.5';
    }
    LightNovelVFPlugin.prototype.resolveUrl = function (path, _isNovel) {
        if (_isNovel === void 0) { _isNovel = false; }
        void _isNovel;
        var url = new URL(path, this.site);
        if (url.origin !== new URL(this.site).origin)
            throw new Error('Cannot resolve a foreign origin');
        var cleanPath = url.pathname
            .replace(/^\/+|\/+$/g, '')
            .replace(/^novel\//, '');
        return new URL("/novel/".concat(cleanPath), this.site).toString();
    };
    LightNovelVFPlugin.prototype.fetchHtml = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _a.sent();
                        if (!response.ok)
                            throw new Error("Failed to load ".concat(url));
                        return [2 /*return*/, response.text()];
                }
            });
        });
    };
    LightNovelVFPlugin.prototype.retryDelay = function (response, attempt) {
        var retryAfter = response === null || response === void 0 ? void 0 : response.headers.get('retry-after');
        if (retryAfter) {
            var seconds = Number(retryAfter);
            if (Number.isFinite(seconds) && seconds >= 0)
                return seconds * 1000;
            var date = Date.parse(retryAfter);
            if (!Number.isNaN(date))
                return Math.max(date - Date.now(), 0);
        }
        return 1000 * Math.pow(2, attempt);
    };
    LightNovelVFPlugin.prototype.isChapterPageMetadata = function (value, requestedPage) {
        if (!value || typeof value !== 'object')
            return false;
        var page = value;
        return (Array.isArray(page.chapters) &&
            typeof page.current_page === 'number' &&
            Number.isInteger(page.current_page) &&
            page.current_page > 0 &&
            page.current_page === requestedPage &&
            typeof page.last_page === 'number' &&
            Number.isInteger(page.last_page) &&
            page.last_page >= page.current_page &&
            typeof page.total === 'number' &&
            Number.isInteger(page.total) &&
            page.total >= 0);
    };
    LightNovelVFPlugin.prototype.isChapterEntry = function (value) {
        if (!value || typeof value !== 'object')
            return false;
        var chapter = value;
        return (typeof chapter.number === 'string' &&
            chapter.number.trim().length > 0 &&
            Number.isFinite(Number(chapter.number)) &&
            typeof chapter.slug === 'string' &&
            chapter.slug.trim().length > 0 &&
            (chapter.name_fr === undefined ||
                chapter.name_fr === null ||
                typeof chapter.name_fr === 'string') &&
            (chapter.name === undefined ||
                chapter.name === null ||
                typeof chapter.name === 'string') &&
            (chapter.created_at === undefined ||
                chapter.created_at === null ||
                typeof chapter.created_at === 'string'));
    };
    LightNovelVFPlugin.prototype.fetchChapterPage = function (url, requestedPage) {
        return __awaiter(this, void 0, void 0, function () {
            var _loop_1, this_1, attempt, state_1;
            var _this = this;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _loop_1 = function (attempt) {
                            var response, _c, page;
                            return __generator(this, function (_d) {
                                switch (_d.label) {
                                    case 0:
                                        _d.trys.push([0, 2, , 4]);
                                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                                    case 1:
                                        response = _d.sent();
                                        return [3 /*break*/, 4];
                                    case 2:
                                        _c = _d.sent();
                                        if (attempt === 5)
                                            throw new Error("Failed to load ".concat(url));
                                        return [4 /*yield*/, new Promise(function (resolve) {
                                                return setTimeout(resolve, _this.retryDelay(null, attempt));
                                            })];
                                    case 3:
                                        _d.sent();
                                        return [2 /*return*/, "continue"];
                                    case 4:
                                        if (!((response.status === 429 ||
                                            (response.status >= 500 && response.status < 600)) &&
                                            attempt < 5)) return [3 /*break*/, 6];
                                        return [4 /*yield*/, new Promise(function (resolve) {
                                                return setTimeout(resolve, _this.retryDelay(response, attempt));
                                            })];
                                    case 5:
                                        _d.sent();
                                        return [2 /*return*/, "continue"];
                                    case 6:
                                        if (!response.ok)
                                            throw new Error("Failed to load ".concat(url));
                                        if (!((_a = response.headers.get('content-type')) === null || _a === void 0 ? void 0 : _a.includes('application/json')))
                                            throw new Error("Expected JSON chapter page from ".concat(url));
                                        return [4 /*yield*/, response.json()];
                                    case 7:
                                        page = _d.sent();
                                        if (!this_1.isChapterPageMetadata(page, requestedPage))
                                            throw new Error("Invalid chapter page from ".concat(url));
                                        if (!page.chapters.every(function (chapter) { return _this.isChapterEntry(chapter); }))
                                            throw new Error("Invalid chapter entry from ".concat(url));
                                        return [2 /*return*/, { value: page }];
                                }
                            });
                        };
                        this_1 = this;
                        attempt = 0;
                        _b.label = 1;
                    case 1:
                        if (!(attempt < 6)) return [3 /*break*/, 4];
                        return [5 /*yield**/, _loop_1(attempt)];
                    case 2:
                        state_1 = _b.sent();
                        if (typeof state_1 === "object")
                            return [2 /*return*/, state_1.value];
                        _b.label = 3;
                    case 3:
                        attempt += 1;
                        return [3 /*break*/, 1];
                    case 4: throw new Error("Failed to load ".concat(url));
                }
            });
        });
    };
    LightNovelVFPlugin.prototype.parseCards = function (html) {
        var _this = this;
        var $ = (0, cheerio_1.load)(html);
        var novels = new Map();
        $('a[href^="/novel/"]').each(function (_, element) {
            var href = $(element).attr('href') || '';
            var match = href.match(/^\/novel\/([^/?#]+)\/?$/);
            if (!match)
                return;
            var card = $(element).clone();
            card.find('img').remove();
            card
                .find('*')
                .filter(function (_, child) {
                var text = $(child).text().trim();
                return (/\b\d[\d\s,.]*\s*(?:chapitres?|chapters?|ch\.?)(?:\s|$)/i.test(text) ||
                    /^(?:note|rating\s*:?)?\s*\d(?:[.,]\d+)?\s*(?:\/\s*5)?$/i.test(text));
            })
                .remove();
            var name = card.text().replace(/\s+/g, ' ').trim();
            if (!name)
                return;
            var cover = $(element).find('img').first().attr('data-src') ||
                $(element).find('img').first().attr('src');
            novels.set(match[1], {
                name: name,
                path: match[1],
                cover: cover ? new URL(cover, _this.site).toString() : undefined,
            });
        });
        return Array.from(novels.values());
    };
    LightNovelVFPlugin.prototype.catalogueUrl = function (pageNo, searchTerm, latest) {
        if (latest === void 0) { latest = false; }
        var parts = ["page=".concat(pageNo)];
        if (searchTerm)
            parts.push("search=".concat(encodeURIComponent(searchTerm)));
        if (latest)
            parts.push('sort=update', 'sort_dir=desc');
        return new URL("/novels-list?".concat(parts.join('&')), this.site).toString();
    };
    LightNovelVFPlugin.prototype.labelledValue = function (html, label) {
        var $ = (0, cheerio_1.load)(html);
        var value;
        $('dt, [class*="label" i]').each(function (_, element) {
            if (value || $(element).text().trim().toLowerCase() !== label)
                return;
            value = $(element).next('dd').first().text().trim() || undefined;
        });
        return value;
    };
    LightNovelVFPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var _c;
            var showLatestNovels = _b.showLatestNovels;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        _c = this.parseCards;
                        return [4 /*yield*/, this.fetchHtml(this.catalogueUrl(pageNo, undefined, Boolean(showLatestNovels)))];
                    case 1: return [2 /*return*/, _c.apply(this, [_d.sent()])];
                }
            });
        });
    };
    LightNovelVFPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var normalizedSearchTerm, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        normalizedSearchTerm = searchTerm.replace(/\\(?=%)/g, '');
                        _a = this.parseCards;
                        return [4 /*yield*/, this.fetchHtml(this.catalogueUrl(pageNo, normalizedSearchTerm))];
                    case 1: return [2 /*return*/, _a.apply(this, [_b.sent()])];
                }
            });
        });
    };
    LightNovelVFPlugin.prototype.chapterItems = function (page, slug) {
        var chapters = new Map();
        for (var _i = 0, _a = page.chapters; _i < _a.length; _i++) {
            var chapter = _a[_i];
            var chapterNumber = Number(chapter.number);
            if (!chapter.slug || !Number.isFinite(chapterNumber))
                continue;
            chapters.set(chapter.slug, {
                name: chapter.name_fr || chapter.name || "Chapitre ".concat(chapter.number),
                path: "".concat(slug, "/").concat(chapter.slug),
                chapterNumber: chapterNumber,
                releaseTime: chapter.created_at || null,
            });
        }
        return Array.from(chapters.values()).sort(function (left, right) { return (left.chapterNumber || 0) - (right.chapterNumber || 0); });
    };
    LightNovelVFPlugin.prototype.chapterPageUrl = function (slug, pageNo) {
        return "".concat(this.resolveUrl("".concat(slug, "/chapitres"), true), "?p=").concat(pageNo, "&order=asc&q=");
    };
    LightNovelVFPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var novelUrl, slug, html, $, statusText, firstPage, cover;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        novelUrl = this.resolveUrl(novelPath, true);
                        slug = new URL(novelUrl).pathname.replace(/^\/novel\//, '');
                        return [4 /*yield*/, this.fetchHtml(novelUrl)];
                    case 1:
                        html = _a.sent();
                        $ = (0, cheerio_1.load)(html);
                        statusText = this.labelledValue(html, 'statut') ||
                            $('span')
                                .filter(function (_, element) {
                                return /^(?:en\s+cours|terminé|complete|hiatus|pause)$/i.test($(element).text().trim());
                            })
                                .first()
                                .text()
                                .trim();
                        return [4 /*yield*/, this.fetchChapterPage(this.chapterPageUrl(slug, 1), 1)];
                    case 2:
                        firstPage = _a.sent();
                        cover = $('.lnv-novel-cover, .lnv-novel__cover, .lnv-hero img, .hero img')
                            .first()
                            .attr('src') || $('img').first().attr('src');
                        return [2 /*return*/, {
                                path: slug,
                                name: $('h1').first().text().trim(),
                                cover: cover ? new URL(cover, this.site).toString() : undefined,
                                summary: $('.lnv-synopsis__body').first().text().trim() || undefined,
                                author: this.labelledValue(html, 'auteur') ||
                                    $('[itemprop="author"]').first().text().trim() ||
                                    undefined,
                                genres: this.labelledValue(html, 'catégories') ||
                                    this.labelledValue(html, 'categories') ||
                                    $('[itemprop="genre"]')
                                        .map(function (_, element) { return $(element).text().trim(); })
                                        .get()
                                        .filter(Boolean)
                                        .join(', ') ||
                                    undefined,
                                status: /termin|complet/i.test(statusText)
                                    ? novelStatus_1.NovelStatus.Completed
                                    : /hiatus|pause/i.test(statusText)
                                        ? novelStatus_1.NovelStatus.OnHiatus
                                        : /cours|ongoing/i.test(statusText)
                                            ? novelStatus_1.NovelStatus.Ongoing
                                            : novelStatus_1.NovelStatus.Unknown,
                                chapters: this.chapterItems(firstPage, slug),
                                totalPages: Math.max(firstPage.last_page, 1),
                            }];
                }
            });
        });
    };
    LightNovelVFPlugin.prototype.parsePage = function (novelPath, page) {
        return __awaiter(this, void 0, void 0, function () {
            var pageNo, novelUrl, slug, pageData;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        pageNo = Number(page);
                        if (!Number.isInteger(pageNo) || pageNo < 1)
                            throw new Error('Invalid page');
                        novelUrl = this.resolveUrl(novelPath, true);
                        slug = new URL(novelUrl).pathname.replace(/^\/novel\//, '');
                        return [4 /*yield*/, this.fetchChapterPage(this.chapterPageUrl(slug, pageNo), pageNo)];
                    case 1:
                        pageData = _a.sent();
                        return [2 /*return*/, { chapters: this.chapterItems(pageData, slug) }];
                }
            });
        });
    };
    LightNovelVFPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var html, $, content, chapter;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, this.fetchHtml(this.resolveUrl(chapterPath))];
                    case 1:
                        html = _b.sent();
                        $ = (0, cheerio_1.load)(html);
                        content = $('.lnv-reader-content').first();
                        content
                            .find('script, style, header, footer, nav, form, [class*="nav" i], [id*="nav" i], [class*="advert" i], [id*="advert" i], [class*="share" i], [class*="control" i]')
                            .remove();
                        chapter = ((_a = content.html()) === null || _a === void 0 ? void 0 : _a.trim()) || '';
                        if (content.text().replace(/\s+/g, ' ').trim().length < 200)
                            throw new Error('No readable chapter content found');
                        return [2 /*return*/, chapter];
                }
            });
        });
    };
    return LightNovelVFPlugin;
}());
exports.default = new LightNovelVFPlugin();
