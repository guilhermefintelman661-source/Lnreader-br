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
var CDN = 'https://cdn.wuxiaworld.eu/';
var CHAPTER_PAGE_SIZE = 200;
var GENRES = [
    ['Action', 'action'],
    ['Adult', 'adult'],
    ['Adventure', 'adventure'],
    ['Comedy', 'comedy'],
    ['Drama', 'drama'],
    ['Ecchi', 'ecchi'],
    ['Fantasy', 'fantasy'],
    ['Gender Bender', 'gender-bender'],
    ['Harem', 'harem'],
    ['Historical', 'historical'],
    ['Horror', 'horror'],
    ['Josei', 'josei'],
    ['Martial Arts', 'martial-arts'],
    ['Mature', 'mature'],
    ['Mecha', 'mecha'],
    ['MTL', 'mtl'],
    ['Mystery', 'mystery'],
    ['Psychological', 'psychological'],
    ['Romance', 'romance'],
    ['School Life', 'school-life'],
    ['Sci-fi', 'sci-fi'],
    ['Seinen', 'seinen'],
    ['Shoujo', 'shoujo'],
    ['Shoujo Ai', 'shoujo-ai'],
    ['Shounen', 'shounen'],
    ['Shounen Ai', 'shounen-ai'],
    ['Slice of Life', 'slice-of-life'],
    ['Smut', 'smut'],
    ['Sports', 'sports'],
    ['Supernatural', 'supernatural'],
    ['Tragedy', 'tragedy'],
    ['Wuxia', 'wuxia'],
    ['Xianxia', 'xianxia'],
    ['Xuanhuan', 'xuanhuan'],
    ['Yaoi', 'yaoi'],
    ['Yuri', 'yuri'],
];
var WuxiaClickPlugin = /** @class */ (function () {
    function WuxiaClickPlugin() {
        this.id = 'wuxiaclick';
        this.name = 'WuxiaClick';
        this.icon = 'src/en/wuxiaclick/icon.png';
        this.site = 'https://wuxia.click/';
        this.version = '1.0.0';
        this.filters = {
            sort: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Sort',
                value: 'popular',
                options: [
                    { label: 'Popular', value: 'popular' },
                    { label: 'Latest update', value: 'latest' },
                    { label: 'Newest', value: 'new' },
                    { label: 'Most viewed', value: 'views' },
                    { label: 'Rating', value: 'rating' },
                    { label: 'Chapters', value: 'chapters' },
                ],
            },
            status: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Status',
                value: '',
                options: [
                    { label: 'All', value: '' },
                    { label: 'Ongoing', value: 'ONGOING' },
                    { label: 'Completed', value: 'COMPLETED' },
                ],
            },
            genres: {
                type: filterInputs_1.FilterTypes.ExcludableCheckboxGroup,
                label: 'Genres',
                value: { include: [], exclude: [] },
                options: GENRES.map(function (_a) {
                    var label = _a[0], value = _a[1];
                    return ({ label: label, value: value });
                }),
            },
        };
    }
    /** Fetches a page and returns its `pageProps`. */
    WuxiaClickPlugin.prototype.pageProps = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var response, html, match, props;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _c.sent();
                        (0, pluginError_1.checkResponse)(response);
                        return [4 /*yield*/, response.text()];
                    case 2:
                        html = _c.sent();
                        (0, pluginError_1.assertNoChallenge)(html, url, response.url);
                        match = html.match(/<script id="__NEXT_DATA__"[^>]*>([\s\S]*?)<\/script>/);
                        try {
                            props = match && ((_b = (_a = JSON.parse(match[1])) === null || _a === void 0 ? void 0 : _a.props) === null || _b === void 0 ? void 0 : _b.pageProps);
                            if (props)
                                return [2 /*return*/, props];
                        }
                        catch (_d) {
                            // Reported below as an invalid response.
                        }
                        throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, { url: url });
                }
            });
        });
    };
    WuxiaClickPlugin.prototype.cover = function (novel) {
        if (novel.coverKey)
            return "".concat(CDN).concat(novel.coverKey, "-480.webp");
        if (novel.coverOriginal)
            return new URL(novel.coverOriginal, CDN).href;
        return undefined;
    };
    WuxiaClickPlugin.prototype.toItems = function (listing, url) {
        var _this = this;
        if (!Array.isArray(listing === null || listing === void 0 ? void 0 : listing.items)) {
            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, { url: url });
        }
        return listing.items.map(function (novel) { return ({
            name: novel.title,
            path: 'novel/' + novel.slug,
            cover: _this.cover(novel),
        }); });
    };
    WuxiaClickPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var params, _i, _c, genre, _d, _e, genre, url, props;
            var _f, _g, _h, _j, _k, _l;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_m) {
                switch (_m.label) {
                    case 0:
                        params = new URLSearchParams({
                            sort: showLatestNovels ? 'latest' : ((_f = filters === null || filters === void 0 ? void 0 : filters.sort) === null || _f === void 0 ? void 0 : _f.value) || 'popular',
                            page: String(pageNo),
                        });
                        if ((_g = filters === null || filters === void 0 ? void 0 : filters.status) === null || _g === void 0 ? void 0 : _g.value)
                            params.set('status', filters.status.value);
                        for (_i = 0, _c = ((_j = (_h = filters === null || filters === void 0 ? void 0 : filters.genres) === null || _h === void 0 ? void 0 : _h.value) === null || _j === void 0 ? void 0 : _j.include) || []; _i < _c.length; _i++) {
                            genre = _c[_i];
                            params.append('genre', genre);
                        }
                        for (_d = 0, _e = ((_l = (_k = filters === null || filters === void 0 ? void 0 : filters.genres) === null || _k === void 0 ? void 0 : _k.value) === null || _l === void 0 ? void 0 : _l.exclude) || []; _d < _e.length; _d++) {
                            genre = _e[_d];
                            params.append('xgenre', genre);
                        }
                        url = "".concat(this.site, "browse?").concat(params);
                        return [4 /*yield*/, this.pageProps(url)];
                    case 1:
                        props = _m.sent();
                        return [2 /*return*/, this.toItems(props.listing, url)];
                }
            });
        });
    };
    WuxiaClickPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var url, props;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        url = "".concat(this.site, "search/").concat(encodeURIComponent(searchTerm.trim()), "?page=").concat(pageNo);
                        return [4 /*yield*/, this.pageProps(url)];
                    case 1:
                        props = _a.sent();
                        return [2 /*return*/, this.toItems(props.result, url)];
                }
            });
        });
    };
    WuxiaClickPlugin.prototype.chapterList = function (novel) {
        return __awaiter(this, void 0, void 0, function () {
            var chapters, cursor, i, input, url, response, page, _a, _i, _b, chapter;
            var _c, _d, _e, _f;
            return __generator(this, function (_g) {
                switch (_g.label) {
                    case 0:
                        chapters = [];
                        i = 0;
                        _g.label = 1;
                    case 1:
                        if (!(i < 500)) return [3 /*break*/, 8];
                        input = {
                            novelId: novel.id,
                            limit: CHAPTER_PAGE_SIZE,
                        };
                        if (cursor !== undefined && cursor !== null)
                            input.cursor = cursor;
                        url = "".concat(this.site, "api/trpc/chapter.list?batch=1&input=") +
                            encodeURIComponent(JSON.stringify({ 0: { json: input } }));
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url, {
                                headers: { Accept: 'application/json' },
                            })];
                    case 2:
                        response = _g.sent();
                        (0, pluginError_1.checkResponse)(response);
                        page = void 0;
                        _g.label = 3;
                    case 3:
                        _g.trys.push([3, 5, , 6]);
                        return [4 /*yield*/, response.json()];
                    case 4:
                        page = (_f = (_e = (_d = (_c = (_g.sent())) === null || _c === void 0 ? void 0 : _c[0]) === null || _d === void 0 ? void 0 : _d.result) === null || _e === void 0 ? void 0 : _e.data) === null || _f === void 0 ? void 0 : _f.json;
                        return [3 /*break*/, 6];
                    case 5:
                        _a = _g.sent();
                        page = undefined;
                        return [3 /*break*/, 6];
                    case 6:
                        if (!page || !Array.isArray(page.items)) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, { url: url });
                        }
                        for (_i = 0, _b = page.items; _i < _b.length; _i++) {
                            chapter = _b[_i];
                            chapters.push({
                                name: chapter.title || "Chapter ".concat(chapter.number),
                                path: "chapter/".concat(novel.slug, "-").concat(chapter.number),
                                chapterNumber: chapter.number,
                            });
                        }
                        if (page.nextCursor === undefined ||
                            page.nextCursor === null ||
                            page.nextCursor === cursor ||
                            !page.items.length) {
                            return [3 /*break*/, 8];
                        }
                        cursor = page.nextCursor;
                        _g.label = 7;
                    case 7:
                        i++;
                        return [3 /*break*/, 1];
                    case 8: return [2 /*return*/, chapters];
                }
            });
        });
    };
    WuxiaClickPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var slug, url, novel, status, genres;
            var _a;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        slug = novelPath
                            .replace(/^\/+|\/+$/g, '')
                            .split('/')
                            .pop() || '';
                        url = "".concat(this.site, "novel/").concat(encodeURIComponent(slug));
                        return [4 /*yield*/, this.pageProps(url)];
                    case 1:
                        novel = (_d.sent()).novel;
                        if (!(novel === null || novel === void 0 ? void 0 : novel.id) || !novel.title) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, { url: url });
                        }
                        status = (novel.status || '').toUpperCase();
                        genres = __spreadArray(__spreadArray([], (novel.genres || []), true), (novel.tags || []), true).map(function (genre) { var _a; return (_a = genre.name) === null || _a === void 0 ? void 0 : _a.trim(); })
                            .filter(Boolean);
                        _a = {
                            path: 'novel/' + novel.slug,
                            name: novel.title,
                            cover: this.cover(novel),
                            author: ((_b = novel.author) === null || _b === void 0 ? void 0 : _b.name) || undefined,
                            summary: ((_c = novel.description) === null || _c === void 0 ? void 0 : _c.trim()) || undefined,
                            genres: genres.join(', ') || undefined,
                            status: status === 'ONGOING'
                                ? novelStatus_1.NovelStatus.Ongoing
                                : status === 'COMPLETED'
                                    ? novelStatus_1.NovelStatus.Completed
                                    : status === 'HIATUS'
                                        ? novelStatus_1.NovelStatus.OnHiatus
                                        : novelStatus_1.NovelStatus.Unknown
                        };
                        return [4 /*yield*/, this.chapterList(novel)];
                    case 2: return [2 /*return*/, (_a.chapters = _d.sent(),
                            _a)];
                }
            });
        });
    };
    WuxiaClickPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var url, props, paragraphs, text;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        url = this.site + chapterPath.replace(/^\/+/, '');
                        return [4 /*yield*/, this.pageProps(url)];
                    case 1:
                        props = _c.sent();
                        paragraphs = (_b = (_a = props.data) === null || _a === void 0 ? void 0 : _a.chapter) === null || _b === void 0 ? void 0 : _b.paragraphs;
                        text = Array.isArray(paragraphs)
                            ? paragraphs.filter(function (p) { return typeof p === 'string' && !!p.trim(); })
                            : [];
                        if (!text.length) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, { url: url });
                        }
                        return [2 /*return*/, text.map(function (p) { return "<p>".concat(escapeHtml(p), "</p>"); }).join('\n')];
                }
            });
        });
    };
    return WuxiaClickPlugin;
}());
function escapeHtml(text) {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
}
exports.default = new WuxiaClickPlugin();
