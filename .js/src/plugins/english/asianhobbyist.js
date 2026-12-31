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
var cheerio_1 = require("cheerio");
var SITE_HOST = /^(?:www\.)?asianhobbyist\.com$/i;
// The theme's own image for series that have no cover.
var PLACEHOLDER_COVER = /\/assets\/images\/404\.jpg$/i;
// Parts of a chapter that are advertising, donation requests or widgets.
var CHAPTER_JUNK = 'script, style, noscript, iframe, form, .code-block, .adsbygoogle, #vuukle-quiz, [id^="vuukle"]';
var AsianHobbyist = /** @class */ (function () {
    function AsianHobbyist() {
        var _this = this;
        this.id = 'asianhobbyist';
        this.name = 'Asian Hobbyist';
        this.site = 'https://www.asianhobbyist.com';
        this.icon = 'src/en/asianhobbyist/icon.png';
        this.version = '1.0.1';
        this.filters = {
            sort: {
                label: 'Sort by',
                value: 'latest',
                options: [
                    { label: 'Latest updates', value: 'latest' },
                    { label: 'Weekly ranking', value: '1x1' },
                    { label: 'Monthly ranking', value: '1x2' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
        };
        this.resolveUrl = function (path) { return new URL(path, _this.site).href; };
    }
    AsianHobbyist.prototype.request = function (url, init) {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url, init)];
                    case 1:
                        response = _a.sent();
                        if (!response.ok) {
                            throw Object.assign(new Error("Asian Hobbyist: HTTP ".concat(response.status, ".")), { status: response.status });
                        }
                        return [2 /*return*/, response];
                }
            });
        });
    };
    AsianHobbyist.prototype.cleanText = function (text) {
        return text.replace(/\s+/g, ' ').trim();
    };
    /**
     * Converts an href into a site-relative path (`/series/slug/`). Returns
     * undefined for links to other sites, anchors and the home page.
     */
    AsianHobbyist.prototype.sitePath = function (href) {
        if (!href)
            return undefined;
        var url;
        try {
            url = new URL(href, this.site);
        }
        catch (_a) {
            return undefined;
        }
        if (!SITE_HOST.test(url.hostname) || url.pathname === '/')
            return undefined;
        return url.pathname;
    };
    /**
     * Some covers still point at the old http://asianhobbyist.com host, and
     * series without a cover show the theme's own placeholder image.
     */
    AsianHobbyist.prototype.coverUrl = function (src) {
        if (!src || src.startsWith('data:') || PLACEHOLDER_COVER.test(src)) {
            return undefined;
        }
        try {
            var url = new URL(src, this.site);
            if (SITE_HOST.test(url.hostname)) {
                url.protocol = 'https:';
                url.hostname = 'www.asianhobbyist.com';
            }
            return url.href;
        }
        catch (_a) {
            return undefined;
        }
    };
    AsianHobbyist.prototype.imageOf = function (img) {
        // Images are lazy loaded: the real address is in data-src.
        return this.coverUrl(img.attr('data-src') || img.attr('src'));
    };
    /**
     * The site's AJAX endpoint (ranking and search) needs the token that every
     * page carries in `<meta name="enc">`.
     */
    AsianHobbyist.prototype.ajax = function (action, src) {
        return __awaiter(this, void 0, void 0, function () {
            var home, _a, enc, response;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.request(this.site)];
                    case 1: return [4 /*yield*/, (_b.sent()).text()];
                    case 2:
                        home = _a.apply(void 0, [_b.sent()]);
                        enc = home('meta[name="enc"]').attr('content');
                        if (!enc)
                            throw new Error('Asian Hobbyist: search token not found.');
                        return [4 /*yield*/, this.request("".concat(this.site, "/wp-admin/admin-ajax.php"), {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                                body: "action=".concat(action, "&enc=").concat(encodeURIComponent(enc), "&src=").concat(encodeURIComponent(src)),
                            })];
                    case 3:
                        response = _b.sent();
                        return [2 /*return*/, response.text()];
                }
            });
        });
    };
    AsianHobbyist.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var sort, novels, seen, add, url, html, error_1, $_1, $, _c;
            var _this = this;
            var _d;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        sort = showLatestNovels ? 'latest' : ((_d = filters === null || filters === void 0 ? void 0 : filters.sort) === null || _d === void 0 ? void 0 : _d.value) || 'latest';
                        novels = [];
                        seen = new Set();
                        add = function (name, href, cover) {
                            var path = _this.sitePath(href);
                            if (!name || !path || !path.startsWith('/series/') || seen.has(path)) {
                                return;
                            }
                            seen.add(path);
                            novels.push({ name: name, path: path, cover: cover });
                        };
                        if (!(sort === 'latest')) return [3 /*break*/, 6];
                        url = pageNo > 1 ? "".concat(this.site, "/page/").concat(pageNo, "/") : this.site;
                        html = void 0;
                        _e.label = 1;
                    case 1:
                        _e.trys.push([1, 4, , 5]);
                        return [4 /*yield*/, this.request(url)];
                    case 2: return [4 /*yield*/, (_e.sent()).text()];
                    case 3:
                        html = _e.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        error_1 = _e.sent();
                        if (error_1.status === 404)
                            return [2 /*return*/, []];
                        throw error_1;
                    case 5:
                        $_1 = (0, cheerio_1.load)(html);
                        $_1('ul.series > li.item').each(function (_, item) {
                            var link = $_1(item).find('.title a').first();
                            add(_this.cleanText(link.text()), link.attr('href'), _this.imageOf($_1(item).find('img').first()));
                        });
                        return [2 /*return*/, novels];
                    case 6:
                        // The ranking is a single list.
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        _c = cheerio_1.load;
                        return [4 /*yield*/, this.ajax('fs', sort)];
                    case 7:
                        $ = _c.apply(void 0, [_e.sent()]);
                        $('.table_pop').each(function (_, item) {
                            var link = $(item).find('.table_title a').first();
                            add(_this.cleanText(link.text()), link.attr('href'), _this.imageOf($(item).find('.thumb img').first()));
                        });
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    AsianHobbyist.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a, name, summary, chapters;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.request(this.resolveUrl(novelPath))];
                    case 1: return [4 /*yield*/, (_b.sent()).text()];
                    case 2:
                        $ = _a.apply(void 0, [_b.sent()]);
                        name = this.cleanText($('.info h1.entry-title').first().text()) ||
                            this.cleanText($('h1.entry-title').first().text()) ||
                            'Untitled';
                        summary = $('.info .description')
                            .first()
                            .text()
                            .replace(/[ \t]+/g, ' ')
                            .trim();
                        chapters = [];
                        $('.releases .tableBody .row').each(function (_, row) {
                            var _a;
                            var link = $(row).find('a[href]').first();
                            var path = _this.sitePath(link.attr('href'));
                            var chapterName = _this.cleanText(link.text());
                            if (!path || !chapterName)
                                return;
                            var number = (_a = /(\d+(?:\.\d+)?)/.exec(chapterName)) === null || _a === void 0 ? void 0 : _a[1];
                            chapters.push({
                                name: chapterName,
                                path: path,
                                chapterNumber: number ? Number(number) : undefined,
                            });
                        });
                        if (!chapters.length) {
                            throw new Error('Asian Hobbyist: no chapters were found.');
                        }
                        return [2 /*return*/, {
                                path: novelPath,
                                name: name,
                                cover: this.imageOf($('.info .thumb img').first()),
                                summary: summary || undefined,
                                chapters: chapters,
                            }];
                }
            });
        });
    };
    AsianHobbyist.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a, content, chapter;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.request(this.resolveUrl(chapterPath))];
                    case 1: return [4 /*yield*/, (_c.sent()).text()];
                    case 2:
                        $ = _a.apply(void 0, [_c.sent()]);
                        content = $('.entry-content').first();
                        content.find(CHAPTER_JUNK).remove();
                        chapter = ((_b = content.html()) === null || _b === void 0 ? void 0 : _b.trim()) || '';
                        if (this.cleanText((0, cheerio_1.load)(chapter).text()).length < 100) {
                            throw new Error('Asian Hobbyist: no readable chapter text found.');
                        }
                        return [2 /*return*/, chapter];
                }
            });
        });
    };
    AsianHobbyist.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var term, $, _a, novels, seen;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        term = searchTerm.trim();
                        if (pageNo > 1 || term.length < 3)
                            return [2 /*return*/, []];
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.ajax('gsr', term)];
                    case 1:
                        $ = _a.apply(void 0, [_b.sent()]);
                        novels = [];
                        seen = new Set();
                        $('li').each(function (_, item) {
                            var link = $(item).find('.title a').first();
                            var path = _this.sitePath(link.attr('href'));
                            // The visible text is re-cased around the matched word; the title
                            // attribute holds the real name.
                            var name = _this.cleanText(link.attr('title') || link.text());
                            if (!path || !name || seen.has(path))
                                return;
                            seen.add(path);
                            novels.push({
                                name: name,
                                path: path,
                                cover: _this.imageOf($(item).find('img').first()),
                            });
                        });
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    return AsianHobbyist;
}());
exports.default = new AsianHobbyist();
