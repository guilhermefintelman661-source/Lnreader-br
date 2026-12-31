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
var novelStatus_1 = require("@libs/novelStatus");
/** A project page: `/ongoing-projects/<slug>/` or `/dropped-projects/<slug>/`. */
var NOVEL_PATH = /^\/(ongoing|dropped)-projects\/[^/]+\/$/;
/** Previous / Table Of Contents / Next navigation words under a chapter. */
var NAV_WORDS = /(prev|previous|next|table of contents|toc|->|<-)/gi;
/**
 * Kakushi Translations (kakushitranslations.wordpress.com) is a small
 * WordPress.com fan translation blog:
 *
 * - Every project is a WordPress *page* below "Ongoing Projects" or "Dropped
 *   Projects" (both linked from the main menu). It holds the cover, an
 *   "Author: ... / Illustrator: ..." line, the description and a bullet list
 *   of links to the chapter pages, grouped under "Volume NN" headings.
 * - Chapters are child pages of the project
 *   (`/ongoing-projects/<slug>/volume-01-chapter-01/`) with the text in
 *   `.entry-content`, followed by a "Prev | Table Of Contents | Next" line.
 * - Projects whose chapters were taken down (licensed) list no chapter links
 *   and are left out of the catalogue.
 * - The blog's own `?s=` search only matches posts, not projects, so search
 *   filters the (few) projects by name.
 */
