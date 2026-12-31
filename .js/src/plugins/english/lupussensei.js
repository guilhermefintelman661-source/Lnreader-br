"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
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
// Chapters of the oldest series live on the translator's earlier blog.
var CHAPTER_HOST = /^(?:(?:www\.)?lupus-sensei\.com|isekaimynoghra\.blogspot\.com)$/i;
var SITE_HOST = /^(?:www\.)?lupus-sensei\.com$/i;
// Blogger post URLs look like /2021/02/slug.html.
var POST_PATH = /^\/\d{4}\/\d{2}\/[^/]+\.html$/;
// Entries in a chapter list that are not chapters of the novel.
var NOT_CHAPTER = /^(?:spoilers?\b|synopsis$|.*\bchapters$)/i;
var KEEP_ATTRIBUTES = new Set(['src', 'href', 'alt', 'width', 'height']);
var CHAPTER_GROUP = /^\s*(Chapter\s+\d+)\b/i;
// Allows http(s) URLs and scheme-less (relative) ones; anything else, such as
// `javascript:` or `data:`, is rejected.
var isSafeUrl = function (value) {
    return /^\s*https?:/i.test(value) || !value.split(/[/?#]/)[0].includes(':');
};
var LupusSenseiPlugin = /** @class */ (function () {
    function LupusSenseiPlugin() {
        var _this = this;
        this.id = 'lupussensei';
        this.name = 'Lupus-sensei Translations';
        this.site = 'https://www.lupus-sensei.com';
        this.icon = 'src/en/lupussensei/icon.png';
        this.version = '1.0.1';
        this.resolveUrl = function (path) { return new URL(path, _this.site).href; };
    }
    LupusSenseiPlugin.prototype.getHtml = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _a.sent();
                        if (!response.ok) {
                            throw new Error("Lupus-sensei: HTTP ".concat(response.status, " for ").concat(url));
                        }
                        return [2 /*return*/, response.text()];
                }
            });
        });
    };
    LupusSenseiPlugin.prototype.cleanText = function (text) {
        return text.replace(/\s+/g, ' ').trim();
    };
    /**
     * Site-relative path for the blog's own posts, an absolute URL for posts
     * that are hosted on the sibling blog, undefined for everything else.
     */
    LupusSenseiPlugin.prototype.postPath = function (href) {
        if (!href)
            return undefined;
        var url;
        try {
            url = new URL(href.trim(), this.site);
        }
        catch (_a) {
            return undefined;
        }
        if (!CHAPTER_HOST.test(url.hostname) || !POST_PATH.test(url.pathname)) {
            return undefined;
        }
        return SITE_HOST.test(url.hostname)
            ? url.pathname
            : "https://".concat(url.hostname).concat(url.pathname);
    };
    /**
     * The novels are the entries of the site's "Novels" menu: a title entry
     * followed by that novel's "Chapter List" page.
     */
    LupusSenseiPlugin.prototype.catalogue = function () {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a, novels, title;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.getHtml(this.site)];
                    case 1:
                        $ = _a.apply(void 0, [_b.sent()]);
                        novels = [];
                        $('#menu li a').each(function (_, el) {
                            var href = $(el).attr('href') || '';
                            var text = _this.cleanText($(el).text());
                            if (href === '#') {
                                title = /^_(?!_)/.test(text)
                                    ? text.replace(/^_/, '').trim()
                                    : undefined;
                                return;
                            }
                            if (!title || !/^__\s*chapter/i.test(text))
                                return;
                            var path;
                            try {
                                var url = new URL(href, _this.site);
                                if (SITE_HOST.test(url.hostname))
                                    path = url.pathname;
                            }
                            catch (_a) {
                                // ignore malformed menu links
                            }
                            if (path && !novels.some(function (novel) { return novel.path === path; })) {
                                novels.push({ name: title, path: path });
                            }
                            title = undefined;
                        });
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    LupusSenseiPlugin.prototype.findCover = function ($, body) {
        return body
            .find('img[src]')
            .toArray()
            .map(function (img) { return $(img).attr('src'); })
            .find(function (src) { return /^https?:\/\//.test(src); });
    };
    /**
     * The menu has no images, so covers come from the blog's label feed: one
     * request lists every chapter-list post with its thumbnail. Any failure
     * leaves the default cover.
     */
    LupusSenseiPlugin.prototype.withCovers = function (novels) {
        return __awaiter(this, void 0, void 0, function () {
            var covers, response, json, _i, _a, entry, href, thumbnail, _b;
            var _c, _d, _e;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        covers = new Map();
                        _f.label = 1;
                    case 1:
                        _f.trys.push([1, 5, , 6]);
                        return [4 /*yield*/, (0, fetch_1.fetchApi)("".concat(this.site, "/feeds/posts/default/-/Chapterlist?alt=json&max-results=50"))];
                    case 2:
                        response = _f.sent();
                        if (!response.ok) return [3 /*break*/, 4];
                        return [4 /*yield*/, response.json()];
                    case 3:
                        json = _f.sent();
                        for (_i = 0, _a = ((_c = json === null || json === void 0 ? void 0 : json.feed) === null || _c === void 0 ? void 0 : _c.entry) || []; _i < _a.length; _i++) {
                            entry = _a[_i];
                            href = (_d = (entry.link || []).find(function (link) { return link.rel === 'alternate'; })) === null || _d === void 0 ? void 0 : _d.href;
                            thumbnail = (_e = entry['media$thumbnail']) === null || _e === void 0 ? void 0 : _e.url;
                            if (!href || !thumbnail)
                                continue;
                            covers.set(new URL(href, this.site).pathname, thumbnail.replace(/\/s\d+(-w\d+-h\d+)?(-c)?\//, '/s640/'));
                        }
                        _f.label = 4;
                    case 4: return [3 /*break*/, 6];
                    case 5:
                        _b = _f.sent();
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/, novels.map(function (novel) { return (__assign(__assign({}, novel), { cover: covers.get(novel.path) })); })];
                }
            });
        });
    };
    LupusSenseiPlugin.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        // The menu lists every series on one page.
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        _a = this.withCovers;
                        return [4 /*yield*/, this.catalogue()];
                    case 1: return [2 /*return*/, _a.apply(this, [_b.sent()])];
                }
            });
        });
    };
    LupusSenseiPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a, body, listed, pageTitle, chapters, seen, group, walk, cover;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.getHtml(this.resolveUrl(novelPath))];
                    case 1:
                        $ = _a.apply(void 0, [_b.sent()]);
                        body = $('.post-body').first();
                        body.find('script, style').remove();
                        return [4 /*yield*/, this.catalogue()
                                .then(function (novels) { return novels.find(function (novel) { return novel.path === novelPath; }); })
                                .catch(function () { return undefined; })];
                    case 2:
                        listed = _b.sent();
                        pageTitle = this.cleanText($('h3.post-title, h1.post-title').first().text())
                            .replace(/\s*[-–]?\s*Chapter List$/i, '')
                            .trim();
                        chapters = [];
                        seen = new Set();
                        group = '';
                        walk = function (node) {
                            if (node.type === 'text') {
                                var match = CHAPTER_GROUP.exec(_this.cleanText(node.data || ''));
                                if (match)
                                    group = match[1];
                                return;
                            }
                            if (node.type !== 'tag')
                                return;
                            if (node.name === 'a') {
                                var path = _this.postPath($(node).attr('href'));
                                var name_1 = _this.cleanText($(node).text());
                                if (!path || !name_1 || NOT_CHAPTER.test(name_1) || seen.has(path))
                                    return;
                                seen.add(path);
                                chapters.push({
                                    name: group && /^ep\b/i.test(name_1) ? "".concat(group, " - ").concat(name_1) : name_1,
                                    path: path,
                                });
                                return;
                            }
                            (node.children || []).forEach(walk);
                        };
                        body.contents().each(function (_, node) { return walk(node); });
                        if (!chapters.length) {
                            throw new Error('Lupus-sensei: no chapters were found for this novel.');
                        }
                        cover = this.findCover($, body);
                        return [2 /*return*/, {
                                path: novelPath,
                                name: (listed === null || listed === void 0 ? void 0 : listed.name) || pageTitle || 'Untitled',
                                cover: cover,
                                chapters: chapters,
                            }];
                }
            });
        });
    };
    LupusSenseiPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a, body, first, blank, chapter;
            var _this = this;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.getHtml(this.resolveUrl(chapterPath))];
                    case 1:
                        $ = _a.apply(void 0, [_c.sent()]);
                        body = $('.post-body').first();
                        body
                            .find('script, style, noscript, iframe, object, embed, form, svg, base, meta, .adsbygoogle')
                            .remove();
                        // Word-export leftovers (conditional comments) sit inside the post.
                        body
                            .find('*')
                            .addBack()
                            .contents()
                            .filter(function (_, node) { return node.type === 'comment'; })
                            .remove();
                        // Pasted Word markup carries megabytes of inline styling: keep only the
                        // attributes that matter for reading.
                        body.find('span, font').each(function (_, el) {
                            $(el).replaceWith($(el).contents());
                        });
                        body.find('*').each(function (_, el) {
                            if (el.type !== 'tag')
                                return;
                            for (var _i = 0, _a = Object.entries(el.attribs); _i < _a.length; _i++) {
                                var _b = _a[_i], attr = _b[0], value = _b[1];
                                // Links and images must stay http(s) or relative: the HTML is shown
                                // verbatim, so `javascript:` and similar schemes must not survive.
                                if (!KEEP_ATTRIBUTES.has(attr) ||
                                    ((attr === 'href' || attr === 'src') && !isSafeUrl(value))) {
                                    $(el).removeAttr(attr);
                                }
                            }
                        });
                        body.find('p, div').each(function (_, el) {
                            var node = $(el);
                            if (!node.find('img, hr').length &&
                                !_this.cleanText(node.text()) &&
                                !node.find('p, div').length) {
                                node.remove();
                            }
                        });
                        // Posts often open with a few blank lines.
                        for (first = body.contents().first(); first.length;) {
                            blank = first.is('br') ||
                                (first[0].type === 'text' && !this.cleanText(first.text()));
                            if (!blank)
                                break;
                            first.remove();
                            first = body.contents().first();
                        }
                        chapter = ((_b = body.html()) === null || _b === void 0 ? void 0 : _b.trim()) || '';
                        if (this.cleanText((0, cheerio_1.load)(chapter).text()).length < 100) {
                            throw new Error('Lupus-sensei: no readable chapter text found.');
                        }
                        return [2 /*return*/, chapter];
                }
            });
        });
    };
    LupusSenseiPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var tokens, matches;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        tokens = searchTerm.toLowerCase().split(/\s+/).filter(Boolean);
                        if (!tokens.length || pageNo > 1)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, this.catalogue()];
                    case 1:
                        matches = (_a.sent()).filter(function (novel) {
                            return tokens.every(function (token) { return novel.name.toLowerCase().includes(token); });
                        });
                        return [2 /*return*/, matches.length ? this.withCovers(matches) : []];
                }
            });
        });
    };
    return LupusSenseiPlugin;
}());
exports.default = new LupusSenseiPlugin();
