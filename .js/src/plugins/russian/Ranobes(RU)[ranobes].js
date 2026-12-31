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
exports.RanobesPlugin = void 0;
var htmlparser2_1 = require("htmlparser2");
var cheerio_1 = require("cheerio");
var fetch_1 = require("@libs/fetch");
var novelStatus_1 = require("@libs/novelStatus");
var SITE_PAGE_SIZE = 25;
var RanobesPlugin = /** @class */ (function () {
    function RanobesPlugin(metadata) {
        var _this = this;
        this.parseDate = function (date) {
            var now = new Date();
            if (!date)
                return now.toISOString();
            if (_this.id === 'ranobes-ru') {
                if (date.includes(' в '))
                    return date.replace(' в ', ' г., ');
                var _a = date.split(', '), when = _a[0], time = _a[1];
                if (!time)
                    return now.toISOString();
                var _b = time.split(':'), h = _b[0], m = _b[1];
                switch (when) {
                    case 'Сегодня':
                        now.setHours(parseInt(h, 10));
                        now.setMinutes(parseInt(m, 10));
                        break;
                    case 'Вчера':
                        now.setDate(now.getDate() - 1);
                        now.setHours(parseInt(h, 10));
                        now.setMinutes(parseInt(m, 10));
                        break;
                    default:
                        return now.toISOString();
                }
            }
            else {
                var _c = date.split(' '), num = _c[0], xz = _c[1], ago = _c[2];
                if (ago !== 'ago')
                    return now.toISOString();
                switch (xz) {
                    case 'minutes':
                        now.setMinutes(parseInt(num, 10));
                        break;
                    case 'hour':
                    case 'hours':
                        now.setHours(parseInt(num, 10));
                        break;
                    case 'day':
                    case 'days':
                        now.setDate(now.getDate() - parseInt(num, 10));
                        break;
                    case 'month':
                    case 'months':
                        now.setMonth(now.getMonth() - parseInt(num, 10));
                        break;
                    case 'year':
                    case 'years':
                        now.setFullYear(now.getFullYear() - parseInt(num, 10));
                        break;
                    default:
                        return now.toISOString();
                }
            }
            return now.toISOString();
        };
        this.tocCache = {};
        this.id = metadata.id;
        this.name = metadata.sourceName;
        this.icon = 'multisrc/ranobes/ranobes/icon.png';
        this.site = metadata.sourceSite;
        this.version = '2.0.5';
        this.options = metadata.options;
    }
    RanobesPlugin.prototype.safeFecth = function (url, init) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.fetchPage(url, init)];
                    case 1: return [2 /*return*/, (_a.sent()).html];
                }
            });
        });
    };
    RanobesPlugin.prototype.fetchPage = function (url, init, emptyOn404) {
        return __awaiter(this, void 0, void 0, function () {
            var r, data, title;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url, init)];
                    case 1:
                        r = _c.sent();
                        if (r.status === 404 && emptyOn404)
                            return [2 /*return*/, { html: '', url: url }];
                        if (!r.ok)
                            throw new Error('Could not reach site (' + r.status + ') try to open in webview.');
                        return [4 /*yield*/, r.text()];
                    case 2:
                        data = _c.sent();
                        title = (_b = (_a = data.match(/<title>(.*?)<\/title>/)) === null || _a === void 0 ? void 0 : _a[1]) === null || _b === void 0 ? void 0 : _b.trim();
                        if (title &&
                            (title == 'Bot Verification' ||
                                title == 'You are being redirected...' ||
                                title == 'Un instant...' ||
                                title == 'One moment...' ||
                                title == 'Just a moment...' ||
                                title == 'Redirecting...'))
                            throw new Error('Captcha error, please open in webview');
                        return [2 /*return*/, { html: data, url: r.url || url }];
                }
            });
        });
    };
    RanobesPlugin.prototype.parseNovels = function (html, pageUrl) {
        var _this = this;
        if (pageUrl === void 0) { pageUrl = this.site; }
        var $ = (0, cheerio_1.load)(html);
        var novels = [];
        var sourceHost = new URL(this.site).host;
        var resolveLink = function (value) {
            var link = value === null || value === void 0 ? void 0 : value.trim();
            if (!link || /^[?#]/.test(link))
                return;
            try {
                var url = new URL(link, pageUrl);
                if (url.username || url.password)
                    return;
                if (url.protocol === 'https:' || url.protocol === 'http:')
                    return url;
            }
            catch (_a) {
                return;
            }
        };
        $('.short-cont').each(function (_, card) {
            var findInCard = function (selector) {
                return $(card)
                    .find(selector)
                    .filter(function (_, element) { return $(element).closest('.short-cont')[0] === card; });
            };
            var title = findInCard('h2.title a[href]').first();
            var name = title.text().trim();
            var href = title.attr('href');
            var link = resolveLink(href);
            if (!name || (link === null || link === void 0 ? void 0 : link.host) !== sourceHost || link.pathname === '/')
                return;
            // The library keys older entries by the exact path from the title link.
            var path = (href === null || href === void 0 ? void 0 : href.startsWith(_this.site + '/'))
                ? href.slice(_this.site.length)
                : link.href.slice(link.origin.length);
            var novel = {
                name: name,
                path: path,
            };
            findInCard('figure img').each(function (_, image) {
                var cover = resolveLink($(image).attr('data-src')) ||
                    resolveLink($(image).attr('src'));
                if (!cover)
                    return;
                novel.cover = cover.href;
                return false;
            });
            if (!novel.cover) {
                findInCard('figure[style]').each(function (_, figure) {
                    var _a, _b, _c;
                    var image = (_a = $(figure)
                        .attr('style')) === null || _a === void 0 ? void 0 : _a.match(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/i);
                    var cover = resolveLink((_c = (_b = image === null || image === void 0 ? void 0 : image[1]) !== null && _b !== void 0 ? _b : image === null || image === void 0 ? void 0 : image[2]) !== null && _c !== void 0 ? _c : image === null || image === void 0 ? void 0 : image[3]);
                    if (!cover)
                        return;
                    novel.cover = cover.href;
                    return false;
                });
            }
            novels.push(novel);
        });
        return novels;
    };
    RanobesPlugin.prototype.parseChapters = function (data) {
        var _this = this;
        var chapter = [];
        data.chapters.map(function (item) {
            chapter.push({
                name: item.title,
                releaseTime: new Date(item.date).toISOString(),
                path: item.link.slice(_this.site.length),
            });
        });
        return chapter.reverse();
    };
    RanobesPlugin.prototype.popularNovels = function (page) {
        return __awaiter(this, void 0, void 0, function () {
            var link, _a, html, url;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        link = "".concat(this.site, "/").concat(this.options.path, "/page/").concat(page, "/");
                        return [4 /*yield*/, this.fetchPage(link)];
                    case 1:
                        _a = _b.sent(), html = _a.html, url = _a.url;
                        return [2 /*return*/, this.parseNovels(html, url)];
                }
            });
        });
    };
    RanobesPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var baseUrl, html, novel, isCover, isAuthor, isSummary, isDescription, isStyle, isStatus, isStatusText, isGenres, isGenresText, isMaxChapters, isChapter, isChapterTitle, isChapterDate, genreArray, chapters, tempchapter, maxChapters, fixDate, parser, toc, _a;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        baseUrl = this.site;
                        return [4 /*yield*/, this.safeFecth(baseUrl + novelPath)];
                    case 1:
                        html = _c.sent();
                        novel = {
                            path: novelPath,
                            name: '',
                            summary: '',
                            chapters: [],
                            totalPages: 1,
                        };
                        isCover = false;
                        isAuthor = false;
                        isSummary = false;
                        isDescription = false;
                        isStyle = false;
                        isStatus = false;
                        isStatusText = false;
                        isGenres = false;
                        isGenresText = false;
                        isMaxChapters = false;
                        isChapter = false;
                        isChapterTitle = false;
                        isChapterDate = false;
                        genreArray = [];
                        chapters = [];
                        tempchapter = {};
                        maxChapters = 0;
                        fixDate = this.parseDate;
                        parser = new htmlparser2_1.Parser({
                            onopentag: function (name, attribs) {
                                var _a, _b;
                                if (attribs['class'] === 'poster') {
                                    isCover = true;
                                }
                                if (isCover && name === 'img') {
                                    novel.name = attribs['alt'];
                                    novel.cover = baseUrl + attribs['src'];
                                }
                                if ((name === 'div' &&
                                    attribs['class'] === 'moreless cont-text showcont-h') ||
                                    (attribs['class'] === 'cont-text showcont-h' &&
                                        attribs['itemprop'] === 'description')) {
                                    isSummary = true;
                                }
                                // newer markup: the first cont-text block inside .r-desription
                                if (name === 'div' && ((_a = attribs['class']) === null || _a === void 0 ? void 0 : _a.includes('r-desription'))) {
                                    isDescription = true;
                                }
                                if (isDescription &&
                                    name === 'div' &&
                                    ((_b = attribs['class']) === null || _b === void 0 ? void 0 : _b.startsWith('cont-text'))) {
                                    isSummary = true;
                                    isDescription = false;
                                }
                                if (name === 'style') {
                                    isStyle = true;
                                }
                                if (name === 'li' &&
                                    attribs['title'] &&
                                    (attribs['title'].includes('Original status') ||
                                        attribs['title'].includes('Статус оригинала'))) {
                                    isStatus = true;
                                }
                                if (name === 'a' && attribs['rel'] === 'chapter') {
                                    isChapter = true;
                                    tempchapter.path = attribs['href'].replace(baseUrl, '');
                                }
                                if (isChapter &&
                                    name === 'span' &&
                                    attribs['class'] === 'title ellipses') {
                                    isChapterTitle = true;
                                }
                                if (isChapter && name === 'span' && attribs['class'] === 'grey') {
                                    isChapterDate = true;
                                }
                                if (name === 'li' &&
                                    (attribs['title'] ==
                                        'Glossary + illustrations + division of chapters, etc.' ||
                                        attribs['title'] ===
                                            'Глоссарий + иллюстраций + разделение глав и т.д.')) {
                                    isMaxChapters = true;
                                }
                            },
                            onopentagname: function (name) {
                                if (isSummary && name === 'br') {
                                    novel.summary += '\n';
                                }
                                if (isStatus && name === 'a') {
                                    isStatusText = true;
                                }
                                if (isGenres && name === 'a') {
                                    isGenresText = true;
                                }
                            },
                            onattribute: function (name, value) {
                                if (name === 'itemprop' && value === 'creator') {
                                    isAuthor = true;
                                }
                                if (name === 'id' && value === 'mc-fs-genre') {
                                    isGenres = true;
                                }
                            },
                            ontext: function (data) {
                                if (isAuthor) {
                                    novel.author = data;
                                }
                                if (isSummary && !isStyle) {
                                    novel.summary += data;
                                }
                                if (isStatusText) {
                                    novel.status =
                                        data === 'Ongoing' || data == 'В процессе'
                                            ? novelStatus_1.NovelStatus.Ongoing
                                            : novelStatus_1.NovelStatus.Completed;
                                }
                                if (isGenresText) {
                                    genreArray.push(data);
                                }
                                if (isMaxChapters) {
                                    var isNumber = data.replace(/\D/g, '');
                                    if (isNumber) {
                                        maxChapters = parseInt(isNumber, 10);
                                    }
                                }
                                if (isChapter) {
                                    if (isChapterTitle)
                                        tempchapter.name = data.trim();
                                    if (isChapterDate)
                                        tempchapter.releaseTime = fixDate(data.trim());
                                }
                            },
                            onclosetag: function (name) {
                                if (name === 'a') {
                                    isCover = false;
                                    isAuthor = false;
                                    isStatusText = false;
                                    isGenresText = false;
                                    isStatus = false;
                                }
                                if (name === 'style') {
                                    isStyle = false;
                                }
                                if (name === 'p' && isSummary) {
                                    novel.summary += '\n\n';
                                }
                                if (name === 'div') {
                                    isSummary = false;
                                    isGenres = false;
                                }
                                if (name === 'li') {
                                    isMaxChapters = false;
                                }
                                if (name === 'a') {
                                    isChapter = false;
                                    if (tempchapter.name) {
                                        chapters.push(__assign(__assign({}, tempchapter), { page: '1' }));
                                        tempchapter = {};
                                    }
                                }
                                if (name === 'span') {
                                    if (isChapterTitle)
                                        isChapterTitle = false;
                                    if (isChapterDate)
                                        isChapterDate = false;
                                }
                            },
                        });
                        parser.write(html);
                        parser.end();
                        novel.summary = (_b = novel.summary) === null || _b === void 0 ? void 0 : _b.replace(/[ \t]*\n[ \t]*/g, '\n').replace(/[ \t]{2,}/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
                        novel.genres = genreArray.join(', ');
                        novel.totalPages = Math.ceil((maxChapters || 1) / 25);
                        return [4 /*yield*/, this.getToc(novelPath, html)];
                    case 2:
                        toc = _c.sent();
                        novel.totalPages = Math.max(Math.ceil(toc.total / toc.pageSize), 1);
                        novel.latestChapter = toc.newest[0];
                        _a = novel;
                        return [4 /*yield*/, this.getAppPage(toc, 1)];
                    case 3:
                        _a.chapters = (_c.sent()).map(function (chapter) { return (__assign(__assign({}, chapter), { page: '1' })); });
                        if (!novel.chapters.length && chapters.length) {
                            novel.chapters = chapters.reverse();
                        }
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    RanobesPlugin.prototype.parsePage = function (novelPath, page) {
        return __awaiter(this, void 0, void 0, function () {
            var cached, toc, _a;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        cached = this.tocCache[novelPath];
                        if (!cached) return [3 /*break*/, 2];
                        return [4 /*yield*/, this.refreshToc(cached)];
                    case 1:
                        _a = _c.sent();
                        return [3 /*break*/, 4];
                    case 2: return [4 /*yield*/, this.getToc(novelPath)];
                    case 3:
                        _a = _c.sent();
                        _c.label = 4;
                    case 4:
                        toc = _a;
                        _b = {};
                        return [4 /*yield*/, this.getAppPage(toc, parseInt(page, 10) || 1)];
                    case 5: return [2 /*return*/, (_b.chapters = _c.sent(), _b)];
                }
            });
        });
    };
    // The site's table of contents is newest first, so every new chapter
    // shifts all its pages. Chapters are placed by their index counted from
    // the first chapter, which does not change when new ones are published:
    // app page k shows indexes [size * (k - 1), size * k).
    RanobesPlugin.prototype.getAppPage = function (toc, page) {
        return __awaiter(this, void 0, void 0, function () {
            var size, from, to, newestCount, sitePageForPosition, firstSitePage, lastSitePage, result, _loop_1, this_1, sitePage;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        size = toc.pageSize;
                        from = size * (page - 1);
                        to = Math.min(toc.total, size * page) - 1;
                        if (from > to)
                            return [2 /*return*/, []];
                        newestCount = toc.newest.length;
                        if (!newestCount) {
                            throw new Error('No chapters on newest directory page');
                        }
                        sitePageForPosition = function (position) {
                            return position < newestCount
                                ? 1
                                : 2 + Math.floor((position - newestCount) / size);
                        };
                        firstSitePage = sitePageForPosition(toc.total - 1 - to);
                        lastSitePage = sitePageForPosition(toc.total - 1 - from);
                        result = [];
                        _loop_1 = function (sitePage) {
                            var list, _b;
                            return __generator(this, function (_c) {
                                switch (_c.label) {
                                    case 0:
                                        if (!(sitePage === 1)) return [3 /*break*/, 1];
                                        _b = toc.newest;
                                        return [3 /*break*/, 3];
                                    case 1: return [4 /*yield*/, this_1.fetchChapterList(toc.chaptersPath, sitePage)];
                                    case 2:
                                        _b = (_c.sent()).chapters;
                                        _c.label = 3;
                                    case 3:
                                        list = _b;
                                        list.forEach(function (chapter, position) {
                                            var siteOffset = sitePage === 1 ? 0 : newestCount + size * (sitePage - 2);
                                            var index = toc.total - 1 - (siteOffset + position);
                                            if (index >= from && index <= to)
                                                result[index - from] = chapter;
                                        });
                                        return [2 /*return*/];
                                }
                            });
                        };
                        this_1 = this;
                        sitePage = firstSitePage;
                        _a.label = 1;
                    case 1:
                        if (!(sitePage <= lastSitePage)) return [3 /*break*/, 4];
                        return [5 /*yield**/, _loop_1(sitePage)];
                    case 2:
                        _a.sent();
                        _a.label = 3;
                    case 3:
                        sitePage++;
                        return [3 /*break*/, 1];
                    case 4:
                        if (result.length !== to - from + 1 ||
                            Array.from({ length: to - from + 1 }, function (_, index) { return result[index]; }).some(function (chapter) { return !chapter; })) {
                            throw new Error('Incomplete Ranobes chapter page');
                        }
                        return [2 /*return*/, result];
                }
            });
        });
    };
    // re-reads the newest page and counts the chapters published since
    RanobesPlugin.prototype.refreshToc = function (toc) {
        return __awaiter(this, void 0, void 0, function () {
            var newest, added;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.fetchChapterList(toc.chaptersPath, 1)];
                    case 1:
                        newest = (_a.sent()).chapters;
                        added = newest.findIndex(function (chapter) { var _a; return chapter.path === ((_a = toc.newest[0]) === null || _a === void 0 ? void 0 : _a.path); });
                        if (added < 0)
                            return [2 /*return*/, this.buildToc(toc.novelPath, toc.chaptersPath)];
                        toc.total += added;
                        toc.newest = newest;
                        return [2 /*return*/, toc];
                }
            });
        });
    };
    RanobesPlugin.prototype.getToc = function (novelPath, novelHtml) {
        return __awaiter(this, void 0, void 0, function () {
            var html, _a, pagePath, chaptersPath;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        if (!(novelHtml !== null && novelHtml !== void 0)) return [3 /*break*/, 1];
                        _a = novelHtml;
                        return [3 /*break*/, 3];
                    case 1: return [4 /*yield*/, this.safeFecth(this.site + novelPath)];
                    case 2:
                        _a = (_c.sent());
                        _c.label = 3;
                    case 3:
                        html = _a;
                        pagePath = this.id == 'ranobes'
                            ? novelPath.split('-')[0]
                            : '/' + novelPath.split('-').slice(1).join('-').split('.')[0];
                        chaptersPath = ((_b = html.match(/\/chapters\/[^"'/?#]+\/(?=["'])/)) === null || _b === void 0 ? void 0 : _b[0].slice(0, -1)) ||
                            '/chapters' + pagePath.replace(this.options.path + '/', '');
                        return [2 /*return*/, this.buildToc(novelPath, chaptersPath)];
                }
            });
        });
    };
    RanobesPlugin.prototype.buildToc = function (novelPath, chaptersPath) {
        return __awaiter(this, void 0, void 0, function () {
            var first, pageSize, total, lastPageCount, _a, toc;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, this.fetchChapterList(chaptersPath, 1)];
                    case 1:
                        first = _b.sent();
                        pageSize = SITE_PAGE_SIZE;
                        total = first.totalCount;
                        if (!(total === undefined)) return [3 /*break*/, 5];
                        if (!(first.pagesCount > 1)) return [3 /*break*/, 3];
                        return [4 /*yield*/, this.fetchChapterList(chaptersPath, first.pagesCount)];
                    case 2:
                        _a = (_b.sent())
                            .chapters.length;
                        return [3 /*break*/, 4];
                    case 3:
                        _a = first.chapters.length;
                        _b.label = 4;
                    case 4:
                        lastPageCount = _a;
                        total =
                            first.pagesCount > 1
                                ? first.chapters.length +
                                    Math.max(0, first.pagesCount - 2) * SITE_PAGE_SIZE +
                                    lastPageCount
                                : first.chapters.length;
                        _b.label = 5;
                    case 5:
                        toc = {
                            novelPath: novelPath,
                            chaptersPath: chaptersPath,
                            pageSize: pageSize,
                            total: total,
                            newest: first.chapters,
                        };
                        this.tocCache[novelPath] = toc;
                        return [2 /*return*/, toc];
                }
            });
        });
    };
    // chapters of one site page, newest first
    RanobesPlugin.prototype.fetchChapterList = function (chaptersPath, sitePage) {
        return __awaiter(this, void 0, void 0, function () {
            var pageBody, baseUrl, isScript, isChapter, isChapterInfo, isChapterDate, chapters, tempchapter, fixDate, dataJson, embeddedJson, parser, pageLinks, pagesCount, reportedTotal, totalCount;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, this.safeFecth(this.site + chaptersPath + '/page/' + sitePage)];
                    case 1:
                        pageBody = _b.sent();
                        baseUrl = this.site;
                        isScript = false;
                        isChapter = false;
                        isChapterInfo = false;
                        isChapterDate = false;
                        chapters = [];
                        tempchapter = {};
                        fixDate = this.parseDate;
                        dataJson = { chapters: [] };
                        embeddedJson = (0, cheerio_1.load)(pageBody)('#chapters-data').text().trim();
                        if (embeddedJson) {
                            dataJson = JSON.parse(embeddedJson);
                        }
                        parser = new htmlparser2_1.Parser({
                            onopentag: function (name, attribs) {
                                if (name === 'div' && attribs['class'] === 'cat_block cat_line') {
                                    isChapter = true;
                                }
                                if (isChapter && name === 'a' && attribs['title'] && attribs['href']) {
                                    tempchapter.name = attribs['title'];
                                    tempchapter.path = attribs['href'].replace(baseUrl, '');
                                }
                                if (name === 'span' && attribs['class'] === 'grey small') {
                                    isChapterInfo = true;
                                }
                                if (name === 'small' && isChapterInfo) {
                                    isChapterDate = true;
                                }
                            },
                            ontext: function (data) {
                                if (isChapterDate)
                                    tempchapter.releaseTime = fixDate(data.trim());
                                if (isScript && !embeddedJson) {
                                    if (data.includes('window.__DATA__ =')) {
                                        dataJson = JSON.parse(data.replace('window.__DATA__ =', ''));
                                    }
                                }
                            },
                            onclosetag: function (name) {
                                if (name === 'a' && tempchapter.name) {
                                    chapters.push(tempchapter);
                                    tempchapter = {};
                                }
                                if (name === 'div') {
                                    isChapter = false;
                                }
                                if (name === 'span') {
                                    isChapterInfo = false;
                                }
                                if (name === 'small') {
                                    isChapterDate = false;
                                }
                                if (name === 'main') {
                                    isScript = true;
                                }
                                if (name === 'script') {
                                    isScript = false;
                                }
                            },
                        });
                        parser.write(pageBody);
                        parser.end();
                        if ((_a = dataJson.chapters) === null || _a === void 0 ? void 0 : _a.length) {
                            // parseChapters returns oldest first
                            chapters = this.parseChapters(dataJson).reverse();
                        }
                        pageLinks = pageBody
                            .split(chaptersPath + '/page/')
                            .slice(1)
                            .map(function (rest) { return parseInt(rest, 10) || 1; });
                        pagesCount = Math.max.apply(Math, __spreadArray([Number(dataJson.pages_count) || 1,
                            sitePage], pageLinks, false));
                        reportedTotal = Number(dataJson.count_all);
                        totalCount = Number.isSafeInteger(reportedTotal) && reportedTotal > 0
                            ? reportedTotal
                            : undefined;
                        return [2 /*return*/, { chapters: chapters, pagesCount: pagesCount, totalCount: totalCount }];
                }
            });
        });
    };
    RanobesPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var html, $, content;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, this.safeFecth(this.site + chapterPath)];
                    case 1:
                        html = _b.sent();
                        $ = (0, cheerio_1.load)(html);
                        content = $('#arrticle');
                        content.find('script, style, ins, [id^="bg-ssp"]').remove();
                        return [2 /*return*/, ((_a = content.html()) === null || _a === void 0 ? void 0 : _a.trim()) || ''];
                }
            });
        });
    };
    RanobesPlugin.prototype.searchNovels = function (searchTerm, page) {
        return __awaiter(this, void 0, void 0, function () {
            var result, link;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (!(this.id === 'ranobes-ru')) return [3 /*break*/, 2];
                        return [4 /*yield*/, this.fetchPage(this.site + '/index.php?do=search', {
                                headers: {
                                    'Content-Type': 'application/x-www-form-urlencoded',
                                    Referer: this.site + '/',
                                },
                                method: 'POST',
                                body: new URLSearchParams({
                                    do: 'search',
                                    subaction: 'search',
                                    search_start: page.toString(),
                                    story: searchTerm,
                                }).toString(),
                            })];
                    case 1:
                        result = _a.sent();
                        return [3 /*break*/, 4];
                    case 2:
                        link = "".concat(this.site, "/search/").concat(searchTerm, "/page/").concat(page);
                        return [4 /*yield*/, this.fetchPage(link, undefined, true)];
                    case 3:
                        // the English site answers 404 when nothing is found
                        result = _a.sent();
                        _a.label = 4;
                    case 4: return [2 /*return*/, this.parseNovels(result.html, result.url)];
                }
            });
        });
    };
    return RanobesPlugin;
}());
exports.RanobesPlugin = RanobesPlugin;
var plugin = new RanobesPlugin({ "id": "ranobes-ru", "sourceSite": "https://ranobes.com", "sourceName": "Ranobes (RU)", "options": { "lang": "Russian", "path": "ranobe" } });
exports.default = plugin;
