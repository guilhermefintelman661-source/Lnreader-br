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
var htmlparser2_1 = require("htmlparser2");
/**
 * brightnovels.com is a Laravel + Inertia app: the initial HTML embeds page
 * data JSON in `#app[data-page]`, and once the Inertia asset version is known
 * subsequent requests fetch compact partial JSON via `X-Inertia` headers.
 * A novel's chapter list comes from `series/<slug>/chapters` (JSON), which
 * returns `chapters` and `unlockedChapterIds`. A chapter is locked while
 * `is_premium` is true (or `price > 0` when `is_premium` is absent) and its
 * `id` is not in `unlockedChapterIds`; `unlocked_at` is the scheduled
 * auto-unlock timestamp, not a user-unlock flag. Locked chapters are marked 🔒.
 */
var SITE = 'https://brightnovels.com/';
var BLOCK_END_TAGS = new Set([
    'p',
    'div',
    'li',
    'h1',
    'h2',
    'h3',
    'h4',
    'h5',
    'h6',
]);
var extractDataPage = function (html) {
    var matched;
    var fallback;
    var parser = new htmlparser2_1.Parser({
        onopentag: function (_name, attribs) {
            var dataPage = attribs['data-page'];
            if (!dataPage)
                return;
            if (attribs.id === 'app') {
                matched = dataPage;
                parser.pause();
            }
            else if (fallback === undefined) {
                fallback = dataPage;
            }
        },
    });
    parser.write(html);
    parser.end();
    var raw = matched !== null && matched !== void 0 ? matched : fallback;
    if (!raw)
        return undefined;
    try {
        var parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object'
            ? parsed
            : undefined;
    }
    catch (_a) {
        return undefined;
    }
};
var htmlToText = function (html) {
    var parts = [];
    var hiddenDepth = 0;
    var parser = new htmlparser2_1.Parser({
        onopentag: function (name) {
            if (name === 'script' || name === 'style') {
                hiddenDepth++;
            }
            else if (hiddenDepth > 0) {
                hiddenDepth++;
            }
            else if (name === 'br') {
                parts.push('\n');
            }
        },
        ontext: function (text) {
            if (hiddenDepth === 0)
                parts.push(text);
        },
        onclosetag: function (name) {
            if (hiddenDepth > 0) {
                hiddenDepth--;
            }
            else if (BLOCK_END_TAGS.has(name)) {
                parts.push('\n');
            }
        },
    });
    parser.write(html);
    parser.end();
    return parts
        .join('')
        .split('\n')
        .map(function (line) { return line.replace(/\s+/g, ' ').trim(); })
        .join('\n')
        .replace(/\n{3,}/g, '\n\n')
        .trim();
};
var hasReadableContent = function (html) {
    return /<img\b/i.test(html) || htmlToText(html).length > 0;
};
var mapStatus = function (storyState) {
    switch ((storyState || '').toLowerCase().trim()) {
        case 'ongoing':
            return novelStatus_1.NovelStatus.Ongoing;
        case 'completed':
            return novelStatus_1.NovelStatus.Completed;
        case 'hiatus':
            return novelStatus_1.NovelStatus.OnHiatus;
        case 'dropped':
        case 'cancelled':
        case 'canceled':
            return novelStatus_1.NovelStatus.Cancelled;
        default:
            return undefined;
    }
};
var settle = function (promise) {
    return promise.then(function (value) { return ({ ok: true, value: value }); }, function (error) { return ({ ok: false, error: error }); });
};
var clean = function (s) {
    return String(s !== null && s !== void 0 ? s : '')
        .replace(/\s+/g, ' ')
        .trim();
};
var slugOf = function (path) {
    var m = path.match(/series\/([^/]+)/);
    return m ? m[1] : path.replace(/^\/+|\/+$/g, '').split('/')[0];
};
var coverUrl = function (n) {
    var _a;
    if (n.coverImage) {
        return n.coverImage.startsWith('/')
            ? SITE + n.coverImage.replace(/^\/+/, '')
            : n.coverImage;
    }
    return ((_a = n.cover) === null || _a === void 0 ? void 0 : _a.path) ? SITE + 'storage/' + n.cover.path : undefined;
};
var mapNovel = function (n) { return ({
    name: clean(n.title),
    path: 'series/' + n.slug,
    cover: coverUrl(n),
}); };
/**
 * Tag names to the site's slugs: lowercase, "/" and apostrophes dropped,
 * other runs of non-alphanumerics to "-" (matches every tag on the site).
 */
