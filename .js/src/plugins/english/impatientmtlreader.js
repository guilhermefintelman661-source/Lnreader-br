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
/** Posts per REST page; WordPress caps `per_page` at 100. */
var PER_PAGE = 100;
/**
 * The site lists its translations as pages under "Current Projects" and
 * "Side Projects"; each page holds a synopsis and cover images. A novel's
 * chapters are the posts of a category whose slug differs from the page slug,
 * so the pairing is spelled out here (page slug -> chapter source).
 */
var NOVELS = {
    fiancee: {
        category: 'omiai-shitakunakattanode',
        strayChapters: ['fiancee-ep-17', 'fiancee-v5-ep-30'],
    },
    'preaching-classmate': {
        category: 'tanin-wo-yosetsukenai-buaisouna-joshi',
        strayChapters: ['preaching-v2-ep-24'],
    },
    'idol-girl-classmate': { category: 'idol-girl' },
    'mawaru-gakuen-to-senpai-to-boku-simple-life': {
        category: 'mawaru-gakuen-senpai-to-boku-simple-life',
        strayChapters: ['v4c1p2'],
    },
    'nekura-and-hiria': { category: 'nekura-and-hiria' },
    '500-yen-imouto': { category: '500-yen' },
};
/**
 * Impatient MTL Reader (impatientmtlreader533234643.wordpress.com) is a
 * WordPress.com blog of machine-assisted light novel translations. Its theme
 * markup is not stable, so this plugin reads the public WordPress.com REST API
 * the site advertises (`public-api.wordpress.com/wp/v2/sites/<site>`).
 */
