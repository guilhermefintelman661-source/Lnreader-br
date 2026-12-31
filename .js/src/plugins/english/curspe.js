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
var pluginError_1 = require("@libs/pluginError");
var storage_1 = require("@libs/storage");
var cheerio_1 = require("cheerio");
/**
 * curspe.com is WordPress (theme JormunTL). Its REST API needs a login, so
 * the plugin reads the pages a visitor gets:
 *
 * - browse: `/novels/?orderby=&status=&language=&genres=a,b&min_chapters=&pg=N`
 *   (24 per page; past the end the page says "No series match")
 * - search: `/?s=<term>&post_type=webnovel` (every match on one page)
 * - novel: `/novels/<slug>/`; the whole chapter list is in the page as
 *   `a.wn-chapter-item[data-locked="0|1"]`
 * - chapter: `/novels/<slug>/<chapter>/`, text in `.chapter-content`; a
 *   premium chapter shows `.locked-chapter-overlay` instead
 *
 * Paths: `novels/<slug>` and `novels/<slug>/<chapter>`.
 */
var SITE = 'https://curspe.com/';
var clean = function (s) {
    return String(s !== null && s !== void 0 ? s : '')
        .replace(/\s+/g, ' ')
        .trim();
};
var absolute = function (u) {
    if (!u)
        return undefined;
    if (/^https?:/i.test(u))
        return u;
    if (u.startsWith('//'))
        return 'https:' + u;
    return SITE + u.replace(/^\/+/, '');
};
/** A curspe.com URL as a path (`novels/...`, no slashes at the ends). */
var pathOf = function (url) {
    var m = String(url || '').match(/^https?:\/\/(?:www\.)?curspe\.com\/(novels\/[^?#]+?)\/?(?:[?#].*)?$/i);
    return m ? m[1].replace(/\/+$/, '') : null;
};
var MONTHS = {
    jan: 1,
    feb: 2,
    mar: 3,
    apr: 4,
    may: 5,
    jun: 6,
    jul: 7,
    aug: 8,
    sep: 9,
    oct: 10,
    nov: 11,
    dec: 12,
};
/** "Mar 7, 2026" -> "2026-03-07" (by hand: no time-zone shift). */
var isoDate = function (text) {
    var m = clean(text).match(/^([A-Za-z]{3})[a-z]*\.? (\d{1,2}), (\d{4})$/);
    var month = m && MONTHS[m[1].toLowerCase()];
    if (!m || !month)
        return undefined;
    return (m[3] + '-' + String(month).padStart(2, '0') + '-' + m[2].padStart(2, '0'));
};
var STATUS = {
    translating: novelStatus_1.NovelStatus.Ongoing,
    ongoing: novelStatus_1.NovelStatus.Ongoing,
    completed: novelStatus_1.NovelStatus.Completed,
    'on hold': novelStatus_1.NovelStatus.OnHiatus,
    hiatus: novelStatus_1.NovelStatus.OnHiatus,
    dropped: novelStatus_1.NovelStatus.Cancelled,
    licensed: novelStatus_1.NovelStatus.Licensed,
};
var CurspePlugin = /** @class */ (function () {
    function CurspePlugin() {
        this.id = 'curspe';
        this.name = 'Curspe';
        this.icon = 'src/en/curspe/icon.png';
        this.site = SITE;
        this.version = '1.0.0';
        this.pluginSettings = {
            hideLocked: {
                value: false,
                label: 'Hide locked chapters',
                type: 'Switch',
            },
        };
        // The options the site's own browse page offers; several genres must all
        // match.
        this.filters = {
            sort: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Sort',
                value: 'views',
                options: [
                    { label: 'Most viewed', value: 'views' },
                    { label: 'Newest', value: 'date' },
                    { label: 'Trending', value: 'trending' },
                    { label: 'Most favourited', value: 'favorites' },
                    { label: 'Top rated', value: 'rating' },
                    { label: 'Most chapters', value: 'chapters' },
                    { label: 'Title A-Z', value: 'title' },
                ],
            },
            status: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Status',
                value: '',
                options: [
                    { label: 'All', value: '' },
                    { label: 'Translating', value: 'translating' },
                    { label: 'Completed', value: 'completed' },
                    { label: 'On hold', value: 'onhold' },
                    { label: 'Hiatus', value: 'hiatus' },
                    { label: 'Dropped', value: 'dropped' },
                    { label: 'Licensed', value: 'licensed' },
                ],
            },
            language: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Original language',
                value: '',
                options: [
                    { label: 'All', value: '' },
                    { label: 'Chinese', value: 'chinese' },
                    { label: 'Japanese', value: 'japanese' },
                    { label: 'Korean', value: 'korean' },
                ],
            },
            minChapters: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Minimum chapters',
                value: '',
                options: [
                    { label: 'Any length', value: '' },
                    { label: '10+', value: '10' },
                    { label: '25+', value: '25' },
                    { label: '50+', value: '50' },
                    { label: '100+', value: '100' },
                    { label: '200+', value: '200' },
                    { label: '500+', value: '500' },
                ],
            },
            genres: {
                type: filterInputs_1.FilterTypes.CheckboxGroup,
                label: 'Genres (all of)',
                value: [],
                options: [
                    { label: 'Action', value: 'action' },
                    { label: 'Adult', value: 'adult' },
                    { label: 'Adventure', value: 'adventure' },
                    { label: 'Arts', value: 'arts' },
                    { label: 'Comedy', value: 'comedy' },
                    { label: 'Cultivation', value: 'cultivation' },
                    { label: 'Drama', value: 'drama' },
                    { label: 'Ecchi', value: 'ecchi' },
                    { label: 'Fantasy', value: 'fantasy' },
                    { label: 'Game', value: 'game' },
                    { label: 'Gender Bender', value: 'gender-bender' },
                    { label: 'Harem', value: 'harem' },
                    { label: 'Historical', value: 'historical' },
                    { label: 'Horror', value: 'horror' },
                    { label: 'Josei', value: 'josei' },
                    { label: 'Martial', value: 'martial' },
                    { label: 'Martial Arts', value: 'martial-arts' },
                    { label: 'Mature', value: 'mature' },
                    { label: 'Mecha', value: 'mecha' },
                    { label: 'Modern Day', value: 'modern-day' },
                    { label: 'Mystery', value: 'mystery' },
                    { label: 'Psychological', value: 'psychological' },
                    { label: 'Reincarnation', value: 'reincarnation' },
                    { label: 'Romance', value: 'romance' },
                    { label: 'School Life', value: 'school-life' },
                    { label: 'Sci-Fi', value: 'sci-fi' },
                    { label: 'Seinen', value: 'seinen' },
                    { label: 'Shoujo', value: 'shoujo' },
                    { label: 'Shoujo Ai', value: 'shoujo-ai' },
                    { label: 'Shounen', value: 'shounen' },
                    { label: 'Slice of Life', value: 'slice-of-life' },
                    { label: 'Smut', value: 'smut' },
                    { label: 'Sports', value: 'sports' },
                    { label: 'Supernatural', value: 'supernatural' },
                    { label: 'System', value: 'system' },
                    { label: 'Tragedy', value: 'tragedy' },
                    { label: 'Transmigration', value: 'transmigration' },
                    { label: 'Virtual Reality', value: 'virtual-reality' },
                    { label: 'Wuxia', value: 'wuxia' },
                    { label: 'Xianxia', value: 'xianxia' },
                    { label: 'Xuanhuan', value: 'xuanhuan' },
                    { label: 'Yuri', value: 'yuri' },
                ],
            },
        };
        this.resolveUrl = function (path) {
            return SITE + path.replace(/^\/+|\/+$/g, '') + '/';
        };
    }
    CurspePlugin.prototype.fetchPage = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var r, html;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url, { headers: { Accept: 'text/html' } })];
                    case 1:
                        r = _a.sent();
                        (0, pluginError_1.checkResponse)(r, { search: url.includes('?s=') });
                        return [4 /*yield*/, r.text()];
                    case 2:
                        html = _a.sent();
                        (0, pluginError_1.assertNoChallenge)(html, url, r.url);
                        return [2 /*return*/, (0, cheerio_1.load)(html)];
                }
            });
        });
    };
    CurspePlugin.prototype.layoutChanged = function (what, url) {
        return (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
            message: "Curspe's ".concat(what, ": its layout changed."),
            url: url,
        });
    };
    CurspePlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var query, genres, url, $, cards, novels;
            var _c, _d, _e, _f, _g;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_h) {
                switch (_h.label) {
                    case 0:
                        query = [
                            'orderby=' +
                                encodeURIComponent(showLatestNovels ? 'date' : ((_c = filters === null || filters === void 0 ? void 0 : filters.sort) === null || _c === void 0 ? void 0 : _c.value) || 'views'),
                        ];
                        if ((_d = filters === null || filters === void 0 ? void 0 : filters.status) === null || _d === void 0 ? void 0 : _d.value) {
                            query.push('status=' + encodeURIComponent(filters.status.value));
                        }
                        if ((_e = filters === null || filters === void 0 ? void 0 : filters.language) === null || _e === void 0 ? void 0 : _e.value) {
                            query.push('language=' + encodeURIComponent(filters.language.value));
                        }
                        if ((_f = filters === null || filters === void 0 ? void 0 : filters.minChapters) === null || _f === void 0 ? void 0 : _f.value) {
                            query.push('min_chapters=' + encodeURIComponent(filters.minChapters.value));
                        }
                        genres = ((_g = filters === null || filters === void 0 ? void 0 : filters.genres) === null || _g === void 0 ? void 0 : _g.value) || [];
                        if (genres.length) {
                            query.push('genres=' + genres.map(encodeURIComponent).join(','));
                        }
                        if (pageNo > 1)
                            query.push('pg=' + pageNo);
                        url = SITE + 'novels/?' + query.join('&');
                        return [4 /*yield*/, this.fetchPage(url)];
                    case 1:
                        $ = _h.sent();
                        cards = $('article.jarc-card');
                        if (!cards.length) {
                            if (/No series match/i.test($('body').text()))
                                return [2 /*return*/, []];
                            throw this.layoutChanged('browse page has no novel cards', url);
                        }
                        novels = [];
                        cards.each(function (_, el) {
                            var link = $(el).find('a.jarc-name').first();
                            var path = pathOf(link.attr('href'));
                            if (!path)
                                return;
                            novels.push({
                                name: clean(link.text()),
                                path: path,
                                cover: absolute($(el).find('a.jarc-cover img').first().attr('src')),
                            });
                        });
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    CurspePlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var url, $, novels, seen;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        // Every match is on the first results page; later pages are 404.
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        url = SITE + '?s=' + encodeURIComponent(searchTerm) + '&post_type=webnovel';
                        return [4 /*yield*/, this.fetchPage(url)];
                    case 1:
                        $ = _a.sent();
                        novels = [];
                        seen = {};
                        $('article').each(function (_, el) {
                            var link = $(el).find('h3 a, h2 a').first();
                            var path = pathOf(link.attr('href'));
                            if (!path || path.split('/').length !== 2 || seen[path])
                                return;
                            seen[path] = true;
                            novels.push({
                                name: clean(link.text()),
                                path: path,
                                cover: absolute($(el).find('img').first().attr('src')),
                            });
                        });
                        if (!novels.length && !/No Results Found/i.test($('body').text())) {
                            throw this.layoutChanged('search page has no results and no notice', url);
                        }
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    CurspePlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var slug, path, url, $, name, meta, hideLocked, chapters, seen, novel, cover, synopsis, summary, status, genres;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        slug = novelPath.replace(/^\/+|\/+$/g, '').split('/')[1];
                        if (!slug) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.NovelNotFound, {
                                message: 'Not a Curspe novel path: ' + novelPath,
                            });
                        }
                        path = 'novels/' + slug;
                        url = SITE + path + '/';
                        return [4 /*yield*/, this.fetchPage(url)];
                    case 1:
                        $ = _a.sent();
                        name = clean($('h1.wn-title').first().text());
                        if (!name) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.NovelNotFound, { url: url });
                        }
                        meta = {};
                        $('.wn-meta-row').each(function (_, el) {
                            meta[clean($(el).find('.wn-meta-label').text()).toLowerCase()] = clean($(el).find('.wn-meta-value').text());
                        });
                        hideLocked = storage_1.storage.get('hideLocked');
                        chapters = [];
                        seen = {};
                        $('a.wn-chapter-item').each(function (_, el) {
                            var _a;
                            var a = $(el);
                            var chapterPath = pathOf(a.attr('href'));
                            if (!chapterPath || chapterPath.split('/').length < 3)
                                return;
                            if (seen[chapterPath])
                                return;
                            seen[chapterPath] = true;
                            var locked = a.attr('data-locked') === '1';
                            if (locked && hideLocked)
                                return;
                            var title = clean(a.find('.wn-chapter-title').first().text()) ||
                                clean(a.attr('data-title'));
                            var num = (_a = title.match(/chapter\s*([0-9]+(?:\.[0-9]+)?)/i)) === null || _a === void 0 ? void 0 : _a[1];
                            chapters.push({
                                name: (locked ? '🔒 ' : '') + title,
                                path: chapterPath,
                                releaseTime: isoDate(a.find('.wn-chapter-meta span').first().text()),
                                chapterNumber: num ? parseFloat(num) : undefined,
                            });
                        });
                        novel = { path: path, name: name, chapters: chapters };
                        cover = absolute($('.wn-cover img').first().attr('src'));
                        if (cover)
                            novel.cover = cover;
                        synopsis = $('.wn-synopsis').first();
                        summary = synopsis
                            .find('p')
                            .map(function (_, p) { return clean($(p).text()); })
                            .get()
                            .filter(Boolean)
                            .join('\n\n') || clean(synopsis.text());
                        if (summary)
                            novel.summary = summary;
                        if (meta.author)
                            novel.author = meta.author;
                        status = clean($('.wn-status-pill').first().text()).toLowerCase();
                        if (status)
                            novel.status = STATUS[status] || novelStatus_1.NovelStatus.Unknown;
                        genres = $('.wn-genre-list a.wn-genre')
                            .map(function (_, g) { return clean($(g).text()); })
                            .get();
                        if (genres.length)
                            novel.genres = genres.join(', ');
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    CurspePlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var url, $, content;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        url = SITE + chapterPath.replace(/^\/+|\/+$/g, '') + '/';
                        return [4 /*yield*/, this.fetchPage(url)];
                    case 1:
                        $ = _a.sent();
                        if ($('.locked-chapter-overlay').length) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.AuthRequired, {
                                message: 'This is a premium chapter on Curspe. Unlock it on curspe.com (signed in, in WebView), then reload it.',
                                url: url,
                            });
                        }
                        content = $('.chapter-content').first();
                        if (!content.length) {
                            throw this.layoutChanged('chapter page has no text block', url);
                        }
                        content
                            .find('script, style, noscript, ins, iframe, button, nav, form, .adsbygoogle, [class*="ad-slot"]')
                            .remove();
                        if (clean(content.text()).length < 20) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, { url: url });
                        }
                        return [2 /*return*/, (content.html() || '').trim()];
                }
            });
        });
    };
    return CurspePlugin;
}());
exports.default = new CurspePlugin();
