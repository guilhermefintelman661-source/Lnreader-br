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
var novelStatus_1 = require("@libs/novelStatus");
var cheerio_1 = require("cheerio");
var SERIES_LABEL = 'Series';
var FEED_PAGE_SIZE = 150;
var RETRY_DELAY_MS = 2000;
var CACHE_TTL_MS = 60000;
var COVER_SIZE = 's400';
var VOLUME_PATH = /^\/\d{4}\/\d{2}\/[^/]+\.html$/;
var VOLUME_LABEL = /^Volume \d+$/;
var postHref = function (entry) { var _a, _b; return (_b = (_a = entry.link) === null || _a === void 0 ? void 0 : _a.find(function (link) { return link.rel === 'alternate'; })) === null || _b === void 0 ? void 0 : _b.href; };
var EightysixAR = /** @class */ (function () {
    function EightysixAR() {
        this.id = 'eightysixar';
        this.name = 'EightysixAR';
        this.icon = 'src/ar/eightysixar/icon.png';
        this.site = 'https://eightysixar.blogspot.com';
        this.version = '1.0.1';
        this.filters = undefined;
    }
    EightysixAR.prototype.request = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _a.sent();
                        if (!(response.status === 429)) return [3 /*break*/, 4];
                        // Blogger rate-limits bursts; wait briefly and retry once.
                        return [4 /*yield*/, new Promise(function (resolve) { return setTimeout(resolve, RETRY_DELAY_MS); })];
                    case 2:
                        // Blogger rate-limits bursts; wait briefly and retry once.
                        _a.sent();
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 3:
                        response = _a.sent();
                        _a.label = 4;
                    case 4:
                        if (!response.ok) {
                            throw Object.assign(new Error("EightysixAR: HTTP ".concat(response.status, ".")), {
                                status: response.status,
                            });
                        }
                        return [2 /*return*/, response];
                }
            });
        });
    };
    /** Every post of a label, newest first, with duplicates removed. */
    EightysixAR.prototype.labelPosts = function (label_1) {
        return __awaiter(this, arguments, void 0, function (label, kind) {
            var posts, seen, start, total, query, data, entries, _i, entries_1, entry, href;
            var _a, _b, _c;
            if (kind === void 0) { kind = 'summary'; }
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        posts = [];
                        seen = new Set();
                        start = 1;
                        total = 1;
                        _d.label = 1;
                    case 1:
                        if (!(start <= total)) return [3 /*break*/, 4];
                        query = new URLSearchParams({
                            alt: 'json',
                            'max-results': String(FEED_PAGE_SIZE),
                            'start-index': String(start),
                        }).toString();
                        return [4 /*yield*/, this.request("".concat(this.site, "/feeds/posts/").concat(kind, "/-/").concat(encodeURIComponent(label), "?").concat(query))];
                    case 2: return [4 /*yield*/, (_d.sent()).json()];
                    case 3:
                        data = _d.sent();
                        entries = ((_a = data.feed) === null || _a === void 0 ? void 0 : _a.entry) || [];
                        if (!entries.length)
                            return [3 /*break*/, 4];
                        for (_i = 0, entries_1 = entries; _i < entries_1.length; _i++) {
                            entry = entries_1[_i];
                            href = postHref(entry);
                            if (!href || seen.has(href))
                                continue;
                            seen.add(href);
                            posts.push(entry);
                        }
                        // Blogger can return fewer posts than asked, so step by what came back.
                        start += entries.length;
                        total = Number(((_c = (_b = data.feed) === null || _b === void 0 ? void 0 : _b.openSearch$totalResults) === null || _c === void 0 ? void 0 : _c.$t) || 0);
                        return [3 /*break*/, 1];
                    case 4: return [2 /*return*/, posts];
                }
            });
        });
    };
    EightysixAR.prototype.isVolume = function (entry) {
        var _a;
        return !!((_a = entry.category) === null || _a === void 0 ? void 0 : _a.some(function (category) { return category.term === SERIES_LABEL; }));
    };
    EightysixAR.prototype.coverFrom = function (entry) {
        var _a;
        var thumbnail = (_a = entry === null || entry === void 0 ? void 0 : entry.media$thumbnail) === null || _a === void 0 ? void 0 : _a.url;
        if (!thumbnail)
            return undefined;
        return thumbnail.replace(/\/s\d+(-c)?\//, "/".concat(COVER_SIZE, "/"));
    };
    /** Full entries of the Series label, newest first; shared via a short cache. */
    EightysixAR.prototype.seriesEntries = function () {
        return __awaiter(this, void 0, void 0, function () {
            var entries;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (this.volumeCache && Date.now() - this.volumeCache.at < CACHE_TTL_MS)
                            return [2 /*return*/, this.volumeCache.entries];
                        return [4 /*yield*/, this.labelPosts(SERIES_LABEL, 'default')];
                    case 1:
                        entries = _a.sent();
                        this.volumeCache = { at: Date.now(), entries: entries };
                        return [2 /*return*/, entries];
                }
            });
        });
    };
    /** Each volume of the novel is listed as a post carrying the Series label. */
    EightysixAR.prototype.volumes = function () {
        return __awaiter(this, void 0, void 0, function () {
            var volumes, _i, _a, entry, href, name_1, path;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        volumes = [];
                        _i = 0;
                        return [4 /*yield*/, this.seriesEntries()];
                    case 1:
                        _a = (_d.sent()).slice().reverse();
                        _d.label = 2;
                    case 2:
                        if (!(_i < _a.length)) return [3 /*break*/, 4];
                        entry = _a[_i];
                        href = postHref(entry);
                        name_1 = (_c = (_b = entry.title) === null || _b === void 0 ? void 0 : _b.$t) === null || _c === void 0 ? void 0 : _c.trim();
                        if (!href || !name_1)
                            return [3 /*break*/, 3];
                        path = new URL(href).pathname;
                        if (!VOLUME_PATH.test(path))
                            return [3 /*break*/, 3];
                        volumes.push({ name: name_1, path: path, cover: this.coverFrom(entry) });
                        _d.label = 3;
                    case 3:
                        _i++;
                        return [3 /*break*/, 2];
                    case 4: return [2 /*return*/, volumes];
                }
            });
        });
    };
    EightysixAR.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                // The whole catalogue fits in one page.
                if (pageNo > 1)
                    return [2 /*return*/, []];
                return [2 /*return*/, this.volumes()];
            });
        });
    };
    EightysixAR.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var path, entry, categories, label, novel, $, author, artist, summary, chapters, _i, _a, entry_1, href, name_2, path_1;
            var _b, _c, _d, _e, _f, _g, _h, _j;
            return __generator(this, function (_k) {
                switch (_k.label) {
                    case 0:
                        path = new URL(this.resolveUrl(novelPath, true)).pathname;
                        return [4 /*yield*/, this.seriesEntries()];
                    case 1:
                        entry = (_k.sent()).find(function (item) {
                            var href = postHref(item);
                            return !!href && new URL(href).pathname === path;
                        });
                        if (!entry)
                            throw new Error('EightysixAR: volume was not found.');
                        categories = ((_b = entry.category) === null || _b === void 0 ? void 0 : _b.map(function (category) { return category.term; })) || [];
                        label = categories.find(function (term) { return VOLUME_LABEL.test(term); });
                        if (!label)
                            throw new Error('EightysixAR: volume label was not found.');
                        novel = {
                            path: novelPath,
                            name: ((_d = (_c = entry.title) === null || _c === void 0 ? void 0 : _c.$t) === null || _d === void 0 ? void 0 : _d.trim()) || label,
                            cover: this.coverFrom(entry),
                        };
                        $ = (0, cheerio_1.load)(((_e = entry.content) === null || _e === void 0 ? void 0 : _e.$t) || '');
                        author = $('.author-name').first().text().trim();
                        if (author)
                            novel.author = author;
                        artist = $('.artist-name').first().text().trim();
                        if (artist)
                            novel.artist = artist;
                        summary = (_f = $('.descManga p')
                            .first()
                            .html()) === null || _f === void 0 ? void 0 : _f.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '').trim();
                        if (summary)
                            novel.summary = summary;
                        if (categories.includes('Completed'))
                            novel.status = novelStatus_1.NovelStatus.Completed;
                        else if (categories.includes('Ongoing'))
                            novel.status = novelStatus_1.NovelStatus.Ongoing;
                        chapters = [];
                        _i = 0;
                        return [4 /*yield*/, this.labelPosts(label)];
                    case 2:
                        _a = (_k.sent()).slice().reverse();
                        _k.label = 3;
                    case 3:
                        if (!(_i < _a.length)) return [3 /*break*/, 5];
                        entry_1 = _a[_i];
                        href = postHref(entry_1);
                        name_2 = (_h = (_g = entry_1.title) === null || _g === void 0 ? void 0 : _g.$t) === null || _h === void 0 ? void 0 : _h.trim();
                        if (!href || !name_2 || this.isVolume(entry_1))
                            return [3 /*break*/, 4];
                        path_1 = new URL(href).pathname;
                        if (!VOLUME_PATH.test(path_1))
                            return [3 /*break*/, 4];
                        chapters.push({ name: name_2, path: path_1, releaseTime: (_j = entry_1.published) === null || _j === void 0 ? void 0 : _j.$t });
                        _k.label = 4;
                    case 4:
                        _i++;
                        return [3 /*break*/, 3];
                    case 5:
                        novel.chapters = chapters;
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    EightysixAR.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var path, data, html, $, content, chapter, hasImages;
            var _a, _b, _c, _d, _e;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        path = new URL(this.resolveUrl(chapterPath)).pathname;
                        if (!VOLUME_PATH.test(path))
                            throw new Error('EightysixAR: invalid page address.');
                        return [4 /*yield*/, this.request("".concat(this.site, "/feeds/posts/default?alt=json&path=").concat(encodeURIComponent(path)))];
                    case 1: return [4 /*yield*/, (_f.sent()).json()];
                    case 2:
                        data = _f.sent();
                        html = (_d = (_c = (_b = (_a = data.feed) === null || _a === void 0 ? void 0 : _a.entry) === null || _b === void 0 ? void 0 : _b[0]) === null || _c === void 0 ? void 0 : _c.content) === null || _d === void 0 ? void 0 : _d.$t;
                        if (!html)
                            throw new Error('EightysixAR: chapter not found.');
                        $ = (0, cheerio_1.load)("<div>".concat(html, "</div>"));
                        content = $('div').first();
                        content.find('script,style,iframe,noscript,form').remove();
                        chapter = ((_e = content.html()) === null || _e === void 0 ? void 0 : _e.trim()) || '';
                        hasImages = content.find('img').length > 0;
                        if (!hasImages && content.text().trim().length < 100)
                            throw new Error('EightysixAR: no readable chapter text was found.');
                        return [2 /*return*/, chapter];
                }
            });
        });
    };
    EightysixAR.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var terms;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        terms = searchTerm.toLowerCase().split(/\s+/).filter(Boolean);
                        if (!terms.length)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, this.volumes()];
                    case 1: 
                    // The site only has a handful of volumes, so filter them by title.
                    return [2 /*return*/, (_a.sent()).filter(function (volume) {
                            return terms.every(function (term) { return volume.name.toLowerCase().includes(term); });
                        })];
                }
            });
        });
    };
    EightysixAR.prototype.resolveUrl = function (path, isNovel) {
        void isNovel;
        var url = new URL(path, this.site);
        if (url.origin !== this.site)
            throw new Error('EightysixAR: invalid page address.');
        return url.href;
    };
    return EightysixAR;
}());
exports.default = new EightysixAR();
