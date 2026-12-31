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
var novelStatus_1 = require("@libs/novelStatus");
var filterInputs_1 = require("@libs/filterInputs");
var pluginError_1 = require("@libs/pluginError");
/**
 * MeioNovel replaced its Madara (WordPress) site with its own Laravel app, so
 * it no longer fits the madara multisrc template. Novel and chapter URLs kept
 * their old shape (`novel/<slug>/`, `novel/<slug>/<chapter-slug>/`), so paths
 * saved by the madara version still resolve.
 *
 * - Listing and search: `/jelajahi?q=…&page=…`.
 * - Novel page: details are in the HTML; the chapter list is loaded by the
 *   page's own script from `POST /baca/daftar` with a short-lived token the
 *   page embeds.
 * - Chapter page: the text is not in the HTML. The page's script fetches it
 *   from `POST /baca/isi` with a short-lived, session-bound token and gets
 *   `{ k, p: [[offset, base64], …] }`: each part is XORed with the key `k`
 *   (offset into the key = the part's byte offset). The plugin makes the same
 *   two requests the page makes and decodes the parts the same way.
 * - A chapter page without a content token, or a refused content request, is
 *   reported as "not available here, may be locked (coins/Premium)". This was
 *   built from the free-chapter page structure; no real locked chapter was
 *   available to check it against.
 * - The chapter list contains hidden `.trap-link` rows (honeypot links to
 *   `baca/arsip/…`); they are skipped and must never be requested.
 * - The site blocks visitors it thinks are automated (403 with
 *   `kode: "diblokir"`); that is reported to the reader instead of an empty
 *   chapter.
 */
