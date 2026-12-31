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
/** Chapters live directly under the site root, e.g. `/tcf-chapter-12/`. */
var CHAPTER_PATH = /^\/[^/]+\/$/;
/** Menu entries that are never a novel: bookmarks, info pages and the shop. */
var NOT_A_NOVEL = /^\/(?:mybookmarks|information|eap-merchandise-store|recruitment|wp-login\.php)(?:\/|$)|^\/originals\/$/i;
/** Previous / Index / Next navigation words at the end of a chapter. */
var NAV_WORDS = /(previous|next|index|toc|chapter)/gi;
/** Info lines on a novel page that are not part of the synopsis. */
var META_LINE = /^(author|translator|editor|artist|release rate|estimated chapter dates?|series logo|tcf subscriptions)\b/i;
/**
 * EatApplePies (eatapplepies.com) is a small WordPress fan-translation site
 * of Korean novels plus a few original works:
 *
 * - Every novel has a page linked from the main menu, with a cover, an
 *   optional synopsis and a "Table of Contents" link (several for a
 *   multi-volume series).
 * - A table-of-contents page is a hand-written list of links to chapter pages
 *   (`/<prefix>-<number>/`), often grouped in collapsible `<details>` blocks.
 * - Chapters keep their text in `.entry-content`, followed by an
 *   Index / Next Chapter line and a bookmark widget.
 * - The site only offers WordPress's own search, which finds chapter posts
 *   rather than novels, so searching filters the small menu catalogue by name.
 */
