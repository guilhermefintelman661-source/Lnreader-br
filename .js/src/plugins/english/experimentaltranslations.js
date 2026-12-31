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
var cheerio_1 = require("cheerio");
/** Pages of the site menu that are not novels. */
var NON_NOVEL_SLUGS = ['ongoing', 'finished', 'oneshots', 'about', 'contact'];
/** Matches `/YYYY/MM/DD/slug/`, the permalink form of every chapter post. */
var POST_PATH = /^\/(\d{4})\/(\d{2})\/(\d{2})\/([^/]+)\/$/;
/**
 * Experimental Translations (experimentaltranslations.com) is a WordPress.com
 * translation blog. Its theme has no stable markup, so this plugin reads the
 * public WordPress.com REST API that the site advertises in its `Link` header
 * (`public-api.wordpress.com/wp/v2/sites/<site>`):
 *
 * - A novel is a WordPress page whose body holds the synopsis and a table of
 *   contents (a few older series are dated posts with the same layout). The
 *   `Finished` and `Oneshots` pages list the series that are not pages.
 * - Chapters are dated posts, listed in order by the novel's table of
 *   contents. A oneshot has no table of contents and is its own only chapter.
 * - The site has no search, so search filters the (few) novel titles.
 */
var ExperimentalTranslationsPlugin = /** @class */ (function () {
    function ExperimentalTranslationsPlugin() {
        var _this = this;
        this.id = 'experimentaltranslations';
        this.name = 'Experimental Translations';
        this.icon = 'src/en/experimentaltranslations/icon.png';
        this.site = 'https://experimentaltranslations.com';
        this.version = '1.0.1';
        this.filters = undefined;
        this.api = 'https://public-api.wordpress.com/wp/v2/sites/experimentaltranslations.com';
        this.resolveUrl = function (path) { return _this.site + _this.toPath(path); };
    }
    ExperimentalTranslationsPlugin.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                // The whole catalogue is returned on the first page.
                if (pageNo > 1) {
                    return [2 /*return*/, []];
                }
                return [2 /*return*/, this.listNovels('')];
            });
        });
    };
    ExperimentalTranslationsPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                if (pageNo > 1) {
                    return [2 /*return*/, []];
                }
                return [2 /*return*/, this.listNovels(searchTerm)];
            });
        });
    };
    ExperimentalTranslationsPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var entry, path, name, novel, $, root, synopsis, header, finished;
            var _this = this;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, this.findEntry(novelPath)];
                    case 1:
                        entry = _c.sent();
                        if (!entry) {
                            throw new Error("Experimental Translations: no novel at ".concat(novelPath));
                        }
                        path = this.toPath(entry.link);
                        name = this.decode(entry.title.rendered);
                        novel = {
                            path: path,
                            name: name,
                            chapters: [],
                        };
                        $ = (0, cheerio_1.load)("<div id=\"novel\">".concat((_a = entry.content) === null || _a === void 0 ? void 0 : _a.rendered, "</div>"));
                        root = $('#novel');
                        synopsis = [];
                        header = true;
                        root.children().each(function (_, el) {
                            var node = $(el);
                            if (!header) {
                                return;
                            }
                            if (/^h[1-6]$/i.test(el.tagName || '')) {
                                if (/table of contents|contents/i.test(node.text())) {
                                    header = false;
                                }
                                return;
                            }
                            if (el.tagName !== 'p' && el.tagName !== 'blockquote') {
                                return;
                            }
                            node.find('br').replaceWith('\n');
                            var text = node.text().trim();
                            if (!text || /^[―\-–—\s]+$/.test(text)) {
                                return;
                            }
                            var author = text.match(/^By:\s*([^\n]+)/i);
                            if (author) {
                                novel.author = _this.normalizeText(author[1]);
                                return;
                            }
                            // The raw-source link paragraph is not part of the synopsis.
                            if (!text.replace(/https?:\/\/\S+/g, '').trim()) {
                                return;
                            }
                            synopsis.push(text.replace(/[ \t]*\n[ \t]*/g, '\n'));
                        });
                        return [4 /*yield*/, this.finishedPaths()];
                    case 2:
                        finished = _c.sent();
                        novel.status = finished.has(path)
                            ? novelStatus_1.NovelStatus.Completed
                            : novelStatus_1.NovelStatus.Unknown;
                        novel.chapters = this.parseToc(((_b = entry.content) === null || _b === void 0 ? void 0 : _b.rendered) || '').map(function (link, index) { return ({
                            name: link.title,
                            path: link.path,
                            releaseTime: _this.dateOfPath(link.path),
                            chapterNumber: index + 1,
                        }); });
                        if (novel.chapters.length > 0) {
                            if (synopsis.length > 0) {
                                novel.summary = synopsis.join('\n\n');
                            }
                        }
                        else if (POST_PATH.test(path)) {
                            // A oneshot has no table of contents and no synopsis (its opening note
                            // is part of the chapter): the post itself is the only chapter.
                            novel.chapters = [
                                {
                                    name: name,
                                    path: path,
                                    releaseTime: entry.date,
                                    chapterNumber: 1,
                                },
                            ];
                        }
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    ExperimentalTranslationsPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var entry, html, $, root, first;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, this.findEntry(chapterPath, 'posts')];
                    case 1:
                        entry = _b.sent();
                        html = ((_a = entry === null || entry === void 0 ? void 0 : entry.content) === null || _a === void 0 ? void 0 : _a.rendered) || '';
                        if (!entry || !html.trim()) {
                            throw new Error("Experimental Translations: no chapter text at ".concat(chapterPath));
                        }
                        $ = (0, cheerio_1.load)("<div id=\"chapter\">".concat(html, "</div>"));
                        root = $('#chapter');
                        root.find('script, style, .sharedaddy, .jp-relatedposts').remove();
                        first = root.children().first();
                        if (first.is('p') &&
                            first.find('a').length > 0 &&
                            !first
                                .text()
                                .replace(/https?:\/\/\S+/g, '')
                                .trim()) {
                            first.remove();
                        }
                        return [2 /*return*/, root.html() || ''];
                }
            });
        });
    };
    /**
     * Every novel: the site's pages that are not menu/utility pages, followed by
     * the series from the `Finished` and `Oneshots` pages that are plain posts.
     */
    ExperimentalTranslationsPlugin.prototype.listNovels = function (searchTerm) {
        return __awaiter(this, void 0, void 0, function () {
            var pages, novels, seen, add, _i, pages_1, page, _a, _b, link, needle;
            var _this = this;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, this.fetchList('/pages?per_page=100&orderby=date&order=desc&_fields=id,slug,link,title')];
                    case 1:
                        pages = _c.sent();
                        novels = [];
                        seen = new Set();
                        add = function (name, path) {
                            if (name && !seen.has(path)) {
                                seen.add(path);
                                novels.push({ name: name, path: path });
                            }
                        };
                        for (_i = 0, pages_1 = pages; _i < pages_1.length; _i++) {
                            page = pages_1[_i];
                            if (NON_NOVEL_SLUGS.indexOf(page.slug) === -1 &&
                                !/-images$/.test(page.slug)) {
                                add(this.decode(page.title.rendered), this.toPath(page.link));
                            }
                        }
                        _a = 0;
                        return [4 /*yield*/, this.seriesLinks()];
                    case 2:
                        _b = _c.sent();
                        _c.label = 3;
                    case 3:
                        if (!(_a < _b.length)) return [3 /*break*/, 5];
                        link = _b[_a];
                        add(link.title, link.path);
                        _c.label = 4;
                    case 4:
                        _a++;
                        return [3 /*break*/, 3];
                    case 5:
                        needle = this.searchKey(searchTerm);
                        return [2 /*return*/, novels.filter(function (novel) { return _this.searchKey(novel.name).indexOf(needle) !== -1; })];
                }
            });
        });
    };
    /** Series linked from the `Finished` and `Oneshots` pages. */
    ExperimentalTranslationsPlugin.prototype.seriesLinks = function () {
        return __awaiter(this, void 0, void 0, function () {
            var pages, links, _loop_1, _i, pages_2, page;
            var _this = this;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, this.fetchList('/pages?slug=finished,oneshots&_fields=id,slug,link,title,content')];
                    case 1:
                        pages = _b.sent();
                        links = [];
                        _loop_1 = function (page) {
                            var $ = (0, cheerio_1.load)("<div id=\"list\">".concat((_a = page.content) === null || _a === void 0 ? void 0 : _a.rendered, "</div>"));
                            $('#list a').each(function (_, el) {
                                var path = _this.sitePath($(el).attr('href') || '');
                                var title = _this.normalizeText($(el).text());
                                if (path && title) {
                                    links.push({ title: title, path: path });
                                }
                            });
                        };
                        for (_i = 0, pages_2 = pages; _i < pages_2.length; _i++) {
                            page = pages_2[_i];
                            _loop_1(page);
                        }
                        return [2 /*return*/, links];
                }
            });
        });
    };
    ExperimentalTranslationsPlugin.prototype.finishedPaths = function () {
        return __awaiter(this, void 0, void 0, function () {
            var pages, paths, $;
            var _this = this;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, this.fetchList('/pages?slug=finished&_fields=id,slug,link,title,content')];
                    case 1:
                        pages = _c.sent();
                        paths = new Set();
                        $ = (0, cheerio_1.load)("<div id=\"list\">".concat(((_b = (_a = pages[0]) === null || _a === void 0 ? void 0 : _a.content) === null || _b === void 0 ? void 0 : _b.rendered) || '', "</div>"));
                        $('#list a').each(function (_, el) {
                            var path = _this.sitePath($(el).attr('href') || '');
                            if (path) {
                                paths.add(path);
                            }
                        });
                        return [2 /*return*/, paths];
                }
            });
        });
    };
    /** Chapter links of a table of contents, in site order. */
    ExperimentalTranslationsPlugin.prototype.parseToc = function (html) {
        var _this = this;
        var $ = (0, cheerio_1.load)("<div id=\"toc\">".concat(html, "</div>"));
        var links = [];
        var seen = new Set();
        $('#toc a').each(function (_, el) {
            var link = $(el);
            var path = _this.sitePath(link.attr('href') || '');
            var title = _this.normalizeText(link.text());
            var post = path.match(POST_PATH);
            // Image galleries are attachment pages or "…-images" posts, not text.
            if (!post || !title || /-images$/.test(post[4]) || seen.has(path)) {
                return;
            }
            seen.add(path);
            links.push({ title: title, path: path });
        });
        return links;
    };
    /** The page or post that lives at `path`. */
    ExperimentalTranslationsPlugin.prototype.findEntry = function (path, kind) {
        return __awaiter(this, void 0, void 0, function () {
            var wanted, slug, fields, kinds, _i, kinds_1, type, found, entry;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        wanted = this.toPath(path);
                        slug = wanted.split('/').filter(Boolean).pop() || '';
                        fields = '&_fields=id,slug,link,date,title,content';
                        kinds = kind ? [kind] : ['pages', 'posts'];
                        _i = 0, kinds_1 = kinds;
                        _a.label = 1;
                    case 1:
                        if (!(_i < kinds_1.length)) return [3 /*break*/, 4];
                        type = kinds_1[_i];
                        return [4 /*yield*/, this.fetchList("/".concat(type, "?slug=").concat(slug).concat(fields))];
                    case 2:
                        found = _a.sent();
                        entry = found.find(function (item) { return _this.toPath(item.link) === wanted; }) || found[0];
                        if (entry) {
                            return [2 /*return*/, entry];
                        }
                        _a.label = 3;
                    case 3:
                        _i++;
                        return [3 /*break*/, 1];
                    case 4: return [2 /*return*/, undefined];
                }
            });
        });
    };
    /** Fetch a REST collection; WordPress answers 400/404 for a missing page. */
    ExperimentalTranslationsPlugin.prototype.fetchList = function (route) {
        return __awaiter(this, void 0, void 0, function () {
            var url, res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        url = this.api + route;
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        res = _a.sent();
                        if (res.status === 400 || res.status === 404) {
                            return [2 /*return*/, []];
                        }
                        if (!res.ok) {
                            // Carry the status so tooling can tell a refused/blocked request
                            // (403/503) apart from a genuine parsing failure.
                            throw Object.assign(new Error("HTTP ".concat(res.status, " while fetching ").concat(url)), { status: res.status });
                        }
                        return [2 /*return*/, res.json()];
                }
            });
        });
    };
    /**
     * Site-relative path with a trailing slash for a link on this site (either
     * the custom domain or the original `.wordpress.com` address), or an empty
     * string for any other host.
     */
    ExperimentalTranslationsPlugin.prototype.sitePath = function (href) {
        var raw = href.trim();
        if (/^https?:\/\//i.test(raw) && !this.isSiteUrl(raw)) {
            return '';
        }
        return this.toPath(raw);
    };
    ExperimentalTranslationsPlugin.prototype.isSiteUrl = function (url) {
        return /^https?:\/\/(?:www\.)?experimentaltranslations\.(?:com|wordpress\.com)(?:[/?#]|$)/i.test(url);
    };
    /** Site-relative path with a trailing slash, e.g. `/2020/12/25/slug/`. */
    ExperimentalTranslationsPlugin.prototype.toPath = function (href) {
        var raw = href.trim();
        var sameSite = raw.match(/^https?:\/\/(?:www\.)?experimentaltranslations\.(?:com|wordpress\.com)(\/.*)?$/i);
        var clean = (sameSite ? sameSite[1] || '/' : raw).split(/[?#]/)[0];
        var path = clean.charAt(0) === '/' ? clean : '/' + clean;
        return path.charAt(path.length - 1) === '/' ? path : path + '/';
    };
    /** ISO date taken from a dated chapter permalink. */
    ExperimentalTranslationsPlugin.prototype.dateOfPath = function (path) {
        var post = path.match(POST_PATH);
        return post ? "".concat(post[1], "-").concat(post[2], "-").concat(post[3], "T00:00:00") : undefined;
    };
    /** Lowercase with typographic quotes flattened so "Parent's" matches. */
    ExperimentalTranslationsPlugin.prototype.searchKey = function (text) {
        return this.normalizeText(text)
            .toLowerCase()
            .replace(/[‘’]/g, "'")
            .replace(/[“”]/g, '"');
    };
    ExperimentalTranslationsPlugin.prototype.decode = function (html) {
        return this.normalizeText((0, cheerio_1.load)("<p>".concat(html, "</p>"))('p').text());
    };
    ExperimentalTranslationsPlugin.prototype.normalizeText = function (text) {
        return text.replace(/\s+/g, ' ').trim();
    };
    return ExperimentalTranslationsPlugin;
}());
exports.default = new ExperimentalTranslationsPlugin();
