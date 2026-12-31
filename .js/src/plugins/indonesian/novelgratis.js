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
var SITE = 'https://novelgratis.com';
var PER_PAGE = 100;
var collapse = function (text) { return text.replace(/\s+/g, ' ').trim(); };
/** Site prints counts with thousand dots, e.g. "1.289 Chapter". */
var toCount = function (text) { return parseInt(text.replace(/\./g, ''), 10) || 0; };
var toDate = function (text) {
    var date = new Date(collapse(text));
    if (Number.isNaN(date.getTime()))
        return undefined;
    var pad = function (n) { return String(n).padStart(2, '0'); };
    return "".concat(date.getFullYear(), "-").concat(pad(date.getMonth() + 1), "-").concat(pad(date.getDate()));
};
/** Chapter bodies are a plain article; keep the markup, drop wrappers. */
var cleanChapterHtml = function (html, baseUrl) {
    var _a, _b;
    var $ = (0, cheerio_1.load)(html);
    var content = $('body').length ? $('body') : $.root();
    content.find('script, style, ins, noscript, iframe').remove();
    content.find('img').each(function (_, el) {
        var img = $(el);
        var src = img.attr('src');
        if (!(src === null || src === void 0 ? void 0 : src.trim())) {
            img.remove();
            return;
        }
        if (src.startsWith('data:'))
            return;
        try {
            img.attr('src', new URL(src.startsWith('//') ? "https:".concat(src) : src, baseUrl).href);
        }
        catch (_a) {
            // Leave unparsable sources untouched instead of dropping the image.
        }
    });
    content.find('*').each(function (_, el) {
        for (var _i = 0, _a = Object.keys(el.attribs || {}); _i < _a.length; _i++) {
            var name_1 = _a[_i];
            if (/^on/i.test(name_1))
                $(el).removeAttr(name_1);
        }
    });
    return (_b = (_a = content.html()) === null || _a === void 0 ? void 0 : _a.trim()) !== null && _b !== void 0 ? _b : '';
};
var NovelGratisPlugin = /** @class */ (function () {
    function NovelGratisPlugin() {
        this.id = 'novelgratis';
        this.name = 'NovelGratis';
        this.icon = 'src/id/novelgratis/icon.png';
        this.site = "".concat(SITE, "/");
        this.version = '1.0.0';
        this.filters = {
            sort: {
                label: 'Sort',
                value: '',
                type: filterInputs_1.FilterTypes.Picker,
                options: [
                    { label: 'Latest', value: '' },
                    { label: 'Rating', value: 'rating' },
                    { label: 'Most chapters', value: 'chapters' },
                    { label: 'Title A-Z', value: 'title' },
                ],
            },
            status: {
                label: 'Status',
                value: '',
                type: filterInputs_1.FilterTypes.Picker,
                options: [
                    { label: 'All', value: '' },
                    { label: 'Ongoing', value: 'OnGoing' },
                    { label: 'Completed', value: 'Completed' },
                ],
            },
            genre: {
                label: 'Genre',
                value: '',
                type: filterInputs_1.FilterTypes.Picker,
                options: [
                    { label: 'All', value: '' },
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
                    { label: 'Music', value: 'musik' },
                    { label: 'Mystery', value: 'mystery' },
                    { label: 'One shot', value: 'one-shot' },
                    { label: 'Psychological', value: 'psychological' },
                    { label: 'Reverse Harem', value: 'reverse-harem' },
                    { label: 'Romance', value: 'romance' },
                    { label: 'School Life', value: 'school-life' },
                    { label: 'Sci-fi', value: 'sci-fi' },
                    { label: 'Seinen', value: 'seinen' },
                    { label: 'Shoujo', value: 'shoujo' },
                    { label: 'Shounen', value: 'shounen' },
                    { label: 'Slice of Life', value: 'slice-of-life' },
                    { label: 'Sports', value: 'sports' },
                    { label: 'Supernatural', value: 'supernatural' },
                    { label: 'Tragedy', value: 'tragedy' },
                    { label: 'Wuxia', value: 'wuxia' },
                    { label: 'Xianxia', value: 'xianxia' },
                    { label: 'Xuanhuan', value: 'xuanhuan' },
                ],
            },
        };
        this.resolveUrl = function (path) {
            if (path.startsWith('http'))
                return path;
            return "".concat(SITE, "/").concat(path.replace(/^\/+/, ''));
        };
    }
    NovelGratisPlugin.prototype.fetchHtml = function (url, options) {
        return __awaiter(this, void 0, void 0, function () {
            var attempt, response, html;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        attempt = 1;
                        _a.label = 1;
                    case 1: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 2:
                        response = _a.sent();
                        return [4 /*yield*/, response.text()];
                    case 3:
                        html = _a.sent();
                        if (!(response.status === 503 && attempt < 2)) return [3 /*break*/, 5];
                        return [4 /*yield*/, new Promise(function (resolve) { return setTimeout(resolve, 1200); })];
                    case 4:
                        _a.sent();
                        return [3 /*break*/, 6];
                    case 5:
                        (0, pluginError_1.assertNoChallenge)(html, url, response.url);
                        (0, pluginError_1.checkResponse)(response, options);
                        return [2 /*return*/, html];
                    case 6:
                        attempt++;
                        return [3 /*break*/, 1];
                    case 7: return [2 /*return*/];
                }
            });
        });
    };
    NovelGratisPlugin.prototype.parseNovelCards = function ($) {
        var novels = [];
        var seen = new Set();
        $('.novel-grid a[href^="/daftar-pustaka/"]').each(function (_, el) {
            var card = $(el);
            var slug = (card.attr('href') || '').replace(/^\/daftar-pustaka\//, '');
            if (!slug || slug.includes('/') || seen.has(slug))
                return;
            seen.add(slug);
            var cover = card.find('img').first().attr('src');
            novels.push({
                name: collapse(card.find('.novel-title').first().text()) || slug,
                cover: (cover === null || cover === void 0 ? void 0 : cover.startsWith('/')) ? "".concat(SITE).concat(cover) : cover,
                path: "daftar-pustaka/".concat(slug),
            });
        });
        return novels;
    };
    NovelGratisPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var page, genre, sort, status, params, base, query, html;
            var _c, _d, _e;
            var filters = _b.filters, showLatestNovels = _b.showLatestNovels;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        page = Math.max(1, pageNo || 1);
                        genre = ((_c = filters === null || filters === void 0 ? void 0 : filters.genre) === null || _c === void 0 ? void 0 : _c.value) || '';
                        sort = showLatestNovels ? '' : ((_d = filters === null || filters === void 0 ? void 0 : filters.sort) === null || _d === void 0 ? void 0 : _d.value) || '';
                        status = ((_e = filters === null || filters === void 0 ? void 0 : filters.status) === null || _e === void 0 ? void 0 : _e.value) || '';
                        params = new URLSearchParams();
                        if (sort)
                            params.set('sort', sort);
                        if (status)
                            params.set('status', status);
                        if (page > 1)
                            params.set('page', String(page));
                        base = genre ? "/genre/".concat(genre) : '/daftar-pustaka';
                        query = params.toString();
                        return [4 /*yield*/, this.fetchHtml("".concat(SITE).concat(base).concat(query ? "?".concat(query) : ''))];
                    case 1:
                        html = _f.sent();
                        return [2 /*return*/, this.parseNovelCards((0, cheerio_1.load)(html))];
                }
            });
        });
    };
    NovelGratisPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var path, slug, html, $, statusText, status, rating, total, release;
            var _a;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        path = novelPath.replace(/^\/+/, '');
                        slug = path.split('/').pop() || path;
                        return [4 /*yield*/, this.fetchHtml("".concat(SITE, "/").concat(path), {
                                notFoundCode: pluginError_1.PluginError.NovelNotFound,
                            })];
                    case 1:
                        html = _c.sent();
                        $ = (0, cheerio_1.load)(html);
                        statusText = collapse($('.novel-status-text').first().text()).toLowerCase();
                        status = statusText.includes('tamat')
                            ? novelStatus_1.NovelStatus.Completed
                            : statusText.includes('ongoing')
                                ? novelStatus_1.NovelStatus.Ongoing
                                : statusText.includes('hiatus')
                                    ? novelStatus_1.NovelStatus.OnHiatus
                                    : novelStatus_1.NovelStatus.Unknown;
                        rating = parseFloat($('.rating-score').first().text().trim());
                        total = toCount($('.chapter-list-head strong').first().text());
                        release = (_b = /Rilis\s+(\d{4})/.exec(collapse($('.detail-meta-row').first().text()))) === null || _b === void 0 ? void 0 : _b[1];
                        _a = {
                            path: path,
                            name: collapse($('.novel-detail-info h1').first().text()),
                            cover: $('.novel-detail-cover img').first().attr('src') ||
                                $('meta[property="og:image"]').attr('content') ||
                                undefined,
                            author: collapse($('.novel-detail-info')
                                .find('strong:contains("Author")')
                                .next()
                                .text()) || undefined,
                            summary: collapse($('.synopsis').first().text()) || undefined,
                            genres: $('.detail-genre-row a')
                                .map(function (_, el) { return collapse($(el).text()); })
                                .get()
                                .filter(Boolean)
                                .join(', ') || undefined,
                            status: status,
                            rating: Number.isFinite(rating) && rating > 0 ? rating : undefined,
                            info: [
                                { label: 'Chapters', value: total ? String(total) : '' },
                                { label: 'Released', value: release || '' },
                            ].filter(function (item) { return item.value; })
                        };
                        return [4 /*yield*/, this.fetchChapters(slug, total, $)];
                    case 2: return [2 /*return*/, (_a.chapters = _c.sent(),
                            _a)];
                }
            });
        });
    };
    NovelGratisPlugin.prototype.fetchChapters = function (slug, total, firstPage) {
        return __awaiter(this, void 0, void 0, function () {
            var chapters, seen, pages, _loop_1, this_1, cp, state_1;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        chapters = [];
                        seen = new Set();
                        pages = Math.min(60, Math.max(1, Math.ceil(total / PER_PAGE)));
                        _loop_1 = function (cp) {
                            var source, $, _b, _c, found;
                            return __generator(this, function (_d) {
                                switch (_d.label) {
                                    case 0:
                                        source = cp === 1 && firstPage;
                                        if (!source) return [3 /*break*/, 1];
                                        _b = source;
                                        return [3 /*break*/, 3];
                                    case 1:
                                        _c = cheerio_1.load;
                                        return [4 /*yield*/, this_1.fetchHtml("".concat(SITE, "/daftar-pustaka/").concat(slug, "?cp=").concat(cp, "#chapters"))];
                                    case 2:
                                        _b = _c.apply(void 0, [_d.sent()]);
                                        _d.label = 3;
                                    case 3:
                                        $ = _b;
                                        found = [];
                                        $('.chapter-item').each(function (_, el) {
                                            var item = $(el);
                                            var href = item.attr('href') || '';
                                            var path = href.replace(/^\/+/, '');
                                            if (!/^[^/]+\/chapter-\d+$/.test(path) || seen.has(path))
                                                return;
                                            seen.add(path);
                                            var number = parseInt(path.split('chapter-').pop() || '', 10);
                                            found.push({
                                                name: collapse(item.find('.chapter-item-title').first().text()) ||
                                                    "Chapter ".concat(number),
                                                path: path,
                                                chapterNumber: Number.isFinite(number) ? number : undefined,
                                                releaseTime: toDate(item.find('.ch-meta').first().text()),
                                            });
                                        });
                                        if (!found.length)
                                            return [2 /*return*/, "break"];
                                        chapters.push.apply(chapters, found);
                                        return [2 /*return*/];
                                }
                            });
                        };
                        this_1 = this;
                        cp = 1;
                        _a.label = 1;
                    case 1:
                        if (!(cp <= pages)) return [3 /*break*/, 4];
                        return [5 /*yield**/, _loop_1(cp)];
                    case 2:
                        state_1 = _a.sent();
                        if (state_1 === "break")
                            return [3 /*break*/, 4];
                        _a.label = 3;
                    case 3:
                        cp++;
                        return [3 /*break*/, 1];
                    case 4: return [2 /*return*/, chapters.sort(function (a, b) { return (a.chapterNumber || 0) - (b.chapterNumber || 0); })];
                }
            });
        });
    };
    NovelGratisPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var path, url, html, $, article, chapterText;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        path = chapterPath.replace(/^\/+/, '');
                        url = "".concat(SITE, "/").concat(path);
                        return [4 /*yield*/, this.fetchHtml(url, {
                                notFoundCode: pluginError_1.PluginError.ChapterNotFound,
                            })];
                    case 1:
                        html = _b.sent();
                        $ = (0, cheerio_1.load)(html);
                        article = $('article.reader-fallback').first();
                        if (!article.length) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, { url: url });
                        }
                        // Placeholder pages exist for chapters that have no text yet.
                        if (/Konten chapter ini belum tersedia/i.test(article.text())) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, { url: url });
                        }
                        chapterText = cleanChapterHtml((_a = article.html()) !== null && _a !== void 0 ? _a : '', url);
                        if (!chapterText) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, { url: url });
                        }
                        return [2 /*return*/, chapterText];
                }
            });
        });
    };
    NovelGratisPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var url, html, result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        url = "".concat(SITE, "/search?q=").concat(encodeURIComponent(searchTerm));
                        return [4 /*yield*/, this.fetchHtml(url, { search: true })];
                    case 1:
                        html = _a.sent();
                        result = this.parseNovelCards((0, cheerio_1.load)(html));
                        return [2 /*return*/, pageNo > 1 ? [] : result];
                }
            });
        });
    };
    return NovelGratisPlugin;
}());
exports.default = new NovelGratisPlugin();
