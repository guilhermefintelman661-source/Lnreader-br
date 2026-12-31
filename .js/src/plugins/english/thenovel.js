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
 * thenovel.net is a Next.js App Router site. Pages carry their data in the
 * `self.__next_f.push` (React Server Components) stream, so that is what gets
 * parsed. The novel page only holds the newest ~50 chapters; longer lists come
 * from the same JSON endpoint the site's own chapter list uses, one page at a
 * time because the site rate limits long runs of requests. Chapter pages
 * sit behind a Cloudflare check that readers pass in WebView.
 */
var BROWSE_PAGE_SIZE = 28;
var CHAPTER_PAGE_SIZE = 200;
var WEBVIEW_HINT = 'Cloudflare check required: open in WebView, complete the check, then retry.';
/** The decoded text of every `self.__next_f.push([1, "..."])` call. */
var readFlightData = function (html) {
    var push = /self\.__next_f\.push\(\[1,("(?:[^"\\]|\\.)*")\]\)/g;
    var data = '';
    var match;
    while ((match = push.exec(html)))
        data += JSON.parse(match[1]);
    return data;
};
/** Parses the JSON value that follows `"key":`, if the stream has that key. */
var readValue = function (data, key) {
    var marker = "\"".concat(key, "\":");
    var found = data.indexOf(marker);
    if (found === -1)
        return undefined;
    var start = found + marker.length;
    var depth = 0;
    var inString = false;
    for (var i = start; i < data.length; i++) {
        var char = data[i];
        if (inString) {
            if (char === '\\')
                i++;
            else if (char === '"')
                inString = false;
        }
        else if (char === '"') {
            inString = true;
        }
        else if (char === '{' || char === '[') {
            depth++;
        }
        else if (depth > 0 && (char === '}' || char === ']')) {
            depth--;
        }
        else if (depth === 0 && (char === ',' || char === '}' || char === ']')) {
            return JSON.parse(data.slice(start, i));
        }
        if (depth === 0 && !inString && /["}\]]/.test(char)) {
            return JSON.parse(data.slice(start, i + 1));
        }
    }
    return undefined;
};
/**
 * Rows are `<id>:<value>` and end at a newline, except long strings, sent as
 * `<id>:T<hex byte length>,<text>` with nothing after the text.
 */
var readTextRow = function (data, id) {
    var row = 0;
    while (row < data.length) {
        var colon = data.indexOf(':', row);
        if (colon === -1)
            break;
        var header = /^T([0-9a-f]+),/.exec(data.slice(colon + 1, colon + 20));
        if (!header) {
            var newline = data.indexOf('\n', colon);
            if (newline === -1)
                break;
            row = newline + 1;
            continue;
        }
        var start = colon + 1 + header[0].length;
        var bytes = parseInt(header[1], 16);
        var end = start;
        while (bytes > 0 && end < data.length) {
            var code = data.charCodeAt(end);
            var isPair = code >= 0xd800 && code <= 0xdbff;
            bytes -= isPair ? 4 : code < 0x80 ? 1 : code < 0x800 ? 2 : 3;
            end += isPair ? 2 : 1;
        }
        if (data.slice(row, colon) === id)
            return data.slice(start, end);
        row = end;
    }
    return '';
};
/** A long string is referenced as `$<id>`; a literal leading `$` is `$$`. */
var readString = function (data, value) {
    if (value.startsWith('$$'))
        return value.slice(1);
    var reference = value.match(/^\$([0-9a-f]+)$/);
    return reference ? readTextRow(data, reference[1]) : value;
};
var collapse = function (text) {
    return (text || '').replace(/\s+/g, ' ').trim();
};
var MONTHS = 'JanFebMarAprMayJunJulAugSepOctNovDec';
var AGO_UNITS = {
    s: 1000,
    m: 60000,
    h: 3600000,
    d: 86400000,
    w: 604800000,
    mo: 2592000000,
    y: 31536000000,
};
/** The site writes dates as `Nov 19, 2026` or, when recent, `27d ago`. */
var releaseTime = function (text) {
    var ago = text === null || text === void 0 ? void 0 : text.match(/^(\d+)\s*(mo|s|m|h|d|w|y)\w* ago$/);
    if (ago) {
        return new Date(Date.now() - +ago[1] * AGO_UNITS[ago[2]]).toISOString();
    }
    var date = text === null || text === void 0 ? void 0 : text.match(/^([A-Z][a-z]{2}) (\d{1,2}), (\d{4})$/);
    if (!date)
        return undefined;
    var month = MONTHS.indexOf(date[1]) / 3;
    return new Date(Date.UTC(+date[3], month, +date[2])).toISOString();
};
var cleanChapter = function (content) {
    var html = /<(p|div|br)\b/i.test(content)
        ? content
        : content
            .split(/\n+/)
            .map(function (line) { return "<p>".concat(line.replace(/&/g, '&amp;').replace(/</g, '&lt;'), "</p>"); })
            .join('');
    var $ = (0, cheerio_1.load)(html, null, false);
    $('script, style, iframe, noscript, ins, button, form, object, embed, svg, math, link, meta, base, template, [data-ad-slot]').remove();
    $('a').each(function (_, link) {
        $(link).replaceWith($(link).contents());
    });
    // The text is shown as HTML, so no attribute that could run script survives.
    $('*').each(function (_, element) {
        var node = $(element);
        Object.keys(node.attr() || {}).forEach(function (name) {
            var isImageAttribute = node.is('img') &&
                (name === 'alt' ||
                    (name === 'src' &&
                        /^(https?:\/\/|\/|data:image\/)/i.test(node.attr(name))));
            if (!isImageAttribute)
                node.removeAttr(name);
        });
    });
    var readable = $.root().text().trim() || $('img').length;
    return readable ? $.html().trim() : '';
};
var TheNovelPlugin = /** @class */ (function () {
    function TheNovelPlugin() {
        var _this = this;
        this.id = 'thenovel';
        this.name = 'TheNovel';
        this.icon = 'src/en/thenovel/icon.png';
        this.site = 'https://thenovel.net/';
        this.version = '1.0.0';
        this.resolveUrl = function (path) { return _this.site + path; };
        this.filters = {
            sort: {
                label: 'Sort by',
                value: 'popularity',
                options: [
                    { label: 'Most Popular', value: 'popularity' },
                    { label: 'Highest Rated', value: 'rating' },
                    { label: 'Latest Updates', value: 'latest' },
                    { label: 'Most Chapters', value: 'chapters' },
                    { label: 'Title (A-Z)', value: 'az' },
                    { label: 'Release Year', value: 'year' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            type: {
                label: 'Format',
                value: '',
                options: [
                    { label: 'All', value: '' },
                    { label: 'Web Novels', value: 'web_novel' },
                    { label: 'Light Novels', value: 'light_novel' },
                    { label: 'Indie Originals', value: 'original' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            genre: {
                label: 'Genre',
                value: '',
                options: [
                    { label: 'All', value: '' },
                    { label: 'Action', value: 'action' },
                    { label: 'Adventure', value: 'adventure' },
                    { label: 'Anti-hero Lead', value: 'anti-hero-lead' },
                    { label: 'Anti-villain Lead', value: 'anti-villain-lead' },
                    { label: 'Apocalypse', value: 'apocalypse' },
                    { label: 'Artificial Intelligence', value: 'artificial-intelligence' },
                    { label: 'Attractive Lead', value: 'attractive-lead' },
                    { label: "Boys' Love (BL)", value: 'boys-love' },
                    { label: 'Chivalry', value: 'chivalry' },
                    { label: 'Comedy', value: 'comedy' },
                    { label: 'Competing Love Interest', value: 'competing-love-interest' },
                    { label: 'Contemporary', value: 'urban' },
                    { label: 'Cozy', value: 'cozy' },
                    { label: 'Crafting', value: 'crafting' },
                    { label: 'Cultivation', value: 'cultivation' },
                    { label: 'Cyberpunk', value: 'cyberpunk' },
                    { label: 'Deck Building', value: 'deck-building' },
                    { label: 'Drama', value: 'drama' },
                    { label: 'Dungeon Core', value: 'dungeon-core' },
                    { label: 'Dungeon Crawler', value: 'dungeon-crawler' },
                    { label: 'Dystopia', value: 'dystopia' },
                    { label: 'Eastern', value: 'eastern' },
                    { label: 'Fan-Fiction', value: 'fan-fiction' },
                    { label: 'Fantasy', value: 'fantasy' },
                    { label: 'Female Lead', value: 'female-lead' },
                    { label: 'First Contact', value: 'first-contact' },
                    { label: 'Game', value: 'game' },
                    { label: 'Gender Bender', value: 'gender-bender' },
                    { label: 'Genetically Engineered', value: 'genetically-engineered' },
                    { label: 'Girls Love', value: 'girls-love' },
                    { label: 'Grimdark', value: 'grimdark' },
                    { label: 'Hard Sci-fi', value: 'hard-sci-fi' },
                    { label: 'Harem', value: 'harem' },
                    { label: 'High Fantasy', value: 'high-fantasy' },
                    { label: 'Historical', value: 'historical' },
                    { label: 'Horror', value: 'horror' },
                    { label: 'Isekai / Portal Fantasy', value: 'isekai' },
                    { label: 'Josei', value: 'josei' },
                    { label: 'Kingdom Building', value: 'kingdom-building' },
                    { label: 'Lesbian Romance', value: 'lesbian-romance' },
                    { label: 'Litrpg', value: 'litrpg' },
                    { label: 'Local Protagonist', value: 'local-protagonist' },
                    { label: 'Low Fantasy', value: 'low-fantasy' },
                    { label: 'Magic', value: 'magic' },
                    { label: 'Magical Girl', value: 'magical-girl' },
                    { label: 'Magitech', value: 'magitech' },
                    { label: 'Male Gay Romance', value: 'male-gay-romance' },
                    { label: 'Male Lead', value: 'male-lead' },
                    { label: 'Martial Arts', value: 'martial-arts' },
                    { label: 'Mecha', value: 'mecha' },
                    { label: 'Military', value: 'military' },
                    { label: 'Modern Knowledge', value: 'modern-knowledge' },
                    { label: 'Monster Evolution', value: 'monster-evolution' },
                    {
                        label: 'Multiple Lead Characters',
                        value: 'multiple-lead-characters',
                    },
                    { label: 'Multiple Lovers', value: 'multiple-lovers' },
                    { label: 'Mystery', value: 'mystery' },
                    { label: 'Mythos', value: 'mythos' },
                    { label: 'Non-human Lead', value: 'non-human-lead' },
                    { label: 'Non-humanoid Lead', value: 'non-humanoid-lead' },
                    { label: 'Otome', value: 'otome' },
                    { label: 'Post Apocalyptic', value: 'post-apocalyptic' },
                    { label: 'Progression', value: 'progression' },
                    { label: 'Psychological', value: 'psychological' },
                    { label: 'Reader Interactive', value: 'reader-interactive' },
                    { label: 'Reincarnation', value: 'reincarnation' },
                    { label: 'Romance', value: 'romance' },
                    { label: 'Romance Subplot', value: 'romance-subplot' },
                    { label: 'Ruling Class', value: 'ruling-class' },
                    { label: 'Satire', value: 'satire' },
                    { label: 'School Life', value: 'school-life' },
                    { label: 'Science Fiction', value: 'sci-fi' },
                    { label: 'Secret Identity', value: 'secret-identity' },
                    { label: 'Seinen', value: 'seinen' },
                    { label: 'Short Story', value: 'short-story' },
                    { label: 'Shoujo', value: 'shoujo' },
                    { label: 'Shoujo Ai (GL Light)', value: 'shoujo-ai' },
                    { label: 'Shounen', value: 'shounen' },
                    { label: 'Shounen Ai (BL Light)', value: 'shounen-ai' },
                    { label: 'Slice of Life', value: 'slice-of-life' },
                    { label: 'Soft Sci-fi', value: 'soft-sci-fi' },
                    { label: 'Space Opera', value: 'space-opera' },
                    { label: 'Sports', value: 'sports' },
                    { label: 'Steampunk', value: 'steampunk' },
                    { label: 'Strategy', value: 'strategy' },
                    { label: 'Strong Lead', value: 'strong-lead' },
                    { label: 'Super Heroes', value: 'super-heroes' },
                    { label: 'Supernatural', value: 'supernatural' },
                    { label: 'Survival', value: 'survival' },
                    { label: 'System', value: 'system' },
                    { label: 'System Invasion', value: 'system-invasion' },
                    {
                        label: 'Technologically Engineered',
                        value: 'technologically-engineered',
                    },
                    { label: 'Thriller', value: 'thriller' },
                    { label: 'Time Loop', value: 'time-loop' },
                    { label: 'Time Travel', value: 'time-travel' },
                    { label: 'Tower', value: 'tower' },
                    { label: 'Tragedy', value: 'tragedy' },
                    { label: 'Urban Fantasy', value: 'urban-fantasy' },
                    { label: 'Video Games', value: 'video-games' },
                    { label: 'Villainous Lead', value: 'villainous-lead' },
                    { label: 'Virtual Reality', value: 'virtual-reality' },
                    { label: 'War And Military', value: 'war-and-military' },
                    { label: 'Wuxia (Martial Heroes)', value: 'wuxia' },
                    { label: 'Xianxia (Cultivation)', value: 'xianxia' },
                    { label: 'Xuanhuan (Eastern Fantasy)', value: 'xuanhuan' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            country: {
                label: 'Origin',
                value: '',
                options: [
                    { label: 'All', value: '' },
                    { label: 'Chinese', value: 'cn' },
                    { label: 'Korean', value: 'kr' },
                    { label: 'Japanese', value: 'jp' },
                    { label: 'English', value: 'en' },
                    { label: 'Other', value: 'other' },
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
            orientation: {
                label: 'Lead',
                value: '',
                options: [
                    { label: 'All', value: '' },
                    { label: "Boys' Love (BL)", value: 'bl' },
                    { label: "Girls' Love (GL)", value: 'gl' },
                    { label: 'Male Lead', value: 'male_lead' },
                    { label: 'Female Lead', value: 'female_lead' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            translation: {
                label: 'Translation',
                value: '',
                options: [
                    { label: 'All', value: '' },
                    { label: 'Human Translated', value: 'translated' },
                    { label: 'Machine / AI (MTL)', value: 'mtl' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            rating: {
                label: 'Content rating',
                value: '',
                options: [
                    { label: 'All', value: '' },
                    { label: 'Safe (All Ages)', value: 'safe' },
                    { label: 'Mature (18+)', value: 'explicit' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            year: {
                label: 'Year',
                value: '',
                options: [
                    { label: 'All', value: '' },
                    { label: '2026', value: '2026' },
                    { label: '2025', value: '2025' },
                    { label: '2024', value: '2024' },
                    { label: '2023', value: '2023' },
                    { label: '2022', value: '2022' },
                    { label: '2021', value: '2021' },
                    { label: '2020', value: '2020' },
                    { label: '2019', value: '2019' },
                    { label: '2018', value: '2018' },
                    { label: '2017', value: '2017' },
                    { label: '2016', value: '2016' },
                    { label: '2015', value: '2015' },
                    { label: '2010', value: '2010' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
        };
    }
    TheNovelPlugin.prototype.fetchText = function (path) {
        return __awaiter(this, void 0, void 0, function () {
            var url, response, body;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        url = this.site + path;
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _a.sent();
                        if (response.status === 403 || response.status === 503) {
                            throw (0, pluginError_1.httpError)(response.status, WEBVIEW_HINT, url);
                        }
                        (0, pluginError_1.checkResponse)(response);
                        return [4 /*yield*/, response.text()];
                    case 2:
                        body = _a.sent();
                        (0, pluginError_1.assertNoChallenge)(body, url, response.url, WEBVIEW_HINT);
                        return [2 /*return*/, body];
                }
            });
        });
    };
    TheNovelPlugin.prototype.unexpected = function (path) {
        return (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
            message: 'TheNovel returned an unexpected page. Open it in WebView.',
            url: this.site + path,
        });
    };
    TheNovelPlugin.prototype.cover = function (path) {
        if (!path || /^\/?(none|null)\b/.test(path))
            return undefined;
        return /^https?:/.test(path) ? path : this.site + path.replace(/^\/+/, '');
    };
    TheNovelPlugin.prototype.browse = function (params, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var path, data, _a, items, total;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (pageNo > 1)
                            params.push("page=".concat(pageNo));
                        path = params.length ? "browse?".concat(params.join('&')) : 'browse';
                        _a = readFlightData;
                        return [4 /*yield*/, this.fetchText(path)];
                    case 1:
                        data = _a.apply(void 0, [_b.sent()]);
                        items = readValue(data, 'initialMovies');
                        total = readValue(data, 'initialTotal');
                        if (!items || total === undefined)
                            throw this.unexpected(path);
                        // A page past the end repeats the last one, which would never stop.
                        if (pageNo > Math.ceil(total / BROWSE_PAGE_SIZE))
                            return [2 /*return*/, []];
                        return [2 /*return*/, items
                                .filter(function (item) { return item.href && item.title; })
                                .map(function (item) { return ({
                                name: collapse(item.title),
                                path: item.href.replace(/^\/+/, ''),
                                cover: _this.cover(item.poster),
                            }); })];
                }
            });
        });
    };
    TheNovelPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var params, sort;
            var _c;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_d) {
                params = [];
                sort = showLatestNovels ? 'latest' : (_c = filters === null || filters === void 0 ? void 0 : filters.sort) === null || _c === void 0 ? void 0 : _c.value;
                if (sort && sort !== 'popularity')
                    params.push("sort=".concat(sort));
                Object.entries(filters || {}).forEach(function (_a) {
                    var key = _a[0], filter = _a[1];
                    if (key !== 'sort' && filter.value) {
                        params.push("".concat(key, "=").concat(encodeURIComponent(String(filter.value))));
                    }
                });
                return [2 /*return*/, this.browse(params, pageNo)];
            });
        });
    };
    TheNovelPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, this.browse(["q=".concat(encodeURIComponent(searchTerm.trim()))], pageNo)];
            });
        });
    };
    TheNovelPlugin.prototype.readNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var data, _a, site;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _a = readFlightData;
                        return [4 /*yield*/, this.fetchText(novelPath)];
                    case 1:
                        data = _a.apply(void 0, [_b.sent()]);
                        site = readValue(data, 'novel');
                        if (!(site === null || site === void 0 ? void 0 : site.id) ||
                            !site.title ||
                            typeof site.chapterCount !== 'number' ||
                            !Array.isArray(site.groupedChapters)) {
                            throw this.unexpected(novelPath);
                        }
                        return [2 /*return*/, { data: data, site: site }];
                }
            });
        });
    };
    /** One page of the chapter list, oldest first. */
    TheNovelPlugin.prototype.chapterList = function (novelPath, novel, page) {
        return __awaiter(this, void 0, void 0, function () {
            var list, totalPages, path, body, json, byNumber, chapters;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        list = novel.groupedChapters;
                        totalPages = 1;
                        if (!(list.length < novel.chapterCount)) return [3 /*break*/, 2];
                        path = "api/novel/".concat(novel.id, "/chapters?page=").concat(page, "&limit=").concat(CHAPTER_PAGE_SIZE, "&sort=asc");
                        return [4 /*yield*/, this.fetchText(path)];
                    case 1:
                        body = _b.sent();
                        json = void 0;
                        try {
                            json = JSON.parse(body);
                        }
                        catch (_c) {
                            throw this.unexpected(path);
                        }
                        if (!((_a = json.chapters) === null || _a === void 0 ? void 0 : _a.length) || !json.totalPages) {
                            throw this.unexpected(path);
                        }
                        list = json.chapters;
                        totalPages = json.totalPages;
                        _b.label = 2;
                    case 2:
                        byNumber = {};
                        list.forEach(function (chapter) {
                            byNumber[chapter.chapterNumber] = chapter;
                        });
                        chapters = Object.keys(byNumber)
                            .map(Number)
                            .sort(function (a, b) { return a - b; })
                            .map(function (number) {
                            var _a, _b;
                            return ({
                                name: collapse(byNumber[number].canonicalTitle) || "Chapter ".concat(number),
                                path: "".concat(novelPath, "/chapter/").concat(number),
                                chapterNumber: number,
                                releaseTime: releaseTime((_b = (_a = byNumber[number].releases) === null || _a === void 0 ? void 0 : _a[0]) === null || _b === void 0 ? void 0 : _b.publishedAt),
                            });
                        });
                        return [2 /*return*/, { chapters: chapters, totalPages: totalPages }];
                }
            });
        });
    };
    TheNovelPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, data, site, _b, chapters, totalPages;
            var _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0: return [4 /*yield*/, this.readNovel(novelPath)];
                    case 1:
                        _a = _d.sent(), data = _a.data, site = _a.site;
                        return [4 /*yield*/, this.chapterList(novelPath, site, 1)];
                    case 2:
                        _b = _d.sent(), chapters = _b.chapters, totalPages = _b.totalPages;
                        return [2 /*return*/, {
                                path: novelPath,
                                name: collapse(site.title),
                                cover: this.cover(site.cover),
                                author: site.author || undefined,
                                genres: (_c = site.genres) === null || _c === void 0 ? void 0 : _c.join(', '),
                                summary: readString(data, site.synopsis || ''),
                                status: {
                                    ongoing: novelStatus_1.NovelStatus.Ongoing,
                                    completed: novelStatus_1.NovelStatus.Completed,
                                    hiatus: novelStatus_1.NovelStatus.OnHiatus,
                                }[site.status || ''] || novelStatus_1.NovelStatus.Unknown,
                                chapters: chapters,
                                totalPages: totalPages,
                            }];
                }
            });
        });
    };
    TheNovelPlugin.prototype.parsePage = function (novelPath, page) {
        return __awaiter(this, void 0, void 0, function () {
            var site, chapters;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.readNovel(novelPath)];
                    case 1:
                        site = (_a.sent()).site;
                        return [4 /*yield*/, this.chapterList(novelPath, site, +page)];
                    case 2:
                        chapters = (_a.sent()).chapters;
                        return [2 /*return*/, { chapters: chapters }];
                }
            });
        });
    };
    TheNovelPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var data, _a, chapter, content;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _a = readFlightData;
                        return [4 /*yield*/, this.fetchText(chapterPath)];
                    case 1:
                        data = _a.apply(void 0, [_b.sent()]);
                        chapter = readValue(data, 'initialChapterData');
                        if (chapter === undefined)
                            throw this.unexpected(chapterPath);
                        content = cleanChapter(readString(data, (chapter === null || chapter === void 0 ? void 0 : chapter.content) || ''));
                        if (!content) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, {
                                message: 'TheNovel has no text for this chapter. Check it in WebView.',
                                url: this.site + chapterPath,
                            });
                        }
                        return [2 /*return*/, content];
                }
            });
        });
    };
    return TheNovelPlugin;
}());
exports.default = new TheNovelPlugin();