var MeioNovel = /** @class */ (function () {
    function MeioNovel() {
        var _this = this;
        this.id = 'meionovel';
        this.name = 'MeioNovel';
        this.version = '3.0.0';
        this.icon = 'src/id/meionovel/icon.png';
        this.site = 'https://meionovels.com/';
        this.resolveUrl = function (path) { return _this.url(path); };
        this.filters = {
            sort: {
                label: 'Urutkan',
                value: 'populer',
                options: [
                    { label: 'Terbaru', value: 'terbaru' },
                    { label: 'Paling Populer', value: 'populer' },
                    { label: 'Rating Tertinggi', value: 'rating' },
                    { label: 'Paling Banyak Dibaca', value: 'dibaca' },
                    { label: 'A–Z', value: 'az' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            type: {
                label: 'Tipe',
                value: '',
                options: [
                    { label: 'Semua', value: '' },
                    { label: 'Light Novel Jepang', value: 'light_novel_jepang' },
                    { label: 'Web Novel China', value: 'web_novel_china' },
                    { label: 'Web Novel Korea', value: 'web_novel_korea' },
                    { label: 'Web Novel Jepang', value: 'web_novel_jepang' },
                    { label: 'Web Novel Original', value: 'web_novel_original' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            status: {
                label: 'Status',
                value: '',
                options: [
                    { label: 'Semua', value: '' },
                    { label: 'Berjalan', value: 'ongoing' },
                    { label: 'Tamat', value: 'completed' },
                    { label: 'Hiatus', value: 'hiatus' },
                    { label: 'Dihentikan', value: 'dropped' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            jalur: {
                label: 'Jalur',
                value: '',
                options: [
                    { label: 'Semua', value: '' },
                    { label: 'HTL', value: 'htl' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            genres: {
                label: 'Genre',
                value: [],
                options: [
                    { label: 'Action', value: 'action' },
                    { label: 'Adventure', value: 'adventure' },
                    { label: 'Comedy', value: 'comedy' },
                    { label: 'Cooking', value: 'cooking' },
                    { label: 'Drama', value: 'drama' },
                    { label: 'Ecchi', value: 'ecchi' },
                    { label: 'Fanfiction', value: 'fanfiction' },
                    { label: 'Fantasy', value: 'fantasy' },
                    { label: 'Gender Bender', value: 'gender-bender' },
                    { label: 'Harem', value: 'harem' },
                    { label: 'Historical', value: 'historical' },
                    { label: 'Horror', value: 'horror' },
                    { label: 'Isekai', value: 'isekai' },
                    { label: 'Josei', value: 'josei' },
                    { label: 'Magic', value: 'magic' },
                    { label: 'Martial Arts', value: 'martial-arts' },
                    { label: 'Mature', value: 'mature' },
                    { label: 'Mecha', value: 'mecha' },
                    { label: 'Musik', value: 'musik' },
                    { label: 'Mystery', value: 'mystery' },
                    { label: 'One shot', value: 'one-shot' },
                    { label: 'Psychological', value: 'psychological' },
                    { label: 'Reverse Harem', value: 'reverse-harem' },
                    { label: 'Romance', value: 'romance' },
                    { label: 'School Life', value: 'school-life' },
                    { label: 'Sci-fi', value: 'sci-fi' },
                    { label: 'Seinen', value: 'seinen' },
                    { label: 'Shoujo', value: 'shoujo' },
                    { label: 'Shoujo Ai', value: 'shoujo-ai' },
                    { label: 'Shounen', value: 'shounen' },
                    { label: 'Slice of Life', value: 'slice-of-life' },
                    { label: 'Smut', value: 'smut' },
                    { label: 'Sports', value: 'sports' },
                    { label: 'Supernatural', value: 'supernatural' },
                    { label: 'Tragedy', value: 'tragedy' },
                    { label: 'Virtual Reality', value: 'virtual-reality' },
                    { label: 'Wuxia', value: 'wuxia' },
                    { label: 'Xianxia', value: 'xianxia' },
                    { label: 'Xuanhuan', value: 'xuanhuan' },
                    { label: 'Yuri', value: 'yuri' },
                ],
                type: filterInputs_1.FilterTypes.CheckboxGroup,
            },
            genreMode: {
                label: 'Bila memilih lebih dari satu genre',
                value: 'dan',
                options: [
                    { label: 'Punya semua genre terpilih', value: 'dan' },
                    { label: 'Punya salah satu', value: 'atau' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
        };
    }
    MeioNovel.prototype.url = function (path) {
        if (/^https?:\/\//.test(path))
            return path;
        return this.site + path.replace(/^\/+/, '');
    };
    MeioNovel.prototype.toPath = function (href) {
        if (!href)
            return undefined;
        var match = href.match(/^https?:\/\/(?:www\.)?meionovels\.com\/(.*)$/);
        var path = match ? match[1] : href.replace(/^\/+/, '');
        return path.split('#')[0] || undefined;
    };
    /** Parses a JSON body, throwing if it is the site's own block response. */
    MeioNovel.prototype.parseBody = function (text, url) {
        var data;
        try {
            data = JSON.parse(text);
        }
        catch (_a) {
            return undefined;
        }
        if ((data === null || data === void 0 ? void 0 : data.kode) === 'diblokir') {
            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.RateLimited, {
                status: 403,
                url: url,
                message: 'MeioNovel has temporarily blocked access' +
                    (typeof data.pesan === 'string' ? ': "' + data.pesan + '"' : '.') +
                    ' Wait a while, then open the site in WebView and try again.',
            });
        }
        return data;
    };
    MeioNovel.prototype.lockedError = function (url) {
        return (0, pluginError_1.createPluginError)(pluginError_1.PluginError.AuthRequired, {
            url: url,
            message: 'Chapter not available here - it may be locked on MeioNovel (coins or Premium). Open it in WebView.',
        });
    };
    MeioNovel.prototype.fetchHtml = function (url, notFoundCode) {
        return __awaiter(this, void 0, void 0, function () {
            var res, html;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        res = _a.sent();
                        return [4 /*yield*/, res.text()];
                    case 2:
                        html = _a.sent();
                        // The Cloudflare check answers 403: report it as "open in WebView".
                        (0, pluginError_1.assertNoChallenge)(html, url, res.url);
                        this.parseBody(html, url);
                        (0, pluginError_1.checkResponse)(res, { notFoundCode: notFoundCode });
                        return [2 /*return*/, html];
                }
            });
        });
    };
    /** POST to one of the site's `/baca/*` endpoints the way its own script does. */
    MeioNovel.prototype.postJson = function (endpoint, csrf, referer, body) {
        return __awaiter(this, void 0, void 0, function () {
            var res, text, parsed, data;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(endpoint, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/json',
                                'Accept': 'application/json',
                                'X-CSRF-TOKEN': csrf,
                                'X-Requested-With': 'XMLHttpRequest',
                                'Referer': referer,
                                'Origin': this.site.replace(/\/+$/, ''),
                            },
                            body: JSON.stringify(body),
                        })];
                    case 1:
                        res = _a.sent();
                        return [4 /*yield*/, res.text()];
                    case 2:
                        text = _a.sent();
                        parsed = this.parseBody(text, endpoint);
                        if (!parsed)
                            (0, pluginError_1.assertNoChallenge)(text, endpoint, res.url);
                        data = parsed || {};
                        if (res.status === 419) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                status: 419,
                                url: endpoint,
                                message: 'MeioNovel session expired. Open the site in WebView, then try again.',
                            });
                        }
                        if (!res.ok) {
                            throw (0, pluginError_1.createPluginError)(res.status === 429 ? pluginError_1.PluginError.RateLimited : pluginError_1.PluginError.NetworkError, {
                                status: res.status,
                                url: endpoint,
                                message: typeof data.pesan === 'string' ? data.pesan : undefined,
                            });
                        }
                        return [2 /*return*/, data];
                }
            });
        });
    };
    /**
     * The novel page loads its chapter list with `POST /baca/daftar`, using a
     * token embedded in `chapterList(JSON.parse('…'))`. Long lists are split
     * into pages of 100 (`?page=N`); like the site, each page is one page load
     * plus one list request.
     */
    MeioNovel.prototype.fetchChapterList = function (html, pageUrl, novelPath, page) {
        return __awaiter(this, void 0, void 0, function () {
            var configMatch, csrf, config, data, $, chapters, totalPages;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        configMatch = html.match(/chapterList\(JSON\.parse\('([^']+)'\)\)/);
                        csrf = html.match(/<meta name="csrf-token" content="([^"]+)"/);
                        if (!configMatch || !csrf) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, { url: pageUrl });
                        }
                        config = JSON.parse(
                        // A JS string literal holding JSON: `\u0022` is `"`, `\\\/` is `/`.
                        configMatch[1].replace(/\\u0022/g, '"').replace(/\\+\//g, '/'));
                        if (!config.url || !config.token) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, { url: pageUrl });
                        }
                        return [4 /*yield*/, this.postJson(config.url, csrf[1], pageUrl, {
                                novel: config.novel,
                                token: config.token,
                                params: page === '1' ? {} : { page: page },
                            })];
                    case 1:
                        data = _a.sent();
                        if (typeof data.html !== 'string') {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, { url: config.url });
                        }
                        $ = (0, cheerio_1.load)(data.html);
                        chapters = [];
                        $('[data-chapter-scroll]').each(function (_, group) {
                            // Light novels group chapters under a "Volume N" heading.
                            var volume = $(group).prev('h3').find('span').first().text().trim();
                            // `.trap-link` rows are hidden honeypot links; never follow them.
                            $(group)
                                .find('a[id^="ch-"]')
                                .not('.trap-link')
                                .each(function (_, el) {
                                var path = _this.toPath($(el).attr('href'));
                                if (!path || path === novelPath || path.indexOf(novelPath) !== 0) {
                                    return;
                                }
                                var label = $(el).children('span').first().text().trim();
                                var title = $(el).children('span').eq(1).text().trim();
                                var number = label.match(/(\d+(?:\.\d+)?)/);
                                chapters.push({
                                    name: (volume ? volume + ' ' : '') +
                                        (label || 'Chapter') +
                                        (title ? ' - ' + title : ''),
                                    path: path,
                                    releaseTime: $(el).find('time').attr('datetime') || undefined,
                                    chapterNumber: !volume && number ? parseFloat(number[1]) : undefined,
                                    page: page,
                                });
                            });
                        });
                        totalPages = 1;
                        $('nav a[href*="page="]').each(function (_, el) {
                            var match = ($(el).attr('href') || '').match(/[?&]page=(\d+)/);
                            if (match && Number(match[1]) > totalPages) {
                                totalPages = Number(match[1]);
                            }
                        });
                        return [2 /*return*/, { chapters: chapters, totalPages: totalPages }];
                }
            });
        });
    };
    MeioNovel.prototype.parsePage = function (novelPath, page) {
        return __awaiter(this, void 0, void 0, function () {
            var path, url, html, list;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        path = this.novelPathOf(novelPath);
                        url = this.url(path) + (page === '1' ? '' : '?page=' + page);
                        return [4 /*yield*/, this.fetchHtml(url, pluginError_1.PluginError.NovelNotFound)];
                    case 1:
                        html = _a.sent();
                        return [4 /*yield*/, this.fetchChapterList(html, url, path, page)];
                    case 2:
                        list = _a.sent();
                        return [2 /*return*/, { chapters: list.chapters }];
                }
            });
        });
    };
    /** Paths saved by the madara version look like `novel/<slug>/`. */
    MeioNovel.prototype.novelPathOf = function (novelPath) {
        return novelPath.replace(/^\/+/, '').replace(/\/*$/, '/');
    };
    MeioNovel.prototype.readConfig = function (html, key) {
        var match = html.match(new RegExp(key + ":\\s*'([^']*)'"));
        return match ? match[1].replace(/\\\//g, '/') : undefined;
    };
    MeioNovel.prototype.parseCards = function ($) {
        var _this = this;
        var novels = [];
        $('main article').each(function (_, el) {
            var link = $(el).find('h3 a').first();
            var path = _this.toPath(link.attr('href'));
            if (!path || !/^novel\/[^/]+\/$/.test(path))
                return;
            novels.push({
                name: link.text().trim(),
                path: path,
                cover: $(el).find('img').first().attr('src'),
            });
        });
        return novels;
    };
    MeioNovel.prototype.browse = function (params) {
        return __awaiter(this, void 0, void 0, function () {
            var html;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.fetchHtml(this.site + 'jelajahi?' + params.join('&'), pluginError_1.PluginError.NotFound)];
                    case 1:
                        html = _a.sent();
                        return [2 /*return*/, this.parseCards((0, cheerio_1.load)(html))];
                }
            });
        });
    };
    MeioNovel.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var params, _i, _c, genre;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_d) {
                params = [
                    'sort=' + (showLatestNovels ? 'terbaru' : filters.sort.value),
                    'page=' + pageNo,
                ];
                if (filters.type.value)
                    params.push('type=' + filters.type.value);
                if (filters.status.value)
                    params.push('status=' + filters.status.value);
                if (filters.jalur.value)
                    params.push('jalur=' + filters.jalur.value);
                if (filters.genres.value.length) {
                    for (_i = 0, _c = filters.genres.value; _i < _c.length; _i++) {
                        genre = _c[_i];
                        params.push('genre%5B%5D=' + genre);
                    }
                    params.push('op=' + filters.genreMode.value);
                }
                return [2 /*return*/, this.browse(params)];
            });
        });
    };
    MeioNovel.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var path, url, html, $, title, details, novel, badge, status, rating, count, list;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        path = this.novelPathOf(novelPath);
                        url = this.url(path);
                        return [4 /*yield*/, this.fetchHtml(url, pluginError_1.PluginError.NovelNotFound)];
                    case 1:
                        html = _b.sent();
                        $ = (0, cheerio_1.load)(html);
                        title = $('main h1').first();
                        details = title.parent();
                        novel = {
                            path: path,
                            totalPages: 1,
                            name: title.text().trim() || 'Untitled',
                            cover: $('main img[alt^="Cover"]').first().attr('src'),
                            author: details
                                .find('a[href*="/novel-author/"]')
                                .map(function (_, el) { return $(el).text().trim(); })
                                .get()
                                .join(', '),
                            artist: details
                                .find('a[href*="/novel-artist/"]')
                                .map(function (_, el) { return $(el).text().trim(); })
                                .get()
                                .join(', '),
                            genres: details
                                .find('a[href*="/novel-genre/"]')
                                .map(function (_, el) { return $(el).text().trim(); })
                                .get()
                                .join(','),
                            summary: details
                                .find('p.m-0.mb-3')
                                .map(function (_, el) { return $(el).text().trim(); })
                                .get()
                                .filter(Boolean)
                                .join('\n\n'),
                        };
                        badge = details.find('span').first().text();
                        status = (_a = badge.split('·').pop()) === null || _a === void 0 ? void 0 : _a.trim().toLowerCase();
                        if (status === 'berjalan')
                            novel.status = novelStatus_1.NovelStatus.Ongoing;
                        else if (status === 'tamat')
                            novel.status = novelStatus_1.NovelStatus.Completed;
                        else if (status === 'hiatus')
                            novel.status = novelStatus_1.NovelStatus.OnHiatus;
                        else if (status === 'dihentikan')
                            novel.status = novelStatus_1.NovelStatus.Cancelled;
                        rating = parseFloat($('[data-rating-average]').first().text().replace(',', '.'));
                        if (rating > 0) {
                            novel.rating = rating;
                            count = parseInt($('[data-rating-total]').first().text().replace(/\D/g, ''), 10);
                            if (count)
                                novel.ratingCount = count;
                        }
                        return [4 /*yield*/, this.fetchChapterList(html, url, path, '1')];
                    case 2:
                        list = _b.sent();
                        novel.chapters = list.chapters;
                        novel.totalPages = list.totalPages;
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    MeioNovel.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var url, html, token, contentUrl, chapterId, csrf, data, error_1, _a, code, status_1, content;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        url = this.url(chapterPath);
                        return [4 /*yield*/, this.fetchHtml(url, pluginError_1.PluginError.ChapterNotFound)];
                    case 1:
                        html = _b.sent();
                        token = this.readConfig(html, 'contentToken');
                        contentUrl = this.readConfig(html, 'contentUrl');
                        chapterId = html.match(/chapterId:\s*(\d+)/);
                        csrf = html.match(/<meta name="csrf-token" content="([^"]+)"/);
                        // A free chapter's page always embeds a content token. Without one the
                        // text is not offered to an anonymous reader (most likely a coin/Premium
                        // chapter), so say so instead of returning an empty chapter.
                        if (!token) {
                            throw this.lockedError(url);
                        }
                        if (!contentUrl || !chapterId || !csrf) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, { url: url });
                        }
                        _b.label = 2;
                    case 2:
                        _b.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, this.postJson(contentUrl, csrf[1], url, {
                                chapter: Number(chapterId[1]),
                                token: token,
                            })];
                    case 3:
                        data = _b.sent();
                        return [3 /*break*/, 5];
                    case 4:
                        error_1 = _b.sent();
                        _a = error_1, code = _a.code, status_1 = _a.status;
                        if (code === pluginError_1.PluginError.NetworkError &&
                            (status_1 === 401 || status_1 === 402 || status_1 === 403)) {
                            throw this.lockedError(url);
                        }
                        throw error_1;
                    case 5:
                        if (typeof data.k !== 'string' || !Array.isArray(data.p)) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                url: contentUrl,
                            });
                        }
                        content = decodeContent(data.k, data.p);
                        if (!content.trim()) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, { url: url });
                        }
                        return [2 /*return*/, content];
                }
            });
        });
    };
    MeioNovel.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, this.browse([
                        'q=' + encodeURIComponent(searchTerm.trim()),
                        'page=' + pageNo,
                    ])];
            });
        });
    };
    return MeioNovel;
}());
var BASE64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
// Hermes has no atob/TextDecoder, so base64 and UTF-8 are decoded by hand.
function base64ToBytes(input) {
    var clean = input.replace(/[^A-Za-z0-9+/]/g, '');
    var bytes = [];
    var buffer = 0;
    var bits = 0;
    for (var _i = 0, clean_1 = clean; _i < clean_1.length; _i++) {
        var char = clean_1[_i];
        buffer = ((buffer << 6) | BASE64.indexOf(char)) & 0xffffff;
        bits += 6;
        if (bits >= 8) {
            bits -= 8;
            bytes.push((buffer >> bits) & 0xff);
        }
    }
    return bytes;
}
function utf8Decode(bytes) {
    var out = '';
    var i = 0;
    while (i < bytes.length) {
        var b = bytes[i++];
        var cp = void 0;
        if (b < 0x80) {
            cp = b;
        }
        else if (b >= 0xf0) {
            cp =
                ((b & 0x07) << 18) |
                    ((bytes[i++] & 0x3f) << 12) |
                    ((bytes[i++] & 0x3f) << 6) |
                    (bytes[i++] & 0x3f);
        }
        else if (b >= 0xe0) {
            cp =
                ((b & 0x0f) << 12) | ((bytes[i++] & 0x3f) << 6) | (bytes[i++] & 0x3f);
        }
        else {
            cp = ((b & 0x1f) << 6) | (bytes[i++] & 0x3f);
        }
        if (cp > 0xffff) {
            cp -= 0x10000;
            out += String.fromCharCode(0xd800 + (cp >> 10), 0xdc00 + (cp & 0x3ff));
        }
        else {
            out += String.fromCharCode(cp);
        }
    }
    return out;
}
/** Same decoding as the site's reader script (`wa()` in its app bundle). */
function decodeContent(key, parts) {
    var keyBytes = base64ToBytes(key);
    // Join the decrypted bytes of every part first and decode UTF-8 once, so a
    // character split across two parts is still decoded correctly.
    var bytes = [];
    for (var _i = 0, _a = parts.slice().sort(function (a, b) { return a[0] - b[0]; }); _i < _a.length; _i++) {
        var _b = _a[_i], offset = _b[0], chunk = _b[1];
        var partBytes = base64ToBytes(chunk);
        for (var i = 0; i < partBytes.length; i++) {
            bytes.push(partBytes[i] ^ keyBytes[(i + offset) % keyBytes.length]);
        }
    }
    return utf8Decode(bytes);
}
exports.default = new MeioNovel();
