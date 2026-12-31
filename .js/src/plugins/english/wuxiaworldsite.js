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
var cheerio_1 = require("cheerio");
/**
 * wuxiaworld.site was rebuilt as a Next.js app; the Madara pages the old
 * generated plugin read are gone (HTTP 404). The new pages carry their data in
 * the React Server Components stream (`self.__next_f.push([1,"..."])` script
 * chunks), read here as JSON:
 *
 * - lists: `/novels-list?sortBy=&sortOrder=&status=&genre=&type=&origin=&search=&page=`
 *   -> `"novels":[{slug,title,coverImage}]`, 20 per page, `"totalPages"`;
 *   list filters take comma-separated values
 * - latest: `/latest-updates?page=` -> `"updates":[{novel:{slug,title,coverImage}}]`
 * - novel: `/novel/<slug>` -> h1 title, status badge, author and genre links,
 *   the synopsis as the first `"description"` in the stream
 * - chapters: `/novel/<slug>/chapters?page=` -> `"chapters":[{slug,chapterNumber,
 *   title,createdAt}]`, 50 per page, `"totalPages"`
 * - chapter: `/novel/<slug>/<chapter slug>` -> `div.content-rendered`
 *
 * Covers are on cdn.wuxiaworld.site (some 1.5 MB); the site's own image
 * resizer (`/_next/image`, w=384) serves the same picture at about 50 KB.
 * Paths: `novel/<slug>` and `novel/<slug>/<chapter slug>`; leading and
 * trailing slashes (the Madara paths of 2.x) are accepted.
 */
