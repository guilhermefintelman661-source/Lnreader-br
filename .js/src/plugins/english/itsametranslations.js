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
// Top menu entries that group novels by state; each one links to an index page.
var STATUS_BY_GROUP = {
    '/ongoing-projects': novelStatus_1.NovelStatus.Ongoing,
    '/completed-series': novelStatus_1.NovelStatus.Completed,
    '/dropped': novelStatus_1.NovelStatus.Cancelled,
};
var NON_CHAPTER_ROOTS = new Set(['category', 'tag', 'author', 'wp-content']);
var SUMMARY_LABEL = /^(summary|description|synopsis)\s*:?$/i;
var SUMMARY_END = /^(chapters?|toc|table of contents?)\s*:?$/i;
var FETCH_BATCH_SIZE = 4;
var PAGE_SIZE = 20;
var ItsAMeTranslations = /** @class */ (function () {
    function ItsAMeTranslations() {
        this.id = 'itsametranslations';
        this.name = 'Its A Me Translations';
        this.icon = 'src/en/itsametranslations/icon.png';
        this.site = 'https://itsame-translations.com';
        this.version = '1.0.1';
        this.filters = undefined;
    }
    ItsAMeTranslations.prototype.loadPage = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var response, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _b.sent();
                        if (!response.ok) {
                            throw new Error("Its A Me Translations: HTTP ".concat(response.status, "."));
                        }
                        _a = cheerio_1.load;
                        return [4 /*yield*/, response.text()];
                    case 2: return [2 /*return*/, _a.apply(void 0, [_b.sent()])];
                }
            });
        });
    };
    ItsAMeTranslations.prototype.pathOf = function (href) {
        try {
            var url = new URL(href, this.site);
            if (url.hostname.replace(/^www\./, '') !== 'itsame-translations.com')
                return undefined;
            return url.pathname.replace(/\/+$/, '') || undefined;
        }
        catch (_a) {
            return undefined;
        }
    };
    ItsAMeTranslations.prototype.imageOf = function (img) {
        var src = img.attr('data-src') || img.attr('src') || '';
        return /^https?:/.test(src) ? src : undefined;
    };
    /** Reads the cover, summary, author and chapter list of one project page. */
    ItsAMeTranslations.prototype.loadNovel = function (path, name, status) {
        return __awaiter(this, void 0, void 0, function () {
            var $, content, cover, chapters, seen, nameCount, author, summary, inSummary;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.loadPage(this.resolveUrl(path))];
                    case 1:
                        $ = _a.sent();
                        content = $('article .entry-content').first();
                        cover = this.imageOf($('article img.wp-post-image').first()) ||
                            this.imageOf(content.find('img').first());
                        chapters = [];
                        seen = new Set();
                        content.find('a[href]').each(function (_, el) {
                            var anchor = $(el);
                            var chapterPath = _this.pathOf(anchor.attr('href') || '');
                            if (!chapterPath || seen.has(chapterPath))
                                return;
                            var parts = chapterPath.split('/');
                            if (parts.length !== 3 || NON_CHAPTER_ROOTS.has(parts[1]))
                                return;
                            var chapterName = anchor.text().replace(/\s+/g, ' ').trim();
                            if (!chapterName)
                                return;
                            // "Part I" only makes sense with the chapter it belongs to.
                            if (/^part\b/i.test(chapterName)) {
                                var parent_1 = anchor
                                    .closest('ul')
                                    .parent('li')
                                    .clone()
                                    .children()
                                    .remove()
                                    .end()
                                    .text()
                                    .replace(/\s+/g, ' ')
                                    .trim();
                                if (parent_1)
                                    chapterName = "".concat(parent_1, " - ").concat(chapterName);
                            }
                            seen.add(chapterPath);
                            chapters.push({ name: chapterName, path: chapterPath });
                        });
                        nameCount = new Map();
                        chapters.forEach(function (chapter) {
                            return nameCount.set(chapter.name, (nameCount.get(chapter.name) || 0) + 1);
                        });
                        chapters.forEach(function (chapter) {
                            if ((nameCount.get(chapter.name) || 0) < 2)
                                return;
                            var volume = /[-/]v(?:ol(?:ume)?)?-?(\d+)(?:-|$)/i.exec(chapter.path);
                            if (volume)
                                chapter.name = "".concat(chapter.name, " (Vol ").concat(volume[1], ")");
                        });
                        summary = [];
                        inSummary = false;
                        content.children().each(function (_, el) {
                            var block = $(el);
                            var text = block.text().replace(/\s+/g, ' ').trim();
                            var authorMatch = /^Author\s*:\s*(.+)$/i.exec(text);
                            if (authorMatch)
                                author = authorMatch[1].trim();
                            if (el.tagName === 'ul' || el.tagName === 'ol') {
                                inSummary = false;
                                return;
                            }
                            if (SUMMARY_LABEL.test(text)) {
                                inSummary = true;
                                return;
                            }
                            if (SUMMARY_END.test(text))
                                inSummary = false;
                            if (inSummary && el.tagName === 'p' && text && !block.find('a').length)
                                summary.push(text);
                        });
                        return [2 /*return*/, {
                                name: name,
                                path: path,
                                cover: cover,
                                status: status,
                                chapters: chapters,
                                author: author,
                                summary: summary.join('\n\n') || undefined,
                            }];
                }
            });
        });
    };
    /** The novels are the project pages linked from the site's top menu. */
    ItsAMeTranslations.prototype.novelList = function () {
        var _this = this;
        if (!this.novels) {
            var pending_1 = this.fetchNovelList().then(function (_a) {
                var novels = _a.novels, complete = _a.complete;
                if (!complete && _this.novels === pending_1)
                    _this.novels = undefined;
                return novels;
            });
            this.novels = pending_1;
            pending_1.catch(function () {
                if (_this.novels === pending_1)
                    _this.novels = undefined;
            });
        }
        return this.novels;
    };
    ItsAMeTranslations.prototype.fetchNovelList = function () {
        return __awaiter(this, void 0, void 0, function () {
            var $, found, seen, loaded, complete, i, batch, novels;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.loadPage(this.site)];
                    case 1:
                        $ = _a.sent();
                        found = [];
                        seen = new Set();
                        $('#primary-menu > li').each(function (_, group) {
                            var groupEl = $(group);
                            var groupPath = _this.pathOf(groupEl.children('a').attr('href') || '');
                            var status = STATUS_BY_GROUP[groupPath || ''];
                            if (!status)
                                return;
                            groupEl.find('ul.sub-menu a').each(function (__, el) {
                                var anchor = $(el);
                                var path = _this.pathOf(anchor.attr('href') || '');
                                var name = anchor.text().replace(/\s+/g, ' ').trim();
                                // Novel pages sit at a single-segment address; announcement posts do not.
                                if (!path || !name || path.split('/').length !== 2 || seen.has(path))
                                    return;
                                seen.add(path);
                                found.push({ name: name, path: path, status: status });
                            });
                        });
                        loaded = [];
                        complete = true;
                        i = 0;
                        _a.label = 2;
                    case 2:
                        if (!(i < found.length)) return [3 /*break*/, 5];
                        return [4 /*yield*/, Promise.all(found.slice(i, i + FETCH_BATCH_SIZE).map(function (item) {
                                return _this.loadNovel(item.path, item.name, item.status).catch(function () {
                                    complete = false;
                                    return undefined;
                                });
                            }))];
                    case 3:
                        batch = _a.sent();
                        loaded.push.apply(loaded, batch);
                        _a.label = 4;
                    case 4:
                        i += FETCH_BATCH_SIZE;
                        return [3 /*break*/, 2];
                    case 5:
                        // Every project failing to load is a fetch problem, not an empty source.
                        if (found.length && loaded.every(function (novel) { return !novel; }))
                            throw new Error('Its A Me Translations: could not load any novel.');
                        novels = loaded.filter(function (novel) { return !!novel && novel.chapters.length > 0; });
                        return [2 /*return*/, { novels: novels, complete: complete }];
                }
            });
        });
    };
    ItsAMeTranslations.prototype.toItems = function (novels, pageNo) {
        return novels
            .slice((pageNo - 1) * PAGE_SIZE, pageNo * PAGE_SIZE)
            .map(function (_a) {
            var name = _a.name, path = _a.path, cover = _a.cover;
            return ({ name: name, path: path, cover: cover });
        });
    };
    ItsAMeTranslations.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _a = this.toItems;
                        return [4 /*yield*/, this.novelList()];
                    case 1: return [2 /*return*/, _a.apply(this, [_b.sent(), pageNo])];
                }
            });
        });
    };
    ItsAMeTranslations.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var listed, novel;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.novelList()];
                    case 1:
                        listed = (_a.sent()).find(function (item) { return item.path === novelPath; });
                        if (!listed)
                            throw new Error('Its A Me Translations: novel not found.');
                        return [4 /*yield*/, this.loadNovel(listed.path, listed.name, listed.status)];
                    case 2:
                        novel = _a.sent();
                        return [2 /*return*/, {
                                path: novel.path,
                                name: novel.name,
                                cover: novel.cover,
                                author: novel.author,
                                summary: novel.summary,
                                status: novel.status,
                                chapters: novel.chapters,
                            }];
                }
            });
        });
    };
    ItsAMeTranslations.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, content, chapter;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.loadPage(this.resolveUrl(chapterPath))];
                    case 1:
                        $ = _a.sent();
                        content = $('article .entry-content').first();
                        content
                            .find('script,style,iframe,noscript,form,.sharedaddy,.jetpack-likes-widget-wrapper')
                            .remove();
                        content.find('p,figure').each(function (_, el) {
                            var block = $(el);
                            var text = block.text().replace(/\s+/g, ' ').trim();
                            var isNavigation = /\bToC\b/.test(text) && text.length < 60;
                            var isDonation = block.find('a[href*="ko-fi.com"]').length > 0;
                            var isEmpty = !text && !block.find('img').length;
                            if (isNavigation || (isDonation && text.length < 160) || isEmpty)
                                block.remove();
                        });
                        // Lazy-loaded images keep their real address in data-src.
                        content.find('img[data-src]').each(function (_, el) {
                            $(el).attr('src', $(el).attr('data-src') || '');
                        });
                        chapter = content.html() || '';
                        if (!content.find('img').length && content.text().trim().length < 100)
                            throw new Error('Its A Me Translations: no readable chapter text found.');
                        return [2 /*return*/, chapter];
                }
            });
        });
    };
    ItsAMeTranslations.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var terms, novels;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        terms = searchTerm.toLowerCase().split(/\s+/).filter(Boolean);
                        if (!terms.length)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, this.novelList()];
                    case 1:
                        novels = (_a.sent()).filter(function (novel) {
                            return terms.every(function (term) { return novel.name.toLowerCase().includes(term); });
                        });
                        return [2 /*return*/, this.toItems(novels, pageNo)];
                }
            });
        });
    };
    ItsAMeTranslations.prototype.resolveUrl = function (path) {
        var url = new URL(path, this.site);
        if (url.hostname.replace(/^www\./, '') !== 'itsame-translations.com')
            throw new Error('Its A Me Translations: invalid page address.');
        var pathname = url.pathname.endsWith('/')
            ? url.pathname
            : "".concat(url.pathname, "/");
        return "".concat(this.site).concat(pathname).concat(url.search);
    };
    return ItsAMeTranslations;
}());
exports.default = new ItsAMeTranslations();
