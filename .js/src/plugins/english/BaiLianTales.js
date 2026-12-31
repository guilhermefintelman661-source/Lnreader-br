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
var cheerio_1 = require("cheerio");
var fetch_1 = require("@libs/fetch");
var filterInputs_1 = require("@libs/filterInputs");
var storage_1 = require("@libs/storage");
var novelStatus_1 = require("@libs/novelStatus");
/**
 * BaiLianTales moved from the Madara theme to its own "jormuntl" WordPress
 * theme, so it no longer fits the madara multisrc template.
 *
 * - Listing:      `/novel/page/<n>/?orderby=…&status=…&genre[]=…`, cards are
 *                 `article.novel-card`.
 * - Search:       `/page/<n>/?s=<term>`, results in `#jt-search-results`.
 * - Novel page:   `/novel/<slug>/`. The table of contents shows 50 chapters
 *                 per page; further pages are plain links (`?toc_page=<n>`).
 * - Chapter page: `/novel/<slug>/<chapter-slug>/`, text in
 *                 `.chapter-content`. Premium chapters render a login overlay
 *                 instead, so they are listed as locked (🔒) and can be hidden
 *                 with the "Hide locked chapters" setting.
 */
var BaiLianTales = /** @class */ (function () {
    function BaiLianTales() {
        var _this = this;
        this.id = 'bailiantales';
        this.name = 'BaiLianTales';
        this.version = '2.3.1';
        this.icon = 'src/en/bailiantales/icon.png';
        this.site = 'https://bailiantales.com/';
        this.pluginSettings = {
            hideLocked: {
                value: '',
                label: 'Hide locked chapters',
                type: 'Switch',
            },
        };
        this.resolveUrl = function (path) { return _this.site + path; };
        this.filters = {
            sort: {
                label: 'Sort By',
                value: 'date',
                options: [
                    { label: 'Recently Added', value: 'date' },
                    { label: 'Recently Updated', value: 'updated' },
                    // Only novels that have been rated are listed.
                    { label: 'Highest Rated', value: 'rating' },
                    { label: 'Most Chapters', value: 'chapters' },
                    { label: 'A-Z', value: 'title' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            status: {
                label: 'Status',
                value: '',
                options: [
                    { label: 'All', value: '' },
                    { label: 'Ongoing', value: 'ongoing' },
                    { label: 'Completed', value: 'completed' },
                    { label: 'Hiatus', value: 'hiatus' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            genres: {
                label: 'Genres',
                value: [],
                options: [
                    { label: 'ABO', value: 'abo' },
                    { label: 'Action', value: 'action' },
                    { label: 'Adult', value: 'adult' },
                    { label: 'Adventure', value: 'adventure' },
                    { label: 'BL', value: 'bl' },
                    { label: 'Comedy', value: 'comedy' },
                    { label: 'Cultivation', value: 'cultivation' },
                    { label: 'Drama', value: 'drama' },
                    { label: 'Fantasy', value: 'fantasy' },
                    { label: 'Game', value: 'game' },
                    { label: 'Historical', value: 'historical' },
                    { label: 'Horror', value: 'horror' },
                    { label: 'Martial Arts', value: 'martial-arts' },
                    { label: 'Mature', value: 'mature' },
                    { label: 'Mecha', value: 'mecha' },
                    { label: 'Modern Day', value: 'modern-day' },
                    { label: 'Mystery', value: 'mystery' },
                    { label: 'Reincarnation', value: 'reincarnation' },
                    { label: 'Romance', value: 'romance' },
                    { label: 'School Life', value: 'school-life' },
                    { label: 'Sci-Fi', value: 'sci-fi' },
                    { label: 'Shoujo Ai', value: 'shoujo-ai' },
                    { label: 'Slice of Life', value: 'slice-of-life' },
                    { label: 'Smut', value: 'smut' },
                    { label: 'Supernatural', value: 'supernatural' },
                    { label: 'System', value: 'system' },
                    { label: 'Tragedy', value: 'tragedy' },
                    { label: 'Transmigration', value: 'transmigration' },
                    { label: 'Virtual Reality', value: 'virtual-reality' },
                    { label: 'Wuxia', value: 'wuxia' },
                    { label: 'Xianxia', value: 'xianxia' },
                    { label: 'Xuanhuan', value: 'xuanhuan' },
                    { label: 'Yaoi', value: 'yaoi' },
                    { label: 'Yuri', value: 'yuri' },
                ],
                type: filterInputs_1.FilterTypes.CheckboxGroup,
            },
        };
    }
    BaiLianTales.prototype.fetchPage = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var res, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        res = _b.sent();
                        // Paging past the last listing or search page is a 404, not an error.
                        if (res.status === 404)
                            return [2 /*return*/, undefined];
                        // Throw (carrying the HTTP status) so a runner-side block is reported
                        // INCONCLUSIVE per docs/testing.md instead of an empty-result FAIL.
                        if (!res.ok) {
                            throw Object.assign(new Error('Request failed: ' + res.status), {
                                status: res.status,
                            });
                        }
                        _a = cheerio_1.load;
                        return [4 /*yield*/, res.text()];
                    case 2: return [2 /*return*/, _a.apply(void 0, [_b.sent()])];
                }
            });
        });
    };
    BaiLianTales.prototype.toPath = function (href) {
        if (!(href === null || href === void 0 ? void 0 : href.startsWith(this.site)))
            return undefined;
        return href.slice(this.site.length);
    };
    BaiLianTales.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var params, _i, _c, genre, $, novels;
            var _this = this;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        params = [
                            'orderby=' + (showLatestNovels ? 'updated' : filters.sort.value),
                        ];
                        if (filters.status.value)
                            params.push('status=' + filters.status.value);
                        for (_i = 0, _c = filters.genres.value; _i < _c.length; _i++) {
                            genre = _c[_i];
                            params.push('genre[]=' + genre);
                        }
                        return [4 /*yield*/, this.fetchPage(this.site + 'novel/page/' + pageNo + '/?' + params.join('&'))];
                    case 1:
                        $ = _d.sent();
                        if (!$)
                            return [2 /*return*/, []];
                        novels = [];
                        $('article.novel-card').each(function (_, el) {
                            var link = $(el).find('h3 a');
                            var path = _this.toPath(link.attr('href'));
                            if (!path)
                                return;
                            novels.push({
                                name: link.text().trim(),
                                path: path,
                                cover: $(el).find('img').attr('src'),
                            });
                        });
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    BaiLianTales.prototype.parseChapters = function ($) {
        var _this = this;
        var hideLocked = storage_1.storage.get('hideLocked');
        var chapters = [];
        $('#novel-toc .chapter-item-improved').each(function (_, el) {
            var path = _this.toPath($(el).find('a').first().attr('href'));
            if (!path)
                return;
            var locked = $(el).find('[data-jt-unlock]').length > 0;
            if (locked && hideLocked)
                return;
            var name = $(el).find('.jt-toc-title').text().trim();
            chapters.push({
                name: locked ? "\uD83D\uDD12 ".concat(name) : name,
                path: path,
                releaseTime: $(el).find('.jt-toc-date').text().trim() || undefined,
            });
        });
        return chapters;
    };
    BaiLianTales.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, novel, chapters, tocPages, page, toc;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.fetchPage(this.site + novelPath)];
                    case 1:
                        $ = _a.sent();
                        if (!$)
                            throw new Error('Novel not found');
                        novel = {
                            path: novelPath,
                            name: $('.jt-novel-details h1').text().trim() || 'Untitled',
                            cover: $('.novel-hero img.wp-post-image').attr('src'),
                            summary: $('.jt-hero-synopsis p')
                                .map(function (_, el) { return $(el).text().trim(); })
                                .get()
                                .filter(function (line) { return line && !/^synopsis:?$/i.test(line); })
                                .join('\n\n'),
                            genres: $('.jt-novel-details a.genre-tag')
                                .map(function (_, el) { return $(el).text().trim(); })
                                .get()
                                .join(', '),
                        };
                        switch ($('.jt-novel-details .status-badge').text().trim().toLowerCase()) {
                            case 'ongoing':
                                novel.status = novelStatus_1.NovelStatus.Ongoing;
                                break;
                            case 'completed':
                                novel.status = novelStatus_1.NovelStatus.Completed;
                                break;
                            case 'hiatus':
                                novel.status = novelStatus_1.NovelStatus.OnHiatus;
                                break;
                        }
                        chapters = this.parseChapters($);
                        tocPages = $('#novel-toc .jt-page-jump option').length;
                        page = 2;
                        _a.label = 2;
                    case 2:
                        if (!(page <= tocPages)) return [3 /*break*/, 5];
                        return [4 /*yield*/, this.fetchPage(this.site + novelPath + '?toc_page=' + page)];
                    case 3:
                        toc = _a.sent();
                        if (toc)
                            chapters.push.apply(chapters, this.parseChapters(toc));
                        _a.label = 4;
                    case 4:
                        page++;
                        return [3 /*break*/, 2];
                    case 5:
                        novel.chapters = chapters;
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    BaiLianTales.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, content;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.fetchPage(this.site + chapterPath)];
                    case 1:
                        $ = _a.sent();
                        if (!$)
                            throw new Error('Chapter not found');
                        if ($('.locked-chapter-overlay').length) {
                            throw new Error('This chapter is locked. Unlock it on BaiLianTales to read it.');
                        }
                        content = $('.chapter-content').first();
                        if (!content.length)
                            throw new Error('Could not find the chapter text.');
                        // Strip the hidden anti-copy watermarks (spans and HTML comments) the
                        // site sprinkles through the text ("[bailiantales.com]", …).
                        content
                            .find('script, style, .sr-only, .watermark-hidden, [data-watermark], [aria-hidden="true"]')
                            .remove();
                        content.find('[style]').each(function (_, el) {
                            var style = $(el).attr('style') || '';
                            if (/display\s*:\s*none|font-size\s*:\s*0(?![.\d])/i.test(style)) {
                                $(el).remove();
                            }
                        });
                        content
                            .find('*')
                            .addBack()
                            .contents()
                            .filter(function (_, node) { return node.type === 'comment'; })
                            .remove();
                        return [2 /*return*/, content.html() || ''];
                }
            });
        });
    };
    BaiLianTales.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var $, novels;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.fetchPage(this.site +
                            'page/' +
                            pageNo +
                            '/?s=' +
                            encodeURIComponent(searchTerm.trim()))];
                    case 1:
                        $ = _a.sent();
                        if (!$)
                            return [2 /*return*/, []];
                        novels = [];
                        $('#jt-search-results article').each(function (_, el) {
                            var link = $(el).find('h3 a');
                            var path = _this.toPath(link.attr('href'));
                            // Only novel pages (`novel/<slug>/`), not chapters or other posts.
                            if (!path || !/^novel\/[^/]+\/$/.test(path))
                                return;
                            novels.push({
                                name: link.text().trim(),
                                path: path,
                                cover: $(el).find('img').attr('src'),
                            });
                        });
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    return BaiLianTales;
}());
exports.default = new BaiLianTales();
