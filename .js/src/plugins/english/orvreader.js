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
var pluginError_1 = require("@libs/pluginError");
var cheerio_1 = require("cheerio");
var BOOKS = [
    {
        slug: 'orv',
        name: "Omniscient Reader's Viewpoint",
        keywords: 'orv omniscient reader viewpoint dokja kimcom main',
        status: novelStatus_1.NovelStatus.Completed,
        fallbackCover: 'https://orv.pages.dev/assets/covers/orv.webp',
    },
    {
        slug: 'cont',
        name: "Omniscient Reader's Viewpoint Sequel",
        keywords: 'orv omniscient reader viewpoint sequel continuation hakhyun',
        status: novelStatus_1.NovelStatus.Ongoing,
        fallbackCover: 'https://orv.pages.dev/assets/covers/cont.webp',
    },
    {
        slug: 'side',
        name: "Omniscient Reader's Viewpoint Side Stories",
        keywords: 'orv omniscient reader viewpoint side stories one shot',
        status: novelStatus_1.NovelStatus.Completed,
        fallbackCover: 'https://orv.pages.dev/assets/covers/side.webp',
    },
];
var clean = function (text) {
    return (text || '').replace(/\s+/g, ' ').trim();
};
var OrvReader = /** @class */ (function () {
    function OrvReader() {
        this.id = 'orvreader';
        this.name = "Omniscient Reader's Viewpoint";
        this.icon = 'src/en/orvreader/icon.png';
        this.site = 'https://orv.pages.dev';
        this.version = '1.0.0';
        this.imageRequestInit = {
            headers: {
                Referer: 'https://orv.pages.dev/',
            },
        };
        /**
         * URL -> response text fetched in the last minute. popularNovels,
         * parseNovel and parseSuggestions all read the same story pages,
         * and apps commonly call them back to back.
         */
        this.pageCache = new Map();
    }
    OrvReader.prototype.request = function (url, notFoundCode) {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _a.sent();
                        // checkResponse classifies failures: a confirmed 404 becomes
                        // notFoundCode (when given), 429/503/403 keep their retry /
                        // WebView guidance instead of looking like a removed novel.
                        return [2 /*return*/, (0, pluginError_1.checkResponse)(response, { notFoundCode: notFoundCode })];
                }
            });
        });
    };
    /** Response text of a site URL (cached for a minute). */
    OrvReader.prototype.pageText = function (url, notFoundCode) {
        var _this = this;
        var key = notFoundCode ? "".concat(url, "#").concat(notFoundCode) : url;
        var cached = this.pageCache.get(key);
        if (cached && Date.now() - cached.at < 60000)
            return cached.text;
        var text = (function () { return __awaiter(_this, void 0, void 0, function () { return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, this.request(url, notFoundCode)];
                case 1: return [2 /*return*/, (_a.sent()).text()];
            }
        }); }); })();
        this.pageCache.set(key, { at: Date.now(), text: text });
        // A failed fetch must not poison the cache for the next minute.
        text.catch(function () {
            var _a;
            if (((_a = _this.pageCache.get(key)) === null || _a === void 0 ? void 0 : _a.text) === text)
                _this.pageCache.delete(key);
        });
        return text;
    };
    /** Cover address scraped from the story page, fallback if that fails. */
    OrvReader.prototype.coverFor = function (book) {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a, src, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _c.trys.push([0, 2, , 3]);
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.pageText("".concat(this.site, "/stories/").concat(book.slug, "/"))];
                    case 1:
                        $ = _a.apply(void 0, [_c.sent()]);
                        src = $('.cover img').first().attr('src');
                        if (src)
                            return [2 /*return*/, new URL(src, "".concat(this.site, "/stories/").concat(book.slug, "/")).href];
                        return [3 /*break*/, 3];
                    case 2:
                        _b = _c.sent();
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/, book.fallbackCover];
                }
            });
        });
    };
    OrvReader.prototype.toNovelItems = function (books) {
        return __awaiter(this, void 0, void 0, function () {
            var _this = this;
            return __generator(this, function (_a) {
                return [2 /*return*/, Promise.all(books.map(function (book) { return __awaiter(_this, void 0, void 0, function () {
                        var _a;
                        return __generator(this, function (_b) {
                            switch (_b.label) {
                                case 0:
                                    _a = {
                                        name: book.name,
                                        path: "stories/".concat(book.slug)
                                    };
                                    return [4 /*yield*/, this.coverFor(book)];
                                case 1: return [2 /*return*/, (_a.cover = _b.sent(),
                                        _a)];
                            }
                        });
                    }); }))];
            });
        });
    };
    OrvReader.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                // The site has exactly three books; latest is the same list.
                if (pageNo > 1)
                    return [2 /*return*/, []];
                return [2 /*return*/, this.toNovelItems(BOOKS)];
            });
        });
    };
    OrvReader.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var tokens, matches;
            return __generator(this, function (_a) {
                if (pageNo > 1)
                    return [2 /*return*/, []];
                tokens = searchTerm.toLowerCase().split(/\s+/).filter(Boolean);
                if (!tokens.length)
                    return [2 /*return*/, []];
                matches = BOOKS.filter(function (book) {
                    var haystack = "".concat(book.name, " ").concat(book.keywords).toLowerCase();
                    return tokens.every(function (token) { return haystack.includes(token); });
                });
                return [2 /*return*/, this.toNovelItems(matches)];
            });
        });
    };
    /** Accepts stories/<slug>, with or without slashes around. */
    OrvReader.prototype.parseNovelPath = function (novelPath) {
        var match = /stories\/(orv|cont|side)/.exec(novelPath);
        var book = match && BOOKS.find(function (b) { return b.slug === match[1]; });
        if (!book)
            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.NovelNotFound);
        return book;
    };
    OrvReader.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var book, $, _a, summary, chapterListText, entries, chapters, author, status, meta, _b, _c, _d;
            var _e;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        book = this.parseNovelPath(novelPath);
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.pageText("".concat(this.site, "/stories/").concat(book.slug, "/"), pluginError_1.PluginError.NovelNotFound)];
                    case 1:
                        $ = _a.apply(void 0, [_f.sent()]);
                        summary = clean($('.synopsis p').first().text());
                        return [4 /*yield*/, this.pageText("".concat(this.site, "/meta/").concat(book.slug, ".json"), pluginError_1.PluginError.NovelNotFound)];
                    case 2:
                        chapterListText = _f.sent();
                        try {
                            entries = JSON.parse(chapterListText);
                        }
                        catch (_g) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse);
                        }
                        if (!Array.isArray(entries))
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse);
                        chapters = entries
                            .filter(function (e) { return typeof (e === null || e === void 0 ? void 0 : e.index) === 'number' && (e === null || e === void 0 ? void 0 : e.title); })
                            .map(function (e) { return ({
                            name: clean(e.title),
                            path: "stories/".concat(book.slug, "/read/ch_").concat(e.index + 1),
                            chapterNumber: e.index + 1,
                        }); })
                            .sort(function (a, b) { return (a.chapterNumber || 0) - (b.chapterNumber || 0); });
                        if (!chapters.length)
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent);
                        author = 'Sing Shong';
                        status = book.status;
                        _f.label = 3;
                    case 3:
                        _f.trys.push([3, 5, , 6]);
                        _c = (_b = JSON).parse;
                        return [4 /*yield*/, this.pageText("".concat(this.site, "/meta/").concat(book.slug, "_meta.json"))];
                    case 4:
                        meta = _c.apply(_b, [_f.sent()]);
                        if (meta === null || meta === void 0 ? void 0 : meta.author)
                            author = clean(meta.author);
                        if (/complet/i.test((meta === null || meta === void 0 ? void 0 : meta.status) || ''))
                            status = novelStatus_1.NovelStatus.Completed;
                        else if (/ongoing/i.test((meta === null || meta === void 0 ? void 0 : meta.status) || ''))
                            status = novelStatus_1.NovelStatus.Ongoing;
                        return [3 /*break*/, 6];
                    case 5:
                        _d = _f.sent();
                        return [3 /*break*/, 6];
                    case 6:
                        _e = {
                            name: book.name,
                            path: "stories/".concat(book.slug)
                        };
                        return [4 /*yield*/, this.coverFor(book)];
                    case 7: return [2 /*return*/, (_e.cover = _f.sent(),
                            _e.summary = summary,
                            _e.author = author,
                            _e.status = status,
                            _e.chapters = chapters,
                            _e)];
                }
            });
        });
    };
    /** The other two books on the site. */
    OrvReader.prototype.parseSuggestions = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var book;
            return __generator(this, function (_a) {
                book = this.parseNovelPath(novelPath);
                return [2 /*return*/, this.toNovelItems(BOOKS.filter(function (b) { return b.slug !== book.slug; }))];
            });
        });
    };
    OrvReader.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var match, slug, number, chapterUrl, html, $, article, last, content;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        match = /stories\/(orv|cont|side)\/read\/ch_(\d+)/.exec(chapterPath);
                        if (!match)
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.ChapterNotFound);
                        slug = match[1], number = match[2];
                        chapterUrl = "".concat(this.site, "/stories/").concat(slug, "/read/ch_").concat(number);
                        return [4 /*yield*/, this.request(chapterUrl, pluginError_1.PluginError.ChapterNotFound)];
                    case 1: return [4 /*yield*/, (_a.sent()).text()];
                    case 2:
                        html = _a.sent();
                        $ = (0, cheerio_1.load)(html);
                        article = $('article.orv_main').first();
                        if (!article.length)
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.ChapterNotFound);
                        // Chapter title + word count (the reader shows its own title),
                        // plus any site chrome that can appear inside the article.
                        article
                            .find('script, style, nav, button, dialog, form, select, input, ' +
                            'svg, iframe, .orv_title, h1')
                            .remove();
                        // Illustrations stay inline; make their addresses absolute
                        // (filenames contain spaces, which URL encoding handles).
                        article.find('img').each(function (_, el) {
                            var src = $(el).attr('src') || $(el).attr('data-src') || '';
                            var absolute = '';
                            try {
                                absolute = new URL(src, chapterUrl).href;
                            }
                            catch (_a) {
                                absolute = '';
                            }
                            if (!/^https?:\/\//.test(absolute)) {
                                $(el).remove();
                                return;
                            }
                            var alt = $(el).attr('alt') || '';
                            for (var _i = 0, _b = Object.keys(el.attribs || {}); _i < _b.length; _i++) {
                                var attr = _b[_i];
                                $(el).removeAttr(attr);
                            }
                            $(el).attr('src', absolute);
                            if (alt)
                                $(el).attr('alt', alt);
                        });
                        // Figure captions become plain caption paragraphs (caption set
                        // as text, never interpolated into HTML); other links unwrap to
                        // their text.
                        article.find('figure').each(function (_, el) {
                            var caption = clean($(el).find('figcaption').first().text());
                            $(el).find('figcaption').remove();
                            if (caption) {
                                var paragraph = $('<p></p>');
                                paragraph.append($('<em></em>').text(caption));
                                $(el).after(paragraph);
                            }
                        });
                        article.find('a').each(function (_, el) {
                            $(el).replaceWith($(el).html() || '');
                        });
                        // Drop styling attributes the reader does not need; the
                        // orv_quote / orv_window blocks stay as plain blocks.
                        article.find('*').each(function (_, el) {
                            if (el.type !== 'tag' || el.name === 'img')
                                return;
                            for (var _i = 0, _a = Object.keys(el.attribs || {}); _i < _a.length; _i++) {
                                var attr = _a[_i];
                                $(el).removeAttr(attr);
                            }
                        });
                        article.find('p').each(function (_, el) {
                            if (!clean($(el).text()) && !$(el).find('img').length)
                                $(el).remove();
                        });
                        last = article.children().last();
                        while (last.length && (last.is('br') || last.is('hr'))) {
                            last.remove();
                            last = article.children().last();
                        }
                        content = (article.html() || '').trim();
                        if (clean(article.text()).length < 100)
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent);
                        return [2 /*return*/, content];
                }
            });
        });
    };
    OrvReader.prototype.resolveUrl = function (path) {
        var url = new URL(path, "".concat(this.site, "/"));
        if (url.origin !== this.site)
            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse);
        return url.href;
    };
    return OrvReader;
}());
exports.default = new OrvReader();
