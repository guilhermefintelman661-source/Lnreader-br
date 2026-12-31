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
var SITE_HOST = /^(?:www\.)?machineslicedbread\.xyz$/i;
// Pages that are linked from a novel page but are not chapters.
var NOT_CHAPTER = /glossary|whats-with-the-passwords/i;
var DIRECT_LINK = /^\(?\s*direct link\s*\)?$/i;
var SOCIAL_LINK = /patreon|discord|ko-fi|syosetu|amazon|twitter|x\.com/i;
var SUMMARY_LIMIT = 2500;
var MAX_REST_PAGES = 15;
var PLACEHOLDER_COVER = /notavailable/i;
// Credit lines, headings and notes that are not part of a synopsis.
var SYNOPSIS_SKIP = /^(?:raw|translat(?:ion|or|ed)|edit(?:or|ed)|proofread|author|autor|chapters?|table of contents|toc|note)\b/i;
// "Previous chapter | TOC | Next chapter" style lines inside chapters.
var NAV_SEPARATOR = '[\\s|‹›«»<>\\[\\]()\\-–—·]';
var NAV_WORD = '(?:(?:previous|prev|next|back)(?:\\s+chapter)?|toc|table of contents|index|top)';
var CHAPTER_NAVIGATION = new RegExp("^".concat(NAV_SEPARATOR, "*(?:").concat(NAV_WORD).concat(NAV_SEPARATOR, "*)+$"), 'i');
var SECTION_STATUS = {
    'caught-up': novelStatus_1.NovelStatus.Ongoing,
    completed: novelStatus_1.NovelStatus.Completed,
    ongoing: novelStatus_1.NovelStatus.Ongoing,
    hiatus: novelStatus_1.NovelStatus.OnHiatus,
    originals: novelStatus_1.NovelStatus.Unknown,
};
var sectionFromHeading = function (heading) {
    var text = heading.toLowerCase();
    if (/hiatus|dropped/.test(text))
        return 'hiatus';
    if (/completed/.test(text))
        return 'completed';
    if (/ongoing/.test(text))
        return 'ongoing';
    if (/caught up/.test(text))
        return 'caught-up';
    if (/original/.test(text))
        return 'originals';
    return undefined;
};
var MachineSlicedBread = /** @class */ (function () {
    function MachineSlicedBread() {
        var _this = this;
        this.id = 'machineslicedbread';
        this.name = 'Machine Sliced Bread';
        this.site = 'https://machineslicedbread.xyz';
        this.icon = 'src/en/machineslicedbread/icon.png';
        this.version = '1.0.1';
        this.filters = {
            section: {
                label: 'Section',
                value: 'all',
                options: [
                    { label: 'All', value: 'all' },
                    { label: 'Caught up with the author', value: 'caught-up' },
                    { label: 'Ongoing translations', value: 'ongoing' },
                    { label: 'Completed translations', value: 'completed' },
                    { label: 'Hiatus / dropped', value: 'hiatus' },
                    { label: 'Originals', value: 'originals' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
        };
        this.resolveUrl = function (path) { return new URL(path, _this.site).href; };
    }
    MachineSlicedBread.prototype.request = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _a.sent();
                        if (!response.ok) {
                            throw Object.assign(new Error("Machine Sliced Bread: HTTP ".concat(response.status, ".")), { status: response.status });
                        }
                        return [2 /*return*/, response];
                }
            });
        });
    };
    /**
     * Converts an href into a site-relative path (`/slug/` or `/?page_id=1`).
     * Returns undefined for links to other sites, the home page or anchors.
     */
    MachineSlicedBread.prototype.sitePath = function (href) {
        if (!href)
            return undefined;
        var url;
        try {
            url = new URL(href, this.site);
        }
        catch (_a) {
            return undefined;
        }
        if (!SITE_HOST.test(url.hostname))
            return undefined;
        var path = url.pathname.replace(/\/{2,}/g, '/');
        var pageId = url.searchParams.get('page_id');
        if (path === '/' && pageId)
            return "/?page_id=".concat(pageId);
        if (path === '/' || url.search)
            return undefined;
        return path;
    };
    MachineSlicedBread.prototype.canonical = function (path) {
        return path.replace(/\/+$/, '').toLowerCase();
    };
    MachineSlicedBread.prototype.cleanText = function (text) {
        return text.replace(/\s+/g, ' ').trim();
    };
    /**
     * The home page is the whole catalogue: one list per section heading, with
     * only the series that are hosted on this site (the rest link to other sites
     * and have no chapters that can be read here).
     */
    MachineSlicedBread.prototype.catalogue = function () {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a, novels, seen, section;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.request(this.site)];
                    case 1: return [4 /*yield*/, (_b.sent()).text()];
                    case 2:
                        $ = _a.apply(void 0, [_b.sent()]);
                        novels = [];
                        seen = new Set();
                        $('.entry-content')
                            .first()
                            .find('h2, h3, ul')
                            .each(function (_, el) {
                            if ($(el).is('h2, h3')) {
                                section = sectionFromHeading($(el).text()) || section;
                                return;
                            }
                            $(el)
                                .children('li')
                                .each(function (_, item) {
                                var link = $(item).children('a[href]').first();
                                var path = _this.sitePath(link.attr('href'));
                                var name = _this.cleanText(link.text());
                                if (!path || !name || seen.has(_this.canonical(path)))
                                    return;
                                seen.add(_this.canonical(path));
                                novels.push({
                                    name: name,
                                    path: path,
                                    section: section,
                                    status: section ? SECTION_STATUS[section] : undefined,
                                });
                            });
                        });
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    MachineSlicedBread.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var wanted, novels;
            var _c;
            var filters = _b.filters;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        // The catalogue is a single page without pagination.
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        wanted = (_c = filters === null || filters === void 0 ? void 0 : filters.section) === null || _c === void 0 ? void 0 : _c.value;
                        return [4 /*yield*/, this.catalogue()];
                    case 1:
                        novels = _d.sent();
                        return [2 /*return*/, novels
                                .filter(function (novel) { return !wanted || wanted === 'all' || novel.section === wanted; })
                                .map(function (_a) {
                                var name = _a.name, path = _a.path, cover = _a.cover;
                                return ({ name: name, path: path, cover: cover });
                            })];
                }
            });
        });
    };
    /**
     * Some contents pages are not kept up to date (Half-Elves stops at chapter
     * 350 while chapter 996 is published). Newer chapters follow the same slug
     * pattern as the last listed one, so they are looked up through the site's
     * WordPress REST API and appended in order.
     */
    MachineSlicedBread.prototype.newerChapters = function (last) {
        return __awaiter(this, void 0, void 0, function () {
            var match, prefix, lastNumber, found, page, response, items, reachedListed, _i, items_1, item, path, slug, number, _a;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        match = /^(.*-)(\d+)\/?$/.exec(last.path.split('/').filter(Boolean).pop() || '');
                        if (!match)
                            return [2 /*return*/, []];
                        prefix = match[1], lastNumber = match[2];
                        found = new Map();
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 7, , 8]);
                        page = 1;
                        _c.label = 2;
                    case 2:
                        if (!(page <= MAX_REST_PAGES)) return [3 /*break*/, 6];
                        return [4 /*yield*/, (0, fetch_1.fetchApi)("".concat(this.site, "/wp-json/wp/v2/pages?search=").concat(encodeURIComponent(prefix.replace(/-/g, ' ')), "&per_page=100&page=").concat(page, "&orderby=date&order=desc&_fields=link,date,title"))];
                    case 3:
                        response = _c.sent();
                        if (!response.ok)
                            return [3 /*break*/, 6];
                        return [4 /*yield*/, response.json()];
                    case 4:
                        items = _c.sent();
                        reachedListed = false;
                        for (_i = 0, items_1 = items; _i < items_1.length; _i++) {
                            item = items_1[_i];
                            path = this.sitePath(item.link);
                            slug = (path === null || path === void 0 ? void 0 : path.split('/').filter(Boolean).pop()) || '';
                            if (!path || !slug.startsWith(prefix))
                                continue;
                            number = /^\d+$/.test(slug.slice(prefix.length))
                                ? Number(slug.slice(prefix.length))
                                : NaN;
                            if (isNaN(number))
                                continue;
                            if (number <= Number(lastNumber)) {
                                reachedListed = true;
                                continue;
                            }
                            found.set(number, {
                                // "Half elves fall in love chapter 996" -> "chapter 996"
                                name: this.cleanText((0, cheerio_1.load)(((_b = item.title) === null || _b === void 0 ? void 0 : _b.rendered) || '').text())
                                    .replace(/^.*?(?=chapter\s+\d)/i, '')
                                    .replace(/^chapter/, 'Chapter') || "Chapter ".concat(number),
                                path: path,
                                chapterNumber: number,
                                releaseTime: item.date
                                    ? new Date(item.date + 'Z').toISOString()
                                    : undefined,
                            });
                        }
                        if (reachedListed || items.length < 100)
                            return [3 /*break*/, 6];
                        _c.label = 5;
                    case 5:
                        page++;
                        return [3 /*break*/, 2];
                    case 6: return [3 /*break*/, 8];
                    case 7:
                        _a = _c.sent();
                        return [2 /*return*/, []];
                    case 8: return [2 /*return*/, Array.from(found.keys())
                            .sort(function (a, b) { return a - b; })
                            .map(function (number) { return found.get(number); })];
                }
            });
        });
    };
    MachineSlicedBread.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a, content, name, selfPath, chapters, seen, listed_1, _i, _b, chapter, singlePage, chapterPaths, lines, _c, _d, el, hasChapterLink, line, summary, _e, _f, line, author, coverSrc, cover, listed;
            var _this = this;
            return __generator(this, function (_g) {
                switch (_g.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.request(this.resolveUrl(novelPath))];
                    case 1: return [4 /*yield*/, (_g.sent()).text()];
                    case 2:
                        $ = _a.apply(void 0, [_g.sent()]);
                        content = $('.entry-content').first();
                        content.find('script, style, .sharedaddy, #jp-post-flair').remove();
                        content.find('br').replaceWith('\n');
                        name = this.cleanText($('h1.entry-title').first().text()) || 'Untitled';
                        selfPath = this.canonical(this.sitePath(novelPath) || novelPath);
                        chapters = [];
                        seen = new Set([selfPath]);
                        content.find('a[href]').each(function (_, link) {
                            var _a;
                            var path = _this.sitePath($(link).attr('href'));
                            if (!path || NOT_CHAPTER.test(path))
                                return;
                            var key = _this.canonical(path);
                            if (seen.has(key))
                                return;
                            var chapterName = _this.cleanText($(link).text());
                            // Some lists pair a title link (to an ad redirect) with a "(Direct Link)"
                            // to the chapter itself: the title is the previous link.
                            if (!chapterName || DIRECT_LINK.test(chapterName)) {
                                chapterName = _this.cleanText($(link).prevAll('a').first().text());
                            }
                            if (!chapterName || NOT_CHAPTER.test(chapterName))
                                return;
                            seen.add(key);
                            var number = (_a = /^(?:chapter\s+)?(\d+(?:\.\d+)?)\b/i.exec(chapterName)) === null || _a === void 0 ? void 0 : _a[1];
                            chapters.push({
                                name: chapterName,
                                path: path,
                                chapterNumber: number ? Number(number) : undefined,
                            });
                        });
                        if (!chapters.length) return [3 /*break*/, 6];
                        listed_1 = new Set(chapters.map(function (chapter) { return _this.canonical(chapter.path); }));
                        _i = 0;
                        return [4 /*yield*/, this.newerChapters(chapters[chapters.length - 1])];
                    case 3:
                        _b = _g.sent();
                        _g.label = 4;
                    case 4:
                        if (!(_i < _b.length)) return [3 /*break*/, 6];
                        chapter = _b[_i];
                        if (!listed_1.has(this.canonical(chapter.path)))
                            chapters.push(chapter);
                        _g.label = 5;
                    case 5:
                        _i++;
                        return [3 /*break*/, 4];
                    case 6:
                        singlePage = !chapters.length &&
                            this.cleanText(content.text()).length > 8000 &&
                            content
                                .find('a[href]')
                                .filter(function (_, link) { return !SOCIAL_LINK.test($(link).attr('href') || ''); })
                                .length <= 2;
                        if (singlePage) {
                            chapters.push({ name: name, path: novelPath });
                        }
                        if (!chapters.length) {
                            throw new Error('Machine Sliced Bread: no chapters were found.');
                        }
                        chapterPaths = new Set(chapters.map(function (chapter) { return chapter.path; }));
                        lines = [];
                        for (_c = 0, _d = content.children('p, div').toArray(); _c < _d.length; _c++) {
                            el = _d[_c];
                            hasChapterLink = $(el)
                                .find('a[href]')
                                .toArray()
                                .some(function (link) { return chapterPaths.has(_this.sitePath($(link).attr('href'))); });
                            if (hasChapterLink)
                                break;
                            if ($(el).find('a[href]').length)
                                continue;
                            line = this.cleanText($(el).text());
                            if (!line || SYNOPSIS_SKIP.test(line))
                                continue;
                            lines.push(line);
                        }
                        summary = '';
                        for (_e = 0, _f = singlePage ? [] : lines; _e < _f.length; _e++) {
                            line = _f[_e];
                            if (summary && summary.length + line.length > SUMMARY_LIMIT)
                                break;
                            summary += (summary ? '\n\n' : '') + line;
                        }
                        author = content
                            .text()
                            .split('\n')
                            .map(function (line) { var _a; return (_a = /^\s*Aut(?:h)?or\s*:\s*(.+?)\s*$/i.exec(line)) === null || _a === void 0 ? void 0 : _a[1]; })
                            .find(Boolean);
                        coverSrc = content
                            .find('img[src]')
                            .toArray()
                            .map(function (img) { return $(img).attr('src'); })
                            .find(function (src) { return !PLACEHOLDER_COVER.test(src) && !src.startsWith('data:'); });
                        cover = coverSrc ? new URL(coverSrc, this.site).href : undefined;
                        return [4 /*yield*/, this.catalogue()
                                .then(function (novels) {
                                return novels.find(function (novel) { return _this.canonical(novel.path) === selfPath; });
                            })
                                .catch(function () { return undefined; })];
                    case 7:
                        listed = _g.sent();
                        return [2 /*return*/, {
                                path: novelPath,
                                name: name,
                                cover: cover,
                                author: author,
                                status: listed === null || listed === void 0 ? void 0 : listed.status,
                                summary: summary || undefined,
                                chapters: chapters,
                            }];
                }
            });
        });
    };
    MachineSlicedBread.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, this.readChapter(chapterPath, true)];
            });
        });
    };
    MachineSlicedBread.prototype.readChapter = function (chapterPath, followRedirect) {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a, content, chapter, selfKey_1, target;
            var _this = this;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.request(this.resolveUrl(chapterPath))];
                    case 1: return [4 /*yield*/, (_c.sent()).text()];
                    case 2:
                        $ = _a.apply(void 0, [_c.sent()]);
                        if ($('form.post-password-form').length) {
                            throw new Error('Machine Sliced Bread: this chapter is password protected. See "What\'s with the Passwords?" on the site.');
                        }
                        content = $('.entry-content').first();
                        content
                            .find('script, style, noscript, iframe, form, nav, .tap-nav, .sharedaddy, #jp-post-flair, .wpcnt, .adsbygoogle, .post-navigation, .nav-links')
                            .remove();
                        // Drop "Previous | TOC | Next" lines.
                        content.find('p, div').each(function (_, el) {
                            var text = _this.cleanText($(el).text());
                            if (text && text.length < 60 && CHAPTER_NAVIGATION.test(text)) {
                                $(el).remove();
                            }
                        });
                        chapter = ((_b = content.html()) === null || _b === void 0 ? void 0 : _b.trim()) || '';
                        if (followRedirect &&
                            this.cleanText((0, cheerio_1.load)(chapter).text()).length < 100) {
                            selfKey_1 = this.canonical(this.sitePath(chapterPath) || chapterPath);
                            target = content
                                .find('a[href]')
                                .toArray()
                                .map(function (link) { return _this.sitePath($(link).attr('href')); })
                                .find(function (path) { return path && _this.canonical(path) !== selfKey_1; });
                            if (target)
                                return [2 /*return*/, this.readChapter(target, false)];
                        }
                        if (this.cleanText((0, cheerio_1.load)(chapter).text()).length < 100) {
                            throw new Error('Machine Sliced Bread: no readable chapter text found.');
                        }
                        return [2 /*return*/, chapter];
                }
            });
        });
    };
    MachineSlicedBread.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var tokens, novels;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        tokens = searchTerm.toLowerCase().split(/\s+/).filter(Boolean);
                        if (!tokens.length || pageNo > 1)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, this.catalogue()];
                    case 1:
                        novels = _a.sent();
                        return [2 /*return*/, novels
                                .filter(function (novel) {
                                var name = novel.name.toLowerCase();
                                return tokens.every(function (token) { return name.includes(token); });
                            })
                                .map(function (_a) {
                                var name = _a.name, path = _a.path, cover = _a.cover;
                                return ({ name: name, path: path, cover: cover });
                            })];
                }
            });
        });
    };
    return MachineSlicedBread;
}());
exports.default = new MachineSlicedBread();
