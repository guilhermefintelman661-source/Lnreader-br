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
var novelStatus_1 = require("@libs/novelStatus");
// Chapters are dated posts: /2023/07/11/<slug>/
var CHAPTER_PATH = /^\/(\d{4})\/(\d{2})\/(\d{2})\/[^/]+\/?$/;
var SECTIONS = [
    { section: 'ongoing', path: '/ongoing-projects/' },
    { section: 'completed', path: '/completed-projects/' },
];
/**
 * CClaw Translations (cclawtranslations.home.blog) is a WordPress.com blog.
 * Two catalogue pages ("Ongoing Projects", "Completed Projects") list every
 * novel with a cover and a link to its own table-of-contents page. That page
 * groups dated chapter posts under "Volume N" headings. Neither the catalogue
 * nor the table of contents has a synopsis, so none is returned.
 */
var CClawTranslationsPlugin = /** @class */ (function () {
    function CClawTranslationsPlugin() {
        var _this = this;
        this.id = 'cclawtranslations';
        this.name = 'CClaw Translations';
        this.icon = 'src/en/cclawtranslations/icon.png';
        this.site = 'https://cclawtranslations.home.blog';
        this.version = '1.0.1';
        this.filters = {
            section: {
                label: 'Section',
                value: 'all',
                options: [
                    { label: 'All', value: 'all' },
                    { label: 'Ongoing projects', value: 'ongoing' },
                    { label: 'Completed projects', value: 'completed' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
        };
        this.resolveUrl = function (path) { return _this.site + path; };
    }
    CClawTranslationsPlugin.prototype.getHtml = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        res = _a.sent();
                        if (!res.ok) {
                            // Carry the status so tooling can tell a refused request from a
                            // genuine parsing failure.
                            throw Object.assign(new Error("CClaw Translations: HTTP ".concat(res.status, " for ").concat(url)), { status: res.status });
                        }
                        return [2 /*return*/, res.text()];
                }
            });
        });
    };
    CClawTranslationsPlugin.prototype.clean = function (text) {
        return text.replace(/\s+/g, ' ').trim();
    };
    /** Site-relative path with a trailing slash; undefined for other hosts. */
    CClawTranslationsPlugin.prototype.sitePath = function (href) {
        if (!href)
            return undefined;
        var url;
        try {
            url = new URL(href, this.site);
        }
        catch (_a) {
            return undefined;
        }
        if (url.hostname.replace(/^www\./, '') !== 'cclawtranslations.home.blog') {
            return undefined;
        }
        var path = url.pathname.replace(/\/{2,}/g, '/');
        return path.charAt(path.length - 1) === '/' ? path : path + '/';
    };
    CClawTranslationsPlugin.prototype.coverOf = function (img) {
        var src = img.attr('data-orig-file') || img.attr('src');
        return src ? src.split('?')[0] : undefined;
    };
    CClawTranslationsPlugin.prototype.listSection = function (section, path) {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a, novels, seen;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.getHtml(this.site + path)];
                    case 1:
                        $ = _a.apply(void 0, [_b.sent()]);
                        novels = [];
                        seen = new Set();
                        // Each novel is an <h2> holding the ToC link, followed by its cover.
                        $('.entry-content h2').each(function (_, el) {
                            var link = $(el).find('a').first();
                            var novelPath = _this.sitePath(link.attr('href'));
                            var name = _this.clean(link.text());
                            if (!novelPath || !name || seen.has(novelPath))
                                return;
                            seen.add(novelPath);
                            var img = $(el).nextUntil('h2').find('img').first();
                            novels.push({
                                name: name,
                                path: novelPath,
                                cover: img.length ? _this.coverOf(img) : undefined,
                                section: section,
                            });
                        });
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    CClawTranslationsPlugin.prototype.catalogue = function (wanted) {
        return __awaiter(this, void 0, void 0, function () {
            var novels, _i, SECTIONS_1, _a, section, path, _b, _c, _d;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        novels = [];
                        _i = 0, SECTIONS_1 = SECTIONS;
                        _e.label = 1;
                    case 1:
                        if (!(_i < SECTIONS_1.length)) return [3 /*break*/, 4];
                        _a = SECTIONS_1[_i], section = _a.section, path = _a.path;
                        if (wanted && wanted !== 'all' && wanted !== section)
                            return [3 /*break*/, 3];
                        _c = (_b = novels.push).apply;
                        _d = [novels];
                        return [4 /*yield*/, this.listSection(section, path)];
                    case 2:
                        _c.apply(_b, _d.concat([(_e.sent())]));
                        _e.label = 3;
                    case 3:
                        _i++;
                        return [3 /*break*/, 1];
                    case 4: return [2 /*return*/, novels.map(function (_a) {
                            var name = _a.name, path = _a.path, cover = _a.cover;
                            return ({ name: name, path: path, cover: cover });
                        })];
                }
            });
        });
    };
    CClawTranslationsPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var _c;
            var filters = _b.filters;
            return __generator(this, function (_d) {
                // The catalogue pages are not paginated.
                if (pageNo > 1)
                    return [2 /*return*/, []];
                return [2 /*return*/, this.catalogue((_c = filters === null || filters === void 0 ? void 0 : filters.section) === null || _c === void 0 ? void 0 : _c.value)];
            });
        });
    };
    CClawTranslationsPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var needle, novels;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        needle = this.clean(searchTerm).toLowerCase();
                        return [4 /*yield*/, this.catalogue('all')];
                    case 1:
                        novels = _a.sent();
                        return [2 /*return*/, novels.filter(function (novel) { return _this.clean(novel.name).toLowerCase().indexOf(needle) !== -1; })];
                }
            });
        });
    };
    CClawTranslationsPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var path, $, _a, content, title, novel, img, volume, seen, completed;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        path = this.sitePath(novelPath);
                        if (!path)
                            throw new Error("CClaw Translations: bad novel path ".concat(novelPath));
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.getHtml(this.site + path)];
                    case 1:
                        $ = _a.apply(void 0, [_b.sent()]);
                        content = $('.entry-content').first();
                        title = this.clean($('h1.entry-title').first().text());
                        novel = {
                            path: path,
                            name: title.replace(/\s*\(?\bToC\b\)?\s*$/i, '') || title,
                            chapters: [],
                        };
                        img = content.find('img').first();
                        if (img.length)
                            novel.cover = this.coverOf(img);
                        volume = '';
                        seen = new Set();
                        content.find('h2, h3, a').each(function (_, el) {
                            if (el.tagName !== 'a') {
                                var heading = _this.clean($(el).text());
                                if (/^(?:volume|vol\.?|book|part|arc)\b/i.test(heading)) {
                                    volume = heading;
                                }
                                return;
                            }
                            var href = _this.sitePath($(el).attr('href'));
                            var date = href && href.match(CHAPTER_PATH);
                            // Some entries are split over several anchors to the same post
                            // ("Epi" + "logue"), so name them after the whole line.
                            var line = $(el).closest('p');
                            var hrefs = new Set(line
                                .find('a')
                                .map(function (_, a) { return _this.sitePath($(a).attr('href')); })
                                .get());
                            var label = _this.clean((hrefs.size === 1 ? line : $(el)).text() || $(el).text());
                            if (!href || !date || !label || seen.has(href))
                                return;
                            seen.add(href);
                            novel.chapters.push({
                                name: volume ? "".concat(volume, " - ").concat(label) : label,
                                path: href,
                                releaseTime: "".concat(date[1], "-").concat(date[2], "-").concat(date[3]),
                                chapterNumber: novel.chapters.length + 1,
                            });
                        });
                        return [4 /*yield*/, this.isCompleted(path)];
                    case 2:
                        completed = _b.sent();
                        if (completed !== undefined) {
                            novel.status = completed ? novelStatus_1.NovelStatus.Completed : novelStatus_1.NovelStatus.Ongoing;
                        }
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    CClawTranslationsPlugin.prototype.isCompleted = function (path) {
        return __awaiter(this, void 0, void 0, function () {
            var done, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, this.listSection('completed', '/completed-projects/')];
                    case 1:
                        done = _b.sent();
                        return [2 /*return*/, done.some(function (novel) { return novel.path === path; })];
                    case 2:
                        _a = _b.sent();
                        return [2 /*return*/, undefined];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    CClawTranslationsPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var path, $, _a, content, html;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        path = this.sitePath(chapterPath);
                        if (!path)
                            throw new Error("CClaw Translations: bad chapter ".concat(chapterPath));
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.getHtml(this.site + path)];
                    case 1:
                        $ = _a.apply(void 0, [_c.sent()]);
                        content = $('.entry-content').first();
                        content
                            .find('script, style, .sharedaddy, #jp-post-flair, .jp-relatedposts, #wordads-inline-marker')
                            .remove();
                        html = (_b = content.html()) === null || _b === void 0 ? void 0 : _b.trim();
                        if (!html) {
                            throw new Error("CClaw Translations: no chapter text at ".concat(chapterPath));
                        }
                        return [2 /*return*/, html];
                }
            });
        });
    };
    return CClawTranslationsPlugin;
}());
exports.default = new CClawTranslationsPlugin();
