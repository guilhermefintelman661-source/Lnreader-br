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
var novelStatus_1 = require("@libs/novelStatus");
var cheerio_1 = require("cheerio");
/** WordPress caps `per_page` at 100. */
var PER_PAGE = 100;
/** Slugs sent per request when resolving a table of contents to posts. */
var SLUG_CHUNK = 40;
/** Upper bound on search result pages read for one novel. */
var MAX_SEARCH_PAGES = 5;
/** Pages that collect something other than one translated novel. */
var NON_NOVEL_SLUGS = ['manga', 'drama-cds', 'teasers', 'short-stories'];
/** Status pages: each lists the novels that currently belong to it. */
var STATUS_PAGES = {
    current: novelStatus_1.NovelStatus.Ongoing,
    complete: novelStatus_1.NovelStatus.Completed,
    dropped: novelStatus_1.NovelStatus.Cancelled,
};
/** A chapter link in a table of contents, e.g. `/2024/09/12/some-slug/`. */
var CHAPTER_HREF = /^https?:\/\/wwaraitai\.co(\/\d{4}\/\d{2}\/\d{2}\/[^?#]+)/i;
/**
 * 何も分からないけど (Nani Mo Wakaranai Kedo, wwaraitai.co) is a WordPress.com
 * blog of Japanese web-novel translations. The theme has no stable markup, so
 * this plugin uses the public WordPress REST API instead:
 *
 * - Every novel is a page (summary, author, a table of contents). The
 *   Current / Complete / Dropped pages tell which novels are in which state.
 * - Every chapter is a dated post. The tables of contents are maintained by
 *   hand and several are behind the posts, so a novel's chapters are the
 *   union of its table of contents and the posts whose title starts with the
 *   novel's title, in publication order.
 */
var WwaraitaiPlugin = /** @class */ (function () {
    function WwaraitaiPlugin() {
        var _this = this;
        this.id = 'wwaraitai';
        this.name = 'Nani Mo Wakaranai Kedo';
        this.icon = 'src/en/wwaraitai/icon.png';
        this.site = 'https://wwaraitai.co';
        this.version = '1.0.1';
        this.api = this.site + '/wp-json/wp/v2';
        this.filters = {
            status: {
                label: 'Status',
                value: 'all',
                options: [
                    { label: 'All', value: 'all' },
                    { label: 'Current', value: novelStatus_1.NovelStatus.Ongoing },
                    { label: 'Complete', value: novelStatus_1.NovelStatus.Completed },
                    { label: 'Dropped', value: novelStatus_1.NovelStatus.Cancelled },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
        };
        this.resolveUrl = function (path) { return _this.site + _this.toPath(path); };
    }
    WwaraitaiPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var wanted, novels;
            var _this = this;
            var _c;
            var filters = _b.filters;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        // The catalogue is small and returned as a single page.
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        wanted = (_c = filters === null || filters === void 0 ? void 0 : filters.status) === null || _c === void 0 ? void 0 : _c.value;
                        return [4 /*yield*/, this.catalogue()];
                    case 1:
                        novels = _d.sent();
                        return [2 /*return*/, novels
                                .filter(function (novel) { return !wanted || wanted === 'all' || novel.status === wanted; })
                                .map(function (novel) { return _this.toItem(novel); })];
                }
            });
        });
    };
    WwaraitaiPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var needle, novels;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        needle = this.searchKey(searchTerm);
                        return [4 /*yield*/, this.catalogue()];
                    case 1:
                        novels = _a.sent();
                        return [2 /*return*/, novels
                                .filter(function (novel) { return _this.searchKey(novel.name).indexOf(needle) !== -1; })
                                .map(function (novel) { return _this.toItem(novel); })];
                }
            });
        });
    };
    WwaraitaiPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var slug, page, name, $, novel, author, summary, statuses, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        slug = this.lastSegment(novelPath);
                        return [4 /*yield*/, this.fetchList("/pages?slug=".concat(slug, "&_fields=id,slug,link,title,content"))];
                    case 1:
                        page = (_b.sent())[0];
                        if (!page) {
                            throw new Error("Nani Mo Wakaranai Kedo: novel not found at ".concat(novelPath));
                        }
                        name = this.decode(page.title.rendered);
                        $ = (0, cheerio_1.load)("<div id=\"page\">".concat(page.content.rendered, "</div>"));
                        novel = {
                            path: this.toPath(page.link),
                            name: name,
                            cover: this.coverOf($),
                            chapters: [],
                        };
                        author = this.field($, 'Author');
                        if (author)
                            novel.author = author;
                        summary = this.summaryOf($);
                        if (summary)
                            novel.summary = summary;
                        return [4 /*yield*/, this.statusMap()];
                    case 2:
                        statuses = _b.sent();
                        novel.status = statuses[novel.path] || novelStatus_1.NovelStatus.Unknown;
                        _a = novel;
                        return [4 /*yield*/, this.fetchChapters($, name)];
                    case 3:
                        _a.chapters = _b.sent();
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    WwaraitaiPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var slug, post, html, $, root, nav;
            var _this = this;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        slug = this.lastSegment(chapterPath);
                        return [4 /*yield*/, this.fetchList("/posts?slug=".concat(slug, "&_fields=id,slug,content"))];
                    case 1:
                        post = (_b.sent())[0];
                        html = ((_a = post === null || post === void 0 ? void 0 : post.content) === null || _a === void 0 ? void 0 : _a.rendered) || '';
                        if (!post || !html.trim()) {
                            throw new Error("Nani Mo Wakaranai Kedo: no chapter text at ".concat(chapterPath));
                        }
                        $ = (0, cheerio_1.load)("<div id=\"chapter\">".concat(html, "</div>"));
                        root = $('#chapter');
                        root.find('script, style, .sharedaddy, .jp-relatedposts').remove();
                        nav = root
                            .children('p')
                            .filter(function (_, el) { return /Table of Contents/i.test($(el).text()); })
                            .last();
                        if (nav.length > 0) {
                            nav.nextAll().remove();
                            nav.remove();
                        }
                        // Donation and commission requests are the translator's footer notes.
                        root.children('p').each(function (_, el) {
                            var p = $(el);
                            var text = _this.normalizeText(p.text());
                            var hasLink = p.find('a[href*="ko-fi.com"], a[href*="fiverr.com"]');
                            if (hasLink.length > 0 ||
                                /^Please also consider donating to my ko-fi/i.test(text) ||
                                /^Have a Japanese story/i.test(text)) {
                                p.remove();
                            }
                        });
                        return [2 /*return*/, root.html() || ''];
                }
            });
        });
    };
    /** Every translated novel, newest page first, with its state when known. */
    WwaraitaiPlugin.prototype.catalogue = function () {
        return __awaiter(this, void 0, void 0, function () {
            var pages, statuses, novels, _i, pages_1, page, $, path;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.fetchList("/pages?per_page=".concat(PER_PAGE, "&_fields=id,slug,link,title,content"))];
                    case 1:
                        pages = _a.sent();
                        statuses = this.statusesFrom(pages);
                        novels = [];
                        for (_i = 0, pages_1 = pages; _i < pages_1.length; _i++) {
                            page = pages_1[_i];
                            if (NON_NOVEL_SLUGS.indexOf(page.slug) !== -1)
                                continue;
                            $ = (0, cheerio_1.load)("<div id=\"page\">".concat(page.content.rendered, "</div>"));
                            if (this.chapterLinks($).length === 0)
                                continue;
                            path = this.toPath(page.link);
                            novels.push({
                                slug: page.slug,
                                name: this.decode(page.title.rendered),
                                path: path,
                                cover: this.coverOf($),
                                status: statuses[path] || novelStatus_1.NovelStatus.Unknown,
                            });
                        }
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    WwaraitaiPlugin.prototype.statusMap = function () {
        return __awaiter(this, void 0, void 0, function () {
            var slugs, pages;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        slugs = Object.keys(STATUS_PAGES)
                            .map(function (slug) { return "slug[]=".concat(slug); })
                            .join('&');
                        return [4 /*yield*/, this.fetchList("/pages?".concat(slugs, "&_fields=id,slug,link,title,content"))];
                    case 1:
                        pages = _a.sent();
                        return [2 /*return*/, this.statusesFrom(pages)];
                }
            });
        });
    };
    /** Map novel path -> state from the Current / Complete / Dropped pages. */
    WwaraitaiPlugin.prototype.statusesFrom = function (pages) {
        var _this = this;
        var map = {};
        var _loop_1 = function (page) {
            var status_1 = STATUS_PAGES[page.slug];
            if (!status_1)
                return "continue";
            var $ = (0, cheerio_1.load)("<div id=\"page\">".concat(page.content.rendered, "</div>"));
            $('a[href]').each(function (_, el) {
                var href = $(el).attr('href') || '';
                if (/^https?:\/\/wwaraitai\.co\/[^/?#]+\/?$/i.test(href)) {
                    map[_this.toPath(href)] = status_1;
                }
            });
        };
        for (var _i = 0, pages_2 = pages; _i < pages_2.length; _i++) {
            var page = pages_2[_i];
            _loop_1(page);
        }
        return map;
    };
    WwaraitaiPlugin.prototype.toItem = function (novel) {
        return { name: novel.name, path: novel.path, cover: novel.cover };
    };
    /** Chapter links of a novel page, in table-of-contents order. */
    WwaraitaiPlugin.prototype.chapterLinks = function ($) {
        var _this = this;
        var links = [];
        var seen = new Set();
        $('a[href]').each(function (_, el) {
            var match = ($(el).attr('href') || '').match(CHAPTER_HREF);
            if (!match)
                return;
            var path = _this.toPath(match[1]);
            if (seen.has(path))
                return;
            seen.add(path);
            links.push({ path: path, label: _this.normalizeText($(el).text()) });
        });
        return links;
    };
    WwaraitaiPlugin.prototype.fetchChapters = function ($, novelName) {
        return __awaiter(this, void 0, void 0, function () {
            var links, labels, posts, i, slugs, found, _i, found_1, post, first, stem, extras, page, found, _a, found_2, post, path, title, all;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        links = this.chapterLinks($);
                        labels = new Map(links.map(function (link) { return [link.path, link.label]; }));
                        posts = new Map();
                        i = 0;
                        _b.label = 1;
                    case 1:
                        if (!(i < links.length)) return [3 /*break*/, 4];
                        slugs = links
                            .slice(i, i + SLUG_CHUNK)
                            .map(function (link) { return "slug[]=".concat(_this.lastSegment(link.path)); })
                            .join('&');
                        return [4 /*yield*/, this.fetchList("/posts?".concat(slugs, "&per_page=").concat(PER_PAGE, "&_fields=id,slug,link,date,title"))];
                    case 2:
                        found = _b.sent();
                        for (_i = 0, found_1 = found; _i < found_1.length; _i++) {
                            post = found_1[_i];
                            posts.set(this.toPath(post.link), post);
                        }
                        _b.label = 3;
                    case 3:
                        i += SLUG_CHUNK;
                        return [3 /*break*/, 1];
                    case 4:
                        first = links.length > 0 ? posts.get(links[0].path) : undefined;
                        stem = this.stripTags(first ? this.decode(first.title.rendered) : novelName);
                        extras = new Map();
                        page = 1;
                        _b.label = 5;
                    case 5:
                        if (!(page <= MAX_SEARCH_PAGES)) return [3 /*break*/, 8];
                        return [4 /*yield*/, this.fetchList("/posts?search=".concat(encodeURIComponent(stem), "&per_page=").concat(PER_PAGE) +
                                "&page=".concat(page, "&_fields=id,slug,link,date,title"))];
                    case 6:
                        found = _b.sent();
                        for (_a = 0, found_2 = found; _a < found_2.length; _a++) {
                            post = found_2[_a];
                            path = this.toPath(post.link);
                            title = this.decode(post.title.rendered);
                            if (!posts.has(path) &&
                                title.indexOf(stem) === 0 &&
                                /^(\s|$)/.test(title.slice(stem.length))) {
                                extras.set(path, post);
                            }
                        }
                        if (found.length < PER_PAGE)
                            return [3 /*break*/, 8];
                        _b.label = 7;
                    case 7:
                        page++;
                        return [3 /*break*/, 5];
                    case 8:
                        all = [];
                        posts.forEach(function (post, path) {
                            all.push({ path: path, post: post, label: labels.get(path) || '' });
                        });
                        extras.forEach(function (post, path) {
                            all.push({ path: path, post: post, label: _this.extraLabel(post, stem) });
                        });
                        all.sort(function (a, b) {
                            return a.post.date === b.post.date
                                ? a.post.id - b.post.id
                                : a.post.date < b.post.date
                                    ? -1
                                    : 1;
                        });
                        return [2 /*return*/, all.map(function (item, index) { return ({
                                name: item.label ||
                                    _this.extraLabel(item.post, stem) ||
                                    "Chapter ".concat(index + 1),
                                path: item.path,
                                releaseTime: item.post.date,
                                chapterNumber: index + 1,
                            }); })];
                }
            });
        });
    };
    /** Remove every trailing "[...]" tag: "Title [Chapter 1] [R-18]" -> "Title". */
    WwaraitaiPlugin.prototype.stripTags = function (title) {
        return title.replace(/(?:\s*\[[^\]]*\])+\s*$/, '');
    };
    /** "Novel title [Chapter Seven]" -> "Chapter Seven". */
    WwaraitaiPlugin.prototype.extraLabel = function (post, stem) {
        var title = this.decode(post.title.rendered);
        var rest = title.indexOf(stem) === 0 ? title.slice(stem.length) : title;
        return this.normalizeText(rest.replace(/[[\]]/g, ' '));
    };
    /** First illustration on the novel page, when there is one. */
    WwaraitaiPlugin.prototype.coverOf = function ($) {
        var src = $('img').first().attr('src');
        return src ? src.replace(/&#038;/g, '&') : undefined;
    };
    /** Value of a "Label: value" paragraph at the top of a novel page. */
    WwaraitaiPlugin.prototype.field = function ($, label) {
        var _this = this;
        var value;
        $('p').each(function (_, el) {
            if (value !== undefined)
                return;
            var text = _this.normalizeText($(el).text());
            var match = text.match(new RegExp("^".concat(label, ":\\s*(.+)$"), 'i'));
            if (match)
                value = match[1];
        });
        return value;
    };
    /** Paragraphs after "Summary:" up to the next labelled field or heading. */
    WwaraitaiPlugin.prototype.summaryOf = function ($) {
        var _this = this;
        var parts = [];
        var inSummary = false;
        $('#page')
            .children()
            .each(function (_, el) {
            var node = $(el);
            if (node.is('h1, h2, h3, h4, h5, h6, ul, ol')) {
                inSummary = false;
                return;
            }
            if (!node.is('p'))
                return;
            var text = _this.normalizeText(node.text());
            var start = text.match(/^Summary:\s*(.*)$/i);
            if (start) {
                inSummary = true;
                if (start[1])
                    parts.push(start[1]);
                return;
            }
            if (inSummary && /^[A-Z][A-Za-z ]{2,20}:/.test(text)) {
                inSummary = false;
                return;
            }
            if (inSummary && text)
                parts.push(text);
        });
        return parts.length > 0 ? parts.join('\n\n') : undefined;
    };
    /** Fetch a REST collection; WordPress answers 400 for a page past the end. */
    WwaraitaiPlugin.prototype.fetchList = function (route) {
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
    /** Lowercase with typographic quotes flattened so "Villainess'" matches. */
    WwaraitaiPlugin.prototype.searchKey = function (text) {
        return this.normalizeText(text)
            .toLowerCase()
            .replace(/[‘’]/g, "'")
            .replace(/[“”]/g, '"');
    };
    /** Site-relative path with a trailing slash, e.g. `/2022/08/05/slug/`. */
    WwaraitaiPlugin.prototype.toPath = function (href) {
        var raw = href.trim();
        var sameSite = raw.match(/^https?:\/\/(?:www\.)?wwaraitai\.co(\/.*)?$/i);
        var clean = (sameSite ? sameSite[1] || '/' : raw).split(/[?#]/)[0];
        var path = clean.charAt(0) === '/' ? clean : '/' + clean;
        return path.charAt(path.length - 1) === '/' ? path : path + '/';
    };
    /** Last path segment, still percent-encoded as WordPress stores slugs. */
    WwaraitaiPlugin.prototype.lastSegment = function (path) {
        var parts = this.toPath(path).split('/').filter(Boolean);
        return parts[parts.length - 1] || '';
    };
    WwaraitaiPlugin.prototype.decode = function (html) {
        return this.normalizeText((0, cheerio_1.load)("<p>".concat(html, "</p>"))('p').text());
    };
    WwaraitaiPlugin.prototype.normalizeText = function (text) {
        return text.replace(/\s+/g, ' ').trim();
    };
    return WwaraitaiPlugin;
}());
exports.default = new WwaraitaiPlugin();
