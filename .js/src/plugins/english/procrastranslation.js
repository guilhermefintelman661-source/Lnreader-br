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
/** Pages per REST request; WordPress caps `per_page` at 100. */
var PER_PAGE = 100;
/**
 * procrastranslation (procrastranslation.wordpress.com) is a small WordPress.com
 * translation blog. It keeps no posts for chapters; instead every novel is a
 * top-level page and each chapter is a child page of its novel. This plugin
 * reads the public WordPress.com REST API the site advertises in its `Link`
 * header (`public-api.wordpress.com/wp/v2/sites/<site>`):
 *
 * - Novels are the top-level pages that have child pages. Pages such as
 *   "About", "Projects" and "Dropped" have no children and are skipped.
 * - Chapters are the novel's child pages, in publication order.
 * - The site has no novel covers, so no cover is returned.
 * - The whole site is a few dozen pages, so there is one listing page and
 *   search filters the novel titles locally.
 */
var ProcrastranslationPlugin = /** @class */ (function () {
    function ProcrastranslationPlugin() {
        var _this = this;
        this.id = 'procrastranslation';
        this.name = 'procrastranslation';
        this.icon = 'src/en/procrastranslation/icon.png';
        this.site = 'https://procrastranslation.wordpress.com';
        this.version = '1.0.1';
        this.filters = undefined;
        this.api = 'https://public-api.wordpress.com/wp/v2/sites/procrastranslation.wordpress.com';
        this.resolveUrl = function (path) { return _this.site + _this.toPath(path); };
    }
    ProcrastranslationPlugin.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, this.listNovels(pageNo, '')];
            });
        });
    };
    ProcrastranslationPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, this.listNovels(pageNo, searchTerm)];
            });
        });
    };
    ProcrastranslationPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var pages, slug, novelPage, chapters, withContent, novel, $, author, summary, inSummary;
            var _this = this;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, this.fetchAllPages()];
                    case 1:
                        pages = _b.sent();
                        slug = this.lastSegment(novelPath);
                        novelPage = pages.find(function (page) { return page.parent === 0 && page.slug === slug; });
                        if (!novelPage) {
                            throw new Error("procrastranslation: novel not found at ".concat(novelPath));
                        }
                        chapters = pages
                            .filter(function (page) { return page.parent === novelPage.id; })
                            .sort(function (a, b) { return (a.date < b.date ? -1 : a.date > b.date ? 1 : 0); })
                            .map(function (page, index) { return ({
                            name: _this.decode(page.title.rendered),
                            path: _this.toPath(page.link),
                            releaseTime: page.date,
                            chapterNumber: index + 1,
                        }); });
                        return [4 /*yield*/, this.fetchList("/pages?include=".concat(novelPage.id, "&_fields=id,content"))];
                    case 2:
                        withContent = (_b.sent())[0];
                        novel = {
                            path: this.toPath(novelPage.link),
                            name: this.decode(novelPage.title.rendered),
                            chapters: chapters,
                        };
                        $ = (0, cheerio_1.load)("<div id=\"novel\">".concat(((_a = withContent === null || withContent === void 0 ? void 0 : withContent.content) === null || _a === void 0 ? void 0 : _a.rendered) || '', "</div>"));
                        author = $('p')
                            .toArray()
                            .map(function (el) { return _this.normalizeText($(el).text()); })
                            .find(function (text) { return /^Author\s*:/i.test(text); });
                        if (author) {
                            novel.author = author.replace(/^Author\s*:\s*/i, '');
                        }
                        summary = [];
                        inSummary = false;
                        $('p').each(function (_, el) {
                            var text = _this.normalizeText($(el).text());
                            if (!text) {
                                return;
                            }
                            if (/^Summary\b/i.test(text)) {
                                inSummary = true;
                                var rest = text.replace(/^Summary[^:]*:\s*/i, '');
                                if (rest && rest !== text) {
                                    summary.push(rest);
                                }
                                return;
                            }
                            // The synopsis ends where the page's own chapter index begins.
                            if (inSummary && !/^(Chapter\s*\d|Prologue\b)/i.test(text)) {
                                summary.push(text);
                            }
                            else if (inSummary) {
                                inSummary = false;
                            }
                        });
                        if (summary.length > 0) {
                            novel.summary = summary.join('\n\n');
                        }
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    ProcrastranslationPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var path, slug, candidates, page, html, $, root;
            var _this = this;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        path = this.toPath(chapterPath);
                        slug = this.lastSegment(path);
                        return [4 /*yield*/, this.fetchList("/pages?slug=".concat(slug, "&_fields=id,slug,link,title,date,parent,content"))];
                    case 1:
                        candidates = _b.sent();
                        page = candidates.find(function (item) { return _this.toPath(item.link) === path; });
                        html = ((_a = page === null || page === void 0 ? void 0 : page.content) === null || _a === void 0 ? void 0 : _a.rendered) || '';
                        if (!page || !html.trim()) {
                            throw new Error("procrastranslation: no chapter text at ".concat(chapterPath));
                        }
                        $ = (0, cheerio_1.load)("<div id=\"chapter\">".concat(html, "</div>"));
                        root = $('#chapter');
                        root.find('script, style, .sharedaddy, .jp-relatedposts').remove();
                        return [2 /*return*/, root.html() || ''];
                }
            });
        });
    };
    /** Novels are the top-level pages that have chapter child pages. */
    ProcrastranslationPlugin.prototype.listNovels = function (pageNo, searchTerm) {
        return __awaiter(this, void 0, void 0, function () {
            var pages, parents, needle;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (pageNo > 1) {
                            return [2 /*return*/, []];
                        }
                        return [4 /*yield*/, this.fetchAllPages()];
                    case 1:
                        pages = _a.sent();
                        parents = {};
                        pages.forEach(function (page) {
                            parents[page.parent] = true;
                        });
                        needle = this.searchKey(searchTerm);
                        return [2 /*return*/, pages
                                .filter(function (page) { return page.parent === 0 && parents[page.id]; })
                                .sort(function (a, b) { return (a.date < b.date ? 1 : a.date > b.date ? -1 : 0); })
                                .map(function (page) { return ({
                                name: _this.decode(page.title.rendered),
                                path: _this.toPath(page.link),
                            }); })
                                .filter(function (novel) { return _this.searchKey(novel.name).indexOf(needle) !== -1; })];
                }
            });
        });
    };
    /** Every page of the site, without bodies. */
    ProcrastranslationPlugin.prototype.fetchAllPages = function () {
        return __awaiter(this, void 0, void 0, function () {
            var pages, page, batch;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        pages = [];
                        page = 1;
                        _a.label = 1;
                    case 1: return [4 /*yield*/, this.fetchList("/pages?per_page=".concat(PER_PAGE, "&page=").concat(page) +
                            '&_fields=id,slug,link,title,date,parent')];
                    case 2:
                        batch = _a.sent();
                        batch.forEach(function (item) { return pages.push(item); });
                        if (batch.length < PER_PAGE) {
                            return [2 /*return*/, pages];
                        }
                        _a.label = 3;
                    case 3:
                        page++;
                        return [3 /*break*/, 1];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    /** Lowercase with typographic quotes flattened so "Parent's" matches. */
    ProcrastranslationPlugin.prototype.searchKey = function (text) {
        return this.normalizeText(text)
            .toLowerCase()
            .replace(/[‘’]/g, "'")
            .replace(/[“”]/g, '"');
    };
    /** Fetch a REST collection; WordPress answers 400 for a page past the end. */
    ProcrastranslationPlugin.prototype.fetchList = function (route) {
        return __awaiter(this, void 0, void 0, function () {
            var url, res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        url = this.api + route;
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        res = _a.sent();
                        if (res.status === 400 || res.status === 404) {
                            return [2 /*return*/, []];
                        }
                        if (!res.ok) {
                            // Carry the status so tooling can tell a refused/blocked request
                            // (403/503) apart from a genuine parsing failure.
                            throw Object.assign(new Error("HTTP ".concat(res.status, " while fetching ").concat(url)), { status: res.status });
                        }
                        return [2 /*return*/, res.json()];
                }
            });
        });
    };
    /** Site-relative path with a trailing slash, e.g. `/urbandungeon/1-1/`. */
    ProcrastranslationPlugin.prototype.toPath = function (href) {
        var raw = href.trim();
        var sameSite = raw.match(/^https?:\/\/procrastranslation\.wordpress\.com(\/.*)?$/i);
        var clean = (sameSite ? sameSite[1] || '/' : raw).split(/[?#]/)[0];
        var path = clean.charAt(0) === '/' ? clean : '/' + clean;
        return path.charAt(path.length - 1) === '/' ? path : path + '/';
    };
    /** Last path segment, still percent-encoded as WordPress stores slugs. */
    ProcrastranslationPlugin.prototype.lastSegment = function (path) {
        var parts = this.toPath(path).split('/').filter(Boolean);
        return parts[parts.length - 1] || '';
    };
    ProcrastranslationPlugin.prototype.decode = function (html) {
        return this.normalizeText((0, cheerio_1.load)("<p>".concat(html, "</p>"))('p').text());
    };
    ProcrastranslationPlugin.prototype.normalizeText = function (text) {
        return text.replace(/\s+/g, ' ').trim();
    };
    return ProcrastranslationPlugin;
}());
exports.default = new ProcrastranslationPlugin();
