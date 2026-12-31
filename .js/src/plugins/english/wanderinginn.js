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
var SITE_HOST = /^(?:www\.)?wanderinginn\.com$/i;
var NOVEL_PATH = '/table-of-contents/';
var NOVEL_NAME = 'The Wandering Inn';
var NOVEL_AUTHOR = 'pirateaba';
var NOVEL_COVER = 'https://wanderinginn.com/wp-content/uploads/2026/03/WanderingInn_Series_rev3-683x1024.jpg';
// Chapter addresses start with the publication date: /2017/03/03/rw1-00/
var DATE_IN_PATH = /^\/(\d{4})\/(\d{2})\/(\d{2})\//;
// "Next Chapter" / "Previous Chapter" links the author appends to each post.
var CHAPTER_NAVIGATION = /^\s*(?:next|previous|prev)\s+chapter\s*$/i;
var WanderingInn = /** @class */ (function () {
    function WanderingInn() {
        this.id = 'wanderinginn';
        this.name = 'The Wandering Inn';
        this.icon = 'src/en/wanderinginn/icon.png';
        this.site = 'https://wanderinginn.com';
        this.version = '1.0.0';
        this.filters = undefined;
    }
    WanderingInn.prototype.loadPage = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var response, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _b.sent();
                        if (!response.ok) {
                            throw new Error("The Wandering Inn: HTTP ".concat(response.status, "."));
                        }
                        _a = cheerio_1.load;
                        return [4 /*yield*/, response.text()];
                    case 2: return [2 /*return*/, _a.apply(void 0, [_b.sent()])];
                }
            });
        });
    };
    /** Site-relative path of a link into this site, or undefined for others. */
    WanderingInn.prototype.pathOf = function (href) {
        if (!href)
            return undefined;
        try {
            var url = new URL(href, this.site);
            if (!SITE_HOST.test(url.hostname))
                return undefined;
            return url.pathname;
        }
        catch (_a) {
            return undefined;
        }
    };
    WanderingInn.prototype.novelItem = function () {
        return { name: NOVEL_NAME, path: NOVEL_PATH, cover: NOVEL_COVER };
    };
    // The site publishes a single serial, so the catalogue has one entry.
    WanderingInn.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, pageNo === 1 ? [this.novelItem()] : []];
            });
        });
    };
    WanderingInn.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, chapters, seen;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.loadPage(this.resolveUrl(novelPath))];
                    case 1:
                        $ = _a.sent();
                        chapters = [];
                        seen = new Set();
                        $('.chapter-entry .body-web a').each(function (_, el) {
                            var anchor = $(el);
                            var path = _this.pathOf(anchor.attr('href'));
                            var name = anchor.text().replace(/\s+/g, ' ').trim();
                            if (!path || !name || seen.has(path))
                                return;
                            seen.add(path);
                            var date = DATE_IN_PATH.exec(path);
                            chapters.push({
                                name: name,
                                path: path,
                                chapterNumber: chapters.length + 1,
                                releaseTime: date ? "".concat(date[1], "-").concat(date[2], "-").concat(date[3]) : undefined,
                            });
                        });
                        if (!chapters.length) {
                            throw new Error('The Wandering Inn: no chapters found.');
                        }
                        return [2 /*return*/, {
                                path: NOVEL_PATH,
                                name: NOVEL_NAME,
                                cover: NOVEL_COVER,
                                author: NOVEL_AUTHOR,
                                status: novelStatus_1.NovelStatus.Ongoing,
                                chapters: chapters,
                            }];
                }
            });
        });
    };
    WanderingInn.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, content, chapter;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.loadPage(this.resolveUrl(chapterPath))];
                    case 1:
                        $ = _a.sent();
                        content = $('#reader-content article.twi-article').first();
                        if (!content.length) {
                            if ($('.patreon-protected-post').length) {
                                throw new Error('The Wandering Inn: this chapter is Patreon-exclusive and is not available without a Patreon subscription.');
                            }
                            throw new Error('The Wandering Inn: no readable chapter text found.');
                        }
                        content.find('script,style,iframe,noscript').remove();
                        // Drop the trailing divider and navigation links.
                        content.find('a').each(function (_, el) {
                            var anchor = $(el);
                            if (CHAPTER_NAVIGATION.test(anchor.text())) {
                                var paragraph = anchor.closest('p');
                                (paragraph.length ? paragraph : anchor).remove();
                            }
                        });
                        content.find('hr').last().remove();
                        content.find('p').each(function (_, el) {
                            var paragraph = $(el);
                            if (!paragraph.find('img').length && !paragraph.text().trim())
                                paragraph.remove();
                        });
                        chapter = content.html() || '';
                        if (!content.find('img').length && content.text().trim().length < 200) {
                            throw new Error('The Wandering Inn: no readable chapter text found.');
                        }
                        return [2 /*return*/, chapter];
                }
            });
        });
    };
    WanderingInn.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var terms, title;
            return __generator(this, function (_a) {
                terms = searchTerm.toLowerCase().split(/\s+/).filter(Boolean);
                if (pageNo !== 1 || !terms.length)
                    return [2 /*return*/, []];
                title = NOVEL_NAME.toLowerCase();
                return [2 /*return*/, terms.every(function (term) { return title.includes(term); }) ? [this.novelItem()] : []];
            });
        });
    };
    WanderingInn.prototype.resolveUrl = function (path) {
        var url = new URL(path, this.site);
        if (!SITE_HOST.test(url.hostname)) {
            throw new Error('The Wandering Inn: invalid page address.');
        }
        return "".concat(this.site).concat(url.pathname).concat(url.search);
    };
    return WanderingInn;
}());
exports.default = new WanderingInn();
