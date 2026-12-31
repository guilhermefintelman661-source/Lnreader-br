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
var storage_1 = require("@libs/storage");
var pluginError_1 = require("@libs/pluginError");
var BOOK_LINK = /(?:^|\/\/)(?:www\.|online\.)?fliphtml5\.com\/([\w-]+)\/([\w-]+)/i;
var BOOK_CODE = /^\/?([\w-]{4,})\/([\w-]{4,})\/?$/;
var CONTENTS_TITLE = /^(?:table of )?contents?$|^(?:índice|indice|sumário|contenido|sommaire|table des matières|inhalt|inhaltsverzeichnis|содержание|оглавление|目录|目錄|目次|mục lục|daftar isi|içindekiler)$/i;
var CHAPTER_TITLE = /^(?:chapter|prologue|epilogue|interlude|afterword|foreword|part|volume|act|book|capítulo|capitolo|chapitre|kapitel|глава|пролог|эпилог|chương|bab|bölüm)(?![a-z])|^第.{1,6}[章話话回]/i;
/** "Chapter 12" or "第12章" at the start of a title */
var NUMBERED_TITLE = /^(?:(第)\s*\d+|([^\s\d]+)(?:\s*\d+|\s+[ivxlc]+)(?![a-z\d]))/i;
var CHAPTER_NUMBER = /^((?:chapter|part|act|book)\s*[\divxlc]+)\b/i;
/** The Adventures of Sherlock Holmes, public domain */
var EXAMPLE_BOOK = 'https://online.fliphtml5.com/aulxa/fqmg/';
var PAGES_PER_CHAPTER = 10;
var REMEMBERED_BOOKS = 100;
var isOn = function (value) {
    return value === true || value === 1 || value === '1' || value === 'true';
};
var isLowerCase = function (letter) { return letter !== letter.toUpperCase(); };
var escapeHtml = function (text) {
    return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
};
/** Letters and digits only, to compare titles that are set differently */
var titleKey = function (text) {
    return text
        .toLowerCase()
        .replace(/[\s!-/:-@[-`{-~\u00a0-\u00bf\u2000-\u206f\u3000-\u303f]+/g, '');
};
var FlipHTML5Plugin = /** @class */ (function () {
    function FlipHTML5Plugin() {
        this.id = 'fliphtml5';
        this.name = 'FlipHTML5 (search by link)';
        this.icon = 'src/multi/fliphtml5/icon.png';
        this.site = 'https://online.fliphtml5.com/';
        this.version = '1.0.0';
        this.pluginSettings = {
            books: {
                value: EXAMPLE_BOOK,
                label: 'Links of the books to list, separated by spaces',
                type: 'Text',
            },
        };
    }
    /** Finds "<user>/<book>" in a link or in the code alone */
    FlipHTML5Plugin.prototype.bookPath = function (text) {
        var match = text.match(BOOK_LINK) || text.trim().match(BOOK_CODE);
        return match ? "".concat(match[1], "/").concat(match[2]) : undefined;
    };
    FlipHTML5Plugin.prototype.rememberedBooks = function () {
        return storage_1.storage.get('openedBooks') || [];
    };
    FlipHTML5Plugin.prototype.rememberBook = function (book) {
        var others = this.rememberedBooks().filter(function (b) { return b.path !== book.path; });
        storage_1.storage.set('openedBooks', __spreadArray([book], others, true).slice(0, REMEMBERED_BOOKS));
    };
    FlipHTML5Plugin.prototype.fetchFile = function (path) {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(this.site + path)];
                    case 1:
                        response = _a.sent();
                        if (response.status === 404)
                            return [2 /*return*/, undefined];
                        return [2 /*return*/, (0, pluginError_1.checkResponse)(response).text()];
                }
            });
        });
    };
    FlipHTML5Plugin.prototype.fetchBookPage = function (book) {
        return __awaiter(this, void 0, void 0, function () {
            var html, $, name;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, this.fetchFile("".concat(book, "/"))];
                    case 1:
                        html = _c.sent();
                        $ = (0, cheerio_1.load)(html || '');
                        name = (_a = $('meta[property="og:title"]').attr('content')) === null || _a === void 0 ? void 0 : _a.trim();
                        // Deleted and private books lead to a page of the site without these tags
                        if (!name) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.NotFound, {
                                message: "FlipHTML5 has no public book at ".concat(book, "."),
                            });
                        }
                        return [2 /*return*/, {
                                name: name,
                                summary: (_b = $('meta[property="og:description"]').attr('content')) === null || _b === void 0 ? void 0 : _b.trim(),
                                cover: $('meta[property="og:image"]').attr('content'),
                                firstImage: $('link[rel="preload"][as="image"]').attr('href'),
                            }];
                }
            });
        });
    };
    FlipHTML5Plugin.prototype.fetchConfig = function (book) {
        return __awaiter(this, void 0, void 0, function () {
            var script, config, locked;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, this.fetchFile("".concat(book, "/javascript/config.js"))];
                    case 1:
                        script = (_c.sent()) || '';
                        config = {};
                        try {
                            config = JSON.parse(script.slice(script.indexOf('{'), script.lastIndexOf('}') + 1));
                        }
                        catch (_d) {
                            // Older books have a script here that is not JSON
                        }
                        locked = isOn((_a = config.loadingConfig) === null || _a === void 0 ? void 0 : _a.isEncryptionBook) ||
                            /"?isEncryptionBook"?\s*[:=]\s*"?(?:true|1)\b/.test(script);
                        if (locked) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.AuthRequired, {
                                message: 'This book has a password. Read it in WebView.',
                            });
                        }
                        if (isOn((_b = config.loadingConfig) === null || _b === void 0 ? void 0 : _b.isFakeStopBook)) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.NotFound, {
                                message: 'This book is no longer published.',
                            });
                        }
                        return [2 /*return*/, config];
                }
            });
        });
    };
    /** The strings of the list `textForPages`. They can have raw tabs, so it isn't always JSON. */
    FlipHTML5Plugin.prototype.parsePages = function (script) {
        var pages = [];
        var position = script.indexOf('[', script.indexOf('textForPages'));
        while (position > 0) {
            var next = script.slice(position + 1, position + 40).search(/\S/);
            var start = position + 1 + next;
            if (next < 0 || script[start] !== '"')
                break;
            var end = script.indexOf('"', start + 1);
            while (end > 0) {
                var slashes = 0;
                while (script[end - 1 - slashes] === '\\')
                    slashes++;
                if (slashes % 2 === 0)
                    break;
                end = script.indexOf('"', end + 1);
            }
            if (end < 0)
                break;
            var literal = script
                .slice(start, end + 1)
                .replace(/\r/g, '\\r')
                .replace(/\n/g, '\\n')
                .replace(/\t/g, '\\t')
                // eslint-disable-next-line no-control-regex
                .replace(/[\u0000-\u001f]/g, ' ');
            try {
                pages.push(JSON.parse(literal));
            }
            catch (_a) {
                pages.push('');
            }
            var comma = script.slice(end + 1, end + 40).search(/\S/);
            if (comma < 0 || script[end + 1 + comma] !== ',')
                break;
            position = end + 1 + comma;
        }
        return pages;
    };
    /** The text that the site's reader uses for its search */
    FlipHTML5Plugin.prototype.fetchPages = function (book) {
        return __awaiter(this, void 0, void 0, function () {
            var script, pages;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (!(((_a = this.text) === null || _a === void 0 ? void 0 : _a.book) !== book)) return [3 /*break*/, 2];
                        return [4 /*yield*/, this.fetchFile("".concat(book, "/files/search/search_config.js"))];
                    case 1:
                        script = _b.sent();
                        pages = this.parsePages(script || '');
                        this.text = { book: book, pages: this.withoutRunningTitles(pages) };
                        _b.label = 2;
                    case 2: return [2 /*return*/, this.text.pages];
                }
            });
        });
    };
    /**
     * Lines of a page. New books separate them with line breaks. Old ones have two spaces between
     * lines and more between paragraphs, which become an empty line here. A tab, also with one space
     * after it, is only the gap between two words.
     */
    FlipHTML5Plugin.prototype.lines = function (page) {
        var text = /[\r\n]/.test(page)
            ? page
            : page
                .replace(/\t (?! )/g, '\t')
                .replace(/ {5,}/g, '\n\n')
                .replace(/ {2,4}/g, '\n');
        return text.split(/\r?\n|\r/).map(function (line) { return line.replace(/\s+/g, ' ').trim(); });
    };
    /** Removes page numbers and the lines that many pages begin or end with */
    FlipHTML5Plugin.prototype.withoutRunningTitles = function (pages) {
        var _this = this;
        var key = function (line) { return line.replace(/\d+/g, '#'); };
        var linesOfPages = pages.map(function (page) {
            var lines = _this.lines(page);
            while (lines.length && !lines[0])
                lines.shift();
            while (lines.length && !lines[lines.length - 1])
                lines.pop();
            return lines;
        });
        var count = {};
        linesOfPages.forEach(function (lines) {
            if (!lines.length)
                return;
            var edges = [key(lines[0]), key(lines[lines.length - 1])];
            edges
                .filter(function (edge, i) { return edges.indexOf(edge) === i; })
                .forEach(function (edge) { return (count[edge] = (count[edge] || 0) + 1); });
        });
        var enough = Math.max(4, pages.length * 0.05);
        var lastTitle = {};
        var isRunning = function (line) {
            if (line === undefined)
                return false;
            if (/^[-–—\s]*\d*[-–—\s]*$/.test(line))
                return true;
            if (!(count[key(line)] >= enough))
                return false;
            var title = CHAPTER_TITLE.test(line) && line.match(NUMBERED_TITLE);
            if (!title)
                return true;
            // "Chapter 1" and "Chapter 2" are titles, only the repetition on the next pages is not
            var kind = title[1] || title[2];
            if (lastTitle[kind] === title[0])
                return true;
            lastTitle[kind] = title[0];
            return false;
        };
        return linesOfPages.map(function (lines) {
            while (isRunning(lines[0]))
                lines.shift();
            while (lines.length > 1 && isRunning(lines[lines.length - 1]))
                lines.pop();
            return lines.join('\n');
        });
    };
    FlipHTML5Plugin.prototype.headingsFromOutline = function (outline) {
        var entries = [];
        try {
            entries = typeof outline === 'string' ? JSON.parse(outline) : outline;
        }
        catch (_a) {
            return [];
        }
        var headings = [];
        var add = function (list, parent) {
            return (Array.isArray(list) ? list : []).forEach(function (entry) {
                var name = (entry.caption || '').replace(/\s+/g, ' ').trim();
                var page = Number(entry.page);
                if (name && page > 0) {
                    headings.push({ name: parent ? "".concat(parent, " - ").concat(name) : name, page: page });
                }
                // "I. A Scandal in Bohemia - II.", but "Adventure I" stays as it is below "Contents"
                var isShort = (entry.children || []).some(function (child) { return (child.caption || '').trim().length < 6; });
                add(entry.children, isShort ? name : '');
            });
        };
        add(entries, '');
        return headings;
    };
    /** Looks for the titles of a contents page at the top of the pages after it */
    FlipHTML5Plugin.prototype.headingsFromContents = function (pages) {
        var contents = pages.findIndex(function (page) {
            return page
                .split('\n')
                .slice(0, 3)
                .some(function (line) { return CONTENTS_TITLE.test(line); });
        });
        if (contents < 0)
            return [];
        var titles = pages
            .slice(contents, contents + 3)
            .join('\n')
            .split('\n')
            .map(function (line) { return line.replace(/[\s.·…_]*\d*$/, '') || line; });
        var tops = pages.map(function (page) { return titleKey(page.slice(0, 300)); });
        var headings = [];
        var from = contents + 1;
        var find = function (title) {
            var key = titleKey(title);
            if (key.length < 3)
                return -1;
            return tops.findIndex(function (top, i) { return i >= from && top.startsWith(key); });
        };
        for (var i = 0; i < titles.length; i++) {
            if (!titles[i] || CONTENTS_TITLE.test(titles[i]))
                continue;
            var number = titles[i].match(CHAPTER_NUMBER);
            var name_1 = titles[i];
            var page = find(name_1);
            if (page < 0 && number)
                page = find(number[1]);
            if (page < 0)
                continue;
            // A long title goes on in the next line of the contents
            var longer = "".concat(name_1, " ").concat(titles[i + 1] || '');
            if (titles[i + 1] && find(longer) === page) {
                name_1 = longer;
                i++;
            }
            headings.push({ name: name_1, page: page + 1 });
            from = page + 1;
        }
        return headings;
    };
    FlipHTML5Plugin.prototype.headingsFromTitles = function (pages) {
        var headings = [];
        pages.forEach(function (page, i) {
            var _a = page.split('\n').filter(Boolean), title = _a[0], next = _a[1];
            if (!title || title.length > 80 || !CHAPTER_TITLE.test(title))
                return;
            var isNumberOnly = /^\S+\s*\S{0,5}$/.test(title) || /:$/.test(title);
            var name = isNumberOnly && next && next.length < 60 ? "".concat(title, " ").concat(next) : title;
            headings.push({ name: name, page: i + 1 });
        });
        return headings;
    };
    FlipHTML5Plugin.prototype.chapters = function (book, headings, pageCount) {
        var starts = [];
        headings
            .filter(function (heading) { return heading.page <= pageCount; })
            .sort(function (x, y) { return x.page - y.page; })
            .forEach(function (heading) {
            var previous = starts[starts.length - 1];
            // Several entries can point to one page, then the first one counts. "Contents" doesn't
            // hide a chapter that starts on the same page.
            if (!previous || heading.page > previous.page) {
                starts.push(heading);
            }
            else if (CONTENTS_TITLE.test(previous.name)) {
                previous.name = heading.name;
            }
        });
        if (starts.length > 1) {
            if (starts[0].page > 1)
                starts.unshift({ name: 'Opening pages', page: 1 });
        }
        else {
            starts.length = 0;
            for (var page = 1; page <= pageCount; page += PAGES_PER_CHAPTER) {
                var last = Math.min(page + PAGES_PER_CHAPTER - 1, pageCount);
                starts.push({ name: "Pages ".concat(page, "-").concat(last), page: page });
            }
        }
        return starts.map(function (start, i) {
            var next = starts[i + 1];
            var last = next ? next.page - 1 : pageCount;
            return {
                name: start.name,
                path: "".concat(book, "/#p=").concat(start.page, "-").concat(last),
                chapterNumber: i + 1,
            };
        });
    };
    /** The books from the settings and the ones that were opened before */
    FlipHTML5Plugin.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var opened, links, paths, listed, failure, _i, paths_1, path, _a, name_2, cover, error_1;
            var _this = this;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        opened = this.rememberedBooks();
                        links = String((_b = storage_1.storage.get('books')) !== null && _b !== void 0 ? _b : EXAMPLE_BOOK).split(/[\s,]+/);
                        paths = links
                            .map(function (link) { return _this.bookPath(link); })
                            .filter(function (path, i, all) {
                            return !!path &&
                                all.indexOf(path) === i &&
                                !opened.some(function (book) { return book.path === path; });
                        });
                        listed = [];
                        _i = 0, paths_1 = paths;
                        _c.label = 1;
                    case 1:
                        if (!(_i < paths_1.length)) return [3 /*break*/, 6];
                        path = paths_1[_i];
                        _c.label = 2;
                    case 2:
                        _c.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, this.fetchBookPage(path)];
                    case 3:
                        _a = _c.sent(), name_2 = _a.name, cover = _a.cover;
                        listed.push({ name: name_2, path: path, cover: cover });
                        return [3 /*break*/, 5];
                    case 4:
                        error_1 = _c.sent();
                        failure = error_1;
                        return [3 /*break*/, 5];
                    case 5:
                        _i++;
                        return [3 /*break*/, 1];
                    case 6:
                        if (failure && !listed.length && !opened.length)
                            throw failure;
                        return [2 /*return*/, __spreadArray(__spreadArray([], listed, true), opened, true)];
                }
            });
        });
    };
    FlipHTML5Plugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var path, _a, name_3, cover, words;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        path = this.bookPath(searchTerm);
                        if (!path) return [3 /*break*/, 2];
                        return [4 /*yield*/, this.fetchBookPage(path)];
                    case 1:
                        _a = _b.sent(), name_3 = _a.name, cover = _a.cover;
                        return [2 /*return*/, [{ name: name_3, path: path, cover: cover }]];
                    case 2:
                        words = searchTerm.trim().toLowerCase();
                        return [4 /*yield*/, this.popularNovels(1)];
                    case 3: return [2 /*return*/, (_b.sent()).filter(function (book) {
                            return book.name.toLowerCase().includes(words);
                        })];
                }
            });
        });
    };
    FlipHTML5Plugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, _b, name, summary, cover, config, pages, pageCount, headings;
            var _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0: return [4 /*yield*/, Promise.all([
                            this.fetchBookPage(novelPath),
                            this.fetchConfig(novelPath),
                            this.fetchPages(novelPath),
                        ])];
                    case 1:
                        _a = _d.sent(), _b = _a[0], name = _b.name, summary = _b.summary, cover = _b.cover, config = _a[1], pages = _a[2];
                        pageCount = ((_c = config.meta) === null || _c === void 0 ? void 0 : _c.pageCount) || pages.length;
                        if (!pageCount)
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent);
                        headings = this.headingsFromOutline(config.ols);
                        if (headings.length < 2)
                            headings = this.headingsFromContents(pages);
                        if (headings.length < 2)
                            headings = this.headingsFromTitles(pages);
                        this.rememberBook({ name: name, path: novelPath, cover: cover });
                        return [2 /*return*/, {
                                name: name,
                                path: novelPath,
                                cover: cover,
                                summary: summary === name ? undefined : summary,
                                chapters: this.chapters(novelPath, headings, pageCount),
                            }];
                }
            });
        });
    };
    /** Joins the lines of the printed pages to paragraphs again */
    FlipHTML5Plugin.prototype.paragraphs = function (pages) {
        var lines = pages.join('\n').split('\n');
        var lengths = lines
            .map(function (line) { return line.length; })
            .filter(function (length) { return length > 20; })
            .sort(function (a, b) { return a - b; });
        var fullLine = lengths[Math.floor(lengths.length * 0.8)] || 0;
        // Old books mark the paragraphs, so only the change of the page is unclear there
        var isMarked = lines.filter(function (line) { return !line; }).length * 20 > lines.length - pages.length;
        var paragraphs = [];
        var current = '';
        var previous = '';
        var finish = function () {
            if (current)
                paragraphs.push(current);
            current = '';
        };
        var startsParagraph = function (line, isTop) {
            if (isLowerCase(line[0]))
                return false;
            var isSentenceEnd = /[.!?…:。！？][)\]"'”’」』]*$/.test(previous);
            if (isSentenceEnd && /^["“«「『]/.test(line))
                return true;
            // The title at the top of a chapter can be nearly as long as a line
            var isTitle = previous.length < fullLine * (isTop ? 0.85 : 0.6);
            return isTitle || (isSentenceEnd && previous.length < fullLine * 0.85);
        };
        pages.forEach(function (page, pageIndex) {
            return page.split('\n').forEach(function (line, i) {
                if (!line) {
                    finish();
                    return;
                }
                var isGuess = !isMarked || i === 0;
                var isTop = pageIndex === 0 && i < 4;
                if (current && isGuess && startsParagraph(line, isTop))
                    finish();
                if (/[^\s-]-$/.test(current) && isLowerCase(line[0])) {
                    current = current.slice(0, -1) + line;
                }
                else {
                    current += (current ? ' ' : '') + line;
                }
                previous = line;
            });
        });
        finish();
        return paragraphs;
    };
    /**
     * Books with numbered pictures have them at files/large/<page>. The names of the others are only
     * known to the site's own reader.
     */
    FlipHTML5Plugin.prototype.pictureOfPage = function (book) {
        return __awaiter(this, void 0, void 0, function () {
            var firstImage, numbered;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.fetchBookPage(book)];
                    case 1:
                        firstImage = (_a.sent()).firstImage;
                        numbered = firstImage === null || firstImage === void 0 ? void 0 : firstImage.match(/^(files\/large\/)1(\.\w+)/);
                        if (!numbered)
                            return [2 /*return*/, undefined];
                        return [2 /*return*/, function (page) {
                                return "".concat(_this.site).concat(book, "/").concat(numbered[1]).concat(page).concat(numbered[2]);
                            }];
                }
            });
        });
    };
    FlipHTML5Plugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, book, first, last, pages, html, texts, missing, picture, addText, page, text;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _a = chapterPath.match(/^(.+?)\/#p=(\d+)-(\d+)$/) || [], book = _a[1], first = _a[2], last = _a[3];
                        if (!book)
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.NotFound);
                        return [4 /*yield*/, Promise.all([
                                this.fetchPages(book),
                                this.fetchConfig(book),
                            ])];
                    case 1:
                        pages = (_b.sent())[0];
                        html = [];
                        texts = [];
                        missing = 0;
                        addText = function () {
                            _this.paragraphs(texts).forEach(function (p) { return html.push("<p>".concat(escapeHtml(p), "</p>")); });
                            texts = [];
                        };
                        page = Number(first);
                        _b.label = 2;
                    case 2:
                        if (!(page <= Number(last))) return [3 /*break*/, 6];
                        text = pages[page - 1];
                        if (text) {
                            texts.push(text);
                            return [3 /*break*/, 5];
                        }
                        if (!(!picture && !missing)) return [3 /*break*/, 4];
                        return [4 /*yield*/, this.pictureOfPage(book)];
                    case 3:
                        picture = _b.sent();
                        _b.label = 4;
                    case 4:
                        if (!picture) {
                            missing++;
                            return [3 /*break*/, 5];
                        }
                        addText();
                        html.push("<img src=\"".concat(picture(page), "\" alt=\"Page ").concat(page, "\">"));
                        _b.label = 5;
                    case 5:
                        page++;
                        return [3 /*break*/, 2];
                    case 6:
                        addText();
                        if (!html.length) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, {
                                message: 'These pages are pictures without text. Read them in WebView.',
                            });
                        }
                        if (missing) {
                            html.push("<p><em>Pages without text, only shown in WebView: ".concat(missing, "</em></p>"));
                        }
                        return [2 /*return*/, html.join('\n')];
                }
            });
        });
    };
    FlipHTML5Plugin.prototype.resolveUrl = function (path) {
        var _a = path.split('/#p='), book = _a[0], pages = _a[1];
        // The site's reader opens the page after "#p="
        return "".concat(this.site).concat(book, "/") + (pages ? "#p=".concat(parseInt(pages, 10)) : '');
    };
    return FlipHTML5Plugin;
}());
exports.default = new FlipHTML5Plugin();
