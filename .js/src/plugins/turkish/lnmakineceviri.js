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
var BASE = 'https://lnmakineceviri.blogspot.com';
// Blogger label that marks the introduction post of every series.
var SERIES_LABEL = 'Seri';
var ONGOING_LABEL = 'Devam Ediyor';
var COMPLETED_LABEL = 'Tamamlandı';
// Labels that describe the post type or progress rather than the genre.
var NOT_GENRE = [SERIES_LABEL, 'Novel', ONGOING_LABEL, COMPLETED_LABEL];
// Blogger returns at most 50 posts per search page whatever max-results says,
// so a long series (about 2400 chapters) needs many pages.
var MAX_PAGES = 120;
var RETRIES = 2;
// New series and status changes show up after the cached list expires.
var SERIES_CACHE_MS = 10 * 60 * 1000;
var normalize = function (text) {
    return text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '');
};
// The Blogger label page of a series redirects to its introduction post, so
// the only complete listing is the search page with a label: query.
var labelSearchUrl = function (labels) {
    return "".concat(BASE, "/search?q=").concat(encodeURIComponent(labels.map(function (label) { return "label:\"".concat(label, "\""); }).join(' ')), "&max-results=150&by-date=true");
};
var feedUrl = function (label, startIndex) {
    return "".concat(BASE, "/feeds/posts/default/-/").concat(encodeURIComponent(label), "?alt=json&max-results=150&start-index=").concat(startIndex);
};
var toPath = function (url) { return url.replace(/^https?:\/\/[^/]+/i, ''); };
var chapterNumberOf = function (title) {
    var match = /(?:B[öo]l[üu]m|Fas[ıi]l|Chapter|Ch\.?)\s*(\d+(?:\.\d+)?)/i.exec(title);
    return match ? Number(match[1]) : undefined;
};
var seriesTitle = function (title) {
    return title.replace(/\s*[-–]\s*Tan[ıi]t[ıi]m\s*$/i, '').trim();
};
var LnMakineCeviriPlugin = /** @class */ (function () {
    function LnMakineCeviriPlugin() {
        this.id = 'lnmakineceviri';
        this.name = 'Türkçe Novel Makine Çeviri';
        this.icon = 'src/tr/lnmakineceviri/icon.png';
        this.site = BASE;
        this.version = '1.0.1';
        this.filters = {
            status: {
                label: 'Durum',
                value: 'all',
                options: [
                    { label: 'Tümü', value: 'all' },
                    { label: ONGOING_LABEL, value: ONGOING_LABEL },
                    { label: COMPLETED_LABEL, value: COMPLETED_LABEL },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            genre: {
                label: 'Tür',
                value: 'all',
                options: [
                    { label: 'Tümü', value: 'all' },
                    { label: 'Aksiyon', value: 'Aksiyon' },
                    { label: 'Bilim Kurgu', value: 'Bilim Kurgu' },
                    { label: 'Doğaüstü', value: 'Doğaüstü' },
                    { label: 'Dram', value: 'Dram' },
                    { label: 'Dövüş Sanatları', value: 'Dövüş Sanatları' },
                    { label: 'Ecchi', value: 'Ecchi' },
                    { label: 'Fantezi', value: 'Fantezi' },
                    { label: 'Gizem', value: 'Gizem' },
                    { label: 'Harem', value: 'Harem' },
                    { label: 'Josei', value: 'Josei' },
                    { label: 'Komedi', value: 'Komedi' },
                    { label: 'Korku', value: 'Korku' },
                    { label: 'Macera', value: 'Macera' },
                    { label: 'Okul', value: 'Okul' },
                    { label: 'Olgun', value: 'Olgun' },
                    { label: 'Psikolojik', value: 'Psikolojik' },
                    { label: 'Romantizm', value: 'Romantizm' },
                    { label: 'Sanal', value: 'Sanal' },
                    { label: 'Seinen', value: 'Seinen' },
                    { label: 'Shounen', value: 'Shounen' },
                    { label: 'Trajedi', value: 'Trajedi' },
                    { label: 'Xianxia', value: 'Xianxia' },
                    { label: 'Xuanhuan', value: 'Xuanhuan' },
                    { label: 'Yaşamdan Kesitler', value: 'Yasamdan Kesitler' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
        };
        this.seriesCachedAt = 0;
        this.resolveUrl = function (path) { return "".concat(BASE).concat(path); };
    }
    LnMakineCeviriPlugin.prototype.request = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var response, i, _loop_1, i;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _a.sent();
                        i = 0;
                        _a.label = 2;
                    case 2:
                        if (!(!response.ok && response.status >= 500 && i < RETRIES)) return [3 /*break*/, 5];
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 3:
                        response = _a.sent();
                        _a.label = 4;
                    case 4:
                        i++;
                        return [3 /*break*/, 2];
                    case 5:
                        _loop_1 = function (i) {
                            var retryAfter, waitMs;
                            return __generator(this, function (_b) {
                                switch (_b.label) {
                                    case 0:
                                        retryAfter = parseInt(response.headers.get('Retry-After') || '', 10);
                                        waitMs = Math.min(isNaN(retryAfter) ? 1000 : retryAfter * 1000, 10000);
                                        return [4 /*yield*/, new Promise(function (resolve) { return setTimeout(resolve, waitMs); })];
                                    case 1:
                                        _b.sent();
                                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                                    case 2:
                                        response = _b.sent();
                                        return [2 /*return*/];
                                }
                            });
                        };
                        i = 0;
                        _a.label = 6;
                    case 6:
                        if (!(response.status === 429 && i < RETRIES)) return [3 /*break*/, 9];
                        return [5 /*yield**/, _loop_1(i)];
                    case 7:
                        _a.sent();
                        _a.label = 8;
                    case 8:
                        i++;
                        return [3 /*break*/, 6];
                    case 9:
                        if (!response.ok) {
                            throw Object.assign(new Error("T\u00FCrk\u00E7e Novel Makine \u00C7eviri: HTTP ".concat(response.status, ".")), { status: response.status });
                        }
                        return [2 /*return*/, response];
                }
            });
        });
    };
    /** Reads the posts of a label from Blogger's public JSON feed. */
    LnMakineCeviriPlugin.prototype.readFeed = function (label) {
        return __awaiter(this, void 0, void 0, function () {
            var cards, total, start, feed, _a, _b, entries;
            var _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        cards = [];
                        total = Infinity;
                        start = 1;
                        _d.label = 1;
                    case 1:
                        if (!(start <= total)) return [3 /*break*/, 5];
                        _b = (_a = JSON).parse;
                        return [4 /*yield*/, this.request(feedUrl(label, start))];
                    case 2: return [4 /*yield*/, (_d.sent()).text()];
                    case 3:
                        feed = _b.apply(_a, [_d.sent()]).feed;
                        total = Number((_c = feed === null || feed === void 0 ? void 0 : feed.openSearch$totalResults) === null || _c === void 0 ? void 0 : _c.$t) || 0;
                        entries = (feed === null || feed === void 0 ? void 0 : feed.entry) || [];
                        if (!entries.length)
                            return [3 /*break*/, 5];
                        entries.forEach(function (entry) {
                            var _a, _b, _c, _d;
                            var href = (_a = (entry.link || []).find(function (link) { return link.rel === 'alternate'; })) === null || _a === void 0 ? void 0 : _a.href;
                            var thumbnail = (_b = entry.media$thumbnail) === null || _b === void 0 ? void 0 : _b.url;
                            if (!href || !((_c = entry.title) === null || _c === void 0 ? void 0 : _c.$t))
                                return;
                            cards.push({
                                name: entry.title.$t,
                                path: toPath(href),
                                cover: thumbnail && thumbnail.indexOf('U2hvZWJveA') < 0
                                    ? thumbnail.replace('/s72-c/', '/s1600/')
                                    : undefined,
                                published: (_d = entry.published) === null || _d === void 0 ? void 0 : _d.$t,
                                labels: (entry.category || []).map(function (c) { return c.term; }),
                            });
                        });
                        _d.label = 4;
                    case 4:
                        start += 150;
                        return [3 /*break*/, 1];
                    case 5: return [2 /*return*/, cards];
                }
            });
        });
    };
    /** Reads the post cards of a Blogger listing or search page. */
    LnMakineCeviriPlugin.prototype.readCards = function (body) {
        var $ = (0, cheerio_1.load)(body);
        var cards = [];
        $('article.post').each(function (i, el) {
            var article = $(el);
            var link = article.find('h2.post-title a').first();
            var href = link.attr('href');
            var title = link.text().trim();
            if (!href || !title)
                return;
            var labels = [];
            article.find('a.label-block').each(function (j, a) {
                var labelHref = $(a).attr('href') || '';
                var encoded = labelHref.split('/search/label/')[1];
                if (encoded)
                    labels.push(decodeURIComponent(encoded.split('?')[0]));
            });
            cards.push({
                name: title,
                path: toPath(href),
                cover: article.find('meta[itemprop="image_url"]').attr('content'),
                published: article.find('abbr.published').attr('title'),
                labels: labels,
            });
        });
        var older = $('a.blog-pager-older-link').attr('href');
        return { cards: cards, older: older };
    };
    LnMakineCeviriPlugin.prototype.readAll = function (startUrl) {
        return __awaiter(this, void 0, void 0, function () {
            var cards, seen, url, page, result, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        cards = [];
                        seen = {};
                        url = startUrl;
                        page = 0;
                        _b.label = 1;
                    case 1:
                        if (!(url && page < MAX_PAGES)) return [3 /*break*/, 5];
                        _a = this.readCards;
                        return [4 /*yield*/, this.request(url)];
                    case 2: return [4 /*yield*/, (_b.sent()).text()];
                    case 3:
                        result = _a.apply(this, [_b.sent()]);
                        result.cards.forEach(function (card) {
                            if (seen[card.path])
                                return;
                            seen[card.path] = true;
                            cards.push(card);
                        });
                        url = result.older;
                        _b.label = 4;
                    case 4:
                        page++;
                        return [3 /*break*/, 1];
                    case 5: return [2 /*return*/, cards];
                }
            });
        });
    };
    // The introduction post of each series carries the Seri label.
    LnMakineCeviriPlugin.prototype.getSeries = function () {
        var _this = this;
        if (!this.seriesCache ||
            Date.now() - this.seriesCachedAt > SERIES_CACHE_MS) {
            this.seriesCachedAt = Date.now();
            // The feed is not throttled like the HTML search, so it goes first.
            this.seriesCache = this.readFeed(SERIES_LABEL)
                .catch(function () { return _this.readAll(labelSearchUrl([SERIES_LABEL])); })
                .then(function (cards) {
                return cards.filter(function (card) { return card.labels.indexOf(SERIES_LABEL) >= 0; });
            })
                .catch(function (error) {
                // Let the next call retry instead of caching a failed request.
                _this.seriesCache = undefined;
                throw error;
            });
        }
        return this.seriesCache;
    };
    LnMakineCeviriPlugin.prototype.toNovelItem = function (card) {
        return {
            name: seriesTitle(card.name),
            path: card.path,
            cover: card.cover,
        };
    };
    LnMakineCeviriPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var status, genre, series;
            var _this = this;
            var _c, _d;
            var filters = _b.filters;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        // Every series (about thirty) is listed on a single page.
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        status = (_c = filters === null || filters === void 0 ? void 0 : filters.status) === null || _c === void 0 ? void 0 : _c.value;
                        genre = (_d = filters === null || filters === void 0 ? void 0 : filters.genre) === null || _d === void 0 ? void 0 : _d.value;
                        return [4 /*yield*/, this.getSeries()];
                    case 1:
                        series = _e.sent();
                        return [2 /*return*/, series
                                .filter(function (card) {
                                return (!status || status === 'all' || card.labels.indexOf(status) >= 0) &&
                                    (!genre || genre === 'all' || card.labels.indexOf(genre) >= 0);
                            })
                                .map(function (card) { return _this.toNovelItem(card); })];
                }
            });
        });
    };
    LnMakineCeviriPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var body, $, title, novel, summary, author, artist, labels, seriesLabel, posts, chapters;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.request(this.resolveUrl(novelPath))];
                    case 1: return [4 /*yield*/, (_a.sent()).text()];
                    case 2:
                        body = _a.sent();
                        $ = (0, cheerio_1.load)(body);
                        title = seriesTitle($('h1.post-title, h3.post-title, .post-title').first().text() ||
                            $('meta[property="og:title"]').attr('content') ||
                            '');
                        novel = {
                            path: novelPath,
                            name: title || 'Untitled',
                            cover: $('#ceviri1 img').first().attr('src') ||
                                $('meta[property="og:image"]').attr('content'),
                        };
                        summary = $('#syn_bod');
                        summary.find('br').replaceWith('\n');
                        novel.summary =
                            summary
                                .text()
                                .replace(/[ \t]*\n[ \t]*/g, '\n')
                                .replace(/\n{3,}/g, '\n\n')
                                .trim() || undefined;
                        author = $('#tauther').text().trim();
                        if (author && !/^n\/a$/i.test(author))
                            novel.author = author;
                        artist = $('#tartist').text().replace(/^>/, '').trim();
                        if (artist && !/^n\/a$/i.test(artist))
                            novel.artist = artist;
                        labels = [];
                        $('.breadcrumbs a[href*="/search/label/"]').each(function (i, a) {
                            var encoded = ($(a).attr('href') || '').split('/search/label/')[1];
                            if (encoded)
                                labels.push(decodeURIComponent(encoded.split('?')[0]));
                        });
                        seriesLabel = $('.chapter_get').first().attr('data-labelchapter') || title;
                        novel.genres =
                            labels
                                .filter(function (label) {
                                return NOT_GENRE.indexOf(label) < 0 &&
                                    normalize(label) !== normalize(seriesLabel);
                            })
                                .join(', ') || undefined;
                        if (labels.indexOf(COMPLETED_LABEL) >= 0) {
                            novel.status = novelStatus_1.NovelStatus.Completed;
                        }
                        else if (labels.indexOf(ONGOING_LABEL) >= 0) {
                            novel.status = novelStatus_1.NovelStatus.Ongoing;
                        }
                        else {
                            novel.status = novelStatus_1.NovelStatus.Unknown;
                        }
                        return [4 /*yield*/, this.readAll(labelSearchUrl([seriesLabel])).catch(function (error) {
                                if ((error === null || error === void 0 ? void 0 : error.status) !== 429 && (error === null || error === void 0 ? void 0 : error.status) !== 503)
                                    throw error;
                                return _this.readFeed(seriesLabel);
                            })];
                    case 3:
                        posts = _a.sent();
                        chapters = posts
                            .filter(function (post) {
                            return post.path !== novelPath && post.labels.indexOf(SERIES_LABEL) < 0;
                        })
                            .map(function (post, index) { return ({
                            name: post.name,
                            path: post.path,
                            releaseTime: post.published
                                ? new Date(post.published).toISOString()
                                : undefined,
                            chapterNumber: chapterNumberOf(post.name),
                            index: index,
                        }); });
                        // Oldest first. Posts only record the minute they were published, so
                        // chapters published together fall back to their chapter number, then to
                        // the reverse of the site's newest-first order.
                        chapters.sort(function (a, b) {
                            return Date.parse(a.releaseTime || '') - Date.parse(b.releaseTime || '') ||
                                (a.chapterNumber || 0) - (b.chapterNumber || 0) ||
                                b.index - a.index;
                        });
                        novel.chapters = chapters.map(function (_a) {
                            var name = _a.name, path = _a.path, releaseTime = _a.releaseTime, chapterNumber = _a.chapterNumber;
                            return ({
                                name: name,
                                path: path,
                                releaseTime: releaseTime,
                                chapterNumber: chapterNumber,
                            });
                        });
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    LnMakineCeviriPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var body, $, primary, content, html;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.request(this.resolveUrl(chapterPath))];
                    case 1: return [4 /*yield*/, (_a.sent()).text()];
                    case 2:
                        body = _a.sent();
                        $ = (0, cheerio_1.load)(body);
                        primary = $('#ceviri').first();
                        content = primary.length ? primary : $('.post-body').first();
                        content.find('script, style, ins, iframe, a[name="more"]').remove();
                        html = (content.html() || '').trim();
                        // The text opens with the chapter heading, which the site repeats twice.
                        html = html.replace(/^([^<]{3,200}?)(?:\s*<br\s*\/?>){2}\s*\1(?=\s*<br)/, '$1');
                        return [2 /*return*/, html];
                }
            });
        });
    };
    LnMakineCeviriPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var term, series;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        // The site only searches posts, so its series list is filtered by name.
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        term = normalize(searchTerm);
                        return [4 /*yield*/, this.getSeries()];
                    case 1:
                        series = _a.sent();
                        return [2 /*return*/, series
                                .filter(function (card) { return normalize(seriesTitle(card.name)).indexOf(term) >= 0; })
                                .map(function (card) { return _this.toNovelItem(card); })];
                }
            });
        });
    };
    return LnMakineCeviriPlugin;
}());
exports.default = new LnMakineCeviriPlugin();
