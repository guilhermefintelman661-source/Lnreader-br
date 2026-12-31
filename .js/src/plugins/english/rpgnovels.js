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
// The site moved from rpgnoob.wordpress.com; older table-of-contents entries
// still link to the previous address.
var SITE_HOSTS = /^(?:www\.)?(?:rpgnovels\.com|rpgnoob\.wordpress\.com)$/i;
var PROJECT_MENU_ITEMS = /^(active|completed) projects$/i;
// Navigation, support and separator blocks around the chapter text.
var CHAPTER_NAVIGATION = /^[\s|]*(?:(?:previous|prev|next)(?:\s+chapter)?|toc|table of contents)(?:[\s|]+(?:(?:previous|prev|next)(?:\s+chapter)?|toc|table of contents))*[\s|]*$/i;
var SUPPORT_NOTE = /^please consider supporting me/i;
var AUTHOR_LINE = /^author\s*:\s*(.+)$/i;
var SKIPPED_SUMMARY_LINE = /^(?:illustrators?\s*:|volume\s+\d+)/i;
var clean = function (text) { return text.replace(/\s+/g, ' ').trim(); };
var RpgNovelsPlugin = /** @class */ (function () {
    function RpgNovelsPlugin() {
        this.id = 'rpgnovels';
        this.name = 'RPGNovels';
        this.icon = 'src/en/rpgnovels/icon.png';
        this.site = 'https://rpgnovels.com';
        this.version = '1.0.1';
        this.filters = {
            status: {
                label: 'Projects',
                value: 'all',
                options: [
                    { label: 'All', value: 'all' },
                    { label: 'Active', value: 'active' },
                    { label: 'Completed', value: 'completed' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
        };
    }
    RpgNovelsPlugin.prototype.loadPage = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var response, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _b.sent();
                        if (!response.ok) {
                            throw new Error("RPGNovels: HTTP ".concat(response.status, "."));
                        }
                        _a = cheerio_1.load;
                        return [4 /*yield*/, response.text()];
                    case 2: return [2 /*return*/, _a.apply(void 0, [_b.sent()])];
                }
            });
        });
    };
    RpgNovelsPlugin.prototype.pathOf = function (href) {
        try {
            var url = new URL(href, this.site);
            if (!SITE_HOSTS.test(url.hostname))
                return undefined;
            return url.pathname.replace(/\/+$/, '') || undefined;
        }
        catch (_a) {
            return undefined;
        }
    };
    /** The novels are the pages listed under the site's two project menus. */
    RpgNovelsPlugin.prototype.novelList = function () {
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
                        $('nav li').each(function (_, item) {
                            var menu = $(item);
                            var heading = clean(menu.children('a').first().text());
                            var group = PROJECT_MENU_ITEMS.exec(heading);
                            if (!group)
                                return;
                            menu.find('ul a').each(function (__, el) {
                                var anchor = $(el);
                                var path = _this.pathOf(anchor.attr('href') || '');
                                var name = clean(anchor.text());
                                if (!path || !name || seen.has(path))
                                    return;
                                seen.add(path);
                                novels.push({
                                    name: name,
                                    path: path,
                                    completed: group[1].toLowerCase() === 'completed',
                                });
                            });
                        });
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    RpgNovelsPlugin.prototype.toNovelItems = function (novels) {
        return novels.map(function (novel) { return ({
            name: novel.name,
            path: novel.path,
        }); });
    };
    RpgNovelsPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var status, novels;
            var _c;
            var filters = _b.filters;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        // The whole catalogue is a handful of novels on a single page.
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        status = ((_c = filters === null || filters === void 0 ? void 0 : filters.status) === null || _c === void 0 ? void 0 : _c.value) || 'all';
                        return [4 /*yield*/, this.novelList()];
                    case 1:
                        novels = (_d.sent()).filter(function (novel) { return status === 'all' || (status === 'completed') === novel.completed; });
                        return [2 /*return*/, this.toNovelItems(novels)];
                }
            });
        });
    };
    RpgNovelsPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, $, entries, normalizedPath, entry, content, novelPaths, chapters, seen, novel, firstList, summary;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, Promise.all([
                            this.loadPage(this.resolveUrl(novelPath)),
                            this.novelList().catch(function () { return []; }),
                        ])];
                    case 1:
                        _a = _b.sent(), $ = _a[0], entries = _a[1];
                        normalizedPath = novelPath.replace(/\/+$/, '');
                        entry = entries.find(function (item) { return item.path === normalizedPath; });
                        content = $('.entry-content').first();
                        // Reader comments live inside the entry content and may link elsewhere.
                        content
                            .find('script,style,noscript,form,.wp-block-spacer,#comments,.wp-block-comments,#respond')
                            .remove();
                        novelPaths = new Set(entries.map(function (item) { return item.path; }));
                        chapters = [];
                        seen = new Set();
                        content.find('li a').each(function (_, el) {
                            var anchor = $(el);
                            var href = anchor.attr('href') || '';
                            var path = _this.pathOf(href);
                            var name = clean(anchor.text());
                            if (!path || !name || seen.has(path))
                                return;
                            // Chapters are single-segment pages; skip comment and project links.
                            if (path.split('/').length !== 2 || /[?#]/.test(href))
                                return;
                            if (path === normalizedPath || novelPaths.has(path))
                                return;
                            seen.add(path);
                            chapters.push({ name: name, path: path });
                        });
                        novel = {
                            path: normalizedPath,
                            name: clean($('.wp-block-post-title').first().text()) ||
                                (entry === null || entry === void 0 ? void 0 : entry.name) ||
                                'Untitled',
                            chapters: chapters,
                        };
                        if (entry) {
                            novel.status = entry.completed
                                ? novelStatus_1.NovelStatus.Completed
                                : novelStatus_1.NovelStatus.Ongoing;
                        }
                        firstList = content.find('ul').first().get(0);
                        summary = [];
                        content.find('h1, h2, h3, h4, p, ul').each(function (_, el) {
                            if (el === firstList)
                                return false;
                            if (el.tagName === 'ul')
                                return;
                            var paragraph = $(el);
                            paragraph.find('br').replaceWith(' ');
                            var text = clean(paragraph.text());
                            if (!text)
                                return;
                            var author = AUTHOR_LINE.exec(text);
                            if (author) {
                                novel.author = author[1].trim();
                                return;
                            }
                            // Only paragraphs are description text; headings carry titles.
                            if (el.tagName !== 'p' || SKIPPED_SUMMARY_LINE.test(text))
                                return;
                            // Original-title lines consist of nothing but a link to the raw.
                            var linkText = clean(paragraph.find('a').text());
                            if (linkText && linkText === text)
                                return;
                            summary.push(text);
                        });
                        novel.summary = summary.join('\n\n') || undefined;
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    RpgNovelsPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, content, chapter;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, this.loadPage(this.resolveUrl(chapterPath))];
                    case 1:
                        $ = _b.sent();
                        content = $('.entry-content').first();
                        content
                            .find('script,style,iframe,noscript,form,hr,.wp-block-spacer,.sharedaddy,#jp-post-flair,#comments,.wp-block-comments,#wordads-inline-marker')
                            .remove();
                        content.find('p, div').each(function (_, el) {
                            var block = $(el);
                            var text = clean(block.text());
                            if (block.find('img').length)
                                return;
                            if (!text ||
                                CHAPTER_NAVIGATION.test(text) ||
                                (SUPPORT_NOTE.test(text) && text.length < 400)) {
                                block.remove();
                            }
                        });
                        chapter = ((_a = content.html()) === null || _a === void 0 ? void 0 : _a.trim()) || '';
                        if (!content.find('img').length && clean(content.text()).length < 200)
                            throw new Error('RPGNovels: no readable chapter text found.');
                        return [2 /*return*/, chapter];
                }
            });
        });
    };
    RpgNovelsPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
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
    RpgNovelsPlugin.prototype.resolveUrl = function (path) {
        var url = new URL(path, this.site);
        if (!SITE_HOSTS.test(url.hostname))
            throw new Error('RPGNovels: invalid page address.');
        var pathname = url.pathname.endsWith('/')
            ? url.pathname
            : "".concat(url.pathname, "/");
        return "".concat(this.site).concat(pathname).concat(url.search);
    };
    return RpgNovelsPlugin;
}());
exports.default = new RpgNovelsPlugin();
