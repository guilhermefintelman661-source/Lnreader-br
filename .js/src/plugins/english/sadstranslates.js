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
/** The catch-all category the site files non-novel posts under. */
var UNCATEGORIZED = 'uncategorized';
/**
 * Where each novel category keeps its project page (cover, author and
 * synopsis). The page slugs do not follow the category slugs, so they are
 * listed here; a category that is not listed still shows up with its chapters.
 * `postSlug` is for the one project whose description is a post in its own
 * category rather than a page.
 */
var PROJECTS = {
    'executed-necromancer': { pageSlug: 'executed-necromancer' },
    'forbidden-master': { pageSlug: 'forbidden-master' },
    'god-slaying-demon-king': { pageSlug: 'god-slaying-demon-king' },
    'healer-in-the-abyss': {
        postSlug: 'the-healer-abandoned-by-her-comrades-and-thrown-into-the-abyss-meets-the-%e3%80%8eking-of-the-demons%e3%80%8f',
    },
    'maiden-game-hard-mode': { pageSlug: 'living-a-maiden-game-in-hard-mode' },
    'refrain-game': { pageSlug: 'refrain-game' },
    'so-ill-kill-you': { pageSlug: 'so-i-will-kill-you-here' },
    'super-dreadnought-villainess': {
        pageSlug: 'super-dreadnought-cheat-villainess',
    },
};
/**
 * Chapters the site filed under the wrong category (or none) are found again
 * by searching for the novel's title. Titles are matched by this pattern;
 * unlisted novels match titles that start with the novel's name.
 */
var MISFILED = {
    shorts: { search: 'Short', pattern: /\d{4} Short$/i },
};
/**
 * Sads Translates (sadstranslates.page) is a WordPress.com blog, so this
 * plugin reads the public WordPress.com REST API
 * (`public-api.wordpress.com/wp/v2/sites/<site>`) instead of its theme markup:
 *
 * - Every novel is a post category, and its chapters are the dated posts in
 *   that category.
 * - Cover, author and synopsis come from the novel's project page.
 * - The Projects page lists which novels are still Active or Completed.
 * - The site's own search returns chapter posts, so search matches the (few)
 *   novel titles instead, like other translator-blog plugins here.
 */
