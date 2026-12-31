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
var isAbsoluteUrl_1 = require("@libs/isAbsoluteUrl");
var novelStatus_1 = require("@libs/novelStatus");
var pluginError_1 = require("@libs/pluginError");
var cheerio_1 = require("cheerio");
var MAX_CHAPTER_PAGES = 100;
var CHAPTER_PAGE_BATCH_SIZE = 3;
var HAS_OWN = Object.prototype.hasOwnProperty;
function decodeJsonString(raw) {
    try {
        return JSON.parse('"' + raw + '"');
    }
    catch (_a) {
        return raw;
    }
}
var HangulPlanetPlugin = /** @class */ (function () {
    function HangulPlanetPlugin() {
        this.id = 'hangulplanet';
        this.name = 'HangulPlanet';
        this.icon = 'src/en/hangulplanet/icon.png';
        this.site = 'https://hangulplanet.com';
        this.version = '2.4.0';
        this.filters = {
            sort: {
                label: 'Sort By',
                value: 'popular',
                type: filterInputs_1.FilterTypes.Picker,
                options: [
                    { label: 'Popular', value: 'popular' },
                    { label: 'Latest', value: 'latest' },
                    { label: 'Rating', value: 'rating' },
                    { label: 'A–Z', value: 'az' },
                ],
            },
            status: {
                label: 'Status',
                value: '',
                type: filterInputs_1.FilterTypes.Picker,
                options: [
                    { label: 'All statuses', value: '' },
                    { label: 'Ongoing', value: 'ongoing' },
                    { label: 'Completed', value: 'completed' },
                    { label: 'Hiatus', value: 'hiatus' },
                    { label: 'Dropped', value: 'dropped' },
                ],
            },
            genre: {
                label: 'Genres',
                value: [],
                type: filterInputs_1.FilterTypes.CheckboxGroup,
                options: [
                    { label: 'Action', value: 'action' },
                    { label: 'Adventure', value: 'adventure' },
                    { label: 'Comedy', value: 'comedy' },
                    { label: 'Drama', value: 'drama' },
                    { label: 'Fantasy', value: 'fantasy' },
                    { label: 'Horror', value: 'horror' },
                    { label: 'Martial Arts', value: 'martial-arts' },
                    { label: 'Mature', value: 'mature' },
                    { label: 'Modern Day', value: 'modern-day' },
                    { label: 'Psychological', value: 'psychological' },
                    { label: 'Sci-fi', value: 'sci-fi' },
                    { label: 'Seinen', value: 'seinen' },
                    { label: 'Shounen', value: 'shounen' },
                    { label: 'Slice of Life', value: 'slice-of-life' },
                    { label: 'Supernatural', value: 'supernatural' },
                    { label: 'Wuxia', value: 'wuxia' },
                ],
            },
        };
    }
    HangulPlanetPlugin.prototype.fetchHtml = function (url, options) {
        return __awaiter(this, void 0, void 0, function () {
            var r, text;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        r = _a.sent();
                        (0, pluginError_1.checkResponse)(r, options);
                        return [4 /*yield*/, r.text()];
                    case 2:
                        text = _a.sent();
                        (0, pluginError_1.assertNoChallenge)(text, url, r.url);
                        return [2 /*return*/, text];
                }
            });
        });
    };
    HangulPlanetPlugin.prototype.getCheerio = function (url, options) {
        return __awaiter(this, void 0, void 0, function () {
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.fetchHtml(url, options)];
                    case 1: return [2 /*return*/, _a.apply(void 0, [_b.sent()])];
                }
            });
        });
    };
    HangulPlanetPlugin.prototype.normalizePath = function (path) {
        return '/' + path.replace(/^\/+|\/+$/g, '');
    };
    HangulPlanetPlugin.prototype.resolveCover = function (src) {
        if (!src)
            return undefined;
        // Next.js image proxy defaults to w=3840; request mobile-appropriate w=640.
        var optimized = src.replace(/([?&]w=)\d+/i, '$1640');
        if (optimized.startsWith('//'))
            return 'https:' + optimized;
        if ((0, isAbsoluteUrl_1.isUrlAbsolute)(optimized))
            return optimized;
        return "".concat(this.site).concat(optimized.startsWith('/') ? '' : '/').concat(optimized);
    };
    HangulPlanetPlugin.prototype.parseStatus = function (statusText) {
        var normalized = statusText.toLowerCase();
        if (normalized.includes('ongoing'))
            return novelStatus_1.NovelStatus.Ongoing;
        if (normalized.includes('completed'))
            return novelStatus_1.NovelStatus.Completed;
        if (normalized.includes('hiatus'))
            return novelStatus_1.NovelStatus.OnHiatus;
        if (normalized.includes('dropped'))
            return novelStatus_1.NovelStatus.Cancelled;
        return novelStatus_1.NovelStatus.Unknown;
    };
    HangulPlanetPlugin.prototype.extractAuthor = function ($, heading) {
        var _a;
        var metaAuthor = (_a = $('meta[property="book:author"]')
            .attr('content')) === null || _a === void 0 ? void 0 : _a.trim();
        if (metaAuthor)
            return metaAuthor;
        var ldAuthor;
        $('script[type="application/ld+json"]').each(function (_, el) {
            var _a, _b, _c;
            if (ldAuthor)
                return;
            var raw = $(el).html();
            if (!raw)
                return;
            try {
                var parsed = JSON.parse(raw);
                if (parsed['@type'] !== 'Book')
                    return;
                var author = parsed.author;
                if (Array.isArray(author)) {
                    ldAuthor = ((_b = (_a = author[0]) === null || _a === void 0 ? void 0 : _a.name) === null || _b === void 0 ? void 0 : _b.trim()) || undefined;
                }
                else {
                    ldAuthor = ((_c = author === null || author === void 0 ? void 0 : author.name) === null || _c === void 0 ? void 0 : _c.trim()) || undefined;
                }
            }
            catch (_d) {
                // Ignore malformed JSON-LD blocks
            }
        });
        if (ldAuthor)
            return ldAuthor;
        var siblingParagraphs = heading.siblings('p');
        return siblingParagraphs.length > 1
            ? siblingParagraphs.last().text().trim() || undefined
            : undefined;
    };
    HangulPlanetPlugin.prototype.parseNovelCards = function ($) {
        var _this = this;
        var novels = [];
        var seen = new Set();
        $('a[href^="/novel/"]').each(function (_, el) {
            var _a, _b;
            var href = ((_a = $(el).attr('href')) === null || _a === void 0 ? void 0 : _a.trim()) || '';
            if (!href || seen.has(href))
                return;
            var img = $(el).find('img.object-cover').first();
            var name = $(el).find('h2').first().text().trim() || ((_b = img.attr('alt')) === null || _b === void 0 ? void 0 : _b.trim()) || '';
            if (!name)
                return;
            seen.add(href);
            novels.push({
                name: name,
                cover: _this.resolveCover(img.attr('src')),
                path: href,
            });
        });
        return novels;
    };
    HangulPlanetPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var params, sort, status, genres, $;
            var _c, _d, _e;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        params = [];
                        sort = showLatestNovels
                            ? 'latest'
                            : ((_c = filters === null || filters === void 0 ? void 0 : filters.sort) === null || _c === void 0 ? void 0 : _c.value) || 'popular';
                        params.push("sort=".concat(encodeURIComponent(sort)));
                        status = (_d = filters === null || filters === void 0 ? void 0 : filters.status) === null || _d === void 0 ? void 0 : _d.value;
                        if (status) {
                            params.push("status=".concat(encodeURIComponent(status)));
                        }
                        genres = (_e = filters === null || filters === void 0 ? void 0 : filters.genre) === null || _e === void 0 ? void 0 : _e.value;
                        if (genres && genres.length > 0) {
                            params.push("genre=".concat(genres.map(function (g) { return encodeURIComponent(g); }).join(',')));
                        }
                        if (pageNo > 1) {
                            params.push("page=".concat(pageNo));
                        }
                        return [4 /*yield*/, this.getCheerio("".concat(this.site, "/browse?").concat(params.join('&')))];
                    case 1:
                        $ = _f.sent();
                        return [2 /*return*/, this.parseNovelCards($)];
                }
            });
        });
    };
    HangulPlanetPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var pageParam, url, $;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        pageParam = pageNo > 1 ? "&page=".concat(pageNo) : '';
                        url = "".concat(this.site, "/browse?q=").concat(encodeURIComponent(searchTerm)).concat(pageParam);
                        return [4 /*yield*/, this.getCheerio(url, { search: true })];
                    case 1:
                        $ = _a.sent();
                        return [2 /*return*/, this.parseNovelCards($)];
                }
            });
        });
    };
    HangulPlanetPlugin.prototype.extractRscText = function (html) {
        var parts = [];
        var pushPattern = /self\.__next_f\.push\(\[1,"((?:[^"\\]|\\.)*)"\]\)/g;
        var match;
        while ((match = pushPattern.exec(html)) !== null) {
            parts.push(decodeJsonString(match[1]));
        }
        return parts.join('');
    };
    HangulPlanetPlugin.prototype.indexRscChunks = function (rscText) {
        var chunks = {};
        for (var _i = 0, _a = rscText.split('\n'); _i < _a.length; _i++) {
            var line = _a[_i];
            var lineMatch = line.match(/^([0-9a-f]+):(.*)$/);
            if (lineMatch) {
                chunks[lineMatch[1]] = lineMatch[2];
            }
        }
        return chunks;
    };
    HangulPlanetPlugin.prototype.parseChapterNumber = function (displayNum, slugNum) {
        var parsed = displayNum ? parseFloat(displayNum) : NaN;
        return !isNaN(parsed) ? parsed : parseFloat(slugNum.replace('-', '.'));
    };
    HangulPlanetPlugin.prototype.addChapter = function (collector, path, chapterNumber, name, releaseTime) {
        if (collector.seen.has(path))
            return false;
        collector.seen.add(path);
        collector.chapters.push({
            name: name || "Chapter ".concat(chapterNumber),
            path: path,
            chapterNumber: chapterNumber,
            releaseTime: releaseTime,
        });
        return true;
    };
    /**
     * Beyond the small SSR-visible slice, HangulPlanet's chapter list lives
     * inside the Next.js RSC ("flight") payload, with some rows outlined into
     * separate `$L<hex>` chunk references.
     */
    HangulPlanetPlugin.prototype.parseChaptersFromRsc = function (html, collector) {
        var rscText = this.extractRscText(html);
        if (!rscText)
            return 0;
        var chunks = this.indexRscChunks(rscText);
        var hrefPattern = /"href":"([^"]*\/chapter-(\d+(?:-\d+)?))"/g;
        var WINDOW = 900;
        var added = 0;
        var match;
        while ((match = hrefPattern.exec(rscText)) !== null) {
            var path = match[1];
            if (collector.seen.has(path))
                continue;
            var nextHrefIdx = rscText.indexOf('"href":"', match.index + match[0].length);
            var maxEnd = match.index + WINDOW;
            var entryEnd = nextHrefIdx !== -1 && nextHrefIdx < maxEnd ? nextHrefIdx : maxEnd;
            var windowText = rscText.slice(match.index, entryEnd);
            if (windowText.indexOf('"Start reading"') !== -1 ||
                windowText.indexOf('"book-open"') !== -1 ||
                windowText.indexOf('rounded-2xl') === -1) {
                continue;
            }
            var metadataText = windowText;
            var lazyMatch = windowText.match(/"children":\[((?:"\$L[0-9a-f]+",?)+)\]/);
            if (lazyMatch) {
                var resolvedChunks = [];
                var refPattern = /\$L([0-9a-f]+)/g;
                var refMatch = void 0;
                while ((refMatch = refPattern.exec(lazyMatch[1])) !== null) {
                    var chunkId = refMatch[1];
                    if (HAS_OWN.call(chunks, chunkId)) {
                        resolvedChunks.push(chunks[chunkId]);
                    }
                }
                if (resolvedChunks.length > 0) {
                    metadataText = resolvedChunks.join('\n');
                }
            }
            var numMatch = metadataText.match(/"tabular-nums"[^}]*"children":"(\d+(?:\.\d+)?)"/);
            var chapterNumber = this.parseChapterNumber(numMatch === null || numMatch === void 0 ? void 0 : numMatch[1], match[2]);
            var nameMatch = metadataText.match(/"line-clamp-1 flex-1 text-sm","children":"((?:[^"\\]|\\.)*)"/);
            var dateMatch = metadataText.match(/"dateTime":"([^"]+)"/);
            if (this.addChapter(collector, path, chapterNumber, nameMatch ? decodeJsonString(nameMatch[1]) : '', dateMatch ? dateMatch[1] : null)) {
                added++;
            }
        }
        return added;
    };
    HangulPlanetPlugin.prototype.parseChaptersFromDom = function ($, collector) {
        var _this = this;
        var added = 0;
        $('#chapters a[href*="/chapter-"]').each(function (_, el) {
            var _a;
            var href = ((_a = $(el).attr('href')) === null || _a === void 0 ? void 0 : _a.trim()) || '';
            var chapterNumMatch = href.match(/chapter-(\d+(?:-\d+)?)$/);
            if (!href || !chapterNumMatch || collector.seen.has(href))
                return;
            var badgeNum = $(el).find('.tabular-nums').first().text().trim();
            var chapterNumber = _this.parseChapterNumber(badgeNum, chapterNumMatch[1]);
            var name = $(el).find('.line-clamp-1').text().trim();
            var releaseTime = $(el).find('time').attr('datetime') || null;
            if (_this.addChapter(collector, href, chapterNumber, name, releaseTime)) {
                added++;
            }
        });
        return added;
    };
    HangulPlanetPlugin.prototype.extractMaxCpage = function (html) {
        var maxPage = 1;
        var cpagePattern = /[?&]cpage=(\d+)/g;
        var match;
        while ((match = cpagePattern.exec(html)) !== null) {
            var page = parseInt(match[1], 10);
            if (!isNaN(page) && page > maxPage) {
                maxPage = page;
            }
        }
        return Math.min(maxPage, MAX_CHAPTER_PAGES);
    };
    HangulPlanetPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var cleanPath, firstHtml, $, coverSrc, heading, novel, collector, maxPage, page, batchPages, i, pagesHtml, batchAdded, _i, pagesHtml_1, pageHtml, discoveredMax, added;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        cleanPath = this.normalizePath(novelPath);
                        return [4 /*yield*/, this.fetchHtml(this.site + cleanPath, {
                                notFoundCode: pluginError_1.PluginError.NovelNotFound,
                            })];
                    case 1:
                        firstHtml = _a.sent();
                        $ = (0, cheerio_1.load)(firstHtml);
                        coverSrc = $('img.object-cover').first().attr('src');
                        heading = $('h1').first();
                        novel = {
                            path: novelPath,
                            name: heading.text().trim(),
                            author: this.extractAuthor($, heading),
                            cover: this.resolveCover(coverSrc),
                            summary: $('.prose').first().text().trim(),
                            status: this.parseStatus($('span[data-slot="badge"]').first().text()),
                            genres: $('a[href*="browse?genre="]')
                                .map(function (_, el) { return $(el).text().trim(); })
                                .get()
                                .join(', '),
                        };
                        collector = {
                            chapters: [],
                            seen: new Set(),
                        };
                        this.parseChaptersFromRsc(firstHtml, collector);
                        this.parseChaptersFromDom($, collector);
                        maxPage = this.extractMaxCpage(firstHtml);
                        page = 2;
                        _a.label = 2;
                    case 2:
                        if (!(page <= maxPage)) return [3 /*break*/, 4];
                        batchPages = [];
                        for (i = 0; i < CHAPTER_PAGE_BATCH_SIZE && page + i <= maxPage; i++) {
                            batchPages.push(page + i);
                        }
                        return [4 /*yield*/, Promise.all(batchPages.map(function (p) {
                                return _this.fetchHtml("".concat(_this.site).concat(cleanPath, "?cpage=").concat(p));
                            }))];
                    case 3:
                        pagesHtml = _a.sent();
                        batchAdded = 0;
                        for (_i = 0, pagesHtml_1 = pagesHtml; _i < pagesHtml_1.length; _i++) {
                            pageHtml = pagesHtml_1[_i];
                            discoveredMax = this.extractMaxCpage(pageHtml);
                            if (discoveredMax > maxPage) {
                                maxPage = discoveredMax;
                            }
                            added = this.parseChaptersFromRsc(pageHtml, collector);
                            if (added === 0) {
                                added = this.parseChaptersFromDom((0, cheerio_1.load)(pageHtml), collector);
                            }
                            batchAdded += added;
                        }
                        if (batchAdded === 0)
                            return [3 /*break*/, 4];
                        page += batchPages.length;
                        return [3 /*break*/, 2];
                    case 4:
                        novel.chapters = collector.chapters.sort(function (a, b) { var _a, _b; return ((_a = a.chapterNumber) !== null && _a !== void 0 ? _a : 0) - ((_b = b.chapterNumber) !== null && _b !== void 0 ? _b : 0); });
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    HangulPlanetPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var cleanPath, url, $, content, html, hasImage, textContent;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        cleanPath = this.normalizePath(chapterPath);
                        url = this.site + cleanPath;
                        return [4 /*yield*/, this.getCheerio(url, {
                                notFoundCode: pluginError_1.PluginError.ChapterNotFound,
                            })];
                    case 1:
                        $ = _b.sent();
                        content = $('article[data-reader-article="true"] .reader-prose');
                        // Remove the TL/ED credit (annoying for TTS)
                        content
                            .find('p')
                            .first()
                            .each(function (_, el) {
                            if ($(el).text().trim().startsWith('TL/ED')) {
                                $(el).remove();
                            }
                        });
                        html = ((_a = content.html()) === null || _a === void 0 ? void 0 : _a.trim()) || '';
                        hasImage = /<img\b/i.test(html);
                        textContent = html
                            .replace(/<script[\s\S]*?<\/script>/gi, '')
                            .replace(/<style[\s\S]*?<\/style>/gi, '')
                            .replace(/<[^>]+>/g, '')
                            .trim();
                        if (!hasImage && !textContent) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, { url: url });
                        }
                        return [2 /*return*/, html];
                }
            });
        });
    };
    return HangulPlanetPlugin;
}());
exports.default = new HangulPlanetPlugin();
