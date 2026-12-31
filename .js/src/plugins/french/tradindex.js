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
var cheerio_1 = require("cheerio");
var fetch_1 = require("@libs/fetch");
var novelStatus_1 = require("@libs/novelStatus");
var catalogueTypes = ['Web Novel', 'Light Novel', 'Manhwa'];
var chapterPathPattern = /^(?:https?:\/\/trad-index\.com)?\/oeuvre\/([^/?#]+)\/chapitre\/(\d+(?:[.,]\d+)?)/;
var TradIndexPlugin = /** @class */ (function () {
    function TradIndexPlugin() {
        this.id = 'tradindex';
        this.name = 'Trad-Index';
        this.icon = 'src/fr/tradindex/icon.png';
        this.site = 'https://trad-index.com/';
        this.version = '1.0.9';
        // The app injects its own device User-Agent; send a desktop one so the
        // server-rendered catalogue/chapter pages stay identical on mobile.
        this.browserHeaders = {
            Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Safari/537.36',
        };
    }
    TradIndexPlugin.prototype.resolveUrl = function (path, isNovel) {
        if (isNovel === void 0) { isNovel = false; }
        var url = new URL(path, this.site);
        if (url.origin !== new URL(this.site).origin)
            throw new Error('Cannot resolve a foreign origin');
        var cleanPath = url.pathname
            .replace(/^\/+|\/+$/g, '')
            .replace(/^oeuvre\//, '');
        if (isNovel)
            return new URL("/oeuvre/".concat(cleanPath), this.site).href;
        var _a = cleanPath
            .replace(/\/chapitre\//, '/')
            .split('/'), slug = _a[0], chapterNumber = _a[1];
        return new URL("/oeuvre/".concat(slug, "/chapitre/").concat(chapterNumber), this.site).href;
    };
    TradIndexPlugin.prototype.retryDelay = function (response, attempt) {
        var retryAfter = response.headers.get('retry-after');
        if (retryAfter) {
            var seconds = Number(retryAfter);
            if (Number.isFinite(seconds) && seconds >= 0)
                return seconds * 1000;
            var date = Date.parse(retryAfter);
            if (!Number.isNaN(date))
                return Math.max(date - Date.now(), 0);
        }
        return 100 * (attempt + 1);
    };
    TradIndexPlugin.prototype.fetchHtml = function (path_1) {
        return __awaiter(this, arguments, void 0, function (path, retry) {
            var attempts, url, _loop_1, this_1, attempt, state_1;
            var _this = this;
            if (retry === void 0) { retry = false; }
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        attempts = retry ? 4 : 1;
                        url = new URL(path, this.site).href;
                        _loop_1 = function (attempt) {
                            var response;
                            return __generator(this, function (_b) {
                                switch (_b.label) {
                                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url, { headers: this_1.browserHeaders })];
                                    case 1:
                                        response = _b.sent();
                                        if (response.ok)
                                            return [2 /*return*/, { value: response.text() }];
                                        if (!retry ||
                                            (response.status !== 429 && response.status < 500) ||
                                            attempt === attempts - 1)
                                            throw new Error("Failed to load ".concat(path));
                                        return [4 /*yield*/, new Promise(function (resolve) {
                                                return setTimeout(resolve, _this.retryDelay(response, attempt));
                                            })];
                                    case 2:
                                        _b.sent();
                                        return [2 /*return*/];
                                }
                            });
                        };
                        this_1 = this;
                        attempt = 0;
                        _a.label = 1;
                    case 1:
                        if (!(attempt < attempts)) return [3 /*break*/, 4];
                        return [5 /*yield**/, _loop_1(attempt)];
                    case 2:
                        state_1 = _a.sent();
                        if (typeof state_1 === "object")
                            return [2 /*return*/, state_1.value];
                        _a.label = 3;
                    case 3:
                        attempt += 1;
                        return [3 /*break*/, 1];
                    case 4: throw new Error("Failed to load ".concat(path));
                }
            });
        });
    };
    TradIndexPlugin.prototype.catalogueSections = function (paths) {
        return __awaiter(this, void 0, void 0, function () {
            var results, pages;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, Promise.allSettled(paths.map(function (path) { return _this.fetchHtml(path); }))];
                    case 1:
                        results = _a.sent();
                        pages = results.flatMap(function (result) {
                            return result.status === 'fulfilled' ? [result.value] : [];
                        });
                        if (!pages.length)
                            throw new Error('Failed to load catalogue');
                        return [2 /*return*/, pages];
                }
            });
        });
    };
    TradIndexPlugin.prototype.parseCards = function (html) {
        var _this = this;
        var $ = (0, cheerio_1.load)(html);
        var novels = new Map();
        $('a[href]').each(function (_, element) {
            var href = $(element).attr('href') || '';
            var match = href.match(/^(?:https?:\/\/trad-index\.com)?\/oeuvre\/([^/?#]+)\/?$/);
            if (!match)
                return;
            var name = $(element)
                .find('[class*="line-clamp"]')
                .first()
                .text()
                .trim();
            if (!name)
                return;
            var cover = $(element).find('img').first().attr('src');
            novels.set(match[1], {
                name: name,
                path: match[1],
                cover: cover ? new URL(cover, _this.site).href : undefined,
            });
        });
        return Array.from(novels.values());
    };
    TradIndexPlugin.prototype.cataloguePath = function (type, pageNo, searchTerm) {
        var query = searchTerm ? "&q=".concat(encodeURIComponent(searchTerm)) : '';
        return "/catalogue?type=".concat(encodeURIComponent(type)).concat(query, "&page=").concat(pageNo);
    };
    TradIndexPlugin.prototype.chapterItems = function (html, slug) {
        var $ = (0, cheerio_1.load)(html);
        var chapters = new Map();
        $('a[href]').each(function (_, element) {
            var href = $(element).attr('href') || '';
            var match = href.match(chapterPathPattern);
            if (!match || match[1] !== slug)
                return;
            var number = Number(match[2].replace(',', '.'));
            if (!Number.isFinite(number))
                return;
            var path = "".concat(slug, "/").concat(match[2]);
            chapters.set(path, {
                name: $(element).text().trim() || "Chapitre ".concat(match[2]),
                path: path,
                chapterNumber: number,
            });
        });
        return Array.from(chapters.values());
    };
    TradIndexPlugin.prototype.fetchChapterPages = function (html, slug) {
        return __awaiter(this, void 0, void 0, function () {
            var $, lastPage, pages, chapters, _i, _a, pageHtml, _b, _c, chapter;
            var _this = this;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        $ = (0, cheerio_1.load)(html);
                        lastPage = 1;
                        $('a[href*="onglet=chapitres"]').each(function (_, element) {
                            var href = $(element).attr('href');
                            if (!href)
                                return;
                            var page = Number(new URL(href, _this.resolveUrl(slug, true)).searchParams.get('page'));
                            if (Number.isInteger(page))
                                lastPage = Math.max(lastPage, page);
                        });
                        return [4 /*yield*/, Promise.all(Array.from({ length: lastPage - 1 }, function (_, index) {
                                return _this.fetchHtml("/oeuvre/".concat(slug, "?onglet=chapitres&tri=desc&page=").concat(index + 2), true);
                            }))];
                    case 1:
                        pages = _d.sent();
                        chapters = new Map();
                        for (_i = 0, _a = __spreadArray([html], pages, true); _i < _a.length; _i++) {
                            pageHtml = _a[_i];
                            for (_b = 0, _c = this.chapterItems(pageHtml, slug); _b < _c.length; _b++) {
                                chapter = _c[_b];
                                chapters.set(chapter.path, chapter);
                            }
                        }
                        return [2 /*return*/, Array.from(chapters.values()).sort(function (left, right) { return (left.chapterNumber || 0) - (right.chapterNumber || 0); })];
                }
            });
        });
    };
    TradIndexPlugin.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var sitePage, pages, novels;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        sitePage = Math.max(1, pageNo);
                        return [4 /*yield*/, this.catalogueSections(catalogueTypes.map(function (type) { return _this.cataloguePath(type, sitePage); }))];
                    case 1:
                        pages = _a.sent();
                        novels = Array.from(new Map(pages
                            .flat()
                            .flatMap(function (html) { return _this.parseCards(html); })
                            .map(function (novel) { return [novel.path, novel]; })).values());
                        if (sitePage === 1 && !novels.length)
                            throw new Error('Trad-Index catalogue returned no work cards');
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    TradIndexPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var pages;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.catalogueSections(catalogueTypes.map(function (type) { return _this.cataloguePath(type, pageNo, searchTerm); }))];
                    case 1:
                        pages = _a.sent();
                        return [2 /*return*/, Array.from(new Map(pages
                                .flatMap(function (html) { return _this.parseCards(html); })
                                .map(function (novel) { return [novel.path, novel]; })).values())];
                }
            });
        });
    };
    TradIndexPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var novelUrl, slug, html, $, details, formatStatus, getDetail, synopsisHeading;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        novelUrl = this.resolveUrl(novelPath, true);
                        slug = new URL(novelUrl).pathname.replace(/^\/oeuvre\//, '');
                        return [4 /*yield*/, this.fetchHtml(novelUrl, true)];
                    case 1:
                        html = _b.sent();
                        $ = (0, cheerio_1.load)(html);
                        details = $('body').text().replace(/\s+/g, ' ');
                        formatStatus = details.match(/(Web Novel|Light Novel|Manhwa)\s*·\s*([^\n]+)/i);
                        getDetail = function (label) {
                            var value;
                            $('*').each(function (_, element) {
                                var text = $(element).text().trim();
                                var match = text.match(new RegExp("^".concat(label, "\\s*:\\s*(.+)$"), 'i'));
                                if (match) {
                                    value = match[1].trim();
                                    return false;
                                }
                            });
                            return value;
                        };
                        synopsisHeading = $('h1,h2,h3')
                            .filter(function (_, element) { return $(element).text().trim().toLowerCase() === 'synopsis'; })
                            .first();
                        _a = {
                            path: slug,
                            name: $('h1').first().text().trim(),
                            cover: $('img[alt^="Couverture de"]').first().attr('src')
                                ? new URL($('img[alt^="Couverture de"]').first().attr('src'), this.site).href
                                : undefined,
                            summary: synopsisHeading.nextAll('p').first().text().trim() || undefined,
                            author: getDetail('Auteur'),
                            artist: getDetail('Traducteur'),
                            genres: getDetail('Genres'),
                            status: /terminé/i.test((formatStatus === null || formatStatus === void 0 ? void 0 : formatStatus[2]) || '')
                                ? novelStatus_1.NovelStatus.Completed
                                : /en cours/i.test((formatStatus === null || formatStatus === void 0 ? void 0 : formatStatus[2]) || '')
                                    ? novelStatus_1.NovelStatus.Ongoing
                                    : novelStatus_1.NovelStatus.Unknown
                        };
                        return [4 /*yield*/, this.fetchChapterPages(html, slug)];
                    case 2: return [2 /*return*/, (_a.chapters = _b.sent(),
                            _a)];
                }
            });
        });
    };
    TradIndexPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var html, $, main, stopPattern, stopped, prose, content;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.fetchHtml(this.resolveUrl(chapterPath).replace(this.site.slice(0, -1), ''))];
                    case 1:
                        html = _a.sent();
                        $ = (0, cheerio_1.load)(html);
                        main = $('main').first();
                        stopPattern = /traduit par|traducteur|navigation|partager|signaler|commentaires?/i;
                        stopped = false;
                        prose = [];
                        main
                            .find('h1, h2, h3, h4, h5, h6, p, nav, form, [class*="comment"], [class*="share"], [class*="report"], [class*="translator"]')
                            .each(function (_, element) {
                            var part = $(element);
                            if (stopped)
                                return false;
                            if (stopPattern.test(part.text())) {
                                stopped = true;
                                return false;
                            }
                            if (element.tagName === 'p' &&
                                (part.hasClass('narration') || part.hasClass('dialogue')))
                                prose.push($.html(element));
                        });
                        content = prose.join('');
                        if ((0, cheerio_1.load)(content).text().trim().length < 200)
                            throw new Error('No readable chapter content found');
                        return [2 /*return*/, content];
                }
            });
        });
    };
    return TradIndexPlugin;
}());
exports.default = new TradIndexPlugin();
