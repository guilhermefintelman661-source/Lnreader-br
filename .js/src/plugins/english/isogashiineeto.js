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
var isAbsoluteUrl_1 = require("@libs/isAbsoluteUrl");
/** Hosts that serve this site (custom domain + the wordpress.com mapping). */
var SITE_HOSTS = [
    'isogashiineeto.com',
    'www.isogashiineeto.com',
    'isogashiineeto.wordpress.com',
];
/**
 * Old ToC entries still point at `workingneet.com`, a domain the translator
 * no longer owns (it now shows a parking page). The same posts are still
 * served from the original wordpress.com blog.
 */
var DEAD_HOST = 'workingneet.com';
var DEAD_HOST_REPLACEMENT = 'workingneet.wordpress.com';
/**
 * Every series has a WordPress category that collects the posts published on
 * this domain. The series pages themselves do not link to it, so the mapping
 * is kept here (series page path -> category slug).
 */
var CATEGORY_BY_SERIES = {
    '/neet-hello-work/': 'neet-hello-work',
    '/although-im-a-wizard-with-a-dark-attribute-i-became-a-hero-somehow-i-think-ill-try-my-best-so-that-my-wives-can-live-a-good-life-anyways/': 'dark-magician-hero',
    '/hatena%e2%98%86illusion/': 'hatena%e2%98%86illusion',
    '/kuzukoku/': 'kuzukoku',
};
/**
 * Working NEET Translation (isogashiineeto.com, "NEETO 2!") is a small
 * WordPress.com blog by a single translator. It has no novel database:
 *
 * - The novels are four hand-written *pages* listed in the "Series" menu.
 *   Each page holds the synopsis, author/illustrator and a hand-maintained
 *   table of contents per volume.
 * - The table of contents links across several of the translator's blogs
 *   (lazyneet.wordpress.com, firebirdsnest.org, workingneet.wordpress.com,
 *   isogashiineeto.com) because the project moved between them. Chapter
 *   paths are therefore either site-relative or absolute URLs.
 * - The ToC is not kept up to date (NEET Hello Work stops at volume 8
 *   chapter 5 while the site publishes up to chapter 8), so newer posts are
 *   appended from the series' category archive.
 * - Long chapters are split into numbered sub-pages (`/slug/2/`, `/slug/3/`)
 *   that are linked from a "Pages:" block under the first page.
 * - Search is native WordPress `/?s=term`, which returns posts; hits are
 *   mapped back to their series through the post category.
 */
