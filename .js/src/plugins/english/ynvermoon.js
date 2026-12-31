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
var cheerio_1 = require("cheerio");
var HOST = 'ynvermoon.wordpress.com';
// Menu entries that are not novels.
var NON_NOVEL_PATHS = new Set(['/fanart', '/contents', '/about', '/contact']);
var YnverMoonPlugin = /** @class */ (function () {
    function YnverMoonPlugin() {
        this.id = 'ynvermoon';
        this.name = 'Ynver Moon';
        this.icon = 'src/en/ynvermoon/icon.png';
        this.site = "https://".concat(HOST);
        this.version = '1.0.1';
        this.filters = undefined;
    }
    YnverMoonPlugin.prototype.loadPage = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var response, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _b.sent();
                        if (!response.ok) {
                            throw new Error("Ynver Moon: HTTP ".concat(response.status, "."));
                        }
                        _a = cheerio_1.load;
                        return [4 /*yield*/, response.text()];
                    case 2: return [2 /*return*/, _a.apply(void 0, [_b.sent()])];
                }
            });
        });
    };
    /** Returns the on-site path of a link, or undefined for external links. */
    YnverMoonPlugin.prototype.pathOf = function (href) {
        try {
            var url = new URL(href, this.site);
            if (url.hostname !== HOST)
                return undefined;
            return url.pathname.replace(/\/+$/, '') || undefined;
        }
        catch (_a) {
            return undefined;
        }
    };
    /** The site's novels are the table-of-contents pages in its top menu. */
    YnverMoonPlugin.prototype.novelList = function () {
        return __awaiter(this, void 0, void 0, function () {
            var $, novels, seen;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.loadPage(this.site)];
                    case 1:
                        $ = _a.sent();
                        novels = [];
                        seen = new Set();
                        $('#primary-menu a').each(function (_, el) {
                            var anchor = $(el);
                            var path = _this.pathOf(anchor.attr('href') || '');
                            // Novel pages live at a single-segment address, e.g. /sore-itadakimasu.
                            if (!path || path.split('/').length !== 2)
                                return;
                            if (NON_NOVEL_PATHS.has(path) || seen.has(path))
                                return;
                            var name = anchor.text().replace(/\s+/g, ' ').trim();
                            if (!name)
                                return;
                            seen.add(path);
                            novels.push({ name: name, path: path });
                        });
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    YnverMoonPlugin.prototype.coverOf = function (content) {
        var src = content.find('img').first().attr('src') || '';
        return src.startsWith('http') ? src.replace(/\?.*$/, '') : undefined;
    };
    YnverMoonPlugin.prototype.toNovelItems = function (novels) {
        return __awaiter(this, void 0, void 0, function () {
            var _this = this;
            return __generator(this, function (_a) {
                return [2 /*return*/, Promise.all(novels.map(function (novel) { return __awaiter(_this, void 0, void 0, function () {
                        var $;
                        return __generator(this, function (_a) {
                            switch (_a.label) {
                                case 0: return [4 /*yield*/, this.loadPage(this.resolveUrl(novel.path)).catch(function () { return undefined; })];
                                case 1:
                                    $ = _a.sent();
                                    return [2 /*return*/, {
                                            name: novel.name,
                                            path: novel.path,
                                            cover: $ ? this.coverOf($('.entry-content').first()) : undefined,
                                        }];
                            }
                        });
                    }); }))];
            });
        });
    };
    YnverMoonPlugin.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        // The whole catalogue is a handful of pages, so there is only one page.
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        _a = this.toNovelItems;
                        return [4 /*yield*/, this.novelList()];
                    case 1: return [2 /*return*/, _a.apply(this, [_b.sent()])];
                }
            });
        });
    };
    YnverMoonPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, $, entries, entry, content, chapters, chapterPaths, novel, summary, inSynopsis;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, Promise.all([
                            this.loadPage(this.resolveUrl(novelPath)),
                            this.novelList(),
                        ])];
                    case 1:
                        _a = _b.sent(), $ = _a[0], entries = _a[1];
                        entry = entries.find(function (item) { return item.path === novelPath; });
                        content = $('.entry-content').first();
                        content.find('script,style,noscript,#jp-post-flair,.sharedaddy').remove();
                        chapters = [];
                        chapterPaths = new Set();
                        content.find('a').each(function (_, el) {
                            var anchor = $(el);
                            var path = _this.pathOf(anchor.attr('href') || '');
                            var label = anchor.text().replace(/\s+/g, ' ').trim();
                            if (!path || !label || chapterPaths.has(path) || path === novelPath)
                                return;
                            var dated = /^\/(\d{4})\/(\d{2})\/(\d{2})\/[^/]+$/.exec(path);
                            if (!dated)
                                return;
                            chapterPaths.add(path);
                            chapters.push({
                                name: /^\d+$/.test(label) ? "Chapter ".concat(label) : label,
                                path: path,
                                releaseTime: new Date(Date.UTC(Number(dated[1]), Number(dated[2]) - 1, Number(dated[3]))).toISOString(),
                            });
                        });
                        chapters.forEach(function (chapter, index) {
                            var numbered = /^Chapter\s*(\d+(?:\.\d+)?)\b/i.exec(chapter.name);
                            chapter.chapterNumber = numbered ? Number(numbered[1]) : index + 1;
                        });
                        novel = {
                            path: novelPath,
                            name: (entry === null || entry === void 0 ? void 0 : entry.name) ||
                                $('.entry-title').first().text().replace(/\s+/g, ' ').trim(),
                            cover: this.coverOf(content),
                            chapters: chapters,
                        };
                        summary = [];
                        inSynopsis = false;
                        content.children().each(function (_, el) {
                            var node = $(el);
                            if (node.is('hr')) {
                                if (inSynopsis && summary.length)
                                    inSynopsis = false;
                                return;
                            }
                            var text = node.text().replace(/\s+/g, ' ').trim();
                            var author = /^Author:\s*(.+)$/i.exec(text);
                            if (author && !novel.author) {
                                novel.author = author[1].trim();
                                return;
                            }
                            if (/^Synopsis:?$/i.test(text)) {
                                inSynopsis = true;
                                return;
                            }
                            if (inSynopsis && text)
                                summary.push(text.replace(/^Synopsis:\s*/i, ''));
                        });
                        novel.summary = summary.join('\n\n') || undefined;
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    YnverMoonPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, content, chapter;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.loadPage(this.resolveUrl(chapterPath))];
                    case 1:
                        $ = _a.sent();
                        content = $('.entry-content').first();
                        content
                            .find('script,style,iframe,noscript,form,#jp-post-flair,.sharedaddy,.wpcnt,[id^="more-"]')
                            .remove();
                        content.find('p').each(function (_, el) {
                            var paragraph = $(el);
                            if (!paragraph.text().trim() && !paragraph.find('img').length)
                                paragraph.remove();
                        });
                        chapter = content.html() || '';
                        if (!content.find('img').length && content.text().trim().length < 200)
                            throw new Error('Ynver Moon: no readable chapter text found.');
                        return [2 /*return*/, chapter.trim()];
                }
            });
        });
    };
    YnverMoonPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var terms, novels;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        terms = searchTerm.toLowerCase().split(/\s+/).filter(Boolean);
                        if (!terms.length)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, this.novelList()];
                    case 1:
                        novels = (_a.sent()).filter(function (novel) {
                            return terms.every(function (term) { return novel.name.toLowerCase().includes(term); });
                        });
                        return [2 /*return*/, this.toNovelItems(novels)];
                }
            });
        });
    };
    YnverMoonPlugin.prototype.resolveUrl = function (path) {
        var url = new URL(path, this.site);
        if (url.hostname !== HOST)
            throw new Error('Ynver Moon: invalid address.');
        return "".concat(this.site).concat(url.pathname).concat(url.search);
    };
    return YnverMoonPlugin;
}());
exports.default = new YnverMoonPlugin();
