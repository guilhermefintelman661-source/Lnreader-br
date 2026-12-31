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
/** Category that holds one introduction post per novel. */
var INTRO_CATEGORY = 'romcom';
/**
 * NephologyTL (nephologytl.wordpress.com) is a WordPress.com fan translation
 * blog. Its pages are theme blocks without a stable structure, so this plugin
 * reads the public WordPress.com REST API the site advertises in its `Link`
 * header (`public-api.wordpress.com/wp/v2/sites/<site>`):
 *
 * - Every novel has an introduction post (synopsis and external links) in the
 *   `Romcom` category. The post's slug equals the slug of a category that
 *   collects that novel's chapter posts.
 * - Chapters are dated posts in the novel's category.
 * - Search filters the (few) introduction posts by title, because the API's
 *   own `search` parameter misses titles with typographic apostrophes.
 */
var NephologyTLPlugin = /** @class */ (function () {
    function NephologyTLPlugin() {
        var _this = this;
        this.id = 'nephologytl';
        this.name = 'NephologyTL';
        this.icon = 'src/en/nephologytl/icon.png';
        this.site = 'https://nephologytl.wordpress.com';
        this.version = '1.0.1';
        this.filters = undefined;
        this.api = 'https://public-api.wordpress.com/wp/v2/sites/nephologytl.wordpress.com';
        this.resolveUrl = function (path) { return _this.site + _this.toPath(path); };
    }
    NephologyTLPlugin.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, this.listNovels(pageNo, '')];
            });
        });
    };
    NephologyTLPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, this.listNovels(pageNo, searchTerm)];
            });
        });
    };
    NephologyTLPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var slug, intro, _a, _b, _c, category, novel, $, paragraphs, synopsis, _i, paragraphs_1, text;
            var _d;
            var _this = this;
            var _e;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        slug = this.lastSegment(novelPath);
                        _a = this.findPost;
                        _c = (_b = "slug=".concat(slug, "&categories=")).concat;
                        return [4 /*yield*/, this.introCategoryId()];
                    case 1: return [4 /*yield*/, _a.apply(this, [_c.apply(_b, [_f.sent()])])];
                    case 2:
                        intro = _f.sent();
                        return [4 /*yield*/, this.findCategory(slug)];
                    case 3:
                        category = _f.sent();
                        if (!intro || !category) {
                            throw new Error("NephologyTL: novel not found at ".concat(novelPath));
                        }
                        _d = {
                            path: this.toPath(intro.link),
                            name: this.decode(intro.title.rendered)
                        };
                        return [4 /*yield*/, this.fetchChapters(category.id)];
                    case 4:
                        novel = (_d.chapters = _f.sent(),
                            _d);
                        $ = (0, cheerio_1.load)(((_e = intro.content) === null || _e === void 0 ? void 0 : _e.rendered) || '');
                        paragraphs = [];
                        $('p').each(function (_, el) {
                            var p = $(el);
                            var text = _this.normalizeText(p.text());
                            if (text && !/^Links:/i.test(text) && !/^Chapters:/i.test(text)) {
                                paragraphs.push(text);
                            }
                        });
                        synopsis = [];
                        for (_i = 0, paragraphs_1 = paragraphs; _i < paragraphs_1.length; _i++) {
                            text = paragraphs_1[_i];
                            if (/^Chapter\s*\d/i.test(text)) {
                                break;
                            }
                            synopsis.push(text);
                        }
                        if (synopsis.length > 0) {
                            novel.summary = synopsis.join('\n\n');
                        }
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    NephologyTLPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var slug, post, html, $, root;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        slug = this.lastSegment(chapterPath);
                        return [4 /*yield*/, this.findPost("slug=".concat(slug))];
                    case 1:
                        post = _b.sent();
                        html = ((_a = post === null || post === void 0 ? void 0 : post.content) === null || _a === void 0 ? void 0 : _a.rendered) || '';
                        if (!post || !html.trim()) {
                            throw new Error("NephologyTL: no chapter text at ".concat(chapterPath));
                        }
                        $ = (0, cheerio_1.load)("<div id=\"chapter\">".concat(html, "</div>"));
                        root = $('#chapter');
                        root.find('script, style, .sharedaddy, .jp-relatedposts').remove();
                        return [2 /*return*/, root.html() || ''];
                }
            });
        });
    };
    /** Novels are the introduction posts, newest first. */
    NephologyTLPlugin.prototype.listNovels = function (pageNo, searchTerm) {
        return __awaiter(this, void 0, void 0, function () {
            var posts, _a, _b, needle;
            var _this = this;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _a = this.fetchList;
                        _b = "/posts?categories=".concat;
                        return [4 /*yield*/, this.introCategoryId()];
                    case 1: return [4 /*yield*/, _a.apply(this, [_b.apply("/posts?categories=", [_c.sent(), "&per_page="]).concat(PER_PAGE) +
                                "&page=".concat(pageNo, "&orderby=date&order=desc&_fields=id,slug,link,title")])];
                    case 2:
                        posts = _c.sent();
                        needle = this.searchKey(searchTerm);
                        return [2 /*return*/, posts
                                .map(function (post) { return ({
                                name: _this.decode(post.title.rendered),
                                path: _this.toPath(post.link),
                            }); })
                                .filter(function (novel) { return _this.searchKey(novel.name).indexOf(needle) !== -1; })];
                }
            });
        });
    };
    /** Lowercase with typographic quotes flattened so "Parent's" matches. */
    NephologyTLPlugin.prototype.searchKey = function (text) {
        return this.normalizeText(text)
            .toLowerCase()
            .replace(/[\u2018\u2019]/g, "'")
            .replace(/[\u201c\u201d]/g, '"');
    };
    NephologyTLPlugin.prototype.fetchChapters = function (categoryId) {
        return __awaiter(this, void 0, void 0, function () {
            var chapters, page, posts, _i, posts_1, post, name_1, numbered;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        chapters = [];
                        page = 1;
                        _a.label = 1;
                    case 1: return [4 /*yield*/, this.fetchList("/posts?categories=".concat(categoryId, "&per_page=").concat(PER_PAGE, "&page=").concat(page) +
                            '&orderby=date&order=asc&_fields=id,slug,link,title,date')];
                    case 2:
                        posts = _a.sent();
                        for (_i = 0, posts_1 = posts; _i < posts_1.length; _i++) {
                            post = posts_1[_i];
                            name_1 = this.decode(post.title.rendered);
                            numbered = name_1.match(/\bChapter\s*(\d+(?:\.\d+)?)/i);
                            chapters.push({
                                name: name_1,
                                path: this.toPath(post.link),
                                releaseTime: post.date,
                                chapterNumber: numbered ? Number(numbered[1]) : chapters.length + 1,
                            });
                        }
                        if (posts.length < PER_PAGE) {
                            return [2 /*return*/, chapters];
                        }
                        _a.label = 3;
                    case 3:
                        page++;
                        return [3 /*break*/, 1];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    NephologyTLPlugin.prototype.introCategoryId = function () {
        return __awaiter(this, void 0, void 0, function () {
            var category;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!(this.introCategoryIdCache === undefined)) return [3 /*break*/, 2];
                        return [4 /*yield*/, this.findCategory(INTRO_CATEGORY)];
                    case 1:
                        category = _a.sent();
                        if (!category) {
                            throw new Error('NephologyTL: novel index category not found');
                        }
                        this.introCategoryIdCache = category.id;
                        _a.label = 2;
                    case 2: return [2 /*return*/, this.introCategoryIdCache];
                }
            });
        });
    };
    NephologyTLPlugin.prototype.findCategory = function (slug) {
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
    NephologyTLPlugin.prototype.findPost = function (query) {
        return __awaiter(this, void 0, void 0, function () {
            var found;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.fetchList("/posts?".concat(query, "&_fields=id,slug,link,title,date,content"))];
                    case 1:
                        found = _a.sent();
                        return [2 /*return*/, found[0]];
                }
            });
        });
    };
    /** Fetch a REST collection; WordPress answers 400 for a page past the end. */
    NephologyTLPlugin.prototype.fetchList = function (route) {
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
    NephologyTLPlugin.prototype.toPath = function (href) {
        var raw = href.trim();
        var sameSite = raw.match(/^https?:\/\/nephologytl\.wordpress\.com(\/.*)?$/i);
        var clean = (sameSite ? sameSite[1] || '/' : raw).split(/[?#]/)[0];
        var path = clean.charAt(0) === '/' ? clean : '/' + clean;
        return path.charAt(path.length - 1) === '/' ? path : path + '/';
    };
    /** Last path segment, still percent-encoded as WordPress stores slugs. */
    NephologyTLPlugin.prototype.lastSegment = function (path) {
        var parts = this.toPath(path).split('/').filter(Boolean);
        return parts[parts.length - 1] || '';
    };
    NephologyTLPlugin.prototype.decode = function (html) {
        return this.normalizeText((0, cheerio_1.load)("<p>".concat(html, "</p>"))('p').text());
    };
    NephologyTLPlugin.prototype.normalizeText = function (text) {
        return text.replace(/\s+/g, ' ').trim();
    };
    return NephologyTLPlugin;
}());
exports.default = new NephologyTLPlugin();