var IsogashiiNeetPlugin = /** @class */ (function () {
    function IsogashiiNeetPlugin() {
        var _this = this;
        this.id = 'isogashiineeto';
        this.name = 'Working NEET Translation';
        this.icon = 'src/en/isogashiineeto/icon.png';
        this.site = 'https://isogashiineeto.com';
        this.version = '1.0.1';
        this.filters = undefined;
        this.resolveUrl = function (path) { return _this.toUrl(path); };
    }
    IsogashiiNeetPlugin.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                // The whole catalogue is the "Series" menu: there is no paginated browse.
                if (pageNo > 1) {
                    return [2 /*return*/, []];
                }
                return [2 /*return*/, this.fetchCatalog()];
            });
        });
    };
    IsogashiiNeetPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var path, $, _a, content, name, novel, chapters, categorySlug, newer, _i, newer_1, post;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        path = this.toPath(novelPath);
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.fetchHtml(this.site + path)];
                    case 1:
                        $ = _a.apply(void 0, [_b.sent()]);
                        content = this.entryContent($);
                        if (content.length === 0) {
                            throw new Error("Working NEET Translation: no series page at ".concat(path));
                        }
                        name = this.normalizeText($('#main h1.entry-title').first().text());
                        if (!name) {
                            throw new Error("Working NEET Translation: missing title at ".concat(path));
                        }
                        novel = {
                            path: path,
                            name: name,
                            cover: this.firstImage(content),
                        };
                        this.applyMetadata(content, $, novel);
                        chapters = this.parseToc(content, $);
                        if (chapters.length === 0) {
                            throw new Error("Working NEET Translation: no chapters found at ".concat(path));
                        }
                        categorySlug = CATEGORY_BY_SERIES[path];
                        if (!categorySlug) return [3 /*break*/, 3];
                        return [4 /*yield*/, this.fetchNewerPosts(categorySlug, chapters)];
                    case 2:
                        newer = _b.sent();
                        for (_i = 0, newer_1 = newer; _i < newer_1.length; _i++) {
                            post = newer_1[_i];
                            chapters.push({
                                name: post.title,
                                path: post.path,
                                releaseTime: post.date,
                            });
                        }
                        _b.label = 3;
                    case 3:
                        chapters.forEach(function (chapter, index) {
                            chapter.chapterNumber = index + 1;
                        });
                        novel.chapters = chapters;
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    IsogashiiNeetPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var url, firstPage, _a, pageUrls, parts, _i, pageUrls_1, pageUrl, page, _b, html;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        url = this.toUrl(chapterPath);
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.fetchHtml(url)];
                    case 1:
                        firstPage = _a.apply(void 0, [_c.sent()]);
                        pageUrls = [];
                        firstPage('.page-links a').each(function (i, el) {
                            var href = firstPage(el).attr('href');
                            if (href && pageUrls.indexOf(href) === -1) {
                                pageUrls.push(href);
                            }
                        });
                        parts = [this.chapterHtml(firstPage, chapterPath)];
                        _i = 0, pageUrls_1 = pageUrls;
                        _c.label = 2;
                    case 2:
                        if (!(_i < pageUrls_1.length)) return [3 /*break*/, 5];
                        pageUrl = pageUrls_1[_i];
                        _b = cheerio_1.load;
                        return [4 /*yield*/, this.fetchHtml(pageUrl)];
                    case 3:
                        page = _b.apply(void 0, [_c.sent()]);
                        parts.push(this.chapterHtml(page, chapterPath));
                        _c.label = 4;
                    case 4:
                        _i++;
                        return [3 /*break*/, 2];
                    case 5:
                        html = parts.join('\n').trim();
                        if (!html) {
                            throw new Error("Working NEET Translation: empty chapter ".concat(url));
                        }
                        return [2 /*return*/, html];
                }
            });
        });
    };
    IsogashiiNeetPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var term, catalog, byPath, _i, catalog_1, novel, results, seen, add, _a, catalog_2, novel, html, $;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        // Only four series exist, so every result is found on the first page.
                        if (pageNo > 1) {
                            return [2 /*return*/, []];
                        }
                        term = searchTerm.trim().toLowerCase();
                        if (!term) {
                            return [2 /*return*/, []];
                        }
                        return [4 /*yield*/, this.fetchCatalog()];
                    case 1:
                        catalog = _b.sent();
                        byPath = {};
                        for (_i = 0, catalog_1 = catalog; _i < catalog_1.length; _i++) {
                            novel = catalog_1[_i];
                            byPath[novel.path] = novel;
                        }
                        results = [];
                        seen = {};
                        add = function (novel) {
                            if (novel && !seen[novel.path]) {
                                seen[novel.path] = true;
                                results.push(novel);
                            }
                        };
                        // The series' own titles are not part of WordPress search, so match them
                        // directly first.
                        for (_a = 0, catalog_2 = catalog; _a < catalog_2.length; _a++) {
                            novel = catalog_2[_a];
                            if (novel.name.toLowerCase().indexOf(term) !== -1) {
                                add(novel);
                            }
                        }
                        return [4 /*yield*/, this.fetchHtml("".concat(this.site, "/?s=").concat(encodeURIComponent(searchTerm.trim())))];
                    case 2:
                        html = _b.sent();
                        $ = (0, cheerio_1.load)(html);
                        $('#main article .cat-links a').each(function (i, el) {
                            var slug = _this.categorySlug($(el).attr('href') || '');
                            for (var seriesPath in CATEGORY_BY_SERIES) {
                                if (CATEGORY_BY_SERIES[seriesPath] === slug) {
                                    add(byPath[seriesPath]);
                                }
                            }
                        });
                        return [2 /*return*/, results];
                }
            });
        });
    };
    /** Series from the "Series" sub-menu, each with the cover of its page. */
    IsogashiiNeetPlugin.prototype.fetchCatalog = function () {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a, entries, seen;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.fetchHtml(this.site + '/')];
                    case 1:
                        $ = _a.apply(void 0, [_b.sent()]);
                        entries = [];
                        seen = {};
                        $('#site-navigation .sub-menu a').each(function (i, el) {
                            var href = $(el).attr('href');
                            var name = _this.normalizeText($(el).text());
                            if (!href || !name) {
                                return;
                            }
                            var path = _this.toPath(href);
                            if ((0, isAbsoluteUrl_1.isUrlAbsolute)(path) || seen[path]) {
                                return;
                            }
                            seen[path] = true;
                            entries.push({ name: name, path: path });
                        });
                        if (entries.length === 0) {
                            throw new Error('Working NEET Translation: no series in the site menu');
                        }
                        return [2 /*return*/, Promise.all(entries.map(function (entry) { return __awaiter(_this, void 0, void 0, function () {
                                var cover, page, _a, e_1;
                                return __generator(this, function (_b) {
                                    switch (_b.label) {
                                        case 0:
                                            _b.trys.push([0, 2, , 3]);
                                            _a = cheerio_1.load;
                                            return [4 /*yield*/, this.fetchHtml(this.site + entry.path)];
                                        case 1:
                                            page = _a.apply(void 0, [_b.sent()]);
                                            cover = this.firstImage(this.entryContent(page)) || cover;
                                            return [3 /*break*/, 3];
                                        case 2:
                                            e_1 = _b.sent();
                                            return [3 /*break*/, 3];
                                        case 3: return [2 /*return*/, { name: entry.name, path: entry.path, cover: cover }];
                                    }
                                });
                            }); }))];
                }
            });
        });
    };
    /** Author, illustrator and synopsis from the paragraphs above the ToC. */
    IsogashiiNeetPlugin.prototype.applyMetadata = function (content, $, novel) {
        var _this = this;
        content.children('p').each(function (i, el) {
            var text = _this.normalizeText($(el).text());
            var synopsis = text.match(/^Synopsis\s*:\s*(.+)$/i);
            if (synopsis) {
                novel.summary = synopsis[1];
                return;
            }
            var author = text.match(/^Author\s*:\s*(.+)$/i);
            if (author) {
                novel.author = author[1];
                return;
            }
            var artist = text.match(/^Illustrators?\s*:\s*(.+)$/i);
            if (artist) {
                novel.artist = artist[1];
            }
        });
    };
    /**
     * Chapters from the volume lists. Every link inside a top-level list is a
     * chapter; the volume comes from the nearest "Volume N" heading above the
     * list and nested list labels ("Chapter 3") become part of the name.
     */
    IsogashiiNeetPlugin.prototype.parseToc = function (content, $) {
        var _this = this;
        var chapters = [];
        var seen = {};
        content.children('ul').each(function (i, list) {
            var volume = _this.volumeLabel($(list), $);
            $(list)
                .find('a')
                .each(function (j, el) {
                var anchor = $(el);
                var href = anchor.attr('href');
                if (!href) {
                    return;
                }
                var path = _this.toPath(href);
                if (!path || seen[path]) {
                    return;
                }
                seen[path] = true;
                var labels = [];
                var linkText = _this.normalizeText(anchor.text());
                anchor.parents('li').each(function (k, li) {
                    var raw = _this.ownText($(li), $);
                    var own = _this.normalizeText(raw).replace(/[:：]$/, '');
                    if (!own) {
                        return;
                    }
                    // The site sometimes splits one word across the list item and
                    // its link (`<li>C<a>hapter 15</a>`): glue those back together.
                    if (k === 0 && /\S$/.test(raw) && /^[a-z]/.test(linkText)) {
                        linkText = own + linkText;
                        return;
                    }
                    labels.unshift(own);
                });
                if (linkText && labels[labels.length - 1] !== linkText) {
                    labels.push(linkText);
                }
                if (volume) {
                    labels.unshift(volume);
                }
                var chapter = {
                    name: labels.join(' - ') || path,
                    path: path,
                };
                var date = _this.dateFromPath(path);
                if (date) {
                    chapter.releaseTime = date;
                }
                chapters.push(chapter);
            });
        });
        return chapters;
    };
    /** "Vol N" from the closest "Volume N ..." element above the list. */
    IsogashiiNeetPlugin.prototype.volumeLabel = function (list, $) {
        var _this = this;
        var label = '';
        list.prevAll().each(function (i, el) {
            if (label) {
                return;
            }
            var match = _this.normalizeText($(el).text()).match(/^Volume\s*(\d+)/i);
            if (match) {
                label = "Vol ".concat(match[1]);
            }
        });
        return label;
    };
    /** Raw text directly inside a list item, without nested lists and links. */
    IsogashiiNeetPlugin.prototype.ownText = function (item, $) {
        var clone = item.clone();
        clone.find('ul, a').remove();
        return $(clone).text();
    };
    /**
     * Posts of the series category that the ToC does not list and that are not
     * older than its latest entry (same-day posts count, since the ToC only
     * carries dates). The archive is newest first, so paging stops at the first
     * page that holds no such post.
     */
    IsogashiiNeetPlugin.prototype.fetchNewerPosts = function (categorySlug, known) {
        return __awaiter(this, void 0, void 0, function () {
            var since, knownPaths, _i, known_1, chapter, newer, _loop_1, this_1, page, state_1;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        since = '';
                        knownPaths = {};
                        for (_i = 0, known_1 = known; _i < known_1.length; _i++) {
                            chapter = known_1[_i];
                            knownPaths[chapter.path] = true;
                            if (chapter.releaseTime && chapter.releaseTime > since) {
                                since = chapter.releaseTime;
                            }
                        }
                        if (!since) {
                            return [2 /*return*/, []];
                        }
                        newer = [];
                        _loop_1 = function (page) {
                            var url, res, $, _b, foundNewer;
                            return __generator(this, function (_c) {
                                switch (_c.label) {
                                    case 0:
                                        url = "".concat(this_1.site, "/category/").concat(categorySlug, "/") +
                                            (page > 1 ? "page/".concat(page, "/") : '');
                                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                                    case 1:
                                        res = _c.sent();
                                        if (res.status === 404) {
                                            return [2 /*return*/, "break"];
                                        }
                                        if (!res.ok) {
                                            throw this_1.httpError(res.status, url);
                                        }
                                        _b = cheerio_1.load;
                                        return [4 /*yield*/, res.text()];
                                    case 2:
                                        $ = _b.apply(void 0, [_c.sent()]);
                                        foundNewer = false;
                                        $('#main article').each(function (i, el) {
                                            var link = $(el).find('h2.entry-title a').first();
                                            var href = link.attr('href');
                                            var datetime = $(el).find('time.entry-date').first().attr('datetime');
                                            if (!href || !datetime) {
                                                return;
                                            }
                                            var date = datetime.substring(0, 10);
                                            var path = _this.toPath(href);
                                            if (date >= since && !knownPaths[path]) {
                                                foundNewer = true;
                                                knownPaths[path] = true;
                                                newer.push({ path: path, title: _this.normalizeText(link.text()), date: date });
                                            }
                                        });
                                        if (!foundNewer || $('#main .nav-previous a').length === 0) {
                                            return [2 /*return*/, "break"];
                                        }
                                        return [2 /*return*/];
                                }
                            });
                        };
                        this_1 = this;
                        page = 1;
                        _a.label = 1;
                    case 1:
                        if (!(page <= 20)) return [3 /*break*/, 4];
                        return [5 /*yield**/, _loop_1(page)];
                    case 2:
                        state_1 = _a.sent();
                        if (state_1 === "break")
                            return [3 /*break*/, 4];
                        _a.label = 3;
                    case 3:
                        page++;
                        return [3 /*break*/, 1];
                    case 4: 
                    // The archive lists posts newest first (same-day posts included), so
                    // reversing it yields publishing order without comparing bare dates.
                    return [2 /*return*/, newer.reverse()];
                }
            });
        });
    };
    /** Clean entry content of one chapter page. */
    IsogashiiNeetPlugin.prototype.chapterHtml = function ($, chapterPath) {
        var _this = this;
        var content = this.entryContent($);
        if (content.length === 0) {
            throw new Error("Working NEET Translation: no content at ".concat(chapterPath));
        }
        content
            .find('script, style, .sharedaddy, #jp-post-flair, .jp-relatedposts, .page-links, #wordads-inline-marker, [id^="atatags"]')
            .remove();
        // "Previous | ToC | Next" bars, as a paragraph or a one-row table.
        content.find('p, table').each(function (i, el) {
            var element = $(el);
            var text = _this.normalizeText(element.text());
            if (text.length < 80 &&
                /\b(previous|prev)\b|\bnext\b/i.test(text) &&
                /\b(toc|contents)\b/i.test(text) &&
                element.find('a').length > 0) {
                element.remove();
            }
        });
        return (content.html() || '').trim();
    };
    IsogashiiNeetPlugin.prototype.firstImage = function (content) {
        var src = content.find('img').first().attr('src');
        if (!src) {
            return undefined;
        }
        return (0, isAbsoluteUrl_1.isUrlAbsolute)(src) ? src : this.site + src;
    };
    IsogashiiNeetPlugin.prototype.entryContent = function ($) {
        var content = $('#main .entry-content').first();
        if (content.length === 0) {
            content = $('.entry-content').first();
        }
        return content;
    };
    /**
     * Site-relative path for this site's own posts and absolute `https://` URL
     * for the translator's other blogs.
     */
    IsogashiiNeetPlugin.prototype.toPath = function (href) {
        var raw = href.trim();
        if (raw.indexOf('//') === 0) {
            raw = 'https:' + raw;
        }
        if (/^https?:\/\//i.test(raw)) {
            var match = raw.match(/^https?:\/\/([^/?#]+)([/?#].*)?$/i);
            if (!match) {
                return '';
            }
            var host = match[1].toLowerCase();
            var rest = (match[2] || '/').split('#')[0];
            if (SITE_HOSTS.indexOf(host) !== -1) {
                return rest;
            }
            if (host === DEAD_HOST || host === 'www.' + DEAD_HOST) {
                host = DEAD_HOST_REPLACEMENT;
            }
            return "https://".concat(host).concat(rest);
        }
        var clean = raw.split('#')[0];
        return clean.charAt(0) === '/' ? clean : '/' + clean;
    };
    IsogashiiNeetPlugin.prototype.toUrl = function (path) {
        return (0, isAbsoluteUrl_1.isUrlAbsolute)(path) ? path : this.site + path;
    };
    IsogashiiNeetPlugin.prototype.categorySlug = function (href) {
        var match = href.match(/\/category\/([^/]+)\/?/);
        return match ? match[1].toLowerCase() : '';
    };
    IsogashiiNeetPlugin.prototype.dateFromPath = function (path) {
        var match = path.match(/\/(\d{4})\/(\d{2})\/(\d{2})\//);
        return match ? "".concat(match[1], "-").concat(match[2], "-").concat(match[3]) : undefined;
    };
    IsogashiiNeetPlugin.prototype.fetchHtml = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        res = _a.sent();
                        if (!res.ok) {
                            throw this.httpError(res.status, url);
                        }
                        return [2 /*return*/, res.text()];
                }
            });
        });
    };
    IsogashiiNeetPlugin.prototype.httpError = function (status, url) {
        // Carry the status so tooling can tell a refused/blocked request
        // (403/503) apart from a genuine parsing failure.
        return Object.assign(new Error("HTTP ".concat(status, " while fetching ").concat(url)), {
            status: status,
        });
    };
    IsogashiiNeetPlugin.prototype.normalizeText = function (text) {
        return text.replace(/\s+/g, ' ').trim();
    };
    return IsogashiiNeetPlugin;
}());
exports.default = new IsogashiiNeetPlugin();