var SadsTranslatesPlugin = /** @class */ (function () {
    function SadsTranslatesPlugin() {
        var _this = this;
        this.id = 'sadstranslates';
        this.name = 'Sads Translates';
        this.icon = 'src/en/sadstranslates/icon.png';
        this.site = 'https://sadstranslates.page';
        this.version = '1.0.1';
        this.filters = undefined;
        this.api = 'https://public-api.wordpress.com/wp/v2/sites/sadstranslates.page';
        this.resolveUrl = function (path) { return _this.site + _this.toPath(path); };
    }
    SadsTranslatesPlugin.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, this.listNovels(pageNo, '')];
            });
        });
    };
    SadsTranslatesPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, this.listNovels(pageNo, searchTerm)];
            });
        });
    };
    SadsTranslatesPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var slug, categories, category, project, _a, chapters, details, status;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        slug = this.lastSegment(novelPath);
                        return [4 /*yield*/, this.fetchCategories()];
                    case 1:
                        categories = _b.sent();
                        category = categories.filter(function (item) { return item.slug === slug; })[0];
                        if (!category) {
                            throw new Error("Sads Translates: novel not found at ".concat(novelPath));
                        }
                        project = PROJECTS[category.slug];
                        return [4 /*yield*/, Promise.all([
                                this.fetchChapters(category, categories, project === null || project === void 0 ? void 0 : project.postSlug),
                                this.fetchProjectDetails(project),
                                this.fetchStatus(project),
                            ])];
                    case 2:
                        _a = _b.sent(), chapters = _a[0], details = _a[1], status = _a[2];
                        return [2 /*return*/, {
                                path: this.toCategoryPath(category.slug),
                                name: this.decode(category.name),
                                cover: details.cover,
                                author: details.author,
                                summary: details.summary,
                                status: status,
                                chapters: chapters,
                            }];
                }
            });
        });
    };
    SadsTranslatesPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var slug, posts, html, $, root;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        slug = this.lastSegment(chapterPath);
                        return [4 /*yield*/, this.fetchList("/posts?slug=".concat(slug, "&_fields=id,slug,link,title,date,content"))];
                    case 1:
                        posts = _c.sent();
                        html = ((_b = (_a = posts[0]) === null || _a === void 0 ? void 0 : _a.content) === null || _b === void 0 ? void 0 : _b.rendered) || '';
                        if (!html.trim()) {
                            throw new Error("Sads Translates: no chapter text at ".concat(chapterPath));
                        }
                        $ = (0, cheerio_1.load)("<div id=\"chapter\">".concat(html, "</div>"));
                        root = $('#chapter');
                        root.find('script, style, iframe, .wp-block-embed, .sharedaddy').remove();
                        root.find('p').each(function (_, el) {
                            var paragraph = $(el);
                            var text = paragraph
                                .text()
                                .replace(/[\s\u3000]+/g, ' ')
                                .trim();
                            var hasImage = paragraph.find('img').length > 0;
                            // Previous / TOC / Preview links above and below the text, and the
                            // empty spacer paragraphs the translator uses between lines.
                            var isNavigation = /^((previous|next|toc|preview|teaser)[\s|\u2013-]*)+$/i.test(text);
                            if (!hasImage && (!text || isNavigation)) {
                                paragraph.remove();
                            }
                        });
                        return [2 /*return*/, root.html() || ''];
                }
            });
        });
    };
    /** Novels are the post categories, biggest first. */
    SadsTranslatesPlugin.prototype.listNovels = function (pageNo, searchTerm) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, categories, covers, needle;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        // The site has only a handful of novels, so they all fit on one page.
                        if (pageNo > 1) {
                            return [2 /*return*/, []];
                        }
                        return [4 /*yield*/, Promise.all([
                                this.fetchCategories(),
                                this.fetchCovers(),
                            ])];
                    case 1:
                        _a = _b.sent(), categories = _a[0], covers = _a[1];
                        needle = this.searchKey(searchTerm);
                        return [2 /*return*/, categories
                                .filter(function (category) { return category.slug !== UNCATEGORIZED && category.count > 0; })
                                .map(function (category) { return ({
                                name: _this.decode(category.name),
                                path: _this.toCategoryPath(category.slug),
                                cover: covers[category.slug],
                            }); })
                                .filter(function (novel) { return _this.searchKey(novel.name).indexOf(needle) !== -1; })];
                }
            });
        });
    };
    /** Lowercase with typographic quotes flattened so "I'll" matches. */
    SadsTranslatesPlugin.prototype.searchKey = function (text) {
        return this.normalizeText(text)
            .toLowerCase()
            .replace(/[\u2018\u2019]/g, "'")
            .replace(/[\u201c\u201d]/g, '"');
    };
    /** Every post category, biggest first (the site has only a handful). */
    SadsTranslatesPlugin.prototype.fetchCategories = function () {
        return this.fetchList("/categories?per_page=".concat(PER_PAGE, "&orderby=count&order=desc") +
            '&_fields=id,slug,name,count');
    };
    /** Whether a post title starts with a novel's name ("Name - Chapter 1"). */
    SadsTranslatesPlugin.prototype.startsWithName = function (title, name) {
        var key = this.searchKey(name);
        var text = this.searchKey(title);
        return text.indexOf(key) === 0 && !/[a-z0-9]/.test(text.charAt(key.length));
    };
    /**
     * Chapters are the dated posts of the novel's category, oldest first. The
     * site sometimes files a chapter under another category (or none), so those
     * are searched for by title and merged in, and posts that carry another
     * novel's title are left out.
     */
    SadsTranslatesPlugin.prototype.fetchChapters = function (category, categories, introSlug) {
        return __awaiter(this, void 0, void 0, function () {
            var novelName, otherNames, misfiled, isOwnTitle, posts, page, batch, strays, chapters, prefix, seen, candidates, _i, candidates_1, post, title;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        novelName = this.decode(category.name);
                        otherNames = categories
                            .filter(function (item) { return item.id !== category.id && item.slug !== UNCATEGORIZED; })
                            .map(function (item) { return _this.decode(item.name); });
                        misfiled = MISFILED[category.slug];
                        isOwnTitle = function (title) {
                            return misfiled
                                ? misfiled.pattern.test(title)
                                : _this.startsWithName(title, novelName);
                        };
                        posts = [];
                        page = 1;
                        _a.label = 1;
                    case 1: return [4 /*yield*/, this.fetchList("/posts?categories=".concat(category.id, "&per_page=").concat(PER_PAGE, "&page=").concat(page) +
                            '&orderby=date&order=asc&_fields=id,slug,link,title,date')];
                    case 2:
                        batch = _a.sent();
                        posts.push.apply(posts, batch);
                        if (batch.length < PER_PAGE) {
                            return [3 /*break*/, 4];
                        }
                        _a.label = 3;
                    case 3:
                        page++;
                        return [3 /*break*/, 1];
                    case 4: return [4 /*yield*/, this.fetchList("/posts?search=".concat(encodeURIComponent((misfiled === null || misfiled === void 0 ? void 0 : misfiled.search) || novelName)) +
                            "&categories_exclude=".concat(category.id, "&per_page=").concat(PER_PAGE) +
                            '&_fields=id,slug,link,title,date')];
                    case 5:
                        strays = _a.sent();
                        chapters = [];
                        prefix = new RegExp('^' + this.escapeRegExp(novelName) + '\\s*[\\u2013-]?\\s*', 'i');
                        seen = {};
                        candidates = posts
                            .filter(function (post) {
                            var title = _this.decode(post.title.rendered);
                            return (isOwnTitle(title) ||
                                !otherNames.some(function (other) { return _this.startsWithName(title, other); }));
                        })
                            .concat(strays.filter(function (post) { return isOwnTitle(_this.decode(post.title.rendered)); }))
                            .sort(function (a, b) {
                            return a.date === b.date ? a.id - b.id : a.date < b.date ? -1 : 1;
                        });
                        for (_i = 0, candidates_1 = candidates; _i < candidates_1.length; _i++) {
                            post = candidates_1[_i];
                            // The introduction post is the novel's description, not a chapter.
                            if (seen[post.id] ||
                                (introSlug && post.slug.toLowerCase() === introSlug.toLowerCase())) {
                                continue;
                            }
                            seen[post.id] = true;
                            title = this.decode(post.title.rendered);
                            chapters.push({
                                name: title.replace(prefix, '') || title,
                                path: this.toPath(post.link),
                                releaseTime: post.date,
                                chapterNumber: chapters.length + 1,
                            });
                        }
                        return [2 /*return*/, chapters];
                }
            });
        });
    };
    /** Cover, author and synopsis from the novel's project page or intro post. */
    SadsTranslatesPlugin.prototype.fetchProjectDetails = function (project) {
        return __awaiter(this, void 0, void 0, function () {
            var html, pages, posts, $, lines, start, summary, _i, _a, line, authorLine, image;
            var _b, _c, _d, _e;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        html = '';
                        if (!(project === null || project === void 0 ? void 0 : project.pageSlug)) return [3 /*break*/, 2];
                        return [4 /*yield*/, this.fetchList("/pages?slug=".concat(project.pageSlug, "&_fields=id,slug,content"))];
                    case 1:
                        pages = _f.sent();
                        html = ((_c = (_b = pages[0]) === null || _b === void 0 ? void 0 : _b.content) === null || _c === void 0 ? void 0 : _c.rendered) || '';
                        return [3 /*break*/, 4];
                    case 2:
                        if (!(project === null || project === void 0 ? void 0 : project.postSlug)) return [3 /*break*/, 4];
                        return [4 /*yield*/, this.fetchList("/posts?slug=".concat(project.postSlug, "&_fields=id,slug,content"))];
                    case 3:
                        posts = _f.sent();
                        html = ((_e = (_d = posts[0]) === null || _d === void 0 ? void 0 : _d.content) === null || _e === void 0 ? void 0 : _e.rendered) || '';
                        _f.label = 4;
                    case 4:
                        if (!html) {
                            return [2 /*return*/, {}];
                        }
                        $ = (0, cheerio_1.load)("<div id=\"project\">".concat(html, "</div>"));
                        $('#project br').replaceWith('\n');
                        lines = [];
                        $('#project p').each(function (_, el) {
                            lines.push($(el)
                                .text()
                                .replace(/[ \t\u00a0]+/g, ' ')
                                .replace(/ ?\n ?/g, '\n')
                                .trim());
                        });
                        start = 0;
                        lines.slice(0, 8).forEach(function (line, index) {
                            if (/^(Author|Source)\b/i.test(line)) {
                                start = index + 1;
                            }
                        });
                        summary = [];
                        for (_i = 0, _a = lines.slice(start); _i < _a.length; _i++) {
                            line = _a[_i];
                            if (/^Tags\b/i.test(line) || /^(Prologue|Chapter\s*\d)/i.test(line)) {
                                break;
                            }
                            if (line && !/^(Synopsis|Old title)\b/i.test(line)) {
                                summary.push(line);
                            }
                        }
                        authorLine = lines.find(function (line) { return /^Author\b/i.test(line); });
                        image = $('#project img').first().attr('src');
                        return [2 /*return*/, {
                                cover: image ? image.split('?')[0] : undefined,
                                author: authorLine
                                    ? authorLine.replace(/^Author:?\s*/i, '').trim() || undefined
                                    : undefined,
                                summary: summary.join('\n\n') || undefined,
                            }];
                }
            });
        });
    };
    /** The Projects page groups novels under Active and Completed headings. */
    SadsTranslatesPlugin.prototype.fetchStatus = function (project) {
        return __awaiter(this, void 0, void 0, function () {
            var slug, pages, $, heading, status;
            var _this = this;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        slug = ((project === null || project === void 0 ? void 0 : project.pageSlug) || (project === null || project === void 0 ? void 0 : project.postSlug) || '').toLowerCase();
                        if (!slug) {
                            return [2 /*return*/, novelStatus_1.NovelStatus.Unknown];
                        }
                        return [4 /*yield*/, this.fetchList('/pages?slug=projects&_fields=id,slug,content')];
                    case 1:
                        pages = _c.sent();
                        $ = (0, cheerio_1.load)("<div id=\"projects\">".concat(((_b = (_a = pages[0]) === null || _a === void 0 ? void 0 : _a.content) === null || _b === void 0 ? void 0 : _b.rendered) || '', "</div>"));
                        heading = '';
                        status = novelStatus_1.NovelStatus.Unknown;
                        $('#projects')
                            .find('h2, a')
                            .each(function (_, el) {
                            var node = $(el);
                            if (el.tagName === 'h2') {
                                heading = _this.normalizeText(node.text()).toLowerCase();
                                return;
                            }
                            if (_this.lastSegment(node.attr('href') || '').toLowerCase() !== slug) {
                                return;
                            }
                            if (heading === 'active')
                                status = novelStatus_1.NovelStatus.Ongoing;
                            if (heading === 'completed')
                                status = novelStatus_1.NovelStatus.Completed;
                        });
                        return [2 /*return*/, status];
                }
            });
        });
    };
    /** Cover of every novel from its project page, in a single request. */
    SadsTranslatesPlugin.prototype.fetchCovers = function () {
        return __awaiter(this, void 0, void 0, function () {
            var pageSlugs, pages, covers, _loop_1, _i, _a, key;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        if (this.coverCache) {
                            return [2 /*return*/, this.coverCache];
                        }
                        pageSlugs = Object.keys(PROJECTS)
                            .map(function (key) { return PROJECTS[key].pageSlug; })
                            .filter(Boolean);
                        return [4 /*yield*/, this.fetchList("/pages?slug=".concat(pageSlugs.join(','), "&per_page=").concat(PER_PAGE) +
                                '&_fields=id,slug,content')];
                    case 1:
                        pages = _d.sent();
                        covers = {};
                        _loop_1 = function (key) {
                            var page = pages.filter(function (item) { return item.slug === PROJECTS[key].pageSlug; })[0];
                            var image = (_c = (_b = page === null || page === void 0 ? void 0 : page.content) === null || _b === void 0 ? void 0 : _b.rendered.match(/<img[^>]*?\ssrc="([^"]+)"/i)) === null || _c === void 0 ? void 0 : _c[1];
                            if (image) {
                                covers[key] = image.split('?')[0];
                            }
                        };
                        for (_i = 0, _a = Object.keys(PROJECTS); _i < _a.length; _i++) {
                            key = _a[_i];
                            _loop_1(key);
                        }
                        this.coverCache = covers;
                        return [2 /*return*/, covers];
                }
            });
        });
    };
    /** Fetch a REST collection; WordPress answers 400 for a page past the end. */
    SadsTranslatesPlugin.prototype.fetchList = function (route) {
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
    SadsTranslatesPlugin.prototype.toCategoryPath = function (slug) {
        return "/category/".concat(slug, "/");
    };
    /** Site-relative path with a trailing slash, e.g. `/2019/10/28/prologue/`. */
    SadsTranslatesPlugin.prototype.toPath = function (href) {
        var raw = href.trim();
        var sameSite = raw.match(/^https?:\/\/(?:sadstranslates\.page|sads07\.wordpress\.com)(\/.*)?$/i);
        var clean = (sameSite ? sameSite[1] || '/' : raw).split(/[?#]/)[0];
        var path = clean.charAt(0) === '/' ? clean : '/' + clean;
        return path.charAt(path.length - 1) === '/' ? path : path + '/';
    };
    /** Last path segment, still percent-encoded as WordPress stores slugs. */
    SadsTranslatesPlugin.prototype.lastSegment = function (path) {
        var parts = this.toPath(path).split('/').filter(Boolean);
        return parts[parts.length - 1] || '';
    };
    SadsTranslatesPlugin.prototype.decode = function (html) {
        return this.normalizeText((0, cheerio_1.load)("<p>".concat(html, "</p>"))('p').text());
    };
    SadsTranslatesPlugin.prototype.normalizeText = function (text) {
        return text.replace(/\s+/g, ' ').trim();
    };
    SadsTranslatesPlugin.prototype.escapeRegExp = function (text) {
        return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    };
    return SadsTranslatesPlugin;
}());
exports.default = new SadsTranslatesPlugin();