var ImpatientMTLReaderPlugin = /** @class */ (function () {
    function ImpatientMTLReaderPlugin() {
        var _this = this;
        this.id = 'impatientmtlreader';
        this.name = 'Impatient MTL Reader';
        this.icon = 'src/en/impatientmtlreader/icon.png';
        this.site = 'https://impatientmtlreader533234643.wordpress.com';
        this.version = '1.0.1';
        this.filters = undefined;
        this.api = 'https://public-api.wordpress.com/wp/v2/sites/impatientmtlreader533234643.wordpress.com';
        this.resolveUrl = function (path) { return _this.site + _this.toPath(path); };
    }
    ImpatientMTLReaderPlugin.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, this.listNovels(pageNo, '')];
            });
        });
    };
    ImpatientMTLReaderPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, this.listNovels(pageNo, searchTerm)];
            });
        });
    };
    ImpatientMTLReaderPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var slug, source, pages, page, categories, novel, summary;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        slug = this.lastSegment(novelPath);
                        source = NOVELS[slug];
                        return [4 /*yield*/, this.fetchList("/pages?slug=".concat(slug, "&_fields=id,slug,link,parent,title,content"))];
                    case 1:
                        pages = _b.sent();
                        page = pages[0];
                        if (!page || !source) {
                            throw new Error("Impatient MTL Reader: novel not found at ".concat(novelPath));
                        }
                        return [4 /*yield*/, this.fetchList("/categories?slug=".concat(source.category, "&_fields=id,slug"))];
                    case 2:
                        categories = _b.sent();
                        if (!categories[0]) {
                            throw new Error("Impatient MTL Reader: no chapters for ".concat(novelPath));
                        }
                        _a = {
                            path: this.toPath(page.link),
                            name: this.decode(page.title.rendered),
                            cover: this.pageCover(page)
                        };
                        return [4 /*yield*/, this.fetchChapters(categories[0].id, source.strayChapters || [])];
                    case 3:
                        novel = (_a.chapters = _b.sent(),
                            _a);
                        summary = this.pageSummary(page);
                        if (summary) {
                            novel.summary = summary;
                        }
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    ImpatientMTLReaderPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var slug, posts, html, $, root;
            var _this = this;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        slug = this.lastSegment(chapterPath);
                        return [4 /*yield*/, this.fetchList("/posts?slug=".concat(slug, "&_fields=id,slug,link,title,content"))];
                    case 1:
                        posts = _c.sent();
                        html = ((_b = (_a = posts[0]) === null || _a === void 0 ? void 0 : _a.content) === null || _b === void 0 ? void 0 : _b.rendered) || '';
                        if (!html.trim()) {
                            throw new Error("Impatient MTL Reader: no chapter text at ".concat(chapterPath));
                        }
                        $ = (0, cheerio_1.load)("<div id=\"chapter\">".concat(html, "</div>"));
                        root = $('#chapter');
                        root
                            .find('script, style, .sharedaddy, .jp-relatedposts, .wp-block-spacer')
                            .remove();
                        // Every post ends with the site's own footer: separators, a Ko-fi button,
                        // a Discord invitation and a "TOC | Next" navigation line.
                        root.find('hr').remove();
                        root.find('table:has(img[src*="ko-fi"])').remove();
                        root.find('figure:has(img[src*="discord"])').remove();
                        root.find('p').each(function (_, el) {
                            var text = _this.normalizeText($(el).text());
                            if (/^TOC\s*\|/i.test(text) || /^Join\s+us on Discord/i.test(text)) {
                                $(el).remove();
                            }
                        });
                        root.find('div').each(function (_, el) {
                            if (!$(el).text().trim() && !$(el).find('img').length) {
                                $(el).remove();
                            }
                        });
                        return [2 /*return*/, root.html() || ''];
                }
            });
        });
    };
    /** The few translated novels are all listed on a single page. */
    ImpatientMTLReaderPlugin.prototype.listNovels = function (pageNo, searchTerm) {
        return __awaiter(this, void 0, void 0, function () {
            var pages, needle;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (pageNo > 1) {
                            return [2 /*return*/, []];
                        }
                        return [4 /*yield*/, this.fetchList("/pages?per_page=".concat(PER_PAGE, "&_fields=id,slug,link,parent,title,content"))];
                    case 1:
                        pages = _a.sent();
                        needle = this.searchKey(searchTerm);
                        return [2 /*return*/, pages
                                .filter(function (page) { return NOVELS[page.slug] !== undefined; })
                                .map(function (page) { return ({
                                name: _this.decode(page.title.rendered),
                                path: _this.toPath(page.link),
                                cover: _this.pageCover(page),
                            }); })
                                .filter(function (novel) { return _this.searchKey(novel.name).indexOf(needle) !== -1; })];
                }
            });
        });
    };
    ImpatientMTLReaderPlugin.prototype.fetchChapters = function (categoryId, strayChapters) {
        return __awaiter(this, void 0, void 0, function () {
            var fields, posts, page, batch, slugs, _a, _b, _c;
            var _this = this;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        fields = '&_fields=id,slug,link,title,date';
                        posts = [];
                        page = 1;
                        _d.label = 1;
                    case 1: return [4 /*yield*/, this.fetchList("/posts?categories=".concat(categoryId, "&per_page=").concat(PER_PAGE, "&page=").concat(page) +
                            fields)];
                    case 2:
                        batch = _d.sent();
                        posts.push.apply(posts, batch);
                        if (batch.length < PER_PAGE) {
                            return [3 /*break*/, 4];
                        }
                        _d.label = 3;
                    case 3:
                        page++;
                        return [3 /*break*/, 1];
                    case 4:
                        if (!(strayChapters.length > 0)) return [3 /*break*/, 6];
                        slugs = strayChapters.map(function (slug) { return "slug[]=".concat(slug); }).join('&');
                        _b = (_a = posts.push).apply;
                        _c = [posts];
                        return [4 /*yield*/, this.fetchList("/posts?".concat(slugs, "&per_page=").concat(PER_PAGE).concat(fields))];
                    case 5:
                        _b.apply(_a, _c.concat([(_d.sent())]));
                        _d.label = 6;
                    case 6:
                        posts.sort(function (a, b) { return (a.date < b.date ? -1 : a.date > b.date ? 1 : 0); });
                        return [2 /*return*/, posts.map(function (post, index) { return ({
                                name: _this.decode(post.title.rendered),
                                path: _this.toPath(post.link),
                                releaseTime: post.date,
                                chapterNumber: index + 1,
                            }); })];
                }
            });
        });
    };
    /**
     * Cover art is the first real image of the page; later images are the
     * site's donation and Discord badges, and one page only has a placeholder.
     * When a page lists several covers, an image named like "cover" wins.
     */
    ImpatientMTLReaderPlugin.prototype.pageCover = function (page) {
        var _a;
        var $ = (0, cheerio_1.load)("<div>".concat(((_a = page.content) === null || _a === void 0 ? void 0 : _a.rendered) || '', "</div>"));
        var urls = [];
        $('img').each(function (_, el) {
            var src = $(el).attr('src') || '';
            if (src && !/kofi|discord|noimagefound/i.test(src)) {
                urls.push(src);
            }
        });
        var named = urls.filter(function (url) { return /\/cove/i.test(url); });
        var cover = named[0] || urls[0];
        // Only site images carry a resize query; the placeholder must stay intact.
        return cover ? cover.split('?')[0] : undefined;
    };
    /** Paragraphs after "Description:" up to the source / links block. */
    ImpatientMTLReaderPlugin.prototype.pageSummary = function (page) {
        var _this = this;
        var _a;
        var $ = (0, cheerio_1.load)("<div>".concat(((_a = page.content) === null || _a === void 0 ? void 0 : _a.rendered) || '', "</div>"));
        var paragraphs = [];
        var started = false;
        $('p').each(function (_, el) {
            var text = _this.normalizeText($(el).text());
            if (!started) {
                started = /^Description:?$/i.test(text);
                return;
            }
            if (/^(Source|Novel Updates|Support Author|Raw)\b/i.test(text)) {
                return false;
            }
            if (text) {
                paragraphs.push(text);
            }
            return;
        });
        return paragraphs.join('\n\n');
    };
    /** Lowercase with typographic quotes flattened so "Parent's" matches. */
    ImpatientMTLReaderPlugin.prototype.searchKey = function (text) {
        return this.normalizeText(text)
            .toLowerCase()
            .replace(/[‘’]/g, "'")
            .replace(/[“”]/g, '"');
    };
    /** Fetch a REST collection; WordPress answers 400 for a page past the end. */
    ImpatientMTLReaderPlugin.prototype.fetchList = function (route) {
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
    ImpatientMTLReaderPlugin.prototype.toPath = function (href) {
        var raw = href.trim();
        var sameSite = raw.match(/^https?:\/\/impatientmtlreader533234643\.wordpress\.com(\/.*)?$/i);
        var clean = (sameSite ? sameSite[1] || '/' : raw).split(/[?#]/)[0];
        var path = clean.charAt(0) === '/' ? clean : '/' + clean;
        return path.charAt(path.length - 1) === '/' ? path : path + '/';
    };
    /** Last path segment, still percent-encoded as WordPress stores slugs. */
    ImpatientMTLReaderPlugin.prototype.lastSegment = function (path) {
        var parts = this.toPath(path).split('/').filter(Boolean);
        return parts[parts.length - 1] || '';
    };
    ImpatientMTLReaderPlugin.prototype.decode = function (html) {
        return this.normalizeText((0, cheerio_1.load)("<p>".concat(html, "</p>"))('p').text());
    };
    ImpatientMTLReaderPlugin.prototype.normalizeText = function (text) {
        return text.replace(/\s+/g, ' ').trim();
    };
    return ImpatientMTLReaderPlugin;
}());
exports.default = new ImpatientMTLReaderPlugin();
