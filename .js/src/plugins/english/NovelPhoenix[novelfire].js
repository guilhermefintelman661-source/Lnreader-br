"use strict";
var __extends = (this && this.__extends) || (function () {
    var extendStatics = function (d, b) {
        extendStatics = Object.setPrototypeOf ||
            ({ __proto__: [] } instanceof Array && function (d, b) { d.__proto__ = b; }) ||
            function (d, b) { for (var p in b) if (Object.prototype.hasOwnProperty.call(b, p)) d[p] = b[p]; };
        return extendStatics(d, b);
    };
    return function (d, b) {
        if (typeof b !== "function" && b !== null)
            throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
        extendStatics(d, b);
        function __() { this.constructor = d; }
        d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
    };
})();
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
exports.NovelFirePlugin = void 0;
var cheerio_1 = require("cheerio");
var fetch_1 = require("@libs/fetch");
var novelStatus_1 = require("@libs/novelStatus");
var storage_1 = require("@libs/storage");
var pluginError_1 = require("@libs/pluginError");
// Live contract for the sites this template serves (verified 2026-11-27):
//   listing  <site>search-adv?country_id|country_id[]=…&categories[]=…
//            &chapter_min/chapter_max|totalchapter=…&sort=…&page=…
//   novel    <site><novelPath>              .novel-title, #novel-report[report-post_id]
//   chapters <site>ajax/listChapterDataAjax  { recordsTotal, data: { n_sort, slug, title } }
//   chapter  <site><novelPath>/chapter-<n>   #content
// Chapter paths are user data: reading progress is keyed by them, so the
// `<novelPath>/chapter-<n>` shape must not change without a migration plan.
var CHAPTER_NOTICE_REGEX = /Some novel pages moved|Page Not Found 404|Chapter not found/i;
// Novel Phoenix only accepts numeric tag ids, so tag names have to be resolved
// through its own tag list. The list rarely changes; cache it for a week.
var TAGS_CACHE_TTL_MS = 7 * 24 * 60 * 60 * 1000;
var CHAPTER_PREFIX_REGEX = /^(chapter|ch\.?)[\s-]*\d+/i;
var LEADING_PUNCT_REGEX = /^[–—\-\s:]+/;
var INVISIBLE_CHARS_REGEX = /[\u200B-\u200D\uFEFF]/g;
function formatChapterTitle(rawTitle, chapterPrefixOrNum) {
    var cleanTitle = rawTitle.replace(LEADING_PUNCT_REGEX, '').trim();
    var prefixStr = String(chapterPrefixOrNum).trim();
    var numMatch = prefixStr.match(/\d+/);
    var num = numMatch ? numMatch[0] : '';
    var hasChapterPrefix = CHAPTER_PREFIX_REGEX.test(cleanTitle) ||
        (num.length > 0 &&
            cleanTitle.startsWith(num) &&
            (cleanTitle.length === num.length || !/\d/.test(cleanTitle[num.length])));
    if (hasChapterPrefix) {
        return cleanTitle;
    }
    var prefix = typeof chapterPrefixOrNum === 'number'
        ? "Chapter ".concat(chapterPrefixOrNum)
        : prefixStr.startsWith('Ch') || prefixStr.startsWith('Chapter')
            ? prefixStr
            : "Chapter ".concat(prefixStr);
    return cleanTitle ? "".concat(prefix, " ").concat(cleanTitle) : prefix;
}
var NovelFirePlugin = /** @class */ (function () {
    function NovelFirePlugin(metadata) {
        var _a, _b, _c;
        this.webStorageUtilized = true;
        this.novelList = new Set();
        this.draw = 0;
        this.pluginSettings = {
            pageLength: {
                value: '',
                label: 'Page Mode (Change if Broken)',
                type: 'Switch',
            },
            singlePage: {
                value: '',
                label: 'Force load all chapters on a single page (Slower & use more data)',
                type: 'Switch',
            },
        };
        this.singlePage = storage_1.storage.get('singlePage');
        this.pageLength = storage_1.storage.get('pageLength');
        this.id = metadata.id;
        this.name = metadata.sourceName;
        this.icon = "multisrc/novelfire/".concat(metadata.id.toLowerCase(), "/icon.png");
        this.site = metadata.sourceSite;
        var majorVer = ((_a = metadata.options) === null || _a === void 0 ? void 0 : _a.majorVer) || 1;
        var minorVer = ((_b = metadata.options) === null || _b === void 0 ? void 0 : _b.minorVer) || 0;
        var versionIncrement = (((_c = metadata.options) === null || _c === void 0 ? void 0 : _c.versionIncrement) || 0) + 1;
        this.version = "".concat(majorVer, ".").concat(minorVer, ".").concat(versionIncrement);
        this.options = metadata.options;
        this.filters = metadata.filters;
    }
    NovelFirePlugin.prototype.getCheerio = function (url_1, search_1) {
        return __awaiter(this, arguments, void 0, function (url, search, notFoundCode) {
            var r, $, _a;
            if (notFoundCode === void 0) { notFoundCode = pluginError_1.PluginError.NovelNotFound; }
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        r = _b.sent();
                        (0, pluginError_1.checkResponse)(r, { search: search, notFoundCode: notFoundCode });
                        _a = cheerio_1.load;
                        return [4 /*yield*/, r.text()];
                    case 2:
                        $ = _a.apply(void 0, [_b.sent()]);
                        // The source answers dead pages with HTTP 200 and its own 404 template.
                        if (/Page Not Found\s*404/i.test($('title').text())) {
                            throw (0, pluginError_1.createPluginError)(notFoundCode, { url: url });
                        }
                        if ($('title').text().includes('Cloudflare')) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.Cloudflare, { url: url });
                        }
                        return [2 /*return*/, $];
                }
            });
        });
    };
    NovelFirePlugin.prototype.parseNovels = function (loadedCheerio, selector, isFirstPage) {
        var _a, _b, _c;
        if (selector === void 0) { selector = '.novel-item'; }
        if (isFirstPage === void 0) { isFirstPage = false; }
        var novels = [];
        var elements = loadedCheerio(selector).toArray();
        for (var _i = 0, elements_1 = elements; _i < elements_1.length; _i++) {
            var el = elements_1[_i];
            var $el = loadedCheerio(el);
            var novelName = (_a = $el.find('a').attr('title')) !== null && _a !== void 0 ? _a : $el.find('h4').text().trim();
            var novelPath = (_b = $el.children('a').attr('href')) !== null && _b !== void 0 ? _b : $el.find('h4 a').attr('href');
            if (!novelPath)
                continue;
            var path = new URL(novelPath, this.site).pathname.substring(1);
            if (!isFirstPage) {
                if (this.novelList.has(path))
                    continue;
                this.novelList.add(path);
            }
            else {
                this.novelList.add(path);
            }
            var imgElement = $el.find('.novel-cover > img');
            var rawSrc = (_c = imgElement.attr('data-src')) !== null && _c !== void 0 ? _c : imgElement.attr('src');
            var novelCover = rawSrc ? new URL(rawSrc, this.site).href : undefined;
            novels.push({
                name: novelName,
                cover: novelCover,
                path: path,
            });
        }
        return novels;
    };
    NovelFirePlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var params, loadedCheerio;
            var _c;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        if (pageNo === 1) {
                            this.novelList.clear();
                            this.draw = 0;
                        }
                        return [4 /*yield*/, this.buildSearchParams(pageNo, showLatestNovels, filters)];
                    case 1:
                        params = _d.sent();
                        return [4 /*yield*/, this.getCheerio("".concat(this.site, "search-adv?").concat(params.toString()), false)];
                    case 2:
                        loadedCheerio = _d.sent();
                        this.assertChapterFilterApplied(loadedCheerio, (_c = filters === null || filters === void 0 ? void 0 : filters.chapters) === null || _c === void 0 ? void 0 : _c.value);
                        return [2 /*return*/, this.parseNovels(loadedCheerio, '.novel-item', pageNo === 1)];
                }
            });
        });
    };
    NovelFirePlugin.prototype.buildSearchParams = function (pageNo, showLatestNovels, filters) {
        return __awaiter(this, void 0, void 0, function () {
            var params, language, chapterRange, _a, min, max, tagValue, tagText, _i, _b, tagId, _c, _d, language, _e, _f, tag, _g, _h, tag, _j, _k, genre;
            var _l, _m, _o, _p, _q, _r, _s, _t, _u, _v, _w, _x, _y, _z, _0, _1, _2;
            return __generator(this, function (_3) {
                switch (_3.label) {
                    case 0:
                        params = new URLSearchParams();
                        if (!((_l = this.options) === null || _l === void 0 ? void 0 : _l.advSearchV2)) return [3 /*break*/, 5];
                        language = (_m = filters === null || filters === void 0 ? void 0 : filters.language) === null || _m === void 0 ? void 0 : _m.value;
                        if (typeof language === 'string' && language !== '-1') {
                            params.append('country_id', language);
                        }
                        chapterRange = (_o = filters === null || filters === void 0 ? void 0 : filters.chapters) === null || _o === void 0 ? void 0 : _o.value;
                        if (chapterRange && chapterRange !== '0') {
                            _a = String(chapterRange).split(','), min = _a[0], max = _a[1];
                            if (min)
                                params.append('chapter_min', min);
                            if (max)
                                params.append('chapter_max', max);
                        }
                        params.append('content_rating', ((_p = filters === null || filters === void 0 ? void 0 : filters.content_rating) === null || _p === void 0 ? void 0 : _p.value) || '-1');
                        params.append('latest_release_date', ((_q = filters === null || filters === void 0 ? void 0 : filters.latest_release_date) === null || _q === void 0 ? void 0 : _q.value) || '-1');
                        tagValue = (_r = filters === null || filters === void 0 ? void 0 : filters.tags) === null || _r === void 0 ? void 0 : _r.value;
                        tagText = Array.isArray(tagValue) ? tagValue.join(',') : tagValue;
                        if (!(tagText && String(tagText).trim())) return [3 /*break*/, 4];
                        _i = 0;
                        return [4 /*yield*/, this.resolveTagIds(String(tagText))];
                    case 1:
                        _b = _3.sent();
                        _3.label = 2;
                    case 2:
                        if (!(_i < _b.length)) return [3 /*break*/, 4];
                        tagId = _b[_i];
                        params.append('tags[]', tagId);
                        _3.label = 3;
                    case 3:
                        _i++;
                        return [3 /*break*/, 2];
                    case 4: return [3 /*break*/, 6];
                    case 5:
                        for (_c = 0, _d = ((_s = filters === null || filters === void 0 ? void 0 : filters.language) === null || _s === void 0 ? void 0 : _s.value) || []; _c < _d.length; _c++) {
                            language = _d[_c];
                            params.append('country_id[]', language);
                        }
                        params.append('totalchapter', ((_t = filters === null || filters === void 0 ? void 0 : filters.chapters) === null || _t === void 0 ? void 0 : _t.value) || '0');
                        for (_e = 0, _f = ((_u = filters === null || filters === void 0 ? void 0 : filters.tags) === null || _u === void 0 ? void 0 : _u.value) || []; _e < _f.length; _e++) {
                            tag = _f[_e];
                            params.append('tags[]', tag);
                        }
                        for (_g = 0, _h = ((_v = filters === null || filters === void 0 ? void 0 : filters.tags_excluded) === null || _v === void 0 ? void 0 : _v.value) || []; _g < _h.length; _g++) {
                            tag = _h[_g];
                            params.append('tags_excluded[]', tag);
                        }
                        _3.label = 6;
                    case 6:
                        params.append('ctgcon', ((_w = filters === null || filters === void 0 ? void 0 : filters.genre_operator) === null || _w === void 0 ? void 0 : _w.value) || 'and');
                        for (_j = 0, _k = ((_x = filters === null || filters === void 0 ? void 0 : filters.genres) === null || _x === void 0 ? void 0 : _x.value) || []; _j < _k.length; _j++) {
                            genre = _k[_j];
                            params.append('categories[]', genre);
                        }
                        params.append('ratcon', ((_y = filters === null || filters === void 0 ? void 0 : filters.rating_operator) === null || _y === void 0 ? void 0 : _y.value) || 'min');
                        params.append('rating', ((_z = filters === null || filters === void 0 ? void 0 : filters.rating) === null || _z === void 0 ? void 0 : _z.value) || '0');
                        params.append('status', ((_0 = filters === null || filters === void 0 ? void 0 : filters.status) === null || _0 === void 0 ? void 0 : _0.value) || '-1');
                        params.append('sort', showLatestNovels ? 'date' : ((_1 = filters === null || filters === void 0 ? void 0 : filters.sort) === null || _1 === void 0 ? void 0 : _1.value) || 'rank-top');
                        params.append('tagcon', ((_2 = filters === null || filters === void 0 ? void 0 : filters.tagcon) === null || _2 === void 0 ? void 0 : _2.value) || 'and');
                        params.append('page', pageNo.toString());
                        return [2 /*return*/, params];
                }
            });
        });
    };
    // Novel Phoenix ignores search parameters it does not recognise, so a renamed
    // filter silently returns an unfiltered list. Every result card reports its
    // chapter count, which lets us verify the range filter actually applied
    // without a second request. Only throw when every card disagrees.
    NovelFirePlugin.prototype.assertChapterFilterApplied = function ($, chapterRange) {
        var _a;
        if (!((_a = this.options) === null || _a === void 0 ? void 0 : _a.advSearchV2) || !chapterRange || chapterRange === '0') {
            return;
        }
        var _b = String(chapterRange).split(',').map(Number), min = _b[0], max = _b[1];
        if (!Number.isFinite(min) || !Number.isFinite(max))
            return;
        var counts = [];
        $('.novel-item .icon-book-open').each(function (_, el) {
            var match = $(el)
                .parent()
                .text()
                .match(/([\d,]+)\s*Chapters/i);
            if (!match)
                return;
            var count = Number(match[1].replace(/,/g, ''));
            if (Number.isFinite(count))
                counts.push(count);
        });
        if (counts.length < 3)
            return;
        if (counts.some(function (count) { return count >= min && count <= max; }))
            return;
        throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
            message: 'Chapter filter was not applied by the source — the site may have changed.',
        });
    };
    // Novel Phoenix only accepts numeric tag ids, so the tag names a user types
    // are resolved through the site's own tag list. It changes rarely, so it is
    // cached (see TAGS_CACHE_TTL_MS) and fetched at most once per session.
    NovelFirePlugin.prototype.getTagIndex = function () {
        return __awaiter(this, void 0, void 0, function () {
            var error_1;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (this.tagIndexPromise)
                            return [2 /*return*/, this.tagIndexPromise];
                        this.tagIndexPromise = (function () { return __awaiter(_this, void 0, void 0, function () {
                            var cacheKey, unexpected, cached, response, payload, _a, _b, _c, rows, tags;
                            return __generator(this, function (_d) {
                                switch (_d.label) {
                                    case 0:
                                        cacheKey = "".concat(this.id, "_tagIndex");
                                        unexpected = function () {
                                            return (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                                message: 'Source returned an unexpected tag list.',
                                            });
                                        };
                                        try {
                                            cached = JSON.parse(String(storage_1.storage.get(cacheKey) || 'null'));
                                            if (cached &&
                                                Date.now() - Number(cached.at) < TAGS_CACHE_TTL_MS &&
                                                Array.isArray(cached.tags) &&
                                                cached.tags.length > 0) {
                                                return [2 /*return*/, this.buildTagIndex(cached.tags)];
                                            }
                                        }
                                        catch (_e) {
                                            // Stale or unreadable cache: refetch below.
                                        }
                                        return [4 /*yield*/, (0, fetch_1.fetchApi)("".concat(this.site, "ajax/getTags"))];
                                    case 1:
                                        response = _d.sent();
                                        (0, pluginError_1.checkResponse)(response);
                                        _d.label = 2;
                                    case 2:
                                        _d.trys.push([2, 4, , 5]);
                                        _b = (_a = JSON).parse;
                                        return [4 /*yield*/, response.text()];
                                    case 3:
                                        payload = _b.apply(_a, [_d.sent()]);
                                        return [3 /*break*/, 5];
                                    case 4:
                                        _c = _d.sent();
                                        throw unexpected();
                                    case 5:
                                        rows = payload === null || payload === void 0 ? void 0 : payload.data;
                                        if (!Array.isArray(rows))
                                            throw unexpected();
                                        tags = rows.flatMap(function (row) {
                                            var tag = row;
                                            var id = tag === null || tag === void 0 ? void 0 : tag.id;
                                            var name = typeof (tag === null || tag === void 0 ? void 0 : tag.name) === 'string' ? tag.name.trim() : '';
                                            var idText = typeof id === 'number' || typeof id === 'string' ? String(id) : '';
                                            return idText && name ? [{ id: idText, name: name }] : [];
                                        });
                                        if (tags.length === 0)
                                            throw unexpected();
                                        storage_1.storage.set(cacheKey, JSON.stringify({ at: Date.now(), tags: tags }));
                                        return [2 /*return*/, this.buildTagIndex(tags)];
                                }
                            });
                        }); })();
                        _a.label = 1;
                    case 1:
                        _a.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, this.tagIndexPromise];
                    case 2: return [2 /*return*/, _a.sent()];
                    case 3:
                        error_1 = _a.sent();
                        this.tagIndexPromise = undefined;
                        throw error_1;
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    NovelFirePlugin.prototype.buildTagIndex = function (tags) {
        var byName = {};
        for (var _i = 0, tags_1 = tags; _i < tags_1.length; _i++) {
            var tag = tags_1[_i];
            var key = tag.name.toLowerCase();
            if (key && !byName[key])
                byName[key] = tag.id;
        }
        return { tags: tags, byName: byName };
    };
    NovelFirePlugin.prototype.resolveTagIds = function (rawValue) {
        return __awaiter(this, void 0, void 0, function () {
            var tokens, index, ids, unknown, _i, tokens_1, token, id;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        tokens = rawValue
                            .split(',')
                            .map(function (token) { return token.trim(); })
                            .filter(Boolean);
                        if (tokens.length === 0)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, this.getTagIndex()];
                    case 1:
                        index = _a.sent();
                        ids = [];
                        unknown = [];
                        for (_i = 0, tokens_1 = tokens; _i < tokens_1.length; _i++) {
                            token = tokens_1[_i];
                            if (/^\d+$/.test(token)) {
                                ids.push(token);
                                continue;
                            }
                            id = index.byName[token.toLowerCase()];
                            if (id)
                                ids.push(id);
                            else
                                unknown.push(token);
                        }
                        if (unknown.length > 0) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                message: "Unknown tag(s): ".concat(unknown.join(', '), ". Pick one from the suggestions."),
                            });
                        }
                        return [2 /*return*/, ids];
                }
            });
        });
    };
    NovelFirePlugin.prototype.getFilterSuggestions = function (filterKey, query) {
        return __awaiter(this, void 0, void 0, function () {
            var index, needle, matches;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (filterKey !== 'tags')
                            return [2 /*return*/, []];
                        return [4 /*yield*/, this.getTagIndex()];
                    case 1:
                        index = _a.sent();
                        needle = query.trim().toLowerCase();
                        matches = needle
                            ? index.tags.filter(function (tag) { return tag.name.toLowerCase().includes(needle); })
                            : index.tags;
                        // The name is the value so a picked tag reads as "Isekai" rather than its
                        // id; resolveTagIds turns names back into ids when searching.
                        return [2 /*return*/, matches
                                .slice(0, 20)
                                .map(function (tag) { return ({ label: tag.name, value: tag.name }); })];
                }
            });
        });
    };
    // Both chapter sources (AJAX rows and the HTML fallback) end up here, so
    // naming, numbering, ordering and duplicate handling stay identical.
    NovelFirePlugin.prototype.finalizeChapters = function (chapters) {
        var seen = new Set();
        return chapters
            .filter(function (chapter) {
            if (seen.has(chapter.path))
                return false;
            seen.add(chapter.path);
            return true;
        })
            .sort(function (a, b) { var _a, _b; return ((_a = a.chapterNumber) !== null && _a !== void 0 ? _a : 0) - ((_b = b.chapterNumber) !== null && _b !== void 0 ? _b : 0); });
    };
    NovelFirePlugin.prototype.buildChapterItems = function (novelPath, rows) {
        var chapters = rows.flatMap(function (row) {
            var _a;
            var num = Number(row.n_sort);
            if (isNaN(num))
                return [];
            // Some chapters have an empty `title`; the slug is then just
            // "chapter-<n>", which would render as "Chapter 1 chapter-0".
            var title = (row.title || '').trim();
            var slugTitle = String(row.slug || '')
                .replace(/^chapter-[\d.]+-?/i, '')
                .trim();
            var raw = title || slugTitle;
            var decoded = raw.includes('<') || raw.includes('&') ? (0, cheerio_1.load)(raw).text() : raw;
            var cleanRaw = decoded.replace(INVISIBLE_CHARS_REGEX, '').trim();
            return [
                {
                    name: cleanRaw ? formatChapterTitle(cleanRaw, num) : "Chapter ".concat(num),
                    path: (_a = row.path) !== null && _a !== void 0 ? _a : "".concat(novelPath, "/chapter-").concat(num),
                    chapterNumber: num,
                },
            ];
        });
        return this.finalizeChapters(chapters);
    };
    NovelFirePlugin.prototype.getAllChapters = function (novelPath, post_id, page) {
        return __awaiter(this, void 0, void 0, function () {
            var length, url, start, params, result, body, payload, chapters;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        length = this.pageLength ? 100 : -1;
                        url = "".concat(this.site, "ajax/listChapterDataAjax");
                        start = length === -1 ? 0 : (parseInt(page) - 1) * length;
                        this.draw++;
                        params = new URLSearchParams({
                            draw: this.draw.toString(),
                            'columns[0][data]': 'n_sort',
                            'columns[0][name]': 'cmm_posts_detail.n_sort',
                            'columns[0][searchable]': 'true',
                            'columns[0][orderable]': 'true',
                            'columns[0][search][value]': '',
                            'columns[0][search][regex]': 'false',
                            'columns[1][data]': 'bookmark_created_at',
                            'columns[1][name]': 'bookmark_chapters.created_at',
                            'columns[1][searchable]': 'false',
                            'columns[1][orderable]': 'true',
                            'columns[1][search][value]': '',
                            'columns[1][search][regex]': 'false',
                            'order[0][column]': '0',
                            'order[0][dir]': 'asc',
                            'order[0][name]': 'cmm_posts_detail.n_sort',
                            start: start.toString(),
                            length: length.toString(),
                            'search[value]': '',
                            'search[regex]': 'false',
                            post_id: post_id,
                            only_bookmark: 'false',
                            _: Date.now().toString(),
                        });
                        return [4 /*yield*/, (0, fetch_1.fetchApi)("".concat(url, "?").concat(params.toString()))];
                    case 1:
                        result = _a.sent();
                        if (result.status === 429)
                            throw new ThrottlingError();
                        return [4 /*yield*/, result.text()];
                    case 2:
                        body = _a.sent();
                        if (body.includes('You are being rate limited'))
                            throw new ThrottlingError();
                        if (body.includes('Page Not Found 404')) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.NovelNotFound, {
                                message: 'Chapter list not found; the novel may have been removed.',
                                url: url,
                            });
                        }
                        try {
                            payload = JSON.parse(body);
                        }
                        catch (_b) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                message: 'Source returned an unexpected response.',
                                url: url,
                            });
                        }
                        // Any other shape would surface as a novel with no chapters, or as a raw
                        // TypeError from the row mapper.
                        if (!Array.isArray(payload === null || payload === void 0 ? void 0 : payload.data)) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                message: 'Source returned an unexpected chapter list.',
                                url: url,
                            });
                        }
                        chapters = this.buildChapterItems(novelPath, payload.data);
                        // Rows the mapper could not read leave a list that looks empty.
                        if (chapters.length === 0 && Number(payload.recordsTotal) > 0) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                message: "Source reported ".concat(payload.recordsTotal, " chapters but returned none."),
                                url: url,
                            });
                        }
                        return [2 /*return*/, chapters];
                }
            });
        });
    };
    NovelFirePlugin.prototype.getAllChaptersForce = function (novelPath, pages) {
        return __awaiter(this, void 0, void 0, function () {
            var pagesArray, allChapters, chunkSize, retryCount, sleepTime, chaptersArray, i, pagesArrayChunk, firstPage, lastPage, attempt, chaptersArrayChunk, err_1, _i, chaptersArray_1, page, _a, _b, chapter;
            var _this = this;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        pagesArray = Array.from({ length: pages }, function (_, i) { return i + 1; });
                        allChapters = [];
                        chunkSize = 5;
                        retryCount = 10;
                        sleepTime = 3.5;
                        chaptersArray = [];
                        i = 0;
                        _c.label = 1;
                    case 1:
                        if (!(i < pagesArray.length)) return [3 /*break*/, 11];
                        pagesArrayChunk = pagesArray.slice(i, i + chunkSize);
                        firstPage = pagesArrayChunk[0];
                        lastPage = pagesArrayChunk[pagesArrayChunk.length - 1];
                        attempt = 0;
                        _c.label = 2;
                    case 2:
                        if (!(attempt < retryCount)) return [3 /*break*/, 10];
                        _c.label = 3;
                    case 3:
                        _c.trys.push([3, 5, , 9]);
                        return [4 /*yield*/, Promise.all(pagesArrayChunk.map(function (page) {
                                return _this.parsePage(novelPath, page.toString());
                            }))];
                    case 4:
                        chaptersArrayChunk = _c.sent();
                        chaptersArray.push.apply(chaptersArray, chaptersArrayChunk);
                        return [3 /*break*/, 10];
                    case 5:
                        err_1 = _c.sent();
                        if (!(err_1 instanceof ThrottlingError)) return [3 /*break*/, 7];
                        attempt += 1;
                        console.warn("[pages=".concat(firstPage, "-").concat(lastPage, "] Source is rate limiting requests. Retry attempt ").concat(attempt + 1, " in ").concat(sleepTime, " seconds..."));
                        if (attempt === retryCount) {
                            throw err_1;
                        }
                        // Sleep for X second before retrying
                        return [4 /*yield*/, new Promise(function (resolve) { return setTimeout(resolve, sleepTime * 1000); })];
                    case 6:
                        // Sleep for X second before retrying
                        _c.sent();
                        return [3 /*break*/, 8];
                    case 7: throw err_1;
                    case 8: return [3 /*break*/, 9];
                    case 9: return [3 /*break*/, 2];
                    case 10:
                        i += chunkSize;
                        return [3 /*break*/, 1];
                    case 11:
                        // Merge all chapters into a single array
                        for (_i = 0, chaptersArray_1 = chaptersArray; _i < chaptersArray_1.length; _i++) {
                            page = chaptersArray_1[_i];
                            if (page.chapters) {
                                for (_a = 0, _b = page.chapters; _a < _b.length; _a++) {
                                    chapter = _b[_a];
                                    allChapters.push(chapter);
                                }
                            }
                        }
                        return [2 /*return*/, allChapters];
                }
            });
        });
    };
    NovelFirePlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, baseUrl, post_id, novel, coverUrl, summary, rawStatus, map, statValue, reviewCount, updated, totalChapters, length, _a, _b;
            var _c, _d, _e, _f, _g, _h;
            return __generator(this, function (_j) {
                switch (_j.label) {
                    case 0:
                        this.draw = 0;
                        return [4 /*yield*/, this.getCheerio(this.site + novelPath, false)];
                    case 1:
                        $ = _j.sent();
                        baseUrl = this.site;
                        post_id = $('#novel-report').attr('report-post_id');
                        if (post_id) {
                            storage_1.storage.set("".concat(this.id, "_").concat(novelPath.split('/').pop()), post_id);
                        }
                        novel = {
                            path: novelPath,
                            totalPages: 1,
                        };
                        novel.name =
                            (_d = (_c = $('.novel-title').text().trim()) !== null && _c !== void 0 ? _c : $('.cover > img').attr('alt')) !== null && _d !== void 0 ? _d : 'No Titled Found';
                        coverUrl = (_e = $('.cover > img').attr('data-src')) !== null && _e !== void 0 ? _e : $('.cover > img').attr('src');
                        if (coverUrl) {
                            novel.cover = new URL(coverUrl, baseUrl).href;
                        }
                        novel.genres = $('.categories .property-item')
                            .map(function (_, el) { return $(el).text(); })
                            .toArray()
                            .join(',');
                        summary = $('.summary .content');
                        summary.find('.expand').remove();
                        summary.find('br').replaceWith('\n');
                        summary.find('p').before('\n').after('\n\n');
                        novel.summary =
                            ((_f = summary
                                .text()
                                .split('\n')
                                .map(function (line) { return line.trim(); })
                                .join('\n')) === null || _f === void 0 ? void 0 : _f.replace(/\n{3,}/g, '\n\n').trim()) || 'Summary Not Found';
                        novel.author = $('.author .property-item > span').text().trim();
                        rawStatus = $('.header-stats .ongoing').text() ||
                            $('.header-stats .completed').text() ||
                            'Unknown';
                        map = {
                            ongoing: novelStatus_1.NovelStatus.Ongoing,
                            hiatus: novelStatus_1.NovelStatus.OnHiatus,
                            dropped: novelStatus_1.NovelStatus.Cancelled,
                            cancelled: novelStatus_1.NovelStatus.Cancelled,
                            completed: novelStatus_1.NovelStatus.Completed,
                            unknown: novelStatus_1.NovelStatus.Unknown,
                        };
                        novel.status = (_g = map[rawStatus.toLowerCase()]) !== null && _g !== void 0 ? _g : novelStatus_1.NovelStatus.Unknown;
                        novel.rating = parseFloat($('.nub').text().trim());
                        statValue = function (icon) {
                            return $(".header-stats i.icon-".concat(icon)).parent().text().trim();
                        };
                        reviewCount = (_h = $('.reviews-latest-container .latest')
                            .text()
                            .match(/([\d,]+)\s*readers?/i)) === null || _h === void 0 ? void 0 : _h[1];
                        if (reviewCount) {
                            novel.ratingCount = Number(reviewCount.replace(/,/g, ''));
                        }
                        updated = $('.chapter-latest-container .update')
                            .text()
                            .replace(/^updated\s*/i, '')
                            .trim();
                        novel.info = [
                            { label: 'Views', value: statValue('eye') },
                            { label: 'Bookmarks', value: statValue('bookmark') },
                            {
                                label: 'Rank',
                                value: $('.rating .rank strong').text().replace(/rank/i, '').trim(),
                            },
                            { label: 'Updated', value: updated },
                        ].filter(function (entry) { return entry.value; });
                        totalChapters = $('.header-stats i.icon-book-open')
                            .parent()
                            .text()
                            .trim();
                        length = this.pageLength ? 100 : -1;
                        novel.totalPages =
                            length === -1 ? 1 : Math.ceil(parseInt(totalChapters) / length) || 1;
                        if (novel.totalPages === 1 && !post_id) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                message: 'Source novel page no longer exposes a chapter id; the site may have changed.',
                                url: this.site + novelPath,
                            });
                        }
                        if (!(novel.totalPages === 1 && post_id)) return [3 /*break*/, 3];
                        _a = novel;
                        return [4 /*yield*/, this.getAllChapters(novelPath, post_id, '1')];
                    case 2:
                        _a.chapters = _j.sent();
                        _j.label = 3;
                    case 3:
                        if (!(length === 100 && this.singlePage)) return [3 /*break*/, 5];
                        _b = novel;
                        return [4 /*yield*/, this.getAllChaptersForce(novel.path, novel.totalPages)];
                    case 4:
                        _b.chapters = _j.sent();
                        novel.totalPages = 1;
                        _j.label = 5;
                    case 5: return [2 /*return*/, novel];
                }
            });
        });
    };
    NovelFirePlugin.prototype.parsePage = function (novelPath, page) {
        return __awaiter(this, void 0, void 0, function () {
            var post_id, chapters, _a, length, $_1, rows_1;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        post_id = storage_1.storage.get("".concat(this.id, "_").concat(novelPath.split('/').pop()));
                        if (!(post_id && !isNaN(Number(post_id)))) return [3 /*break*/, 4];
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, this.getAllChapters(novelPath, String(post_id), page)];
                    case 2:
                        chapters = _b.sent();
                        return [2 /*return*/, { chapters: chapters }];
                    case 3:
                        _a = _b.sent();
                        return [3 /*break*/, 4];
                    case 4:
                        length = this.pageLength ? 100 : -1;
                        if (!(length === 100)) return [3 /*break*/, 6];
                        return [4 /*yield*/, this.getCheerio("".concat(this.site).concat(novelPath, "/chapters?page=").concat(page), false, pluginError_1.PluginError.NovelNotFound)];
                    case 5:
                        $_1 = _b.sent();
                        rows_1 = [];
                        $_1('.chapter-list li').each(function (_, el) {
                            var $el = $_1(el);
                            var href = $el.find('a').attr('href');
                            var numberMatch = $el
                                .find('.chapter-no')
                                .text()
                                .match(/(\d+(?:\.\d+)?)/);
                            if (!href || !numberMatch)
                                return;
                            rows_1.push({
                                title: $el.find('.chapter-title').text().trim() || undefined,
                                n_sort: Number(numberMatch[1]),
                                path: new URL(href, _this.site).pathname.substring(1),
                            });
                        });
                        return [2 /*return*/, { chapters: this.buildChapterItems(novelPath, rows_1) }];
                    case 6: return [2 /*return*/, {
                            chapters: [],
                        }];
                }
            });
        });
    };
    NovelFirePlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var url, loadedCheerio, redirect, target, chapterText, odds, _i, _a, ele, tag, html;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        url = this.site + chapterPath;
                        return [4 /*yield*/, this.getCheerio(url, false, pluginError_1.PluginError.ChapterNotFound)];
                    case 1:
                        loadedCheerio = _c.sent();
                        if (!(loadedCheerio('#content').length === 0)) return [3 /*break*/, 3];
                        redirect = loadedCheerio('script')
                            .text()
                            .match(/window\.location\.href\s*=\s*["']([^"']+)["']/);
                        if (!redirect) return [3 /*break*/, 3];
                        target = redirect[1].replace(/\\\//g, '/');
                        return [4 /*yield*/, this.getCheerio(target, false, pluginError_1.PluginError.ChapterNotFound)];
                    case 2:
                        loadedCheerio = _c.sent();
                        _c.label = 3;
                    case 3:
                        chapterText = loadedCheerio('#content');
                        if (chapterText.length === 0) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.ChapterNotFound, { url: url });
                        }
                        // Some dead chapter URLs answer 200 with a notice inside the content box.
                        if (CHAPTER_NOTICE_REGEX.test(chapterText.text())) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.ChapterNotFound, { url: url });
                        }
                        odds = chapterText.find(':not(p, h1, span, i, b, u, img, a, div, strong)');
                        for (_i = 0, _a = odds.toArray(); _i < _a.length; _i++) {
                            ele = _a[_i];
                            tag = ele.name.toString();
                            if (tag.length > 5 && tag.startsWith('nf')) {
                                loadedCheerio(ele).remove();
                            }
                        }
                        // The site injects an a-ads iframe, pubfuture placeholder paragraphs and
                        // site-UI links into the body; none of it belongs in the reader.
                        chapterText
                            .find('script, iframe, object, embed, ins, form, button, .free-support-top, .nf-ads, [id^="pf-"]')
                            .remove();
                        chapterText.find('a[href^="javascript:"]').each(function (_, el) {
                            var link = loadedCheerio(el);
                            // A string is parsed as HTML, so escaped text such as `&lt;skill&gt;`
                            // would come back as an element. Its own text nodes are already text.
                            link.replaceWith(link.contents());
                        });
                        html = (_b = chapterText
                            .html()) === null || _b === void 0 ? void 0 : _b.replace(/&nbsp;/g, ' ').replace(/<!--[\s\S]*?-->/g, '').replace(/\son[a-z]+\s*=\s*("[^"]*"|'[^']*')/gi, '').replace(/<p>\s*<\/p>/gi, '');
                        if (!html || html.trim().length === 0) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, { url: url });
                        }
                        return [2 /*return*/, html];
                }
            });
        });
    };
    NovelFirePlugin.prototype.searchNovels = function (searchTerm, page) {
        return __awaiter(this, void 0, void 0, function () {
            var params, url, result, body, loadedCheerio;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (page === 1) {
                            this.novelList.clear();
                            this.draw = 0;
                        }
                        params = new URLSearchParams();
                        params.append('keyword', searchTerm);
                        params.append('page', page.toString());
                        url = "".concat(this.site, "search?").concat(params.toString());
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        result = _a.sent();
                        (0, pluginError_1.checkResponse)(result, { search: true });
                        return [4 /*yield*/, result.text()];
                    case 2:
                        body = _a.sent();
                        loadedCheerio = (0, cheerio_1.load)(body);
                        return [2 /*return*/, this.parseNovels(loadedCheerio, '.novel-list.chapters .novel-item', page === 1)];
                }
            });
        });
    };
    return NovelFirePlugin;
}());
exports.NovelFirePlugin = NovelFirePlugin;
// Raised when the source throttles chapter enumeration; the retry loop in
// getAllChaptersForce only retries this error.
var ThrottlingError = /** @class */ (function (_super) {
    __extends(ThrottlingError, _super);
    function ThrottlingError(message) {
        if (message === void 0) { message = 'Source is rate limiting requests'; }
        var _this = _super.call(this, message) || this;
        _this.name = 'ThrottlingError';
        return _this;
    }
    return ThrottlingError;
}(Error));
var plugin = new NovelFirePlugin({ "id": "novelphoenix", "sourceSite": "https://novelphoenix.com/", "sourceName": "Novel Phoenix", "options": { "lang": "English", "minorVer": 1, "advSearchV2": true }, "filters": { "sort": { "label": "Sort Results By", "value": "rank-top", "options": [{ "label": "Last Updated (Newest)", "value": "date" }, { "label": "Rank (Top)", "value": "rank-top" }, { "label": "Rating Score (Top)", "value": "rating-score-top" }, { "label": "Review Count (Most)", "value": "review" }, { "label": "Comment Count (Most)", "value": "comment" }, { "label": "Bookmark Count (Most)", "value": "bookmark" }, { "label": "Today Views (Most)", "value": "today-view" }, { "label": "Monthly Views (Most)", "value": "monthly-view" }, { "label": "Total Views (Most)", "value": "total-view" }, { "label": "Chapter Count (Most)", "value": "chapter-count-most" }, { "label": "Title (A>Z)", "value": "abc" }, { "label": "Title (Z>A)", "value": "cba" }], "type": "Picker" }, "status": { "label": "Translation Status", "value": "-1", "options": [{ "label": "All", "value": "-1" }, { "label": "Completed", "value": "1" }, { "label": "Ongoing", "value": "0" }], "type": "Picker" }, "language": { "label": "Language", "value": "-1", "options": [{ "label": "All", "value": "-1" }, { "label": "Chinese Novel", "value": "1" }, { "label": "Korean Novel", "value": "2" }, { "label": "Japanese Novel", "value": "3" }, { "label": "English Novel", "value": "4" }], "type": "Picker" }, "genre_operator": { "label": "Genres (And/Or/Exclude)", "value": "and", "options": [{ "label": "AND", "value": "and" }, { "label": "OR", "value": "or" }, { "label": "EXCLUDE", "value": "exclude" }], "type": "Picker" }, "genres": { "label": "Genres", "value": [], "options": [{ "label": "Action", "value": "3" }, { "label": "Adult", "value": "28" }, { "label": "Adventure", "value": "4" }, { "label": "Anime", "value": "46" }, { "label": "Arts", "value": "47" }, { "label": "Comedy", "value": "5" }, { "label": "Drama", "value": "24" }, { "label": "Eastern", "value": "44" }, { "label": "Ecchi", "value": "26" }, { "label": "Fan-fiction", "value": "48" }, { "label": "Fantasy", "value": "6" }, { "label": "Game", "value": "19" }, { "label": "Gender Bender", "value": "25" }, { "label": "Harem", "value": "7" }, { "label": "Historical", "value": "12" }, { "label": "Horror", "value": "37" }, { "label": "Isekai", "value": "49" }, { "label": "Josei", "value": "2" }, { "label": "Lgbt+", "value": "45" }, { "label": "Magic", "value": "50" }, { "label": "Magical realism", "value": "51" }, { "label": "Manhua", "value": "52" }, { "label": "Martial Arts", "value": "15" }, { "label": "Mature", "value": "8" }, { "label": "Mecha", "value": "34" }, { "label": "Military", "value": "53" }, { "label": "Modern life", "value": "54" }, { "label": "Movies", "value": "55" }, { "label": "Mystery", "value": "16" }, { "label": "Other", "value": "64" }, { "label": "Psychological", "value": "9" }, { "label": "Realistic fiction", "value": "56" }, { "label": "Reincarnation", "value": "43" }, { "label": "Romance", "value": "1" }, { "label": "School Life", "value": "21" }, { "label": "Sci-fi", "value": "20" }, { "label": "Seinen", "value": "10" }, { "label": "Shoujo", "value": "38" }, { "label": "Shoujo ai", "value": "57" }, { "label": "Shounen", "value": "17" }, { "label": "Shounen Ai", "value": "39" }, { "label": "Slice of Life", "value": "13" }, { "label": "Smut", "value": "29" }, { "label": "Sports", "value": "42" }, { "label": "Supernatural", "value": "18" }, { "label": "System", "value": "58" }, { "label": "Tragedy", "value": "32" }, { "label": "Urban", "value": "63" }, { "label": "Urban life", "value": "59" }, { "label": "Video games", "value": "60" }, { "label": "War", "value": "61" }, { "label": "Wuxia", "value": "31" }, { "label": "Xianxia", "value": "23" }, { "label": "Xuanhuan", "value": "22" }, { "label": "Yaoi", "value": "14" }, { "label": "Yuri", "value": "62" }], "type": "Checkbox" }, "chapters": { "label": "Chapters", "value": "0", "options": [{ "label": "All", "value": "0" }, { "label": "<50", "value": "1,49" }, { "label": "50-100", "value": "50,100" }, { "label": "100-200", "value": "100,200" }, { "label": "200-500", "value": "200,500" }, { "label": "500-1000", "value": "500,1000" }, { "label": ">1000", "value": "1001,1000000" }], "type": "Picker" }, "rating_operator": { "label": "Rating (Min/Max)", "value": "min", "options": [{ "label": "min", "value": "min" }, { "label": "max", "value": "max" }], "type": "Picker" }, "rating": { "label": "Rating", "value": "0", "options": [{ "label": "none", "value": "0" }, { "label": "1", "value": "1" }, { "label": "2", "value": "2" }, { "label": "3", "value": "3" }, { "label": "4", "value": "4" }, { "label": "5", "value": "5" }], "type": "Picker" }, "tagcon": { "label": "Tags (And/Or)", "value": "and", "options": [{ "label": "AND", "value": "and" }, { "label": "OR", "value": "or" }], "type": "Picker" }, "tags": { "label": "Tags", "value": [], "autocomplete": true, "type": "MultiText" }, "content_rating": { "label": "Content Rating", "value": "-1", "options": [{ "label": "All", "value": "-1" }, { "label": "Safe", "value": "0" }, { "label": "Suggestive", "value": "1" }, { "label": "18+", "value": "2" }], "type": "Picker" }, "latest_release_date": { "label": "Last Updated", "value": "-1", "options": [{ "label": "Any time", "value": "-1" }, { "label": "Within 24 hours", "value": "0" }, { "label": "Within 7 days", "value": "1" }, { "label": "Within 30 days", "value": "2" }, { "label": "Within 3 months", "value": "3" }], "type": "Picker" } } });
exports.default = plugin;
