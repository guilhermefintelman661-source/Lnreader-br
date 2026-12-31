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
var filterInputs_1 = require("@libs/filterInputs");
var novelStatus_1 = require("@libs/novelStatus");
function decodeCover(image) {
    if (!image)
        return undefined;
    if (image.startsWith('http://') || image.startsWith('https://'))
        return image;
    try {
        var decoded = typeof atob === 'function'
            ? atob(image)
            : typeof Buffer !== 'undefined'
                ? Buffer.from(image, 'base64').toString('utf-8')
                : image;
        if (decoded.startsWith('http'))
            return decoded;
    }
    catch (_a) {
        // Ignore base64 decoding failure
    }
    return undefined;
}
function parseDate(dateStr) {
    if (!dateStr)
        return null;
    var d = new Date(dateStr);
    return isNaN(d.getTime()) ? null : d.toISOString();
}
function formatNovelPath(slug) {
    var clean = slug.trim().replace(/^(omniportal|novel)\//i, '');
    var omniMatch = clean.match(/^([a-zA-Z0-9]+)[-\/\s]+([0-9]+)$/);
    if (omniMatch) {
        return "omniportal/".concat(omniMatch[1].toLowerCase(), "/").concat(omniMatch[2]);
    }
    return "novel/".concat(clean);
}
function pathToSlug(novelPath) {
    var clean = decodeURIComponent(novelPath.trim());
    clean = clean.replace(/^(https?:\/\/)?([^\/]+\.)?fictionzone\.net\/?/i, '');
    clean = clean.replace(/^\/+/, '').split(/[?#]/)[0].replace(/\/+$/, '');
    clean = clean.replace(/^(omniportal|novel)\//i, '');
    var omniMatch = clean.match(/^([a-zA-Z0-9]+)[\/\-\s]+([0-9]+)$/);
    if (omniMatch) {
        return "".concat(omniMatch[1].toLowerCase(), "-").concat(omniMatch[2]);
    }
    if (/^[0-9]{8,}$/.test(clean)) {
        return "fq-".concat(clean);
    }
    return clean;
}
function getFanqieNovelMeta(bookId) {
    return __awaiter(this, void 0, void 0, function () {
        var res, raw, titleMatch, title, descMatch, summary, imgMatch, cover, authorMatch, author, _a;
        return __generator(this, function (_b) {
            switch (_b.label) {
                case 0:
                    _b.trys.push([0, 3, , 4]);
                    return [4 /*yield*/, (0, fetch_1.fetchApi)("https://fanqienovel.com/page/".concat(bookId))];
                case 1:
                    res = _b.sent();
                    if (!res.ok)
                        return [2 /*return*/, null];
                    return [4 /*yield*/, res.text()];
                case 2:
                    raw = _b.sent();
                    titleMatch = raw.match(/<title>([^<]+)<\/title>/);
                    title = titleMatch
                        ? titleMatch[1].replace(/完整版.*$/, '').trim()
                        : "Novel ".concat(bookId);
                    title = title.replace(/_.*$/, '').trim();
                    descMatch = raw.match(/"description":"([^"]+)"/);
                    summary = descMatch
                        ? descMatch[1]
                            .replace(/\\n/g, '\n')
                            .replace(/番茄小说提供.*?精彩小说尽在番茄小说网。/, '')
                            .trim()
                        : '';
                    imgMatch = raw.match(/"images":\["([^"]+)"\]/);
                    cover = imgMatch ? imgMatch[1].replace(/\\u002F/g, '/') : '';
                    authorMatch = raw.match(/"authorName":"([^"]+)"/);
                    author = authorMatch ? authorMatch[1].trim() : '';
                    return [2 /*return*/, { title: title, summary: summary, cover: cover, author: author }];
                case 3:
                    _a = _b.sent();
                    return [2 /*return*/, null];
                case 4: return [2 /*return*/];
            }
        });
    });
}
function getFanqieChapters(bookId, novelPath) {
    return __awaiter(this, void 0, void 0, function () {
        var res, json, volumes, chapters, order, _i, volumes_1, vol, _a, vol_1, item, chNumber, rawTitle, cleanTitle, name_1, releaseTime, _b;
        var _c;
        return __generator(this, function (_d) {
            switch (_d.label) {
                case 0:
                    _d.trys.push([0, 3, , 4]);
                    return [4 /*yield*/, (0, fetch_1.fetchApi)("https://fanqienovel.com/api/reader/directory/detail?bookId=".concat(bookId))];
                case 1:
                    res = _d.sent();
                    if (!res.ok)
                        return [2 /*return*/, []];
                    return [4 /*yield*/, res.json()];
                case 2:
                    json = (_d.sent());
                    volumes = ((_c = json === null || json === void 0 ? void 0 : json.data) === null || _c === void 0 ? void 0 : _c.chapterListWithVolume) || [];
                    chapters = [];
                    order = 1;
                    for (_i = 0, volumes_1 = volumes; _i < volumes_1.length; _i++) {
                        vol = volumes_1[_i];
                        if (!Array.isArray(vol))
                            continue;
                        for (_a = 0, vol_1 = vol; _a < vol_1.length; _a++) {
                            item = vol_1[_a];
                            if (!(item === null || item === void 0 ? void 0 : item.itemId))
                                continue;
                            chNumber = item.realChapterOrder
                                ? parseInt(item.realChapterOrder, 10) || order++
                                : order++;
                            rawTitle = item.title ? item.title.trim() : '';
                            cleanTitle = rawTitle.replace(/^第\s*[0-9一二三四五六七八九十百千万]+\s*章\s*/, '');
                            name_1 = cleanTitle
                                ? "Chapter ".concat(chNumber, ": ").concat(cleanTitle)
                                : "Chapter ".concat(chNumber);
                            releaseTime = item.firstPassTime
                                ? new Date(parseInt(item.firstPassTime, 10) * 1000).toISOString()
                                : null;
                            chapters.push({
                                name: name_1,
                                chapterNumber: chNumber,
                                releaseTime: releaseTime,
                                path: "".concat(novelPath, "/").concat(item.itemId, "|/omniportal/chapters/content?source_id=fq&source_key=").concat(bookId, "&chapter_id=").concat(item.itemId, "&translate=en&engine=google-trans"),
                            });
                        }
                    }
                    return [2 /*return*/, chapters];
                case 3:
                    _b = _d.sent();
                    return [2 /*return*/, []];
                case 4: return [2 /*return*/];
            }
        });
    });
}
var FictionZonePlugin = /** @class */ (function () {
    function FictionZonePlugin() {
        var _this = this;
        this.id = 'fictionzone';
        this.name = 'Fiction Zone';
        this.icon = 'src/en/fictionzone/icon.png';
        this.site = 'https://fictionzone.net';
        this.version = '1.1.1';
        this.filters = {
            sort: {
                label: 'Sort By',
                value: 'bookmark_count',
                options: [
                    { label: 'Most Bookmarked', value: 'bookmark_count' },
                    { label: 'Latest', value: 'created_at' },
                    { label: 'Rating', value: 'rating' },
                    { label: 'Views', value: 'views_all' },
                    { label: 'Chapter Count', value: 'chapter_count' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            status: {
                label: 'Status',
                value: 'all',
                options: [
                    { label: 'All', value: 'all' },
                    { label: 'Ongoing', value: '1' },
                    { label: 'Completed', value: '2' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            genres: {
                label: 'Genres',
                value: [],
                options: [
                    { label: 'Fan-Fiction', value: '3' },
                    { label: 'Fantasy', value: '1' },
                    { label: 'Romance', value: '8' },
                    { label: 'Sci-Fi', value: '6' },
                    { label: 'Urban', value: '2' },
                    { label: 'Virtual Reality', value: '7' },
                ],
                type: filterInputs_1.FilterTypes.CheckboxGroup,
            },
        };
        this.resolveUrl = function (path) {
            var clean = path.split('|')[0].trim();
            clean = clean.replace(/^(https?:\/\/)?([^\/]+\.)?fictionzone\.net\/?/i, '');
            clean = clean.replace(/^\/+/, '');
            clean = clean.replace(/^omniportal\/([a-zA-Z0-9]+)[-\s]+([0-9]+)(.*)$/i, 'omniportal/$1/$2$3');
            return "".concat(_this.site, "/").concat(clean);
        };
    }
    FictionZonePlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var params;
            var _c, _d, _e;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        params = new URLSearchParams({
                            page: pageNo.toString(),
                            page_size: '20',
                            sort_by: showLatestNovels
                                ? 'created_at'
                                : ((_c = filters === null || filters === void 0 ? void 0 : filters.sort) === null || _c === void 0 ? void 0 : _c.value) || 'bookmark_count',
                            sort_order: 'desc',
                            include_genres: 'true',
                        });
                        if (((_d = filters === null || filters === void 0 ? void 0 : filters.status) === null || _d === void 0 ? void 0 : _d.value) && filters.status.value !== 'all') {
                            params.append('status', filters.status.value);
                        }
                        if (Array.isArray((_e = filters === null || filters === void 0 ? void 0 : filters.genres) === null || _e === void 0 ? void 0 : _e.value) &&
                            filters.genres.value.length > 0) {
                            filters.genres.value.forEach(function (g) { return params.append('genres', g); });
                        }
                        return [4 /*yield*/, this.getPage("/platform/browse?".concat(params.toString()))];
                    case 1: return [2 /*return*/, _f.sent()];
                }
            });
        });
    };
    FictionZonePlugin.prototype.getData = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var cleanUrl, res, data;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        cleanUrl = url.replace(/^(https?:\/\/)?([^\/]+\.)?fictionzone\.net/i, '');
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(this.site + '/api/__api_party/fictionzone', {
                                method: 'POST',
                                headers: {
                                    'Content-Type': 'application/json',
                                    'Accept': 'application/json',
                                },
                                body: JSON.stringify({
                                    path: cleanUrl,
                                    headers: [
                                        ['content-type', 'application/json'],
                                        ['x-request-time', new Date().toISOString()],
                                    ],
                                    method: 'GET',
                                }),
                            })];
                    case 1:
                        res = _a.sent();
                        if (!res.ok) {
                            throw new Error("HTTP ".concat(res.status, ": Failed to fetch data from ").concat(url));
                        }
                        return [4 /*yield*/, res.json()];
                    case 2:
                        data = (_a.sent());
                        if (!data || !data.data) {
                            throw new Error((data === null || data === void 0 ? void 0 : data.message) || "Failed to fetch data from ".concat(url));
                        }
                        return [2 /*return*/, data];
                }
            });
        });
    };
    FictionZonePlugin.prototype.getPage = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var data, novels;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, this.getData(url)];
                    case 1:
                        data = _b.sent();
                        novels = ((_a = data === null || data === void 0 ? void 0 : data.data) === null || _a === void 0 ? void 0 : _a.novels) || [];
                        return [2 /*return*/, novels.map(function (n) { return ({
                                name: n.title,
                                cover: decodeCover(n.image),
                                path: formatNovelPath(n.slug),
                            }); })];
                }
            });
        });
    };
    FictionZonePlugin.prototype.getChapterPage = function (id, novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var data, chapters, _a;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        _c.trys.push([0, 2, , 3]);
                        return [4 /*yield*/, this.getData("/platform/chapter-lists?novel_id=".concat(id))];
                    case 1:
                        data = _c.sent();
                        chapters = ((_b = data === null || data === void 0 ? void 0 : data.data) === null || _b === void 0 ? void 0 : _b.chapters) || [];
                        return [2 /*return*/, chapters.map(function (n, idx) {
                                var _a, _b;
                                return ({
                                    name: n.title || "Chapter ".concat((_a = n.chapter_number) !== null && _a !== void 0 ? _a : idx + 1),
                                    chapterNumber: (_b = n.chapter_number) !== null && _b !== void 0 ? _b : idx + 1,
                                    releaseTime: parseDate(n.published_date),
                                    path: "".concat(novelPath, "/").concat(n.chapter_id, "|/platform/chapter-content?novel_id=").concat(id, "&chapter_id=").concat(n.chapter_id),
                                });
                            })];
                    case 2:
                        _a = _c.sent();
                        return [2 /*return*/, []];
                    case 3: return [2 /*return*/];
                }
            });
        });
    };
    FictionZonePlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var novelSlug, omniMatch, sourceId, sourceKey, novelDetails, data, _a, fqMeta, novel, chapters;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        novelSlug = pathToSlug(novelPath);
                        omniMatch = novelSlug.match(/^([a-zA-Z0-9]+)[-_]([0-9]+)$/);
                        sourceId = omniMatch ? omniMatch[1].toLowerCase() : '';
                        sourceKey = omniMatch ? omniMatch[2] : '';
                        novelDetails = null;
                        _c.label = 1;
                    case 1:
                        _c.trys.push([1, 3, , 4]);
                        return [4 /*yield*/, this.getData("/platform/novel-details?slug=".concat(novelSlug))];
                    case 2:
                        data = _c.sent();
                        if (data === null || data === void 0 ? void 0 : data.data) {
                            novelDetails = data.data;
                        }
                        return [3 /*break*/, 4];
                    case 3:
                        _a = _c.sent();
                        return [3 /*break*/, 4];
                    case 4:
                        if (!(!novelDetails && sourceId === 'fq')) return [3 /*break*/, 6];
                        return [4 /*yield*/, getFanqieNovelMeta(sourceKey)];
                    case 5:
                        fqMeta = _c.sent();
                        if (fqMeta) {
                            novelDetails = {
                                id: sourceKey,
                                title: fqMeta.title,
                                synopsis: fqMeta.summary,
                                image: fqMeta.cover,
                                status: 1,
                                contributors: fqMeta.author
                                    ? [{ role: 'author', display_name: fqMeta.author }]
                                    : [],
                            };
                        }
                        _c.label = 6;
                    case 6:
                        if (!novelDetails) {
                            throw new Error("Novel not found: ".concat(novelPath));
                        }
                        novel = novelDetails;
                        chapters = [];
                        if (!(sourceId === 'fq')) return [3 /*break*/, 8];
                        return [4 /*yield*/, getFanqieChapters(sourceKey, novelPath)];
                    case 7:
                        chapters = _c.sent();
                        _c.label = 8;
                    case 8:
                        if (!(!chapters.length && novel.id)) return [3 /*break*/, 10];
                        return [4 /*yield*/, this.getChapterPage(novel.id, novelPath)];
                    case 9:
                        chapters = _c.sent();
                        _c.label = 10;
                    case 10: return [2 /*return*/, {
                            path: novelPath,
                            name: novel.title || novelSlug,
                            cover: decodeCover(novel.image),
                            genres: __spreadArray(__spreadArray([], (novel.genres || []).map(function (g) { return g.name; }), true), (novel.tags || []).map(function (g) { return g.name; }), true).filter(Boolean)
                                .join(','),
                            status: novel.status === 1
                                ? novelStatus_1.NovelStatus.Ongoing
                                : novel.status === 2
                                    ? novelStatus_1.NovelStatus.Completed
                                    : novelStatus_1.NovelStatus.Unknown,
                            author: ((_b = (novel.contributors || []).find(function (c) { return c.role === 'author'; })) === null || _b === void 0 ? void 0 : _b.display_name) || '',
                            summary: novel.synopsis || '',
                            chapters: chapters,
                        }];
                }
            });
        });
    };
    FictionZonePlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var apiPath, data, content;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        apiPath = chapterPath.includes('|')
                            ? chapterPath.split('|')[1]
                            : chapterPath;
                        return [4 /*yield*/, this.getData(apiPath)];
                    case 1:
                        data = _b.sent();
                        content = (_a = data === null || data === void 0 ? void 0 : data.data) === null || _a === void 0 ? void 0 : _a.content;
                        if (!content) {
                            throw new Error('Chapter content is empty or unavailable.');
                        }
                        return [2 /*return*/, ('<p>' +
                                content
                                    .split(/\r?\n+/)
                                    .map(function (p) { return p.trim(); })
                                    .filter(Boolean)
                                    .join('</p><p>') +
                                '</p>')];
                }
            });
        });
    };
    FictionZonePlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var cleanTerm, isUrlOrId, novelSlug, path, novel, _a, params;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        cleanTerm = searchTerm.trim();
                        if (!(pageNo === 1)) return [3 /*break*/, 4];
                        isUrlOrId = cleanTerm.includes('fictionzone.net') ||
                            cleanTerm.includes('omniportal') ||
                            cleanTerm.includes('novel/') ||
                            /^[a-zA-Z0-9]+[-_\/][0-9]+$/.test(cleanTerm) ||
                            /^[0-9]{8,}$/.test(cleanTerm);
                        if (!isUrlOrId) return [3 /*break*/, 4];
                        _b.label = 1;
                    case 1:
                        _b.trys.push([1, 3, , 4]);
                        novelSlug = pathToSlug(cleanTerm);
                        path = formatNovelPath(novelSlug);
                        return [4 /*yield*/, this.parseNovel(path)];
                    case 2:
                        novel = _b.sent();
                        if (novel) {
                            return [2 /*return*/, [
                                    {
                                        name: novel.name,
                                        cover: novel.cover,
                                        path: path,
                                    },
                                ]];
                        }
                        return [3 /*break*/, 4];
                    case 3:
                        _a = _b.sent();
                        return [3 /*break*/, 4];
                    case 4:
                        params = new URLSearchParams({
                            search: searchTerm,
                            page: pageNo.toString(),
                            page_size: '20',
                            search_in_synopsis: 'true',
                            sort_by: 'bookmark_count',
                            sort_order: 'desc',
                            include_genres: 'true',
                        });
                        return [4 /*yield*/, this.getPage("/platform/browse?".concat(params.toString()))];
                    case 5: return [2 /*return*/, _b.sent()];
                }
            });
        });
    };
    return FictionZonePlugin;
}());
exports.default = new FictionZonePlugin();
