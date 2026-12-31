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
var BASE = 'https://grensia.blogspot.com';
var SEARCH_PAGE_SIZE = 150;
var LIST_LABEL = "".concat(BASE, "/search/label/novel?max-results=").concat(SEARCH_PAGE_SIZE);
var MAX_PAGES = 30;
var LIST_PAGES = 3;
var normalize = function (text) {
    return text.toLowerCase().replace(/[^a-z0-9]+/g, '');
};
// Blogger chapter titles look like "Series V4 Chapter 12 Part 3", so the series
// name is everything before the volume, chapter, part, or epilogue marker.
var seriesName = function (title) {
    return title
        .replace(/^Novel\s+/i, '')
        .replace(/\s*\((LN|WN)\)/gi, '')
        .replace(/\s+(Bahasa\s+)?Indonesia\b.*$/i, '')
        .replace(/\s+(V\d+|Vol\.?\s*\d+|Volume\s*\d+|Chapter\b|Ch\.?\s*\d|Epilog|Epilogue|Prolog|Prologue|Kata Penutup|Part\s*\d|Side Story|Extra|Bonus|\d+(\.\d+)?$|-\s*\d).*$/i, '')
        .replace(/[\s\-–:]+$/, '')
        .trim();
};
// The "List Novel" index posts are titled "Novel <name> (LN) Indonesia" etc.
var landingName = function (title) {
    return title
        .replace(/^Novel\s+/i, '')
        .replace(/\s*\((LN|WN)\)/gi, '')
        .replace(/\s+(Bahasa\s+)?Indonesia\b.*$/i, '')
        .replace(/\s+Bahasa.*$/i, '')
        .trim();
};
// Some series headlines use a romanized alias ("Isekai wa Heiwa deshita Chapter 1"),
// but the structured description repeats the catalog title ("Novel <name> Indonesia").
var descriptionSeries = function (description) {
    var match = /^Novel\s+(.+?)\s+Indonesia\b/i.exec(description || '');
    return match ? match[1].trim() : undefined;
};
// A post belongs to every series its headline or description names.
var seriesNames = function (post) {
    var names = [seriesName(post.title)];
    var fromDescription = descriptionSeries(post.description);
    if (fromDescription)
        names.push(fromDescription);
    return names;
};
// Some headlines drop words from the catalog title, but the description begins with it.
var belongsTo = function (post, key) {
    if (seriesNames(post).some(function (name) { return normalize(name) === key; }))
        return true;
    var description = normalize(decodeEntities(post.description || ''));
    return description.replace(/^novel/, '').indexOf(key) === 0;
};
// Some posts point at Blogger's generic "Shoebox" logo (base64 "U2hvZWJveA")
// instead of artwork, so those are treated as having no cover.
var usableCover = function (url) {
    return url && url.indexOf('U2hvZWJveA') < 0 ? url : undefined;
};
// Headlines in the structured data keep HTML entities such as &#9733; for ★.
var decodeEntities = function (text) { return (0, cheerio_1.load)("<p>".concat(text, "</p>")).text(); };
var chapterNumberOf = function (title) {
    var match = /Chapter\s*(\d+(?:\.\d+)?)/i.exec(title);
    return match ? Number(match[1]) : undefined;
};
/**
 * Reads the post cards on a Blogger listing or search page. Each card carries a
 * JSON-LD block with the headline, publish date, canonical URL and image.
 * The "Older Posts" link is followed by the caller to reach every page.
 */
