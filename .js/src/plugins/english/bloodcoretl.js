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
var cheerio_1 = require("cheerio");
/** Every chapter lives at `/chapter/<slug>`. */
var CHAPTER_PATH = /^\/chapter\/[^/?#]+$/;
/**
 * BloodcoreTL (bloodcoretl.com) is a one-novel fan translation site built with
 * Next.js. It publishes a single series, "Infinite Bloodcore":
 *
 * - The home page is the novel page. It server-renders the title, author,
 *   synopsis and the full chapter list, split into "Book 1", "Book 2", ...
 *   sections, each chapter linking to `/chapter/<slug>`.
 * - A chapter page server-renders the translated text in a `div.reader-prose`
 *   below the chapter heading, followed by an optional "Show Notes" button.
 * - There is no browse listing beyond that novel and no site search, so the
 *   catalogue is the home page and search filters it by name.
 */
var BloodcoreTLPlugin = /** @class */ (function () {
    function BloodcoreTLPlugin() {
        var _this = this;
        this.id = 'bloodcoretl';
        this.name = 'BloodcoreTL';
        this.icon = 'src/en/bloodcoretl/icon.png';
        this.site = 'https://bloodcoretl.com';
        this.version = '1.0.2';
        this.filters = undefined;
        this.resolveUrl = function (path) { return _this.site + _this.toPath(path); };
    }
    BloodcoreTLPlugin.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        // The site hosts exactly one novel, so there is no second page.
                        if (pageNo > 1) {
                            return [2 /*return*/, []];
                        }
                        return [4 /*yield*/, this.fetchNovelItem()];
                    case 1: return [2 /*return*/, [_a.sent()]];
                }
            });
        });
    };
    BloodcoreTLPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var path, $, chapters, novel, author, summary;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        path = this.toPath(novelPath);
                        return [4 /*yield*/, this.loadPage(path)];
                    case 1:
                        $ = _a.sent();
                        chapters = this.novelChapters($);
                        if (chapters.length === 0) {
                            throw new Error("BloodcoreTL: no chapters listed at ".concat(path));
                        }
                        novel = {
                            path: path,
                            name: this.novelName($),
                            cover: this.novelCover($),
                            chapters: chapters,
                        };
                        author = this.novelAuthor($);
                        if (author) {
                            novel.author = author;
                        }
                        summary = this.novelSummary($);
                        if (summary) {
                            novel.summary = summary;
                        }
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    BloodcoreTLPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var path, $, content;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        path = this.toPath(chapterPath);
                        return [4 /*yield*/, this.loadPage(path)];
                    case 1:
                        $ = _a.sent();
                        content = $('div.reader-prose').first();
                        if (content.length === 0 || content.text().trim() === '') {
                            throw new Error("BloodcoreTL: no chapter text at ".concat(path));
                        }
                        return [2 /*return*/, content.html() || ''];
                }
            });
        });
    };
    BloodcoreTLPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var term, novel;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (pageNo > 1) {
                            return [2 /*return*/, []];
                        }
                        term = searchTerm.trim().toLowerCase();
                        return [4 /*yield*/, this.fetchNovelItem()];
                    case 1:
                        novel = _a.sent();
                        return [2 /*return*/, novel.name.toLowerCase().indexOf(term) !== -1 ? [novel] : []];
                }
            });
        });
    };
    BloodcoreTLPlugin.prototype.fetchNovelItem = function () {
        return __awaiter(this, void 0, void 0, function () {
            var $;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.loadPage('/')];
                    case 1:
                        $ = _a.sent();
                        return [2 /*return*/, {
                                name: this.novelName($),
                                path: '/',
                                cover: this.novelCover($),
                            }];
                }
            });
        });
    };
    BloodcoreTLPlugin.prototype.novelName = function ($) {
        return this.normalizeText($('h1').first().text());
    };
    /** The cover is served through `/_next/image?url=<encoded original>`. */
    BloodcoreTLPlugin.prototype.novelCover = function ($) {
        var src = $('img[alt="Cover Image"]').first().attr('src') || '';
        var original = src.match(/[?&]url=([^&]+)/);
        if (original) {
            return this.site + decodeURIComponent(original[1]);
        }
        return src ? this.site + this.toPath(src) : undefined;
    };
    /** Value of the "Author:" line next to the cover. */
    BloodcoreTLPlugin.prototype.novelAuthor = function ($) {
        var _this = this;
        var author = '';
        $('p').each(function (_, el) {
            var label = _this.normalizeText($(el).children('span').first().text());
            if (/^author:?$/i.test(label)) {
                author = _this.normalizeText($(el).clone().children('span').remove().end().text());
                return false;
            }
        });
        return author;
    };
    /** Synopsis paragraphs under the "Synopsis" heading. */
    BloodcoreTLPlugin.prototype.novelSummary = function ($) {
        var _this = this;
        var heading = $('h3')
            .filter(function (_, el) { return /^synopsis$/i.test(_this.normalizeText($(el).text())); })
            .first();
        var lines = [];
        heading
            .parent()
            .find('p')
            .each(function (_, el) {
            var text = _this.normalizeText($(el).text());
            if (text) {
                lines.push(text);
            }
        });
        return lines.join('\n');
    };
    /**
     * Chapter links in page order, labelled with the "Book N" heading they sit
     * under. The "Start Reading" button repeats the first link, so only anchors
     * wrapping the chapter title are used.
     */
    BloodcoreTLPlugin.prototype.novelChapters = function ($) {
        var _this = this;
        var chapters = [];
        var seen = {};
        var book = '';
        $('p.bg-gray-600, a[href^="/chapter/"]').each(function (_, el) {
            var element = $(el);
            if (el.tagName === 'p') {
                book = _this.normalizeText(element.text());
                return;
            }
            var path = _this.toPath(element.attr('href') || '');
            var label = _this.normalizeText(element.find('p').first().text());
            if (!CHAPTER_PATH.test(path) || !label || seen[path]) {
                return;
            }
            seen[path] = true;
            chapters.push({
                name: book ? "".concat(book, " - ").concat(label) : label,
                path: path,
                chapterNumber: chapters.length + 1,
            });
        });
        return chapters;
    };
    BloodcoreTLPlugin.prototype.loadPage = function (path) {
        return __awaiter(this, void 0, void 0, function () {
            var url, res, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        url = this.site + path;
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        res = _b.sent();
                        if (!res.ok) {
                            // Carry the status so tooling can tell a refused/blocked request
                            // (403/503) apart from a genuine parsing failure.
                            throw Object.assign(new Error("HTTP ".concat(res.status, " while fetching ").concat(url)), {
                                status: res.status,
                            });
                        }
                        _a = cheerio_1.load;
                        return [4 /*yield*/, res.text()];
                    case 2: return [2 /*return*/, _a.apply(void 0, [_b.sent()])];
                }
            });
        });
    };
    /** Normalize a URL or href to a site-relative path without query or hash. */
    BloodcoreTLPlugin.prototype.toPath = function (href) {
        var raw = href
            .trim()
            .replace(/^https?:\/\/(www\.)?bloodcoretl\.com/i, '');
        var path = raw.split(/[?#]/)[0];
        return path.charAt(0) === '/' ? path : '/' + path;
    };
    BloodcoreTLPlugin.prototype.normalizeText = function (text) {
        return text.replace(/\s+/g, ' ').trim();
    };
    return BloodcoreTLPlugin;
}());
exports.default = new BloodcoreTLPlugin();
