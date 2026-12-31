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
var RewayahFans = /** @class */ (function () {
    function RewayahFans() {
        this.id = 'rewayahfans';
        this.name = 'روايه فانز';
        this.version = '1.0.0';
        this.icon = 'src/ar/rewayahfans/icon.png';
        this.site = 'https://rewayahfans.net/';
        this.allNovels = [];
    }
    RewayahFans.prototype.fetchJson = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        res = _a.sent();
                        if (!res.ok)
                            throw new Error("Request failed: ".concat(res.status));
                        return [2 /*return*/, res.json()];
                }
            });
        });
    };
    RewayahFans.prototype.fetchHtml = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        res = _a.sent();
                        if (!res.ok)
                            throw new Error("Request failed: ".concat(res.status));
                        return [2 /*return*/, res.text()];
                }
            });
        });
    };
    RewayahFans.prototype.normalizeUrl = function (url) {
        if (!url)
            return '';
        var decoded = url
            .replace(/&amp;/g, '&')
            .replace(/&#038;/g, '&')
            .trim();
        if (decoded.startsWith('http'))
            return decoded;
        if (decoded.startsWith('//'))
            return "https:".concat(decoded);
        if (decoded.startsWith('/'))
            return "".concat(this.site).concat(decoded.replace(/^\//, ''));
        return "".concat(this.site).concat(decoded);
    };
    RewayahFans.prototype.loadAllNovels = function () {
        return __awaiter(this, void 0, void 0, function () {
            var html, $, novels, seen;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (this.allNovels.length > 0)
                            return [2 /*return*/, this.allNovels];
                        return [4 /*yield*/, this.fetchHtml("".concat(this.site, "%d9%82%d8%a7%d8%a6%d9%85%d8%a9-%d8%a7%d9%84%d8%b1%d9%88%d8%a7%d9%8a%d8%a7%d8%aa/"))];
                    case 1:
                        html = _a.sent();
                        $ = (0, cheerio_1.load)(html);
                        novels = [];
                        seen = new Set();
                        $('figure.wp-block-image').each(function (_, el) {
                            var fig = $(el);
                            var linkEl = fig.find('figcaption a').first();
                            var href = linkEl.attr('href') || fig.find('a').first().attr('href') || '';
                            var name = linkEl.text().trim();
                            var cover = _this.normalizeUrl(fig.find('img').attr('data-src') ||
                                fig.find('img').attr('data-lazy-src') ||
                                fig.find('img').attr('src') ||
                                '');
                            if (name && href) {
                                var path = href.replace(_this.site, '').replace(/\/$/, '');
                                if (!seen.has(path)) {
                                    seen.add(path);
                                    novels.push({ name: name, path: path, cover: cover });
                                }
                            }
                        });
                        this.allNovels = novels;
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    RewayahFans.prototype.popularNovels = function (page, _options) {
        return __awaiter(this, void 0, void 0, function () {
            var allNovels;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.loadAllNovels()];
                    case 1:
                        allNovels = _a.sent();
                        if (page > 1)
                            return [2 /*return*/, []];
                        return [2 /*return*/, allNovels];
                }
            });
        });
    };
    RewayahFans.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var novel, html, $, titleTag, ogImage, coverImg, summaryParts, inStory, inChapters, metadataMap, chapterSet, chapterSection;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        novel = {
                            path: novelPath,
                            name: '',
                            cover: '',
                            summary: '',
                            author: '',
                            genres: '',
                            status: '',
                            chapters: [],
                        };
                        return [4 /*yield*/, this.fetchHtml("".concat(this.site).concat(novelPath))];
                    case 1:
                        html = _a.sent();
                        $ = (0, cheerio_1.load)(html);
                        titleTag = $('title').text().trim();
                        novel.name =
                            titleTag.split(' - ')[0].trim() ||
                                titleTag.split('\u2013')[0].trim() ||
                                'بدون عنوان';
                        novel.name = this.extractNovelName(novel.name);
                        ogImage = $('meta[property="og:image"]').attr('content') || '';
                        novel.cover = this.normalizeUrl(ogImage);
                        if (!novel.cover) {
                            coverImg = $('img')
                                .filter(function () {
                                var src = $(this).attr('data-src') || $(this).attr('src') || '';
                                return src.includes('wp-content/uploads');
                            })
                                .first();
                            novel.cover = this.normalizeUrl(coverImg.attr('data-src') || coverImg.attr('src') || '');
                        }
                        summaryParts = [];
                        inStory = false;
                        inChapters = false;
                        $('.entry-content > *').each(function (_, el) {
                            var _a;
                            var $el = $(el);
                            var tag = ((_a = $el.prop('tagName')) === null || _a === void 0 ? void 0 : _a.toLowerCase()) || '';
                            var text = $el.text().trim();
                            if (tag === 'p' && text.startsWith('القصة')) {
                                inStory = true;
                                return;
                            }
                            if (inStory) {
                                if (tag === 'p' && text.startsWith('الفصول')) {
                                    inChapters = true;
                                    return false;
                                }
                                if (tag === 'p' && text && !inChapters) {
                                    summaryParts.push(text);
                                }
                            }
                        });
                        novel.summary = summaryParts.join('\n') || '';
                        metadataMap = {};
                        $('ul.wp-block-list li').each(function (_, el) {
                            var text = $(el).text().trim();
                            var colonIdx = text.indexOf(':');
                            if (colonIdx > 0) {
                                var key = text.substring(0, colonIdx).trim();
                                var value = text.substring(colonIdx + 1).trim();
                                metadataMap[key] = value;
                            }
                        });
                        novel.author = metadataMap['المؤلف'] || '';
                        novel.genres = metadataMap['التصنيفات'] || '';
                        novel.status = metadataMap['الحالة'] || '';
                        chapterSet = new Set();
                        chapterSection = $('p:contains("الفصول"), p:contains("Chapters"), p:contains("Fichier"), p:contains("Capitulos"), p:contains("Capítulos"), p:contains("Chapitres"), p:contains("Kapitel"), p:contains("Файл"), p:contains("Глава"), p:contains("章")');
                        if (chapterSection.length > 0) {
                            chapterSection.nextAll().each(function (_, el) {
                                var $el = $(el);
                                if ($el.hasClass('wp-block-paragraph') || $el.is('p')) {
                                    $el.find('a').each(function (_, aEl) {
                                        var href = $(aEl).attr('href') || '';
                                        var text = $(aEl).text().trim();
                                        if (!href || !text)
                                            return;
                                        if (!href.startsWith(_this.site))
                                            return;
                                        var chapterPath = href.replace(_this.site, '').replace(/\/$/, '');
                                        if (chapterPath === novelPath)
                                            return;
                                        if (chapterSet.has(chapterPath))
                                            return;
                                        var numMatch = text.match(/(\d+)/);
                                        if (!numMatch)
                                            return;
                                        var chapterNum = parseInt(numMatch[1], 10);
                                        if (chapterNum === 0)
                                            return;
                                        var cleanName = text.replace(/\bnew\b/i, '').trim();
                                        if (cleanName.includes('النهاية'))
                                            return;
                                        if (cleanName.includes('اضغط هنا'))
                                            return;
                                        if (cleanName.includes('Summary'))
                                            return;
                                        chapterSet.add(chapterPath);
                                        novel.chapters.push({
                                            name: cleanName,
                                            path: chapterPath,
                                            chapterNumber: chapterNum,
                                        });
                                    });
                                }
                                else {
                                    return false;
                                }
                            });
                        }
                        novel.chapters.sort(function (a, b) { return (a.chapterNumber || 0) - (b.chapterNumber || 0); });
                        if (!novel.name && novel.chapters.length > 0) {
                            novel.name = this.extractNovelName(novel.chapters[0].name);
                        }
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    RewayahFans.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var pages, arr, $_1, html, $, content;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, this.fetchJson("".concat(this.site, "wp-json/wp/v2/pages?slug=").concat(chapterPath, "&_fields=content"))];
                    case 1:
                        pages = _b.sent();
                        arr = Array.isArray(pages) ? pages : [pages];
                        if (arr.length > 0 && ((_a = arr[0].content) === null || _a === void 0 ? void 0 : _a.rendered)) {
                            $_1 = (0, cheerio_1.load)(arr[0].content.rendered);
                            $_1('script, style, .sharedaddy, .jp-relatedposts, .wp-block-spacer, .simplefavorite-button, .wp-block-jetpack-rating-star').remove();
                            return [2 /*return*/, $_1.html()];
                        }
                        return [4 /*yield*/, this.fetchHtml("".concat(this.site).concat(chapterPath, "/"))];
                    case 2:
                        html = _b.sent();
                        $ = (0, cheerio_1.load)(html);
                        content = $('article .entry-content, .post-content, .entry-content').html() || '';
                        return [2 /*return*/, content || '<p>المحتوى غير متاح.</p>'];
                }
            });
        });
    };
    RewayahFans.prototype.searchNovels = function (searchTerm, page) {
        return __awaiter(this, void 0, void 0, function () {
            var allNovels, lower, filtered, perPage, start;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.loadAllNovels()];
                    case 1:
                        allNovels = _a.sent();
                        lower = searchTerm.toLowerCase();
                        filtered = allNovels.filter(function (n) {
                            return n.name.toLowerCase().includes(lower);
                        });
                        perPage = 20;
                        start = (page - 1) * perPage;
                        return [2 /*return*/, filtered.slice(start, start + perPage)];
                }
            });
        });
    };
    RewayahFans.prototype.extractNovelName = function (title) {
        var match = title.match(/^(.+?)\s+\d+$/);
        return match ? match[1].trim() : title.trim();
    };
    return RewayahFans;
}());
exports.default = new RewayahFans();
