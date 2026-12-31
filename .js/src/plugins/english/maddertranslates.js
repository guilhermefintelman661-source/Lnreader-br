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
var cheerio_1 = require("cheerio");
var HOST = 'maddertranslates.com';
var SERIES_PATH = '/wn';
var AUTHOR_LINE = /^(?:作者|作家\(Author\)|Author)\s*[：:]\s*(.+)$/i;
var NAV_LINKS = /^(?:<<\s*BACK|NEXT\s*>>|TOC|\s)+$/i;
var SKIP_SUMMARY_LINE = /^(?:原作|Original Work|Light Novel|Support the Author|Amazon$|Booklive$|Bookwalker$)/i;
var MadderTranslates = /** @class */ (function () {
    function MadderTranslates() {
        this.id = 'maddertranslates';
        this.name = 'Madder Translates';
        this.icon = 'src/en/maddertranslates/icon.png';
        this.site = "https://www.".concat(HOST);
        this.version = '1.0.1';
        this.filters = undefined;
    }
    MadderTranslates.prototype.loadPage = function (path) {
        return __awaiter(this, void 0, void 0, function () {
            var response, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(this.resolveUrl(path))];
                    case 1:
                        response = _b.sent();
                        if (!response.ok) {
                            throw new Error("Madder Translates: HTTP ".concat(response.status, "."));
                        }
                        _a = cheerio_1.load;
                        return [4 /*yield*/, response.text()];
                    case 2: return [2 /*return*/, _a.apply(void 0, [_b.sent()])];
                }
            });
        });
    };
    /** Normalizes a link into a path without host or trailing slash. */
    MadderTranslates.prototype.pathOf = function (href) {
        try {
            var url = new URL(href, this.site);
            if (url.hostname.replace(/^www\./, '') !== HOST)
                return undefined;
            return url.pathname.replace(/\/+$/, '') || undefined;
        }
        catch (_a) {
            return undefined;
        }
    };
    /** The "Web Novel" page links every series under an Ongoing/Hiatus heading. */
    MadderTranslates.prototype.novelList = function () {
        return __awaiter(this, void 0, void 0, function () {
            var $, novels, seen, status;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.loadPage(SERIES_PATH)];
                    case 1:
                        $ = _a.sent();
                        novels = [];
                        seen = new Set();
                        status = novelStatus_1.NovelStatus.Ongoing;
                        $('.td-page-content')
                            .first()
                            .children()
                            .each(function (_, el) {
                            var block = $(el);
                            var heading = block.children('strong').first().text();
                            if (/hiatus/i.test(heading))
                                status = novelStatus_1.NovelStatus.OnHiatus;
                            else if (/ongoing/i.test(heading))
                                status = novelStatus_1.NovelStatus.Ongoing;
                            else if (/completed?/i.test(heading))
                                status = novelStatus_1.NovelStatus.Completed;
                            block.find('a[href]').each(function (__, a) {
                                var anchor = $(a);
                                var path = _this.pathOf(anchor.attr('href') || '');
                                // Series pages sit at /wnNN; chapters are one level deeper.
                                if (!path || !/^\/wn\d+$/i.test(path) || seen.has(path))
                                    return;
                                // The link text is "・English title<br>「romaji」<br>「Japanese」".
                                var name = anchor
                                    .clone()
                                    .find('br')
                                    .replaceWith('\n')
                                    .end()
                                    .text()
                                    .split('\n')[0]
                                    .replace(/^[・\s]+/, '')
                                    .trim();
                                if (!name)
                                    return;
                                seen.add(path);
                                novels.push({ name: name, path: path, status: status });
                            });
                        });
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    MadderTranslates.prototype.toNovelItems = function (novels) {
        // The site publishes no cover art for its series.
        return novels.map(function (novel) { return ({
            name: novel.name,
            path: novel.path,
        }); });
    };
    MadderTranslates.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        // The whole catalogue is a single short page.
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        _a = this.toNovelItems;
                        return [4 /*yield*/, this.novelList()];
                    case 1: return [2 /*return*/, _a.apply(this, [_b.sent()])];
                }
            });
        });
    };
    MadderTranslates.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, $, entries, entry, content, chapters, seen, chapterPrefix, novel, summary, intro;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, Promise.all([
                            this.loadPage(novelPath),
                            // The catalogue only supplies the title and status, which have fallbacks.
                            this.novelList().catch(function () { return []; }),
                        ])];
                    case 1:
                        _a = _b.sent(), $ = _a[0], entries = _a[1];
                        entry = entries.find(function (item) { return item.path === novelPath; });
                        content = $('.td-page-content').first();
                        content.find('script,style,noscript,.code-block').remove();
                        chapters = [];
                        seen = new Set();
                        chapterPrefix = new RegExp("^".concat(novelPath, "/c[^/]+$"), 'i');
                        content.find('a[href]').each(function (_, el) {
                            var anchor = $(el);
                            var path = _this.pathOf(anchor.attr('href') || '');
                            var name = anchor.text().replace(/\s+/g, ' ').trim();
                            if (!path || !name || seen.has(path) || !chapterPrefix.test(path))
                                return;
                            seen.add(path);
                            chapters.push({ name: name, path: path });
                        });
                        novel = {
                            path: novelPath,
                            name: (entry === null || entry === void 0 ? void 0 : entry.name) ||
                                $('h1.entry-title').first().text().replace(/\s+/g, ' ').trim(),
                            chapters: chapters,
                            status: (entry === null || entry === void 0 ? void 0 : entry.status) || novelStatus_1.NovelStatus.Unknown,
                        };
                        summary = [];
                        intro = content.children().first().nextUntil('hr').addBack();
                        intro.each(function (_, el) {
                            var block = $(el);
                            if (!block.is('p'))
                                return;
                            block.find('br').replaceWith('\n');
                            var text = block
                                .text()
                                .split('\n')
                                .map(function (line) { return line.replace(/\s+/g, ' ').trim(); })
                                .filter(Boolean);
                            var joined = text.join('\n');
                            if (!joined)
                                return;
                            var author = AUTHOR_LINE.exec(joined);
                            if (author) {
                                novel.author = author[1].trim();
                                return;
                            }
                            if (SKIP_SUMMARY_LINE.test(joined))
                                return;
                            summary.push(joined);
                        });
                        novel.summary = summary.join('\n\n') || undefined;
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    MadderTranslates.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, content;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.loadPage(chapterPath)];
                    case 1:
                        $ = _a.sent();
                        content = $('.td-page-content').first();
                        content
                            .find('script,style,iframe,noscript,form,ins,.code-block,#disqus_thread,.td-post-sharing')
                            .remove();
                        content.find('p').each(function (_, el) {
                            var paragraph = $(el);
                            var text = paragraph.text().replace(/\s+/g, ' ').trim();
                            // Drop empty paragraphs and the closing "<<BACK NEXT>> TOC" link row.
                            if ((!text && !paragraph.find('img').length) || NAV_LINKS.test(text))
                                paragraph.remove();
                        });
                        // Lazy-loaded images keep their real address in data-lazy-src.
                        content.find('img[data-lazy-src]').each(function (_, el) {
                            $(el).attr('src', $(el).attr('data-lazy-src') || '');
                        });
                        if (!content.find('img').length && content.text().trim().length < 200)
                            throw new Error('Madder Translates: no readable chapter text found.');
                        return [2 /*return*/, content.html() || ''];
                }
            });
        });
    };
    MadderTranslates.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var terms, novels;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        terms = searchTerm.toLowerCase().split(/\s+/).filter(Boolean);
                        if (!terms.length || pageNo > 1)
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
    MadderTranslates.prototype.resolveUrl = function (path) {
        var url = new URL(path, this.site);
        if (url.hostname.replace(/^www\./, '') !== HOST)
            throw new Error('Madder Translates: invalid page address.');
        return "".concat(this.site).concat(url.pathname).concat(url.search);
    };
    return MadderTranslates;
}());
exports.default = new MadderTranslates();
