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
var novelStatus_1 = require("@libs/novelStatus");
var pluginError_1 = require("@libs/pluginError");
var cheerio_1 = require("cheerio");
var DevilNovelsPlugin = /** @class */ (function () {
    function DevilNovelsPlugin() {
        this.id = 'devilnovels';
        this.name = 'DevilNovels';
        this.icon = 'src/es/devilnovels/icon.png';
        this.site = 'https://devilnovels.com/';
        this.version = '1.0.0';
        this.ajaxUrl = this.site + 'wp-admin/admin-ajax.php';
    }
    DevilNovelsPlugin.prototype.page = function (url) {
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
    DevilNovelsPlugin.prototype.ajax = function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var response, json, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(this.ajaxUrl, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                                'X-Requested-With': 'XMLHttpRequest',
                                Referer: this.site,
                            },
                            body: new URLSearchParams(params).toString(),
                        })];
                    case 1:
                        response = _b.sent();
                        (0, pluginError_1.checkResponse)(response);
                        _b.label = 2;
                    case 2:
                        _b.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, response.json()];
                    case 3:
                        json = _b.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        _a = _b.sent();
                        throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                            url: this.ajaxUrl,
                        });
                    case 5:
                        if (!(json === null || json === void 0 ? void 0 : json.success) || json.data === undefined) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                url: this.ajaxUrl,
                            });
                        }
                        return [2 /*return*/, json.data];
                }
            });
        });
    };
    DevilNovelsPlugin.prototype.toPath = function (href) {
        if (!href)
            return undefined;
        var url = new URL(href, this.site);
        if (url.hostname.replace(/^www\./, '') !== 'devilnovels.com') {
            return undefined;
        }
        var path = url.pathname.replace(/^\/+/, '');
        return path || undefined;
    };
    /** Series titles carry their status: "A Will Eternal – Finalizada". */
    DevilNovelsPlugin.prototype.cleanTitle = function (title) {
        return title
            .replace(/\s+[–-]\s+(Finalizada|En curso|En emisi[oó]n|Pausada)\s*$/i, '')
            .trim();
    };
    DevilNovelsPlugin.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var $, novels;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, this.page(this.site + 'listado-de-novelas/')];
                    case 1:
                        $ = _a.sent();
                        novels = [];
                        $('div.pvc-featured-page-item').each(function (_, item) {
                            var link = $(item).find('a[href]').first();
                            var path = _this.toPath(link.attr('href'));
                            var name = _this.cleanTitle($(item).find('p').first().text());
                            if (!path || !name)
                                return;
                            novels.push({
                                name: name,
                                path: path,
                                cover: $(item).find('img').first().attr('src'),
                            });
                        });
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    DevilNovelsPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var results, novels, _i, results_1, result, path;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, this.ajax({ action: 'pvc_live_search', s: searchTerm.trim() })];
                    case 1:
                        results = _a.sent();
                        if (!Array.isArray(results)) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                url: this.ajaxUrl,
                            });
                        }
                        novels = [];
                        for (_i = 0, results_1 = results; _i < results_1.length; _i++) {
                            result = results_1[_i];
                            path = this.toPath(result.link);
                            if (!path || !result.title)
                                continue;
                            novels.push({
                                name: this.cleanTitle((0, cheerio_1.load)(result.title).root().text()),
                                path: path,
                                cover: result.thumbnail || undefined,
                            });
                        }
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    DevilNovelsPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var url, $, scripts, catId, locked, lockedJson, chapters, pages, page, data, _i, _a, chapter, path, synopsis, meta, summary, status;
            var _b, _c, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        url = this.site + novelPath.replace(/^\/+/, '');
                        return [4 /*yield*/, this.page(url)];
                    case 1:
                        $ = _e.sent();
                        scripts = $('script')
                            .map(function (_, s) { return $(s).html() || ''; })
                            .get()
                            .join('\n');
                        catId = (_b = scripts.match(/var\s+CAT_ID\s*=\s*(\d+)\s*;/)) === null || _b === void 0 ? void 0 : _b[1];
                        if (!catId) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, { url: url });
                        }
                        locked = new Set();
                        lockedJson = (_c = scripts.match(/var\s+LOCKED_IDS\s*=\s*(\[[^\]]*\])/)) === null || _c === void 0 ? void 0 : _c[1];
                        if (lockedJson) {
                            try {
                                locked = new Set(JSON.parse(lockedJson).map(Number));
                            }
                            catch (_f) {
                                // An unreadable list locks nothing; a paid chapter then reports
                                // empty content when opened.
                            }
                        }
                        chapters = [];
                        pages = 1;
                        page = 1;
                        _e.label = 2;
                    case 2:
                        if (!(page <= pages && page <= 500)) return [3 /*break*/, 5];
                        return [4 /*yield*/, this.ajax({
                                action: 'dv_load_chapters',
                                cat_id: catId,
                                page: String(page),
                                search: '',
                            })];
                    case 3:
                        data = _e.sent();
                        if (!Array.isArray(data.chapters)) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                url: this.ajaxUrl,
                            });
                        }
                        pages = Number(data.pages) || 1;
                        for (_i = 0, _a = data.chapters; _i < _a.length; _i++) {
                            chapter = _a[_i];
                            if (locked.has(Number(chapter.id)))
                                continue;
                            path = this.toPath(chapter.link);
                            if (!path)
                                continue;
                            chapters.push({
                                name: ((_d = chapter.title) === null || _d === void 0 ? void 0 : _d.trim()) || path,
                                path: path,
                                chapterNumber: chapters.length + 1,
                            });
                        }
                        _e.label = 4;
                    case 4:
                        page++;
                        return [3 /*break*/, 2];
                    case 5:
                        synopsis = $('#nvt-sinopsis .nv-synopsis').first();
                        synopsis.find('style, script, figure').remove();
                        meta = function (label) {
                            var p = synopsis
                                .find('p')
                                .filter(function (_, el) { return label.test($(el).find('strong').first().text()); })
                                .first();
                            return p.length
                                ? p
                                    .text()
                                    .replace(/^[^:]*:\s*/, '')
                                    .replace(/\.\s*$/, '')
                                    .trim()
                                : undefined;
                        };
                        summary = synopsis
                            .find('p')
                            .filter(function (_, el) { return !$(el).find('strong').length; })
                            .map(function (_, el) { return $(el).text().trim(); })
                            .get()
                            .filter(function (text, i, all) {
                            return !!text && !/^sinopsis:?$/i.test(text) && all.indexOf(text) === i;
                        })
                            .join('\n\n');
                        status = $('.nv-status-inner').first().text().toLowerCase();
                        return [2 /*return*/, {
                                path: novelPath.replace(/^\/+/, ''),
                                name: this.cleanTitle($('h1.nv-title').first().text()),
                                cover: $('.nv-cover img').first().attr('src'),
                                author: meta(/autor/i),
                                genres: meta(/g[ée]neros/i),
                                summary: summary || undefined,
                                status: status.includes('finalizad')
                                    ? novelStatus_1.NovelStatus.Completed
                                    : status.includes('pausad')
                                        ? novelStatus_1.NovelStatus.OnHiatus
                                        : status.includes('curso') || status.includes('emisi')
                                            ? novelStatus_1.NovelStatus.Ongoing
                                            : novelStatus_1.NovelStatus.Unknown,
                                chapters: chapters,
                            }];
                }
            });
        });
    };
    DevilNovelsPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var url, $, article, html;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        url = this.site + chapterPath.replace(/^\/+/, '');
                        return [4 /*yield*/, this.page(url)];
                    case 1:
                        $ = _b.sent();
                        article = $('article.dv-post-article').first();
                        article
                            .find('script, style, iframe, ins, noscript, [class^="dvam-"]')
                            .remove();
                        // The donation box some chapters end with.
                        article
                            .children('div')
                            .filter(function (_, div) {
                            return $(div).find('a[href*="paypal."], a[href*="patreon."], #randomGif')
                                .length > 0;
                        })
                            .remove();
                        html = (_a = article.html()) === null || _a === void 0 ? void 0 : _a.trim();
                        if (!html || (!article.text().trim() && !article.find('img').length)) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, { url: url });
                        }
                        return [2 /*return*/, html];
                }
            });
        });
    };
    return DevilNovelsPlugin;
}());
exports.default = new DevilNovelsPlugin();
