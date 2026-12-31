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
/** Page that every novel page hangs under. */
var NOVELS_SLUG = 'stabbingwithasyringe-translated-works';
// Volumes created for "Extra Volume N" / "Extra Edition N" side collections
// sort after the numbered volumes; undated leftovers (a lone epilogue, LN/WN
// extras) after those; after-stories last.
var EXTRA_VOLUME_BASE = 1000;
var LOOSE_VOLUME = 1500;
var AFTER_STORIES_VOLUME = 2000;
// A volume's complete text is also posted as one "(Full Text)" page next to the
// per-chapter pages; those pages would only duplicate the chapters.
var FULL_TEXT = /\(\s*Full Text\s*\)/i;
// Where the chapter label starts in a page title, after the novel's name.
var LABEL_START = /(?:LN\s+|WN\s+)?Volume\s+\d+|Extra\s+Volume|Extra\s+Edition|Prologue|Epilogue|Introduction|After\s?stories|Extra\s+Stories|Webnovel\s+Extra|Idle\s+Talk|LN\s+Extra|WN\s+Extra/i;
// "Previous Chapter | Table of Contents | Next Chapter" style lines.
var NAV_LINE = /^[\s|‹›«»<>[\]()≪≫≣–—·-]*(?:(?:previous|prev|next|last|first)(?:\s+chapter)?|table of contents|toc|extra chapters|index)(?:[\s|‹›«»<>[\]()≪≫≣–—·-]+(?:(?:previous|prev|next|last|first)(?:\s+chapter)?|table of contents|toc|extra chapters|index))*[\s|‹›«»<>[\]()≪≫≣–—·-]*$/i;
var compareNumbers = function (a, b) {
    var length = Math.max(a.length, b.length);
    for (var i = 0; i < length; i++) {
        var left = i < a.length ? a[i] : -1;
        var right = i < b.length ? b[i] : -1;
        if (left !== right) {
            return left - right;
        }
    }
    return 0;
};
var numbersIn = function (text) {
    var cut = text.split(/\s[–—-]\s|\(/)[0];
    var found = cut.match(/\d+/g) || [];
    var numbers = found.map(Number);
    if (/\bfinal\b/i.test(cut) && numbers.length === 0) {
        numbers.push(9999);
    }
    return numbers;
};
/**
 * The site orders chapters by hand-made contents tables that are out of date
 * for the long-running novels, and the page tree itself has no usable order
 * (`menu_order` is 0 and many pages share one date). The titles are regular
 * enough ("Volume 2 Chapter 11", "Volume 3 Extra Story 1 (LN Exclusive)",
 * "Prologue 4", ...) to rebuild the reading order from them.
 */
var chapterSortKey = function (title) {
    var volume;
    var rest = title;
    var extraVolume = title.match(/\bExtra\s+Volume\s+(\d+)/i);
    var plainVolume = title.match(/\bVolume\s+(\d+)/i);
    var edition = title.match(/\bExtra\s+Edition\s+(\d+)/i);
    var afterStories = title.match(/After\s?stories|Extra\s+Stories|Webnovel\s+Extra\s+Story/i);
    var prologue = title.match(/\b(?:Prologue|Introduction)\b/i);
    if (extraVolume) {
        volume = EXTRA_VOLUME_BASE + Number(extraVolume[1]);
        rest = title.slice((extraVolume.index || 0) + extraVolume[0].length);
    }
    else if (plainVolume) {
        volume = Number(plainVolume[1]);
        rest = title.slice((plainVolume.index || 0) + plainVolume[0].length);
    }
    else if (edition) {
        volume = EXTRA_VOLUME_BASE + Number(edition[1]);
        rest = title.slice((edition.index || 0) + edition[0].length);
    }
    else if (afterStories) {
        volume = AFTER_STORIES_VOLUME;
        rest = title.slice(afterStories.index || 0);
    }
    else if (prologue) {
        volume = 0;
        rest = title.slice(prologue.index || 0);
    }
    else {
        volume = LOOSE_VOLUME;
    }
    var rank;
    if (/\b(?:Extra|Side\s+Story|Idle\s+Talk|Exclusive)\b/i.test(rest)) {
        rank = 3;
    }
    else if (/\bChapter\s+\d+/i.test(rest)) {
        rank = 1;
    }
    else if (/\b(?:Prologue|Introduction)\b/i.test(rest)) {
        rank = 0;
    }
    else if (/\bInterlude\b/i.test(rest)) {
        rank = 2;
    }
    else if (/\bEpilogue\b/i.test(rest)) {
        rank = 4;
    }
    else if (/\bAfterword\b/i.test(rest)) {
        rank = 5;
    }
    else {
        rank = 6;
    }
    return { volume: volume, rank: rank, numbers: numbersIn(rest) };
};
/**
 * Stabbing with a Syringe (stabbingwithasyringe.home.blog) is a WordPress.com
 * translation blog. Its pages are theme blocks, so this plugin reads the public
 * WordPress.com REST API the site advertises in its `Link` header
 * (`public-api.wordpress.com/wp/v2/sites/<site>`):
 *
 * - Novels are the child pages of "Stabbingwithasyringe Translated Works".
 * - Chapters are the child pages of a novel page.
 * - A novel page holds the author line, synopsis and a contents table; the
 *   contents table is incomplete for ongoing novels, so the chapter list comes
 *   from the child pages instead.
 */
var StabbingWithASyringePlugin = /** @class */ (function () {
    function StabbingWithASyringePlugin() {
        var _this = this;
        this.id = 'stabbingwithasyringe';
        this.name = 'Stabbing with a Syringe';
        this.icon = 'src/en/stabbingwithasyringe/icon.png';
        this.site = 'https://stabbingwithasyringe.home.blog';
        this.version = '1.0.1';
        this.filters = undefined;
        this.api = 'https://public-api.wordpress.com/wp/v2/sites/stabbingwithasyringe.home.blog';
        this.resolveUrl = function (path) { return _this.site + _this.toPath(path); };
    }
    StabbingWithASyringePlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var showLatestNovels = _b.showLatestNovels;
            return __generator(this, function (_c) {
                return [2 /*return*/, this.listNovels(pageNo, '', !!showLatestNovels)];
            });
        });
    };
    StabbingWithASyringePlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, this.listNovels(pageNo, searchTerm, false)];
            });
        });
    };
    StabbingWithASyringePlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var slug, found, _a, _b, _c, page, novel, $, cover, paragraphs, blocks, _i, blocks_1, block, element, text, author;
            var _d;
            var _e;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        slug = this.lastSegment(novelPath);
                        _a = this.fetchList;
                        _c = (_b = "/pages?slug=".concat(slug, "&parent=")).concat;
                        return [4 /*yield*/, this.novelsPageId()];
                    case 1: return [4 /*yield*/, _a.apply(this, [_c.apply(_b, [_f.sent()]) +
                                '&_fields=id,slug,link,title,content'])];
                    case 2:
                        found = _f.sent();
                        page = found[0];
                        if (!page) {
                            throw new Error("Stabbing with a Syringe: novel not found at ".concat(novelPath));
                        }
                        _d = {
                            path: this.toPath(page.link),
                            name: this.decode(page.title.rendered)
                        };
                        return [4 /*yield*/, this.fetchChapters(page.id)];
                    case 3:
                        novel = (_d.chapters = _f.sent(),
                            _d);
                        $ = (0, cheerio_1.load)("<div id=\"novel\">".concat(((_e = page.content) === null || _e === void 0 ? void 0 : _e.rendered) || '', "</div>"));
                        cover = $('img').first().attr('src');
                        if (cover) {
                            novel.cover = cover;
                        }
                        paragraphs = [];
                        blocks = $('#novel').children().toArray();
                        for (_i = 0, blocks_1 = blocks; _i < blocks_1.length; _i++) {
                            block = blocks_1[_i];
                            element = $(block);
                            text = this.normalizeText(element.text());
                            if (/table of contents/i.test(text) && /^h\d$/i.test(block.tagName)) {
                                break;
                            }
                            if (block.tagName.toLowerCase() !== 'p' || !text) {
                                continue;
                            }
                            if (element.find('a[href*="stabbingwithasyringe"]').length > 0) {
                                break;
                            }
                            author = text.match(/^Author\s*[:：]\s*(.+)$/i);
                            if (author) {
                                novel.author = author[1].trim();
                            }
                            else if (!/^original\s+web\s?novel\s+link/i.test(text) &&
                                !/^[\s\-–—_~]+$/.test(text)) {
                                paragraphs.push(text);
                            }
                        }
                        if (paragraphs.length > 0) {
                            novel.summary = paragraphs.join('\n\n');
                        }
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    StabbingWithASyringePlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var wanted, found, page, html, $, root;
            var _this = this;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        wanted = this.toPath(chapterPath);
                        return [4 /*yield*/, this.fetchList("/pages?slug=".concat(this.lastSegment(chapterPath), "&_fields=id,slug,link,title,content"))];
                    case 1:
                        found = _b.sent();
                        page = found.filter(function (item) { return _this.toPath(item.link) === wanted; })[0] || found[0];
                        html = ((_a = page === null || page === void 0 ? void 0 : page.content) === null || _a === void 0 ? void 0 : _a.rendered) || '';
                        if (!page || !html.trim()) {
                            throw new Error("Stabbing with a Syringe: no chapter text at ".concat(chapterPath));
                        }
                        $ = (0, cheerio_1.load)("<div id=\"chapter\">".concat(html, "</div>"));
                        root = $('#chapter');
                        root
                            .find('script, style, .sharedaddy, .jp-relatedposts, .wp-block-buttons, .wp-block-spacer')
                            .remove();
                        root.find('p').each(function (_, el) {
                            var paragraph = $(el);
                            var text = _this.normalizeText(paragraph.text());
                            if ((!text && paragraph.find('img').length === 0) ||
                                NAV_LINE.test(text)) {
                                paragraph.remove();
                            }
                        });
                        return [2 /*return*/, root.html() || ''];
                }
            });
        });
    };
    /** Novels, in the site's own order or most recently edited first. */
    StabbingWithASyringePlugin.prototype.listNovels = function (pageNo, searchTerm, latest) {
        return __awaiter(this, void 0, void 0, function () {
            var order, _a, pages, covers, _b, _c, _d, _e, needle;
            var _this = this;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        // Fifteen novels fit in one REST page.
                        if (pageNo > 1) {
                            return [2 /*return*/, []];
                        }
                        order = latest
                            ? 'orderby=modified&order=desc'
                            : 'orderby=menu_order&order=asc';
                        _c = (_b = Promise).all;
                        _d = this.fetchList;
                        _e = "/pages?parent=".concat;
                        return [4 /*yield*/, this.novelsPageId()];
                    case 1: return [4 /*yield*/, _c.apply(_b, [[
                                _d.apply(this, [_e.apply("/pages?parent=", [_f.sent(), "&per_page="]).concat(PER_PAGE) +
                                        "&".concat(order, "&_fields=id,slug,link,title")]),
                                this.indexCovers()
                            ]])];
                    case 2:
                        _a = _f.sent(), pages = _a[0], covers = _a[1];
                        needle = this.searchKey(searchTerm);
                        return [2 /*return*/, pages
                                .map(function (page) { return ({
                                name: _this.decode(page.title.rendered),
                                path: _this.toPath(page.link),
                                cover: covers[page.slug],
                            }); })
                                .filter(function (novel) { return _this.searchKey(novel.name).indexOf(needle) !== -1; })];
                }
            });
        });
    };
    /**
     * Cover images shown on the site's novel index page, keyed by novel slug.
     * Novels added after the index was last updated have none listed.
     */
    StabbingWithASyringePlugin.prototype.indexCovers = function () {
        return __awaiter(this, void 0, void 0, function () {
            var covers, found, $;
            var _this = this;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        covers = {};
                        return [4 /*yield*/, this.fetchList("/pages?slug=".concat(NOVELS_SLUG, "&_fields=id,content"))];
                    case 1:
                        found = _c.sent();
                        $ = (0, cheerio_1.load)("<div id=\"index\">".concat(((_b = (_a = found[0]) === null || _a === void 0 ? void 0 : _a.content) === null || _b === void 0 ? void 0 : _b.rendered) || '', "</div>"));
                        $('figure').each(function (_, el) {
                            var figure = $(el);
                            var href = figure.find('a').first().attr('href');
                            var src = figure.find('img').first().attr('src');
                            if (href && src) {
                                covers[_this.lastSegment(href)] = src;
                            }
                        });
                        return [2 /*return*/, covers];
                }
            });
        });
    };
    StabbingWithASyringePlugin.prototype.fetchChapters = function (novelId) {
        return __awaiter(this, void 0, void 0, function () {
            var pages, page, batch, entries, volumesWithChapters, _i, entries_1, entry;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        pages = [];
                        page = 1;
                        _a.label = 1;
                    case 1: return [4 /*yield*/, this.fetchList("/pages?parent=".concat(novelId, "&per_page=").concat(PER_PAGE, "&page=").concat(page) +
                            '&_fields=id,slug,link,title,date')];
                    case 2:
                        batch = _a.sent();
                        pages.push.apply(pages, batch);
                        if (batch.length < PER_PAGE) {
                            return [3 /*break*/, 4];
                        }
                        _a.label = 3;
                    case 3:
                        page++;
                        return [3 /*break*/, 1];
                    case 4:
                        entries = pages.map(function (page) {
                            var title = _this.decode(page.title.rendered);
                            var start = title.search(LABEL_START);
                            return {
                                page: page,
                                title: title,
                                name: start > 0 ? title.slice(start) : title,
                                key: chapterSortKey(title),
                                fullText: FULL_TEXT.test(title),
                            };
                        });
                        volumesWithChapters = {};
                        for (_i = 0, entries_1 = entries; _i < entries_1.length; _i++) {
                            entry = entries_1[_i];
                            if (!entry.fullText) {
                                volumesWithChapters[entry.key.volume] = true;
                            }
                        }
                        return [2 /*return*/, entries
                                .filter(function (entry) { return !entry.fullText || !volumesWithChapters[entry.key.volume]; })
                                .sort(function (a, b) {
                                return a.key.volume - b.key.volume ||
                                    a.key.rank - b.key.rank ||
                                    compareNumbers(a.key.numbers, b.key.numbers) ||
                                    a.page.id - b.page.id;
                            })
                                .map(function (entry, index) { return ({
                                name: entry.name,
                                path: _this.toPath(entry.page.link),
                                releaseTime: entry.page.date,
                                chapterNumber: index + 1,
                            }); })];
                }
            });
        });
    };
    StabbingWithASyringePlugin.prototype.novelsPageId = function () {
        return __awaiter(this, void 0, void 0, function () {
            var found;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!(this.novelsPageIdCache === undefined)) return [3 /*break*/, 2];
                        return [4 /*yield*/, this.fetchList("/pages?slug=".concat(NOVELS_SLUG, "&_fields=id,slug"))];
                    case 1:
                        found = _a.sent();
                        if (!found[0]) {
                            throw new Error('Stabbing with a Syringe: novel index page not found');
                        }
                        this.novelsPageIdCache = found[0].id;
                        _a.label = 2;
                    case 2: return [2 /*return*/, this.novelsPageIdCache];
                }
            });
        });
    };
    /** Fetch a REST collection; WordPress answers 400 for a page past the end. */
    StabbingWithASyringePlugin.prototype.fetchList = function (route) {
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
    /** Lowercase with typographic quotes flattened so "Women's" matches. */
    StabbingWithASyringePlugin.prototype.searchKey = function (text) {
        return this.normalizeText(text)
            .toLowerCase()
            .replace(/[‘’‘]/g, "'")
            .replace(/[“”]/g, '"');
    };
    /** Site-relative path with a trailing slash, e.g. `/parent/slug/`. */
    StabbingWithASyringePlugin.prototype.toPath = function (href) {
        var raw = href.trim();
        var sameSite = raw.match(/^https?:\/\/stabbingwithasyringe(?:\.home\.blog|home\.wordpress\.com)(\/.*)?$/i);
        var clean = (sameSite ? sameSite[1] || '/' : raw).split(/[?#]/)[0];
        var path = clean.charAt(0) === '/' ? clean : '/' + clean;
        return path.charAt(path.length - 1) === '/' ? path : path + '/';
    };
    /** Last path segment, still percent-encoded as WordPress stores slugs. */
    StabbingWithASyringePlugin.prototype.lastSegment = function (path) {
        var parts = this.toPath(path).split('/').filter(Boolean);
        return parts[parts.length - 1] || '';
    };
    StabbingWithASyringePlugin.prototype.decode = function (html) {
        return this.normalizeText((0, cheerio_1.load)("<p>".concat(html, "</p>"))('p').text());
    };
    StabbingWithASyringePlugin.prototype.normalizeText = function (text) {
        return text.replace(/\s+/g, ' ').trim();
    };
    return StabbingWithASyringePlugin;
}());
exports.default = new StabbingWithASyringePlugin();
