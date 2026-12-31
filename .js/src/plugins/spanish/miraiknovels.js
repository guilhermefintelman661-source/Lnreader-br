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
var cheerio_1 = require("cheerio");
var novelStatus_1 = require("@libs/novelStatus");
var PAGE_SIZE = 20;
var SEARCH_PAGE_SIZE = 100;
// WordPress categories used by the site.
var CATEGORY_LIGHT_NOVEL = 28;
var CATEGORY_WEB_NOVEL = 13;
// Only some novels can be read on the site; the others are PDF/EPUB downloads.
// Searching the post content for the chapter URLs finds the readable ones.
var READABLE_MARKER = 'capitulo-online';
// "Atelier Tanaka Novela ligera en Español", "Arioto - Novela Ligera +18 en Español"
var TITLE_SUFFIX = /\s*[-–—]?\s*Novela(?:\s+(?:ligera|web))?(?:\s*\+\s*18)?\s+en\s+espa[ñn]ol\s*$/i;
var SITE_NAME_SUFFIX = /\s*[-–—|]\s*MiraiK\s*$/i;
var MiraiKNovelsPlugin = /** @class */ (function () {
    function MiraiKNovelsPlugin() {
        var _this = this;
        this.id = 'miraiknovels';
        this.name = 'MiraiK Novels';
        this.icon = 'src/es/miraiknovels/icon.png';
        this.site = 'https://miraik.nextnovels.com';
        this.version = '1.0.1';
        this.filters = {
            type: {
                label: 'Tipo',
                value: 'all',
                options: [
                    { label: 'Todas', value: 'all' },
                    { label: 'Novela ligera', value: String(CATEGORY_LIGHT_NOVEL) },
                    { label: 'Novela web', value: String(CATEGORY_WEB_NOVEL) },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            order: {
                label: 'Ordenar por',
                value: 'modified',
                options: [
                    { label: 'Última actualización', value: 'modified' },
                    { label: 'Más recientes', value: 'date' },
                    { label: 'A-Z', value: 'title' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
        };
        this.resolveUrl = function (path) { return new URL(path, _this.site).href; };
    }
    MiraiKNovelsPlugin.prototype.request = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _a.sent();
                        if (!response.ok) {
                            throw Object.assign(new Error("MiraiK Novels: HTTP ".concat(response.status, ".")), {
                                status: response.status,
                            });
                        }
                        return [2 /*return*/, response];
                }
            });
        });
    };
    MiraiKNovelsPlugin.prototype.cleanText = function (text) {
        return text.replace(/\s+/g, ' ').trim();
    };
    MiraiKNovelsPlugin.prototype.decode = function (html) {
        return this.cleanText((0, cheerio_1.load)("<p>".concat(html, "</p>")).text());
    };
    MiraiKNovelsPlugin.prototype.cleanTitle = function (title) {
        return (this.decode(title)
            .replace(SITE_NAME_SUFFIX, '')
            .replace(TITLE_SUFFIX, '')
            .trim() || title);
    };
    MiraiKNovelsPlugin.prototype.toPath = function (url) {
        return new URL(url, this.site).pathname;
    };
    /**
     * Chapter links are normalised to `/capitulo-online/<slug>/`: some lists
     * carry tracking parameters, a missing or doubled trailing slash or a
     * mistyped folder ("/capitulo.../slug").
     */
    MiraiKNovelsPlugin.prototype.chapterPath = function (href) {
        if (!href)
            return undefined;
        var url;
        try {
            url = new URL(href, this.site);
        }
        catch (_a) {
            return undefined;
        }
        if (url.origin !== this.site)
            return undefined;
        var segments = url.pathname.split('/').filter(Boolean);
        return segments.length > 1 && segments[0].startsWith('capitulo')
            ? "/".concat(READABLE_MARKER, "/").concat(segments[segments.length - 1], "/")
            : undefined;
    };
    MiraiKNovelsPlugin.prototype.toNovelItems = function (posts) {
        var _this = this;
        return posts.map(function (post) {
            var _a, _b, _c, _d, _e;
            var media = (_b = (_a = post._embedded) === null || _a === void 0 ? void 0 : _a['wp:featuredmedia']) === null || _b === void 0 ? void 0 : _b[0];
            return {
                name: _this.cleanTitle(post.title.rendered),
                path: _this.toPath(post.link),
                cover: ((_e = (_d = (_c = media === null || media === void 0 ? void 0 : media.media_details) === null || _c === void 0 ? void 0 : _c.sizes) === null || _d === void 0 ? void 0 : _d.medium) === null || _e === void 0 ? void 0 : _e.source_url) || (media === null || media === void 0 ? void 0 : media.source_url),
            };
        });
    };
    /** Lists novel posts that have chapters on the site (WordPress REST API). */
    MiraiKNovelsPlugin.prototype.listNovels = function (query) {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)("".concat(this.site, "/wp-json/wp/v2/posts?").concat(query, "&_embed=wp:featuredmedia&_fields=id,link,title,_links,_embedded"))];
                    case 1:
                        response = _a.sent();
                        // WordPress answers 400 for a page number past the last one.
                        if (response.status === 400)
                            return [2 /*return*/, []];
                        if (!response.ok) {
                            throw new Error("MiraiK Novels: HTTP ".concat(response.status, "."));
                        }
                        return [2 /*return*/, response.json()];
                }
            });
        });
    };
    MiraiKNovelsPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var type, order, categories, orderby, direction, posts;
            var _c, _d;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        type = (_c = filters === null || filters === void 0 ? void 0 : filters.type) === null || _c === void 0 ? void 0 : _c.value;
                        order = showLatestNovels ? 'modified' : (_d = filters === null || filters === void 0 ? void 0 : filters.order) === null || _d === void 0 ? void 0 : _d.value;
                        categories = type && type !== 'all'
                            ? type
                            : "".concat(CATEGORY_LIGHT_NOVEL, ",").concat(CATEGORY_WEB_NOVEL);
                        orderby = order || 'modified';
                        direction = orderby === 'title' ? 'asc' : 'desc';
                        return [4 /*yield*/, this.listNovels("categories=".concat(categories, "&search=").concat(READABLE_MARKER, "&per_page=").concat(PAGE_SIZE, "&page=").concat(pageNo, "&orderby=").concat(orderby, "&order=").concat(direction))];
                    case 1:
                        posts = _e.sent();
                        return [2 /*return*/, this.toNovelItems(posts)];
                }
            });
        });
    };
    MiraiKNovelsPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a, content, name, cover, modules, afterLabel, statusText, status, genres, synopsis, summary, details, detail, author, artist, chapters, seen, readingTabs, volumes;
            var _this = this;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.request(this.resolveUrl(novelPath))];
                    case 1: return [4 /*yield*/, (_d.sent()).text()];
                    case 2:
                        $ = _a.apply(void 0, [_d.sent()]);
                        content = $('article .entry-content').first();
                        name = this.cleanTitle($('meta[property="og:title"]').attr('content') || $('title').text()) || 'Sin título';
                        cover = $('meta[property="og:image"]').attr('content') ||
                            content.find('.et_pb_image_0 img').first().attr('data-src');
                        modules = content.find('.et_pb_text_inner').toArray();
                        afterLabel = function (label) {
                            var index = modules.findIndex(function (el) {
                                return label.test(_this.cleanText($(el).text()));
                            });
                            return index >= 0 ? $(modules[index + 1]) : undefined;
                        };
                        statusText = this.cleanText(((_b = afterLabel(/^Estado\s*:?\s*$/i)) === null || _b === void 0 ? void 0 : _b.text()) || '');
                        status = novelStatus_1.NovelStatus.Unknown;
                        if (/abandon|cancel|dropped/i.test(statusText)) {
                            status = novelStatus_1.NovelStatus.Cancelled;
                        }
                        else if (/paus|hiato|hiatus/i.test(statusText)) {
                            status = novelStatus_1.NovelStatus.OnHiatus;
                        }
                        else if (/finaliz|complet|terminad/i.test(statusText)) {
                            status = novelStatus_1.NovelStatus.Completed;
                        }
                        else if (/progreso|curso/i.test(statusText)) {
                            status = novelStatus_1.NovelStatus.Ongoing;
                        }
                        genres = (_c = afterLabel(/^G[ée]neros\s*:?\s*$/i)) === null || _c === void 0 ? void 0 : _c.find('a').map(function (_, a) { return _this.cleanText($(a).text()); }).get().filter(Boolean).join(', ');
                        synopsis = afterLabel(/^Sin[óo]psis$/i);
                        summary = synopsis
                            ? synopsis
                                .find('p, li')
                                .map(function (_, el) { return _this.cleanText($(el).text()); })
                                .get()
                                .filter(Boolean)
                                .join('\n\n') || this.cleanText(synopsis.text())
                            : undefined;
                        details = content
                            .find('.et_pb_tab_content')
                            .toArray()
                            .map(function (el) {
                            return ($(el).html() || '')
                                .replace(/<\/p>|<br\s*\/?>/gi, '\n')
                                .replace(/<[^>]+>/g, '');
                        })
                            .join('\n');
                        detail = function (label) { var _a; return _this.decode(((_a = label.exec(details)) === null || _a === void 0 ? void 0 : _a[1]) || '') || undefined; };
                        author = detail(/^\s*Autor(?:es)?\s*:\s*(.+)$/im);
                        artist = detail(/^\s*Ilustrador(?:es)?\s*:\s*(.+)$/im);
                        chapters = [];
                        seen = new Set();
                        readingTabs = content
                            .find('.et_pb_tabs')
                            .filter(function (_, el) { return $(el).find('a[href*="/capitulo"]').length > 0; })
                            .first();
                        volumes = readingTabs
                            .find('.et_pb_tabs_controls li')
                            .map(function (_, li) { return _this.cleanText($(li).text()); })
                            .get();
                        readingTabs.find('.et_pb_all_tabs > .et_pb_tab').each(function (index, pane) {
                            $(pane)
                                .find('a[href*="/capitulo"]')
                                .each(function (_, link) {
                                var path = _this.chapterPath($(link).attr('href'));
                                if (!path || seen.has(path))
                                    return;
                                seen.add(path);
                                var title = _this.cleanText($(link).text()) ||
                                    decodeURIComponent(path.split('/').filter(Boolean).pop() || '');
                                var volume = volumes.length > 1 ? volumes[index] : '';
                                chapters.push({
                                    name: volume ? "".concat(volume, " - ").concat(title) : title,
                                    path: path,
                                });
                            });
                        });
                        if (!chapters.length) {
                            throw new Error('MiraiK Novels: esta novela no tiene capítulos para leer en línea (el sitio solo ofrece descargas o enlaces externos).');
                        }
                        return [2 /*return*/, {
                                path: novelPath,
                                name: name,
                                cover: cover,
                                author: author,
                                artist: artist,
                                genres: genres || undefined,
                                status: status,
                                summary: summary,
                                chapters: chapters,
                            }];
                }
            });
        });
    };
    MiraiKNovelsPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a, section, modules, body, chapter, root, _i, body_1, el, html;
            var _this = this;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.request(this.resolveUrl(chapterPath))];
                    case 1: return [4 /*yield*/, (_c.sent()).text()];
                    case 2:
                        $ = _a.apply(void 0, [_c.sent()]);
                        section = $('article .entry-content .et_pb_section').first();
                        modules = section.find('.et_pb_text_inner').toArray();
                        body = modules.length > 1 ? modules.slice(1) : modules;
                        chapter = (0, cheerio_1.load)('<div></div>');
                        root = chapter('div');
                        for (_i = 0, body_1 = body; _i < body_1.length; _i++) {
                            el = body_1[_i];
                            root.append($(el).clone());
                        }
                        root.find('script, style, noscript, iframe, form').remove();
                        root.find('img').each(function (_, img) {
                            var image = chapter(img);
                            var lazy = image.attr('data-src');
                            if (lazy)
                                image.attr('src', lazy);
                            // Use the original upload instead of the generated "-201x300" thumbnail.
                            var src = image.attr('src');
                            if (src && /^https?:/.test(src)) {
                                image.attr('src', src.replace(/-\d+x\d+(\.\w+)$/, '$1'));
                            }
                        });
                        // Footnote markers link to anchors that do not exist in the app: unwrap
                        // the links but keep their contents (text, formatting and linked images).
                        root.find('a').each(function (_, link) {
                            chapter(link).replaceWith(chapter(link).contents());
                        });
                        root.find('*').each(function (_, el) {
                            var element = chapter(el);
                            var keep = element.is('img') ? ['src', 'alt'] : [];
                            for (var _i = 0, _a = Object.keys(el.attribs || {}); _i < _a.length; _i++) {
                                var attr = _a[_i];
                                if (!keep.includes(attr))
                                    element.removeAttr(attr);
                            }
                        });
                        root.find('p').each(function (_, p) {
                            var paragraph = chapter(p);
                            if (!_this.cleanText(paragraph.text()) && !paragraph.find('img').length) {
                                paragraph.remove();
                            }
                        });
                        html = ((_b = root.html()) === null || _b === void 0 ? void 0 : _b.trim()) || '';
                        if (this.cleanText((0, cheerio_1.load)(html).text()).length < 100) {
                            throw new Error('MiraiK Novels: no se encontró el texto del capítulo.');
                        }
                        return [2 /*return*/, html];
                }
            });
        });
    };
    MiraiKNovelsPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var term, categories, found, readable, posts, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        term = searchTerm.trim();
                        if (!term)
                            return [2 /*return*/, []];
                        categories = "".concat(CATEGORY_LIGHT_NOVEL, ",").concat(CATEGORY_WEB_NOVEL);
                        return [4 /*yield*/, this.listNovels("categories=".concat(categories, "&search=").concat(encodeURIComponent(term), "&per_page=").concat(SEARCH_PAGE_SIZE, "&page=").concat(pageNo))];
                    case 1:
                        found = _b.sent();
                        _b.label = 2;
                    case 2:
                        _b.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, this.listNovels("categories=".concat(categories, "&search=").concat(READABLE_MARKER, "&per_page=").concat(SEARCH_PAGE_SIZE))];
                    case 3:
                        posts = _b.sent();
                        readable = new Set(posts.map(function (post) { return post.link; }));
                        return [3 /*break*/, 5];
                    case 4:
                        _a = _b.sent();
                        readable = undefined;
                        return [3 /*break*/, 5];
                    case 5: return [2 /*return*/, this.toNovelItems(readable ? found.filter(function (post) { return readable.has(post.link); }) : found)];
                }
            });
        });
    };
    return MiraiKNovelsPlugin;
}());
exports.default = new MiraiKNovelsPlugin();
