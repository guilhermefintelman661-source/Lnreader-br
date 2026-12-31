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
/** Posts per REST page; WordPress caps `per_page` at 100. */
var PER_PAGE = 100;
/** How long the novel catalogue is reused before it is fetched again. */
var CATALOG_TTL_MS = 10 * 60 * 1000;
/**
 * TaxingCorn117's Translations is a WordPress.com fan translation blog (the
 * old taxingcorn117stranslations.com address no longer resolves). Its theme
 * markup is a plain block layout, so this plugin reads the public WordPress.com
 * REST API the site advertises in its `Link` header
 * (`public-api.wordpress.com/wp/v2/sites/<site>`):
 *
 * - Every novel has a page (cover, release rate, synopsis) whose slug equals
 *   the slug of a category that collects the novel's chapter posts.
 * - Chapters are dated posts in that category.
 * - The "Completed Novels" and "Dropped Novels" pages say which novels are
 *   finished or abandoned; everything else is treated as ongoing.
 */
var TaxingCorn117sTranslationsPlugin = /** @class */ (function () {
    function TaxingCorn117sTranslationsPlugin() {
        var _this = this;
        this.id = 'taxingcorn117stranslations';
        this.name = "TaxingCorn117's Translations";
        this.icon = 'src/en/taxingcorn117stranslations/icon.png';
        this.site = 'https://taxingcorn117stranslations.wordpress.com';
        this.version = '1.0.1';
        this.filters = undefined;
        this.api = 'https://public-api.wordpress.com/wp/v2/sites/taxingcorn117stranslations.wordpress.com';
        this.resolveUrl = function (path) { return _this.site + _this.toPath(path); };
        this.catalogLoadedAt = 0;
    }
    TaxingCorn117sTranslationsPlugin.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        // The whole catalogue is a handful of novels on a single page.
                        if (pageNo > 1) {
                            return [2 /*return*/, []];
                        }
                        return [4 /*yield*/, this.loadCatalog()];
                    case 1: return [2 /*return*/, (_a.sent()).novels];
                }
            });
        });
    };
    TaxingCorn117sTranslationsPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var needle;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (pageNo > 1) {
                            return [2 /*return*/, []];
                        }
                        needle = this.searchKey(searchTerm);
                        return [4 /*yield*/, this.loadCatalog()];
                    case 1: return [2 /*return*/, (_a.sent()).novels.filter(function (novel) { return _this.searchKey(novel.name).indexOf(needle) !== -1; })];
                }
            });
        });
    };
    TaxingCorn117sTranslationsPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var slug, catalog, page, category, html, novel, summary;
            var _a;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        slug = this.lastSegment(novelPath);
                        return [4 /*yield*/, this.loadCatalog()];
                    case 1:
                        catalog = _c.sent();
                        page = catalog.pages[slug];
                        return [4 /*yield*/, this.findCategory(slug)];
                    case 2:
                        category = _c.sent();
                        if (!page || !category) {
                            throw new Error("TaxingCorn117: novel not found at ".concat(novelPath));
                        }
                        html = ((_b = page.content) === null || _b === void 0 ? void 0 : _b.rendered) || '';
                        _a = {
                            path: this.toPath(page.link),
                            name: this.decode(page.title.rendered),
                            cover: this.pickCover(html)
                        };
                        return [4 /*yield*/, this.fetchChapters(category.id)];
                    case 3:
                        novel = (_a.chapters = _c.sent(),
                            _a);
                        summary = this.pickSummary(html);
                        if (summary) {
                            novel.summary = summary;
                        }
                        novel.status = this.pickStatus(slug, html, catalog);
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    TaxingCorn117sTranslationsPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var slug, found, html, $, root;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        slug = this.lastSegment(chapterPath);
                        return [4 /*yield*/, this.fetchList("/posts?slug=".concat(slug, "&_fields=slug,link,title,date,content"))];
                    case 1:
                        found = _c.sent();
                        html = ((_b = (_a = found[0]) === null || _a === void 0 ? void 0 : _a.content) === null || _b === void 0 ? void 0 : _b.rendered) || '';
                        if (!html.trim()) {
                            throw new Error("TaxingCorn117: no chapter text at ".concat(chapterPath));
                        }
                        $ = (0, cheerio_1.load)("<div id=\"chapter\">".concat(html, "</div>"));
                        root = $('#chapter');
                        root.find('script, style, .sharedaddy, .jp-relatedposts').remove();
                        return [2 /*return*/, root.html() || ''];
                }
            });
        });
    };
    /**
     * Novels are the pages that share their slug with a non-empty category.
     * The category check drops the site's own information pages and the
     * duplicated draft of a novel that has no chapters of its own.
     */
    TaxingCorn117sTranslationsPlugin.prototype.loadCatalog = function () {
        var _this = this;
        // Reuse the catalogue for a few minutes so browsing, searching and opening
        // a novel share one fetch, but pick up new novels and edited pages later.
        if (!this.catalogCache ||
            Date.now() - this.catalogLoadedAt > CATALOG_TTL_MS) {
            this.catalogLoadedAt = Date.now();
            var pending_1 = this.buildCatalog().catch(function (error) {
                if (_this.catalogCache === pending_1) {
                    _this.catalogCache = undefined;
                }
                throw error;
            });
            this.catalogCache = pending_1;
        }
        return this.catalogCache;
    };
    TaxingCorn117sTranslationsPlugin.prototype.buildCatalog = function () {
        return __awaiter(this, void 0, void 0, function () {
            var _a, categories, pages, categorySlugs, catalog;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, Promise.all([
                            this.fetchList("/categories?per_page=".concat(PER_PAGE, "&hide_empty=true&_fields=id,slug")),
                            this.fetchList("/pages?per_page=".concat(PER_PAGE, "&parent=0&orderby=title&order=asc") +
                                '&_fields=slug,link,title,content'),
                        ])];
                    case 1:
                        _a = _b.sent(), categories = _a[0], pages = _a[1];
                        categorySlugs = {};
                        categories.forEach(function (category) {
                            categorySlugs[category.slug] = true;
                        });
                        catalog = {
                            novels: [],
                            pages: {},
                            completed: '',
                            dropped: '',
                        };
                        pages.forEach(function (page) {
                            var _a, _b, _c;
                            if (page.slug === 'completed-novels') {
                                catalog.completed = ((_a = page.content) === null || _a === void 0 ? void 0 : _a.rendered) || '';
                            }
                            else if (page.slug === 'dropped-novels') {
                                catalog.dropped = ((_b = page.content) === null || _b === void 0 ? void 0 : _b.rendered) || '';
                            }
                            else if (categorySlugs[page.slug]) {
                                catalog.pages[page.slug] = page;
                                catalog.novels.push({
                                    name: _this.decode(page.title.rendered),
                                    path: _this.toPath(page.link),
                                    cover: _this.pickCover(((_c = page.content) === null || _c === void 0 ? void 0 : _c.rendered) || ''),
                                });
                            }
                        });
                        return [2 /*return*/, catalog];
                }
            });
        });
    };
    TaxingCorn117sTranslationsPlugin.prototype.fetchChapters = function (categoryId) {
        return __awaiter(this, void 0, void 0, function () {
            var chapters, page, posts, _i, posts_1, post, name_1, numbered;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        chapters = [];
                        page = 1;
                        _a.label = 1;
                    case 1: return [4 /*yield*/, this.fetchList("/posts?categories=".concat(categoryId, "&per_page=").concat(PER_PAGE, "&page=").concat(page) +
                            '&orderby=date&order=asc&_fields=slug,link,title,date')];
                    case 2:
                        posts = _a.sent();
                        for (_i = 0, posts_1 = posts; _i < posts_1.length; _i++) {
                            post = posts_1[_i];
                            name_1 = this.decode(post.title.rendered);
                            numbered = name_1.match(/\bChapter\s*(\d+(?:\.\d+)?)\s*$/i);
                            chapters.push({
                                name: name_1,
                                path: this.toPath(post.link),
                                releaseTime: post.date,
                                chapterNumber: numbered
                                    ? Number(numbered[1])
                                    : /\bPrologue\s*$/i.test(name_1)
                                        ? 0
                                        : chapters.length + 1,
                            });
                        }
                        if (posts.length < PER_PAGE) {
                            return [3 /*break*/, 4];
                        }
                        _a.label = 3;
                    case 3:
                        page++;
                        return [3 /*break*/, 1];
                    case 4: 
                    // Several chapters are published at the same instant, so the date alone
                    // does not order them reliably.
                    return [2 /*return*/, chapters
                            .map(function (chapter, index) { return ({ chapter: chapter, index: index }); })
                            .sort(function (a, b) {
                            return (a.chapter.chapterNumber || 0) - (b.chapter.chapterNumber || 0) ||
                                a.index - b.index;
                        })
                            .map(function (entry) { return entry.chapter; })];
                }
            });
        });
    };
    /** First image on the novel page is its cover. */
    TaxingCorn117sTranslationsPlugin.prototype.pickCover = function (html) {
        var src = (0, cheerio_1.load)("<div>".concat(html, "</div>"))('img').first().attr('src');
        return src ? src.split('?')[0] : undefined;
    };
    /** Synopsis: the paragraphs between "Description" and the chapter index. */
    TaxingCorn117sTranslationsPlugin.prototype.pickSummary = function (html) {
        var _this = this;
        var $ = (0, cheerio_1.load)("<div id=\"page\">".concat(html, "</div>"));
        var lines = [];
        var inDescription = false;
        $('#page')
            .children()
            .each(function (_, el) {
            var node = $(el);
            var text = _this.normalizeText(node.text());
            if (!inDescription) {
                inDescription = /^Description$/i.test(text);
                return;
            }
            if (/^Table of Contents$/i.test(text) || node.find('a').length > 0) {
                inDescription = false;
                return false;
            }
            if (node.is('p, pre') && text) {
                // Keep the <br> / newline separated lines of the synopsis.
                node.find('br').replaceWith('\n');
                lines.push(node
                    .text()
                    .split('\n')
                    .map(function (line) { return _this.normalizeText(line); })
                    .filter(Boolean)
                    .join('\n'));
            }
        });
        return lines.join('\n\n');
    };
    TaxingCorn117sTranslationsPlugin.prototype.pickStatus = function (slug, html, catalog) {
        if (catalog.completed.indexOf("/".concat(slug, "/")) !== -1) {
            return novelStatus_1.NovelStatus.Completed;
        }
        if (catalog.dropped.indexOf("/".concat(slug, "/")) !== -1) {
            return /On Hiatus/i.test(this.normalizeText((0, cheerio_1.load)(html).text()))
                ? novelStatus_1.NovelStatus.OnHiatus
                : novelStatus_1.NovelStatus.Cancelled;
        }
        return novelStatus_1.NovelStatus.Ongoing;
    };
    /** Lowercase with typographic quotes flattened so "Parent's" matches. */
    TaxingCorn117sTranslationsPlugin.prototype.searchKey = function (text) {
        return this.normalizeText(text)
            .toLowerCase()
            .replace(/[‘’]/g, "'")
            .replace(/[“”]/g, '"');
    };
    TaxingCorn117sTranslationsPlugin.prototype.findCategory = function (slug) {
        return __awaiter(this, void 0, void 0, function () {
            var found;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.fetchList("/categories?slug=".concat(slug, "&_fields=id,slug"))];
                    case 1:
                        found = _a.sent();
                        return [2 /*return*/, found[0]];
                }
            });
        });
    };
    /** Fetch a REST collection; WordPress answers 400 for a page past the end. */
    TaxingCorn117sTranslationsPlugin.prototype.fetchList = function (route) {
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
    /** Site-relative path with a trailing slash, e.g. `/2022/08/05/slug/`. */
    TaxingCorn117sTranslationsPlugin.prototype.toPath = function (href) {
        var raw = href.trim();
        var sameSite = raw.match(/^https?:\/\/taxingcorn117stranslations\.wordpress\.com(\/.*)?$/i);
        var clean = (sameSite ? sameSite[1] || '/' : raw).split(/[?#]/)[0];
        var path = clean.charAt(0) === '/' ? clean : '/' + clean;
        return path.charAt(path.length - 1) === '/' ? path : path + '/';
    };
    /** Last path segment, still percent-encoded as WordPress stores slugs. */
    TaxingCorn117sTranslationsPlugin.prototype.lastSegment = function (path) {
        var parts = this.toPath(path).split('/').filter(Boolean);
        return parts[parts.length - 1] || '';
    };
    TaxingCorn117sTranslationsPlugin.prototype.decode = function (html) {
        return this.normalizeText((0, cheerio_1.load)("<p>".concat(html, "</p>"))('p').text());
    };
    TaxingCorn117sTranslationsPlugin.prototype.normalizeText = function (text) {
        return text.replace(/\s+/g, ' ').trim();
    };
    return TaxingCorn117sTranslationsPlugin;
}());
exports.default = new TaxingCorn117sTranslationsPlugin();
