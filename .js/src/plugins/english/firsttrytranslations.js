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
/** Dated permalink every chapter post uses, e.g. `/2022/02/25/<slug>/`. */
var CHAPTER_PATH = /^\/(\d{4})\/(\d{2})\/(\d{2})\/[^/]+\/$/;
/** Previous / TOC / Next navigation words at the top or bottom of a chapter. */
var NAV_WORDS = /\[?\s*(previous|next|toc)\s*(chapter)?\s*\]?/gi;
/** Metadata lines in a novel page that are not part of the synopsis. */
var META_LINE = /^(raw title|author|artist|illustrations|manga)\s*:/i;
/**
 * First Try Translations (firsttrytranslations.wordpress.com) is a small
 * WordPress.com fan translation blog:
 *
 * - Each novel is a WordPress *page* ("<novel>: Table of Contents") linked
 *   from the main menu. Its content holds the synopsis and a hand-written
 *   list of links to the released chapter posts, grouped under headings such
 *   as "Prologue:" and "Volume One:".
 * - Chapters are dated posts (`/2022/02/25/<slug>/`) with the text in
 *   `.entry-content` followed by a "TOC | Next Chapter" line.
 * - Posts are not categorised per novel, so the blog's own `?s=` search
 *   cannot be mapped back to a novel; the three novels are filtered by name.
 */
