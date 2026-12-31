"use strict";
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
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
var cheerio_1 = require("cheerio");
var fetch_1 = require("@libs/fetch");
var novelStatus_1 = require("@libs/novelStatus");
var chapterSlug = /(?:chapitre|prologue|epilogue|interlude|bonus|postface|preface)/i;
var JGardenPlugin = /** @class */ (function () {
    function JGardenPlugin() {
        this.id = 'jgarden';
        this.name = 'J-Garden';
        this.icon = 'src/fr/jgarden/icon.png';
        this.site = 'https://j-garden.fr/';
        this.version = '1.0.6';
    }
    JGardenPlugin.prototype.resolveUrl = function (path) {
        var url = new URL(path, this.site);
        if (url.origin !== new URL(this.site).origin)
            throw new Error('Cannot resolve a foreign origin');
        return url.toString();
    };
    JGardenPlugin.prototype.slugFromLink = function (link) {
        try {
            var url = new URL(link, this.site);
            if (url.origin !== new URL(this.site).origin)
                return undefined;
            var parts = url.pathname.split('/').filter(Boolean);
            return parts[parts.length - 1];
        }
        catch (_a) {
            return undefined;
        }
    };
    JGardenPlugin.prototype.getJson = function (path) {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(this.resolveUrl(path))];
                    case 1:
                        response = _a.sent();
                        if (!response.ok)
                            throw new Error("Failed to load ".concat(path));
                        if (!/[/+]json\b/i.test(response.headers.get('content-type') || ''))
                            throw new Error("Expected a JSON response for ".concat(path));
                        return [2 /*return*/, response.json()];
                }
            });
        });
    };
    JGardenPlugin.prototype.parseCatalogue = function (html) {
        var _this = this;
        var $ = (0, cheerio_1.load)(html);
        var novels = new Map();
        $('a[href]').each(function (_, element) {
            var _a;
            var href = $(element).attr('href');
            var path = href ? _this.slugFromLink(href) : undefined;
            var image = $(element).find('img').first();
            var name = $(element).text().trim() ||
                ((_a = image.attr('alt')) === null || _a === void 0 ? void 0 : _a.trim()) ||
                _this.nameFromSlug(path || '');
            var coverSrc = image.attr('src');
            var width = Number(image.attr('width'));
            var height = Number(image.attr('height'));
            // The catalogue renders wide series banners (e.g. 2567×487), not the
            // portrait book covers. A landscape image zoomed into a portrait card
            // looks broken, so fall back to the default cover instead.
            var isBanner = Number.isFinite(width) && Number.isFinite(height) && width > height;
            var cover = coverSrc && !isBanner ? _this.resolveUrl(coverSrc) : undefined;
            if (path && name)
                novels.set(path, { name: name, path: path, cover: cover });
        });
        return Array.from(novels.values());
    };
    // The catalogue only carries wide series banners; the actual portrait book
    // cover lives on each novel's own page. Fetch it there so the list shows a
    // real cover instead of a zoomed banner or the fallback placeholder.
    JGardenPlugin.prototype.fetchCover = function (slug) {
        return __awaiter(this, void 0, void 0, function () {
            var pages, content, $_1, cover_1, _a;
            var _this = this;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        _d.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, this.getJson("/wp-json/wp/v2/pages?slug=".concat(encodeURIComponent(slug), "&_fields=content"))];
                    case 1:
                        pages = _d.sent();
                        content = (_c = (_b = pages[0]) === null || _b === void 0 ? void 0 : _b.content) === null || _c === void 0 ? void 0 : _c.rendered;
                        if (!content)
                            return [2 /*return*/, undefined];
                        $_1 = (0, cheerio_1.load)(content);
                        cover_1 = '';
                        $_1('img').each(function (_, element) {
                            if (cover_1)
                                return;
                            var src = $_1(element).attr('src');
                            if (!src)
                                return;
                            var width = Number($_1(element).attr('width'));
                            var height = Number($_1(element).attr('height'));
                            var portrait = !Number.isFinite(width) ||
                                !Number.isFinite(height) ||
                                height >= width;
                            if (portrait)
                                cover_1 = _this.resolveUrl(src);
                        });
                        return [2 /*return*/, cover_1];
                    case 2:
                        _a = _d.sent();
                        return [2 /*return*/, undefined];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    JGardenPlugin.prototype.nameFromSlug = function (slug) {
        return slug
            .split('-')
            .filter(Boolean)
            .map(function (word) { return word.charAt(0).toUpperCase() + word.slice(1); })
            .join(' ');
    };
    JGardenPlugin.prototype.chapterSequence = function (name, path) {
        var _a, _b;
        var source = "".concat(name, " ").concat(path);
        var volume = Number(((_a = source.match(/(?:tome|volume|vol\.?|v|t)[\s_-]*(\d+)/i)) === null || _a === void 0 ? void 0 : _a[1]) || 0);
        // Within each volume: preface, prologue, numbered chapters, interlude,
        // bonus, epilogue, then postface. Unrecognised links retain DOM order.
        var specialKinds = [
            ['preface', 0],
            ['prologue', 1],
            ['interlude', 3],
            ['bonus', 4],
            ['epilogue', 5],
            ['postface', 6],
        ];
        var special = specialKinds.find(function (_a) {
            var label = _a[0];
            return new RegExp("(?:^|[\\s_-])".concat(label, "(?:$|[\\s_-])"), 'i').test(source);
        });
        var chapter = source.match(/(?:chapitre|chapter|ch\.?)[\s_-]*(\d+(?:[.,]\d+)?)/i);
        return {
            volume: volume,
            kind: (_b = special === null || special === void 0 ? void 0 : special[1]) !== null && _b !== void 0 ? _b : (chapter ? 2 : 7),
            chapter: Number((chapter === null || chapter === void 0 ? void 0 : chapter[1].replace(',', '.')) || 0),
        };
    };
    JGardenPlugin.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var sections, catalogues, novels, _i, _a, section, _b, _c, novel, list, covers;
            var _this = this;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, Promise.allSettled(['jg-ln', 'jg-web-novel'].map(function (section) { return __awaiter(_this, void 0, void 0, function () {
                                var pages;
                                return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0: return [4 /*yield*/, this.getJson("/wp-json/wp/v2/pages?slug=".concat(section, "&_fields=content"))];
                                        case 1:
                                            pages = _a.sent();
                                            if (!Array.isArray(pages) ||
                                                !pages.every(function (page) {
                                                    return page !== null &&
                                                        typeof page === 'object' &&
                                                        page.content !== null &&
                                                        typeof page.content === 'object' &&
                                                        typeof page.content
                                                            .rendered === 'string';
                                                }))
                                                throw new Error("Invalid catalogue section: ".concat(section));
                                            return [2 /*return*/, pages];
                                    }
                                });
                            }); }))];
                    case 1:
                        sections = _d.sent();
                        catalogues = sections.flatMap(function (section) {
                            return section.status === 'fulfilled' ? [section.value] : [];
                        });
                        if (!catalogues.length)
                            throw new Error('Failed to load catalogue');
                        novels = new Map();
                        for (_i = 0, _a = catalogues.flat(); _i < _a.length; _i++) {
                            section = _a[_i];
                            for (_b = 0, _c = this.parseCatalogue(section.content.rendered); _b < _c.length; _b++) {
                                novel = _c[_b];
                                novels.set(novel.path, novel);
                            }
                        }
                        list = Array.from(novels.values());
                        return [4 /*yield*/, Promise.allSettled(list.map(function (novel) { return _this.fetchCover(novel.path); }))];
                    case 2:
                        covers = _d.sent();
                        return [2 /*return*/, list.map(function (novel, index) {
                                var _a;
                                return (__assign(__assign({}, novel), { cover: ((_a = covers[index]) === null || _a === void 0 ? void 0 : _a.status) === 'fulfilled' ? covers[index].value : undefined }));
                            })];
                }
            });
        });
    };
    JGardenPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var novelUrl, slug, pages, page, $, chapters, firstChapter, details, status;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        novelUrl = this.resolveUrl(novelPath);
                        slug = this.slugFromLink(novelUrl) || novelPath;
                        return [4 /*yield*/, this.getJson("/wp-json/wp/v2/pages?slug=".concat(encodeURIComponent(slug), "&_fields=slug,link,title,content"))];
                    case 1:
                        pages = _a.sent();
                        page = pages[0];
                        if (!page)
                            throw new Error('Novel not found');
                        $ = (0, cheerio_1.load)(page.content.rendered);
                        chapters = new Map();
                        firstChapter = $('a[href]')
                            .filter(function (_, element) {
                            var href = $(element).attr('href');
                            var chapterPath = href ? _this.slugFromLink(href) : undefined;
                            return Boolean(chapterPath && chapterSlug.test(chapterPath));
                        })
                            .first();
                        $('a[href]').each(function (index, element) {
                            var href = $(element).attr('href');
                            var path = href ? _this.slugFromLink(href) : undefined;
                            var name = $(element).text().trim();
                            if (path && name && chapterSlug.test(path) && !chapters.has(path)) {
                                chapters.set(path, { chapter: { name: name, path: path }, index: index });
                            }
                        });
                        details = $('body *')
                            .map(function (_, element) { return $(element).text().trim(); })
                            .get()
                            .filter(Boolean)
                            .join(' ');
                        status = /\b(?:termin(?:é|ée|e)|completed|complete|fini)(?![A-Za-zÀ-ÖØ-öø-ÿ0-9_])/i.test(details)
                            ? novelStatus_1.NovelStatus.Completed
                            : /\b(?:hiatus|en pause|pause)\b/i.test(details)
                                ? novelStatus_1.NovelStatus.OnHiatus
                                : /\b(?:en cours|ongoing|publication)\b/i.test(details)
                                    ? novelStatus_1.NovelStatus.Ongoing
                                    : novelStatus_1.NovelStatus.Unknown;
                        return [2 /*return*/, {
                                path: page.slug,
                                name: (0, cheerio_1.load)(page.title.rendered).text().trim(),
                                cover: $('img').first().attr('src')
                                    ? this.resolveUrl($('img').first().attr('src'))
                                    : undefined,
                                summary: firstChapter.prevAll().text().trim(),
                                status: status,
                                chapters: (function () {
                                    var items = Array.from(chapters.values()).map(function (entry) { return (__assign(__assign({}, entry), { sequence: _this.chapterSequence(entry.chapter.name, entry.chapter.path) })); });
                                    // When only some chapters carry a volume marker (e.g. v1/v2 books
                                    // alongside untagged side stories), the site's DOM order is the
                                    // reading order; keep it instead of interleaving by chapter number.
                                    var mixedVolumes = items.some(function (item) { return item.sequence.volume > 0; }) &&
                                        items.some(function (item) { return item.sequence.volume === 0; });
                                    items.sort(function (left, right) {
                                        if (mixedVolumes)
                                            return left.index - right.index;
                                        return (left.sequence.volume - right.sequence.volume ||
                                            left.sequence.kind - right.sequence.kind ||
                                            left.sequence.chapter - right.sequence.chapter ||
                                            left.index - right.index);
                                    });
                                    return items.map(function (_a, index) {
                                        var chapter = _a.chapter;
                                        return (__assign(__assign({}, chapter), { chapterNumber: index + 1 }));
                                    });
                                })(),
                            }];
                }
            });
        });
    };
    JGardenPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var chapterUrl, slug, posts, resolved, canonicalSlug, post, $, content, chapter, html;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        chapterUrl = this.resolveUrl(chapterPath);
                        slug = this.slugFromLink(chapterUrl) || chapterPath;
                        return [4 /*yield*/, this.getJson("/wp-json/wp/v2/posts?slug=".concat(encodeURIComponent(slug), "&_fields=content,title,link"))];
                    case 1:
                        posts = _b.sent();
                        if (!(posts.length === 0)) return [3 /*break*/, 4];
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(this.resolveUrl(chapterPath))];
                    case 2:
                        resolved = _b.sent();
                        canonicalSlug = this.slugFromLink(resolved.url);
                        if (!(canonicalSlug && canonicalSlug !== slug)) return [3 /*break*/, 4];
                        return [4 /*yield*/, this.getJson("/wp-json/wp/v2/posts?slug=".concat(encodeURIComponent(canonicalSlug), "&_fields=content,title,link"))];
                    case 3:
                        posts = _b.sent();
                        _b.label = 4;
                    case 4:
                        post = posts[0];
                        if (!post)
                            throw new Error('Chapter not found');
                        $ = (0, cheerio_1.load)(post.content.rendered);
                        content = $('.elementor-widget-theme-post-content').first();
                        chapter = content.length ? content : $('body');
                        chapter
                            .find('script, style, nav, .sharedaddy, .share, [class*="share"], [id*="share"]')
                            .remove();
                        chapter
                            .find('*')
                            .filter(function (_, element) { return !$(element).text().trim(); })
                            .remove();
                        html = ((_a = chapter.html()) === null || _a === void 0 ? void 0 : _a.trim()) || '';
                        if (chapter.text().trim().length < 200)
                            throw new Error('No readable chapter content found');
                        return [2 /*return*/, html];
                }
            });
        });
    };
    JGardenPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var normalize, query;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (pageNo !== 1)
                            return [2 /*return*/, []];
                        normalize = function (value) {
                            return value
                                .normalize('NFD')
                                .replace(/[\u0300-\u036f]/g, '')
                                .toLowerCase()
                                .trim();
                        };
                        query = normalize(searchTerm);
                        return [4 /*yield*/, this.popularNovels(1)];
                    case 1: return [2 /*return*/, (_a.sent()).filter(function (novel) {
                            return normalize(novel.name).includes(query);
                        })];
                }
            });
        });
    };
    return JGardenPlugin;
}());
exports.default = new JGardenPlugin();
