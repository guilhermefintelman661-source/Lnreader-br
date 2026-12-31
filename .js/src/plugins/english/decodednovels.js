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
var SITE_HOST = /^(?:www\.)?decodednovels\.ca$/i;
var NOVEL_PATH = /^\/novels\/[^/]+\/?$/i;
var PAGE_SIZE = 20;
var DecodedNovels = /** @class */ (function () {
    function DecodedNovels() {
        this.id = 'decodednovels';
        this.name = 'Decoded Novels';
        this.icon = 'src/en/decodednovels/icon.png';
        this.site = 'https://decodednovels.ca';
        this.version = '1.0.1';
        this.filters = {
            status: {
                label: 'Status',
                value: 'all',
                options: [
                    { label: 'All', value: 'all' },
                    { label: 'Completed', value: novelStatus_1.NovelStatus.Completed },
                    { label: 'Dropped', value: novelStatus_1.NovelStatus.Cancelled },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
        };
    }
    DecodedNovels.prototype.request = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _a.sent();
                        if (!response.ok) {
                            throw Object.assign(new Error("Decoded Novels: HTTP ".concat(response.status, ".")), {
                                status: response.status,
                            });
                        }
                        return [2 /*return*/, response];
                }
            });
        });
    };
    DecodedNovels.prototype.loadPage = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.request(url)];
                    case 1: return [4 /*yield*/, (_b.sent()).text()];
                    case 2: return [2 /*return*/, _a.apply(void 0, [_b.sent()])];
                }
            });
        });
    };
    DecodedNovels.prototype.cleanText = function (text) {
        return text.replace(/\s+/g, ' ').trim();
    };
    /** Site-relative path of a link to this site, or undefined for any other. */
    DecodedNovels.prototype.sitePath = function (href) {
        if (!href)
            return undefined;
        try {
            var url = new URL(href, this.site);
            return SITE_HOST.test(url.hostname) ? url.pathname : undefined;
        }
        catch (_a) {
            return undefined;
        }
    };
    /**
     * The "Novel Lists" page is the whole catalogue: one cover, title and short
     * blurb per novel. A closing line on the blurb says "Completed: <month>" or
     * "DROPPED"; novels without one have no stated status.
     */
    DecodedNovels.prototype.catalogue = function () {
        return __awaiter(this, void 0, void 0, function () {
            var $, novels, seen;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.loadPage("".concat(this.site, "/novels/"))];
                    case 1:
                        $ = _a.sent();
                        novels = [];
                        seen = new Set();
                        $('.entry-content .wp-block-column').each(function (_, el) {
                            var column = $(el);
                            var link = column.find('figure a[href]').first();
                            var path = _this.sitePath(link.attr('href'));
                            var name = _this.cleanText(column.find('h2').first().text());
                            if (!path || !NOVEL_PATH.test(path) || !name || seen.has(path))
                                return;
                            seen.add(path);
                            var note = column.find('p').last().text().replace(/\s+/g, ' ').trim();
                            var status = novelStatus_1.NovelStatus.Unknown;
                            if (/^completed\b/i.test(note))
                                status = novelStatus_1.NovelStatus.Completed;
                            else if (/^dropped\b/i.test(note))
                                status = novelStatus_1.NovelStatus.Cancelled;
                            novels.push({
                                name: name,
                                path: path,
                                cover: link.find('img').first().attr('src'),
                                status: status,
                            });
                        });
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    DecodedNovels.prototype.toItems = function (novels, pageNo) {
        return novels
            .slice((pageNo - 1) * PAGE_SIZE, pageNo * PAGE_SIZE)
            .map(function (_a) {
            var name = _a.name, path = _a.path, cover = _a.cover;
            return ({ name: name, path: path, cover: cover });
        });
    };
    DecodedNovels.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var wanted, novels;
            var _c;
            var filters = _b.filters;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        wanted = ((_c = filters === null || filters === void 0 ? void 0 : filters.status) === null || _c === void 0 ? void 0 : _c.value) || 'all';
                        return [4 /*yield*/, this.catalogue()];
                    case 1:
                        novels = (_d.sent()).filter(function (novel) { return wanted === 'all' || novel.status === wanted; });
                        return [2 /*return*/, this.toItems(novels, pageNo)];
                }
            });
        });
    };
    DecodedNovels.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, $, listed, entry, content, novel, label, summary, chapters, seen;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, Promise.all([
                            this.loadPage(this.resolveUrl(novelPath)),
                            this.catalogue().catch(function () { return []; }),
                        ])];
                    case 1:
                        _a = _b.sent(), $ = _a[0], listed = _a[1];
                        entry = listed.find(function (novel) { return novel.path.replace(/\/+$/, '') === novelPath.replace(/\/+$/, ''); });
                        content = $('.entry-content').first();
                        novel = {
                            path: novelPath,
                            name: (entry === null || entry === void 0 ? void 0 : entry.name) ||
                                this.cleanText($('meta[property="og:title"]').attr('content') || '') ||
                                this.cleanText($('title')
                                    .text()
                                    .replace(/\s+[–-]\s+[^–-]*$/, '')),
                            cover: content.find('figure img').first().attr('src'),
                            status: (entry === null || entry === void 0 ? void 0 : entry.status) || novelStatus_1.NovelStatus.Unknown,
                        };
                        // "Author: ...", "Genre: ..." lines sit beside the cover.
                        content.find('p').each(function (_, el) {
                            var text = _this.cleanText($(el).text());
                            var field = /^(Author|Artist|Genre)s?\s*:\s*(.+)$/i.exec(text);
                            if (!field)
                                return;
                            var value = field[2].trim();
                            var key = field[1].toLowerCase();
                            if (key === 'author')
                                novel.author = value;
                            else if (key === 'artist')
                                novel.artist = value;
                            else
                                novel.genres = value.split(/\s*,\s*/).join(',');
                        });
                        label = content
                            .find('p')
                            .filter(function (_, el) { return /^Summary\s*:?$/i.test(_this.cleanText($(el).text())); })
                            .first();
                        summary = label
                            .nextAll('p')
                            .map(function (_, el) { return _this.cleanText($(el).text()); })
                            .get()
                            .filter(Boolean);
                        novel.summary = summary.join('\n\n') || undefined;
                        chapters = [];
                        seen = new Set();
                        content.find('.collapsible-container .content a[href]').each(function (_, el) {
                            var anchor = $(el);
                            var path = _this.sitePath(anchor.attr('href'));
                            if (!path || seen.has(path))
                                return;
                            seen.add(path);
                            var date = /^\/(\d{4})\/(\d{2})\/(\d{2})\//.exec(path);
                            chapters.push({
                                name: _this.cleanText(anchor.text()).replace(/\s*:$/, '') ||
                                    path.split('/').filter(Boolean).pop() ||
                                    path,
                                path: path,
                                releaseTime: date ? "".concat(date[1], "-").concat(date[2], "-").concat(date[3]) : undefined,
                            });
                        });
                        chapters.reverse();
                        chapters.forEach(function (chapter, index) {
                            chapter.chapterNumber = index + 1;
                        });
                        novel.chapters = chapters;
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    DecodedNovels.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, content, text;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.loadPage(this.resolveUrl(chapterPath))];
                    case 1:
                        $ = _a.sent();
                        content = $('.entry-content .post-content').first();
                        // A chapter selector and TOC button, plus previous/next links, frame the
                        // text at the top and bottom.
                        content.children('div').has('select').remove();
                        content
                            .find('script,style,iframe,noscript,form,.wp-post-navigation,.sharedaddy')
                            .remove();
                        content.find('p').each(function (_, el) {
                            var paragraph = $(el);
                            if (!paragraph.text().trim() && !paragraph.find('img').length)
                                paragraph.remove();
                        });
                        text = content.html() || '';
                        if (!content.find('img').length && content.text().trim().length < 200)
                            throw new Error('Decoded Novels: no readable chapter text found.');
                        return [2 /*return*/, text];
                }
            });
        });
    };
    DecodedNovels.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var term, listed, matches, response, pages, found_1, _a, words_1;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        term = this.cleanText(searchTerm);
                        if (!term)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, this.catalogue()];
                    case 1:
                        listed = _b.sent();
                        _b.label = 2;
                    case 2:
                        _b.trys.push([2, 5, , 6]);
                        return [4 /*yield*/, this.request("".concat(this.site, "/wp-json/wp/v2/pages?per_page=100&_fields=link&search=").concat(encodeURIComponent(term)))];
                    case 3:
                        response = _b.sent();
                        return [4 /*yield*/, response.json()];
                    case 4:
                        pages = _b.sent();
                        found_1 = new Set(pages.map(function (page) { var _a; return (_a = _this.sitePath(page.link)) === null || _a === void 0 ? void 0 : _a.replace(/\/+$/, ''); }));
                        matches = listed.filter(function (novel) {
                            return found_1.has(novel.path.replace(/\/+$/, ''));
                        });
                        return [3 /*break*/, 6];
                    case 5:
                        _a = _b.sent();
                        words_1 = term.toLowerCase().split(' ');
                        matches = listed.filter(function (novel) {
                            return words_1.every(function (word) { return novel.name.toLowerCase().includes(word); });
                        });
                        return [3 /*break*/, 6];
                    case 6: return [2 /*return*/, this.toItems(matches, pageNo)];
                }
            });
        });
    };
    DecodedNovels.prototype.resolveUrl = function (path) {
        var url = new URL(path, this.site);
        if (!SITE_HOST.test(url.hostname))
            throw new Error('Decoded Novels: invalid page address.');
        return "".concat(this.site).concat(url.pathname).concat(url.search);
    };
    return DecodedNovels;
}());
exports.default = new DecodedNovels();
