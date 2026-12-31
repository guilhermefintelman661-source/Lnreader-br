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
var __spreadArray = (this && this.__spreadArray) || function (to, from, pack) {
    if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
        if (ar || !(i in from)) {
            if (!ar) ar = Array.prototype.slice.call(from, 0, i);
            ar[i] = from[i];
        }
    }
    return to.concat(ar || Array.prototype.slice.call(from));
};
Object.defineProperty(exports, "__esModule", { value: true });
var fetch_1 = require("@libs/fetch");
var novelStatus_1 = require("@libs/novelStatus");
var cheerio_1 = require("cheerio");
var SITE_HOST = 'adcaelumtranslations.wordpress.com';
/** Chapters are dated posts: /YYYY/MM/DD/slug (some links are /MM/DD/YYYY/slug). */
var POST_PATH = /^\/(?:(\d{4})\/(\d{2})\/(\d{2})|(\d{2})\/(\d{2})\/(\d{4}))\/[^/]+$/;
/** Labelled lines of the details block that end the synopsis. */
var END_OF_SYNOPSIS = /^(Raws?\b|Available here|Fan Discord|Official English|Link to|Shortcuts|Source:|Previous fan-translated)/i;
var TowardsTheSkyPlugin = /** @class */ (function () {
    function TowardsTheSkyPlugin() {
        this.id = 'towardsthesky';
        this.name = 'Towards the Sky';
        this.icon = 'src/en/towardsthesky/icon.png';
        this.site = "https://".concat(SITE_HOST);
        this.version = '1.0.1';
        this.filters = undefined;
    }
    TowardsTheSkyPlugin.prototype.loadPage = function (path) {
        return __awaiter(this, void 0, void 0, function () {
            var response, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(this.resolveUrl(path))];
                    case 1:
                        response = _b.sent();
                        if (!response.ok) {
                            throw new Error("Towards the Sky: HTTP ".concat(response.status, "."));
                        }
                        _a = cheerio_1.load;
                        return [4 /*yield*/, response.text()];
                    case 2: return [2 /*return*/, _a.apply(void 0, [_b.sent()])];
                }
            });
        });
    };
    TowardsTheSkyPlugin.prototype.pathOf = function (href) {
        try {
            var url = new URL(href, this.site);
            if (url.hostname !== SITE_HOST)
                return undefined;
            var parts = POST_PATH.exec(url.pathname.replace(/\/+$/, ''));
            if (parts === null || parts === void 0 ? void 0 : parts[4]) {
                // Normalise /MM/DD/YYYY/slug to the canonical /YYYY/MM/DD/slug.
                var slug = url.pathname.replace(/\/+$/, '').split('/').pop();
                return "/".concat(parts[6], "/").concat(parts[4], "/").concat(parts[5], "/").concat(slug);
            }
            return url.pathname.replace(/\/+$/, '') || undefined;
        }
        catch (_a) {
            return undefined;
        }
    };
    /** Novels are the entries of the "Translations" and "Dropped" index pages. */
    TowardsTheSkyPlugin.prototype.novelList = function (indexPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, novels, seen;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.loadPage(indexPath)];
                    case 1:
                        $ = _a.sent();
                        novels = [];
                        seen = new Set();
                        $('.entry-content .wp-block-media-text').each(function (_, el) {
                            var block = $(el);
                            var anchor = block.find('h2 a').first();
                            var path = _this.pathOf(anchor.attr('href') || '');
                            var name = anchor.text().replace(/\s+/g, ' ').trim();
                            if (!path || !name || seen.has(path))
                                return;
                            seen.add(path);
                            var src = block.find('img').first().attr('src') || '';
                            novels.push({
                                name: name,
                                path: path,
                                cover: src.startsWith('http') ? src : undefined,
                            });
                        });
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    TowardsTheSkyPlugin.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, translations, dropped;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        // The whole catalogue fits on a single page.
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, Promise.all([
                                this.novelList('/translations'),
                                this.novelList('/dropped'),
                            ])];
                    case 1:
                        _a = _b.sent(), translations = _a[0], dropped = _a[1];
                        return [2 /*return*/, __spreadArray(__spreadArray([], translations, true), dropped, true)];
                }
            });
        });
    };
    TowardsTheSkyPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var terms, novels;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        terms = searchTerm.toLowerCase().split(/\s+/).filter(Boolean);
                        if (!terms.length)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, this.popularNovels(pageNo)];
                    case 1:
                        novels = _a.sent();
                        return [2 /*return*/, novels.filter(function (novel) {
                                return terms.every(function (term) { return novel.name.toLowerCase().includes(term); });
                            })];
                }
            });
        });
    };
    TowardsTheSkyPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, $, translations, dropped, content, droppedEntry, entry, novel, details, _i, _b, el, paragraph, summary, inSynopsis, _c, details_1, rawLine, line, author, genre, synopsis, seen, volume, previous;
            var _this = this;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0: return [4 /*yield*/, Promise.all([
                            this.loadPage(novelPath),
                            this.novelList('/translations'),
                            this.novelList('/dropped'),
                        ])];
                    case 1:
                        _a = _d.sent(), $ = _a[0], translations = _a[1], dropped = _a[2];
                        content = $('.entry-content').first();
                        droppedEntry = dropped.find(function (item) { return item.path === novelPath; });
                        entry = droppedEntry || translations.find(function (item) { return item.path === novelPath; });
                        novel = {
                            path: novelPath,
                            name: (entry === null || entry === void 0 ? void 0 : entry.name) ||
                                $('title')
                                    .first()
                                    .text()
                                    .replace(/\s*[–-]\s*Towards the Sky\s*$/, '')
                                    .replace(/\s+/g, ' ')
                                    .trim(),
                            cover: (entry === null || entry === void 0 ? void 0 : entry.cover) || content.find('img').first().attr('src'),
                            status: droppedEntry ? novelStatus_1.NovelStatus.Cancelled : novelStatus_1.NovelStatus.Ongoing,
                            chapters: [],
                        };
                        details = [];
                        for (_i = 0, _b = content.children().toArray(); _i < _b.length; _i++) {
                            el = _b[_i];
                            if (el.tagName === 'hr')
                                break;
                            if (el.tagName !== 'p')
                                continue;
                            paragraph = $(el).clone();
                            paragraph.find('br').replaceWith('\n');
                            details.push.apply(details, paragraph.text().split('\n'));
                        }
                        summary = [];
                        inSynopsis = false;
                        for (_c = 0, details_1 = details; _c < details_1.length; _c++) {
                            rawLine = details_1[_c];
                            line = rawLine.replace(/\s+/g, ' ').trim();
                            if (!line)
                                continue;
                            author = /^Author:\s*(.+)$/i.exec(line);
                            genre = /^Genre:\s*(.+)$/i.exec(line);
                            synopsis = /^Synopsis:\s*(.*)$/i.exec(line);
                            if (author) {
                                novel.author = author[1].replace(/;.*$/, '').trim();
                            }
                            else if (genre) {
                                novel.genres = genre[1].trim();
                            }
                            else if (synopsis) {
                                inSynopsis = true;
                                if (synopsis[1])
                                    summary.push(synopsis[1]);
                            }
                            else if (END_OF_SYNOPSIS.test(line)) {
                                inSynopsis = false;
                            }
                            else if (inSynopsis) {
                                summary.push(line);
                            }
                        }
                        novel.summary = summary.join('\n') || undefined;
                        seen = new Set();
                        volume = '';
                        previous = '';
                        content.find('p').each(function (_, paragraphEl) {
                            $(paragraphEl)
                                .contents()
                                .each(function (__, node) {
                                var item = $(node);
                                if (node.type === 'tag' && node.tagName === 'strong') {
                                    var heading = /^Volume\s+(\d+)/i.exec(item.text().trim());
                                    if (heading)
                                        volume = "Vol. ".concat(heading[1], " - ");
                                    return;
                                }
                                if (node.type !== 'tag' || node.tagName !== 'a')
                                    return;
                                var path = _this.pathOf(item.attr('href') || '');
                                if (!path || !POST_PATH.test(path) || seen.has(path))
                                    return;
                                var name = item.text().replace(/\s+/g, ' ').trim();
                                if (!name)
                                    return;
                                // "Chapter 1 Part 1・Part 2": a bare part continues the previous title.
                                if (/^Part\s*\d+$/i.test(name) && previous) {
                                    name = "".concat(previous.replace(/\s*Part\s*\d+$/i, ''), " ").concat(name);
                                }
                                else {
                                    previous = name;
                                }
                                seen.add(path);
                                var date = POST_PATH.exec(path);
                                novel.chapters.push({
                                    name: "".concat(volume).concat(name),
                                    path: path,
                                    releaseTime: date
                                        ? new Date(Date.UTC(+date[1], +date[2] - 1, +date[3])).toISOString()
                                        : undefined,
                                });
                            });
                        });
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    TowardsTheSkyPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, content, chapter;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, this.loadPage(chapterPath)];
                    case 1:
                        $ = _b.sent();
                        content = $('.entry-content').first();
                        content.find('script,style,iframe,noscript,form,.sharedaddy').remove();
                        content.find('[id^="more-"],[id^="wordads"]').remove();
                        // Footer with Previous Part / Table of Contents / Next Part links.
                        content.find('div').each(function (_, el) {
                            var block = $(el);
                            var text = block.text();
                            if (text.length < 300 &&
                                /(Previous|Next)\s+(Part|Chapter)|Table of Contents/i.test(text)) {
                                block.prev('hr').remove();
                                block.remove();
                            }
                        });
                        content.find('p').each(function (_, el) {
                            var paragraph = $(el);
                            if (!paragraph.text().trim() && !paragraph.find('img').length)
                                paragraph.remove();
                        });
                        chapter = ((_a = content.html()) === null || _a === void 0 ? void 0 : _a.trim()) || '';
                        if (!content.find('img').length && content.text().trim().length < 200)
                            throw new Error('Towards the Sky: no readable chapter text found.');
                        return [2 /*return*/, chapter];
                }
            });
        });
    };
    TowardsTheSkyPlugin.prototype.resolveUrl = function (path) {
        var url = new URL(path, this.site);
        if (url.hostname !== SITE_HOST)
            throw new Error('Towards the Sky: invalid page address.');
        return "".concat(this.site).concat(url.pathname).concat(url.search);
    };
    return TowardsTheSkyPlugin;
}());
exports.default = new TowardsTheSkyPlugin();
