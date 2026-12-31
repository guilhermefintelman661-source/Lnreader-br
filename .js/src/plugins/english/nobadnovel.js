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
var pluginError_1 = require("@libs/pluginError");
var cheerio_1 = require("cheerio");
/**
 * nobadnovel.com is a server-rendered Astro site. A novel page carries the
 * whole chapter list, grouped by volume. Paths: `series/<slug>` and
 * `series/<slug>/<chapter slug>`.
 */
var NoBadNovelPlugin = /** @class */ (function () {
    function NoBadNovelPlugin() {
        this.id = 'nobadnovel';
        this.name = 'NoBadNovel';
        this.icon = 'src/en/nobadnovel/icon.png';
        this.site = 'https://www.nobadnovel.com/';
        this.version = '1.0.0';
        this.filters = {
            sort: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Sort',
                value: 'popularity',
                options: [
                    { label: 'Popular', value: 'popularity' },
                    { label: 'Recently updated', value: 'updatedAt' },
                    { label: 'Newest', value: 'createdAt' },
                ],
            },
            status: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Status',
                value: '',
                options: [
                    { label: 'All', value: '' },
                    { label: 'Ongoing', value: 'OnGoing' },
                    { label: 'Completed', value: 'Completed' },
                ],
            },
        };
    }
    NoBadNovelPlugin.prototype.page = function (url) {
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
    NoBadNovelPlugin.prototype.toPath = function (href) {
        if (!href)
            return undefined;
        var url = new URL(href, this.site);
        if (url.origin + '/' !== this.site)
            return undefined;
        return url.pathname.replace(/^\/+/, '');
    };
    NoBadNovelPlugin.prototype.novelsFrom = function ($) {
        var _this = this;
        var novels = [];
        $('.grid > div').each(function (_, card) {
            var link = $(card).find('h4 a').first();
            var path = _this.toPath(link.attr('href'));
            var name = link.text().trim();
            if (!path || !name || !path.startsWith('series/'))
                return;
            novels.push({ name: name, path: path, cover: $(card).find('img').attr('src') });
        });
        return novels;
    };
    NoBadNovelPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var params, _c;
            var _d, _e;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        params = new URLSearchParams();
                        params.set('sort', showLatestNovels ? 'updatedAt' : ((_d = filters === null || filters === void 0 ? void 0 : filters.sort) === null || _d === void 0 ? void 0 : _d.value) || 'popularity');
                        if ((_e = filters === null || filters === void 0 ? void 0 : filters.status) === null || _e === void 0 ? void 0 : _e.value)
                            params.set('status', filters.status.value);
                        _c = this.novelsFrom;
                        return [4 /*yield*/, this.page("".concat(this.site, "series/page/").concat(pageNo, "?").concat(params))];
                    case 1: return [2 /*return*/, _c.apply(this, [_f.sent()])];
                }
            });
        });
    };
    NoBadNovelPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var keyword, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        keyword = encodeURIComponent(searchTerm.trim());
                        _a = this.novelsFrom;
                        return [4 /*yield*/, this.page("".concat(this.site, "series/page/").concat(pageNo, "?keyword=").concat(keyword))];
                    case 1: return [2 /*return*/, _a.apply(this, [_b.sent()])];
                }
            });
        });
    };
    NoBadNovelPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, heading, status, intro, chapters;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.page(this.site + novelPath)];
                    case 1:
                        $ = _a.sent();
                        heading = $('h1').first();
                        status = heading.nextAll('.badge').first().text().toLowerCase();
                        intro = $('#intro .content').first();
                        intro.find('br').replaceWith('\n');
                        chapters = [];
                        $('#chapter-list ol.chapter-list a[href]').each(function (_, a) {
                            var path = _this.toPath($(a).attr('href'));
                            var name = $(a).text().trim();
                            if (!path || !name)
                                return;
                            chapters.push({ name: name, path: path, chapterNumber: chapters.length + 1 });
                        });
                        return [2 /*return*/, {
                                path: novelPath,
                                name: heading.text().trim(),
                                cover: $('img.object-cover').first().attr('src'),
                                author: $('a[href*="author="]').first().text().replace(/"/g, '').trim(),
                                genres: $('a[href*="genre"], a[href*="tag="]')
                                    .map(function (_, a) { return $(a).text().trim(); })
                                    .get()
                                    .filter(Boolean)
                                    .join(', '),
                                status: status.includes('ongoing')
                                    ? novelStatus_1.NovelStatus.Ongoing
                                    : status.includes('complete')
                                        ? novelStatus_1.NovelStatus.Completed
                                        : novelStatus_1.NovelStatus.Unknown,
                                summary: intro.text().trim(),
                                chapters: chapters,
                            }];
                }
            });
        });
    };
    NoBadNovelPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, body, html;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, this.page(this.site + chapterPath)];
                    case 1:
                        $ = _b.sent();
                        body = $('h1').first().nextAll('div.text-base').first();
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
    return NoBadNovelPlugin;
}());
exports.default = new NoBadNovelPlugin();
