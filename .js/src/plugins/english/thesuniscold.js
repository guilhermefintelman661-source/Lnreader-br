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
var pluginError_1 = require("@libs/pluginError");
var cheerio_1 = require("cheerio");
/**
 * thesuniscold.translatednovels.com is a WordPress translation blog with four
 * novels. Each novel is a page listing its chapters as links; chapters are
 * pages or posts. The site lists its novels only in its menu, so they are
 * listed here; everything else comes from the public REST API.
 */
var NOVELS = [
    {
        name: '108 Maidens of Destiny',
        path: '108-maidens-of-destiny',
        cover: 'https://i0.wp.com/thesuniscold.translatednovels.com/wp-content/uploads/2017/01/108-bigger-212x300.png?resize=212%2C300',
    },
    { name: 'Maiden Galaxy', path: 'maiden-galaxy' },
    {
        name: 'Investiture of the Star Generals',
        path: 'investiture-of-the-star-generals',
        cover: 'https://i0.wp.com/thesuniscold.translatednovels.com/wp-content/uploads/2025/02/92075s.jpg?resize=187%2C272&ssl=1',
    },
    {
        name: 'Back to the Apocalypse',
        path: 'projects/back-to-the-apocalypse',
        cover: 'https://i0.wp.com/thesuniscold.translatednovels.com/wp-content/uploads/2017/02/baijing-264x300.jpg?resize=264%2C300',
    },
];
var clean = function (s) {
    return String(s !== null && s !== void 0 ? s : '')
        .replace(/\s+/g, ' ')
        .trim();
};
/**
 * A chapter number, only when "chapter" is near the digits, so a side story
 * such as "Extra 3: ..." is not taken for chapter 3.
 */
