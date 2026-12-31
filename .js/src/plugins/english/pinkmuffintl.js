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
var cheerio_1 = require("cheerio");
var novelStatus_1 = require("@libs/novelStatus");
// The blog is hosted on WordPress.com: every novel is a category and every
// chapter is a post of that category, so the public REST API lists them all.
var API = 'https://public-api.wordpress.com/wp/v2/sites/pinkmuffinyum.wordpress.com';
// Categories that hold announcements and random posts, not novels.
var NOT_NOVEL = new Set(['all', 'announcements', 'random', 'uncategorized']);
// Posts with one of these words in the title are chapters. The one post of a
// category without such a word is the novel's introduction page.
var CHAPTER_TITLE = /\b(?:chapter|episode|prologue|epilogue|side\s*story|extra|special|interlude|afterword)\b/i;
var CHAPTER_NUMBER = /\b(?:chapter|episode)\s*(\d+(?:\.\d+)?)/i;
var CHAPTER_START = /\b(?:chapter|episode|prologue|epilogue|side\s*story|extra|special|interlude|afterword)\b.*$/i;
var STATUS = {
    completed: novelStatus_1.NovelStatus.Completed,
    complete: novelStatus_1.NovelStatus.Completed,
    ongoing: novelStatus_1.NovelStatus.Ongoing,
    hiatus: novelStatus_1.NovelStatus.OnHiatus,
    'on hiatus': novelStatus_1.NovelStatus.OnHiatus,
    dropped: novelStatus_1.NovelStatus.Cancelled,
};
var PAGE_SIZE = 100;
var MAX_PAGES = 20;
var PinkMuffinTLPlugin = /** @class */ (function () {
    function PinkMuffinTLPlugin() {
        var _this = this;
        this.id = 'pinkmuffintl';
        this.name = 'Pink Muffin TL';
        this.icon = 'src/en/pinkmuffintl/icon.png';
        this.site = 'https://pinkmuffinyum.wordpress.com';
        this.version = '1.0.1';
        this.resolveUrl = function (path) { return new URL(path, _this.site).href; };
    }
    PinkMuffinTLPlugin.prototype.api = function (path) {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)("".concat(API).concat(path))];
                    case 1:
                        response = _b.sent();
                        if (!response.ok) {
                            throw new Error("Pink Muffin TL: HTTP ".concat(response.status, "."));
                        }
                        _a = {};
                        return [4 /*yield*/, response.json()];
                    case 2: return [2 /*return*/, (_a.data = (_b.sent()),
                            _a.pages = Number(response.headers.get('x-wp-totalpages')) || 1,
                            _a)];
                }
            });
        });
    };
    /**
     * Reads every page of a list endpoint. A list longer than MAX_PAGES pages is
     * refused instead of being returned truncated.
     */
    PinkMuffinTLPlugin.prototype.allPages = function (query) {
        return __awaiter(this, void 0, void 0, function () {
            var first, items, page, _a, _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0: return [4 /*yield*/, this.api("".concat(query, "&page=1"))];
                    case 1:
                        first = _d.sent();
                        if (first.pages > MAX_PAGES) {
                            throw new Error('Pink Muffin TL: the list is too long to load.');
                        }
                        items = __spreadArray([], first.data, true);
                        page = 2;
                        _d.label = 2;
                    case 2:
                        if (!(page <= first.pages)) return [3 /*break*/, 5];
                        _b = (_a = items.push).apply;
                        _c = [items];
                        return [4 /*yield*/, this.api("".concat(query, "&page=").concat(page))];
                    case 3:
                        _b.apply(_a, _c.concat([(_d.sent()).data]));
                        _d.label = 4;
                    case 4:
                        page++;
                        return [3 /*break*/, 2];
                    case 5: return [2 /*return*/, items];
                }
            });
        });
    };
    PinkMuffinTLPlugin.prototype.decode = function (text) {
        return (0, cheerio_1.load)("<p>".concat(text, "</p>"))('p')
            .text()
            .replace(/\uFFFC/g, '')
            .replace(/\s+/g, ' ')
            .trim();
    };
    PinkMuffinTLPlugin.prototype.toNovel = function (category) {
        return {
            name: this.decode(category.name),
            path: "/category/".concat(category.slug, "/"),
        };
    };
    PinkMuffinTLPlugin.prototype.categories = function (search) {
        return __awaiter(this, void 0, void 0, function () {
            var query, found;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        query = '/categories?orderby=count&order=desc&_fields=id,name,slug,count,description' +
                            "&per_page=".concat(PAGE_SIZE) +
                            (search ? "&search=".concat(encodeURIComponent(search)) : '');
                        return [4 /*yield*/, this.allPages(query)];
                    case 1:
                        found = _a.sent();
                        return [2 /*return*/, found.filter(function (category) { return category.count > 0 && !NOT_NOVEL.has(category.slug); })];
                }
            });
        });
    };
    PinkMuffinTLPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var categories, listed, rank_1, page, _c, data, pages, _i, data_1, post, _d, _e, id;
            var _this = this;
            var showLatestNovels = _b.showLatestNovels;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        // Every novel of the blog fits in one request.
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, this.categories()];
                    case 1:
                        categories = _f.sent();
                        if (!showLatestNovels) return [3 /*break*/, 6];
                        listed = new Set(categories.map(function (category) { return category.id; }));
                        rank_1 = new Map();
                        page = 1;
                        _f.label = 2;
                    case 2:
                        if (!(page <= MAX_PAGES && rank_1.size < listed.size)) return [3 /*break*/, 5];
                        return [4 /*yield*/, this.api("/posts?per_page=".concat(PAGE_SIZE, "&orderby=date&order=desc&_fields=categories&page=").concat(page))];
                    case 3:
                        _c = _f.sent(), data = _c.data, pages = _c.pages;
                        for (_i = 0, data_1 = data; _i < data_1.length; _i++) {
                            post = data_1[_i];
                            for (_d = 0, _e = post.categories; _d < _e.length; _d++) {
                                id = _e[_d];
                                if (listed.has(id) && !rank_1.has(id))
                                    rank_1.set(id, rank_1.size);
                            }
                        }
                        if (page >= pages)
                            return [3 /*break*/, 5];
                        _f.label = 4;
                    case 4:
                        page++;
                        return [3 /*break*/, 2];
                    case 5:
                        categories.sort(function (a, b) {
                            var _a, _b;
                            return ((_a = rank_1.get(a.id)) !== null && _a !== void 0 ? _a : Infinity) - ((_b = rank_1.get(b.id)) !== null && _b !== void 0 ? _b : Infinity) ||
                                b.count - a.count;
                        });
                        _f.label = 6;
                    case 6: return [2 /*return*/, categories.map(function (category) { return _this.toNovel(category); })];
                }
            });
        });
    };
    PinkMuffinTLPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var term;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        term = searchTerm.trim();
                        if (!term || pageNo > 1)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, this.categories(term)];
                    case 1: return [2 /*return*/, (_a.sent()).map(function (category) {
                            return _this.toNovel(category);
                        })];
                }
            });
        });
    };
    PinkMuffinTLPlugin.prototype.allPosts = function (categoryId) {
        return __awaiter(this, void 0, void 0, function () {
            var query;
            return __generator(this, function (_a) {
                query = "/posts?categories=".concat(categoryId, "&orderby=date&order=asc&per_page=").concat(PAGE_SIZE) +
                    '&_fields=id,date_gmt,link,title';
                return [2 /*return*/, this.allPages(query)];
            });
        });
    };
    PinkMuffinTLPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var slug, categories, category, posts, entries, chapters, intro, cover, summary, status, data, $_1, image, lines, statusText, text;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        slug = novelPath.split('/').filter(Boolean).pop() || '';
                        return [4 /*yield*/, this.api("/categories?slug=".concat(encodeURIComponent(slug), "&_fields=id,name,slug,count,description"))];
                    case 1:
                        categories = (_a.sent()).data;
                        category = categories[0];
                        if (!category)
                            throw new Error('Pink Muffin TL: novel not found.');
                        return [4 /*yield*/, this.allPosts(category.id)];
                    case 2:
                        posts = _a.sent();
                        entries = posts.map(function (post) { return ({
                            post: post,
                            title: _this.decode(post.title.rendered),
                        }); });
                        chapters = entries
                            .filter(function (entry) { return CHAPTER_TITLE.test(entry.title); })
                            .map(function (entry, index) {
                            var _a, _b;
                            var number = (_a = CHAPTER_NUMBER.exec(entry.title)) === null || _a === void 0 ? void 0 : _a[1];
                            var path = new URL(entry.post.link).pathname;
                            // "Reason Chapter 1" -> "Chapter 1": drop the novel's abbreviation.
                            var name = ((_b = CHAPTER_START.exec(entry.title)) === null || _b === void 0 ? void 0 : _b[0].replace(/^\w/, function (c) {
                                return c.toUpperCase();
                            })) || entry.title;
                            return {
                                index: index,
                                // Prologues come first and side stories last; numbered chapters are
                                // ordered by number because some were posted out of order.
                                order: number
                                    ? Number(number)
                                    : /prologue/i.test(entry.title)
                                        ? -1
                                        : Infinity,
                                chapter: {
                                    name: name,
                                    path: path,
                                    releaseTime: new Date(entry.post.date_gmt + 'Z').toISOString(),
                                    chapterNumber: number ? Number(number) : undefined,
                                },
                            };
                        })
                            .sort(function (a, b) {
                            return a.order === b.order ? a.index - b.index : a.order < b.order ? -1 : 1;
                        })
                            .map(function (item) { return item.chapter; });
                        intro = entries.find(function (entry) { return !CHAPTER_TITLE.test(entry.title); });
                        summary = category.description.trim() || undefined;
                        if (!intro) return [3 /*break*/, 4];
                        return [4 /*yield*/, this.api("/posts/".concat(intro.post.id, "?_fields=content"))];
                    case 3:
                        data = (_a.sent()).data;
                        $_1 = (0, cheerio_1.load)(data.content.rendered);
                        image = $_1('img[src]').first().attr('src');
                        if (image)
                            cover = image.split('?')[0];
                        $_1('script, style, img, figure').remove();
                        $_1('br').replaceWith('\n');
                        lines = $_1('p')
                            .toArray()
                            .flatMap(function (p) { return $_1(p).text().split('\n'); })
                            .map(function (line) { return line.replace(/\s+/g, ' ').trim(); })
                            .filter(Boolean);
                        statusText = lines
                            .map(function (line) { var _a; return (_a = /^status\s*:\s*(.+)$/i.exec(line)) === null || _a === void 0 ? void 0 : _a[1]; })
                            .find(Boolean);
                        status = statusText ? STATUS[statusText.toLowerCase()] : undefined;
                        text = lines
                            .filter(function (line) { return !/^(?:status|main story|side stories?)\s*:/i.test(line); })
                            .join('\n');
                        summary = text || summary;
                        _a.label = 4;
                    case 4: return [2 /*return*/, {
                            path: novelPath,
                            name: this.decode(category.name),
                            cover: cover,
                            summary: summary,
                            status: status,
                            chapters: chapters,
                        }];
                }
            });
        });
    };
    PinkMuffinTLPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var slug, data, post, $, content, html;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        slug = chapterPath.split('/').filter(Boolean).pop() || '';
                        return [4 /*yield*/, this.api("/posts?slug=".concat(encodeURIComponent(slug), "&_fields=link,content"))];
                    case 1:
                        data = (_b.sent()).data;
                        post = data.find(function (item) { return new URL(item.link).pathname === chapterPath; }) || data[0];
                        if (!post)
                            throw new Error('Pink Muffin TL: chapter not found.');
                        $ = (0, cheerio_1.load)("<div id=\"chapter\">".concat(post.content.rendered, "</div>"));
                        content = $('#chapter');
                        content.find('script, style, iframe, .wp-block-spacer').remove();
                        // "Last | TOC | Next" navigation line and the separator above it.
                        content.find('p').each(function (_, el) {
                            var text = $(el).text().replace(/\s+/g, ' ').trim();
                            if (/^(?:(?:last|prev(?:ious)?|toc|next)\s*\|?\s*)+$/i.test(text)) {
                                $(el).prev('hr').remove();
                                $(el).remove();
                            }
                            else if (!text && !$(el).find('img').length) {
                                $(el).remove();
                            }
                        });
                        html = ((_a = content.html()) === null || _a === void 0 ? void 0 : _a.trim()) || '';
                        if ((0, cheerio_1.load)(html).text().trim().length < 50 && !/<img/.test(html)) {
                            throw new Error('Pink Muffin TL: no readable chapter text found.');
                        }
                        return [2 /*return*/, html];
                }
            });
        });
    };
    return PinkMuffinTLPlugin;
}());
exports.default = new PinkMuffinTLPlugin();
