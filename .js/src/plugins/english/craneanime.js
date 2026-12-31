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
// Hand-built WordPress site. Every novel is a WordPress page holding the
// synopsis and a table of contents of plain links; every chapter is a post.
// Pages that are linked from a table of contents but are not chapters.
var NOT_CHAPTER = /^\/(?:[\w-]*gallery|early-access|support-us|library|home|about-us|contact-us|patreon-flow)\/?$/i;
var SUMMARY_LIMIT = 2500;
var CraneAnimePlugin = /** @class */ (function () {
    function CraneAnimePlugin() {
        var _this = this;
        this.id = 'craneanime';
        this.name = 'CraneAnime Translation';
        this.icon = 'src/en/craneanime/icon.png';
        this.site = 'https://translation.craneanime.xyz';
        this.version = '1.0.1';
        this.filters = undefined;
        this.resolveUrl = function (path) { return _this.site + path; };
    }
    CraneAnimePlugin.prototype.getText = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _a.sent();
                        if (!response.ok) {
                            throw new Error("CraneAnime: HTTP ".concat(response.status, " for ").concat(url));
                        }
                        return [2 /*return*/, response.text()];
                }
            });
        });
    };
    CraneAnimePlugin.prototype.clean = function (text) {
        return text.replace(/\s+/g, ' ').trim();
    };
    CraneAnimePlugin.prototype.pathOf = function (href) {
        var url = new URL(href, this.site);
        return url.host === new URL(this.site).host ? url.pathname : undefined;
    };
    /** Real image address of a lazy-loaded <img>. */
    CraneAnimePlugin.prototype.imageSrc = function (src, lazySrc) {
        var value = lazySrc || (src && !src.startsWith('data:') ? src : '');
        return value ? new URL(value, this.site).href : undefined;
    };
    /** Slugs of the story categories that really hold chapters. */
    CraneAnimePlugin.prototype.storiesWithChapters = function () {
        return __awaiter(this, void 0, void 0, function () {
            var response, categories, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 3, , 4]);
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(this.site + '/wp-json/wp/v2/categories?per_page=100&_fields=slug,count')];
                    case 1:
                        response = _b.sent();
                        if (!response.ok)
                            return [2 /*return*/, undefined];
                        return [4 /*yield*/, response.json()];
                    case 2:
                        categories = _b.sent();
                        return [2 /*return*/, new Set(categories.filter(function (c) { return c.count > 0; }).map(function (c) { return c.slug; }))];
                    case 3:
                        _a = _b.sent();
                        return [2 /*return*/, undefined];
                    case 4: return [2 /*return*/];
                }
            });
        });
    };
    /** Cover image of every novel shown on the Library page, by novel path. */
    CraneAnimePlugin.prototype.libraryCovers = function () {
        return __awaiter(this, void 0, void 0, function () {
            var covers, $_1, _a, _b;
            var _this = this;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        covers = new Map();
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 3, , 4]);
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.getText(this.site + '/library/')];
                    case 2:
                        $_1 = _a.apply(void 0, [_c.sent()]);
                        $_1('.entry-content figure a[href]').each(function (_, el) {
                            var path = _this.pathOf($_1(el).attr('href') || '');
                            var img = $_1(el).find('img').first();
                            var cover = _this.imageSrc(img.attr('src'), img.attr('data-src'));
                            if (path && cover)
                                covers.set(path, cover);
                        });
                        return [3 /*break*/, 4];
                    case 3:
                        _b = _c.sent();
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/, covers];
                }
            });
        });
    };
    /** Every novel linked from the site's "Novels" menu. */
    CraneAnimePlugin.prototype.listNovels = function () {
        return __awaiter(this, void 0, void 0, function () {
            var _a, homeHtml, withChapters, covers, $, novels, seen;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, Promise.all([
                            this.getText(this.site + '/'),
                            this.storiesWithChapters(),
                            this.libraryCovers(),
                        ])];
                    case 1:
                        _a = _b.sent(), homeHtml = _a[0], withChapters = _a[1], covers = _a[2];
                        $ = (0, cheerio_1.load)(homeHtml);
                        novels = [];
                        seen = new Set();
                        $('#primary-menu li.menu-item-has-children > ul.sub-menu a[href]').each(function (_, el) {
                            var path = _this.pathOf($(el).attr('href') || '');
                            var name = _this.clean($(el).text());
                            if (!path || !name || seen.has(path))
                                return;
                            // Menu entries for series without any published chapter are skipped.
                            var slug = path.replace(/^\/|\/$/g, '').replace(/-toc$/, '');
                            if (withChapters && !withChapters.has(slug))
                                return;
                            seen.add(path);
                            novels.push({ name: name, path: path, cover: covers.get(path) });
                        });
                        // Novels missing from the Library page take the cover from their own page.
                        return [4 /*yield*/, Promise.all(novels
                                .filter(function (novel) { return !novel.cover; })
                                .map(function (novel) { return __awaiter(_this, void 0, void 0, function () {
                                var $page, _a, img, _b;
                                return __generator(this, function (_c) {
                                    switch (_c.label) {
                                        case 0:
                                            _c.trys.push([0, 2, , 3]);
                                            _a = cheerio_1.load;
                                            return [4 /*yield*/, this.getText(this.resolveUrl(novel.path))];
                                        case 1:
                                            $page = _a.apply(void 0, [_c.sent()]);
                                            img = $page('article .entry-content img').first();
                                            novel.cover = this.imageSrc(img.attr('src'), img.attr('data-src'));
                                            return [3 /*break*/, 3];
                                        case 2:
                                            _b = _c.sent();
                                            return [3 /*break*/, 3];
                                        case 3: return [2 /*return*/];
                                    }
                                });
                            }); }))];
                    case 2:
                        // Novels missing from the Library page take the cover from their own page.
                        _b.sent();
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    CraneAnimePlugin.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                // The menu is a single, complete list.
                if (pageNo > 1)
                    return [2 /*return*/, []];
                return [2 /*return*/, this.listNovels()];
            });
        });
    };
    CraneAnimePlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var term;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        // The site's own search returns individual chapter posts, not novels, so
                        // novels are matched by name instead.
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        term = searchTerm.toLowerCase().trim();
                        return [4 /*yield*/, this.listNovels()];
                    case 1: return [2 /*return*/, (_a.sent()).filter(function (novel) {
                            return novel.name.toLowerCase().includes(term);
                        })];
                }
            });
        });
    };
    CraneAnimePlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a, content, ownPath, novel, img, summary, reachedLinks, summaryText, chapters, seen;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.getText(this.resolveUrl(novelPath))];
                    case 1:
                        $ = _a.apply(void 0, [_b.sent()]);
                        content = $('article .entry-content').first();
                        if (!content.length) {
                            throw new Error('CraneAnime: novel page not found.');
                        }
                        ownPath = this.pathOf(this.resolveUrl(novelPath));
                        novel = {
                            path: novelPath,
                            name: this.clean($('h1.entry-title').first().text()) || novelPath,
                        };
                        img = content.find('img').first();
                        novel.cover = this.imageSrc(img.attr('src'), img.attr('data-src'));
                        summary = [];
                        reachedLinks = false;
                        content.find('p').each(function (_, el) {
                            var paragraph = $(el);
                            var text = _this.clean(paragraph.text());
                            var author = /^Author\s*:\s*(.+)$/i.exec(text);
                            var artist = /^Artist\s*:\s*(.+)$/i.exec(text);
                            if (author)
                                novel.author = author[1];
                            else if (artist)
                                novel.artist = artist[1];
                            else if (paragraph.find('a[href]').length)
                                reachedLinks = true;
                            else if (!reachedLinks &&
                                text &&
                                !/^(?:English|Japanese|Englisth) Title\s*:/i.test(text)) {
                                summary.push(text);
                            }
                        });
                        summaryText = summary.join('\n\n');
                        if (summaryText)
                            novel.summary = summaryText.slice(0, SUMMARY_LIMIT);
                        chapters = [];
                        seen = new Set();
                        content.find('a[href]').each(function (_, el) {
                            var link = $(el);
                            var path = _this.pathOf(link.attr('href') || '');
                            var name = _this.clean(link.text());
                            if (!path ||
                                !name ||
                                path === '/' ||
                                path === ownPath ||
                                NOT_CHAPTER.test(path) ||
                                seen.has(path)) {
                                return;
                            }
                            seen.add(path);
                            chapters.push({ name: name, path: path });
                        });
                        if (!chapters.length) {
                            throw new Error('CraneAnime: no chapters found for this novel.');
                        }
                        novel.chapters = chapters;
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    CraneAnimePlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, _a, content;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _a = cheerio_1.load;
                        return [4 /*yield*/, this.getText(this.resolveUrl(chapterPath))];
                    case 1:
                        $ = _a.apply(void 0, [_b.sent()]);
                        content = $('article .entry-content').first();
                        if (!content.length) {
                            throw new Error('CraneAnime: chapter text not found.');
                        }
                        if (content.find('.patreon-campaign-banner').length) {
                            throw new Error('CraneAnime: this chapter is Patreon-only.');
                        }
                        content.find('script, style, noscript, iframe, .wpulike').remove();
                        content.find('.wp-post-navigation').remove();
                        // Footer: "TOC" link, rule and the Early Access / Patreon advert.
                        content.find('p').each(function (_, el) {
                            var paragraph = $(el);
                            var text = _this.clean(paragraph.text());
                            if (/^(?:TOC|Table of Contents)$/i.test(text) ||
                                /\[Early Access\]/i.test(text)) {
                                paragraph.remove();
                            }
                            else if (!text && !paragraph.find('img').length) {
                                paragraph.remove();
                            }
                        });
                        content.find('hr').remove();
                        content.find('img').each(function (_, el) {
                            var image = $(el);
                            var src = _this.imageSrc(image.attr('src'), image.attr('data-src'));
                            if (src) {
                                image.attr('src', src);
                            }
                            image
                                .removeAttr('data-src')
                                .removeAttr('data-srcset')
                                .removeAttr('data-sizes')
                                .removeAttr('srcset')
                                .removeAttr('sizes');
                        });
                        return [2 /*return*/, content.html() || ''];
                }
            });
        });
    };
    return CraneAnimePlugin;
}());
exports.default = new CraneAnimePlugin();
