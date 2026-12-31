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
var filterInputs_1 = require("@libs/filterInputs");
var fetch_1 = require("@libs/fetch");
var novelStatus_1 = require("@libs/novelStatus");
var cheerio_1 = require("cheerio");
var SITE = 'https://www.lewenn.com/';
// novel: lw11754/ ; chapter: lw11754/30307582.html
var NOVEL_PATH = /^lw\d+\/$/;
var CHAPTER_PATH = /^lw\d+\/\d+\.html$/;
// promotional lines that the chapter body carries after the text
var AD_LINE = /乐文小说网|lewenn\.com|^\(https?:\/\//;
var toPath = function (href) {
    if (!href)
        return undefined;
    try {
        return new URL(href, SITE).pathname.replace(/^\//, '');
    }
    catch (_a) {
        return undefined;
    }
};
var LeWennPlugin = /** @class */ (function () {
    function LeWennPlugin() {
        var _this = this;
        this.id = 'lewenn';
        this.name = '乐文小说网';
        this.site = SITE;
        this.version = '1.0.1';
        this.icon = 'src/cn/lewenn/icon.png';
        this.filters = {
            genre: {
                label: '分类',
                value: 'home',
                options: [
                    { label: '首页', value: 'home' },
                    { label: '玄幻魔法', value: '1' },
                    { label: '武侠修真', value: '2' },
                    { label: '都市言情', value: '3' },
                    { label: '历史军事', value: '4' },
                    { label: '侦探推理', value: '5' },
                    { label: '网游动漫', value: '6' },
                    { label: '科幻小说', value: '7' },
                    { label: '恐怖灵异', value: '8' },
                    { label: '其他类型', value: '10' },
                    { label: '全本小说', value: 'full' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
        };
        this.resolveUrl = function (path) { return _this.site + path; };
    }
    // collects every book link on a page; the chapter links in the update
    // rows point at /lwN/<id>.html and are skipped by the NOVEL_PATH check
    LeWennPlugin.prototype.parseNovelList = function ($) {
        var novels = [];
        var seen = new Set();
        $('a[href]').each(function (_i, el) {
            var $a = $(el);
            var name = $a
                .text()
                .replace(/\u00a0/g, ' ')
                .trim();
            var path = toPath($a.attr('href'));
            if (!name || !path || !NOVEL_PATH.test(path) || seen.has(path))
                return;
            seen.add(path);
            novels.push({ name: name, path: path });
        });
        return novels;
    };
    LeWennPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var genre, url, body;
            var filters = _b.filters;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        // the site serves each listing as a single page (/class/1_2.html is 404)
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        genre = filters.genre.value;
                        url = genre === 'home'
                            ? this.site
                            : genre === 'full'
                                ? "".concat(this.site, "full.html")
                                : "".concat(this.site, "class/").concat(genre, "_1.html");
                        return [4 /*yield*/, (0, fetch_1.fetchText)(url, undefined, 'gbk')];
                    case 1:
                        body = _c.sent();
                        if (!body)
                            throw new Error("[LeWenn] Failed to fetch: ".concat(url));
                        return [2 /*return*/, this.parseNovelList((0, cheerio_1.load)(body))];
                }
            });
        });
    };
    LeWennPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var url, body, $, getMeta, statusText;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!NOVEL_PATH.test(novelPath))
                            throw new Error("[LeWenn] Invalid novel path: ".concat(novelPath));
                        url = this.resolveUrl(novelPath);
                        return [4 /*yield*/, (0, fetch_1.fetchText)(url, undefined, 'gbk')];
                    case 1:
                        body = _a.sent();
                        if (!body)
                            throw new Error("[LeWenn] Failed to fetch: ".concat(url));
                        $ = (0, cheerio_1.load)(body);
                        getMeta = function (prop) { var _a; return ((_a = $("meta[property=\"".concat(prop, "\"]")).attr('content')) === null || _a === void 0 ? void 0 : _a.trim()) || ''; };
                        statusText = getMeta('og:novel:status');
                        return [2 /*return*/, {
                                path: novelPath,
                                name: getMeta('og:novel:book_name'),
                                cover: getMeta('og:image'),
                                summary: $('#intro')
                                    .text()
                                    .replace(/\u00a0/g, ' ')
                                    .trim() || undefined,
                                author: getMeta('og:novel:author') || undefined,
                                genres: getMeta('og:novel:category') || undefined,
                                status: statusText.includes('完结')
                                    ? novelStatus_1.NovelStatus.Completed
                                    : statusText
                                        ? novelStatus_1.NovelStatus.Ongoing
                                        : novelStatus_1.NovelStatus.Unknown,
                                chapters: this.parseChapterList($),
                            }];
                }
            });
        });
    };
    // the page lists the newest 12 chapters under a 最新章节 heading, then the
    // whole book under 正文卷 in reading order; only the 正文卷 block is kept
    LeWennPlugin.prototype.parseChapterList = function ($) {
        var mainText = new Map();
        var inMainText = false;
        $('.listmain dl')
            .children()
            .each(function (_i, el) {
            var $el = $(el);
            if ($el.is('dt')) {
                inMainText = $el.text().includes('正文');
                return;
            }
            if (!$el.is('dd') || !inMainText)
                return;
            var path = toPath($el.find('a').attr('href'));
            var name = $el.find('a').text().trim();
            if (!path || !name || !CHAPTER_PATH.test(path))
                return;
            mainText.set(path, { name: name, path: path });
        });
        var list = [];
        mainText.forEach(function (chapter) {
            return list.push(__assign(__assign({}, chapter), { chapterNumber: list.length + 1 }));
        });
        return list;
    };
    LeWennPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var url, body, $, $content, paragraphs;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!CHAPTER_PATH.test(chapterPath))
                            throw new Error("[LeWenn] Invalid chapter path: ".concat(chapterPath));
                        url = this.resolveUrl(chapterPath);
                        return [4 /*yield*/, (0, fetch_1.fetchText)(url, undefined, 'gbk')];
                    case 1:
                        body = _a.sent();
                        if (!body)
                            throw new Error("[LeWenn] Failed to fetch chapter: ".concat(url));
                        $ = (0, cheerio_1.load)(body);
                        $content = $('#content');
                        $content.find('script, ins, iframe').remove();
                        paragraphs = ($content.html() || '')
                            .split(/<br\s*\/?>/i)
                            .map(function (part) {
                            return (0, cheerio_1.load)(part)
                                .text()
                                .replace(/\u00a0/g, ' ')
                                .trim();
                        })
                            .filter(function (line) { return line && !AD_LINE.test(line); })
                            .map(function (line) {
                            return "<p>".concat(line.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'), "</p>");
                        });
                        if (!paragraphs.length)
                            throw new Error("[LeWenn] Chapter content not found: ".concat(url));
                        return [2 /*return*/, paragraphs.join('')];
                }
            });
        });
    };
    // lewenn.com has no search of its own; its search provider
    // (so.biqusoso.com) redirects to a region-blocked domain, so search returns
    // nothing rather than calling it
    LeWennPlugin.prototype.searchNovels = function () {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, []];
            });
        });
    };
    return LeWennPlugin;
}());
exports.default = new LeWennPlugin();
