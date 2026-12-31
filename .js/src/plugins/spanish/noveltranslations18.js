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
var BASE = 'https://noveltranslations18.blogspot.com';
var SERIES_URL = "".concat(BASE, "/search/label/Series?max-results=150");
var SERIES_FEED_URL = "".concat(BASE, "/feeds/posts/default/-/Series?alt=json&max-results=150");
var FEED_PAGE_SIZE = 150;
var MAX_FEED_PAGES = 10;
var STATUS = {
    ongoing: novelStatus_1.NovelStatus.Ongoing,
    completed: novelStatus_1.NovelStatus.Completed,
    hiatus: novelStatus_1.NovelStatus.OnHiatus,
    cancelled: novelStatus_1.NovelStatus.Cancelled,
    dropped: novelStatus_1.NovelStatus.Cancelled,
};
var normalize = function (text) {
    return text
        .toLowerCase()
        .replace(/[áàä]/g, 'a')
        .replace(/[éèë]/g, 'e')
        .replace(/[íìï]/g, 'i')
        .replace(/[óòö]/g, 'o')
        .replace(/[úùü]/g, 'u')
        .replace(/ñ/g, 'n')
        .replace(/[^a-z0-9]+/g, '');
};
var toPath = function (url) { return url.replace(/^https?:\/\/[^/]+/, ''); };
// Batch posts such as "Capitulo 1 a 25" only embed a Google Drive file.
var isBatchPost = function (title) { return /\d+\s+a\s+\d+/i.test(title); };
// "Capítulo 12", "Capitulo 12.5" or "Chapter 12"; volume labels have no
// single chapter number.
var chapterNumberOf = function (title) {
    var match = /cap(?:[ií]tulo|\.)?\s*(\d+(?:\.\d+)?)|chapter\s*(\d+(?:\.\d+)?)/i.exec(title);
    return match ? Number(match[1] || match[2]) : undefined;
};
var NovelTranslations18Plugin = /** @class */ (function () {
    function NovelTranslations18Plugin() {
        this.id = 'noveltranslations18';
        this.name = 'Novel Translations';
        this.icon = 'src/es/noveltranslations18/icon.png';
        this.site = "".concat(BASE, "/");
        this.version = '1.0.1';
        this.filters = undefined;
    }
    // Blogger answers bursts with 429/503: wait once, then retry exactly once.
    NovelTranslations18Plugin.prototype.request = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var response, retryAfter, seconds;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _a.sent();
                        if (response.status !== 429 && response.status !== 503)
                            return [2 /*return*/, response];
                        retryAfter = Number(response.headers.get('Retry-After'));
                        seconds = retryAfter > 0 ? Math.min(retryAfter, 10) : 2;
                        return [4 /*yield*/, new Promise(function (resolve) { return setTimeout(resolve, seconds * 1000); })];
                    case 2:
                        _a.sent();
                        return [2 /*return*/, (0, fetch_1.fetchApi)(url)];
                }
            });
        });
    };
    NovelTranslations18Plugin.prototype.getHtml = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var response, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, this.request(url)];
                    case 1:
                        response = _b.sent();
                        if (!response.ok) {
                            throw new Error("No se pudo acceder al sitio (".concat(response.status, ")."));
                        }
                        _a = cheerio_1.load;
                        return [4 /*yield*/, response.text()];
                    case 2: return [2 /*return*/, _a.apply(void 0, [_b.sent()])];
                }
            });
        });
    };
    NovelTranslations18Plugin.prototype.getSeriesFromFeed = function () {
        return __awaiter(this, void 0, void 0, function () {
            var response, entries, series;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, this.request(SERIES_FEED_URL)];
                    case 1:
                        response = _c.sent();
                        if (!response.ok)
                            throw new Error("Feed (".concat(response.status, ")."));
                        return [4 /*yield*/, response.json()];
                    case 2:
                        entries = ((_b = (_a = (_c.sent())) === null || _a === void 0 ? void 0 : _a.feed) === null || _b === void 0 ? void 0 : _b.entry) || [];
                        series = [];
                        entries.forEach(function (entry) {
                            var _a, _b;
                            var link = entry.link.find(function (item) { return item.rel === 'alternate'; });
                            var name = entry.title.$t.trim();
                            if (!link || !name)
                                return;
                            series.push({
                                name: name,
                                path: toPath(link.href),
                                cover: (_a = entry.media$thumbnail) === null || _a === void 0 ? void 0 : _a.url.replace('/s72-c/', '/s400/'),
                                body: (_b = entry.content) === null || _b === void 0 ? void 0 : _b.$t,
                            });
                        });
                        if (series.length === 0)
                            throw new Error('Feed vacío.');
                        return [2 /*return*/, series];
                }
            });
        });
    };
    NovelTranslations18Plugin.prototype.getSeriesFromHtml = function () {
        return __awaiter(this, void 0, void 0, function () {
            var $, series;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.getHtml(SERIES_URL)];
                    case 1:
                        $ = _a.sent();
                        series = [];
                        $('a.clamp').each(function (_, el) {
                            var link = $(el);
                            var href = link.attr('href');
                            var name = link.text().trim();
                            if (!href || !name)
                                return;
                            var cover = link.parent().find('img').first().attr('src');
                            series.push({ name: name, path: toPath(href), cover: cover });
                        });
                        return [2 /*return*/, series];
                }
            });
        });
    };
    // The whole catalogue is the "Series" label: read its feed, falling back to
    // the label page.
    NovelTranslations18Plugin.prototype.getSeries = function () {
        var _this = this;
        if (!this.seriesCache) {
            this.seriesCache = this.getSeriesFromFeed()
                .catch(function () { return _this.getSeriesFromHtml(); })
                .catch(function (error) {
                // Let the next call retry instead of caching a failed request.
                _this.seriesCache = undefined;
                throw error;
            });
        }
        return this.seriesCache;
    };
    NovelTranslations18Plugin.prototype.toItems = function (series) {
        return series.map(function (item) { return ({
            name: item.name,
            path: item.path,
            cover: item.cover,
        }); });
    };
    NovelTranslations18Plugin.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        _a = this.toItems;
                        return [4 /*yield*/, this.getSeries()];
                    case 1: return [2 /*return*/, _a.apply(this, [_b.sent()])];
                }
            });
        });
    };
    // Some novels have no chapter index in their page (the site fills it in with
    // a script from the label feed), so the same feed is read here.
    NovelTranslations18Plugin.prototype.getFeedChapters = function (label, novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var chapters, page, start, response, entries;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        chapters = [];
                        page = 0;
                        _c.label = 1;
                    case 1:
                        if (!(page < MAX_FEED_PAGES)) return [3 /*break*/, 5];
                        start = page * FEED_PAGE_SIZE + 1;
                        return [4 /*yield*/, this.request("".concat(BASE, "/feeds/posts/default/-/").concat(encodeURIComponent(label), "?alt=json&start-index=").concat(start, "&max-results=").concat(FEED_PAGE_SIZE))];
                    case 2:
                        response = _c.sent();
                        if (!response.ok) {
                            throw new Error("No se pudieron cargar los cap\u00EDtulos (".concat(response.status, ")."));
                        }
                        return [4 /*yield*/, response.json()];
                    case 3:
                        entries = ((_b = (_a = (_c.sent())) === null || _a === void 0 ? void 0 : _a.feed) === null || _b === void 0 ? void 0 : _b.entry) || [];
                        entries.forEach(function (entry) {
                            var link = entry.link.find(function (item) { return item.rel === 'alternate'; });
                            if (!link)
                                return;
                            var path = toPath(link.href);
                            if (path === novelPath)
                                return;
                            var name = (0, cheerio_1.load)("<p>".concat(entry.title.$t, "</p>")).text().trim();
                            if (isBatchPost(name))
                                return;
                            chapters.push({
                                name: name,
                                path: path,
                                releaseTime: entry.published.$t,
                                chapterNumber: chapterNumberOf(name),
                            });
                        });
                        if (entries.length < FEED_PAGE_SIZE)
                            return [3 /*break*/, 5];
                        _c.label = 4;
                    case 4:
                        page++;
                        return [3 /*break*/, 1];
                    case 5: return [2 /*return*/, chapters.reverse()];
                }
            });
        });
    };
    NovelTranslations18Plugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var response, body, fallbackCover, entry, $, novel, summary, author, genres, status, chapters, label, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, this.request(BASE + novelPath)];
                    case 1:
                        response = _b.sent();
                        if (!response.ok) return [3 /*break*/, 3];
                        return [4 /*yield*/, response.text()];
                    case 2:
                        body = _b.sent();
                        return [3 /*break*/, 5];
                    case 3: return [4 /*yield*/, this.getSeries().catch(function () { return []; })];
                    case 4:
                        entry = (_b.sent()).find(function (item) { return item.path === novelPath && item.body; });
                        if (!entry) {
                            throw new Error("No se pudo acceder a la novela (".concat(response.status, ")."));
                        }
                        body = "<h1>".concat(entry.name, "</h1>").concat(entry.body);
                        fallbackCover = entry.cover;
                        _b.label = 5;
                    case 5:
                        $ = (0, cheerio_1.load)(body);
                        novel = {
                            path: novelPath,
                            name: $('h1').first().text().trim() || 'Untitled',
                            cover: $('meta[property="og:image"]').attr('content') || fallbackCover,
                        };
                        summary = $('#synopsis').text().trim();
                        if (summary)
                            novel.summary = summary;
                        author = $('#extra-info .y6x11p')
                            .filter(function (_, el) { return /^(author|autor)\b/i.test($(el).text().trim()); })
                            .find('.dt')
                            .text()
                            .trim();
                        if (author && author !== 'None')
                            novel.author = author;
                        genres = $('a.label[rel="tag"]')
                            .map(function (_, el) { return $(el).text().trim(); })
                            .get()
                            .filter(Boolean)
                            .join(', ');
                        if (genres)
                            novel.genres = genres;
                        status = $('aside .y6x11p')
                            .filter(function (_, el) { return /^estado/i.test($(el).text().trim()); })
                            .find('a')
                            .text()
                            .trim()
                            .toLowerCase();
                        novel.status = STATUS[status] || novelStatus_1.NovelStatus.Unknown;
                        chapters = [];
                        $('#download .index-list a').each(function (_, el) {
                            var link = $(el);
                            var href = link.attr('href') || '';
                            // Download links (Google Drive, ...) are not readable chapters.
                            if (href.indexOf(BASE) !== 0)
                                return;
                            var name = link.text().replace(/\s+/g, ' ').trim();
                            if (!name || isBatchPost(name))
                                return;
                            chapters.push({
                                name: name,
                                path: toPath(href),
                                chapterNumber: chapterNumberOf(name),
                            });
                        });
                        // The index lists the newest chapter first.
                        chapters.reverse();
                        if (!(chapters.length === 0)) return [3 /*break*/, 7];
                        label = /clwd\.run\('((?:[^'\\]|\\.)*)'\)/.exec(body);
                        if (!label) return [3 /*break*/, 7];
                        _a = novel;
                        return [4 /*yield*/, this.getFeedChapters(label[1].replace(/\\'/g, "'"), novelPath)];
                    case 6:
                        _a.chapters = _b.sent();
                        return [2 /*return*/, novel];
                    case 7:
                        novel.chapters = chapters;
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    NovelTranslations18Plugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var response, entry, $, content;
            var _a, _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0: return [4 /*yield*/, this.request("".concat(BASE, "/feeds/posts/default?alt=json&path=").concat(encodeURIComponent(chapterPath)))];
                    case 1:
                        response = _d.sent();
                        if (!response.ok) {
                            throw new Error("No se pudo acceder al sitio (".concat(response.status, ")."));
                        }
                        return [4 /*yield*/, response.json()];
                    case 2:
                        entry = (_c = (_b = (_a = (_d.sent())) === null || _a === void 0 ? void 0 : _a.feed) === null || _b === void 0 ? void 0 : _b.entry) === null || _c === void 0 ? void 0 : _c[0];
                        if (!(entry === null || entry === void 0 ? void 0 : entry.content))
                            throw new Error('Capítulo no encontrado.');
                        $ = (0, cheerio_1.load)("<div class=\"check-box\">".concat(entry.content.$t, "</div>"));
                        content = $('.check-box').first();
                        content.find('script, style, ins, iframe').remove();
                        // Text pasted from Google Docs carries inline styles and spacer breaks.
                        content.find('[style]').removeAttr('style');
                        content.find('br').remove();
                        content.find('p').each(function (_, el) {
                            var paragraph = $(el);
                            if (!paragraph.text().trim() && !paragraph.find('img').length) {
                                paragraph.remove();
                            }
                        });
                        return [2 /*return*/, content.html() || ''];
                }
            });
        });
    };
    NovelTranslations18Plugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var term, series;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        // The site's search also matches chapter posts, so the catalogue is
                        // filtered by title instead.
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        term = normalize(searchTerm);
                        return [4 /*yield*/, this.getSeries()];
                    case 1:
                        series = _a.sent();
                        return [2 /*return*/, this.toItems(series.filter(function (item) { return normalize(item.name).indexOf(term) >= 0; }))];
                }
            });
        });
    };
    return NovelTranslations18Plugin;
}());
exports.default = new NovelTranslations18Plugin();