var SITE = 'https://wuxiaworld.site/';
var PARALLEL = 4;
/** Upper bound on chapter-list pages (the largest novel seen needs far fewer). */
var MAX_LIST_PAGES = 1000;
var clean = function (s) {
    return String(s !== null && s !== void 0 ? s : '')
        .replace(/\s+/g, ' ')
        .trim();
};
var trimPath = function (p) {
    return String(p || '')
        .replace(/^https?:\/\/(?:www\.)?wuxiaworld\.site\//i, '')
        .replace(/^\/+|\/+$/g, '');
};
var coverUrl = function (url) {
    return url
        ? SITE + '_next/image?url=' + encodeURIComponent(url) + '&w=384&q=75'
        : undefined;
};
/** The page's server-component stream, as one string. */
function flight(html) {
    var out = '';
    var re = /self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g;
    var m;
    while ((m = re.exec(html)))
        out += JSON.parse(m[1]);
    return out;
}
/**
 * The JSON value after the first `"key":` in the stream (an array, object,
 * string or number), or undefined.
 */
function valueOf(stream, key) {
    var tag = '"' + key + '":';
    var i = stream.indexOf(tag);
    if (i < 0)
        return undefined;
    i += tag.length;
    var open = stream[i];
    if (open !== '[' && open !== '{') {
        var m = stream
            .slice(i)
            .match(/^("(?:[^"\\]|\\.)*"|-?\d+(?:\.\d+)?|true|false|null)/);
        return m ? JSON.parse(m[1]) : undefined;
    }
    var close = open === '[' ? ']' : '}';
    var depth = 0;
    var inString = false;
    for (var j = i; j < stream.length; j++) {
        var c = stream[j];
        if (inString) {
            if (c === '\\')
                j++;
            else if (c === '"')
                inString = false;
        }
        else if (c === '"')
            inString = true;
        else if (c === open)
            depth++;
        else if (c === close && --depth === 0) {
            return JSON.parse(stream.slice(i, j + 1));
        }
    }
    return undefined;
}
/**
 * A string value of the stream. Strings starting with "$" are encoded: "$$..."
 * is a literal "$...", and "$<id>" a long string sent as its own text row
 * ("\n<id>:T<UTF-8 byte length in hex>,<text>"). Any other "$" reference is
 * not text: undefined.
 */
function streamText(stream, v) {
    if (typeof v !== 'string')
        return undefined;
    if (v[0] !== '$')
        return v;
    if (v[1] === '$')
        return v.slice(1);
    var m = v.match(/^\$([0-9a-f]+)$/);
    if (!m)
        return undefined;
    var row = '\n' + m[1] + ':T';
    var i = stream.indexOf(row);
    if (i < 0)
        return undefined;
    var head = stream.slice(i + row.length).match(/^([0-9a-f]+),/);
    if (!head)
        return undefined;
    var bytes = parseInt(head[1], 16);
    var start = i + row.length + head[0].length;
    var k = start;
    while (bytes > 0 && k < stream.length) {
        var c = stream.charCodeAt(k);
        var surrogate = c >= 0xd800 && c < 0xdc00;
        bytes -= c < 0x80 ? 1 : c < 0x800 ? 2 : surrogate ? 4 : 3;
        k += surrogate ? 2 : 1;
    }
    return stream.slice(start, k);
}
var listed = function (n) { return ({
    name: clean(n.title),
    path: 'novel/' + n.slug,
    cover: coverUrl(n.coverImage),
}); };
var layoutChanged = function (what, url) {
    return (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
        message: "WuxiaWorld.Site's ".concat(what, ": its layout changed."),
        url: url,
    });
};
var STATUS = {
    ONGOING: novelStatus_1.NovelStatus.Ongoing,
    COMPLETED: novelStatus_1.NovelStatus.Completed,
    HIATUS: novelStatus_1.NovelStatus.OnHiatus,
    CANCELLED: novelStatus_1.NovelStatus.Cancelled,
};
var options = function (pairs) {
    return pairs.map(function (_a) {
        var value = _a[0], label = _a[1];
        return ({ label: label, value: value });
    });
};
var WuxiaWorldSitePlugin = /** @class */ (function () {
    function WuxiaWorldSitePlugin() {
        this.id = 'wuxiaworld.site';
        this.name = 'WuxiaWorld.Site';
        this.icon = 'src/en/wuxiaworld.site/icon.png';
        this.site = SITE;
        this.version = '3.0.0';
        // The options the site's own novels-list page offers; every chosen value of
        // one group may match.
        this.filters = {
            sort: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Sort',
                value: 'rating-desc',
                options: options([
                    ['rating-desc', 'Highest rated'],
                    ['chapterCount-desc', 'Most chapters'],
                    ['createdAt-desc', 'Newest first'],
                    ['createdAt-asc', 'Oldest first'],
                    ['title-asc', 'Title A-Z'],
                    ['title-desc', 'Title Z-A'],
                ]),
            },
            status: {
                type: filterInputs_1.FilterTypes.CheckboxGroup,
                label: 'Status',
                value: [],
                options: options([
                    ['ONGOING', 'Ongoing'],
                    ['COMPLETED', 'Completed'],
                    ['HIATUS', 'Hiatus'],
                    ['CANCELLED', 'Cancelled'],
                ]),
            },
            type: {
                type: filterInputs_1.FilterTypes.CheckboxGroup,
                label: 'Type',
                value: [],
                options: options([
                    ['WEB_NOVEL', 'Web novel'],
                    ['LIGHT_NOVEL', 'Light novel'],
                ]),
            },
            origin: {
                type: filterInputs_1.FilterTypes.CheckboxGroup,
                label: 'Original language',
                value: [],
                options: options([
                    ['CHINESE', 'Chinese'],
                    ['KOREAN', 'Korean'],
                    ['JAPANESE', 'Japanese'],
                    ['ENGLISH', 'English'],
                    ['OTHER', 'Other'],
                ]),
            },
            genre: {
                type: filterInputs_1.FilterTypes.CheckboxGroup,
                label: 'Genres',
                value: [],
                options: options([
                    ['action', 'Action'],
                    ['adult', 'Adult'],
                    ['adventure', 'Adventure'],
                    ['comedy', 'Comedy'],
                    ['drama-genre', 'Drama'],
                    ['ecchi', 'Ecchi'],
                    ['fantasy', 'Fantasy'],
                    ['gender-bender', 'Gender Bender'],
                    ['harems-novel', 'Harem'],
                    ['historical', 'Historical'],
                    ['horror', 'Horror'],
                    ['isekai', 'Isekai'],
                    ['josei', 'Josei'],
                    ['lgbt', 'LGBT+'],
                    ['magical-realism', 'Magical Realism'],
                    ['manhwa', 'Manhwa'],
                    ['martial-arts-genre', 'Martial Arts'],
                    ['mature', 'Mature'],
                    ['mecha', 'Mecha'],
                    ['mystery', 'Mystery'],
                    ['psychological', 'Psychological'],
                    ['reincarnation', 'Reincarnation'],
                    ['romance', 'Romance'],
                    ['school-life', 'School Life'],
                    ['sci-fi', 'Sci-fi'],
                    ['seinen', 'Seinen'],
                    ['shoujo-genre', 'Shoujo'],
                    ['shoujo-ai', 'Shoujo Ai'],
                    ['shounen', 'Shounen'],
                    ['shounen-ai', 'Shounen Ai'],
                    ['slice-of-life', 'Slice of Life'],
                    ['smut', 'Smut'],
                    ['sports', 'Sports'],
                    ['supernatural', 'Supernatural'],
                    ['teen', 'Teen'],
                    ['thriller', 'Thriller'],
                    ['tragedy', 'Tragedy'],
                    ['video-games', 'Video Games'],
                    ['webcomics', 'Webcomics'],
                    ['wuxia', 'Wuxia'],
                    ['xianxia', 'Xianxia'],
                    ['xuanhuan', 'Xuanhuan'],
                    ['yaoi', 'Yaoi'],
                    ['yuri', 'Yuri'],
                ]),
            },
        };
        this.resolveUrl = function (path) { return SITE + trimPath(path); };
    }
    WuxiaWorldSitePlugin.prototype.fetchHtml = function (url, notFound) {
        return __awaiter(this, void 0, void 0, function () {
            var r, html;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url, { headers: { Accept: 'text/html' } })];
                    case 1:
                        r = _a.sent();
                        if (r.status === 404 && notFound) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.NotFound, {
                                status: 404,
                                message: notFound,
                                url: url,
                            });
                        }
                        (0, pluginError_1.checkResponse)(r);
                        return [4 /*yield*/, r.text()];
                    case 2:
                        html = _a.sent();
                        (0, pluginError_1.assertNoChallenge)(html, url, r.url);
                        return [2 /*return*/, html];
                }
            });
        });
    };
    WuxiaWorldSitePlugin.prototype.novelsList = function (query, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var url, stream, _a, novels, total;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (pageNo > 1)
                            query.push('page=' + pageNo);
                        url = SITE + 'novels-list' + (query.length ? '?' + query.join('&') : '');
                        _a = flight;
                        return [4 /*yield*/, this.fetchHtml(url)];
                    case 1:
                        stream = _a.apply(void 0, [_b.sent()]);
                        novels = valueOf(stream, 'novels');
                        if (!Array.isArray(novels)) {
                            throw layoutChanged('novel list has no "novels" data', url);
                        }
                        total = valueOf(stream, 'totalPages');
                        if (typeof total === 'number' && pageNo > total)
                            return [2 /*return*/, []];
                        return [2 /*return*/, novels.filter(function (n) { return n && n.slug; }).map(listed)];
                }
            });
        });
    };
    WuxiaWorldSitePlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var url, stream, _c, updates, total, seen_1, _d, sortBy, sortOrder, query, _i, _e, key, values;
            var _f, _g;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_h) {
                switch (_h.label) {
                    case 0:
                        if (!showLatestNovels) return [3 /*break*/, 2];
                        url = SITE + 'latest-updates' + (pageNo > 1 ? '?page=' + pageNo : '');
                        _c = flight;
                        return [4 /*yield*/, this.fetchHtml(url)];
                    case 1:
                        stream = _c.apply(void 0, [_h.sent()]);
                        updates = valueOf(stream, 'updates');
                        if (!Array.isArray(updates)) {
                            throw layoutChanged('latest updates have no "updates" data', url);
                        }
                        total = valueOf(stream, 'totalPages');
                        if (typeof total === 'number' && pageNo > total)
                            return [2 /*return*/, []];
                        seen_1 = {};
                        return [2 /*return*/, updates
                                .map(function (u) { return u && u.novel; })
                                .filter(function (n) {
                                if (!n || !n.slug || seen_1[n.slug])
                                    return false;
                                seen_1[n.slug] = true;
                                return true;
                            })
                                .map(listed)];
                    case 2:
                        _d = String(((_f = filters === null || filters === void 0 ? void 0 : filters.sort) === null || _f === void 0 ? void 0 : _f.value) || 'rating-desc').split('-'), sortBy = _d[0], sortOrder = _d[1];
                        query = [
                            'sortBy=' + encodeURIComponent(sortBy),
                            'sortOrder=' + encodeURIComponent(sortOrder || 'desc'),
                        ];
                        for (_i = 0, _e = ['status', 'type', 'origin', 'genre']; _i < _e.length; _i++) {
                            key = _e[_i];
                            values = ((_g = filters === null || filters === void 0 ? void 0 : filters[key]) === null || _g === void 0 ? void 0 : _g.value) || [];
                            if (values.length) {
                                query.push(key + '=' + values.map(encodeURIComponent).join(','));
                            }
                        }
                        return [2 /*return*/, this.novelsList(query, pageNo)];
                }
            });
        });
    };
    WuxiaWorldSitePlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, this.novelsList(['search=' + encodeURIComponent(clean(searchTerm))], pageNo)];
            });
        });
    };
    WuxiaWorldSitePlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var path, slug, url, html, $, stream, name, description, badge, authors, genres, listUrl, first, _a, pages, lists, todo, p, batch, got, chapters, seen, novel, cover;
            var _this = this;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        path = trimPath(novelPath);
                        slug = (_b = path.match(/^novel\/([^/?#]+)$/)) === null || _b === void 0 ? void 0 : _b[1];
                        if (!slug) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.NovelNotFound, {
                                message: 'Not a WuxiaWorld.Site novel path: ' + novelPath,
                            });
                        }
                        url = SITE + path;
                        return [4 /*yield*/, this.fetchHtml(url, pluginError_1.PluginError.NovelNotFound)];
                    case 1:
                        html = _c.sent();
                        $ = (0, cheerio_1.load)(html);
                        stream = flight(html);
                        name = clean($('h1').first().text());
                        if (!name)
                            throw layoutChanged("page for \"".concat(slug, "\" has no title"), url);
                        description = streamText(stream, valueOf(stream, 'description'));
                        badge = clean($('h1')
                            .first()
                            .closest('div')
                            .parent()
                            .find('[data-slot="badge"]')
                            .first()
                            .text());
                        authors = [];
                        genres = [];
                        $('a[href*="/novels-list?author="]').each(function (_, el) {
                            var t = clean($(el).text());
                            if (t && authors.indexOf(t) < 0)
                                authors.push(t);
                        });
                        $('a[href*="/novels-list?genre="]').each(function (_, el) {
                            var t = clean($(el).text());
                            if (t && genres.indexOf(t) < 0)
                                genres.push(t);
                        });
                        listUrl = function (page) {
                            return SITE + path + '/chapters' + (page > 1 ? '?page=' + page : '');
                        };
                        _a = flight;
                        return [4 /*yield*/, this.fetchHtml(listUrl(1))];
                    case 2:
                        first = _a.apply(void 0, [_c.sent()]);
                        pages = Number(valueOf(first, 'totalPages')) || 1;
                        if (!Number.isInteger(pages) || pages < 1 || pages > MAX_LIST_PAGES) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                message: "WuxiaWorld.Site gave an unusable chapter page count (".concat(pages, ")."),
                                url: listUrl(1),
                            });
                        }
                        lists = [valueOf(first, 'chapters')];
                        todo = [];
                        for (p = 2; p <= pages; p++)
                            todo.push(p);
                        _c.label = 3;
                    case 3:
                        if (!todo.length) return [3 /*break*/, 5];
                        batch = todo.splice(0, PARALLEL);
                        return [4 /*yield*/, Promise.all(batch.map(function (n) { return __awaiter(_this, void 0, void 0, function () { var _a, _b; return __generator(this, function (_c) {
                                switch (_c.label) {
                                    case 0:
                                        _a = valueOf;
                                        _b = flight;
                                        return [4 /*yield*/, this.fetchHtml(listUrl(n))];
                                    case 1: return [2 /*return*/, _a.apply(void 0, [_b.apply(void 0, [_c.sent()]), 'chapters'])];
                                }
                            }); }); }))];
                    case 4:
                        got = _c.sent();
                        lists.push.apply(lists, got);
                        return [3 /*break*/, 3];
                    case 5:
                        chapters = [];
                        seen = {};
                        lists.forEach(function (list, i) {
                            if (!Array.isArray(list)) {
                                throw layoutChanged("chapter list page ".concat(i + 1, " for \"").concat(name, "\" has no \"chapters\" data"), listUrl(i + 1));
                            }
                            for (var _i = 0, _a = list; _i < _a.length; _i++) {
                                var c = _a[_i];
                                if (!c || !c.slug || seen[c.slug])
                                    continue;
                                seen[c.slug] = true;
                                if (typeof c.chapterNumber !== 'number') {
                                    throw layoutChanged("chapter \"".concat(c.slug, "\" of \"").concat(name, "\" has no chapter number"), listUrl(i + 1));
                                }
                                chapters.push({
                                    // A chapter without a title is shown by its number, as the site does.
                                    name: clean(c.title) || 'Chapter ' + c.chapterNumber,
                                    path: path + '/' + c.slug,
                                    releaseTime: typeof c.createdAt === 'string'
                                        ? c.createdAt.replace(/^\$D/, '')
                                        : undefined,
                                    chapterNumber: c.chapterNumber,
                                });
                            }
                        });
                        chapters.sort(function (a, b) { return (a.chapterNumber || 0) - (b.chapterNumber || 0); });
                        novel = {
                            path: path,
                            name: name,
                            chapters: chapters,
                        };
                        cover = coverUrl($('meta[property="og:image"]').attr('content'));
                        if (cover)
                            novel.cover = cover;
                        if (description)
                            novel.summary = description.trim();
                        if (authors.length)
                            novel.author = authors.join(', ');
                        if (genres.length)
                            novel.genres = genres.join(', ');
                        if (badge)
                            novel.status = STATUS[badge.toUpperCase()] || badge;
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    WuxiaWorldSitePlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var path, url, $, _a, content;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        path = trimPath(chapterPath);
                        if (!/^novel\/[^/?#]+\/[^/?#]+$/.test(path)) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.ChapterNotFound, {
                                message: 'Not a WuxiaWorld.Site chapter path: ' + chapterPath,
                            });
                        }
                        url = SITE + path;
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.fetchHtml(url, pluginError_1.PluginError.ChapterNotFound)];
                    case 1:
                        $ = _a.apply(void 0, [_b.sent()]);
                        content = $('div.content-rendered').first();
                        if (!content.length) {
                            throw layoutChanged('chapter page has no text block (div.content-rendered)', url);
                        }
                        content.find('script, style, noscript, ins, iframe, button, form').remove();
                        if (clean(content.text()).length < 20) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, { url: url });
                        }
                        return [2 /*return*/, content.html() || ''];
                }
            });
        });
    };
    return WuxiaWorldSitePlugin;
}());
exports.default = new WuxiaWorldSitePlugin();
