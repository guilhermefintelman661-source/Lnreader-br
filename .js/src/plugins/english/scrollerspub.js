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
var PAGE_SIZE = 20;
var CHAPTER_PAGE_SIZE = 500;
var TAGS = [
    'Academy',
    'Action',
    'Adventure',
    'Comedy',
    'Cultivation',
    'Drama',
    'Eastern',
    'Fantasy',
    'Harem',
    'Historical',
    'Magic',
    'Martial Arts',
    'Monsters',
    'Mystery',
    'Psychological',
    'Reincarnation',
    'Revenge',
    'Romance',
    'Sci-Fi',
    'Slice Of Life',
    'Superpowers',
    'Supernatural',
    'Survival',
    'System',
    'Transmigration',
];
var ScrollersPubPlugin = /** @class */ (function () {
    function ScrollersPubPlugin() {
        this.id = 'scrollerspub';
        this.name = 'Scrollers Pub';
        this.icon = 'src/en/scrollerspub/icon.png';
        this.site = 'https://www.scrollerspub.com/';
        this.version = '1.0.0';
        this.filters = {
            sort: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Sort',
                value: 'views',
                options: [
                    { label: 'Most viewed', value: 'views' },
                    { label: 'Latest update', value: 'last_update_at' },
                    { label: 'Newest', value: 'created_at' },
                    { label: 'Rating', value: 'rating' },
                ],
            },
            status: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Status',
                value: '',
                options: [
                    { label: 'All', value: '' },
                    { label: 'Ongoing', value: 'ongoing' },
                    { label: 'Completed', value: 'completed' },
                    { label: 'Hiatus', value: 'hiatus' },
                ],
            },
            tag: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Tag',
                value: '',
                options: __spreadArray([
                    { label: 'All', value: '' }
                ], TAGS.map(function (label) { return ({
                    label: label,
                    value: label.toLowerCase().replace(/\s+/g, '-'),
                }); }), true),
            },
        };
    }
    ScrollersPubPlugin.prototype.api = function (path) {
        return __awaiter(this, void 0, void 0, function () {
            var url, response, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        url = this.site + 'api/' + path;
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url, {
                                headers: { Accept: 'application/json' },
                            })];
                    case 1:
                        response = _b.sent();
                        (0, pluginError_1.checkResponse)(response);
                        _b.label = 2;
                    case 2:
                        _b.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, response.json()];
                    case 3: return [2 /*return*/, (_b.sent())];
                    case 4:
                        _a = _b.sent();
                        throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, { url: url });
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    ScrollersPubPlugin.prototype.cover = function (novel) {
        if (novel.cover_url)
            return novel.cover_url;
        if (novel.cover_file)
            return this.site + 'static/' + novel.cover_file;
        return undefined;
    };
    ScrollersPubPlugin.prototype.list = function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var page;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.api('novels?' + params)];
                    case 1:
                        page = _a.sent();
                        if (!Array.isArray(page.items)) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                url: this.site + 'api/novels',
                            });
                        }
                        return [2 /*return*/, page.items.map(function (novel) { return ({
                                name: novel.title,
                                path: 'novel/' + novel.slug,
                                cover: _this.cover(novel),
                            }); })];
                }
            });
        });
    };
    ScrollersPubPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var params;
            var _c, _d, _e;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_f) {
                params = new URLSearchParams({
                    offset: String((pageNo - 1) * PAGE_SIZE),
                    limit: String(PAGE_SIZE),
                    sort_by: showLatestNovels
                        ? 'last_update_at'
                        : ((_c = filters === null || filters === void 0 ? void 0 : filters.sort) === null || _c === void 0 ? void 0 : _c.value) || 'views',
                });
                if ((_d = filters === null || filters === void 0 ? void 0 : filters.status) === null || _d === void 0 ? void 0 : _d.value)
                    params.set('status', filters.status.value);
                if ((_e = filters === null || filters === void 0 ? void 0 : filters.tag) === null || _e === void 0 ? void 0 : _e.value)
                    params.set('tag', filters.tag.value);
                return [2 /*return*/, this.list(params)];
            });
        });
    };
    ScrollersPubPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, this.list(new URLSearchParams({
                        search: searchTerm.trim(),
                        offset: String((pageNo - 1) * PAGE_SIZE),
                        limit: String(PAGE_SIZE),
                        sort_by: 'views',
                    }))];
            });
        });
    };
    ScrollersPubPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var slug, novel, chapters, offset, page, _i, _a, chapter, status;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        slug = novelPath
                            .replace(/^\/+|\/+$/g, '')
                            .split('/')
                            .pop() || '';
                        return [4 /*yield*/, this.api('novel/' + encodeURIComponent(slug))];
                    case 1:
                        novel = _d.sent();
                        if (!(novel === null || novel === void 0 ? void 0 : novel.id) || !novel.title) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                url: this.site + 'api/novel/' + slug,
                            });
                        }
                        chapters = [];
                        offset = 0;
                        _d.label = 2;
                    case 2: return [4 /*yield*/, this.api("novel/".concat(novel.id, "/chapters?limit=").concat(CHAPTER_PAGE_SIZE, "&offset=").concat(offset))];
                    case 3:
                        page = _d.sent();
                        if (!Array.isArray(page.items)) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                url: this.site + "api/novel/".concat(novel.id, "/chapters"),
                            });
                        }
                        for (_i = 0, _a = page.items; _i < _a.length; _i++) {
                            chapter = _a[_i];
                            if (chapter.is_available === false)
                                continue;
                            chapters.push({
                                name: chapter.title || "Chapter ".concat((_b = chapter.serial) !== null && _b !== void 0 ? _b : '').trim(),
                                path: 'read/' + chapter.id,
                                chapterNumber: (_c = chapter.serial) !== null && _c !== void 0 ? _c : undefined,
                                releaseTime: chapter.created_at
                                    ? new Date(chapter.created_at).toISOString()
                                    : undefined,
                            });
                        }
                        if (page.items.length < CHAPTER_PAGE_SIZE ||
                            offset + CHAPTER_PAGE_SIZE >= page.total) {
                            return [3 /*break*/, 5];
                        }
                        _d.label = 4;
                    case 4:
                        offset += CHAPTER_PAGE_SIZE;
                        return [3 /*break*/, 2];
                    case 5:
                        status = (novel.status || '').toLowerCase();
                        return [2 /*return*/, {
                                path: 'novel/' + novel.slug,
                                name: novel.title,
                                cover: this.cover(novel),
                                author: novel.authors || undefined,
                                genres: (novel.tags || []).join(', ') || undefined,
                                status: status === 'ongoing'
                                    ? novelStatus_1.NovelStatus.Ongoing
                                    : status === 'completed'
                                        ? novelStatus_1.NovelStatus.Completed
                                        : status === 'hiatus'
                                            ? novelStatus_1.NovelStatus.OnHiatus
                                            : novelStatus_1.NovelStatus.Unknown,
                                summary: novel.synopsis
                                    ? (0, cheerio_1.load)(novel.synopsis).root().text().trim()
                                    : undefined,
                                chapters: chapters,
                            }];
                }
            });
        });
    };
    ScrollersPubPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var id, data, $, html;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        id = chapterPath.split('/').pop() || '';
                        return [4 /*yield*/, this.api("chapter/".concat(encodeURIComponent(id), "/read?mark=false"))];
                    case 1:
                        data = _b.sent();
                        $ = (0, cheerio_1.load)((data === null || data === void 0 ? void 0 : data.content) || '');
                        $('script, style, iframe, object, embed').remove();
                        // The content is the author's own HTML: keep its markup, drop anything
                        // that could run code where the chapter is shown.
                        $('*').each(function (_, el) {
                            if (el.type !== 'tag')
                                return;
                            for (var _i = 0, _a = Object.keys(el.attribs); _i < _a.length; _i++) {
                                var name_1 = _a[_i];
                                // Browsers skip whitespace and control characters in a URL scheme.
                                // split(''), not a spread: the ES5 build cannot spread a string.
                                var value = el.attribs[name_1]
                                    .split('')
                                    .filter(function (c) { return c > ' '; })
                                    .join('');
                                if (/^on/i.test(name_1) || /^(javascript|vbscript):/i.test(value)) {
                                    $(el).removeAttr(name_1);
                                }
                            }
                        });
                        html = (_a = $('body').html()) === null || _a === void 0 ? void 0 : _a.trim();
                        if (!html || (!$('body').text().trim() && !$('img').length)) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, {
                                url: this.site + chapterPath,
                            });
                        }
                        return [2 /*return*/, html];
                }
            });
        });
    };
    return ScrollersPubPlugin;
}());
exports.default = new ScrollersPubPlugin();
