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
var cheerio_1 = require("cheerio");
var novelStatus_1 = require("@libs/novelStatus");
var pluginError_1 = require("@libs/pluginError");
var REQUEST_HEADERS = {
    'X-Reader-App': 'LNReader',
};
var GENRE_OPTIONS = [
    { label: 'All', value: '' },
    { label: 'Action', value: 'Action' },
    { label: 'Adventure', value: 'Adventure' },
    { label: 'Comedy', value: 'Comedy' },
    { label: 'Cooking', value: 'Cooking' },
    { label: 'Dark Fantasy', value: 'Dark Fantasy' },
    { label: 'Drama', value: 'Drama' },
    { label: 'Dungeon', value: 'Dungeon' },
    { label: 'Fantasy', value: 'Fantasy' },
    { label: 'Game Elements', value: 'Game Elements' },
    { label: 'Harem', value: 'Harem' },
    { label: 'Historical', value: 'Historical' },
    { label: 'Isekai', value: 'Isekai' },
    { label: 'Kingdom Building', value: 'Kingdom Building' },
    { label: 'LitRPG', value: 'LitRPG' },
    { label: 'Magic', value: 'Magic' },
    { label: 'Martial Arts', value: 'Martial Arts' },
    { label: 'Military', value: 'Military' },
    { label: 'Necromancy', value: 'Necromancy' },
    { label: 'Otome Game', value: 'Otome Game' },
    { label: 'Reincarnation', value: 'Reincarnation' },
    { label: 'Romance', value: 'Romance' },
    { label: 'School Life', value: 'School Life' },
    { label: 'Sci-Fi', value: 'Sci-Fi' },
    { label: 'Slice of Life', value: 'Slice of Life' },
    { label: 'Slow Life', value: 'Slow Life' },
    { label: 'Strategy', value: 'Strategy' },
    { label: 'Time Loop', value: 'Time Loop' },
];
var STATUS_OPTIONS = [
    { label: 'All', value: '' },
    { label: 'Ongoing', value: 'Ongoing' },
    { label: 'Completed', value: 'Completed' },
    { label: 'Hiatus', value: 'Hiatus' },
];
var YoruNookPlugin = /** @class */ (function () {
    function YoruNookPlugin() {
        var _this = this;
        this.id = 'yorunook';
        this.name = 'YoruNook';
        this.icon = 'src/en/yorunook/icon.png';
        this.site = 'https://yorunook.com';
        this.version = '1.0.0';
        this.filters = {
            genre: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Genre',
                value: '',
                options: GENRE_OPTIONS,
            },
            status: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Status',
                value: '',
                options: STATUS_OPTIONS,
            },
        };
        this.resolveUrl = function (path) {
            var clean = _this.normalizePath(path);
            return "".concat(_this.site, "/").concat(clean);
        };
    }
    YoruNookPlugin.prototype.normalizePath = function (rawPath) {
        return rawPath
            .replace(/^https?:\/\/[^/]+/i, '')
            .replace(/^\/+/, '')
            .replace(/\/+$/, '');
    };
    YoruNookPlugin.prototype.extractSlug = function (novelPath) {
        var clean = this.normalizePath(novelPath);
        return clean.replace(/^novel\//, '').split('/')[0] || '';
    };
    YoruNookPlugin.prototype.resolveCover = function (coverImage) {
        if (!coverImage)
            return undefined;
        if (/^https?:\/\//i.test(coverImage))
            return coverImage;
        return "".concat(this.site, "/").concat(coverImage.replace(/^\/+/, ''));
    };
    YoruNookPlugin.prototype.mapStatus = function (raw) {
        if (raw === 'Completed')
            return novelStatus_1.NovelStatus.Completed;
        if (raw === 'Hiatus')
            return novelStatus_1.NovelStatus.OnHiatus;
        if (raw === 'Ongoing')
            return novelStatus_1.NovelStatus.Ongoing;
        return novelStatus_1.NovelStatus.Unknown;
    };
    YoruNookPlugin.prototype.fetchCatalog = function () {
        return __awaiter(this, void 0, void 0, function () {
            var url, response, _a, data, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        url = "".concat(this.site, "/api/catalog");
                        _a = pluginError_1.checkResponse;
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url, { headers: REQUEST_HEADERS })];
                    case 1:
                        response = _a.apply(void 0, [_c.sent()]);
                        _c.label = 2;
                    case 2:
                        _c.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, response.json()];
                    case 3:
                        data = (_c.sent());
                        return [3 /*break*/, 5];
                    case 4:
                        _b = _c.sent();
                        throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, { url: url });
                    case 5:
                        if (!data || !Array.isArray(data.series)) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, { url: url });
                        }
                        return [2 /*return*/, data.series];
                }
            });
        });
    };
    YoruNookPlugin.prototype.toNovelItem = function (item) {
        return {
            name: item.title,
            path: "novel/".concat(item.slug),
            cover: this.resolveCover(item.coverImage),
        };
    };
    YoruNookPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var series, genreFilter, statusFilter, sorted;
            var _this = this;
            var _c, _d;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, this.fetchCatalog()];
                    case 1:
                        series = _e.sent();
                        genreFilter = (_c = filters === null || filters === void 0 ? void 0 : filters.genre) === null || _c === void 0 ? void 0 : _c.value;
                        if (genreFilter) {
                            series = series.filter(function (item) {
                                return Array.isArray(item.genres) && item.genres.indexOf(genreFilter) !== -1;
                            });
                        }
                        statusFilter = (_d = filters === null || filters === void 0 ? void 0 : filters.status) === null || _d === void 0 ? void 0 : _d.value;
                        if (statusFilter) {
                            series = series.filter(function (item) { return item.status === statusFilter; });
                        }
                        sorted = series.slice().sort(function (a, b) {
                            if (showLatestNovels) {
                                return (b.updatedAt || 0) - (a.updatedAt || 0);
                            }
                            var chDiff = (b.chapterCount || 0) - (a.chapterCount || 0);
                            return chDiff !== 0 ? chDiff : (b.updatedAt || 0) - (a.updatedAt || 0);
                        });
                        return [2 /*return*/, sorted.map(function (item) { return _this.toNovelItem(item); })];
                }
            });
        });
    };
    YoruNookPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var slug, url, response, _a, data, _b, summaryParts, _i, _c, paragraph, chapters;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        slug = this.extractSlug(novelPath);
                        if (!slug) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.NovelNotFound, {
                                url: this.resolveUrl(novelPath),
                            });
                        }
                        url = "".concat(this.site, "/api/catalog/").concat(encodeURIComponent(slug));
                        _a = pluginError_1.checkResponse;
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url, { headers: REQUEST_HEADERS })];
                    case 1:
                        response = _a.apply(void 0, [_d.sent(), { notFoundCode: pluginError_1.PluginError.NovelNotFound }]);
                        _d.label = 2;
                    case 2:
                        _d.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, response.json()];
                    case 3:
                        data = (_d.sent());
                        return [3 /*break*/, 5];
                    case 4:
                        _b = _d.sent();
                        throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, { url: url });
                    case 5:
                        if (!data ||
                            typeof data.title !== 'string' ||
                            !Array.isArray(data.chapters)) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, { url: url });
                        }
                        summaryParts = [];
                        if (Array.isArray(data.synopsis)) {
                            for (_i = 0, _c = data.synopsis; _i < _c.length; _i++) {
                                paragraph = _c[_i];
                                if (typeof paragraph === 'string' && paragraph.trim()) {
                                    summaryParts.push(paragraph.trim());
                                }
                            }
                        }
                        if (typeof data.note === 'string' && data.note.trim()) {
                            summaryParts.push(data.note.trim());
                        }
                        chapters = data.chapters.map(function (ch) { return ({
                            name: ch.title
                                ? "Chapter ".concat(ch.chapter, ": ").concat(ch.title)
                                : "Chapter ".concat(ch.chapter),
                            path: "novel/".concat(slug, "/").concat(ch.slug),
                            releaseTime: ch.publishedAt || undefined,
                            chapterNumber: ch.chapter,
                        }); });
                        return [2 /*return*/, {
                                path: "novel/".concat(slug),
                                name: data.title,
                                cover: this.resolveCover(data.coverImage),
                                author: data.author || undefined,
                                genres: Array.isArray(data.genres) && data.genres.length > 0
                                    ? data.genres.join(', ')
                                    : undefined,
                                status: this.mapStatus(data.status),
                                summary: summaryParts.join('\n\n') || undefined,
                                chapters: chapters,
                            }];
                }
            });
        });
    };
    YoruNookPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var url, response, _a, body, $, content, hasImages, plainText;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        url = this.resolveUrl(chapterPath);
                        _a = pluginError_1.checkResponse;
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url, { headers: REQUEST_HEADERS })];
                    case 1:
                        response = _a.apply(void 0, [_b.sent(), { notFoundCode: pluginError_1.PluginError.ChapterNotFound }]);
                        return [4 /*yield*/, response.text()];
                    case 2:
                        body = _b.sent();
                        (0, pluginError_1.assertNoChallenge)(body, url, response.url);
                        $ = (0, cheerio_1.load)(body);
                        content = $('article[data-yn-chapter], article.chapter-prose').first();
                        if (!content.length) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, { url: url });
                        }
                        content.find('script, style, noscript, iframe, form').remove();
                        hasImages = content.find('img').length > 0;
                        plainText = content.text().replace(/\s+/g, ' ').trim();
                        if (!hasImages && plainText.length < 50) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, { url: url });
                        }
                        return [2 /*return*/, (content.html() || '').trim()];
                }
            });
        });
    };
    YoruNookPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var terms, series, matched;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        terms = searchTerm.toLowerCase().trim().split(/\s+/).filter(Boolean);
                        if (!terms.length)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, this.fetchCatalog()];
                    case 1:
                        series = _a.sent();
                        matched = series.filter(function (item) {
                            var haystack = __spreadArray([
                                item.title,
                                item.shortTitle || '',
                                item.slug
                            ], (Array.isArray(item.aliases) ? item.aliases : []), true).join(' ')
                                .toLowerCase();
                            return terms.every(function (term) { return haystack.indexOf(term) !== -1; });
                        });
                        return [2 /*return*/, matched.map(function (item) { return _this.toNovelItem(item); })];
                }
            });
        });
    };
    return YoruNookPlugin;
}());
exports.default = new YoruNookPlugin();