var EatApplePiesPlugin = /** @class */ (function () {
    function EatApplePiesPlugin() {
        var _this = this;
        this.id = 'eatapplepies';
        this.name = 'EatApplePies';
        this.icon = 'src/en/eatapplepies/icon.png';
        this.site = 'https://eatapplepies.com';
        this.version = '1.0.1';
        this.filters = undefined;
        this.resolveUrl = function (path) { return _this.site + _this.toPath(path); };
        this.toNovelItem = function (novel) { return ({
            name: novel.name,
            path: novel.path,
            cover: novel.cover,
        }); };
    }
    EatApplePiesPlugin.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var catalogue;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        // Every novel is linked from the main menu; there is no paginated browse.
                        if (pageNo > 1) {
                            return [2 /*return*/, []];
                        }
                        return [4 /*yield*/, this.fetchCatalogue()];
                    case 1:
                        catalogue = _a.sent();
                        return [2 /*return*/, catalogue.map(this.toNovelItem)];
                }
            });
        });
    };
    EatApplePiesPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var path, $, page, chapters, novel, author, summary;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        path = this.toPath(novelPath);
                        return [4 /*yield*/, this.loadPage(path)];
                    case 1:
                        $ = _a.sent();
                        page = this.toNovelPage(path, $);
                        return [4 /*yield*/, this.novelChapters($)];
                    case 2:
                        chapters = _a.sent();
                        if (chapters.length === 0) {
                            throw new Error("EatApplePies: no chapters listed at ".concat(path));
                        }
                        novel = {
                            path: path,
                            name: page.name,
                            cover: page.cover,
                            chapters: chapters,
                        };
                        author = this.novelMeta($, 'author');
                        if (author) {
                            novel.author = author;
                        }
                        summary = this.novelSummary($);
                        if (summary) {
                            novel.summary = summary;
                        }
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    EatApplePiesPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var path, $, _a, content;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        path = this.toPath(chapterPath);
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.fetchHtml(this.site + path)];
                    case 1:
                        $ = _a.apply(void 0, [_b.sent()]);
                        content = this.entryContent($);
                        if (content.length === 0) {
                            throw new Error("EatApplePies: no chapter text at ".concat(path));
                        }
                        content.find('script, style, .entry-meta, .sharedaddy').remove();
                        // Bookmark widget with a hidden login form.
                        content.find('[class*="cbxwpbkmark"]').remove();
                        // Drop the "Previous | Index | Next Chapter" line, which holds nothing but
                        // those words and their links.
                        content.find('h3, p').each(function (_, el) {
                            var element = $(el);
                            if (element.find('a[href]').length > 0 &&
                                element
                                    .text()
                                    .replace(NAV_WORDS, '')
                                    .replace(/[|<>\s]/g, '') === '') {
                                element.remove();
                            }
                        });
                        // An empty wrapper (or one holding only the removed widgets) is not a chapter.
                        if (content.text().trim() === '' && content.find('img').length === 0) {
                            throw new Error("EatApplePies: no chapter text at ".concat(path));
                        }
                        return [2 /*return*/, content.html() || ''];
                }
            });
        });
    };
    EatApplePiesPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var term, catalogue;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (pageNo > 1) {
                            return [2 /*return*/, []];
                        }
                        term = searchTerm.trim().toLowerCase();
                        return [4 /*yield*/, this.fetchCatalogue()];
                    case 1:
                        catalogue = _a.sent();
                        return [2 /*return*/, catalogue
                                .filter(function (novel) { return novel.name.toLowerCase().indexOf(term) !== -1; })
                                .map(this.toNovelItem)];
                }
            });
        });
    };
    /** Novels are the menu pages that link to a table of contents. */
    EatApplePiesPlugin.prototype.fetchCatalogue = function () {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a, paths, pages, failures, _i, paths_1, path, novelPage, error_1;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.fetchHtml(this.site + '/')];
                    case 1:
                        $ = _a.apply(void 0, [_b.sent()]);
                        paths = [];
                        // Top-level menu entries plus the series nested under "Originals".
                        $('.menu > li > a, .menu a[href*="/originals/"]').each(function (_, el) {
                            var path = _this.toPath($(el).attr('href') || '');
                            if (path.charAt(0) === '/' &&
                                path !== '/' &&
                                !NOT_A_NOVEL.test(path) &&
                                paths.indexOf(path) === -1) {
                                paths.push(path);
                            }
                        });
                        pages = [];
                        failures = 0;
                        _i = 0, paths_1 = paths;
                        _b.label = 2;
                    case 2:
                        if (!(_i < paths_1.length)) return [3 /*break*/, 7];
                        path = paths_1[_i];
                        _b.label = 3;
                    case 3:
                        _b.trys.push([3, 5, , 6]);
                        return [4 /*yield*/, this.loadPage(path)];
                    case 4:
                        novelPage = _b.sent();
                        if (this.tocLinks(novelPage).length > 0) {
                            pages.push(this.toNovelPage(path, novelPage));
                        }
                        return [3 /*break*/, 6];
                    case 5:
                        error_1 = _b.sent();
                        failures += 1;
                        return [3 /*break*/, 6];
                    case 6:
                        _i++;
                        return [3 /*break*/, 2];
                    case 7:
                        if (pages.length === 0 && failures > 0) {
                            throw new Error('EatApplePies: could not load any novel page');
                        }
                        return [2 /*return*/, pages];
                }
            });
        });
    };
    EatApplePiesPlugin.prototype.loadPage = function (path) {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.fetchHtml(this.site + path)];
                    case 1:
                        $ = _a.apply(void 0, [_b.sent()]);
                        $('script, style, [class*="cbxwpbkmark"]').remove();
                        return [2 /*return*/, $];
                }
            });
        });
    };
    EatApplePiesPlugin.prototype.toNovelPage = function (path, $) {
        var name = this.normalizeText($('h1.entry-title').first().text());
        // The first picture in the page content is the cover (or series logo).
        var image = this.entryContent($).find('img[src]').first().attr('src');
        return {
            path: path,
            name: name,
            cover: image && image.indexOf(this.site) === 0 ? image : undefined,
        };
    };
    /** Links to the table(s) of contents; one per volume for a series. */
    EatApplePiesPlugin.prototype.tocLinks = function ($) {
        var _this = this;
        var links = [];
        this.entryContent($)
            .find('a[href]')
            .each(function (_, el) {
            var label = _this.normalizeText($(el).text());
            if (!/table of contents/i.test(label)) {
                return;
            }
            var path = _this.toPath($(el).attr('href') || '');
            if (path.charAt(0) === '/' && links.every(function (link) { return link.path !== path; })) {
                links.push({ path: path, label: label });
            }
        });
        return links;
    };
    /** Chapters of every table of contents, in site order. */
    EatApplePiesPlugin.prototype.novelChapters = function ($) {
        return __awaiter(this, void 0, void 0, function () {
            var tocs, chapters, seen, _loop_1, this_1, _i, tocs_1, toc;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        tocs = this.tocLinks($);
                        chapters = [];
                        seen = {};
                        _loop_1 = function (toc) {
                            var volume, tocPage;
                            return __generator(this, function (_b) {
                                switch (_b.label) {
                                    case 0:
                                        volume = tocs.length > 1 ? (toc.label.match(/^volume\s*\d+/i) || [''])[0] : '';
                                        return [4 /*yield*/, this_1.loadPage(toc.path)];
                                    case 1:
                                        tocPage = _b.sent();
                                        this_1.entryContent(tocPage)
                                            .find('a[href]')
                                            .each(function (_, el) {
                                            var link = tocPage(el);
                                            var path = _this.toPath(link.attr('href') || '');
                                            if (!CHAPTER_PATH.test(path) ||
                                                NOT_A_NOVEL.test(path) ||
                                                seen[path]) {
                                                return;
                                            }
                                            seen[path] = true;
                                            var label = _this.normalizeText(link.text()).replace(/^[-–—\s]+/, '');
                                            if (!label || /^chapter\s*\d*\s*:?$/i.test(label)) {
                                                var number = path.match(/(\d+)\/$/);
                                                label = number ? "Chapter ".concat(number[1]) : label || path;
                                            }
                                            chapters.push({
                                                name: volume ? "".concat(volume, " - ").concat(label) : label,
                                                path: path,
                                                chapterNumber: chapters.length + 1,
                                            });
                                        });
                                        return [2 /*return*/];
                                }
                            });
                        };
                        this_1 = this;
                        _i = 0, tocs_1 = tocs;
                        _a.label = 1;
                    case 1:
                        if (!(_i < tocs_1.length)) return [3 /*break*/, 4];
                        toc = tocs_1[_i];
                        return [5 /*yield**/, _loop_1(toc)];
                    case 2:
                        _a.sent();
                        _a.label = 3;
                    case 3:
                        _i++;
                        return [3 /*break*/, 1];
                    case 4: return [2 /*return*/, chapters];
                }
            });
        });
    };
    /** Value of an "Author:" line on the novel page. */
    EatApplePiesPlugin.prototype.novelMeta = function ($, key) {
        var _this = this;
        var value = '';
        this.entryContent($)
            .find('p')
            .each(function (_, el) {
            var element = $(el);
            element.find('br').replaceWith('\n');
            for (var _i = 0, _a = element.text().split('\n'); _i < _a.length; _i++) {
                var line = _a[_i];
                var match = _this.normalizeText(line).match(new RegExp("^".concat(key, "\\s*:\\s*(.+)$"), 'i'));
                if (match) {
                    value = match[1];
                    return false;
                }
            }
        });
        return value;
    };
    /** Synopsis paragraphs: the text between the info lines and the contents. */
    EatApplePiesPlugin.prototype.novelSummary = function ($) {
        var _this = this;
        var lines = [];
        this.entryContent($)
            .find('p')
            .each(function (_, el) {
            var element = $(el);
            if (element.find('img').length > 0 && element.text().trim() === '') {
                return;
            }
            element.find('br').replaceWith('\n');
            var text = element
                .text()
                .split('\n')
                .map(function (line) { return _this.normalizeText(line); })
                .filter(function (line) { return line && !META_LINE.test(line); })
                .join('\n')
                .replace(/^(synopsis|summary|description)\s*:?\s*/i, '')
                .trim();
            if (/table of contents$/i.test(text) || /^begin reading$/i.test(text)) {
                return;
            }
            if (text && !/^[-—–_\s]+$/.test(text)) {
                lines.push(text);
            }
        });
        return lines.join('\n');
    };
    EatApplePiesPlugin.prototype.entryContent = function ($) {
        return $('.entry-content').first();
    };
    /** Normalize a URL or href to a site-relative path with a trailing slash. */
    EatApplePiesPlugin.prototype.toPath = function (href) {
        var raw = href.trim();
        var sameSite = raw.match(/^https?:\/\/(?:www\.)?eatapplepies\.com(\/.*)?$/i);
        if (/^https?:\/\//i.test(raw) && !sameSite) {
            return raw;
        }
        var clean = (sameSite ? sameSite[1] || '/' : raw).split(/[?#]/)[0];
        var path = clean.charAt(0) === '/' ? clean : '/' + clean;
        return path.charAt(path.length - 1) === '/' ? path : path + '/';
    };
    EatApplePiesPlugin.prototype.fetchHtml = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        res = _a.sent();
                        if (!res.ok) {
                            throw this.httpError(res.status, url);
                        }
                        return [2 /*return*/, res.text()];
                }
            });
        });
    };
    EatApplePiesPlugin.prototype.httpError = function (status, url) {
        // Carry the status so tooling can tell a refused/blocked request
        // (403/503) apart from a genuine parsing failure.
        return Object.assign(new Error("HTTP ".concat(status, " while fetching ").concat(url)), {
            status: status,
        });
    };
    EatApplePiesPlugin.prototype.normalizeText = function (text) {
        return text.replace(/\s+/g, ' ').trim();
    };
    return EatApplePiesPlugin;
}());
exports.default = new EatApplePiesPlugin();
