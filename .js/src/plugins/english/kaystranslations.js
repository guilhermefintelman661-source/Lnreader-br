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
var cheerio_1 = require("cheerio");
/**
 * Kay's Translations (kaystls.site) is a custom WordPress site, so this
 * plugin reads the site's own pages and AJAX actions:
 *
 * - The "Browse" page lists every series through the `kay_browse_query`
 *   admin-ajax action (20 series per page). The action needs a nonce that is
 *   printed on the Browse page itself.
 * - Search uses the `kay_series_search` action behind the Browse page's live
 *   search box. It returns every match at once.
 * - A series page embeds its complete chapter list as `KaySeriesTOCData`
 *   (title, address, timestamp) and a `lockedChapters` field holding the
 *   early-access chapters that cannot be read without signing in. Those are
 *   left out of the chapter list.
 * - A chapter page holds the story text as paragraphs of the column that
 *   starts with the chapter heading.
 */
var KaysTranslationsPlugin = /** @class */ (function () {
    function KaysTranslationsPlugin() {
        var _this = this;
        this.id = 'kaystranslations';
        this.name = "Kay's Translations";
        this.icon = 'src/en/kaystranslations/icon.png';
        this.site = 'https://kaystls.site/';
        this.version = '1.0.1';
        this.ajaxUrl = 'https://kaystls.site/wp-admin/admin-ajax.php';
        this.resolveUrl = function (path) { return _this.site + path; };
        this.filters = {
            status: {
                label: 'Status',
                value: 'all',
                options: [
                    { label: 'All', value: 'all' },
                    { label: 'Ongoing', value: 'ongoing' },
                    { label: 'On Hiatus', value: 'hiatus' },
                    { label: 'Dropped', value: 'dropped' },
                    { label: 'Completed', value: 'completed' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            sort: {
                label: 'Sort by',
                value: 'popular',
                options: [
                    { label: 'Popular', value: 'popular' },
                    { label: 'Updated (Free)', value: 'updated_free' },
                    { label: 'Updated (Premium)', value: 'updated_premium' },
                    { label: 'Newest', value: 'newest' },
                    { label: 'Oldest', value: 'oldest' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
        };
    }
    KaysTranslationsPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var status, sort, result, $, novels;
            var _this = this;
            var _c, _d;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        status = ((_c = filters === null || filters === void 0 ? void 0 : filters.status) === null || _c === void 0 ? void 0 : _c.value) || 'all';
                        sort = showLatestNovels
                            ? 'updated_free'
                            : ((_d = filters === null || filters === void 0 ? void 0 : filters.sort) === null || _d === void 0 ? void 0 : _d.value) || 'popular';
                        return [4 /*yield*/, this.browse(pageNo, status, sort, false)];
                    case 1:
                        result = _e.sent();
                        if (!(result === undefined)) return [3 /*break*/, 3];
                        return [4 /*yield*/, this.browse(pageNo, status, sort, true)];
                    case 2:
                        // The cached nonce expired: read a fresh one and retry once.
                        result = _e.sent();
                        _e.label = 3;
                    case 3:
                        if (result === undefined) {
                            throw new Error("Kay's Translations: the browse request was rejected.");
                        }
                        $ = (0, cheerio_1.load)(result);
                        novels = [];
                        $('article.kay-card').each(function (_, el) {
                            var card = $(el);
                            var link = card.find('h3.kay-card-title a').first();
                            var path = _this.toPath(link.attr('href') || '');
                            var name = link.text().trim();
                            if (!path || !name)
                                return;
                            novels.push({
                                name: name,
                                path: path,
                                cover: _this.imageOrDefault(card.find('img').first().attr('src')),
                            });
                        });
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    KaysTranslationsPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var response, html, $, name, novel, synopsis, toc, locked, chapters;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(this.resolveUrl(novelPath))];
                    case 1:
                        response = _a.sent();
                        if (!response.ok) {
                            throw new Error("Kay's Translations: HTTP ".concat(response.status, "."));
                        }
                        return [4 /*yield*/, response.text()];
                    case 2:
                        html = _a.sent();
                        $ = (0, cheerio_1.load)(html);
                        name = $('.wp-block-column h1.wp-block-heading').first().text();
                        novel = {
                            path: novelPath,
                            name: this.normalizeText(name) || this.titleFromDocument($),
                            cover: this.imageOrDefault($('.wp-block-cover__image-background').first().attr('src')),
                            chapters: [],
                        };
                        synopsis = this.readSynopsis($);
                        if (synopsis)
                            novel.summary = synopsis;
                        toc = this.readToc(html);
                        if (!toc || !Array.isArray(toc.chapters)) {
                            throw new Error("Kay's Translations: no chapter list found at ".concat(novelPath, "."));
                        }
                        novel.status = this.toStatus(toc.statusKey);
                        locked = new Set(($('input.lockedChapters').attr('value') || '')
                            .split(',')
                            .map(function (href) { return _this.toPath(href); })
                            .filter(function (path) { return path; }));
                        chapters = [];
                        toc.chapters.forEach(function (item) {
                            var path = _this.toPath(item.href);
                            if (!path || locked.has(path))
                                return;
                            var numbered = item.title.match(/^Chapter\s*(\d+(?:\.\d+)?)/i);
                            chapters.push({
                                name: _this.normalizeText(item.title),
                                path: path,
                                releaseTime: item.ts
                                    ? new Date(item.ts * 1000).toISOString()
                                    : undefined,
                                chapterNumber: numbered ? Number(numbered[1]) : chapters.length + 1,
                            });
                        });
                        novel.chapters = chapters;
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    KaysTranslationsPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var response, $, _a, column, parts;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(this.resolveUrl(chapterPath))];
                    case 1:
                        response = _b.sent();
                        if (!response.ok) {
                            throw new Error("Kay's Translations: HTTP ".concat(response.status, "."));
                        }
                        _a = cheerio_1.load;
                        return [4 /*yield*/, response.text()];
                    case 2:
                        $ = _a.apply(void 0, [_b.sent()]);
                        column = $('.wp-block-column > h3.wp-block-heading + p.wp-block-paragraph')
                            .first()
                            .parent();
                        parts = [];
                        column
                            .children()
                            .slice(1)
                            .each(function (_, el) {
                            if (el.tagName === 'h3')
                                return false;
                            var node = $(el);
                            if (el.tagName === 'p' && node.hasClass('wp-block-paragraph')) {
                                if (node.text().trim() || node.find('img').length) {
                                    parts.push($.html(node));
                                }
                            }
                        });
                        if (parts.length === 0) {
                            throw new Error("Kay's Translations: no readable chapter text at ".concat(chapterPath, ". ") +
                                'The chapter may be early access and need a sign-in on the site.');
                        }
                        return [2 /*return*/, parts.join('\n')];
                }
            });
        });
    };
    KaysTranslationsPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var query, response, hits, novels;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        // The site's search answers with every match at once and has no pages.
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        query = searchTerm.trim();
                        if (query.length < 2)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(this.ajaxUrl, {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/x-www-form-urlencoded',
                                    'X-Requested-With': 'XMLHttpRequest',
                                },
                                body: new URLSearchParams({
                                    action: 'kay_series_search',
                                    q: query,
                                }).toString(),
                            })];
                    case 1:
                        response = _a.sent();
                        if (!response.ok) {
                            throw new Error("Kay's Translations: HTTP ".concat(response.status, "."));
                        }
                        return [4 /*yield*/, response.json()];
                    case 2:
                        hits = _a.sent();
                        if (!Array.isArray(hits))
                            return [2 /*return*/, []];
                        novels = [];
                        hits.forEach(function (hit) {
                            var path = _this.toPath(hit.url);
                            if (!path || !hit.title)
                                return;
                            novels.push({
                                name: _this.normalizeText(hit.title),
                                path: path,
                                cover: _this.imageOrDefault(hit.image),
                            });
                        });
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    /**
     * Run the Browse page's `kay_browse_query` action. Resolves to the cards'
     * HTML, or to `undefined` when the site rejected the nonce.
     */
    KaysTranslationsPlugin.prototype.browse = function (pageNo, status, sort, refreshNonce) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, response, data;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!(refreshNonce || !this.nonce)) return [3 /*break*/, 2];
                        _a = this;
                        return [4 /*yield*/, this.fetchNonce()];
                    case 1:
                        _a.nonce = _b.sent();
                        _b.label = 2;
                    case 2: return [4 /*yield*/, (0, fetch_1.fetchApi)(this.ajaxUrl, {
                            method: 'POST',
                            headers: {
                                'Content-Type': 'application/x-www-form-urlencoded',
                                'X-Requested-With': 'XMLHttpRequest',
                            },
                            body: new URLSearchParams({
                                action: 'kay_browse_query',
                                status: status,
                                sort: sort,
                                page: String(pageNo),
                                _wpnonce: this.nonce,
                            }).toString(),
                        })];
                    case 3:
                        response = _b.sent();
                        if (!response.ok) {
                            return [2 /*return*/, undefined];
                        }
                        return [4 /*yield*/, response.json()];
                    case 4:
                        data = _b.sent();
                        return [2 /*return*/, typeof data.html === 'string' ? data.html : undefined];
                }
            });
        });
    };
    KaysTranslationsPlugin.prototype.fetchNonce = function () {
        return __awaiter(this, void 0, void 0, function () {
            var response, $, _a, nonce;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(this.site + 'browse/')];
                    case 1:
                        response = _b.sent();
                        if (!response.ok) {
                            throw new Error("Kay's Translations: HTTP ".concat(response.status, "."));
                        }
                        _a = cheerio_1.load;
                        return [4 /*yield*/, response.text()];
                    case 2:
                        $ = _a.apply(void 0, [_b.sent()]);
                        nonce = $('#kay-browse-grid').attr('data-nonce');
                        if (!nonce) {
                            throw new Error("Kay's Translations: the browse page has no nonce.");
                        }
                        return [2 /*return*/, nonce];
                }
            });
        });
    };
    /** The synopsis is the paragraphs between its heading and the TOC. */
    KaysTranslationsPlugin.prototype.readSynopsis = function ($) {
        var _a;
        var heading = $('.wp-block-column h4.wp-block-heading')
            .filter(function (_, el) { return /synopsis/i.test($(el).text()); })
            .first();
        var paragraphs = [];
        var node = heading.next();
        while (node.length && !/^h\d$/.test(((_a = node.get(0)) === null || _a === void 0 ? void 0 : _a.tagName) || '')) {
            if (node.is('p.wp-block-paragraph')) {
                node.find('br').replaceWith('\n');
                var text = this.normalizeText(node.text());
                // The closing paragraph asks readers to rate the series.
                if (text && !/novel\s*updates/i.test(text))
                    paragraphs.push(text);
            }
            node = node.next();
        }
        return paragraphs.join('\n\n');
    };
    /** Read the `KaySeriesTOCData = {...};` object out of the page's scripts. */
    KaysTranslationsPlugin.prototype.readToc = function (html) {
        var marker = html.indexOf('KaySeriesTOCData');
        if (marker === -1)
            return undefined;
        var start = html.indexOf('{', html.indexOf('=', marker));
        if (start === -1)
            return undefined;
        var depth = 0;
        var inString = false;
        for (var i = start; i < html.length; i++) {
            var char = html[i];
            if (inString) {
                if (char === '\\')
                    i++;
                else if (char === '"')
                    inString = false;
            }
            else if (char === '"') {
                inString = true;
            }
            else if (char === '{') {
                depth++;
            }
            else if (char === '}' && --depth === 0) {
                try {
                    return JSON.parse(html.slice(start, i + 1));
                }
                catch (_a) {
                    return undefined;
                }
            }
        }
        return undefined;
    };
    KaysTranslationsPlugin.prototype.toStatus = function (key) {
        switch (key) {
            case 'ongoing':
                return novelStatus_1.NovelStatus.Ongoing;
            case 'completed':
                return novelStatus_1.NovelStatus.Completed;
            case 'hiatus':
                return novelStatus_1.NovelStatus.OnHiatus;
            case 'dropped':
                return novelStatus_1.NovelStatus.Cancelled;
            default:
                return novelStatus_1.NovelStatus.Unknown;
        }
    };
    KaysTranslationsPlugin.prototype.titleFromDocument = function ($) {
        return this.normalizeText($('title')
            .text()
            .split(/[–|-]\s*Kay/)[0]);
    };
    KaysTranslationsPlugin.prototype.imageOrDefault = function (src) {
        // The site fills missing covers with a shared "no-image" placeholder.
        if (!src || /no-image/i.test(src))
            return undefined;
        return src;
    };
    /** Reduce an address on this site to the path stored for novels/chapters. */
    KaysTranslationsPlugin.prototype.toPath = function (href) {
        try {
            var url = new URL(href, this.site);
            if (url.hostname.replace(/^www\./, '') !== 'kaystls.site')
                return '';
            return url.pathname.replace(/^\/+/, '');
        }
        catch (_a) {
            return '';
        }
    };
    KaysTranslationsPlugin.prototype.normalizeText = function (text) {
        return text
            .replace(new RegExp('\\u3000', 'g'), ' ')
            .replace(/[ \t]+/g, ' ')
            .replace(/ *\n */g, '\n')
            .trim();
    };
    return KaysTranslationsPlugin;
}());
exports.default = new KaysTranslationsPlugin();
