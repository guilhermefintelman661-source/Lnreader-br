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
var pluginError_1 = require("@libs/pluginError");
var cheerio_1 = require("cheerio");
var text = function (html) {
    return (0, cheerio_1.load)(html || '')
        .root()
        .text()
        .replace(/\s+/g, ' ')
        .trim();
};
/** A category's description holds the cover image and the synopsis. */
var coverOf = function (html) {
    return (0, cheerio_1.load)(html || '')('img')
        .first()
        .attr('src') || undefined;
};
var summaryOf = function (html) {
    var $ = (0, cheerio_1.load)(html || '');
    $('img').remove();
    return $.root().text().replace(/\s+/g, ' ').trim();
};
var TapToTalePlugin = /** @class */ (function () {
    function TapToTalePlugin() {
        var _this = this;
        this.id = 'taptotale';
        this.name = 'TapToTale';
        this.icon = 'src/en/taptotale/icon.png';
        this.site = 'https://taptotale.com/';
        this.version = '1.0.0';
        // The REST API sorts categories by chapter count, name or id; the site has
        // no genres or tags.
        this.filters = {
            sort: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Sort',
                value: 'count:desc',
                options: [
                    { label: 'Most chapters', value: 'count:desc' },
                    { label: 'Title A-Z', value: 'name:asc' },
                    { label: 'Title Z-A', value: 'name:desc' },
                    { label: 'Newest added', value: 'id:desc' },
                ],
            },
        };
        this.resolveUrl = function (path) {
            var parts = path.split('/');
            return parts[0] === 'cat'
                ? _this.site + 'category/' + parts[2] + '/'
                : _this.site + '?p=' + parts[1];
        };
    }
    TapToTalePlugin.prototype.api = function (path) {
        return __awaiter(this, void 0, void 0, function () {
            var url, response, _a;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        url = this.site + 'wp-json/wp/v2/' + path;
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _c.sent();
                        (0, pluginError_1.checkResponse)(response);
                        _c.label = 2;
                    case 2:
                        _c.trys.push([2, 4, , 5]);
                        _b = {};
                        return [4 /*yield*/, response.json()];
                    case 3: return [2 /*return*/, (_b.data = (_c.sent()), _b.response = response, _b)];
                    case 4:
                        _a = _c.sent();
                        throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, { url: url });
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    TapToTalePlugin.prototype.toNovels = function (categories) {
        return categories
            .filter(function (c) { return c.count > 0; })
            .map(function (c) { return ({
            name: text(c.name),
            path: 'cat/' + c.id + '/' + c.slug,
            cover: coverOf(c.description),
        }); });
    };
    TapToTalePlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var sort, _c, orderby, order, data;
            var _d;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        sort = showLatestNovels
                            ? 'id:desc'
                            : ((_d = filters === null || filters === void 0 ? void 0 : filters.sort) === null || _d === void 0 ? void 0 : _d.value) || 'count:desc';
                        _c = sort.split(':'), orderby = _c[0], order = _c[1];
                        return [4 /*yield*/, this.api("categories?per_page=100&orderby=".concat(orderby, "&order=").concat(order, "&page=").concat(pageNo)).catch(function (e) {
                                // Past the last page the API answers 400.
                                if (pageNo > 1 && (e === null || e === void 0 ? void 0 : e.status) === 400)
                                    return { data: [] };
                                throw e;
                            })];
                    case 1:
                        data = (_e.sent()).data;
                        return [2 /*return*/, this.toNovels(data)];
                }
            });
        });
    };
    TapToTalePlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var data;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, this.api('categories?per_page=100&search=' + encodeURIComponent(searchTerm))];
                    case 1:
                        data = (_a.sent()).data;
                        return [2 /*return*/, this.toNovels(data)];
                }
            });
        });
    };
    TapToTalePlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var categoryId, category, chapters, page, totalPages, _a, data, response, _i, data_1, post, novel, cover, summary;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        categoryId = novelPath.split('/')[1];
                        return [4 /*yield*/, this.api('categories/' + categoryId)];
                    case 1:
                        category = (_b.sent()).data;
                        chapters = [];
                        page = 1;
                        totalPages = 1;
                        _b.label = 2;
                    case 2: return [4 /*yield*/, this.api("posts?categories=".concat(categoryId, "&per_page=100&order=asc&orderby=date&page=").concat(page, "&_fields=id,title"))];
                    case 3:
                        _a = _b.sent(), data = _a.data, response = _a.response;
                        totalPages = parseInt(response.headers.get('x-wp-totalpages') || '1', 10);
                        for (_i = 0, data_1 = data; _i < data_1.length; _i++) {
                            post = data_1[_i];
                            chapters.push({
                                name: text(post.title.rendered),
                                path: 'post/' + post.id,
                                chapterNumber: chapters.length + 1,
                            });
                        }
                        page++;
                        _b.label = 4;
                    case 4:
                        if (page <= totalPages && page <= 100) return [3 /*break*/, 2];
                        _b.label = 5;
                    case 5:
                        novel = {
                            path: novelPath,
                            name: text(category.name),
                            chapters: chapters,
                        };
                        cover = coverOf(category.description);
                        if (cover)
                            novel.cover = cover;
                        summary = summaryOf(category.description);
                        if (summary)
                            novel.summary = summary;
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    TapToTalePlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var id, post;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        id = chapterPath.split('/').pop();
                        return [4 /*yield*/, this.api('posts/' + id + '?_fields=title,content')];
                    case 1:
                        post = (_b.sent()).data;
                        if (!((_a = post.content) === null || _a === void 0 ? void 0 : _a.rendered) || !text(post.content.rendered)) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, {
                                url: this.site + '?p=' + id,
                            });
                        }
                        return [2 /*return*/, post.content.rendered];
                }
            });
        });
    };
    return TapToTalePlugin;
}());
exports.default = new TapToTalePlugin();
