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
/** Abbreviations the blog uses for the novels, shared by matching and cleanup. */
var ABBREVIATIONS = {
    samePlace: 'sp[nsb]{3,4}',
    nuptial: 'ncnd',
    lovingYou: 'lyitd',
    ifYouDont: 'ifydgth|ifygth|iydgth|iydth|iydgh',
};
var NOVELS = [
    {
        slug: 'rolling-love',
        heading: /rolling\s*love/i,
        categories: ['Rolling Love'],
        title: /rolling\s*love/i,
    },
    {
        slug: 'same-place-not-same-bed',
        heading: /same\s*place/i,
        categories: ['Same bed'],
        title: new RegExp('same\\s*place|\\b(?:' + ABBREVIATIONS.samePlace + ')\\b', 'i'),
    },
    {
        slug: 'nuptial-chamber-next-door',
        heading: /nuptial/i,
        categories: ['Nuptial Chamber', 'NCND'],
        title: new RegExp('nuptial|' + ABBREVIATIONS.nuptial, 'i'),
    },
    {
        slug: 'loving-you-is-too-difficult',
        heading: /loving\s*you/i,
        categories: ['Love you'],
        title: new RegExp('loving\\s*you|' + ABBREVIATIONS.lovingYou, 'i'),
    },
    {
        slug: 'if-you-dont-go-to-hell-who-will',
        heading: /go\s*to\s*hell/i,
        categories: ['IYDGTH', 'If you'],
        title: new RegExp('go\\s*to\\s*hell|' + ABBREVIATIONS.ifYouDont, 'i'),
    },
];
/** Novel names and abbreviations repeated in front of / behind chapter titles. */
var TAGS = '(?:rolling\\s*love|nuptial\\s*chamber\\s*next\\s*door|same\\s*place\\s*not\\s*same\\s*bed|loving\\s*you\\s*is\\s*too\\s*difficult|if\\s*you\\s*don.?t\\s*go\\s*to\\s*hell,?\\s*who\\s*will\\s*\\??|' +
    [
        ABBREVIATIONS.samePlace,
        ABBREVIATIONS.nuptial,
        ABBREVIATIONS.lovingYou,
        ABBREVIATIONS.ifYouDont,
    ].join('|') +
    ')';
var LEADING_TAG = new RegExp('^' + TAGS + '\\s*[–—:-]*\\s*', 'i');
var TRAILING_TAG = new RegExp('\\s*[–—:-]+\\s*' + TAGS + '$', 'i');
/** A post title that names a chapter, as opposed to an intro or announcement. */
var CHAPTER_TITLE = /prologue|epilogue|side\s*story|\bss\b|\d/i;
/**
 * Miumiu's musings (miumiu596.wordpress.com) is a small WordPress.com blog of
 * translated Chinese romance novels:
 *
 * - The `/index/` page lists every novel: a bold heading such as
 *   "Rolling love ( 82 + epilogue. Completed )", the synopsis and a cover.
 *   Its hand-made chapter links are incomplete (Loving You lists two of
 *   nineteen), so they are not used.
 * - Every chapter is a dated post (`/2017/02/01/chapter-1-1/`). The blog's
 *   public WordPress.com API lists all of them, together with the categories
 *   they were filed under, which is how a novel's chapters are collected.
 * - Posts were not always published in reading order (the first chapters of
 *   If You Don't Go To Hell, Who Will? came after chapter 32), so chapters are
 *   ordered by the number in their title rather than by date.
 * - The blog has no novel search, so search filters the novel list by name.
 */
