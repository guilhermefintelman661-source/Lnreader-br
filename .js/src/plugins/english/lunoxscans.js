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
var pluginError_1 = require("@libs/pluginError");
var cheerio_1 = require("cheerio");
/**
 * lunoxscans.com runs the Madara theme, but lists chapters in its own
 * `a.lunox-chapter-item` list instead of Madara's, so the madara template
 * finds none. Paid chapters there link to `#` and are left out. Paths are the
 * site's own: `series/<slug>/` and `series/<slug>/chapter-<n>/`.
 */
var GENRES = [
    'Action',
    'Adult',
    'Adventure',
    'Chaebol',
    'Comedy',
    'Drama',
    'Fantasy',
    'Genius',
    'Growth',
    'Harem',
    'Historical',
    'Horror',
    'Isekai',
    'Josei',
    'Magic',
    'Martial Arts',
    'Mature',
    'Mecha',
    'Modern',
    'Mystery',
    'Possession',
    'Progression',
    'Psychological',
    'Regression',
    'Reincarnation',
    'Revenge',
    'Romance',
    'Royalty',
    'School Life',
    'Sci-fi',
    'Seinen',
    'Shoujo',
    'Shounen',
    'Slice of Life',
    'Sports',
    'Supernatural',
    'Tragedy',
    'Warrior',
    'Wuxia',
];
var slugOf = function (label) { return label.toLowerCase().replace(/\s+/g, '-'); };
var LunoxScansPlugin = /** @class */ (function () {
    function LunoxScansPlugin() {
        this.id = 'lunoxscans';
        this.name = 'Lunox Scans';
        this.icon = 'src/en/lunoxscans/icon.png';
        this.site = 'https://lunoxscans.com/';
        this.version = '1.0.0';
        this.filters = {
            sort: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Sort',
                value: '',
                options: [
                    { label: 'Default', value: '' },
                    { label: 'Latest update', value: 'latest' },
                    { label: 'Newest', value: 'new-manga' },
                    { label: 'Most views', value: 'views' },
                    { label: 'Trending', value: 'trending' },
                    { label: 'Rating', value: 'rating' },
                    { label: 'A-Z', value: 'alphabet' },
                ],
            },
            genre: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Genre',
                value: '',
                options: __spreadArray([
                    { label: 'All', value: '' }
                ], GENRES.map(function (label) { return ({ label: label, value: slugOf(label) }); }), true),
            },
        };
    }
    LunoxScansPlugin.prototype.page = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var response, html;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _a.sent();
                        (0, pluginError_1.checkResponse)(response);
                        return [4 /*yield*/, response.text()];
                    case 2:
                        html = _a.sent();
                        (0, pluginError_1.assertNoChallenge)(html, url, response.url);
                        return [2 /*return*/, (0, cheerio_1.load)(html)];
                }
            });
        });
    };
    LunoxScansPlugin.prototype.toPath = function (href) {
        if (!href || !href.startsWith(this.site))
            return undefined;
        return href.slice(this.site.length);
    };
    LunoxScansPlugin.prototype.novelsFrom = function ($) {
        var _this = this;
        var novels = [];
        $('div.page-item-detail, div.c-tabs-item__content').each(function (_, el) {
            var link = $(el).find('h3 a, .post-title a').first();
            var path = _this.toPath(link.attr('href'));
            var name = link.text().trim();
            if (!path || !name)
                return;
            var img = $(el).find('img').first();
            novels.push({
                name: name,
                path: path,
                cover: img.attr('data-src') || img.attr('src') || img.attr('data-lazy-src'),
            });
        });
        return novels;
    };
    LunoxScansPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var genre, sort, base, query, _c;
            var _d, _e;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        genre = ((_d = filters === null || filters === void 0 ? void 0 : filters.genre) === null || _d === void 0 ? void 0 : _d.value) || '';
                        sort = showLatestNovels ? 'latest' : ((_e = filters === null || filters === void 0 ? void 0 : filters.sort) === null || _e === void 0 ? void 0 : _e.value) || '';
                        base = genre ? "series-genre/".concat(genre, "/") : 'all-series/';
                        query = sort ? "?m_orderby=".concat(sort) : '';
                        _c = this.novelsFrom;
                        return [4 /*yield*/, this.page("".concat(this.site).concat(base, "page/").concat(pageNo, "/").concat(query))];
                    case 1: return [2 /*return*/, _c.apply(this, [_f.sent()])];
                }
            });
        });
    };
    LunoxScansPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var term, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        term = encodeURIComponent(searchTerm.trim());
                        _a = this.novelsFrom;
                        return [4 /*yield*/, this.page("".concat(this.site, "page/").concat(pageNo, "/?s=").concat(term, "&post_type=wp-manga"))];
                    case 1: return [2 /*return*/, _a.apply(this, [_b.sent()])];
                }
            });
        });
    };
    LunoxScansPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, field, status, summary, summaryText, chapters, img;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.page(this.site + novelPath)];
                    case 1:
                        $ = _a.sent();
                        field = function (heading) {
                            return $('.post-content_item')
                                .filter(function (_, el) {
                                return $(el).find('.summary-heading').text().trim().toLowerCase() ===
                                    heading;
                            })
                                .find('.summary-content')
                                .text()
                                .trim();
                        };
                        status = field('status').toLowerCase();
                        summary = $('.summary__content').first();
                        summary.find('script, style, .breadcrumb_nu').remove();
                        summaryText = summary
                            .find('p')
                            .map(function (_, p) {
                            return $(p)
                                .text()
                                .replace(/\u00a0/g, ' ')
                                .trim();
                        })
                            .get()
                            .filter(Boolean)
                            .join('\n\n');
                        chapters = [];
                        $('a.lunox-chapter-item').each(function (_, el) {
                            var path = _this.toPath($(el).attr('href'));
                            if (!path)
                                return;
                            chapters.push({
                                name: ($(el).attr('data-name') || $(el).text()).trim(),
                                path: path,
                            });
                        });
                        chapters.reverse();
                        chapters.forEach(function (chapter, i) { return (chapter.chapterNumber = i + 1); });
                        img = $('.summary_image img').first();
                        return [2 /*return*/, {
                                path: novelPath,
                                name: $('.post-title h1, h1').first().text().trim(),
                                cover: img.attr('data-src') || img.attr('src'),
                                author: $('.author-content a')
                                    .map(function (_, a) { return $(a).text().trim(); })
                                    .get()
                                    .join(', '),
                                genres: $('.genres-content a')
                                    .map(function (_, a) { return $(a).text().trim(); })
                                    .get()
                                    .join(', '),
                                status: status.includes('ongoing')
                                    ? novelStatus_1.NovelStatus.Ongoing
                                    : status.includes('complete')
                                        ? novelStatus_1.NovelStatus.Completed
                                        : status.includes('hiatus')
                                            ? novelStatus_1.NovelStatus.OnHiatus
                                            : novelStatus_1.NovelStatus.Unknown,
                                summary: summaryText,
                                chapters: chapters,
                            }];
                }
            });
        });
    };
    LunoxScansPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, body, html;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, this.page(this.site + chapterPath)];
                    case 1:
                        $ = _b.sent();
                        body = $('.reading-content .text-left').first();
                        body.find('script, style, ins, iframe, noscript').remove();
                        html = (_a = body.html()) === null || _a === void 0 ? void 0 : _a.trim();
                        if (!html || (!body.text().trim() && !body.find('img').length)) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, {
                                url: this.site + chapterPath,
                            });
                        }
                        return [2 /*return*/, html];
                }
            });
        });
    };
    return LunoxScansPlugin;
}());
exports.default = new LunoxScansPlugin();