var KakushiTranslationsPlugin = /** @class */ (function () {
    function KakushiTranslationsPlugin() {
        var _this = this;
        this.id = 'kakushitranslations';
        this.name = 'Kakushi Translations';
        this.icon = 'src/en/kakushitranslations/icon.png';
        this.site = 'https://kakushitranslations.wordpress.com';
        this.version = '1.0.1';
        this.filters = undefined;
        this.resolveUrl = function (path) { return _this.site + _this.toPath(path); };
        this.toNovelItem = function (novel) { return ({
            name: novel.name,
            path: novel.path,
            cover: novel.cover,
        }); };
    }
    KakushiTranslationsPlugin.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var catalogue;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        // Every project is linked from the main menu; there is no paginated browse.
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
    KakushiTranslationsPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var path, $, chapters, page, novel, credits, summary;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        path = this.toPath(novelPath);
                        return [4 /*yield*/, this.loadNovelPage(path)];
                    case 1:
                        $ = _a.sent();
                        chapters = this.novelChapters($, path);
                        if (chapters.length === 0) {
                            throw new Error("Kakushi Translations: no chapters listed at ".concat(path));
                        }
                        page = this.toNovelPage(path, $);
                        novel = {
                            path: path,
                            name: page.name,
                            cover: page.cover,
                            status: path.indexOf('/dropped-projects/') === 0
                                ? novelStatus_1.NovelStatus.Cancelled
                                : novelStatus_1.NovelStatus.Ongoing,
                            chapters: chapters,
                        };
                        credits = this.novelCredits($);
                        if (credits.author) {
                            novel.author = credits.author;
                        }
                        if (credits.artist) {
                            novel.artist = credits.artist;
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
    KakushiTranslationsPlugin.prototype.parseChapter = function (chapterPath) {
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
                            throw new Error("Kakushi Translations: no chapter text at ".concat(path));
                        }
                        content.find('script, style, .sharedaddy, .jp-relatedposts').remove();
                        content.find('[id^="atatags"], #wordads-inline-marker').remove();
                        content.find('.wp-block-spacer').remove();
                        // Drop the Prev / Table Of Contents / Next paragraph, which holds nothing
                        // but those words and their links, and the separator above it.
                        content.find('p').each(function (_, el) {
                            var text = $(el).text();
                            if ($(el).find('a[href]').length > 0 &&
                                /\b(prev|previous|next)\b/i.test(text) &&
                                text.replace(NAV_WORDS, '').replace(/[|\s]/g, '') === '') {
                                $(el).prev('hr').remove();
                                $(el).remove();
                            }
                        });
                        return [2 /*return*/, content.html() || ''];
                }
            });
        });
    };
    KakushiTranslationsPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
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
    /** Projects are the menu pages that link to at least one chapter page. */
    KakushiTranslationsPlugin.prototype.fetchCatalogue = function () {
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
                            if (NOVEL_PATH.test(path) && paths.indexOf(path) === -1) {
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
                        if (this.novelChapters($_1, path).length > 0) {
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
    KakushiTranslationsPlugin.prototype.loadNovelPage = function (path) {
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
    KakushiTranslationsPlugin.prototype.toNovelPage = function (path, $) {
        var name = this.normalizeText($('h1.entry-title').first().text());
        // The first image inside the page is the volume cover.
        var image = this.entryContent($).find('img[src]').first().attr('src');
        return { path: path, name: name, cover: image };
    };
    /** Chapter links in page order, labelled with their "Volume NN" heading. */
    KakushiTranslationsPlugin.prototype.novelChapters = function ($, novelPath) {
        var _this = this;
        var chapters = [];
        var seen = {};
        var volume = '';
        this.entryContent($)
            .find('[id^="vol"], li > a[href]')
            .each(function (_, el) {
            var element = $(el);
            if (el.tagName !== 'a') {
                volume = _this.normalizeText(element.text());
                return;
            }
            var path = _this.toPath(element.attr('href') || '');
            if (path === novelPath ||
                path.indexOf(novelPath) !== 0 ||
                path.charAt(0) !== '/' ||
                seen[path]) {
                return;
            }
            seen[path] = true;
            var label = _this.normalizeText(element.text());
            chapters.push({
                name: volume && label ? "".concat(volume, " - ").concat(label) : label || path,
                path: path,
                chapterNumber: chapters.length + 1,
            });
        });
        return chapters;
    };
    /** The "Author: ...<br>Illustrator: ..." line below the cover. */
    KakushiTranslationsPlugin.prototype.novelCredits = function ($) {
        var _this = this;
        var credits = { author: '', artist: '' };
        this.entryContent($)
            .find('p')
            .each(function (_, el) {
            var element = $(el);
            element.find('br').replaceWith('\n');
            for (var _i = 0, _a = element.text().split('\n'); _i < _a.length; _i++) {
                var line = _a[_i];
                var match = _this.normalizeText(line).match(/^(author|illustrator)\s*:\s*(.+)$/i);
                if (match) {
                    credits[/^author/i.test(match[1]) ? 'author' : 'artist'] = match[2];
                }
            }
        });
        return credits;
    };
    /** Paragraphs after the "Description" heading, up to the first spacer. */
    KakushiTranslationsPlugin.prototype.novelSummary = function ($) {
        var _this = this;
        var lines = [];
        var inDescription = false;
        this.entryContent($)
            .children()
            .each(function (_, el) {
            var element = $(el);
            var text = _this.normalizeText(element.text());
            if (!inDescription) {
                inDescription = el.tagName === 'p' && /^Description\b/i.test(text);
                return;
            }
            if (el.tagName !== 'p') {
                return false;
            }
            if (text && !element.hasClass('has-text-color')) {
                lines.push(text);
            }
        });
        return lines.join('\n\n');
    };
    KakushiTranslationsPlugin.prototype.entryContent = function ($) {
        return $('.entry-content').first();
    };
    /** Normalize a URL or href to a site-relative path with a trailing slash. */
    KakushiTranslationsPlugin.prototype.toPath = function (href) {
        var raw = href.trim();
        var sameSite = raw.match(/^https?:\/\/kakushitranslations\.wordpress\.com(\/.*)?$/i);
        if (/^https?:\/\//i.test(raw) && !sameSite) {
            return raw;
        }
        var clean = (sameSite ? sameSite[1] || '/' : raw).split(/[?#]/)[0];
        var path = clean.charAt(0) === '/' ? clean : '/' + clean;
        return path.charAt(path.length - 1) === '/' ? path : path + '/';
    };
    KakushiTranslationsPlugin.prototype.fetchHtml = function (url) {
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
    KakushiTranslationsPlugin.prototype.httpError = function (status, url) {
        // Carry the status so tooling can tell a refused/blocked request
        // (403/503) apart from a genuine parsing failure.
        return Object.assign(new Error("HTTP ".concat(status, " while fetching ").concat(url)), {
            status: status,
        });
    };
    KakushiTranslationsPlugin.prototype.normalizeText = function (text) {
        return text.replace(/\s+/g, ' ').trim();
    };
    return KakushiTranslationsPlugin;
}());
exports.default = new KakushiTranslationsPlugin();