var FirstTryTranslationsPlugin = /** @class */ (function () {
    function FirstTryTranslationsPlugin() {
        var _this = this;
        this.id = 'firsttrytranslations';
        this.name = 'First Try Translations';
        this.icon = 'src/en/firsttrytranslations/icon.png';
        this.site = 'https://firsttrytranslations.wordpress.com';
        this.version = '1.0.1';
        this.filters = undefined;
        this.resolveUrl = function (path) { return _this.site + _this.toPath(path); };
        this.toNovelItem = function (novel) { return ({
            name: novel.name,
            path: novel.path,
            cover: novel.cover,
        }); };
    }
    FirstTryTranslationsPlugin.prototype.popularNovels = function (pageNo) {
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
    FirstTryTranslationsPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var path, $, chapters, page, novel, author, artist, summary;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        path = this.toPath(novelPath);
                        return [4 /*yield*/, this.loadNovelPage(path)];
                    case 1:
                        $ = _a.sent();
                        chapters = this.novelChapters($);
                        if (chapters.length === 0) {
                            throw new Error("First Try Translations: no chapters listed at ".concat(path));
                        }
                        page = this.toNovelPage(path, $);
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
                        artist = this.novelMeta($, 'artist');
                        if (artist) {
                            novel.artist = artist;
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
    FirstTryTranslationsPlugin.prototype.parseChapter = function (chapterPath) {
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
                            throw new Error("First Try Translations: no chapter text at ".concat(path));
                        }
                        content.find('script, style, .sharedaddy, .jp-relatedposts').remove();
                        // Drop the Previous / TOC / Next navigation paragraphs, which hold nothing
                        // but those words and their links.
                        content.find('p').each(function (_, el) {
                            var text = $(el).text();
                            if (/\b(previous|next|toc)\b/i.test(text) &&
                                text.replace(NAV_WORDS, '').replace(/[|\s]/g, '') === '') {
                                $(el).remove();
                            }
                        });
                        return [2 /*return*/, content.html() || ''];
                }
            });
        });
    };
    FirstTryTranslationsPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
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
    /** Novels are the menu pages whose content links to chapter posts. */
    FirstTryTranslationsPlugin.prototype.fetchCatalogue = function () {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a, paths, pages, _i, paths_1, path, $_1;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.fetchHtml(this.site + '/')];
                    case 1:
                        $ = _a.apply(void 0, [_b.sent()]);
                        paths = [];
                        $('li.menu-item > a').each(function (_, el) {
                            var path = _this.toPath($(el).attr('href') || '');
                            if (path.charAt(0) === '/' &&
                                path !== '/' &&
                                !CHAPTER_PATH.test(path) &&
                                paths.indexOf(path) === -1) {
                                paths.push(path);
                            }
                        });
                        pages = [];
                        _i = 0, paths_1 = paths;
                        _b.label = 2;
                    case 2:
                        if (!(_i < paths_1.length)) return [3 /*break*/, 5];
                        path = paths_1[_i];
                        return [4 /*yield*/, this.loadNovelPage(path)];
                    case 3:
                        $_1 = _b.sent();
                        if (this.novelChapters($_1).length > 0) {
                            pages.push(this.toNovelPage(path, $_1));
                        }
                        _b.label = 4;
                    case 4:
                        _i++;
                        return [3 /*break*/, 2];
                    case 5: return [2 /*return*/, pages];
                }
            });
        });
    };
    FirstTryTranslationsPlugin.prototype.loadNovelPage = function (path) {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.fetchHtml(this.site + path)];
                    case 1:
                        $ = _a.apply(void 0, [_b.sent()]);
                        $('.jp-relatedposts, .sharedaddy, script, style').remove();
                        return [2 /*return*/, $];
                }
            });
        });
    };
    FirstTryTranslationsPlugin.prototype.toNovelPage = function (path, $) {
        var name = this.normalizeText($('h1.entry-title').first().text()).replace(/:\s*Table of Contents$/i, '');
        // The cover is the artwork inside the page; og:image falls back to the
        // blog logo for novels without any.
        var image = this.entryContent($).find('img[src]').first().attr('src');
        return { path: path, name: name, cover: image };
    };
    /** Chapter links in page order, labelled with their "Volume ..." heading. */
    FirstTryTranslationsPlugin.prototype.novelChapters = function ($) {
        var _this = this;
        var chapters = [];
        var seen = {};
        var volume = '';
        this.entryContent($)
            .find('p')
            .each(function (_, el) {
            var element = $(el);
            var links = element.find('a[href]').toArray();
            var chapterLinks = links.filter(function (link) {
                return CHAPTER_PATH.test(_this.toPath($(link).attr('href') || ''));
            });
            if (chapterLinks.length === 0) {
                var heading = _this.normalizeText(element.text());
                if (/^(prologue|volume\b|chapters?\b)[^.]{0,30}:$/i.test(heading)) {
                    volume = /^volume/i.test(heading) ? heading.slice(0, -1) : '';
                }
                return;
            }
            for (var _i = 0, chapterLinks_1 = chapterLinks; _i < chapterLinks_1.length; _i++) {
                var link = chapterLinks_1[_i];
                var path = _this.toPath($(link).attr('href') || '');
                var match = CHAPTER_PATH.exec(path);
                if (!match || seen[path]) {
                    continue;
                }
                seen[path] = true;
                var label = _this.normalizeText($(link).text());
                chapters.push({
                    name: volume && label ? "".concat(volume, " - ").concat(label) : label || path,
                    path: path,
                    releaseTime: "".concat(match[1], "-").concat(match[2], "-").concat(match[3]),
                    chapterNumber: chapters.length + 1,
                });
            }
        });
        return chapters;
    };
    /** Value of an "Author:" / "Artist:" line on the novel page. */
    FirstTryTranslationsPlugin.prototype.novelMeta = function ($, key) {
        var _this = this;
        var value = '';
        this.entryContent($)
            .find('p')
            .each(function (_, el) {
            var match = _this.normalizeText($(el).text()).match(new RegExp("^".concat(key, "\\s*:\\s*(.+)$"), 'i'));
            if (match) {
                value = match[1];
                return false;
            }
        });
        return value;
    };
    /** Synopsis paragraphs: the text between the metadata and the chapter list. */
    FirstTryTranslationsPlugin.prototype.novelSummary = function ($) {
        var _this = this;
        var lines = [];
        var title = this.toNovelPage('', $).name.toLowerCase();
        this.entryContent($)
            .find('p')
            .each(function (_, el) {
            var element = $(el);
            element.find('br').replaceWith('\n');
            var text = element
                .text()
                .split('\n')
                .map(function (line) { return _this.normalizeText(line); })
                .filter(function (line) { return line && !META_LINE.test(line); })
                .join('\n')
                .replace(/^Description\s*:\s*/i, '')
                .trim();
            if (/^table of contents$/i.test(text)) {
                return false;
            }
            if (text && text.toLowerCase() !== title && !/^[-—–_\s]+$/.test(text)) {
                lines.push(text);
            }
        });
        return lines.join('\n');
    };
    FirstTryTranslationsPlugin.prototype.entryContent = function ($) {
        var content = $('.entry-content').first();
        if (content.length === 0) {
            content = $('article .entry-content').first();
        }
        return content;
    };
    /** Normalize a URL or href to a site-relative path with a trailing slash. */
    FirstTryTranslationsPlugin.prototype.toPath = function (href) {
        var raw = href.trim();
        var sameSite = raw.match(/^https?:\/\/firsttrytranslations\.wordpress\.com(\/.*)?$/i);
        if (/^https?:\/\//i.test(raw) && !sameSite) {
            return raw;
        }
        var clean = (sameSite ? sameSite[1] || '/' : raw).split(/[?#]/)[0];
        var path = clean.charAt(0) === '/' ? clean : '/' + clean;
        return path.charAt(path.length - 1) === '/' ? path : path + '/';
    };
    FirstTryTranslationsPlugin.prototype.fetchHtml = function (url) {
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
    FirstTryTranslationsPlugin.prototype.httpError = function (status, url) {
        // Carry the status so tooling can tell a refused/blocked request
        // (403/503) apart from a genuine parsing failure.
        return Object.assign(new Error("HTTP ".concat(status, " while fetching ").concat(url)), {
            status: status,
        });
    };
    FirstTryTranslationsPlugin.prototype.normalizeText = function (text) {
        return text.replace(/\s+/g, ' ').trim();
    };
    return FirstTryTranslationsPlugin;
}());
exports.default = new FirstTryTranslationsPlugin();