var chapterNumber = function (name, path) {
    var m = name.match(/(?:chapter|chap|ch)[^0-9]{0,3}(\d+(?:\.\d+)?)/i) ||
        path.match(/chapter[-_]?(\d+(?:\.\d+)?)/i);
    if (m)
        return parseFloat(m[1]);
    if (/chapter/i.test(name + ' ' + path)) {
        var m2 = (name + ' ' + path).match(/(\d+(?:\.\d+)?)/);
        if (m2)
            return parseFloat(m2[1]);
    }
    return null;
};
var TheSunIsColdPlugin = /** @class */ (function () {
    function TheSunIsColdPlugin() {
        var _this = this;
        this.id = 'thesuniscold';
        this.name = 'The Sun Is Cold';
        this.icon = 'src/en/thesuniscold/icon.png';
        this.site = 'https://thesuniscold.translatednovels.com/';
        this.version = '1.0.0';
        this.filters = {
            sort: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Sort',
                value: 'site',
                options: [
                    { label: 'Site order', value: 'site' },
                    { label: 'Title A-Z', value: 'asc' },
                    { label: 'Title Z-A', value: 'desc' },
                ],
            },
        };
        this.resolveUrl = function (path) { return _this.site + path; };
    }
    TheSunIsColdPlugin.prototype.api = function (path) {
        return __awaiter(this, void 0, void 0, function () {
            var url, r, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        url = this.site + 'wp-json/wp/v2/' + path;
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        r = _b.sent();
                        (0, pluginError_1.checkResponse)(r);
                        _b.label = 2;
                    case 2:
                        _b.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, r.json()];
                    case 3: return [2 /*return*/, (_b.sent())];
                    case 4:
                        _a = _b.sent();
                        throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, { url: url });
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    TheSunIsColdPlugin.prototype.toPath = function (url) {
        if (!url)
            return null;
        var host = this.site.replace(/^https?:\/\//, '');
        var u = url.replace(/^https?:\/\//, '');
        return u.startsWith(host)
            ? u.slice(host.length).replace(/(^\/+|\/+$)/g, '')
            : null;
    };
    TheSunIsColdPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var list, sort;
            var _c;
            var filters = _b.filters;
            return __generator(this, function (_d) {
                if (pageNo !== 1)
                    return [2 /*return*/, []];
                list = NOVELS.slice();
                sort = ((_c = filters === null || filters === void 0 ? void 0 : filters.sort) === null || _c === void 0 ? void 0 : _c.value) || 'site';
                if (sort !== 'site') {
                    list.sort(function (a, b) { return a.name.localeCompare(b.name); });
                    if (sort === 'desc')
                        list.reverse();
                }
                return [2 /*return*/, list];
            });
        });
    };
    TheSunIsColdPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var q;
            return __generator(this, function (_a) {
                if (pageNo !== 1)
                    return [2 /*return*/, []];
                q = searchTerm.toLowerCase();
                return [2 /*return*/, NOVELS.filter(function (n) { return n.name.toLowerCase().includes(q); })];
            });
        });
    };
    TheSunIsColdPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var slug, pages, $, found, seen, numbers, chapters, novel, img, cover, summary;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        slug = novelPath.replace(/\/+$/, '').split('/').pop() || '';
                        return [4 /*yield*/, this.api('pages?slug=' + encodeURIComponent(slug))];
                    case 1:
                        pages = _a.sent();
                        if (pages.length !== 1) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.NovelNotFound, {
                                url: this.site + novelPath,
                            });
                        }
                        $ = (0, cheerio_1.load)(pages[0].content.rendered);
                        found = [];
                        seen = {};
                        $('a').each(function (_, el) {
                            var path = _this.toPath($(el).attr('href'));
                            if (!path || seen[path])
                                return;
                            if (!path.startsWith(novelPath + '/') && !/^archives\//.test(path))
                                return;
                            var name = clean($(el).text());
                            if (!name)
                                return;
                            seen[path] = true;
                            found.push({ name: name, path: path });
                        });
                        numbers = found.map(function (c) { return chapterNumber(c.name, c.path); });
                        chapters = found;
                        if (found.length > 3 &&
                            numbers.filter(function (n) { return n !== null; }).length >= found.length * 0.6) {
                            chapters = found
                                .map(function (c, i) { var _a; return ({ c: c, n: (_a = numbers[i]) !== null && _a !== void 0 ? _a : Infinity, i: i }); })
                                .sort(function (a, b) { return a.n - b.n || a.i - b.i; })
                                .map(function (x) { var _a; return (__assign(__assign({}, x.c), { chapterNumber: (_a = numbers[x.i]) !== null && _a !== void 0 ? _a : undefined })); });
                        }
                        novel = {
                            path: novelPath,
                            name: clean((0, cheerio_1.load)(pages[0].title.rendered).root().text()),
                            chapters: chapters,
                        };
                        img = $('img').first();
                        cover = img.attr('data-lazy-src') || img.attr('src');
                        if (cover)
                            novel.cover = cover;
                        summary = $('p')
                            .filter(function (_, p) { return !$(p).find('a').length && clean($(p).text()).length > 40; })
                            .first()
                            .text()
                            .trim();
                        if (summary)
                            novel.summary = summary;
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    TheSunIsColdPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var archive, item, url, r, slug, _i, _a, kind, found;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        archive = chapterPath.match(/^archives\/(\d+)$/);
                        if (!archive) return [3 /*break*/, 3];
                        url = this.site + 'wp-json/wp/v2/posts/' + archive[1];
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        r = _c.sent();
                        (0, pluginError_1.checkResponse)(r, { notFoundCode: pluginError_1.PluginError.ChapterNotFound });
                        return [4 /*yield*/, r.json()];
                    case 2:
                        item = (_c.sent());
                        return [3 /*break*/, 7];
                    case 3:
                        slug = chapterPath.replace(/\/+$/, '').split('/').pop() || '';
                        _i = 0, _a = ['pages', 'posts'];
                        _c.label = 4;
                    case 4:
                        if (!(_i < _a.length)) return [3 /*break*/, 7];
                        kind = _a[_i];
                        return [4 /*yield*/, this.api(kind + '?slug=' + encodeURIComponent(slug))];
                    case 5:
                        found = _c.sent();
                        if (found.length === 1) {
                            item = found[0];
                            return [3 /*break*/, 7];
                        }
                        _c.label = 6;
                    case 6:
                        _i++;
                        return [3 /*break*/, 4];
                    case 7:
                        if (!((_b = item === null || item === void 0 ? void 0 : item.content) === null || _b === void 0 ? void 0 : _b.rendered)) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.ChapterNotFound, {
                                url: this.site + chapterPath,
                            });
                        }
                        return [2 /*return*/, item.content.rendered];
                }
            });
        });
    };
    return TheSunIsColdPlugin;
}());
exports.default = new TheSunIsColdPlugin();
