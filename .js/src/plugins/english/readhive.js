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
var pluginError_1 = require("@libs/pluginError");
var cheerio_1 = require("cheerio");
var ReadhivePlugin = /** @class */ (function () {
    function ReadhivePlugin() {
        this.id = 'readhive';
        this.name = 'Readhive';
        this.icon = 'src/en/readhive/icon.png';
        this.site = 'https://readhive.org/';
        this.version = '1.0.0';
    }
    ReadhivePlugin.prototype.page = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var response, html;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _a.sent();
                        (0, pluginError_1.checkResponse)(response);
                        return [4 /*yield*/, response.text()];
                    case 2:
                        html = _a.sent();
                        (0, pluginError_1.assertNoChallenge)(html, url, response.url);
                        return [2 /*return*/, (0, cheerio_1.load)(html)];
                }
            });
        });
    };
    ReadhivePlugin.prototype.toPath = function (href) {
        if (!href)
            return undefined;
        var url = new URL(href, this.site);
        if (url.origin + '/' !== this.site)
            return undefined;
        return url.pathname.replace(/^\/+/, '');
    };
    ReadhivePlugin.prototype.absolute = function (src) {
        return src ? new URL(src, this.site).href : undefined;
    };
    ReadhivePlugin.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var $, seen, novels;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.page(pageNo > 1 ? "".concat(this.site, "page/").concat(pageNo, "/") : this.site)];
                    case 1:
                        $ = _a.sent();
                        seen = new Set();
                        novels = [];
                        $('a.peer[href*="/series/"]').each(function (_, a) {
                            var path = _this.toPath($(a).attr('href'));
                            if (!path || seen.has(path))
                                return;
                            seen.add(path);
                            var img = $(a).find('img').first();
                            var name = $(a).next().find('a').first().text().trim() ||
                                (img.attr('alt') || '').replace(/\s+thumbnail$/i, '').trim();
                            if (!name)
                                return;
                            novels.push({ name: name, path: path, cover: _this.absolute(img.attr('src')) });
                        });
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    ReadhivePlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var url, response, json, _a, novels, _i, _b, result, path;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        url = this.site + 'ajax';
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url, {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                                    'X-Requested-With': 'XMLHttpRequest',
                                },
                                body: new URLSearchParams({
                                    action: 'search',
                                    query: searchTerm.trim(),
                                }).toString(),
                            })];
                    case 1:
                        response = _c.sent();
                        (0, pluginError_1.checkResponse)(response);
                        _c.label = 2;
                    case 2:
                        _c.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, response.json()];
                    case 3:
                        json = _c.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        _a = _c.sent();
                        throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, { url: url });
                    case 5:
                        if (!json.success || !Array.isArray(json.data)) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, { url: url });
                        }
                        novels = [];
                        for (_i = 0, _b = json.data; _i < _b.length; _i++) {
                            result = _b[_i];
                            path = this.toPath(result.url);
                            if (!path || !result.title)
                                continue;
                            novels.push({
                                name: (0, cheerio_1.load)(result.title).root().text().trim(),
                                path: path,
                                cover: this.absolute(result.thumb),
                            });
                        }
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    ReadhivePlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var path, $, main, synopsis, chapters;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        path = novelPath.replace(/^\/+/, '').replace(/\/?$/, '/');
                        return [4 /*yield*/, this.page(this.site + path)];
                    case 1:
                        $ = _a.sent();
                        main = $('main').first();
                        synopsis = main.find('[x-show="tab === \'about\'"] div.mb-4').first();
                        synopsis.find('.code-block, script, style').remove();
                        chapters = [];
                        main
                            .find('[x-show="tab === \'releases\'"] a[href*="/series/"]')
                            .each(function (_, a) {
                            // A paid chapter starts with a coin badge before its title.
                            if ($(a).children('span').length)
                                return;
                            var chapterPath = _this.toPath($(a).attr('href'));
                            if (!chapterPath || chapterPath === path)
                                return;
                            var name = $(a).find('div span').first().text().trim();
                            chapters.push({ name: name || chapterPath, path: chapterPath });
                        });
                        chapters.reverse();
                        chapters.forEach(function (chapter, i) { return (chapter.chapterNumber = i + 1); });
                        return [2 /*return*/, {
                                path: path,
                                name: main.find('h1').first().text().trim(),
                                cover: this.absolute(main.find('img').first().attr('src')),
                                author: main.find('h1').first().nextAll('span').first().text().trim(),
                                genres: main
                                    .find('a[href^="/genre/"]')
                                    .map(function (_, a) { return $(a).text().trim(); })
                                    .get()
                                    .join(', '),
                                summary: synopsis
                                    .find('p')
                                    .map(function (_, p) { return $(p).text().trim(); })
                                    .get()
                                    .filter(Boolean)
                                    .join('\n\n'),
                                chapters: chapters,
                            }];
                }
            });
        });
    };
    ReadhivePlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, body, html;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, this.page(this.site + chapterPath.replace(/^\/+/, ''))];
                    case 1:
                        $ = _b.sent();
                        body = $('main div.prose > div.mb-4').first();
                        body.find('.code-block, script, style, ins, iframe, noscript').remove();
                        body.children('div.flex-col').first().remove();
                        html = (_a = body.html()) === null || _a === void 0 ? void 0 : _a.trim();
                        if (!html || (!body.text().trim() && !body.find('img').length)) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, {
                                url: this.site + chapterPath,
                            });
                        }
                        return [2 /*return*/, html];
                }
            });
        });
    };
    return ReadhivePlugin;
}());
exports.default = new ReadhivePlugin();
