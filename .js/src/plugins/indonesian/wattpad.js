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
var cheerio_1 = require("cheerio");
var fetch_1 = require("@libs/fetch");
var novelStatus_1 = require("@libs/novelStatus");
var filterInputs_1 = require("@libs/filterInputs");
var pluginError_1 = require("@libs/pluginError");
var SITE = 'https://www.wattpad.com';
var API = "".concat(SITE, "/api/v3");
var LANGUAGE = 20; // Bahasa Indonesia
var PAGE_SIZE = 50;
/** Wattpad's endpoint silently stops paginating past ~1500 stories. */
var MAX_OFFSET = 1500;
var CATEGORIES = [
    [4, 'Romance'],
    [14, 'Action'],
    [11, 'Adventure'],
    [3, 'Fantasy'],
    [5, 'Science Fiction'],
    [8, 'Mystery / Thriller'],
    [9, 'Horror'],
    [12, 'Paranormal'],
    [22, 'Werewolf'],
    [18, 'Vampire'],
    [23, 'Historical Fiction'],
    [1, 'Teen Fiction'],
    [24, 'ChickLit'],
    [7, 'Humor'],
    [2, 'Poetry'],
    [17, 'Short Story'],
    [21, 'General Fiction'],
    [13, 'Spiritual'],
    [16, 'Non-Fiction'],
    [10, 'Classics'],
    [6, 'Fanfiction'],
    [19, 'Random'],
];
/** Chapter bodies arrive as a bare HTML fragment; keep the markup, drop wrappers. */
var cleanChapterHtml = function (html, baseUrl) {
    var _a, _b;
    var $ = (0, cheerio_1.load)(html);
    var content = $('body').length ? $('body') : $.root();
    content.find('script, style, ins, noscript, iframe').remove();
    content.find('img').each(function (_, el) {
        var img = $(el);
        var src = img.attr('src') || '';
        // Wattpad leaves image placeholders with an empty src.
        if (!src.trim()) {
            img.remove();
            return;
        }
        if (src.startsWith('data:'))
            return;
        try {
            img.attr('src', new URL(src.startsWith('//') ? "https:".concat(src) : src, baseUrl).href);
        }
        catch (_a) {
            // Leave unparsable sources untouched instead of dropping the image.
        }
    });
    content.find('*').each(function (_, el) {
        for (var _i = 0, _a = Object.keys(el.attribs || {}); _i < _a.length; _i++) {
            var name_1 = _a[_i];
            if (/^on/i.test(name_1))
                $(el).removeAttr(name_1);
        }
    });
    return (_b = (_a = content.html()) === null || _a === void 0 ? void 0 : _a.trim()) !== null && _b !== void 0 ? _b : '';
};
var WattpadPlugin = /** @class */ (function () {
    function WattpadPlugin() {
        this.id = 'wattpad';
        this.name = 'Wattpad';
        this.icon = 'src/id/wattpad/icon.png';
        this.site = "".concat(SITE, "/");
        this.version = '1.0.1';
        this.filters = {
            category: {
                label: 'Category',
                value: '',
                type: filterInputs_1.FilterTypes.Picker,
                options: __spreadArray([
                    { label: 'All', value: '' }
                ], CATEGORIES.map(function (_a) {
                    var value = _a[0], label = _a[1];
                    return ({
                        label: label,
                        value: String(value),
                    });
                }), true),
            },
        };
        /** Absolute URLs (EPUB cover) pass through; everything else resolves here. */
        this.resolveUrl = function (path) {
            if (/^(?:https?:)?\/\//i.test(path)) {
                return path.replace(/^\/\//, 'https://');
            }
            return /^\d+$/.test(path)
                ? "".concat(SITE, "/").concat(path)
                : "".concat(SITE, "/").concat(path.replace(/^\/+/, ''));
        };
    }
    WattpadPlugin.prototype.fetchJson = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var response, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url, {
                            headers: { Accept: 'application/json' },
                        })];
                    case 1:
                        response = _b.sent();
                        (0, pluginError_1.checkResponse)(response);
                        _a = this.readJson;
                        return [4 /*yield*/, response.text()];
                    case 2: return [2 /*return*/, _a.apply(this, [_b.sent(), url, response])];
                }
            });
        });
    };
    /** A challenge page answers HTML even to `Accept: application/json`. */
    WattpadPlugin.prototype.readJson = function (text, url, response) {
        try {
            return JSON.parse(text);
        }
        catch (_a) {
            (0, pluginError_1.assertNoChallenge)(text, url, response.url);
            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                status: response.status,
                url: url,
            });
        }
    };
    WattpadPlugin.prototype.toCards = function (payload) {
        var novels = [];
        var seen = new Set();
        for (var _i = 0, _a = payload.stories || []; _i < _a.length; _i++) {
            var story = _a[_i];
            if (!(story === null || story === void 0 ? void 0 : story.id) || !story.title || seen.has(story.id))
                continue;
            seen.add(story.id);
            novels.push({
                name: story.title.trim(),
                path: "story/".concat(story.id),
                cover: story.cover,
            });
        }
        return novels;
    };
    /** Lists are offset-paginated; page numbers map to non-overlapping windows. */
    WattpadPlugin.prototype.fetchCards = function (pageNo, extra) {
        return __awaiter(this, void 0, void 0, function () {
            var offset, params, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        offset = (Math.max(1, pageNo) - 1) * PAGE_SIZE;
                        if (offset >= MAX_OFFSET)
                            return [2 /*return*/, []];
                        params = new URLSearchParams(__assign({ limit: String(PAGE_SIZE), offset: String(offset), language: String(LANGUAGE), fields: 'stories(id,title,cover)' }, extra));
                        _a = this.toCards;
                        return [4 /*yield*/, this.fetchJson("".concat(API, "/stories?").concat(params))];
                    case 1: return [2 /*return*/, _a.apply(this, [_b.sent()])];
                }
            });
        });
    };
    WattpadPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var category;
            var _c;
            var filters = _b.filters, showLatestNovels = _b.showLatestNovels;
            return __generator(this, function (_d) {
                category = (_c = filters === null || filters === void 0 ? void 0 : filters.category) === null || _c === void 0 ? void 0 : _c.value;
                // The API answers with an empty list for `filter=new` plus `category`, so
                // category listings always stay on "hot".
                return [2 /*return*/, this.fetchCards(pageNo, showLatestNovels && !category
                        ? { filter: 'new' }
                        : __assign({ filter: 'hot' }, (category ? { category: category } : {})))];
            });
        });
    };
    WattpadPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var id, url, response, story, _a, chapters;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        id = this.storyId(novelPath);
                        if (!id) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.NovelNotFound, { url: novelPath });
                        }
                        url = "".concat(API, "/stories/").concat(id);
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url, {
                                headers: { Accept: 'application/json' },
                            })];
                    case 1:
                        response = _d.sent();
                        // Wattpad answers 400 (not 404) for story ids that no longer exist.
                        if (response.status === 400 || response.status === 404) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.NovelNotFound, {
                                status: response.status,
                                url: "".concat(SITE, "/story/").concat(id),
                            });
                        }
                        (0, pluginError_1.checkResponse)(response);
                        _a = this.readJson;
                        return [4 /*yield*/, response.text()];
                    case 2:
                        story = _a.apply(this, [_d.sent(), url, response]);
                        chapters = (story.parts || [])
                            .filter(function (part) { return part.id && !part.draft; })
                            .map(function (part, index) {
                            var _a, _b;
                            return ({
                                name: ((_a = part.title) === null || _a === void 0 ? void 0 : _a.trim()) || "Part ".concat(index + 1),
                                path: String(part.id),
                                chapterNumber: index + 1,
                                releaseTime: (_b = (part.createDate || part.modifyDate)) === null || _b === void 0 ? void 0 : _b.slice(0, 10),
                            });
                        });
                        return [2 /*return*/, {
                                path: "story/".concat(id),
                                name: story.title.trim(),
                                cover: story.cover,
                                author: (_b = story.user) === null || _b === void 0 ? void 0 : _b.name,
                                summary: ((_c = story.description) === null || _c === void 0 ? void 0 : _c.trim()) || undefined,
                                genres: (story.tags || []).slice(0, 10).join(', ') || undefined,
                                status: story.completed ? novelStatus_1.NovelStatus.Completed : novelStatus_1.NovelStatus.Ongoing,
                                chapters: chapters,
                            }];
                }
            });
        });
    };
    WattpadPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var partId, url, response, body, text;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        partId = (_a = chapterPath.match(/(\d+)/)) === null || _a === void 0 ? void 0 : _a[1];
                        if (!partId) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.ChapterNotFound, {
                                url: chapterPath,
                            });
                        }
                        url = "".concat(SITE, "/apiv2/storytext?id=").concat(partId);
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _b.sent();
                        return [4 /*yield*/, response.text()];
                    case 2:
                        body = _b.sent();
                        // A challenge page is HTML too - never render it as a chapter.
                        (0, pluginError_1.assertNoChallenge)(body, url, response.url);
                        // Wattpad answers 400 (not 404) for ids that no longer exist.
                        if (response.status === 400 || response.status === 404) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.ChapterNotFound, {
                                status: response.status,
                                url: "".concat(SITE, "/").concat(partId),
                            });
                        }
                        // 429/503/401 must keep their own error codes instead of "not found".
                        (0, pluginError_1.checkResponse)(response);
                        if (!body.trim().startsWith('<')) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                status: response.status,
                                url: url,
                            });
                        }
                        text = cleanChapterHtml(body, "".concat(SITE, "/").concat(partId));
                        if (!text) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, { url: chapterPath });
                        }
                        return [2 /*return*/, text];
                }
            });
        });
    };
    WattpadPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var term;
            return __generator(this, function (_a) {
                term = searchTerm.trim();
                if (!term)
                    return [2 /*return*/, []];
                return [2 /*return*/, this.fetchCards(pageNo, { query: term })];
            });
        });
    };
    WattpadPlugin.prototype.storyId = function (path) {
        var match = path.match(/story\/(\d+)/) || path.match(/\/(\d{4,})/);
        return match ? Number(match[1]) : undefined;
    };
    return WattpadPlugin;
}());
exports.default = new WattpadPlugin();