var tagSlugs = function (text) {
    return text
        .split(',')
        .map(function (t) {
        return t
            .toLowerCase()
            .replace(/['’/]/g, '')
            .replace(/[^a-z0-9]+/g, '-')
            .replace(/^-+|-+$/g, '');
    })
        .filter(Boolean);
};
var BrightNovelsPlugin = /** @class */ (function () {
    function BrightNovelsPlugin() {
        this.id = 'brightnovels';
        this.name = 'Bright Novels';
        this.icon = 'src/en/brightnovels/icon.png';
        this.site = SITE;
        this.version = '1.1.0';
        this.inertiaVersion = '';
        this.pluginSettings = {
            hideLocked: {
                value: false,
                label: 'Hide locked chapters',
                type: 'Switch',
            },
        };
        // What the site's /series page accepts: sort trending|updated|title (with
        // order=asc|desc), nothing = newest; status; genres and tags as
        // comma-separated slugs (any of). The site has hundreds of tags, so they are
        // typed by name.
        this.filters = {
            sort: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Sort',
                value: 'trending',
                options: [
                    { label: 'Trending', value: 'trending' },
                    { label: 'Newest', value: '' },
                    { label: 'Recently updated', value: 'updated' },
                    { label: 'Title A-Z', value: 'title:asc' },
                    { label: 'Title Z-A', value: 'title:desc' },
                ],
            },
            status: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Status',
                value: '',
                options: [
                    { label: 'All', value: '' },
                    { label: 'Ongoing', value: 'ongoing' },
                    { label: 'Completed', value: 'completed' },
                    { label: 'Hiatus', value: 'hiatus' },
                ],
            },
            genres: {
                type: filterInputs_1.FilterTypes.CheckboxGroup,
                label: 'Genres (any of)',
                value: [],
                options: [
                    { label: 'Action', value: 'action' },
                    { label: 'Adult', value: 'adult' },
                    { label: 'Adventure', value: 'adventure' },
                    { label: 'Comedy', value: 'comedy' },
                    { label: 'Drama', value: 'drama' },
                    { label: 'Ecchi', value: 'ecchi' },
                    { label: 'Fantasy', value: 'fantasy' },
                    { label: 'Gender Bender', value: 'gender-bender' },
                    { label: 'Harem', value: 'harem' },
                    { label: 'Historical', value: 'historical' },
                    { label: 'Horror', value: 'horror' },
                    { label: 'Josei', value: 'josei' },
                    { label: 'Martial Arts', value: 'martial-arts' },
                    { label: 'Mature', value: 'mature' },
                    { label: 'Mecha', value: 'mecha' },
                    { label: 'Mystery', value: 'mystery' },
                    { label: 'Psychological', value: 'psychological' },
                    { label: 'Romance', value: 'romance' },
                    { label: 'School Life', value: 'school-life' },
                    { label: 'Sci-fi', value: 'sci-fi' },
                    { label: 'Seinen', value: 'seinen' },
                    { label: 'Shoujo', value: 'shoujo' },
                    { label: 'Shoujo Ai', value: 'shoujo-ai' },
                    { label: 'Shounen', value: 'shounen' },
                    { label: 'Shounen Ai', value: 'shounen-ai' },
                    { label: 'Slice of Life', value: 'slice-of-life' },
                    { label: 'Smut', value: 'smut' },
                    { label: 'Sports', value: 'sports' },
                    { label: 'Supernatural', value: 'supernatural' },
                    { label: 'Tragedy', value: 'tragedy' },
                    { label: 'Wuxia', value: 'wuxia' },
                    { label: 'Xianxia', value: 'xianxia' },
                    { label: 'Xuanhuan', value: 'xuanhuan' },
                    { label: 'Yaoi', value: 'yaoi' },
                    { label: 'Yuri', value: 'yuri' },
                ],
            },
            tags: {
                type: filterInputs_1.FilterTypes.TextInput,
                label: 'Tags (names, comma-separated, any of)',
                value: '',
            },
        };
        this.resolveUrl = function (path) { return SITE + path.replace(/^\/+/, ''); };
    }
    BrightNovelsPlugin.prototype.fetchJson = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var r, text;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url, {
                            headers: {
                                Accept: 'application/json',
                                'X-Requested-With': 'XMLHttpRequest',
                            },
                        })];
                    case 1:
                        r = _a.sent();
                        (0, pluginError_1.checkResponse)(r);
                        return [4 /*yield*/, r.text()];
                    case 2:
                        text = _a.sent();
                        try {
                            return [2 /*return*/, JSON.parse(text)];
                        }
                        catch (_b) {
                            (0, pluginError_1.assertNoChallenge)(text, url, r.url);
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, { url: url });
                        }
                        return [2 /*return*/];
                }
            });
        });
    };
    BrightNovelsPlugin.prototype.captureVersion = function (page) {
        if (typeof page.version === 'string' && page.version) {
            this.inertiaVersion = page.version;
        }
    };
    BrightNovelsPlugin.prototype.parsePageObject = function (page) {
        if (page && page.props && typeof page.props === 'object') {
            this.captureVersion(page);
            return page.props;
        }
        return undefined;
    };
    BrightNovelsPlugin.prototype.parseHtmlProps = function (text, url, responseUrl) {
        (0, pluginError_1.assertNoChallenge)(text, url, responseUrl);
        var props = this.parsePageObject(extractDataPage(text));
        if (props)
            return props;
        throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
            message: 'Bright Novels: no page data (the layout may have changed).',
            url: url,
        });
    };
    /**
     * Fetch Inertia page props. Uses partial JSON (`X-Inertia`) once the asset
     * version is known, falling back to HTML `#app[data-page]` on cold start,
     * version mismatch (HTTP 409), or unexpected HTML responses (e.g. challenge).
     */
    BrightNovelsPlugin.prototype.pageProps = function (url, component, partialData, notFoundCode) {
        return __awaiter(this, void 0, void 0, function () {
            var checkOpts, r_1, text_1, page, props, r, text;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        checkOpts = notFoundCode ? { notFoundCode: notFoundCode } : undefined;
                        if (!this.inertiaVersion) return [3 /*break*/, 4];
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url, {
                                headers: {
                                    Accept: 'application/json',
                                    'X-Requested-With': 'XMLHttpRequest',
                                    'X-Inertia': 'true',
                                    'X-Inertia-Version': this.inertiaVersion,
                                    'X-Inertia-Partial-Component': component,
                                    'X-Inertia-Partial-Data': partialData.join(','),
                                },
                            })];
                    case 1:
                        r_1 = _a.sent();
                        if (!(r_1.status === 409)) return [3 /*break*/, 2];
                        this.inertiaVersion = '';
                        return [3 /*break*/, 4];
                    case 2:
                        (0, pluginError_1.checkResponse)(r_1, checkOpts);
                        return [4 /*yield*/, r_1.text()];
                    case 3:
                        text_1 = _a.sent();
                        page = void 0;
                        try {
                            page = JSON.parse(text_1);
                        }
                        catch (_b) {
                            return [2 /*return*/, this.parseHtmlProps(text_1, url, r_1.url)];
                        }
                        props = this.parsePageObject(page);
                        if (props)
                            return [2 /*return*/, props];
                        throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                            message: 'Bright Novels: no page data (the layout may have changed).',
                            url: url,
                        });
                    case 4: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 5:
                        r = _a.sent();
                        (0, pluginError_1.checkResponse)(r, checkOpts);
                        return [4 /*yield*/, r.text()];
                    case 6:
                        text = _a.sent();
                        return [2 /*return*/, this.parseHtmlProps(text, url, r.url)];
                }
            });
        });
    };
    BrightNovelsPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var sort, query, _c, by, order, genres, tags, url, props, list;
            var _d, _e, _f, _g, _h, _j;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_k) {
                switch (_k.label) {
                    case 0:
                        sort = showLatestNovels ? 'updated' : (_e = (_d = filters === null || filters === void 0 ? void 0 : filters.sort) === null || _d === void 0 ? void 0 : _d.value) !== null && _e !== void 0 ? _e : '';
                        query = ['page=' + pageNo];
                        if (sort) {
                            _c = sort.split(':'), by = _c[0], order = _c[1];
                            query.push('sort=' + by);
                            if (order)
                                query.push('order=' + order);
                        }
                        if ((_f = filters === null || filters === void 0 ? void 0 : filters.status) === null || _f === void 0 ? void 0 : _f.value) {
                            query.push('status=' + encodeURIComponent(filters.status.value));
                        }
                        genres = ((_g = filters === null || filters === void 0 ? void 0 : filters.genres) === null || _g === void 0 ? void 0 : _g.value) || [];
                        if (genres.length) {
                            query.push('genres=' + genres.map(encodeURIComponent).join(','));
                        }
                        tags = tagSlugs(((_h = filters === null || filters === void 0 ? void 0 : filters.tags) === null || _h === void 0 ? void 0 : _h.value) || '');
                        if (tags.length) {
                            query.push('tags=' + tags.map(encodeURIComponent).join(','));
                        }
                        url = SITE + 'series?' + query.join('&');
                        return [4 /*yield*/, this.pageProps(url, 'Series/Index', ['seriesList'])];
                    case 1:
                        props = _k.sent();
                        list = (_j = props.seriesList) === null || _j === void 0 ? void 0 : _j.data;
                        if (!Array.isArray(list)) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                message: 'Bright Novels returned no series list.',
                                url: url,
                            });
                        }
                        return [2 /*return*/, list.map(mapNovel)];
                }
            });
        });
    };
    BrightNovelsPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var url, res, series;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (pageNo > 1)
                            return [2 /*return*/, []]; // the site's search has one page
                        url = SITE + 'api/search?query=' + encodeURIComponent(searchTerm);
                        return [4 /*yield*/, this.fetchJson(url)];
                    case 1:
                        res = _b.sent();
                        series = (_a = res.data) === null || _a === void 0 ? void 0 : _a.series;
                        if (!Array.isArray(series)) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                message: 'Bright Novels returned no search results list.',
                                url: url,
                            });
                        }
                        return [2 /*return*/, series.map(mapNovel)];
                }
            });
        });
    };
    BrightNovelsPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var path, seriesUrl, listUrl, _a, pageRes, listRes, props, series, list, raw, unlockedIds, unlockedSet, rawHideLocked, hideLocked, chapters, _i, raw_1, c, isPremium, locked, novel, cover, summary, status, genres;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        path = 'series/' + slugOf(novelPath);
                        seriesUrl = SITE + path;
                        listUrl = seriesUrl + '/chapters';
                        return [4 /*yield*/, Promise.all([
                                settle(this.pageProps(seriesUrl, 'Series/Show', ['series', 'unlockedChapterIds'], pluginError_1.PluginError.NovelNotFound)),
                                settle(this.fetchJson(listUrl)),
                            ])];
                    case 1:
                        _a = _d.sent(), pageRes = _a[0], listRes = _a[1];
                        if (!pageRes.ok)
                            throw pageRes.error;
                        props = pageRes.value;
                        series = props.series;
                        if (!series || !series.title) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.NovelNotFound, { url: seriesUrl });
                        }
                        if (!listRes.ok)
                            throw listRes.error;
                        list = listRes.value;
                        if (!Array.isArray(list.chapters)) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                message: 'Bright Novels returned no chapter list.',
                                url: listUrl,
                            });
                        }
                        raw = list.chapters;
                        unlockedIds = Array.isArray(list.unlockedChapterIds)
                            ? list.unlockedChapterIds
                            : Array.isArray(props.unlockedChapterIds)
                                ? props.unlockedChapterIds
                                : [];
                        unlockedSet = new Set(unlockedIds.map(String));
                        rawHideLocked = storage_1.storage.get('hideLocked');
                        hideLocked = rawHideLocked === true || rawHideLocked === 'true';
                        chapters = [];
                        for (_i = 0, raw_1 = raw; _i < raw_1.length; _i++) {
                            c = raw_1[_i];
                            isPremium = c.is_premium != null ? Boolean(c.is_premium) : (c.price || 0) > 0;
                            locked = isPremium && (c.id == null || !unlockedSet.has(String(c.id)));
                            if (locked && hideLocked)
                                continue;
                            chapters.push({
                                name: (locked ? '🔒 ' : '') +
                                    (clean(c.name) || clean(c.title) || 'Chapter ' + c.number),
                                path: path + '/' + ((_b = c.slug) !== null && _b !== void 0 ? _b : c.number),
                                chapterNumber: c.number,
                                releaseTime: (c.index_at || c.created_at || '').slice(0, 10) || undefined,
                            });
                        }
                        chapters.sort(function (a, b) { return (a.chapterNumber || 0) - (b.chapterNumber || 0); });
                        novel = {
                            path: path,
                            name: clean(series.title),
                            chapters: chapters,
                        };
                        cover = coverUrl(series);
                        if (cover)
                            novel.cover = cover;
                        if (series.description) {
                            summary = htmlToText(series.description);
                            if (summary)
                                novel.summary = summary;
                        }
                        if ((_c = series.user) === null || _c === void 0 ? void 0 : _c.name)
                            novel.author = clean(series.user.name);
                        status = mapStatus(series.story_state);
                        if (status)
                            novel.status = status;
                        if (Array.isArray(series.genres) && series.genres.length) {
                            genres = series.genres
                                .map(function (g) { return clean(g === null || g === void 0 ? void 0 : g.name); })
                                .filter(Boolean)
                                .join(', ');
                            if (genres)
                                novel.genres = genres;
                        }
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    BrightNovelsPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var url, props, chapter;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        url = this.resolveUrl(chapterPath);
                        return [4 /*yield*/, this.pageProps(url, 'Chapter/Show', ['chapter', 'isUnlocked'], pluginError_1.PluginError.ChapterNotFound)];
                    case 1:
                        props = _a.sent();
                        if (!props.chapter || typeof props.chapter !== 'object') {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.ChapterNotFound, { url: url });
                        }
                        chapter = props.chapter;
                        if (props.isUnlocked === false ||
                            (!chapter.content && chapter.is_premium)) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.AuthRequired, {
                                message: 'This chapter is locked on Bright Novels. Unlock it on the site to read it.',
                                url: url,
                            });
                        }
                        if (!chapter.content || !hasReadableContent(chapter.content)) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, { url: url });
                        }
                        return [2 /*return*/, chapter.content];
                }
            });
        });
    };
    return BrightNovelsPlugin;
}());
exports.default = new BrightNovelsPlugin();
