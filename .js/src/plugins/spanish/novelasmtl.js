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
var SITE = 'https://www.sinacortadores.com';
var SITE_HOST = /^(?:www\.)?sinacortadores\.com$/i;
// Pages that list the novels of the blog. The first one is the full list, the
// others hold a few extra series that are missing from it.
var INDEX_PAGES = [
    '/p/tabla-de-contenido.html',
    '/p/webtoon-manhwa.html',
    '/p/novelas-chinas-mtl.html',
    '/p/novelas-fanfic-mtl.html',
];
var NOVEL_PATH = /^\/p\/[^/]+\.html$/i;
// Chapters are regular blog posts: /2024/10/slug.html
var CHAPTER_PATH = /^\/\d{4}\/\d{2}\/[^/]+\.html$/i;
// "Sinopsis:", "Sinopsis Completa:", "Sinopsis de la Novela:", "Synopsis :"
var SYNOPSIS_START = /^(?:leer\s+)?(?:sinopsis|synopsis)\b[^.]{0,30}$/i;
var DIVIDER = /^[\s\-–—_=*.]+$/;
var MIN_UNTITLED_SYNOPSIS = 80;
var CHAPTER_LIST_START = /^(?:todos los\s+vol[uú]menes|vol[uú]menes completos|all volumes)\s*:?$/i;
var NAVIGATION = /^[\s\-–—]*(?:anterior|[ií]ndice|siguiente|previous|next|index)(?:[\s\-–—]+(?:anterior|[ií]ndice|siguiente|previous|next|index))*[\s\-–—]*$/i;
var SHARE_REQUEST = /^\s*si realmente te gust[oó] la novela/i;
var NovelasMTLPlugin = /** @class */ (function () {
    function NovelasMTLPlugin() {
        this.id = 'novelasmtl';
        this.name = 'Novelas MTL';
        this.icon = 'src/es/novelasmtl/icon.png';
        this.site = SITE;
        this.version = '1.0.1';
        this.resolveUrl = function (path) { return new URL(path, SITE).href; };
    }
    /**
     * Reads a page (/p/...) or a post (/2024/10/...) through the blog's public
     * JSON feed, which carries the full content in a single small request and
     * is not throttled like the HTML pages. One retry after a pause when the
     * site answers 429.
     */
    NovelasMTLPlugin.prototype.getEntry = function (path) {
        return __awaiter(this, void 0, void 0, function () {
            var kind, url, response, wait_1, data, entry;
            var _a, _b, _c, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        kind = path.startsWith('/p/') ? 'pages' : 'posts';
                        url = "".concat(SITE, "/feeds/").concat(kind, "/default?alt=json&path=").concat(path);
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _e.sent();
                        if (!(response.status === 429)) return [3 /*break*/, 4];
                        wait_1 = Number(response.headers.get('retry-after'));
                        return [4 /*yield*/, new Promise(function (resolve) {
                                return setTimeout(resolve, Math.min(Math.max(wait_1 > 0 ? wait_1 * 1000 : 0, 2000), 10000));
                            })];
                    case 2:
                        _e.sent();
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 3:
                        response = _e.sent();
                        _e.label = 4;
                    case 4:
                        if (!response.ok) {
                            throw new Error("Novelas MTL: HTTP ".concat(response.status, "."));
                        }
                        return [4 /*yield*/, response.json()];
                    case 5:
                        data = _e.sent();
                        entry = (_b = (_a = data.feed) === null || _a === void 0 ? void 0 : _a.entry) === null || _b === void 0 ? void 0 : _b[0];
                        if (!((_c = entry === null || entry === void 0 ? void 0 : entry.content) === null || _c === void 0 ? void 0 : _c.$t)) {
                            throw new Error('Novelas MTL: la página no existe o está vacía.');
                        }
                        return [2 /*return*/, { title: ((_d = entry.title) === null || _d === void 0 ? void 0 : _d.$t) || '', html: entry.content.$t }];
                }
            });
        });
    };
    NovelasMTLPlugin.prototype.getBody = function (path) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, title, html, $;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, this.getEntry(path)];
                    case 1:
                        _a = _b.sent(), title = _a.title, html = _a.html;
                        $ = (0, cheerio_1.load)("<div class=\"post-body\">".concat(html, "</div>"));
                        return [2 /*return*/, { $: $, title: title, body: $('.post-body').first() }];
                }
            });
        });
    };
    NovelasMTLPlugin.prototype.cleanText = function (text) {
        return text.replace(/\s+/g, ' ').trim();
    };
    /** Site-relative path of a link on this blog, or undefined. */
    NovelasMTLPlugin.prototype.sitePath = function (href) {
        if (!href)
            return undefined;
        try {
            var url = new URL(href, SITE);
            return SITE_HOST.test(url.hostname) ? url.pathname : undefined;
        }
        catch (_a) {
            return undefined;
        }
    };
    /** Blogger serves thumbnails; ask for a size that suits a cover. */
    NovelasMTLPlugin.prototype.bigCover = function (src) {
        if (!src)
            return undefined;
        return src.replace(/\/(?:w\d+-h\d+[^/]*|s\d+[^/]*)\/([^/]+)$/, '/s400/$1');
    };
    NovelasMTLPlugin.prototype.catalogue = function () {
        return __awaiter(this, void 0, void 0, function () {
            var pages, failure, _i, INDEX_PAGES_1, page, _a, _b, error_1, novels, _loop_1, _c, pages_1, $;
            var _this = this;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        pages = [];
                        _i = 0, INDEX_PAGES_1 = INDEX_PAGES;
                        _d.label = 1;
                    case 1:
                        if (!(_i < INDEX_PAGES_1.length)) return [3 /*break*/, 6];
                        page = INDEX_PAGES_1[_i];
                        _d.label = 2;
                    case 2:
                        _d.trys.push([2, 4, , 5]);
                        _b = (_a = pages).push;
                        return [4 /*yield*/, this.getBody(page)];
                    case 3:
                        _b.apply(_a, [(_d.sent()).$]);
                        return [3 /*break*/, 5];
                    case 4:
                        error_1 = _d.sent();
                        failure = failure || error_1;
                        return [3 /*break*/, 5];
                    case 5:
                        _i++;
                        return [3 /*break*/, 1];
                    case 6:
                        if (!pages.length) {
                            throw failure instanceof Error
                                ? failure
                                : new Error('Novelas MTL: no se pudo cargar el catálogo.');
                        }
                        novels = new Map();
                        _loop_1 = function ($) {
                            $('.post-body a[href]').each(function (_, el) {
                                var link = $(el);
                                var path = _this.sitePath(link.attr('href'));
                                if (!path || !NOVEL_PATH.test(path))
                                    return;
                                var name = _this.cleanText(link.text());
                                var cover = link.find('img[src]').first().attr('src');
                                var known = novels.get(path);
                                if (known) {
                                    if (!known.cover && cover) {
                                        known.cover = _this.bigCover(cover);
                                    }
                                    if (!known.name && name)
                                        known.name = name;
                                    return;
                                }
                                novels.set(path, {
                                    name: name,
                                    path: path,
                                    cover: cover ? _this.bigCover(cover) : undefined,
                                });
                            });
                        };
                        for (_c = 0, pages_1 = pages; _c < pages_1.length; _c++) {
                            $ = pages_1[_c];
                            _loop_1($);
                        }
                        return [2 /*return*/, Array.from(novels.values()).filter(function (novel) { return novel.name; })];
                }
            });
        });
    };
    NovelasMTLPlugin.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                // The catalogue is a handful of pages without pagination.
                if (pageNo > 1)
                    return [2 /*return*/, []];
                return [2 /*return*/, this.catalogue()];
            });
        });
    };
    NovelasMTLPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var tokens, novels;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        tokens = searchTerm.toLowerCase().split(/\s+/).filter(Boolean);
                        if (!tokens.length || pageNo > 1)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, this.catalogue()];
                    case 1:
                        novels = _a.sent();
                        return [2 /*return*/, novels.filter(function (novel) {
                                var name = novel.name.toLowerCase();
                                return tokens.every(function (token) { return name.includes(token); });
                            })];
                }
            });
        });
    };
    NovelasMTLPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, $, title, body, name, chapters, seen, moved, lines, listAt, firstLabel_1, synopsisAt, intro, summary, cover;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, this.getBody(novelPath)];
                    case 1:
                        _a = _b.sent(), $ = _a.$, title = _a.title, body = _a.body;
                        body.find('script, style, ins, iframe, .adsbygoogle').remove();
                        name = this.cleanText(title).replace(/\s+Espa[nñ]ol$/i, '') || 'Sin título';
                        chapters = [];
                        seen = new Set();
                        body.find('a[href]').each(function (_, el) {
                            var _a;
                            var link = $(el);
                            var path = _this.sitePath(link.attr('href'));
                            if (!path || !CHAPTER_PATH.test(path) || seen.has(path))
                                return;
                            // "Título (Novela) Capítulo 1" -> "Capítulo 1"
                            var label = _this.cleanText(link.text())
                                .replace(/^.*?\(novela\)\s*/i, '')
                                .replace(/[\s\-–&,]+$/, '');
                            if (!label)
                                return;
                            seen.add(path);
                            var number = (_a = /\d+(?:\.\d+)?/.exec(label)) === null || _a === void 0 ? void 0 : _a[0];
                            var chapterName = label;
                            if (/^[\d\s\-–.,&]+$/.test(label)) {
                                chapterName = "".concat(/\d\s*[-–,&]\s*\d/.test(label) ? 'Capítulos' : 'Capítulo', " ").concat(label);
                            }
                            else if (/^\d/.test(label)) {
                                chapterName = "Cap\u00EDtulo ".concat(label);
                            }
                            chapters.push({
                                name: chapterName,
                                path: path,
                                chapterNumber: number ? Number(number) : undefined,
                            });
                        });
                        if (!chapters.length) {
                            moved = body
                                .find('a[href]')
                                .toArray()
                                .map(function (a) {
                                try {
                                    return new URL($(a).attr('href') || '', SITE).hostname;
                                }
                                catch (_a) {
                                    return '';
                                }
                            })
                                .find(function (host) {
                                return host && !SITE_HOST.test(host) && !/google|blogger/i.test(host);
                            });
                            throw new Error(moved
                                ? "Novelas MTL: los cap\u00EDtulos de esta novela ahora est\u00E1n en ".concat(moved, ".")
                                : 'Novelas MTL: esta novela no tiene capítulos disponibles.');
                        }
                        lines = (0, cheerio_1.load)((body.html() || '').replace(/<br\s*\/?>|<\/(?:div|p)>/gi, '\n'))
                            .text()
                            .split('\n')
                            .map(function (line) { return _this.cleanText(line); })
                            .filter(Boolean);
                        listAt = lines.findIndex(function (line) { return CHAPTER_LIST_START.test(line); });
                        if (listAt < 0) {
                            firstLabel_1 = this.cleanText($("a[href$=\"".concat(chapters[0].path, "\"]")).first().text());
                            listAt = firstLabel_1
                                ? lines.findIndex(function (line) { return line.startsWith(firstLabel_1); })
                                : -1;
                        }
                        synopsisAt = lines.findIndex(function (line) { return SYNOPSIS_START.test(line); });
                        intro = lines.slice(0, listAt >= 0 ? listAt : undefined);
                        summary = (synopsisAt >= 0
                            ? lines.slice(synopsisAt + 1, listAt > synopsisAt ? listAt : undefined)
                            : intro.filter(function (line) { return line.length >= MIN_UNTITLED_SYNOPSIS; }))
                            .filter(function (line) { return !DIVIDER.test(line); })
                            .join('\n\n');
                        cover = body.find('img[src]').first().attr('src');
                        return [2 /*return*/, {
                                path: novelPath,
                                name: name,
                                cover: this.bigCover(cover),
                                summary: summary || undefined,
                                chapters: chapters,
                            }];
                }
            });
        });
    };
    NovelasMTLPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, $, body, chapter;
            var _this = this;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, this.getBody(chapterPath)];
                    case 1:
                        _a = _c.sent(), $ = _a.$, body = _a.body;
                        body.find('script, style, ins, iframe, noscript, .adsbygoogle').remove();
                        // Cover banner at the top of every post.
                        body.find('img').each(function (_, img) {
                            var holder = $(img).closest('.separator, a');
                            (holder.length ? holder : $(img)).remove();
                        });
                        // "Anterior - Índice - Siguiente" and the closing share request.
                        body.find('div, p, span').each(function (_, el) {
                            if ($(el).children('div, p').length)
                                return;
                            var text = _this.cleanText($(el).text());
                            if (text && (NAVIGATION.test(text) || SHARE_REQUEST.test(text))) {
                                $(el).remove();
                            }
                        });
                        chapter = ((_b = body.html()) === null || _b === void 0 ? void 0 : _b.trim()) || '';
                        if (this.cleanText((0, cheerio_1.load)(chapter).text()).length < 100) {
                            throw new Error('Novelas MTL: no se encontró el texto del capítulo.');
                        }
                        return [2 /*return*/, chapter];
                }
            });
        });
    };
    return NovelasMTLPlugin;
}());
exports.default = new NovelasMTLPlugin();
