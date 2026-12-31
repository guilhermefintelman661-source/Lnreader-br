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
var cheerio_1 = require("cheerio");
var fetch_1 = require("@libs/fetch");
var filterInputs_1 = require("@libs/filterInputs");
var novelStatus_1 = require("@libs/novelStatus");
// Invisible characters the site injects into its watermark lines.
var INVISIBLE_CHARS = new RegExp('[\u200B-\u200D\u2060\uFEFF]', 'g');
var MAX_SEARCH_PAGES = 5;
var NovelaLigera4FanPlugin = /** @class */ (function () {
    function NovelaLigera4FanPlugin() {
        var _this = this;
        this.id = 'novelaligera4fan';
        this.name = 'NovelaLigera4Fan';
        this.icon = 'src/es/novelaligera4fan/icon.png';
        this.site = 'https://novelaligera4fan.com';
        this.version = '1.0.1';
        this.filters = {
            order: {
                value: 'recent',
                label: 'Ordenar por',
                options: [
                    { label: 'Recientes', value: 'recent' },
                    { label: 'Populares', value: 'popular' },
                    { label: 'A-Z', value: 'az' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
        };
        this.resolveUrl = function (path) { return _this.site + path; };
    }
    NovelaLigera4FanPlugin.prototype.getCheerio = function (url, init) {
        return __awaiter(this, void 0, void 0, function () {
            var response, body, title;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url, init)];
                    case 1:
                        response = _c.sent();
                        if (!response.ok) {
                            throw new Error("No se pudo acceder al sitio (".concat(response.status, "). Intenta abrirlo en WebView."));
                        }
                        return [4 /*yield*/, response.text()];
                    case 2:
                        body = _c.sent();
                        title = (_b = (_a = body.match(/<title[^>]*>([^<]*)<\/title>/i)) === null || _a === void 0 ? void 0 : _a[1]) === null || _b === void 0 ? void 0 : _b.trim();
                        if (title === 'Just a moment...' || title === 'Un instant...') {
                            throw new Error('Verificación de Cloudflare, ábrelo en WebView.');
                        }
                        return [2 /*return*/, (0, cheerio_1.load)(body)];
                }
            });
        });
    };
    NovelaLigera4FanPlugin.prototype.toPath = function (url) {
        return url.replace(/^https?:\/\/[^/]+/, '');
    };
    NovelaLigera4FanPlugin.prototype.parseNovelCards = function (loadedCheerio) {
        var _this = this;
        var novels = [];
        loadedCheerio('.nl4fl-card').each(function (_, el) {
            var card = loadedCheerio(el);
            var link = card.find('.nl4fl-card__t a');
            var href = link.attr('href');
            var name = link.text().trim();
            if (!href || !name)
                return;
            novels.push({
                name: name,
                path: _this.toPath(href),
                cover: card.find('img').attr('src'),
            });
        });
        return novels;
    };
    NovelaLigera4FanPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var order, url, loadedCheerio;
            var _c;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        // The site lists its whole novel catalogue on a single page.
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        order = ((_c = filters === null || filters === void 0 ? void 0 : filters.order) === null || _c === void 0 ? void 0 : _c.value) || 'recent';
                        if (showLatestNovels)
                            order = 'recent';
                        url = order === 'recent'
                            ? "".concat(this.site, "/novelas/")
                            : "".concat(this.site, "/novelas/?orden=").concat(order);
                        return [4 /*yield*/, this.getCheerio(url)];
                    case 1:
                        loadedCheerio = _d.sent();
                        return [2 /*return*/, this.parseNovelCards(loadedCheerio)];
                }
            });
        });
    };
    NovelaLigera4FanPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var novelUrl, _a, loadedCheerio, chaptersCheerio, novel, author, genres, status, summary, chapters;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        novelUrl = this.site + novelPath;
                        return [4 /*yield*/, Promise.all([
                                this.getCheerio(novelUrl),
                                this.getCheerio("".concat(novelUrl.replace(/\/+$/, ''), "/ajax/chapters/"), {
                                    method: 'POST',
                                    referrer: novelUrl,
                                }),
                            ])];
                    case 1:
                        _a = _b.sent(), loadedCheerio = _a[0], chaptersCheerio = _a[1];
                        novel = {
                            path: novelPath,
                            name: loadedCheerio('.post-title h1').text().trim() || 'Untitled',
                            cover: loadedCheerio('.summary_image img').attr('src') ||
                                loadedCheerio('meta[property="og:image"]').attr('content'),
                        };
                        author = loadedCheerio('.author-content').text().trim();
                        if (author)
                            novel.author = author;
                        genres = loadedCheerio('.genres-content a')
                            .map(function (_, el) { return loadedCheerio(el).text().trim(); })
                            .get()
                            .join(', ');
                        if (genres)
                            novel.genres = genres;
                        status = loadedCheerio('.post-status .summary-content')
                            .text()
                            .trim()
                            .toLowerCase();
                        if (status.includes('ongoing'))
                            novel.status = novelStatus_1.NovelStatus.Ongoing;
                        else if (status.includes('completed'))
                            novel.status = novelStatus_1.NovelStatus.Completed;
                        else if (status.includes('canceled'))
                            novel.status = novelStatus_1.NovelStatus.Cancelled;
                        else if (status.includes('on hold'))
                            novel.status = novelStatus_1.NovelStatus.OnHiatus;
                        summary = loadedCheerio('.summary__content');
                        summary.find('.code-block, script, noscript, style').remove();
                        novel.summary = summary
                            .find('p')
                            .map(function (_, el) { return loadedCheerio(el).text().trim(); })
                            .get()
                            .filter(Boolean)
                            .join('\n\n');
                        chapters = [];
                        chaptersCheerio('li.wp-manga-chapter').each(function (_, el) {
                            var link = chaptersCheerio(el).find('a').first();
                            var href = link.attr('href');
                            if (!href || href === '#')
                                return;
                            chapters.push({
                                name: link.text().replace(/\s+/g, ' ').trim(),
                                path: _this.toPath(href),
                            });
                        });
                        // The site lists the newest chapter first.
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
    NovelaLigera4FanPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var loadedCheerio, content;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.getCheerio(this.site + chapterPath)];
                    case 1:
                        loadedCheerio = _a.sent();
                        content = loadedCheerio('.reading-content .text-left').first();
                        if (!content.length) {
                            throw new Error('No se encontró texto en este capítulo (puede ser un manhwa o requerir WebView).');
                        }
                        content.find('.code-block, script, noscript, style, ins, iframe').remove();
                        // Drop the watermark lines the site adds between paragraphs.
                        content.find('p').each(function (_, el) {
                            var text = loadedCheerio(el).text().replace(INVISIBLE_CHARS, '');
                            if (/novelaligera4fan\.com/i.test(text))
                                loadedCheerio(el).remove();
                        });
                        return [2 /*return*/, content.html() || ''];
                }
            });
        });
    };
    NovelaLigera4FanPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var catalogueCheerio, catalogue, _i, _a, novel, novels, _loop_1, this_1, page, state_1;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        // The site's own search also returns its manhwa; only keep what the
                        // novel catalogue lists, since manhwa chapters are images.
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, this.getCheerio("".concat(this.site, "/novelas/"))];
                    case 1:
                        catalogueCheerio = _b.sent();
                        catalogue = new Map();
                        for (_i = 0, _a = this.parseNovelCards(catalogueCheerio); _i < _a.length; _i++) {
                            novel = _a[_i];
                            catalogue.set(novel.path, novel.cover);
                        }
                        novels = [];
                        _loop_1 = function (page) {
                            var searchCheerio, results;
                            return __generator(this, function (_c) {
                                switch (_c.label) {
                                    case 0: return [4 /*yield*/, this_1.getCheerio("".concat(this_1.site, "/page/").concat(page, "/?s=").concat(encodeURIComponent(searchTerm), "&post_type=wp-manga"))];
                                    case 1:
                                        searchCheerio = _c.sent();
                                        results = searchCheerio('.c-tabs-item__content');
                                        if (!results.length)
                                            return [2 /*return*/, "break"];
                                        results.each(function (_, el) {
                                            var result = searchCheerio(el);
                                            var link = result.find('.post-title a');
                                            var href = link.attr('href');
                                            var name = link.text().trim();
                                            if (!href || !name)
                                                return;
                                            var path = _this.toPath(href);
                                            if (!catalogue.has(path) || novels.some(function (n) { return n.path === path; }))
                                                return;
                                            novels.push({
                                                name: name,
                                                path: path,
                                                cover: result.find('img').attr('src') || catalogue.get(path),
                                            });
                                        });
                                        return [2 /*return*/];
                                }
                            });
                        };
                        this_1 = this;
                        page = 1;
                        _b.label = 2;
                    case 2:
                        if (!(page <= MAX_SEARCH_PAGES)) return [3 /*break*/, 5];
                        return [5 /*yield**/, _loop_1(page)];
                    case 3:
                        state_1 = _b.sent();
                        if (state_1 === "break")
                            return [3 /*break*/, 5];
                        _b.label = 4;
                    case 4:
                        page++;
                        return [3 /*break*/, 2];
                    case 5: return [2 /*return*/, novels];
                }
            });
        });
    };
    return NovelaLigera4FanPlugin;
}());
exports.default = new NovelaLigera4FanPlugin();
