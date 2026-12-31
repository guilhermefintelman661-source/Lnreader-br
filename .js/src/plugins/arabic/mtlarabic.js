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
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
var fetch_1 = require("@libs/fetch");
var filterInputs_1 = require("@libs/filterInputs");
var novelStatus_1 = require("@libs/novelStatus");
var isAbsoluteUrl_1 = require("@libs/isAbsoluteUrl");
/**
 * The site renders every page as a `<script type="application/json">` island
 * rather than server-side markup, so the parser here reads JSON out of HTML
 * rather than walking the DOM.
 */
var ISLAND = function (id) {
    return new RegExp("<script id=\"".concat(id, "\" type=\"application/json\">([\\s\\S]*?)</script>"));
};
var BASE_URL = 'https://mtlarabic.com';
/**
 * Chapter bodies are plain text, but the reader injects the string returned by
 * `parseChapter` straight into the DOM. Anything that looks like markup in a
 * chapter would therefore be parsed as HTML, so escape the text before this
 * plugin adds its own paragraph and line-break tags.
 */
var escapeHtml = function (text) {
    return text.replace(/[&<>"']/g, function (char) {
        return ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            '"': '&quot;',
            "'": '&#39;',
        })[char];
    });
};
/** `image` is a bare filename; the file itself lives under /images/novels/. */
var coverUrl = function (image) {
    return image ? "".concat(BASE_URL, "/images/novels/").concat(image) : undefined;
};
var statusFrom = function (status) {
    if (status.includes('مستمرة'))
        return novelStatus_1.NovelStatus.Ongoing;
    if (status.includes('مكتمل'))
        return novelStatus_1.NovelStatus.Completed;
    return novelStatus_1.NovelStatus.Unknown;
};
var MtlaArabic = /** @class */ (function () {
    function MtlaArabic() {
        var _this = this;
        this.id = 'mtlarabic';
        this.name = 'مكتبة الخيال';
        this.version = '1.0.1';
        this.icon = 'src/ar/mtlarabic/icon.png';
        this.site = 'https://mtlarabic.com';
        this.baseUrl = BASE_URL;
        /**
         * The site's own `<select id="filterCategory">` renders exactly these five.
         * Any other value is accepted by the endpoint but filtered to nothing.
         */
        this.categories = [
            { label: 'تاريخي', value: 'تاريخي' },
            { label: 'حضري', value: 'حضري' },
            { label: 'خيال', value: 'خيال' },
            { label: 'خيال علمي', value: 'خيال علمي' },
            { label: 'رياضي', value: 'رياضي' },
        ];
        /**
         * `sort` is accepted for any value but only applied for these two — the two
         * options in the site's `<select id="filterSort">`. Anything else silently
         * returns the default `latest_update` listing.
         */
        this.filters = {
            sort: {
                label: 'الترتيب حسب',
                type: filterInputs_1.FilterTypes.Picker,
                value: 'latest_update',
                options: [
                    { label: 'آخر تحديث', value: 'latest_update' },
                    { label: 'عدد الفصول - من أعلى لأقل', value: '-num_chapters' },
                ],
            },
            category: {
                label: 'التصنيفات',
                type: filterInputs_1.FilterTypes.Picker,
                value: '',
                options: __spreadArray([{ label: 'الكل', value: '' }], this.categories, true),
            },
        };
        // Novel paths are `/slug` and chapter paths `/slug/number` — both are
        // already site-absolute once the site is prepended, so `isNovel` adds nothing.
        // Covers come back from `coverUrl` as fully-qualified URLs, and EPUB export
        // runs them through here too, so an already-absolute URL must pass through
        // untouched rather than get the site address glued onto its front.
        this.resolveUrl = function (path) {
            return (0, isAbsoluteUrl_1.isUrlAbsolute)(path) ? path : _this.site + path;
        };
    }
    MtlaArabic.prototype.fetchText = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        res = _a.sent();
                        if (!res.ok) {
                            throw new Error("Could not reach site (".concat(res.status, ")"));
                        }
                        return [2 /*return*/, res.text()];
                }
            });
        });
    };
    /** Read one of the page's JSON islands out of the HTML. */
    MtlaArabic.prototype.parseIsland = function (html, id) {
        var match = html.match(ISLAND(id));
        if (!match) {
            throw new Error("Could not find \"".concat(id, "\" data on the page"));
        }
        return JSON.parse(match[1]);
    };
    MtlaArabic.prototype.toNovelItem = function (novel) {
        return {
            name: novel.name,
            path: "/".concat(novel.slug),
            cover: coverUrl(novel.image),
        };
    };
    MtlaArabic.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var sort, category, query, html, listing;
            var _this = this;
            var filters = _b.filters;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        sort = (filters === null || filters === void 0 ? void 0 : filters.sort.value) || 'latest_update';
                        category = (filters === null || filters === void 0 ? void 0 : filters.category.value) || '';
                        query = "?sort=".concat(encodeURIComponent(sort)) +
                            (category ? "&category=".concat(encodeURIComponent(category)) : '') +
                            "&page=".concat(pageNo);
                        return [4 /*yield*/, this.fetchText("".concat(this.baseUrl, "/novels").concat(query))];
                    case 1:
                        html = _c.sent();
                        listing = this.parseIsland(html, '__NOVELS__');
                        // The server clamps out-of-range pages to an empty listing; let the app
                        // know there is nothing more to fetch.
                        if (pageNo > listing.pagination.totalPages)
                            return [2 /*return*/, []];
                        return [2 /*return*/, listing.items.map(function (item) { return _this.toNovelItem(item); })];
                }
            });
        });
    };
    MtlaArabic.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var term, html, listing;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        term = searchTerm.trim();
                        if (!term)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, this.fetchText("".concat(this.baseUrl, "/novels?q=").concat(encodeURIComponent(term), "&page=").concat(pageNo))];
                    case 1:
                        html = _a.sent();
                        listing = this.parseIsland(html, '__NOVELS__');
                        if (pageNo > listing.pagination.totalPages)
                            return [2 /*return*/, []];
                        return [2 /*return*/, listing.items.map(function (item) { return _this.toNovelItem(item); })];
                }
            });
        });
    };
    /**
     * A novel's own page is `/{slug}` (there is no `/novel-details` route here),
     * and that page embeds only the first 100 chapters. The reader page
     * `/{slug}/1`, however, carries the *complete* chapter list in its
     * `__NOVEL__` island in a single request — the site rate-limits to 100
     * requests per 15 minutes per IP (`ratelimit-policy: 100;w=900`), and the
     * paginated `/api/novels/{id}/chapters` endpoint would cost 13 requests just
     * to open the site's largest novel (6104 chapters). Reading the list off the
     * reader page keeps `parseNovel` at one request for every novel.
     *
     * The reader island has no `approvalDate`, so chapters from this path carry
     * no release time.
     */
    MtlaArabic.prototype.fetchChapterList = function (slug) {
        return __awaiter(this, void 0, void 0, function () {
            var html, reader;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.fetchText("".concat(this.baseUrl, "/").concat(encodeURIComponent(slug), "/1"))];
                    case 1:
                        html = _a.sent();
                        reader = this.parseIsland(html, '__NOVEL__');
                        return [2 /*return*/, reader.chapters || []];
                }
            });
        });
    };
    MtlaArabic.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var slug, html, detail, chapters, novel;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        slug = decodeURIComponent(novelPath.replace(/^\//, ''));
                        return [4 /*yield*/, this.fetchText("".concat(this.baseUrl, "/").concat(encodeURIComponent(slug)))];
                    case 1:
                        html = _a.sent();
                        detail = this.parseIsland(html, '__NOVEL__');
                        return [4 /*yield*/, this.fetchChapterList(slug)];
                    case 2:
                        chapters = _a.sent();
                        novel = {
                            path: novelPath,
                            name: detail.name,
                            cover: coverUrl(detail.image),
                            // The site exposes the Chinese source title but never an author name, so
                            // `author` stays unset rather than being filled with something invented.
                            genres: detail.type || undefined,
                            status: statusFrom(detail.status),
                            summary: detail.description || undefined,
                            chapters: chapters.map(function (chapter) { return ({
                                name: chapter.title || "\u0627\u0644\u0641\u0635\u0644 ".concat(chapter.number),
                                path: "/".concat(encodeURIComponent(slug), "/").concat(chapter.number),
                                releaseTime: chapter.approvalDate || undefined,
                                chapterNumber: chapter.number,
                            }); }),
                        };
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    /**
     * The reader page is `/{slug}/{number}` and carries two islands: `__CHAPTER__`
     * with the body as plain text, and `__NOVEL__` with the chapter list.
     * The text has no `<p>` tags — paragraphs are separated by blank lines, and
     * some chapters use CRLF instead of LF.
     */
    MtlaArabic.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var html, chapter;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.fetchText("".concat(this.baseUrl).concat(chapterPath))];
                    case 1:
                        html = _a.sent();
                        chapter = this.parseIsland(html, '__CHAPTER__');
                        return [2 /*return*/, (chapter.content || '')
                                .replace(/\r\n/g, '\n')
                                .split(/\n{2,}/)
                                .map(function (paragraph) { return paragraph.trim(); })
                                .filter(Boolean)
                                .map(function (paragraph) { return "<p>".concat(escapeHtml(paragraph).replace(/\n/g, '<br>'), "</p>"); })
                                .join('')];
                }
            });
        });
    };
    return MtlaArabic;
}());
exports.default = new MtlaArabic();