function readPage(url) {
    return __awaiter(this, void 0, void 0, function () {
        var body, $, posts, older;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                case 1: return [4 /*yield*/, (_a.sent()).text()];
                case 2:
                    body = _a.sent();
                    $ = (0, cheerio_1.load)(body);
                    posts = [];
                    $("script[type='application/ld+json']").each(function (i, el) {
                        try {
                            var data = JSON.parse($(el).html() || '{}');
                            var link = data.mainEntityOfPage && data.mainEntityOfPage['@id'];
                            if (!data.headline || !link)
                                return;
                            posts.push({
                                title: decodeEntities(String(data.headline)).trim(),
                                description: data.description && String(data.description),
                                url: link,
                                published: data.datePublished,
                                cover: usableCover(data.image && data.image.url),
                            });
                        }
                        catch (error) {
                            // Skip malformed structured data rather than failing the whole page.
                        }
                    });
                    older = $('a.blog-pager-older-link').attr('href');
                    return [2 /*return*/, { posts: posts, next: older }];
            }
        });
    });
}
function readAll(startUrl, maxPages) {
    return __awaiter(this, void 0, void 0, function () {
        var posts, url, i, page;
        return __generator(this, function (_a) {
            switch (_a.label) {
                case 0:
                    posts = [];
                    url = startUrl;
                    i = 0;
                    _a.label = 1;
                case 1:
                    if (!(url && i < maxPages)) return [3 /*break*/, 4];
                    return [4 /*yield*/, readPage(url)];
                case 2:
                    page = _a.sent();
                    posts.push.apply(posts, page.posts);
                    url = page.next;
                    _a.label = 3;
                case 3:
                    i++;
                    return [3 /*break*/, 1];
                case 4: return [2 /*return*/, posts];
            }
        });
    });
}
var GrensiaPlugin = /** @class */ (function () {
    function GrensiaPlugin() {
        this.id = 'grensia';
        this.name = 'Grensia';
        this.icon = 'src/id/grensia/icon.png';
        this.site = "".concat(BASE, "/");
        this.version = '1.0.1';
        this.filters = undefined;
        this.resolveUrl = function (path, isNovel) {
            return isNovel ? "".concat(BASE, "/search?q=").concat(path) : BASE + path;
        };
    }
    // The site's own "List Novel" index: one post per series.
    GrensiaPlugin.prototype.getLandings = function () {
        var _this = this;
        if (!this.landingCache) {
            this.landingCache = readAll(LIST_LABEL, LIST_PAGES)
                .then(function (posts) {
                var landings = [];
                posts.forEach(function (post) {
                    if (post.url.indexOf('novel-translate-indonesia') >= 0)
                        return;
                    var name = landingName(post.title);
                    if (name)
                        landings.push({ name: name, url: post.url, cover: post.cover });
                });
                return landings;
            })
                .catch(function (error) {
                // Let the next call retry instead of caching a failed request.
                _this.landingCache = undefined;
                throw error;
            });
        }
        return this.landingCache;
    };
    GrensiaPlugin.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var landings, seen, novels;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, this.getLandings()];
                    case 1:
                        landings = _a.sent();
                        seen = {};
                        novels = [];
                        landings.forEach(function (landing) {
                            var key = normalize(landing.name);
                            if (seen[key])
                                return;
                            seen[key] = true;
                            novels.push({
                                name: landing.name,
                                path: encodeURIComponent(landing.name),
                                cover: landing.cover,
                            });
                        });
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    GrensiaPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var name, landings, landing, novel, posts, key, indexUrls, matching, withCover;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        name = decodeURIComponent(novelPath);
                        return [4 /*yield*/, this.getLandings()];
                    case 1:
                        landings = _a.sent();
                        landing = landings.find(function (item) { return normalize(item.name) === normalize(name); });
                        novel = {
                            path: novelPath,
                            name: name,
                        };
                        return [4 /*yield*/, readAll("".concat(BASE, "/search?q=").concat(encodeURIComponent(name), "&max-results=").concat(SEARCH_PAGE_SIZE), MAX_PAGES)];
                    case 2:
                        posts = _a.sent();
                        key = normalize(name);
                        indexUrls = landings.map(function (item) { return item.url; });
                        matching = posts.filter(function (post) { return indexUrls.indexOf(post.url) < 0 && belongsTo(post, key); });
                        // Oldest first; posts published in the same minute keep chapter order.
                        matching.sort(function (a, b) {
                            return Date.parse(a.published) - Date.parse(b.published) ||
                                (chapterNumberOf(a.title) || 0) - (chapterNumberOf(b.title) || 0);
                        });
                        withCover = matching.find(function (post) { return !!post.cover; });
                        novel.cover = (landing && landing.cover) || (withCover && withCover.cover);
                        novel.chapters = matching.map(function (post) { return ({
                            name: post.title,
                            path: post.url.replace(BASE, ''),
                            releaseTime: new Date(post.published).toISOString(),
                            chapterNumber: chapterNumberOf(post.title),
                        }); });
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    GrensiaPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var body, $;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(BASE + chapterPath)];
                    case 1: return [4 /*yield*/, (_a.sent()).text()];
                    case 2:
                        body = _a.sent();
                        $ = (0, cheerio_1.load)(body);
                        $('.post-body script, .post-body style, .post-body ins, .post-body iframe, .post-body a[name="more"]').remove();
                        return [2 /*return*/, $('.post-body').first().html() || ''];
                }
            });
        });
    };
    GrensiaPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var posts, landings, term, seen, novels, indexUrls;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, readAll("".concat(BASE, "/search?q=").concat(encodeURIComponent(searchTerm), "&max-results=").concat(SEARCH_PAGE_SIZE), 1)];
                    case 1:
                        posts = _a.sent();
                        return [4 /*yield*/, this.getLandings()];
                    case 2:
                        landings = _a.sent();
                        term = normalize(searchTerm);
                        seen = {};
                        novels = [];
                        indexUrls = landings.map(function (item) { return item.url; });
                        posts.forEach(function (post) {
                            if (indexUrls.indexOf(post.url) >= 0)
                                return;
                            seriesNames(post).forEach(function (name) {
                                var key = normalize(name);
                                if (!key || seen[key] || key.indexOf(term) < 0)
                                    return;
                                seen[key] = true;
                                // Prefer the series' own index cover, then the first chapter's image.
                                var landing = landings.find(function (item) { return normalize(item.name) === key; });
                                novels.push({
                                    name: name,
                                    path: encodeURIComponent(name),
                                    cover: (landing && landing.cover) || post.cover,
                                });
                            });
                        });
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    return GrensiaPlugin;
}());
exports.default = new GrensiaPlugin();
