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
var novelStatus_1 = require("@libs/novelStatus");
var pluginError_1 = require("@libs/pluginError");
var SITE = 'https://misonovel.com/';
function resolveCoverUrl(raw) {
    if (!raw)
        return undefined;
    var trimmed = raw.trim();
    if (!trimmed)
        return undefined;
    try {
        var parsed = new URL(trimmed, SITE);
        // Unwrap Next.js image optimizer URLs (/_next/image?url=%2Fcovers%2F...) to direct CDN cover paths.
        if (parsed.pathname === '/_next/image') {
            var inner = parsed.searchParams.get('url');
            if (inner)
                return new URL(inner, SITE).toString();
        }
        return parsed.toString();
    }
    catch (_a) {
        return undefined;
    }
}
function mapStatus(raw) {
    switch ((raw || '').trim().toLowerCase()) {
        case 'ongoing':
            return novelStatus_1.NovelStatus.Ongoing;
        case 'completed':
            return novelStatus_1.NovelStatus.Completed;
        case 'hiatus':
            return novelStatus_1.NovelStatus.OnHiatus;
        case 'dropped':
        case 'cancelled':
            return novelStatus_1.NovelStatus.Cancelled;
        default:
            return novelStatus_1.NovelStatus.Unknown;
    }
}
function escapeHtml(text) {
    return text
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}
var MisoNovelPlugin = /** @class */ (function () {
    function MisoNovelPlugin() {
        this.id = 'misonovel';
        this.name = 'MisoNovel';
        this.icon = 'src/en/misonovel/icon.png';
        this.site = SITE;
        this.version = '1.0.0';
        this.filters = {
            sort: {
                label: 'Sort by',
                value: 'popular',
                type: filterInputs_1.FilterTypes.Picker,
                options: [
                    { label: 'Popular', value: 'popular' },
                    { label: 'Recently Updated', value: 'updated' },
                    { label: 'Newest', value: 'new' },
                    { label: 'Top Rated', value: 'rating' },
                    { label: 'Most Chapters', value: 'chapters' },
                ],
            },
            type: {
                label: 'Type',
                value: '',
                type: filterInputs_1.FilterTypes.Picker,
                options: [
                    { label: 'All', value: '' },
                    { label: 'Fanfiction', value: 'fanfiction' },
                    { label: 'Original', value: 'original' },
                ],
            },
            status: {
                label: 'Status',
                value: '',
                type: filterInputs_1.FilterTypes.Picker,
                options: [
                    { label: 'All', value: '' },
                    { label: 'Ongoing', value: 'ongoing' },
                    { label: 'Completed', value: 'completed' },
                    { label: 'Hiatus', value: 'hiatus' },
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
                    { label: 'Drama', value: 'drama' },
                    { label: 'Fantasy', value: 'fantasy' },
                    { label: 'Gender Bender', value: 'gender-bender' },
                    { label: 'Harem', value: 'harem' },
                    { label: 'Horror', value: 'horror' },
                    { label: 'Martial Arts', value: 'martial-arts' },
                    { label: 'Mystery', value: 'mystery' },
                    { label: 'Psychological', value: 'psychological' },
                    { label: 'Romance', value: 'romance' },
                    { label: 'Sci-Fi', value: 'sci-fi' },
                    { label: 'Slice of Life', value: 'slice-of-life' },
                    { label: 'Supernatural', value: 'supernatural' },
                    { label: 'Tragedy', value: 'tragedy' },
                    { label: 'Yuri', value: 'yuri' },
                ],
            },
        };
    }
    MisoNovelPlugin.prototype.fetchHtml = function (url, options) {
        return __awaiter(this, void 0, void 0, function () {
            var res, html;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        res = _a.sent();
                        (0, pluginError_1.checkResponse)(res, options);
                        return [4 /*yield*/, res.text()];
                    case 2:
                        html = _a.sent();
                        (0, pluginError_1.assertNoChallenge)(html, url, res.url);
                        return [2 /*return*/, html];
                }
            });
        });
    };
    MisoNovelPlugin.prototype.parseBrowseList = function (html) {
        var $ = (0, cheerio_1.load)(html);
        var novels = [];
        var seen = new Set();
        $('ul[aria-label="Results"] > li').each(function (_, el) {
            var row = $(el);
            var link = row.find('h3 a[href^="/book/"]').first();
            var href = link.attr('href');
            if (!href)
                return;
            var path = href.replace(/^\//, '').split(/[?#]/)[0];
            if (!path || seen.has(path))
                return;
            seen.add(path);
            var titleClone = link.clone();
            titleClone.find('span').remove();
            var name = titleClone.text().trim() || link.text().trim();
            if (!name)
                return;
            var img = row.find('img').first();
            var cover = resolveCoverUrl(img.attr('src'));
            novels.push({ name: name, path: path, cover: cover });
        });
        return novels;
    };
    MisoNovelPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var params, html;
            var _c, _d, _e, _f;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_g) {
                switch (_g.label) {
                    case 0:
                        params = new URLSearchParams();
                        params.set('sort', showLatestNovels ? 'updated' : ((_c = filters === null || filters === void 0 ? void 0 : filters.sort) === null || _c === void 0 ? void 0 : _c.value) || 'popular');
                        if ((_d = filters === null || filters === void 0 ? void 0 : filters.type) === null || _d === void 0 ? void 0 : _d.value)
                            params.set('type', filters.type.value);
                        if ((_e = filters === null || filters === void 0 ? void 0 : filters.status) === null || _e === void 0 ? void 0 : _e.value)
                            params.set('status', filters.status.value);
                        if ((_f = filters === null || filters === void 0 ? void 0 : filters.genre) === null || _f === void 0 ? void 0 : _f.value)
                            params.set('genre', filters.genre.value);
                        if (pageNo > 1)
                            params.set('page', String(pageNo));
                        return [4 /*yield*/, this.fetchHtml("".concat(this.site, "browse?").concat(params.toString()))];
                    case 1:
                        html = _g.sent();
                        return [2 /*return*/, this.parseBrowseList(html)];
                }
            });
        });
    };
    MisoNovelPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var params, html;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        params = new URLSearchParams();
                        params.set('q', searchTerm.trim());
                        if (pageNo > 1)
                            params.set('page', String(pageNo));
                        return [4 /*yield*/, this.fetchHtml("".concat(this.site, "browse?").concat(params.toString()), {
                                search: true,
                            })];
                    case 1:
                        html = _a.sent();
                        return [2 /*return*/, this.parseBrowseList(html)];
                }
            });
        });
    };
    MisoNovelPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var cleanPath, html, $, h1, name, coverSrc, cover, status, author, rating, ratingCount, summaryParts, summary, genreSet, chapters, seenChapters, chapterPrefix;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        cleanPath = novelPath.replace(/^\//, '').split(/[?#]/)[0];
                        return [4 /*yield*/, this.fetchHtml("".concat(this.site).concat(cleanPath), {
                                notFoundCode: pluginError_1.PluginError.NovelNotFound,
                            })];
                    case 1:
                        html = _c.sent();
                        $ = (0, cheerio_1.load)(html);
                        h1 = $('h1').first().clone();
                        h1.find('span').remove();
                        name = h1.text().trim() ||
                            ((_a = $('meta[property="og:title"]').attr('content')) === null || _a === void 0 ? void 0 : _a.trim()) ||
                            cleanPath;
                        coverSrc = $('aside img').first().attr('src') ||
                            $('meta[property="og:image"]').attr('content');
                        cover = resolveCoverUrl(coverSrc);
                        status = mapStatus($('dd[data-status]').first().attr('data-status'));
                        $('aside details dl > div').each(function (_, el) {
                            var dt = $(el).find('dt').text().trim().toLowerCase();
                            if (dt.includes('author')) {
                                var val = $(el).find('dd').text().trim();
                                if (val && val.toLowerCase() !== 'not listed')
                                    author = val;
                            }
                        });
                        $('script[type="application/ld+json"]').each(function (_, el) {
                            try {
                                var parsed = JSON.parse($(el).text());
                                var nodes = Array.isArray(parsed['@graph'])
                                    ? parsed['@graph']
                                    : [parsed];
                                for (var _i = 0, nodes_1 = nodes; _i < nodes_1.length; _i++) {
                                    var node = nodes_1[_i];
                                    if (!author && node.author && typeof node.author === 'object') {
                                        var aName = node.author.name;
                                        if (typeof aName === 'string' && aName.trim()) {
                                            author = aName.trim();
                                        }
                                    }
                                    if (node.aggregateRating &&
                                        typeof node.aggregateRating === 'object') {
                                        var agg = node.aggregateRating;
                                        var rv = Number(agg.ratingValue);
                                        var rc = Number(agg.ratingCount);
                                        if (Number.isFinite(rv) && rv > 0)
                                            rating = rv;
                                        if (Number.isFinite(rc) && rc > 0)
                                            ratingCount = rc;
                                    }
                                }
                            }
                            catch (_a) {
                                // Ignore non-JSON or malformed structured data blocks.
                            }
                        });
                        summaryParts = [];
                        $('section[aria-labelledby="book-description-title"] p').each(function (_, el) {
                            var text = $(el).text().trim();
                            if (text)
                                summaryParts.push(text);
                        });
                        if (summaryParts.length === 0) {
                            $('section[aria-labelledby="reader-guide-title"] p').each(function (_, el) {
                                var text = $(el).text().trim();
                                if (text)
                                    summaryParts.push(text);
                            });
                        }
                        summary = summaryParts.join('\n\n') ||
                            ((_b = $('meta[name="description"]').attr('content')) === null || _b === void 0 ? void 0 : _b.trim()) ||
                            '';
                        genreSet = new Set();
                        $('ul[aria-label="Genres"] a, ul[aria-label="Tags"] a, ul[aria-label="Fandoms"] a').each(function (_, el) {
                            var label = $(el).text().trim();
                            if (label)
                                genreSet.add(label);
                        });
                        chapters = [];
                        seenChapters = new Set();
                        chapterPrefix = "/".concat(cleanPath, "/chapter/");
                        $("section#chapters a[href^=\"".concat(chapterPrefix, "\"]")).each(function (_, el) {
                            var link = $(el);
                            var href = link.attr('href');
                            if (!href)
                                return;
                            var path = href.replace(/^\//, '').split(/[?#]/)[0];
                            if (!path || seenChapters.has(path))
                                return;
                            seenChapters.add(path);
                            var numMatch = path.match(/\/chapter\/(\d+)$/);
                            var chapterNumber = numMatch ? Number(numMatch[1]) : undefined;
                            var releaseTime = link.find('time').first().attr('datetime') || null;
                            var titleClone = link.clone();
                            titleClone.find('time').remove();
                            // Remove leading chapter-number span and metadata badges ("Original title", "Free account", etc.).
                            var spans = titleClone.find('span');
                            var rawTitle = spans
                                .filter(function (_, s) {
                                var cls = $(s).attr('class') || '';
                                var txt = $(s).text().trim();
                                if (!txt)
                                    return false;
                                if (chapterNumber !== undefined && txt === String(chapterNumber)) {
                                    return false;
                                }
                                if (/^(Original title|Free account|Current|Last read)$/i.test(txt)) {
                                    return false;
                                }
                                return !/chapterText|chapterTitleWrap/i.test(cls);
                            })
                                .first()
                                .text()
                                .trim() || titleClone.text().replace(/\s+/g, ' ').trim();
                            var chapterName = rawTitle;
                            if (chapterNumber !== undefined) {
                                if (!chapterName || chapterName === String(chapterNumber)) {
                                    chapterName = "Chapter ".concat(chapterNumber);
                                }
                                else if (!/^chapter\s+\d+/i.test(chapterName)) {
                                    chapterName = "Chapter ".concat(chapterNumber, ": ").concat(chapterName);
                                }
                            }
                            chapters.push({
                                name: chapterName,
                                path: path,
                                chapterNumber: chapterNumber,
                                releaseTime: releaseTime,
                            });
                        });
                        chapters.sort(function (a, b) { var _a, _b; return ((_a = a.chapterNumber) !== null && _a !== void 0 ? _a : 0) - ((_b = b.chapterNumber) !== null && _b !== void 0 ? _b : 0); });
                        return [2 /*return*/, {
                                path: cleanPath,
                                name: name,
                                cover: cover,
                                author: author,
                                status: status,
                                summary: summary,
                                genres: Array.from(genreSet).join(', '),
                                rating: rating,
                                ratingCount: ratingCount,
                                chapters: chapters,
                            }];
                }
            });
        });
    };
    MisoNovelPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var cleanPath, url, html, $, body, heading, contentHtml, isSignupGated, gateFooter;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        cleanPath = chapterPath.replace(/^\//, '').split(/[?#]/)[0];
                        url = "".concat(this.site).concat(cleanPath);
                        return [4 /*yield*/, this.fetchHtml(url, {
                                notFoundCode: pluginError_1.PluginError.ChapterNotFound,
                            })];
                    case 1:
                        html = _b.sent();
                        $ = (0, cheerio_1.load)(html);
                        body = $('article div[translate="yes"]').first();
                        if (!body.length) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, { url: url });
                        }
                        body
                            .find('script, style, iframe, object, embed, form, input, button, link, meta, base, svg, math')
                            .remove();
                        body.find('*').each(function (_, el) {
                            var node = $(el);
                            var attribs = 'attribs' in el && el.attribs
                                ? el.attribs
                                : {};
                            Object.keys(attribs).forEach(function (attr) {
                                var lower = attr.toLowerCase();
                                if (lower.startsWith('on') ||
                                    lower === 'srcdoc' ||
                                    lower === 'formaction') {
                                    node.removeAttr(attr);
                                    return;
                                }
                                if (lower === 'href' || lower === 'src' || lower === 'xlink:href') {
                                    var val = (attribs[attr] || '').trim();
                                    var safe = /^https?:\/\//i.test(val) ||
                                        (val.startsWith('/') && !val.startsWith('//'));
                                    if (!safe) {
                                        node.removeAttr(attr);
                                    }
                                }
                            });
                        });
                        heading = $('article h1').first().text().trim();
                        contentHtml = ((_a = body.html()) === null || _a === void 0 ? void 0 : _a.trim()) || '';
                        if (!contentHtml) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, { url: url });
                        }
                        isSignupGated = $('[data-signup-gate-wall]').length > 0;
                        gateFooter = isSignupGated
                            ? "<hr><p><strong>Continue reading free on MisoNovel:</strong> Sign in with a free account in WebView or visit <a href=\"".concat(escapeHtml(url), "\">").concat(escapeHtml(url), "</a> to unlock the latest chapters.</p>")
                            : '';
                        return [2 /*return*/, "".concat(heading ? "<h2>".concat(escapeHtml(heading), "</h2>") : '').concat(contentHtml).concat(gateFooter)];
                }
            });
        });
    };
    return MisoNovelPlugin;
}());
exports.default = new MisoNovelPlugin();
