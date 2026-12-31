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
/**
 * Novelonomicon is a custom WordPress theme. The whole catalogue is on one
 * page (`/novels/`), a novel page lists every chapter, and the chapter text is
 * plain `<p>` tags inside `.ag-content-body`.
 *
 * - search:   the site's own search (`/?s=`) returns chapter posts rather than
 *             novels, so the catalogue is filtered by title instead.
 * - locked:   chapters released early for paying members are time-locked and
 *             render a paywall instead of text. The novel page lists them in
 *             an inline `aguqChapterList` script, so they are left out of the
 *             chapter list until they unlock.
 * - limits:   the site blocks a connection for about an hour when it opens
 *             many different chapters in a short time, so bulk downloads can
 *             be refused; reading one chapter at a time is unaffected.
 */
var NovelonomiconPlugin = /** @class */ (function () {
    function NovelonomiconPlugin() {
        var _this = this;
        this.id = 'novelonomicon';
        this.name = 'Novelonomicon';
        this.icon = 'src/en/novelonomicon/icon.png';
        this.site = 'https://novelonomicon.com/';
        this.version = '1.0.1';
        this.cataloguePromise = null;
        this.resolveUrl = function (path) { return _this.site + path; };
        this.filters = {
            sort: {
                label: 'Sort By',
                value: 'updated',
                options: [
                    { label: 'Latest Updated', value: 'updated' },
                    { label: 'Newest', value: 'new' },
                    { label: 'Name (A-Z)', value: 'name' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            status: {
                label: 'Status',
                value: 'all',
                options: [
                    { label: 'All', value: 'all' },
                    { label: 'Ongoing', value: 'ongoing' },
                    { label: 'Completed', value: 'completed' },
                    { label: 'On Hiatus', value: 'hiatus' },
                    { label: 'Dropped', value: 'dropped' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
        };
    }
    NovelonomiconPlugin.prototype.fetchHtml = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var response, blocked, _a, _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _d.sent();
                        if (!!response.ok) return [3 /*break*/, 4];
                        _a = response.status === 403;
                        if (!_a) return [3 /*break*/, 3];
                        _c = (_b = /access temporarily blocked/i).test;
                        return [4 /*yield*/, response.text()];
                    case 2:
                        _a = _c.apply(_b, [_d.sent()]);
                        _d.label = 3;
                    case 3:
                        blocked = _a;
                        throw Object.assign(new Error(blocked
                            ? 'Novelonomicon temporarily blocked this connection for opening too many chapters in a short time. Wait about an hour and try again.'
                            : "Novelonomicon returned HTTP ".concat(response.status)), { status: response.status });
                    case 4: return [2 /*return*/, response.text()];
                }
            });
        });
    };
    NovelonomiconPlugin.prototype.toPath = function (url) {
        return url.replace(this.site, '');
    };
    /**
     * Lazy-loaded images keep the real URL in `data-src`, `src` is a pixel.
     * Novels without artwork point at the site's own "missingcover" placeholder.
     */
    NovelonomiconPlugin.prototype.imageUrl = function (img) {
        var url = img.attr('data-src') || img.attr('src') || '';
        return url.startsWith('http') && !url.includes('missingcover')
            ? url
            : undefined;
    };
    /** Fetches the catalogue once per session; retried if the request fails. */
    NovelonomiconPlugin.prototype.getCatalogue = function () {
        var _this = this;
        if (!this.cataloguePromise) {
            this.cataloguePromise = this.fetchCatalogue().catch(function (error) {
                _this.cataloguePromise = null;
                throw error;
            });
        }
        return this.cataloguePromise;
    };
    NovelonomiconPlugin.prototype.fetchCatalogue = function () {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a, novels;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.fetchHtml(this.site + 'novels/')];
                    case 1:
                        $ = _a.apply(void 0, [_b.sent()]);
                        novels = [];
                        $('.ag-hub-card[data-ag-hub-type="novel"]').each(function (_, el) {
                            var card = $(el);
                            var link = card.attr('data-ag-hub-link');
                            var name = card.find('.ag-hub-card-title').text().trim();
                            if (!link || !name)
                                return;
                            var statusClass = card.find('.ag-novel-home-status').attr('class') || '';
                            novels.push({
                                name: name,
                                path: _this.toPath(link),
                                cover: _this.imageUrl(card.find('.ag-hub-card-media img').first()),
                                status: statusClass.replace(/^.*ag-novel-status-(\S+).*$/, '$1'),
                                added: Number(card.attr('data-ag-hub-added')) || 0,
                                updated: Number(card.attr('data-ag-hub-updated')) || 0,
                            });
                        });
                        if (!novels.length)
                            throw new Error('Could not parse the novel catalogue');
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    NovelonomiconPlugin.prototype.toNovelItem = function (entry) {
        return { name: entry.name, path: entry.path, cover: entry.cover };
    };
    NovelonomiconPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var sort, status, novels, key_1;
            var _this = this;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        // The whole catalogue is served on one page.
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        sort = showLatestNovels ? 'updated' : filters.sort.value;
                        status = filters.status.value;
                        return [4 /*yield*/, this.getCatalogue()];
                    case 1:
                        novels = (_c.sent()).filter(function (novel) { return status === 'all' || novel.status === status; });
                        if (sort === 'name') {
                            novels.sort(function (a, b) { return a.name.localeCompare(b.name); });
                        }
                        else {
                            key_1 = sort === 'new' ? 'added' : 'updated';
                            novels.sort(function (a, b) { return b[key_1] - a[key_1]; });
                        }
                        return [2 /*return*/, novels.map(function (novel) { return _this.toNovelItem(novel); })];
                }
            });
        });
    };
    /** Decodes base64 without relying on `atob`/`Buffer` being available. */
    NovelonomiconPlugin.prototype.decodeBase64 = function (data) {
        var alphabet = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
        var output = '';
        var buffer = 0;
        var bits = 0;
        for (var _i = 0, _a = data.replace(/=+$/, ''); _i < _a.length; _i++) {
            var char = _a[_i];
            var value = alphabet.indexOf(char);
            if (value < 0)
                continue;
            buffer = (buffer << 6) | value;
            bits += 6;
            if (bits >= 8) {
                bits -= 8;
                output += String.fromCharCode((buffer >> bits) & 0xff);
                buffer &= (1 << bits) - 1;
            }
        }
        return output;
    };
    /**
     * Chapter URLs that are still locked for non-members, read from the
     * `aguqChapterList` script the novel page embeds (base64 `data:` URL or
     * inline text depending on the site's optimiser).
     */
    NovelonomiconPlugin.prototype.getLockedPaths = function ($) {
        var locked = new Set();
        try {
            var script = $('#aguq-chapter-list-js-extra');
            var src = script.attr('src') || '';
            var base64 = src.match(/^data:[^,]*;base64,(.*)$/);
            var source = base64
                ? this.decodeBase64(base64[1])
                : script.html() || '';
            var pattern = /"href":"([^"]+)","unlockAt":(\d+)/g;
            var match = void 0;
            while ((match = pattern.exec(source))) {
                if (Number(match[2]) > Date.now()) {
                    locked.add(this.toPath(match[1].replace(/\\\//g, '/')));
                }
            }
        }
        catch (_a) {
            // Without the list every chapter is shown; locked ones report an error.
        }
        return locked;
    };
    NovelonomiconPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a, novel, locked, chapters;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.fetchHtml(this.site + novelPath)];
                    case 1:
                        $ = _a.apply(void 0, [_b.sent()]);
                        novel = {
                            path: novelPath,
                            name: $('.ag-novel-home-title').first().text().trim() || 'Untitled',
                            cover: this.imageUrl($('.ag-novel-home-cover img').first()),
                            genres: $('.ag-novel-home-info .ag-novel-home-tag')
                                .map(function (_, el) { return $(el).text().trim(); })
                                .get()
                                .join(', '),
                            summary: $('.ag-novel-home-synopsis-body > p')
                                .map(function (_, el) { return $(el).text().trim(); })
                                .get()
                                .filter(Boolean)
                                .join('\n\n'),
                        };
                        $('.ag-novel-home-meta > div').each(function (_, el) {
                            var label = $(el).find('dt').text().trim().toLowerCase();
                            var value = $(el).find('dd').text().trim();
                            if (label === 'author')
                                novel.author = value;
                            if (label === 'status') {
                                novel.status =
                                    {
                                        ongoing: novelStatus_1.NovelStatus.Ongoing,
                                        completed: novelStatus_1.NovelStatus.Completed,
                                        hiatus: novelStatus_1.NovelStatus.OnHiatus,
                                        dropped: novelStatus_1.NovelStatus.Cancelled,
                                    }[value.toLowerCase()] || novelStatus_1.NovelStatus.Unknown;
                            }
                        });
                        locked = this.getLockedPaths($);
                        chapters = [];
                        $('.ag-novel-chapter-card').each(function (_, el) {
                            var card = $(el);
                            var href = card.attr('href');
                            if (!href)
                                return;
                            var path = _this.toPath(href);
                            if (locked.has(path))
                                return;
                            var timestamp = Number(card.find('[data-ag-timestamp]').attr('data-ag-timestamp'));
                            var chapterNumber = parseFloat(card.attr('data-number') || '');
                            chapters.push({
                                name: card.find('.ag-novel-chapter-card-num').text().trim() ||
                                    card.attr('title') ||
                                    path,
                                path: path,
                                releaseTime: timestamp
                                    ? new Date(timestamp * 1000).toISOString()
                                    : null,
                                chapterNumber: isNaN(chapterNumber) ? undefined : chapterNumber,
                            });
                        });
                        novel.chapters = chapters;
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    NovelonomiconPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a, content;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.fetchHtml(this.site + chapterPath)];
                    case 1:
                        $ = _a.apply(void 0, [_b.sent()]);
                        content = $('.ag-content-body').first();
                        if (!content.length) {
                            throw new Error('Could not find the chapter text.');
                        }
                        if (content.find('.aguq-paywall').length) {
                            throw new Error("This chapter isn't unlocked yet. Check back later or unlock it on Novelonomicon.");
                        }
                        // Ad slots and scripts sit between the paragraphs.
                        content.find('.ag-ad-zone, ins, script, style, iframe, noscript').remove();
                        content.find('img').each(function (_, el) {
                            var img = $(el);
                            var src = img.attr('data-src');
                            if (src)
                                img.attr('src', src);
                        });
                        return [2 /*return*/, content.html() || ''];
                }
            });
        });
    };
    NovelonomiconPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var term;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        term = searchTerm.trim().toLowerCase();
                        return [4 /*yield*/, this.getCatalogue()];
                    case 1: return [2 /*return*/, (_a.sent())
                            .filter(function (novel) { return novel.name.toLowerCase().includes(term); })
                            .map(function (novel) { return _this.toNovelItem(novel); })];
                }
            });
        });
    };
    return NovelonomiconPlugin;
}());
exports.default = new NovelonomiconPlugin();
