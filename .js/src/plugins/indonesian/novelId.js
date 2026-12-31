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
var novelStatus_1 = require("@libs/novelStatus");
var SITE = 'https://novelid.org';
var NovelIdPlugin = /** @class */ (function () {
    function NovelIdPlugin() {
        var _this = this;
        this.id = 'novelId';
        this.name = 'NovelID';
        this.icon = 'src/id/novelId/icon.png';
        this.site = SITE;
        this.version = '1.0.2';
        this.resolveUrl = function (path) { return new URL(path, _this.site).href; };
    }
    NovelIdPlugin.prototype.absolutePath = function (href) {
        if (!href)
            return undefined;
        try {
            var url = new URL(href, this.site);
            if (url.hostname !== new URL(this.site).hostname)
                return undefined;
            // NovelID's detail page emits a doubled slash before /bab/.
            // Normalize it to the canonical URL shape used by the site.
            return url.pathname.replace(/\/{2,}/g, '/') + url.search;
        }
        catch (_a) {
            return undefined;
        }
    };
    NovelIdPlugin.prototype.parseNovelCards = function ($) {
        var _this = this;
        var novels = [];
        var seen = new Set();
        $('a[href]').each(function (_, element) {
            var _a;
            var anchor = $(element);
            var path = _this.absolutePath(anchor.attr('href'));
            if (!path || !/^\/novel\/[^/]+\/?$/.test(path))
                return;
            var slug = path.replace(/^\/novel\//, '').replace(/\/$/, '');
            if (!slug || seen.has(slug))
                return;
            var card = anchor.closest('.novel-item, .book-item, .search-item, .detail-item, .fiction-item, li, article');
            var scope = card.length ? card : anchor;
            var image = scope.find('img').first();
            var coverRaw = image.attr('data-src') ||
                image.attr('data-original') ||
                image.attr('data-lazy-src') ||
                image.attr('src');
            var name = ((_a = anchor.attr('title')) === null || _a === void 0 ? void 0 : _a.trim()) ||
                scope
                    .find('.novel-title, .book-title, .title, h3, h4')
                    .first()
                    .text()
                    .trim() ||
                anchor.text().trim();
            if (!name)
                return;
            seen.add(slug);
            novels.push({
                name: name,
                path: path,
                cover: coverRaw ? new URL(coverRaw, _this.site).href : undefined,
            });
        });
        return novels;
    };
    NovelIdPlugin.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var page, url, response, $, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        page = Math.max(1, pageNo || 1);
                        url = page === 1 ? "".concat(this.site, "/") : "".concat(this.site, "/?page=").concat(page);
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _b.sent();
                        _a = cheerio_1.load;
                        return [4 /*yield*/, response.text()];
                    case 2:
                        $ = _a.apply(void 0, [_b.sent()]);
                        return [2 /*return*/, this.parseNovelCards($)];
                }
            });
        });
    };
    NovelIdPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var page, query, url, response, $, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        page = Math.max(1, pageNo || 1);
                        query = "s=".concat(encodeURIComponent(searchTerm));
                        url = "".concat(this.site, "/?").concat(query).concat(page > 1 ? "&page=".concat(page) : '');
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _b.sent();
                        _a = cheerio_1.load;
                        return [4 /*yield*/, response.text()];
                    case 2:
                        $ = _a.apply(void 0, [_b.sent()]);
                        return [2 /*return*/, this.parseNovelCards($)];
                }
            });
        });
    };
    NovelIdPlugin.prototype.parseChapterListPage = function (novelPath, page) {
        return __awaiter(this, void 0, void 0, function () {
            var url, response, $, _a, chapters;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        url = new URL(novelPath, this.site);
                        url.searchParams.set('page', page);
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url.href)];
                    case 1:
                        response = _b.sent();
                        _a = cheerio_1.load;
                        return [4 /*yield*/, response.text()];
                    case 2:
                        $ = _a.apply(void 0, [_b.sent()]);
                        chapters = [];
                        $('.episodes-info-a-item').each(function (_, element) {
                            var item = $(element);
                            var href = _this.absolutePath(item.attr('href'));
                            var title = item.find('.episode-item-title').first().text().trim();
                            var numberText = item.find('.episode-item-num').first().text().trim();
                            var chapterNumber = Number(numberText);
                            if (!href || !title)
                                return;
                            chapters.push({
                                name: title,
                                path: href,
                                chapterNumber: Number.isFinite(chapterNumber)
                                    ? chapterNumber
                                    : undefined,
                                releaseTime: '',
                            });
                        });
                        return [2 /*return*/, chapters];
                }
            });
        });
    };
    NovelIdPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var path, response, $, _a, name, coverStyle, coverMatch, coverFromImage, coverRaw, author, tags, statusText, status, genres, summary, scoreText, scoreMatch, score, pageNumbers, totalPages, chapters;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        path = (_b = this.absolutePath(novelPath)) !== null && _b !== void 0 ? _b : novelPath;
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(new URL(path, this.site).href)];
                    case 1:
                        response = _d.sent();
                        _a = cheerio_1.load;
                        return [4 /*yield*/, response.text()];
                    case 2:
                        $ = _a.apply(void 0, [_d.sent()]);
                        name = $('.detail-title').first().text().trim() || 'Untitled';
                        coverStyle = (_c = $('.detail-top').attr('style')) !== null && _c !== void 0 ? _c : '';
                        coverMatch = coverStyle.match(/url\(([\s\S]*)\)/i);
                        coverFromImage = $('.detail-top img').first().attr('data-src') ||
                            $('.detail-top img').first().attr('src');
                        coverRaw = ((coverMatch === null || coverMatch === void 0 ? void 0 : coverMatch[1]) || coverFromImage || '')
                            .trim()
                            .replace(/^['"]|['"]$/g, '');
                        author = $('.detail-author.web-author')
                            .first()
                            .text()
                            .replace(/^Nama Author\s*[:：]\s*/i, '')
                            .trim() ||
                            $('.detail-author.app-author')
                                .first()
                                .text()
                                .replace(/^Author\s*:\s*/i, '')
                                .trim();
                        tags = $('.detail-tag-item')
                            .map(function (_, element) { return $(element).text().trim(); })
                            .get()
                            .filter(Boolean);
                        statusText = tags.join(' ').toLowerCase();
                        status = statusText.includes('tamat') || statusText.includes('completed')
                            ? novelStatus_1.NovelStatus.Completed
                            : statusText.includes('ongoing') || statusText.includes('berjalan')
                                ? novelStatus_1.NovelStatus.Ongoing
                                : novelStatus_1.NovelStatus.Unknown;
                        genres = tags
                            .filter(function (tag) { return !/^(tamat|ongoing|berjalan|completed)$/i.test(tag); })
                            .join(', ');
                        summary = $('.detail-desc-info').first().text().trim();
                        scoreText = $('.detail-score').first().text().trim();
                        scoreMatch = scoreText.match(/(\d+(?:\.\d+)?)/);
                        score = scoreMatch ? Number(scoreMatch[1]) : undefined;
                        pageNumbers = $('.pagination-number')
                            .map(function (_, element) { return Number($(element).text().trim()); })
                            .get()
                            .filter(function (number) { return Number.isFinite(number) && number > 0; });
                        totalPages = pageNumbers.length ? Math.max.apply(Math, pageNumbers) : 1;
                        return [4 /*yield*/, this.parseChapterListPage(path, '1')];
                    case 3:
                        chapters = _d.sent();
                        return [2 /*return*/, {
                                path: path,
                                name: name,
                                cover: coverRaw ? new URL(coverRaw, this.site).href : undefined,
                                author: author,
                                genres: genres,
                                summary: summary,
                                status: status,
                                rating: score !== undefined ? Math.min(5, score / 2) : undefined,
                                chapters: chapters,
                                totalPages: totalPages,
                            }];
                }
            });
        });
    };
    NovelIdPlugin.prototype.parsePage = function (novelPath, page) {
        return __awaiter(this, void 0, void 0, function () {
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _a = {};
                        return [4 /*yield*/, this.parseChapterListPage(novelPath, page)];
                    case 1: return [2 /*return*/, (_a.chapters = _b.sent(),
                            _a)];
                }
            });
        });
    };
    NovelIdPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var path, response, $, _a, content;
            var _b, _c, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        path = (_b = this.absolutePath(chapterPath)) !== null && _b !== void 0 ? _b : chapterPath;
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(new URL(path, this.site).href)];
                    case 1:
                        response = _e.sent();
                        _a = cheerio_1.load;
                        return [4 /*yield*/, response.text()];
                    case 2:
                        $ = _a.apply(void 0, [_e.sent()]);
                        content = $('.watch-chapter-detail').first();
                        if (!content.length) {
                            throw new Error('NovelID: isi chapter tidak ditemukan (.watch-chapter-detail).');
                        }
                        content.find('script, style, iframe, .adsbygoogle, ins').remove();
                        return [2 /*return*/, (_d = (_c = content.html()) === null || _c === void 0 ? void 0 : _c.trim()) !== null && _d !== void 0 ? _d : ''];
                }
            });
        });
    };
    return NovelIdPlugin;
}());
exports.default = new NovelIdPlugin();
