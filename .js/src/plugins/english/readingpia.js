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
var cheerio_1 = require("cheerio");
var novelStatus_1 = require("@libs/novelStatus");
var SERIES_PREFIX = '/series/';
// The listing cuts every title to this many characters and appends "...".
var LISTING_TITLE_LIMIT = 40;
// The site randomises its class names on every request (and sprinkles hidden
// decoy paragraphs through the pages), so the parsers below rely on URL shapes
// and page structure instead of class names wherever they can.
var ReadingPiaPlugin = /** @class */ (function () {
    function ReadingPiaPlugin() {
        var _this = this;
        this.id = 'readingpia';
        this.name = 'ReadingPia';
        this.icon = 'src/en/readingpia/icon.png';
        this.site = 'https://www.readingpia.me';
        this.version = '1.0.1';
        this.filters = {
            sort: {
                label: 'Sort by',
                type: filterInputs_1.FilterTypes.Picker,
                value: 'popular',
                options: [
                    { label: 'Popular', value: 'popular' },
                    { label: 'Recent', value: 'recent' },
                    { label: 'Chapters', value: 'chaptes' },
                    { label: 'Views', value: 'views' },
                ],
            },
            order: {
                label: 'Order',
                type: filterInputs_1.FilterTypes.Picker,
                value: 'desc',
                options: [
                    { label: 'Descending', value: 'desc' },
                    { label: 'Ascending', value: 'asc' },
                ],
            },
            status: {
                label: 'Status',
                type: filterInputs_1.FilterTypes.Picker,
                value: 'all',
                options: [
                    { label: 'All', value: 'all' },
                    { label: 'Ongoing', value: 'ongoing' },
                    { label: 'Completed', value: 'completed' },
                ],
            },
            genres: {
                label: 'Genres',
                type: filterInputs_1.FilterTypes.CheckboxGroup,
                value: [],
                options: [
                    { label: 'Academy', value: '1' },
                    { label: 'Harem', value: '2' },
                    { label: 'Fantasy', value: '3' },
                    { label: 'Romance', value: '4' },
                    { label: 'Transmigration', value: '5' },
                    { label: 'Reincarnation', value: '6' },
                    { label: 'Action', value: '7' },
                    { label: 'Comedy', value: '8' },
                    { label: 'Drama', value: '9' },
                    { label: 'Regression', value: '10' },
                    { label: 'Revenge', value: '11' },
                    { label: 'Mystery', value: '12' },
                    { label: 'Sci-fi', value: '13' },
                    { label: 'Slice of Life', value: '14' },
                    { label: 'Supernatural', value: '15' },
                    { label: 'Martial Arts', value: '16' },
                    { label: 'Wuxia', value: '17' },
                    { label: 'Shounen', value: '18' },
                ],
            },
        };
        this.fullNames = new Map();
        this.resolveUrl = function (path) { return _this.site + path; };
    }
    ReadingPiaPlugin.prototype.getHtml = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _a.sent();
                        if (!response.ok) {
                            throw new Error("ReadingPia: HTTP ".concat(response.status, " for ").concat(url));
                        }
                        return [2 /*return*/, response.text()];
                }
            });
        });
    };
    ReadingPiaPlugin.prototype.clean = function (text) {
        return text.replace(/\s+/g, ' ').trim();
    };
    /**
     * The listing shortens long titles ("The Third-Rate Martial Arts Family
     * Becom..."), so the series page supplies the real name when needed.
     */
    ReadingPiaPlugin.prototype.fullName = function (path, listed) {
        return __awaiter(this, void 0, void 0, function () {
            var name, known, $, _a, title, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        name = listed.replace(/\.{3}$/, '').trim();
                        if (name.length < LISTING_TITLE_LIMIT)
                            return [2 /*return*/, name];
                        known = this.fullNames.get(path);
                        if (known)
                            return [2 /*return*/, known];
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 3, , 4]);
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.getHtml(this.site + path)];
                    case 2:
                        $ = _a.apply(void 0, [_c.sent()]);
                        title = this.clean($('.novel-title').first().text());
                        if (title) {
                            this.fullNames.set(path, title);
                            return [2 /*return*/, title];
                        }
                        return [3 /*break*/, 4];
                    case 3:
                        _b = _c.sent();
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/, name];
                }
            });
        });
    };
    ReadingPiaPlugin.prototype.absolute = function (src) {
        return src ? new URL(src, this.site).href : undefined;
    };
    ReadingPiaPlugin.prototype.listNovels = function (pageNo, params) {
        return __awaiter(this, void 0, void 0, function () {
            var query, $, _a, listed, seen;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        query = __spreadArray(__spreadArray([
                            "search=".concat(encodeURIComponent(params.search)),
                            "sort=".concat(params.sort),
                            "order_by=".concat(params.order),
                            "status=".concat(params.status)
                        ], params.genres.map(function (id) { return "genres[]=".concat(encodeURIComponent(id)); }), true), [
                            "page=".concat(pageNo),
                        ], false).join('&');
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.getHtml("".concat(this.site, "/series?").concat(query))];
                    case 1:
                        $ = _a.apply(void 0, [_b.sent()]);
                        listed = [];
                        seen = new Set();
                        $('.chapter-collection a[href]').each(function (_, el) {
                            var link = $(el);
                            var path = new URL(link.attr('href') || '', _this.site).pathname;
                            if (!path.startsWith(SERIES_PREFIX) || seen.has(path))
                                return;
                            var name = _this.clean(link.find('.chapter-novel-title').text());
                            if (!name)
                                return;
                            seen.add(path);
                            listed.push({
                                name: name,
                                path: path,
                                cover: _this.absolute(link.find('img').attr('src')),
                            });
                        });
                        return [2 /*return*/, Promise.all(listed.map(function (novel) { return __awaiter(_this, void 0, void 0, function () {
                                var _a;
                                var _b;
                                return __generator(this, function (_c) {
                                    switch (_c.label) {
                                        case 0:
                                            _a = [__assign({}, novel)];
                                            _b = {};
                                            return [4 /*yield*/, this.fullName(novel.path, novel.name)];
                                        case 1: return [2 /*return*/, (__assign.apply(void 0, _a.concat([(_b.name = _c.sent(), _b)])))];
                                    }
                                });
                            }); }))];
                }
            });
        });
    };
    ReadingPiaPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_c) {
                return [2 /*return*/, this.listNovels(pageNo, {
                        search: '',
                        sort: showLatestNovels ? 'recent' : filters.sort.value,
                        order: filters.order.value,
                        status: filters.status.value,
                        genres: filters.genres.value,
                    })];
            });
        });
    };
    ReadingPiaPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, this.listNovels(pageNo, {
                        search: searchTerm.trim(),
                        sort: 'popular',
                        order: 'desc',
                        status: 'all',
                        genres: [],
                    })];
            });
        });
    };
    /** The synopsis is injected by a script as a template literal. */
    ReadingPiaPlugin.prototype.parseSynopsis = function (html) {
        var _this = this;
        var match = /fullSynopsis\s*=\s*`([\s\S]*?)`\s*;/.exec(html);
        if (!match)
            return undefined;
        var raw = match[1].replace(/\\(.)/g, '$1');
        var $ = (0, cheerio_1.load)("<div>".concat(raw, "</div>"));
        var paragraphs = $('p')
            .toArray()
            .map(function (p) { return _this.clean($(p).text()); })
            .filter(Boolean);
        var text = paragraphs.length
            ? paragraphs.join('\n\n')
            : this.clean($('div').text());
        return text || undefined;
    };
    ReadingPiaPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var html, $, slug, novel, author, statusText, genres, summary, chapterPath, chapters;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.getHtml(this.site + novelPath)];
                    case 1:
                        html = _a.sent();
                        $ = (0, cheerio_1.load)(html);
                        slug = novelPath.slice(SERIES_PREFIX.length).replace(/\/+$/, '');
                        novel = {
                            path: novelPath,
                            name: this.clean($('.novel-title').first().text()) || 'Untitled',
                            cover: this.absolute($('.novel-cover img').first().attr('src')),
                        };
                        author = this.clean($('.novel-info .text-secondary').first().text())
                            .replace(/^by\s+/i, '')
                            .trim();
                        if (author)
                            novel.author = author;
                        statusText = this.clean($('.novel-info .badge').first().text()).toLowerCase();
                        if (statusText === 'ongoing')
                            novel.status = novelStatus_1.NovelStatus.Ongoing;
                        else if (statusText === 'completed')
                            novel.status = novelStatus_1.NovelStatus.Completed;
                        else if (statusText === 'hiatus')
                            novel.status = novelStatus_1.NovelStatus.OnHiatus;
                        else
                            novel.status = novelStatus_1.NovelStatus.Unknown;
                        genres = $('.novel-tags a[href]')
                            .toArray()
                            .map(function (a) { return _this.clean($(a).text()); })
                            .filter(Boolean);
                        if (genres.length)
                            novel.genres = Array.from(new Set(genres)).join(', ');
                        summary = this.parseSynopsis(html);
                        if (summary)
                            novel.summary = summary;
                        chapterPath = new RegExp("^/".concat(slug, "-chapter-(\\d+)$"));
                        chapters = new Map();
                        $('a[href]').each(function (_, el) {
                            var link = $(el);
                            var path = new URL(link.attr('href') || '', _this.site).pathname;
                            var match = chapterPath.exec(path);
                            if (!match || chapters.has(path))
                                return;
                            var chapterNumber = Number(match[1]);
                            var label = _this.clean(link.find('span').first().text());
                            if (!/^chapter\s+\d+/i.test(label))
                                return;
                            chapters.set(path, { name: label, path: path, chapterNumber: chapterNumber });
                        });
                        novel.chapters = Array.from(chapters.values()).sort(function (a, b) { return (a.chapterNumber || 0) - (b.chapterNumber || 0); });
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    ReadingPiaPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a, container;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.getHtml(this.site + chapterPath)];
                    case 1:
                        $ = _a.apply(void 0, [_b.sent()]);
                        // Hidden decoy paragraphs, ads and promo blocks surround the real text.
                        $('script, style, noscript, ins, iframe').remove();
                        $('[style*="display:none"], [style*="display: none"]').remove();
                        $('.advertisement, .advertisement_warpper, .novel-promo-card, .promo-container, .comments').remove();
                        container = $('main > div')
                            .toArray()
                            .map(function (el) { return $(el); })
                            .sort(function (a, b) { return b.find('p').length - a.find('p').length; })[0];
                        if (!container || !container.find('p').length) {
                            throw new Error('ReadingPia: chapter text not found');
                        }
                        // Links left empty once their promo card was removed.
                        container.find('a').each(function (_, el) {
                            if (!_this.clean($(el).text()))
                                $(el).remove();
                        });
                        return [2 /*return*/, container.html() || ''];
                }
            });
        });
    };
    return ReadingPiaPlugin;
}());
exports.default = new ReadingPiaPlugin();
