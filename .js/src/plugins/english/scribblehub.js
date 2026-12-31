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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
var cheerio_1 = require("cheerio");
var fetch_1 = require("@libs/fetch");
var filterInputs_1 = require("@libs/filterInputs");
var novelStatus_1 = require("@libs/novelStatus");
var dayjs_1 = __importDefault(require("dayjs"));
var MONTHS = [
    'jan',
    'feb',
    'mar',
    'apr',
    'may',
    'jun',
    'jul',
    'aug',
    'sep',
    'oct',
    'nov',
    'dec',
];
var ScribbleHubPlugin = /** @class */ (function () {
    function ScribbleHubPlugin() {
        this.id = 'scribblehub';
        this.name = 'Scribble Hub';
        this.icon = 'src/en/scribblehub/icon.png';
        this.site = 'https://www.scribblehub.com/';
        this.version = '1.1.0';
        this.filters = {
            sort: {
                label: 'Sort Results By',
                value: 'pageviews',
                options: [
                    { label: 'Chapters', value: 'chapters' },
                    { label: 'Chapters per Week', value: 'frequency' },
                    { label: 'Date Added', value: 'dateadded' },
                    { label: 'Favorites', value: 'favorites' },
                    { label: 'Last Updated', value: 'lastchpdate' },
                    { label: 'Number of Ratings', value: 'numofrate' },
                    { label: 'Pages', value: 'pages' },
                    { label: 'Pageviews', value: 'pageviews' },
                    { label: 'Ratings', value: 'ratings' },
                    { label: 'Readers', value: 'readers' },
                    { label: 'Reviews', value: 'reviews' },
                    { label: 'Total Words', value: 'totalwords' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            order: {
                label: 'Order By',
                value: 'desc',
                options: [
                    { label: 'Descending', value: 'desc' },
                    { label: 'Ascending', value: 'asc' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            storyStatus: {
                label: 'Story Status',
                value: 'all',
                options: [
                    { label: 'All', value: 'all' },
                    { label: 'Completed', value: 'completed' },
                    { label: 'Ongoing', value: 'ongoing' },
                    { label: 'Hiatus', value: 'hiatus' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            genre_operator: {
                value: 'and',
                label: 'Genres (And/Or)',
                options: [
                    { label: 'And', value: 'and' },
                    { label: 'Or', value: 'or' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            genres: {
                label: 'Genres',
                value: {
                    include: [],
                    exclude: [],
                },
                options: [
                    { label: 'Action', value: '9' },
                    { label: 'Adult', value: '902' },
                    { label: 'Adventure', value: '8' },
                    { label: 'Boys Love', value: '891' },
                    { label: 'Comedy', value: '7' },
                    { label: 'Drama', value: '903' },
                    { label: 'Ecchi', value: '904' },
                    { label: 'Fanfiction', value: '38' },
                    { label: 'Fantasy', value: '19' },
                    { label: 'Gender Bender', value: '905' },
                    { label: 'Girls Love', value: '892' },
                    { label: 'Harem', value: '1015' },
                    { label: 'Historical', value: '21' },
                    { label: 'Horror', value: '22' },
                    { label: 'Isekai', value: '37' },
                    { label: 'Josei', value: '906' },
                    { label: 'LitRPG', value: '1180' },
                    { label: 'Martial Arts', value: '907' },
                    { label: 'Mature', value: '20' },
                    { label: 'Mecha', value: '908' },
                    { label: 'Mystery', value: '909' },
                    { label: 'Psychological', value: '910' },
                    { label: 'Romance', value: '6' },
                    { label: 'School Life', value: '911' },
                    { label: 'Sci-fi', value: '912' },
                    { label: 'Seinen', value: '913' },
                    { label: 'Slice of Life', value: '914' },
                    { label: 'Smut', value: '915' },
                    { label: 'Sports', value: '916' },
                    { label: 'Supernatural', value: '5' },
                    { label: 'Tragedy', value: '901' },
                ],
                type: filterInputs_1.FilterTypes.ExcludableCheckboxGroup,
            },
            content_warning_operator: {
                value: 'and',
                label: 'Mature Content (And/Or)',
                options: [
                    { label: 'And', value: 'and' },
                    { label: 'Or', value: 'or' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            content_warning: {
                value: {
                    include: [],
                    exclude: [],
                },
                label: 'Mature Content',
                options: [
                    { label: 'Gore', value: '48' },
                    { label: 'Sexual Content', value: '50' },
                    { label: 'Strong Language', value: '49' },
                ],
                type: filterInputs_1.FilterTypes.ExcludableCheckboxGroup,
            },
        };
    }
    ScribbleHubPlugin.prototype.parseReleaseTime = function (dateText) {
        var _a;
        var relative = dateText.match(/(\d+)\s+(second|minute|hour|day|week|month|year)s?\s+ago/i);
        if (relative) {
            var unit = relative[2].toLowerCase();
            return (0, dayjs_1.default)().subtract(parseInt(relative[1], 10), unit).toISOString();
        }
        // Absolute dates look like "Nov 1, 2026 06:07 PM" or "Nov 1, 2026".
        var absolute = dateText.match(/([A-Za-z]{3})[a-z]*\s+(\d{1,2}),\s+(\d{4})(?:\s+(\d{1,2}):(\d{2})\s*(AM|PM))?/i);
        if (!absolute)
            return null;
        var month = MONTHS.indexOf(absolute[1].toLowerCase());
        if (month === -1)
            return null;
        var hour = absolute[4] ? parseInt(absolute[4], 10) % 12 : 0;
        if (((_a = absolute[6]) === null || _a === void 0 ? void 0 : _a.toUpperCase()) === 'PM')
            hour += 12;
        var minute = absolute[5] ? parseInt(absolute[5], 10) : 0;
        return new Date(parseInt(absolute[3], 10), month, parseInt(absolute[2], 10), hour, minute).toISOString();
    };
    ScribbleHubPlugin.prototype.parseNovels = function (loadedCheerio) {
        var _this = this;
        var novels = [];
        loadedCheerio('.search_main_box').each(function (i, el) {
            var novelName = loadedCheerio(el).find('.search_title > a').text();
            var novelCover = loadedCheerio(el)
                .find('.search_img > img')
                .attr('src');
            var novelUrl = loadedCheerio(el).find('.search_title > a').attr('href');
            if (!novelUrl)
                return;
            var novel = {
                name: novelName,
                cover: novelCover,
                path: novelUrl.replace(_this.site, ''),
            };
            novels.push(novel);
        });
        return novels;
    };
    ScribbleHubPlugin.prototype.popularNovels = function (page_1, _a) {
        return __awaiter(this, arguments, void 0, function (page, _b) {
            var url, params, body, loadedCheerio;
            var _c, _d, _e, _f, _g, _h, _j, _k;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_l) {
                switch (_l.label) {
                    case 0:
                        url = "".concat(this.site);
                        if (showLatestNovels) {
                            url += "latest-series/?pg=".concat(page);
                        }
                        else if (filters) {
                            params = new URLSearchParams();
                            if ((_c = filters.genres.value.include) === null || _c === void 0 ? void 0 : _c.length) {
                                params.append('gi', filters.genres.value.include.join(','));
                            }
                            if (((_d = filters.genres.value.include) === null || _d === void 0 ? void 0 : _d.length) ||
                                ((_e = filters.genres.value.exclude) === null || _e === void 0 ? void 0 : _e.length)) {
                                params.append('mgi', filters.genre_operator.value);
                            }
                            if ((_f = filters.genres.value.exclude) === null || _f === void 0 ? void 0 : _f.length) {
                                params.append('ge', filters.genres.value.exclude.join(','));
                            }
                            if ((_g = filters.content_warning.value.include) === null || _g === void 0 ? void 0 : _g.length) {
                                params.append('cti', filters.content_warning.value.include.join(','));
                            }
                            if (((_h = filters.content_warning.value.include) === null || _h === void 0 ? void 0 : _h.length) ||
                                ((_j = filters.content_warning.value.exclude) === null || _j === void 0 ? void 0 : _j.length)) {
                                params.append('mct', filters.content_warning_operator.value);
                            }
                            if ((_k = filters.content_warning.value.exclude) === null || _k === void 0 ? void 0 : _k.length) {
                                params.append('cte', filters.content_warning.value.exclude.join(','));
                            }
                            params.append('cp', filters.storyStatus.value);
                            params.append('sort', filters.sort.value);
                            params.append('order', filters.order.value);
                            params.append('pg', page.toString());
                            url += "series-finder/?sf=1&".concat(params.toString());
                        }
                        else {
                            url += "series-finder/?sf=1&sort=pageviews&order=desc&pg=".concat(page);
                        }
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url).then(function (result) { return result.text(); })];
                    case 1:
                        body = _l.sent();
                        loadedCheerio = (0, cheerio_1.load)(body);
                        return [2 /*return*/, this.parseNovels(loadedCheerio)];
                }
            });
        });
    };
    ScribbleHubPlugin.prototype.parseTocChapters = function (loadedCheerio) {
        var _this = this;
        var chapters = [];
        loadedCheerio('.toc_w').each(function (i, el) {
            var chapterLink = loadedCheerio(el).find('a.toc_a');
            var chapterUrl = chapterLink.attr('href');
            if (!chapterUrl)
                return;
            var releaseDate = loadedCheerio(el).find('.fic_date_pub');
            var chapterNumber = parseInt(loadedCheerio(el).attr('order') || '', 10);
            chapters.push({
                name: chapterLink.text().trim(),
                path: chapterUrl.replace(_this.site, ''),
                releaseTime: _this.parseReleaseTime(releaseDate.attr('title') || releaseDate.text()),
                chapterNumber: isNaN(chapterNumber) ? undefined : chapterNumber,
            });
        });
        return chapters;
    };
    ScribbleHubPlugin.prototype.fetchAllChapters = function (novelPath, loadedCheerio) {
        return __awaiter(this, void 0, void 0, function () {
            var novelId, result, _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        novelId = loadedCheerio('input#mypostid').attr('value');
                        if (!novelId)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, (0, fetch_1.fetchApi)("".concat(this.site, "wp-admin/admin-ajax.php"), {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                                    'X-Requested-With': 'XMLHttpRequest',
                                    Referer: this.site + novelPath,
                                    Origin: this.site.slice(0, -1),
                                },
                                body: new URLSearchParams({
                                    action: 'wi_getreleases_pagination',
                                    pagenum: '-1',
                                    mypostid: novelId,
                                }).toString(),
                            })];
                    case 1:
                        result = _c.sent();
                        if (!result.ok)
                            return [2 /*return*/, []];
                        _a = this.parseTocChapters;
                        _b = cheerio_1.load;
                        return [4 /*yield*/, result.text()];
                    case 2: return [2 /*return*/, _a.apply(this, [_b.apply(void 0, [_c.sent()])])];
                }
            });
        });
    };
    ScribbleHubPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var result, body, loadedCheerio, novel, statusText, pageChapters, allChapters, chapters;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(this.site + novelPath)];
                    case 1:
                        result = _a.sent();
                        return [4 /*yield*/, result.text()];
                    case 2:
                        body = _a.sent();
                        loadedCheerio = (0, cheerio_1.load)(body);
                        novel = {
                            path: novelPath,
                            name: loadedCheerio('.fic_title').text() || 'Untitled',
                            cover: loadedCheerio('.fic_image > img').attr('src'),
                            summary: loadedCheerio('.wi_fic_desc').text(),
                            author: loadedCheerio('.auth_name_fic').text(),
                        };
                        novel.genres = loadedCheerio('.fic_genre')
                            .map(function (i, el) { return loadedCheerio(el).text(); })
                            .toArray()
                            .join(',');
                        statusText = loadedCheerio('i.status').closest('li').text();
                        if (statusText.includes('Ongoing')) {
                            novel.status = novelStatus_1.NovelStatus.Ongoing;
                        }
                        else if (statusText.includes('Hiatus')) {
                            novel.status = novelStatus_1.NovelStatus.OnHiatus;
                        }
                        else if (statusText.includes('Completed')) {
                            novel.status = novelStatus_1.NovelStatus.Completed;
                        }
                        else {
                            novel.status = novelStatus_1.NovelStatus.Unknown;
                        }
                        pageChapters = this.parseTocChapters(loadedCheerio);
                        return [4 /*yield*/, this.fetchAllChapters(novelPath, loadedCheerio).catch(function () { return []; })];
                    case 3:
                        allChapters = _a.sent();
                        chapters = allChapters.length > pageChapters.length ? allChapters : pageChapters;
                        novel.chapters = chapters.sort(function (a, b) { var _a, _b; return ((_a = a.chapterNumber) !== null && _a !== void 0 ? _a : 0) - ((_b = b.chapterNumber) !== null && _b !== void 0 ? _b : 0); });
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    ScribbleHubPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var result, body, loadedCheerio, chapterText;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(this.site + chapterPath)];
                    case 1:
                        result = _a.sent();
                        return [4 /*yield*/, result.text()];
                    case 2:
                        body = _a.sent();
                        loadedCheerio = (0, cheerio_1.load)(body);
                        chapterText = loadedCheerio('div.chp_raw').html() || '';
                        return [2 /*return*/, chapterText];
                }
            });
        });
    };
    ScribbleHubPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var url, result, body, loadedCheerio;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        url = "".concat(this.site, "series-finder/?sf=1&sh=").concat(encodeURIComponent(searchTerm), "&pg=").concat(pageNo);
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        result = _a.sent();
                        return [4 /*yield*/, result.text()];
                    case 2:
                        body = _a.sent();
                        loadedCheerio = (0, cheerio_1.load)(body);
                        return [2 /*return*/, this.parseNovels(loadedCheerio)];
                }
            });
        });
    };
    return ScribbleHubPlugin;
}());
exports.default = new ScribbleHubPlugin();
