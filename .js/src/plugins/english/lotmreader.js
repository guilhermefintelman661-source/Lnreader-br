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
        path: 'book/lotm/webnovel',
        slug: 'lotm',
        translation: 'webnovel',
        name: 'Lord of the Mysteries (Webnovel)',
        keywords: 'lotm lord of the mysteries webnovel fool klein',
        fallbackCover: 'https://beyonder.pages.dev/_app/immutable/assets/web-lotm-cover.wk6YOV_J.jpg',
    },
    {
        path: 'book/lotm/oldtl',
        slug: 'lotm',
        translation: 'oldtl',
        name: 'Lord of the Mysteries (Old TL)',
        keywords: 'lotm lord of the mysteries old tl oldtl old translation fool klein',
        fallbackCover: 'https://beyonder.pages.dev/_app/immutable/assets/web-lotm-cover.wk6YOV_J.jpg',
    },
    {
        path: 'book/coi/webnovel',
        slug: 'coi',
        translation: 'webnovel',
        name: 'Circle of Inevitability',
        keywords: 'coi circle of inevitability sequel mysteries',
        fallbackCover: 'https://beyonder.pages.dev/_app/immutable/assets/web-coi-cover.BZ0jRmfY.jpg',
    },
];
var clean = function (text) {
    return (text || '').replace(/\s+/g, ' ').trim();
};
var LordOfTheMysteries = /** @class */ (function () {
    function LordOfTheMysteries() {
        this.id = 'lotmreader';
        this.name = 'Lord of the Mysteries';
        this.icon = 'src/en/lotmreader/icon.png';
        this.site = 'https://beyonder.pages.dev';
        this.version = '1.0.0';
        this.imageRequestInit = {
            headers: {
                Referer: 'https://beyonder.pages.dev/',
            },
        };
        /**
         * Book slug -> page HTML fetched in the last minute. popularNovels
         * and parseNovel both read the same two book pages,
         * and apps commonly call them back to back — without this, opening
         * one novel downloads the same ~800 KB page several times.
         */
        this.bookPageCache = new Map();
    }
    LordOfTheMysteries.prototype.request = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _a.sent();
                        return [2 /*return*/, (0, pluginError_1.checkResponse)(response)];
                }
            });
        });
    };
    /** Prerendered HTML of /book/<slug>/ (cached for a minute). */
    LordOfTheMysteries.prototype.bookPage = function (slug) {
        var _this = this;
        var cached = this.bookPageCache.get(slug);
        if (cached && Date.now() - cached.at < 60000)
            return cached.html;
        var html = (function () { return __awaiter(_this, void 0, void 0, function () {
            var text;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.request("".concat(this.site, "/book/").concat(slug, "/"))];
                    case 1: return [4 /*yield*/, (_a.sent()).text()];
                    case 2:
                        text = _a.sent();
                        if (!text.includes('/read/'))
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.NovelNotFound);
                        return [2 /*return*/, text];
                }
            });
        }); })();
        this.bookPageCache.set(slug, { at: Date.now(), html: html });
        // A failed fetch must not poison the cache for the next minute.
        html.catch(function () {
            var _a;
            if (((_a = _this.bookPageCache.get(slug)) === null || _a === void 0 ? void 0 : _a.html) === html)
                _this.bookPageCache.delete(slug);
        });
        return html;
    };
    /** Cover address scraped from the book page, fallback if that fails. */
    LordOfTheMysteries.prototype.coverFor = function (book) {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a, src, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _c.trys.push([0, 2, , 3]);
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.bookPage(book.slug)];
                    case 1:
                        $ = _a.apply(void 0, [_c.sent()]);
                        src = $('img[alt$=" cover"]').first().attr('src') ||
                            $('img[src*="-cover."]').first().attr('src');
                        if (src)
                            return [2 /*return*/, new URL(src, "".concat(this.site, "/")).href];
                        return [3 /*break*/, 3];
                    case 2:
                        _b = _c.sent();
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/, book.fallbackCover];
                }
            });
        });
    };
    LordOfTheMysteries.prototype.toNovelItems = function (books) {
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
                                        path: book.path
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
    LordOfTheMysteries.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                // The site has exactly three book entries; latest is the same list.
                if (pageNo > 1)
                    return [2 /*return*/, []];
                return [2 /*return*/, this.toNovelItems(BOOKS)];
            });
        });
    };
    LordOfTheMysteries.prototype.searchNovels = function (searchTerm, pageNo) {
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
    /** Accepts book/<slug>/<translation>, with or without slashes around. */
    LordOfTheMysteries.prototype.parseNovelPath = function (novelPath) {
        var match = /book\/(lotm|coi)\/(webnovel|oldtl)/.exec(novelPath);
        var book = match &&
            BOOKS.find(function (b) { return b.slug === match[1] && b.translation === match[2]; });
        if (!book)
            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.NovelNotFound);
        return book;
    };
    LordOfTheMysteries.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var book, $, _a, author, summary, edition, chapters, seen;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        book = this.parseNovelPath(novelPath);
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.bookPage(book.slug)];
                    case 1:
                        $ = _a.apply(void 0, [_c.sent()]);
                        author = clean($('h2').first().text()).replace(/^By:\s*/i, '');
                        summary = clean($('p.whitespace-pre-line').first().text());
                        edition = book.translation === 'oldtl'
                            ? 'Old Translation edition.'
                            : book.slug === 'lotm'
                                ? 'Webnovel translation, with illustrations and notes.'
                                : '';
                        chapters = [];
                        seen = new Set();
                        $('a[href*="/read/"]').each(function (_, el) {
                            var href = $(el).attr('href') || '';
                            var row = /\/read\/(lotm|coi)\/(webnovel|oldtl)\/(\d+)\/?$/.exec(href);
                            if (!row || row[1] !== book.slug)
                                return;
                            var number = Number(row[3]);
                            // The "Select Source" dialog also links chapter 1 of each
                            // translation; only the real chapter rows carry a CHAPTER label.
                            var label = clean($(el).find('span').first().text());
                            if (label !== "CHAPTER ".concat(number) || seen.has(number))
                                return;
                            seen.add(number);
                            var title = clean($(el).find('span.font-bold').first().text());
                            var badge = clean($(el).find('span.badge').first().text());
                            chapters.push({
                                name: "Chapter ".concat(number) +
                                    (title ? ": ".concat(title) : '') +
                                    (badge ? " (".concat(badge, ")") : ''),
                                path: "read/".concat(book.slug, "/").concat(book.translation, "/").concat(number),
                                chapterNumber: number,
                            });
                        });
                        chapters.sort(function (a, b) { return (a.chapterNumber || 0) - (b.chapterNumber || 0); });
                        if (!chapters.length)
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent);
                        _b = {
                            name: book.name,
                            path: book.path
                        };
                        return [4 /*yield*/, this.coverFor(book)];
                    case 2: return [2 /*return*/, (_b.cover = _c.sent(),
                            _b.summary = [summary, edition].filter(Boolean).join('\n\n'),
                            _b.author = author || 'Cuttlefish That Loves Diving',
                            _b.status = novelStatus_1.NovelStatus.Completed,
                            _b.chapters = chapters,
                            _b)];
                }
            });
        });
    };
    LordOfTheMysteries.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var match, slug, translation, number, html, $, article, notes, content, escape_1;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        match = /read\/(lotm|coi)\/(webnovel|oldtl)\/(\d+)/.exec(chapterPath);
                        if (!match)
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.ChapterNotFound);
                        slug = match[1], translation = match[2], number = match[3];
                        if (slug === 'coi' && translation === 'oldtl')
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.ChapterNotFound);
                        return [4 /*yield*/, this.request("".concat(this.site, "/read/").concat(slug, "/").concat(translation, "/").concat(number, "/"))];
                    case 1: return [4 /*yield*/, (_a.sent()).text()];
                    case 2:
                        html = _a.sent();
                        $ = (0, cheerio_1.load)(html);
                        article = $('article.chapter-content').first();
                        if (!article.length)
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.ChapterNotFound);
                        // Site chrome that can appear inside the article, plus the
                        // chapter title (the reader shows its own) and footnote
                        // back-links.
                        article
                            .find('script, style, nav, button, dialog, form, select, input, ' +
                            'svg, iframe, h1, a.footnote-back')
                            .remove();
                        // The repeated volume cover at the top of every chapter.
                        article.find('figure').each(function (_, el) {
                            var img = $(el).find('img').first();
                            if ((img.attr('alt') || '') === 'Cover Image' ||
                                (img.attr('class') || '').includes('hidden-caption')) {
                                $(el).remove();
                            }
                        });
                        notes = [];
                        article.find('section#footnotes li').each(function (_, el) {
                            var text = clean($(el).text());
                            if (text)
                                notes.push(text);
                        });
                        article.find('section#footnotes').remove();
                        article.find('a.footnote-ref').each(function (_, el) {
                            $(el).replaceWith($(el).html() || '');
                        });
                        // Illustrations stay inline; make their addresses absolute.
                        article.find('img').each(function (_, el) {
                            var src = $(el).attr('src') || $(el).attr('data-src') || '';
                            var absolute = '';
                            try {
                                absolute = new URL(src, "".concat(_this.site, "/")).href;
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
                            if (alt && alt !== 'Cover Image')
                                $(el).attr('alt', alt);
                        });
                        // Figure captions become plain caption paragraphs; other links
                        // unwrap to their text.
                        article.find('figure').each(function (_, el) {
                            var caption = clean($(el).find('figcaption').first().text());
                            $(el).find('figcaption').remove();
                            if (caption) {
                                var paragraph = $('<p><em></em></p>');
                                paragraph.find('em').text(caption);
                                $(el).after(paragraph);
                            }
                        });
                        article.find('a').each(function (_, el) {
                            $(el).replaceWith($(el).html() || '');
                        });
                        // Drop styling attributes the reader does not need.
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
                        content = (article.html() || '').trim();
                        if (notes.length) {
                            escape_1 = function (text) {
                                return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
                            };
                            content +=
                                '\n<hr/><p><strong>Notes</strong></p>' +
                                    notes.map(function (note, i) { return "<p>[".concat(i + 1, "] ").concat(escape_1(note), "</p>"); }).join('\n');
                        }
                        if (clean(article.text()).length < 100)
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent);
                        return [2 /*return*/, content];
                }
            });
        });
    };
    LordOfTheMysteries.prototype.resolveUrl = function (path) {
        // Novel paths encode the translation (book/lotm/oldtl); the real
        // site page is book/lotm/.
        var novel = /book\/(lotm|coi)\/(webnovel|oldtl)/.exec(path);
        if (novel)
            return "".concat(this.site, "/book/").concat(novel[1], "/");
        var url = new URL(path, "".concat(this.site, "/"));
        if (url.origin !== this.site)
            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse);
        return url.href;
    };
    return LordOfTheMysteries;
}());
exports.default = new LordOfTheMysteries();
