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
var cheerio_1 = require("cheerio");
// The blog moved from nyxtranslation.home.blog; older contents links still use
// the previous host, and the same paths are served from the current one.
var SITE_HOST = /^(?:(?:www\.)?nyx-translation\.com|nyxtranslation\.home\.blog)$/i;
// Menu pages that are indexes or site pages rather than novels.
var NON_NOVEL_PATHS = new Set([
    '/novel-list',
    '/jp-novel',
    '/kr-novel',
    '/active',
    '/completed',
    '/on-hold',
    '/dropped',
    '/patronage',
    '/contact',
]);
var SECTIONS = {
    '/active': 'active',
    '/completed': 'completed',
    '/on-hold': 'on-hold',
    '/dropped': 'dropped',
};
var SECTION_STATUS = {
    active: novelStatus_1.NovelStatus.Ongoing,
    completed: novelStatus_1.NovelStatus.Completed,
    'on-hold': novelStatus_1.NovelStatus.OnHiatus,
    dropped: novelStatus_1.NovelStatus.Cancelled,
};
// Chapters are dated posts, e.g. /2024/01/03/some-novel-chapter-30.
var CHAPTER_PATH = /^\/(\d{4})\/(\d{2})\/(\d{2})\/[^/]+$/;
// Chapter links such as "Part 2" or "Prologue" that only make sense together
// with the volume / chapter label printed before them in the contents.
var GENERIC_CHAPTER_NAME = /^(?:part\s*\d+|chapter\s*\d+|prologue|epilogue|afterword|illustrations?|interlude|extra)$/i;
var VOLUME_LABEL = /^(?:volume|vol\.?)\s*\d+\s*:?$/i;
var NAVIGATION_LINK = /^(?:<<|«)?\s*(?:previous|next|table of contents?)/i;
var PAGE_SIZE = 20;
var NyxTranslationPlugin = /** @class */ (function () {
    function NyxTranslationPlugin() {
        this.id = 'nyxtranslation';
        this.name = 'NyX Translation';
        this.icon = 'src/en/nyxtranslation/icon.png';
        this.site = 'https://nyx-translation.com';
        this.version = '1.0.1';
        this.filters = {
            section: {
                label: 'Status',
                value: 'all',
                options: [
                    { label: 'All', value: 'all' },
                    { label: 'Active', value: 'active' },
                    { label: 'Completed', value: 'completed' },
                    { label: 'On Hold', value: 'on-hold' },
                    { label: 'Dropped', value: 'dropped' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
        };
    }
    NyxTranslationPlugin.prototype.loadPage = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var response, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _b.sent();
                        if (!response.ok) {
                            throw new Error("NyX Translation: HTTP ".concat(response.status, "."));
                        }
                        _a = cheerio_1.load;
                        return [4 /*yield*/, response.text()];
                    case 2: return [2 /*return*/, _a.apply(void 0, [_b.sent()])];
                }
            });
        });
    };
    /** Site-relative path of an on-site link, or undefined for anything else. */
    NyxTranslationPlugin.prototype.pathOf = function (href) {
        if (!href)
            return undefined;
        try {
            var url = new URL(href, this.site);
            if (!SITE_HOST.test(url.hostname))
                return undefined;
            return url.pathname.replace(/\/+$/, '') || undefined;
        }
        catch (_a) {
            return undefined;
        }
    };
    /** The novels are the pages linked from the top menu, grouped by status. */
    NyxTranslationPlugin.prototype.novelList = function () {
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
                        $('#top-menu a').each(function (_, el) {
                            var anchor = $(el);
                            var path = _this.pathOf(anchor.attr('href'));
                            // Novel pages live at a single-segment address.
                            if (!path || path.split('/').length !== 2)
                                return;
                            if (NON_NOVEL_PATHS.has(path) || seen.has(path))
                                return;
                            var name = anchor.text().replace(/\s+/g, ' ').trim();
                            if (!name)
                                return;
                            seen.add(path);
                            var section;
                            anchor.parents('li').each(function (__, li) {
                                var parentPath = _this.pathOf($(li).children('a').first().attr('href'));
                                if (!section && parentPath)
                                    section = SECTIONS[parentPath];
                            });
                            novels.push({ name: name, path: path, section: section });
                        });
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    NyxTranslationPlugin.prototype.coverOf = function ($) {
        var src = $('.entry-content img').first().attr('src') || '';
        return src.startsWith('http') ? src : undefined;
    };
    NyxTranslationPlugin.prototype.toNovelItems = function (novels) {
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
                                            cover: $ ? this.coverOf($) : undefined,
                                        }];
                            }
                        });
                    }); }))];
            });
        });
    };
    NyxTranslationPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var wanted, novels;
            var _c;
            var filters = _b.filters;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        wanted = (_c = filters === null || filters === void 0 ? void 0 : filters.section) === null || _c === void 0 ? void 0 : _c.value;
                        return [4 /*yield*/, this.novelList()];
                    case 1:
                        novels = (_d.sent())
                            .filter(function (novel) { return !wanted || wanted === 'all' || novel.section === wanted; })
                            .slice((pageNo - 1) * PAGE_SIZE, pageNo * PAGE_SIZE);
                        return [2 /*return*/, this.toNovelItems(novels)];
                }
            });
        });
    };
    NyxTranslationPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, $, entries, entry, content, novel, chapters, seen, summary, volume, label, inDescription, inContents;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, Promise.all([
                            this.loadPage(this.resolveUrl(novelPath)),
                            this.novelList().catch(function () { return []; }),
                        ])];
                    case 1:
                        _a = _b.sent(), $ = _a[0], entries = _a[1];
                        entry = entries.find(function (item) { return item.path === novelPath; });
                        content = $('.entry-content').first();
                        content.find('script,style,noscript,.sharedaddy,#jp-post-flair').remove();
                        novel = {
                            path: novelPath,
                            name: (entry === null || entry === void 0 ? void 0 : entry.name) ||
                                $('h1.entry-title').first().text().replace(/\s+/g, ' ').trim(),
                            cover: this.coverOf($),
                            status: (entry === null || entry === void 0 ? void 0 : entry.section)
                                ? SECTION_STATUS[entry.section]
                                : novelStatus_1.NovelStatus.Unknown,
                        };
                        chapters = [];
                        seen = new Set();
                        summary = [];
                        volume = '';
                        label = '';
                        inDescription = false;
                        inContents = false;
                        content.find('p, h1, h2, h3, h4, h5, h6').each(function (_, el) {
                            var block = $(el);
                            // Nested blocks are visited on their own.
                            if (block.find('p, h1, h2, h3, h4, h5, h6').length)
                                return;
                            var text = block.text().replace(/\s+/g, ' ').trim();
                            var hasChapter = false;
                            block.find('a[href]').each(function (__, a) {
                                var anchor = $(a);
                                var path = _this.pathOf(anchor.attr('href'));
                                var linkText = anchor.text().replace(/\s+/g, ' ').trim();
                                if (!path || !linkText || !CHAPTER_PATH.test(path))
                                    return;
                                hasChapter = true;
                                if (seen.has(path))
                                    return;
                                seen.add(path);
                                var parts = [];
                                if (GENERIC_CHAPTER_NAME.test(linkText)) {
                                    // "Volume 2 Epilogue" already names its volume.
                                    if (volume && !label.toLowerCase().startsWith(volume.toLowerCase()))
                                        parts.push(volume);
                                    if (label)
                                        parts.push(label);
                                    if (!label.toLowerCase().includes(linkText.toLowerCase()))
                                        parts.push(linkText);
                                }
                                else {
                                    parts.push(linkText);
                                }
                                var _a = CHAPTER_PATH.exec(path), year = _a[1], month = _a[2], day = _a[3];
                                chapters.push({
                                    name: parts.join(' – '),
                                    path: path,
                                    releaseTime: "".concat(year, "-").concat(month, "-").concat(day),
                                });
                            });
                            if (hasChapter || !text)
                                return;
                            if (inContents) {
                                // Context printed between chapter links: volumes and chapter groups.
                                if (VOLUME_LABEL.test(text)) {
                                    volume = text.replace(/\s*:$/, '');
                                    label = '';
                                }
                                else if (text.length <= 80 && !/^you can read/i.test(text)) {
                                    label = text;
                                }
                                return;
                            }
                            // Everything before the first chapter is the novel's description.
                            if (/^(?:type|genre|author|artist)\s*:/i.test(text)) {
                                var html = block.html() || '';
                                var lines = html
                                    .split(/<br\s*\/?>/i)
                                    .map(function (line) {
                                    return (0, cheerio_1.load)("<p>".concat(line, "</p>"))('p')
                                        .text()
                                        .replace(/\s+/g, ' ')
                                        .trim();
                                });
                                for (var _i = 0, lines_1 = lines; _i < lines_1.length; _i++) {
                                    var line = lines_1[_i];
                                    var field = /^(type|genre|author|artist)\s*:\s*(.+)$/i.exec(line);
                                    if (!field)
                                        continue;
                                    var key = field[1].toLowerCase();
                                    if (key === 'genre')
                                        novel.genres = field[2]
                                            .split(',')
                                            .map(function (genre) { return genre.trim(); })
                                            .filter(Boolean)
                                            .join(',');
                                    else if (key === 'author')
                                        novel.author = field[2].trim();
                                    else if (key === 'artist' && field[2].trim())
                                        novel.artist = field[2].trim();
                                }
                                return;
                            }
                            if (/^description$/i.test(text)) {
                                inDescription = true;
                                return;
                            }
                            if (/^(?:alternative names?|table of contents?)/i.test(text)) {
                                inDescription = false;
                                inContents = /^table of contents?/i.test(text);
                                return;
                            }
                            if (inDescription)
                                summary.push(text);
                        });
                        novel.chapters = chapters;
                        novel.summary = summary.join('\n\n') || undefined;
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    NyxTranslationPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, content, chapter;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.loadPage(this.resolveUrl(chapterPath))];
                    case 1:
                        $ = _a.sent();
                        content = $('.entry-content').first();
                        content
                            .find('script,style,iframe,noscript,form,.sharedaddy,#jp-post-flair,.wp-block-spacer,#wordads-inline-marker')
                            .remove();
                        // "<< Previous | Table of Content | Next >>" line at the end.
                        content.find('p').each(function (_, el) {
                            var paragraph = $(el);
                            var links = paragraph.find('a');
                            if (links.length &&
                                links
                                    .toArray()
                                    .every(function (a) {
                                    return NAVIGATION_LINK.test($(a).text().replace(/\s+/g, ' ').trim());
                                })) {
                                paragraph.remove();
                            }
                            else if (!paragraph.text().trim() && !paragraph.find('img').length) {
                                paragraph.remove();
                            }
                        });
                        chapter = content.html() || '';
                        if (!content.find('img').length && content.text().trim().length < 200)
                            throw new Error('NyX Translation: no readable chapter text found.');
                        return [2 /*return*/, chapter];
                }
            });
        });
    };
    NyxTranslationPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var terms, novels;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        terms = searchTerm.toLowerCase().split(/\s+/).filter(Boolean);
                        if (!terms.length)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, this.novelList()];
                    case 1:
                        novels = (_a.sent()).filter(function (novel) {
                            return terms.every(function (term) { return novel.name.toLowerCase().includes(term); });
                        });
                        return [2 /*return*/, this.toNovelItems(novels.slice((pageNo - 1) * PAGE_SIZE, pageNo * PAGE_SIZE))];
                }
            });
        });
    };
    NyxTranslationPlugin.prototype.resolveUrl = function (path) {
        var url = new URL(path, this.site);
        if (!SITE_HOST.test(url.hostname))
            throw new Error('NyX Translation: invalid page address.');
        return "".concat(this.site).concat(url.pathname).concat(url.search);
    };
    return NyxTranslationPlugin;
}());
exports.default = new NyxTranslationPlugin();
