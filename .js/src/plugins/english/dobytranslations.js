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
 * dobytranslations.com runs the LightNovel WordPress theme, customised: a
 * novel page's chapter list (`div.eplister`) holds several lists ("First
 * Chapter", "Last Released Chapter", then the full list), which the
 * lightnovelwp generator's parser stops reading after the first. Paid
 * chapters are not listed on the site.
 */
var DobyTranslationsPlugin = /** @class */ (function () {
    function DobyTranslationsPlugin() {
        var _this = this;
        this.id = 'dobytranslations';
        this.name = 'Doby Translations';
        this.icon = 'src/en/dobytranslations/icon.png';
        this.site = 'https://dobytranslations.com/';
        this.version = '1.0.0';
        this.filters = {
            'genre[]': {
                type: filterInputs_1.FilterTypes.CheckboxGroup,
                label: 'Genre',
                value: [],
                options: [
                    { label: 'Antihero Protagonist', value: 'antihero-protagonist' },
                    { label: 'Comedy', value: 'comedy' },
                    { label: 'Completely Free', value: 'completely-free' },
                    { label: 'Cthulhu', value: 'cthulhu' },
                    { label: 'Drama', value: 'drama' },
                    { label: 'Ecchi', value: 'ecchi' },
                    { label: 'Fantasy', value: 'fantasy' },
                    { label: 'Farming', value: 'farming' },
                    { label: 'Female Protagonist', value: 'female-prota' },
                    { label: 'Gender Bender', value: 'gender-bender' },
                    { label: 'Harem', value: 'harem' },
                    { label: 'Horror', value: 'horror' },
                    { label: 'Male Protagonist', value: 'male-protagonist' },
                    { label: 'Male to Female', value: 'male-to-female' },
                    { label: 'No Romance', value: 'no-romance' },
                    { label: 'Psychological', value: 'psychological' },
                    { label: 'Revenge', value: 'revenge' },
                    { label: 'Romance', value: 'romance' },
                    { label: 'Slice of Life', value: 'slice-of-life' },
                    { label: 'System', value: 'system' },
                    { label: 'Villain Protagonist', value: 'villain-protagonist' },
                    { label: 'Yuri', value: 'yuri' },
                ],
            },
            'type[]': {
                type: filterInputs_1.FilterTypes.CheckboxGroup,
                label: 'Type',
                value: [],
                options: [{ label: 'Web Novel', value: 'web-novel' }],
            },
            'status': {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Status',
                value: '',
                options: [
                    { label: 'All', value: '' },
                    { label: 'Ongoing', value: 'ongoing' },
                    { label: 'Hiatus', value: 'hiatus' },
                    { label: 'Completed', value: 'completed' },
                ],
            },
            'order': {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Order by',
                value: 'popular',
                options: [
                    { label: 'Default', value: '' },
                    { label: 'A-Z', value: 'title' },
                    { label: 'Z-A', value: 'titlereverse' },
                    { label: 'Latest Update', value: 'update' },
                    { label: 'Latest Added', value: 'latest' },
                    { label: 'Popular', value: 'popular' },
                    { label: 'Rating', value: 'rating' },
                ],
            },
        };
        this.resolveUrl = function (path) { return _this.site + path; };
    }
    DobyTranslationsPlugin.prototype.fetchPage = function (path) {
        return __awaiter(this, void 0, void 0, function () {
            var url, r, html;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        url = this.site + path;
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        r = _a.sent();
                        (0, pluginError_1.checkResponse)(r);
                        return [4 /*yield*/, r.text()];
                    case 2:
                        html = _a.sent();
                        (0, pluginError_1.assertNoChallenge)(html, url, r.url);
                        return [2 /*return*/, (0, cheerio_1.load)(html)];
                }
            });
        });
    };
    /** A site URL as a path without leading slash, ending in one; else null. */
    DobyTranslationsPlugin.prototype.toPath = function (url) {
        if (!url)
            return null;
        var host = this.site.replace(/^https?:\/\//, '');
        var u = url.replace(/^https?:\/\//, '');
        if (!u.startsWith(host))
            return null;
        return u.slice(host.length).replace(/(^\/+|\/+$)/g, '') + '/';
    };
    DobyTranslationsPlugin.prototype.parseList = function ($) {
        var _this = this;
        var novels = [];
        $('article.maindet, article.bs, .listupd article').each(function (_, el) {
            var a = $(el).find('a').first();
            var path = _this.toPath(a.attr('href'));
            if (!path)
                return;
            var img = $(el).find('img').first();
            var name = (a.attr('title') || $(el).find('.tt, .ntitle, h2').first().text()).trim();
            var cover = img.attr('data-src') || img.attr('src');
            novels.push(cover ? { name: name, path: path, cover: cover } : { name: name, path: path });
        });
        return novels;
    };
    DobyTranslationsPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var order, query, _i, _c, key, _d, _e, v, _f;
            var _g, _h, _j, _k;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_l) {
                switch (_l.label) {
                    case 0:
                        order = showLatestNovels
                            ? 'latest'
                            : (_h = (_g = filters === null || filters === void 0 ? void 0 : filters.order) === null || _g === void 0 ? void 0 : _g.value) !== null && _h !== void 0 ? _h : 'popular';
                        query = 'series/?page=' + pageNo;
                        if (order)
                            query += '&order=' + order;
                        for (_i = 0, _c = ['genre[]', 'type[]']; _i < _c.length; _i++) {
                            key = _c[_i];
                            for (_d = 0, _e = ((_j = filters === null || filters === void 0 ? void 0 : filters[key]) === null || _j === void 0 ? void 0 : _j.value) || []; _d < _e.length; _d++) {
                                v = _e[_d];
                                query += '&' + key + '=' + encodeURIComponent(v);
                            }
                        }
                        if ((_k = filters === null || filters === void 0 ? void 0 : filters.status) === null || _k === void 0 ? void 0 : _k.value) {
                            query += '&status=' + encodeURIComponent(filters.status.value);
                        }
                        _f = this.parseList;
                        return [4 /*yield*/, this.fetchPage(query)];
                    case 1: return [2 /*return*/, _f.apply(this, [_l.sent()])];
                }
            });
        });
    };
    DobyTranslationsPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var path, r, html;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        path = 'page/' + pageNo + '/?s=' + encodeURIComponent(searchTerm);
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(this.site + path)];
                    case 1:
                        r = _a.sent();
                        if (r.status === 404 && pageNo > 1)
                            return [2 /*return*/, []]; // past the last page
                        (0, pluginError_1.checkResponse)(r, { search: true });
                        return [4 /*yield*/, r.text()];
                    case 2:
                        html = _a.sent();
                        (0, pluginError_1.assertNoChallenge)(html, this.site + path, r.url);
                        return [2 /*return*/, this.parseList((0, cheerio_1.load)(html))];
                }
            });
        });
    };
    DobyTranslationsPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, name, novel, img, cover, summary, genres, escape, bare, titlePrefix, seen, chapters;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.fetchPage(novelPath)];
                    case 1:
                        $ = _a.sent();
                        name = $('h1.entry-title').first().text().trim();
                        if (!name) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.NovelNotFound, {
                                url: this.site + novelPath,
                            });
                        }
                        novel = { path: novelPath, name: name };
                        img = $('.sertothumb img, .thumbook img, .thumb img').first();
                        cover = img.attr('data-src') || img.attr('src');
                        if (cover)
                            novel.cover = cover;
                        summary = $('.entry-content[itemprop="description"], .sersys, .synp .entry-content')
                            .first()
                            .text()
                            .trim();
                        if (summary)
                            novel.summary = summary;
                        genres = $('.sertogenre a, .genxed a')
                            .map(function (_, el) { return $(el).text().trim(); })
                            .get()
                            .filter(Boolean);
                        if (genres.length)
                            novel.genres = genres.join(', ');
                        switch ($('.sertostat span').first().text().trim().toLowerCase()) {
                            case 'ongoing':
                                novel.status = novelStatus_1.NovelStatus.Ongoing;
                                break;
                            case 'completed':
                                novel.status = novelStatus_1.NovelStatus.Completed;
                                break;
                            case 'hiatus':
                                novel.status = novelStatus_1.NovelStatus.OnHiatus;
                                break;
                        }
                        escape = function (t) { return t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); };
                        bare = name.replace(/^\[[^\]]*\]\s*/, '');
                        titlePrefix = new RegExp('^(?:' + escape(name) + '|' + escape(bare) + ')\\s*');
                        seen = {};
                        chapters = [];
                        $('.eplister li a').each(function (_, el) {
                            var path = _this.toPath($(el).attr('href'));
                            if (!path || seen[path])
                                return;
                            seen[path] = true;
                            var num = $(el).find('.epl-num').text().trim();
                            var title = $(el).find('.epl-title').text().trim() || $(el).text();
                            var rest = title.replace(titlePrefix, '').trim();
                            var number = parseFloat((num.match(/\d+(?:\.\d+)?/) || rest.match(/\d+(?:\.\d+)?/) || [])[0] ||
                                '');
                            chapters.push({
                                name: /^\d+(?:\.\d+)?$/.test(rest) ? 'Chapter ' + rest : rest || num,
                                path: path,
                                releaseTime: $(el).find('.epl-date').text().trim() || undefined,
                                chapterNumber: isNaN(number) ? undefined : number,
                            });
                        });
                        // Oldest first: the site lists newest first; then by number when every
                        // chapter has one (a stable sort, so parts of one chapter keep their
                        // order).
                        chapters.reverse();
                        if (chapters.every(function (c) { return c.chapterNumber !== undefined; })) {
                            chapters.sort(function (a, b) { return (a.chapterNumber || 0) - (b.chapterNumber || 0); });
                        }
                        novel.chapters = chapters;
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    DobyTranslationsPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, text;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.fetchPage(chapterPath)];
                    case 1:
                        $ = _a.sent();
                        $('script, noscript, ins, .adsbygoogle').remove();
                        text = $('.epcontent, .entry-content').first();
                        if (!text.length || !text.text().trim()) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, {
                                url: this.site + chapterPath,
                            });
                        }
                        return [2 /*return*/, text.html() || ''];
                }
            });
        });
    };
    return DobyTranslationsPlugin;
}());
exports.default = new DobyTranslationsPlugin();
