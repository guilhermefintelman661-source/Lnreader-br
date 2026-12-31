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
Object.defineProperty(exports, "__esModule", { value: true });
var fetch_1 = require("@libs/fetch");
var filterInputs_1 = require("@libs/filterInputs");
var novelStatus_1 = require("@libs/novelStatus");
var pluginError_1 = require("@libs/pluginError");
var storage_1 = require("@libs/storage");
/**
 * botitranslation.com is a client-side app on the shared "StoryWave" backend.
 * All data comes from its public JSON API; the `site-domain` header tells the
 * multi-tenant backend which catalogue to serve. Paths: the book id for a
 * novel, `<book id>/<chapter id>` for a chapter.
 */
var API = 'https://api.mystorywave.com/story-wave-backend/api/v1';
var SITE_DOMAIN = 'www.botitranslation.com';
var PAGE_SIZE = 30;
var CACHE_MS = 10 * 60 * 1000;
/**
 * A chapter is locked when it is sold ("charge") and not bought; the API then
 * gives only a preview of about 1000 characters. "free" and "1" chapters come
 * whole.
 */
var isLocked = function (c) {
    return c.paywallStatus === 'charge' && !c.paid;
};
var HEADERS = {
    'site-domain': SITE_DOMAIN,
    'Accept': 'application/json',
    'Referer': 'https://www.botitranslation.com/',
};
var BotiTranslationPlugin = /** @class */ (function () {
    function BotiTranslationPlugin() {
        var _this = this;
        this.id = 'botitranslation';
        this.name = 'Boti Translation';
        this.icon = 'src/en/botitranslation/icon.png';
        this.site = 'https://www.botitranslation.com/';
        this.version = '1.0.0';
        this.pluginSettings = {
            hideLocked: {
                value: false,
                label: 'Hide locked chapters',
                type: 'Switch',
            },
        };
        // Sorts are the site's own ranking lists; genre ids and names as the API
        // reports them; status 1 = ongoing, 2 = completed.
        this.filters = {
            sort: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Sort',
                value: 'MostPopularLocal',
                options: [
                    { label: 'Most popular', value: 'MostPopularLocal' },
                    { label: 'Popular translations', value: 'TranslationMostPopularLocal' },
                    { label: 'Most words', value: 'MostWordCountLocal' },
                    { label: 'Recently updated', value: 'LastUpdatedLocal' },
                ],
            },
            status: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Status',
                value: '',
                options: [
                    { label: 'All', value: '' },
                    { label: 'Ongoing', value: '1' },
                    { label: 'Completed', value: '2' },
                ],
            },
            genre: {
                type: filterInputs_1.FilterTypes.CheckboxGroup,
                label: 'Genres (any of)',
                value: [],
                options: [
                    { label: 'Fantasy', value: '1' },
                    { label: 'Sci-fi', value: '2' },
                    { label: 'Sports', value: '3' },
                    { label: 'Urban', value: '4' },
                    { label: 'Eastern Fantasy', value: '5' },
                    { label: 'Horror&Thriller', value: '6' },
                    { label: 'Video Game', value: '7' },
                    { label: 'History', value: '8' },
                    { label: 'War', value: '9' },
                    { label: 'Urban Romance', value: '10' },
                    { label: 'Fantasy Romance', value: '11' },
                    { label: 'Historical Romance', value: '12' },
                    { label: 'Teen', value: '13' },
                    { label: 'LGBT+', value: '14' },
                ],
            },
        };
        this.catalogue = {};
        this.resolveUrl = function (path, isNovel) {
            var parts = path.split('/');
            return isNovel
                ? _this.site + 'story/' + parts[0]
                : _this.site + 'viewer/' + parts[parts.length - 1];
        };
    }
    BotiTranslationPlugin.prototype.api = function (path, params, init) {
        return __awaiter(this, void 0, void 0, function () {
            var url, r, json, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        url = API + path;
                        if (params) {
                            url +=
                                '?' +
                                    Object.keys(params)
                                        .map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(params[k]); })
                                        .join('&');
                        }
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url, __assign({ headers: init
                                    ? __assign(__assign({}, HEADERS), { 'Content-Type': 'application/json' }) : HEADERS }, init))];
                    case 1:
                        r = _b.sent();
                        (0, pluginError_1.checkResponse)(r);
                        _b.label = 2;
                    case 2:
                        _b.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, r.json()];
                    case 3:
                        json = (_b.sent());
                        return [3 /*break*/, 5];
                    case 4:
                        _a = _b.sent();
                        throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, { url: url });
                    case 5:
                        if (json.code !== 0 || json.data === undefined || json.data === null) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                message: 'Boti Translation: ' +
                                    (json.message || 'no data') +
                                    ' (' +
                                    path +
                                    ')',
                                url: url,
                            });
                        }
                        return [2 /*return*/, json.data];
                }
            });
        });
    };
    BotiTranslationPlugin.prototype.mapBook = function (b) {
        var novel = { name: b.title, path: String(b.id) };
        if (b.coverImgUrl)
            novel.cover = b.coverImgUrl;
        return novel;
    };
    /** One page of a ranking list (the same request the site's home page makes). */
    BotiTranslationPlugin.prototype.rankList = function (name, page, size) {
        return this.api('/content/books/custom/' + name, undefined, {
            method: 'POST',
            body: JSON.stringify({
                conditionJson: '{}',
                pageNumber: page,
                pageSize: size,
            }),
        });
    };
    /**
     * The ranking lists ignore genre and status, so those filters run here over
     * the whole list of the chosen order, fetched once and kept ten minutes.
     */
    BotiTranslationPlugin.prototype.wholeList = function (name) {
        return __awaiter(this, void 0, void 0, function () {
            var hit, first, list, page, _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        hit = this.catalogue[name];
                        if (hit && Date.now() - hit.at < CACHE_MS)
                            return [2 /*return*/, hit.list];
                        return [4 /*yield*/, this.rankList(name, 1, 2000)];
                    case 1:
                        first = _c.sent();
                        list = first.list || [];
                        page = 2;
                        _c.label = 2;
                    case 2:
                        if (!(list.length < (first.totalCount || 0) && page <= 20)) return [3 /*break*/, 5];
                        _b = (_a = list).concat;
                        return [4 /*yield*/, this.rankList(name, page, 2000)];
                    case 3:
                        list = _b.apply(_a, [(_c.sent()).list || []]);
                        _c.label = 4;
                    case 4:
                        page++;
                        return [3 /*break*/, 2];
                    case 5:
                        this.catalogue[name] = { at: Date.now(), list: list };
                        return [2 /*return*/, list];
                }
            });
        });
    };
    BotiTranslationPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var sort, genres, status, page, hits;
            var _this = this;
            var _c, _d, _e;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        sort = showLatestNovels
                            ? 'LastUpdatedLocal'
                            : ((_c = filters === null || filters === void 0 ? void 0 : filters.sort) === null || _c === void 0 ? void 0 : _c.value) || 'MostPopularLocal';
                        genres = ((_d = filters === null || filters === void 0 ? void 0 : filters.genre) === null || _d === void 0 ? void 0 : _d.value) || [];
                        status = ((_e = filters === null || filters === void 0 ? void 0 : filters.status) === null || _e === void 0 ? void 0 : _e.value) || '';
                        if (!(!genres.length && !status)) return [3 /*break*/, 2];
                        return [4 /*yield*/, this.rankList(sort, pageNo, PAGE_SIZE)];
                    case 1:
                        page = _f.sent();
                        return [2 /*return*/, (page.list || []).map(function (b) { return _this.mapBook(b); })];
                    case 2: return [4 /*yield*/, this.wholeList(sort)];
                    case 3:
                        hits = (_f.sent()).filter(function (b) {
                            return (!genres.length || genres.includes(String(b.genre))) &&
                                (!status || String(b.status) === status);
                        });
                        return [2 /*return*/, hits
                                .slice((pageNo - 1) * PAGE_SIZE, pageNo * PAGE_SIZE)
                                .map(function (b) { return _this.mapBook(b); })];
                }
            });
        });
    };
    BotiTranslationPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var id, book, hideLocked, chapters, pageNumber, totalPages, page, _i, _a, c, locked, novel;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        id = novelPath.replace(/[^0-9]/g, '');
                        return [4 /*yield*/, this.api('/content/books/' + id)];
                    case 1:
                        book = _b.sent();
                        hideLocked = storage_1.storage.get('hideLocked');
                        chapters = [];
                        pageNumber = 1;
                        totalPages = 1;
                        _b.label = 2;
                    case 2: return [4 /*yield*/, this.api('/content/chapters/page', {
                            bookId: id,
                            pageNumber: pageNumber,
                            pageSize: 100,
                        })];
                    case 3:
                        page = _b.sent();
                        totalPages = page.totalPages || 1;
                        for (_i = 0, _a = page.list || []; _i < _a.length; _i++) {
                            c = _a[_i];
                            locked = isLocked(c);
                            if (locked && hideLocked)
                                continue;
                            chapters.push({
                                name: (locked ? '🔒 ' : '') + c.title,
                                path: id + '/' + c.id,
                                chapterNumber: c.chapterOrder,
                                releaseTime: c.publishTime
                                    ? new Date(c.publishTime).toISOString().slice(0, 10)
                                    : undefined,
                            });
                        }
                        pageNumber++;
                        _b.label = 4;
                    case 4:
                        if (pageNumber <= totalPages && pageNumber <= 500) return [3 /*break*/, 2];
                        _b.label = 5;
                    case 5:
                        chapters.sort(function (a, b) { return (a.chapterNumber || 0) - (b.chapterNumber || 0); });
                        novel = {
                            path: novelPath,
                            name: book.title,
                            chapters: chapters,
                        };
                        if (book.coverImgUrl)
                            novel.cover = book.coverImgUrl;
                        if (book.synopsis)
                            novel.summary = book.synopsis.replace(/\r/g, '');
                        if (book.authorPseudonym)
                            novel.author = book.authorPseudonym;
                        if (book.status === 1)
                            novel.status = novelStatus_1.NovelStatus.Ongoing;
                        else if (book.status === 2)
                            novel.status = novelStatus_1.NovelStatus.Completed;
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    BotiTranslationPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var id, chapter;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        id = (chapterPath.split('/').pop() || '').replace(/[^0-9]/g, '');
                        return [4 /*yield*/, this.api('/content/chapters/' + id)];
                    case 1:
                        chapter = _a.sent();
                        if (!chapter.content || isLocked(chapter)) {
                            // A paid chapter the reader has not unlocked comes without content.
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.AuthRequired, {
                                message: 'This chapter is locked on Boti Translation. Unlock it on the site to read it.',
                                url: this.site + 'viewer/' + id,
                            });
                        }
                        return [2 /*return*/, chapter.content];
                }
            });
        });
    };
    BotiTranslationPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var page;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.api('/content/books/search', {
                            keyWord: searchTerm,
                            pageNumber: pageNo,
                            pageSize: PAGE_SIZE,
                        })];
                    case 1:
                        page = _a.sent();
                        return [2 /*return*/, (page.list || []).map(function (b) { return _this.mapBook(b); })];
                }
            });
        });
    };
    return BotiTranslationPlugin;
}());
exports.default = new BotiTranslationPlugin();