var MiumiuPlugin = /** @class */ (function () {
    function MiumiuPlugin() {
        var _this = this;
        this.id = 'miumiu';
        this.name = "Miumiu's musings";
        this.icon = 'src/en/miumiu/icon.png';
        this.site = 'https://miumiu596.wordpress.com';
        this.version = '1.0.1';
        this.filters = undefined;
        this.resolveUrl = function (path, isNovel) {
            return _this.site + (isNovel ? '/index/#' + _this.toSlug(path) : path);
        };
        this.toNovelItem = function (novel) { return ({
            name: novel.name,
            path: _this.novelPath(novel.slug),
            cover: novel.cover,
        }); };
    }
    MiumiuPlugin.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        // The index page holds the whole catalogue; there is no pagination.
                        if (pageNo > 1) {
                            return [2 /*return*/, []];
                        }
                        return [4 /*yield*/, this.fetchCatalogue()];
                    case 1: return [2 /*return*/, (_a.sent()).map(this.toNovelItem)];
                }
            });
        });
    };
    MiumiuPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var slug, entry, chapters, novel;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        slug = this.toSlug(novelPath);
                        return [4 /*yield*/, this.fetchCatalogue()];
                    case 1:
                        entry = (_a.sent()).find(function (item) { return item.slug === slug; });
                        if (!entry) {
                            throw new Error("Miumiu: novel ".concat(slug, " is not listed on the index page"));
                        }
                        return [4 /*yield*/, this.fetchChapters(slug)];
                    case 2:
                        chapters = _a.sent();
                        if (chapters.length === 0) {
                            throw new Error("Miumiu: no chapters found for ".concat(entry.name));
                        }
                        novel = {
                            path: this.novelPath(slug),
                            name: entry.name,
                            cover: entry.cover,
                            chapters: chapters,
                        };
                        if (entry.summary) {
                            novel.summary = entry.summary;
                        }
                        if (entry.status) {
                            novel.status = entry.status;
                        }
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    MiumiuPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var path, $, _a, content;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        path = this.toChapterPath(chapterPath);
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.fetchText(this.site + path)];
                    case 1:
                        $ = _a.apply(void 0, [_b.sent()]);
                        content = $('.entry-content').first();
                        if (content.length === 0) {
                            throw new Error("Miumiu: no chapter text at ".concat(path));
                        }
                        content.find('script, style, .sharedaddy, .jp-relatedposts').remove();
                        content.find('[id^="atatags"], #wordads-inline-marker').remove();
                        content.find('p').each(function (_, el) {
                            if (!$(el).text().replace(/\s+/g, '') && $(el).find('img').length === 0) {
                                $(el).remove();
                            }
                        });
                        return [2 /*return*/, content.html() || ''];
                }
            });
        });
    };
    MiumiuPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var term;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (pageNo > 1) {
                            return [2 /*return*/, []];
                        }
                        term = searchTerm.trim().toLowerCase();
                        return [4 /*yield*/, this.fetchCatalogue()];
                    case 1: return [2 /*return*/, (_a.sent())
                            .filter(function (novel) { return novel.name.toLowerCase().indexOf(term) !== -1; })
                            .map(this.toNovelItem)];
                }
            });
        });
    };
    MiumiuPlugin.prototype.novelPath = function (slug) {
        return '/index/#' + slug;
    };
    MiumiuPlugin.prototype.toSlug = function (novelPath) {
        return novelPath.split('#')[1] || novelPath.replace(/^\/+|\/+$/g, '');
    };
    /** Site-relative path of a chapter post, from a path or absolute URL. */
    MiumiuPlugin.prototype.toChapterPath = function (href) {
        return href.replace(/^https?:\/\/miumiu596\.wordpress\.com/i, '');
    };
    /** Novels in index-page order, each with its cover and synopsis. */
    MiumiuPlugin.prototype.fetchCatalogue = function () {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a, entries, current, summary, finish;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.fetchText(this.site + '/index/')];
                    case 1:
                        $ = _a.apply(void 0, [_b.sent()]);
                        entries = [];
                        summary = [];
                        finish = function () {
                            if (current) {
                                current.summary = summary.join('\n');
                                entries.push(current);
                            }
                            summary = [];
                        };
                        $('.entry-content')
                            .first()
                            .children('p')
                            .each(function (_, el) {
                            var element = $(el);
                            var text = _this.normalizeText(element.text());
                            var rule = element.find('b, strong').length
                                ? NOVELS.find(function (item) { return item.heading.test(text); })
                                : undefined;
                            if (rule && text.length < 150) {
                                finish();
                                current = {
                                    slug: rule.slug,
                                    name: _this.headingName(text),
                                    summary: '',
                                    status: _this.headingStatus(text),
                                };
                                return;
                            }
                            if (!current) {
                                return;
                            }
                            var image = element.find('img[src]').first().attr('src');
                            if (image) {
                                if (!current.cover) {
                                    current.cover = image;
                                }
                                return;
                            }
                            // Chapter links and blank lines are not part of the synopsis.
                            if (text && element.find('a[href]').length === 0) {
                                summary.push(_this.cleanSummaryLine(text));
                            }
                        });
                        finish();
                        if (entries.length === 0) {
                            throw new Error('Miumiu: no novels found on the index page');
                        }
                        return [2 /*return*/, entries];
                }
            });
        });
    };
    /** "洞房花烛，隔壁 ~ Nuptial Chamber Next Door ( 54 + 2 SS Completed)" -> name. */
    MiumiuPlugin.prototype.headingName = function (heading) {
        var name = heading.replace(/\(.*$/, '').split('~').pop() || '';
        return this.normalizeText(name);
    };
    MiumiuPlugin.prototype.headingStatus = function (heading) {
        if (/completed/i.test(heading)) {
            return novelStatus_1.NovelStatus.Completed;
        }
        if (/in progress/i.test(heading)) {
            return novelStatus_1.NovelStatus.Ongoing;
        }
        return '';
    };
    MiumiuPlugin.prototype.cleanSummaryLine = function (line) {
        return line.replace(/^.*~\s*synopsis\s*:\s*/i, '');
    };
    /** Every post of the blog, via the public WordPress.com API (100 a page). */
    MiumiuPlugin.prototype.fetchPosts = function () {
        return __awaiter(this, void 0, void 0, function () {
            var posts, found, page, url, data, _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        posts = [];
                        found = 0;
                        page = 1;
                        _c.label = 1;
                    case 1:
                        if (!(page <= 20)) return [3 /*break*/, 4];
                        url = 'https://public-api.wordpress.com/rest/v1.1/sites/miumiu596.wordpress.com/posts/' +
                            "?number=100&page=".concat(page, "&order=ASC&order_by=date&fields=ID,URL,title,date,categories");
                        _b = (_a = JSON).parse;
                        return [4 /*yield*/, this.fetchText(url)];
                    case 2:
                        data = _b.apply(_a, [_c.sent()]);
                        if (!Array.isArray(data.posts)) {
                            throw new Error('Miumiu: the post list could not be read');
                        }
                        found = data.found;
                        posts.push.apply(posts, data.posts);
                        if (data.posts.length < 100 || posts.length >= found) {
                            return [3 /*break*/, 4];
                        }
                        _c.label = 3;
                    case 3:
                        page++;
                        return [3 /*break*/, 1];
                    case 4: return [2 /*return*/, posts];
                }
            });
        });
    };
    MiumiuPlugin.prototype.fetchChapters = function (slug) {
        return __awaiter(this, void 0, void 0, function () {
            var rule, items, _i, _a, post, title;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        rule = NOVELS.find(function (item) { return item.slug === slug; });
                        if (!rule) {
                            return [2 /*return*/, []];
                        }
                        items = [];
                        _i = 0;
                        return [4 /*yield*/, this.fetchPosts()];
                    case 1:
                        _a = _b.sent();
                        _b.label = 2;
                    case 2:
                        if (!(_i < _a.length)) return [3 /*break*/, 4];
                        post = _a[_i];
                        title = this.normalizeText((0, cheerio_1.load)(post.title).text());
                        if (!CHAPTER_TITLE.test(title) || this.novelOf(post, title) !== slug) {
                            return [3 /*break*/, 3];
                        }
                        items.push({
                            name: this.chapterName(title),
                            path: this.toChapterPath(post.URL),
                            date: post.date,
                            id: post.ID,
                            order: this.chapterOrder(title),
                        });
                        _b.label = 3;
                    case 3:
                        _i++;
                        return [3 /*break*/, 2];
                    case 4:
                        items.sort(function (a, b) {
                            return a.order - b.order ||
                                (a.date < b.date ? -1 : a.date > b.date ? 1 : 0) ||
                                a.id - b.id;
                        });
                        return [2 /*return*/, items.map(function (item, index) { return ({
                                name: item.name,
                                path: item.path,
                                releaseTime: item.date.slice(0, 10),
                                chapterNumber: index + 1,
                            }); })];
                }
            });
        });
    };
    /** The novel a post belongs to: its category first, then words in its title. */
    MiumiuPlugin.prototype.novelOf = function (post, title) {
        var categories = Object.keys(post.categories || {});
        var byCategory = NOVELS.find(function (rule) {
            return rule.categories.some(function (name) { return categories.indexOf(name) !== -1; });
        });
        if (byCategory) {
            return byCategory.slug;
        }
        var byTitle = NOVELS.find(function (rule) { return rule.title.test(title); });
        return byTitle ? byTitle.slug : '';
    };
    /** Reading position from a title: "Ch 16/3 and 17" -> 16.3, "Epilogue" last. */
    MiumiuPlugin.prototype.chapterOrder = function (title) {
        if (/prologue/i.test(title)) {
            return -1;
        }
        var match = /(\d+)(?:[./](\d+))?/.exec(title);
        var number = match ? parseFloat(match[1] + '.' + (match[2] || '0')) : 0;
        if (/side\s*story|\bss\b/i.test(title)) {
            return 10000 + number;
        }
        if (/epilogue/i.test(title)) {
            return 5000;
        }
        return number;
    };
    /** "NCND – Ch 41.1" -> "Chapter 41.1": drop the repeated novel name. */
    MiumiuPlugin.prototype.chapterName = function (title) {
        var name = title
            .replace(LEADING_TAG, '')
            .replace(TRAILING_TAG, '')
            .trim();
        var chapter = /^(?:chapter|ch|c)\.?\s*[–—:-]*\s*(\d.*)$/i.exec(name);
        if (chapter) {
            return 'Chapter ' + chapter[1];
        }
        var label = name || title;
        return /^\d/.test(label)
            ? 'Chapter ' + label
            : label.charAt(0).toUpperCase() + label.slice(1);
    };
    MiumiuPlugin.prototype.fetchText = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        res = _a.sent();
                        if (!res.ok) {
                            // Carry the status so tooling can tell a refused/blocked request
                            // (403/503) apart from a genuine parsing failure.
                            throw Object.assign(new Error("HTTP ".concat(res.status, " while fetching ").concat(url)), {
                                status: res.status,
                            });
                        }
                        return [2 /*return*/, res.text()];
                }
            });
        });
    };
    MiumiuPlugin.prototype.normalizeText = function (text) {
        return text.replace(/\s+/g, ' ').trim();
    };
    return MiumiuPlugin;
}());
exports.default = new MiumiuPlugin();
