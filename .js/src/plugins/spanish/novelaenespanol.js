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
var PAGE_SIZE = 20;
// The site never caps the chapter query, but ask for a little more than the
// advertised count so late additions are not cut off.
var CHAPTER_MARGIN = 50;
var CATALOGUE_TTL = 5 * 60 * 1000;
// Lines the site appends to every synopsis without any content behind them.
var EMPTY_SYNOPSIS_LINE = /^(?:nombres asociados|autor\s*\(es\))$/i;
var catalogueCache;
var decodeText = function (text) {
    return (0, cheerio_1.load)("<div>".concat(text, "</div>"))('div').text().trim();
};
var plainText = function (text) {
    var value = text.toLowerCase();
    if (typeof value.normalize === 'function') {
        value = value.normalize('NFD').replace(/[̀-ͯ]/g, '');
    }
    return value;
};
// The catalogue links to each novel's intro post (`/<slug>/novela-ligera/..`),
// while the novel page with the chapter list lives at `/novela-ligera/<slug>/`.
var toNovelPath = function (url) {
    var slug = url.replace(/^https?:\/\/[^/]+\//, '').split('/')[0];
    return "/novela-ligera/".concat(slug, "/");
};
var NovelaEnEspanolPlugin = /** @class */ (function () {
    function NovelaEnEspanolPlugin() {
        var _this = this;
        this.id = 'novelaenespanol';
        this.name = 'NovelaenEspanol';
        this.icon = 'src/es/novelaenespanol/icon.png';
        this.site = 'https://novelaenespanol.com';
        this.version = '1.0.1';
        this.filters = {
            order: {
                value: 'likes',
                label: 'Ordenar por',
                options: [
                    { label: 'Más populares', value: 'likes' },
                    { label: 'Más recientes', value: 'date' },
                    { label: 'Más capítulos', value: 'chapters' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            status: {
                value: 'all',
                label: 'Estado',
                options: [
                    { label: 'Todos', value: 'all' },
                    { label: 'En curso', value: 'ongoing' },
                    { label: 'Terminado', value: 'completed' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
        };
        this.resolveUrl = function (path) { return _this.site + path; };
    }
    NovelaEnEspanolPlugin.prototype.getHtml = function (url, init) {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url, init)];
                    case 1:
                        response = _a.sent();
                        if (!response.ok) {
                            throw new Error("NovelaenEspanol: HTTP ".concat(response.status, "."));
                        }
                        return [2 /*return*/, response.text()];
                }
            });
        });
    };
    // The search page embeds the whole novel catalogue as a JSON array, which
    // the site's own browse and search pages filter in the browser.
    NovelaEnEspanolPlugin.prototype.getCatalogue = function () {
        return __awaiter(this, void 0, void 0, function () {
            var body, json, entries;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (catalogueCache && Date.now() - catalogueCache.time < CATALOGUE_TTL) {
                            return [2 /*return*/, catalogueCache.entries];
                        }
                        return [4 /*yield*/, this.getHtml("".concat(this.site, "/search/"))];
                    case 1:
                        body = _b.sent();
                        json = (_a = body.match(/let cat = (\[[\s\S]*?\]);\s*let /)) === null || _a === void 0 ? void 0 : _a[1];
                        if (!json) {
                            throw new Error('NovelaenEspanol: no se encontró el catálogo de novelas.');
                        }
                        entries = JSON.parse(json);
                        catalogueCache = { time: Date.now(), entries: entries };
                        return [2 /*return*/, entries];
                }
            });
        });
    };
    NovelaEnEspanolPlugin.prototype.toNovelItems = function (entries) {
        return entries.map(function (entry) { return ({
            name: decodeText(entry.cat_title),
            path: toNovelPath(entry.cat_link),
            cover: entry.cat_img,
        }); });
    };
    NovelaEnEspanolPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var order, status, entries, start;
            var _c, _d;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        order = ((_c = filters === null || filters === void 0 ? void 0 : filters.order) === null || _c === void 0 ? void 0 : _c.value) || 'likes';
                        if (showLatestNovels)
                            order = 'date';
                        status = ((_d = filters === null || filters === void 0 ? void 0 : filters.status) === null || _d === void 0 ? void 0 : _d.value) || 'all';
                        return [4 /*yield*/, this.getCatalogue()];
                    case 1:
                        entries = (_e.sent()).slice();
                        if (status === 'completed') {
                            entries = entries.filter(function (entry) { return entry.completed === '1'; });
                        }
                        else if (status === 'ongoing') {
                            entries = entries.filter(function (entry) { return entry.completed !== '1'; });
                        }
                        if (order === 'date') {
                            entries.sort(function (a, b) { return (a.cat_date < b.cat_date ? 1 : -1); });
                        }
                        else if (order === 'chapters') {
                            entries.sort(function (a, b) { return Number(b.chapters) - Number(a.chapters); });
                        }
                        else {
                            entries.sort(function (a, b) { return Number(b.likes) - Number(a.likes); });
                        }
                        start = (pageNo - 1) * PAGE_SIZE;
                        return [2 /*return*/, this.toNovelItems(entries.slice(start, start + PAGE_SIZE))];
                }
            });
        });
    };
    NovelaEnEspanolPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var term, matches, start;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        term = plainText(searchTerm.trim());
                        return [4 /*yield*/, this.getCatalogue()];
                    case 1:
                        matches = (_a.sent()).filter(function (entry) {
                            return plainText(decodeText(entry.cat_title)).includes(term) ||
                                plainText(entry.author || '').includes(term);
                        });
                        start = (pageNo - 1) * PAGE_SIZE;
                        return [2 /*return*/, this.toNovelItems(matches.slice(start, start + PAGE_SIZE))];
                }
            });
        });
    };
    NovelaEnEspanolPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var body, loadedCheerio, novel, author, status, genres, summary, data, categoryId, slug, count, chaptersBody, rows;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.getHtml(this.site + novelPath)];
                    case 1:
                        body = _a.sent();
                        loadedCheerio = (0, cheerio_1.load)(body);
                        novel = {
                            path: novelPath,
                            name: loadedCheerio('.category-title').first().text().trim() || 'Untitled',
                            cover: loadedCheerio('img.category-img').attr('src'),
                        };
                        author = loadedCheerio('.cat-author [itemprop=creator]')
                            .first()
                            .text()
                            .trim();
                        if (author)
                            novel.author = author;
                        status = loadedCheerio('.cat-status span').first();
                        if (status.hasClass('completed'))
                            novel.status = novelStatus_1.NovelStatus.Completed;
                        else if (status.hasClass('ongoing'))
                            novel.status = novelStatus_1.NovelStatus.Ongoing;
                        genres = [];
                        loadedCheerio('.post_tags a, .attribute a').each(function (_, el) {
                            var genre = loadedCheerio(el).text().trim();
                            if (genre && !genres.includes(genre))
                                genres.push(genre);
                        });
                        if (genres.length)
                            novel.genres = genres.join(', ');
                        summary = loadedCheerio('.category-exerpt.description p')
                            .map(function (_, el) { return loadedCheerio(el).text().trim(); })
                            .get()
                            .filter(function (line) { return line && !EMPTY_SYNOPSIS_LINE.test(line); })
                            .join('\n\n');
                        if (summary)
                            novel.summary = summary;
                        data = loadedCheerio('.js-cat-data').first();
                        categoryId = data.attr('data-category');
                        slug = data.attr('data-slug');
                        if (!categoryId || !slug) {
                            throw new Error('NovelaenEspanol: no se encontró la lista de capítulos.');
                        }
                        count = Number(data.attr('data-count')) || 0;
                        return [4 /*yield*/, this.getHtml("".concat(this.site, "/wp-content/themes/ranobe-novels/template-parts/category/chapters-query.php"), {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/x-www-form-urlencoded; charset=UTF-8',
                                    'X-Requested-With': 'XMLHttpRequest',
                                    Referer: this.site + novelPath,
                                },
                                body: "cat_id=".concat(categoryId, "&limit=").concat(count + CHAPTER_MARGIN, "&offset=0"),
                            })];
                    case 2:
                        chaptersBody = _a.sent();
                        rows = JSON.parse(chaptersBody) || [];
                        // The site lists the newest chapter first.
                        novel.chapters = rows.reverse().map(function (row, index) { return ({
                            name: decodeText(row.post_title),
                            path: "/".concat(slug, "/novela-ligera/").concat(row.post_name, "/"),
                            chapterNumber: index + 1,
                        }); });
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    NovelaEnEspanolPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var body, loadedCheerio, content;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.getHtml(this.site + chapterPath)];
                    case 1:
                        body = _a.sent();
                        loadedCheerio = (0, cheerio_1.load)(body);
                        content = loadedCheerio('.js-full-content').first();
                        if (!content.length) {
                            throw new Error('NovelaenEspanol: no se encontró el texto del capítulo.');
                        }
                        content.find('script, noscript, style, ins, iframe').remove();
                        // The first heading repeats the chapter title.
                        content.children('h2').first().remove();
                        // The site closes every chapter with an SEO footer (a heading, the
                        // author and translator credits and a last heading).
                        content.children('h3').each(function (_, el) {
                            var heading = loadedCheerio(el);
                            if (/^Leer .+ en Español/i.test(heading.text().trim())) {
                                heading.nextAll().remove();
                                heading.remove();
                            }
                        });
                        return [2 /*return*/, content.html() || ''];
                }
            });
        });
    };
    return NovelaEnEspanolPlugin;
}());
exports.default = new NovelaEnEspanolPlugin();
