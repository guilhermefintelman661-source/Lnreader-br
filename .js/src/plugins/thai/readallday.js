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
var filterInputs_1 = require("@libs/filterInputs");
var novelStatus_1 = require("@libs/novelStatus");
// Drops control characters (the site leaves backspaces at the end of some lines).
var stripControlChars = function (text) {
    return text
        .split('')
        .filter(function (char) {
        var code = char.charCodeAt(0);
        return code >= 32 && code !== 127;
    })
        .join('');
};
// The list endpoint returns at most 200 chapters per request.
var CHAPTER_STEP = 200;
// Safety net against a runaway loop (200 x 100 = 20,000 chapters).
var MAX_CHAPTER_PAGES = 100;
var NOVEL_PATH = /^\/novel\/([^/?#]+)$/;
var CHAPTER_PATH = /^\/novel\/([^/?#]+)\/([^/?#]+)$/;
var ReadAllDay = /** @class */ (function () {
    function ReadAllDay() {
        var _this = this;
        this.id = 'readallday';
        this.name = 'Read All Day (อ่านทั้งวัน)';
        // The official อ่านทั้งวัน.com redirects to this punycode host.
        this.site = 'https://www.xn--72c5afc3e6a4acd3tpa.net';
        this.icon = 'src/th/readallday/icon.png';
        this.version = '1.0.1';
        this.filters = {
            sort: {
                label: 'เรียงตาม (Sort by)',
                value: 'popular',
                options: [
                    { label: 'ยอดนิยม (Popular)', value: 'popular' },
                    { label: 'อัปเดตล่าสุด (Updated)', value: 'updated' },
                    { label: 'ชื่อเรื่อง (Title)', value: 'title' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            status: {
                label: 'สถานะ (Status)',
                value: 'all',
                options: [
                    { label: 'ทั้งหมด (All)', value: 'all' },
                    { label: 'กำลังอัปเดต (Ongoing)', value: 'ongoing' },
                    { label: 'จบแล้ว (Finished)', value: 'finished' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            genre: {
                label: 'หมวดหมู่ (Genre)',
                value: 'all',
                options: [
                    { label: 'ทั้งหมด (All)', value: 'all' },
                    { label: 'นิยาย จีน', value: 'manhua' },
                    { label: 'นิยาย เกาหลี', value: 'manhwa' },
                    { label: 'นิยาย แอคชั่น', value: 'action' },
                    { label: 'นิยาย ผจญภัย', value: 'adventure' },
                    { label: 'นิยาย ตลก', value: 'comedy' },
                    { label: 'นิยาย ดราม่า', value: 'drama' },
                    { label: 'นิยาย แฟนตาซี', value: 'fantasy' },
                    { label: 'นิยาย โรแมนติค', value: 'romance' },
                    { label: 'นิยาย ชีวิตประจำวัน', value: 'slice-of-life' },
                    { label: 'นิยาย ชีวิตในโรงเรียน', value: 'school-life' },
                    { label: 'นิยาย ประวัติศาสตร์', value: 'historical' },
                    { label: 'นิยาย ผู้หญิงดำเนินเรื่อง', value: 'josei' },
                    { label: 'นิยาย นางเอกเก่ง', value: 'strong-female-lead' },
                    { label: 'นิยาย ทะลุมิติ', value: 'transmigration' },
                    { label: 'นิยาย เกิดใหม่', value: 'rebirth' },
                    { label: 'นิยาย แก้แค้น', value: 'revenge' },
                    { label: 'นิยาย ระบบ', value: 'system' },
                    { label: 'นิยาย ศิลปะการต่อสู้', value: 'martial-arts' },
                    { label: 'นิยาย เหนือธรรมชาติ', value: 'supernatural' },
                    { label: 'นิยาย จิตวิทยา', value: 'psychological' },
                    { label: 'นิยาย ลึกลับ', value: 'mystery' },
                    { label: 'นิยาย สืบสวน', value: 'detective' },
                    { label: 'นิยาย สยองขวัญ', value: 'horror' },
                    { label: 'นิยาย ไซไฟ', value: 'sci-fi' },
                    { label: 'นิยาย โศกนาฏกรรม', value: 'tragedy' },
                    { label: 'นิยาย ฮาเร็ม', value: 'harem' },
                    { label: 'นิยาย ทะลึ่ง', value: 'ecchi' },
                    { label: 'นิยาย ผู้ใหญ่', value: 'mature' },
                    { label: 'นิยาย แฟนฟิค', value: 'doujinshi' },
                    { label: 'นิยาย สลับเพศ', value: 'gender-bender' },
                    { label: 'นิยาย การทำอาหาร', value: 'cooking' },
                    { label: 'นิยาย กีฬา', value: 'sports' },
                    { label: 'นิยาย วัยรุ่น', value: 'seinen' },
                    { label: 'นิยายวาย', value: 'genre-422' },
                    { label: 'นิยาย ยาโอย', value: 'yaoi' },
                    { label: 'Isekai', value: 'isekai' },
                    { label: 'อื่น ๆ', value: 'other' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
        };
        this.resolveUrl = function (path) { return _this.site + path; };
    }
    ReadAllDay.prototype.getJson = function (apiPath) {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)("".concat(this.site, "/api/v1").concat(apiPath), {
                            headers: { Accept: 'application/json' },
                        })];
                    case 1:
                        response = _a.sent();
                        if (!response.ok) {
                            throw new Error("Read All Day: HTTP ".concat(response.status, "."));
                        }
                        return [4 /*yield*/, response.json()];
                    case 2: return [2 /*return*/, (_a.sent())];
                }
            });
        });
    };
    ReadAllDay.prototype.cover = function (coverUrl) {
        if (!coverUrl)
            return undefined;
        return coverUrl.startsWith('http') ? coverUrl : this.site + coverUrl;
    };
    ReadAllDay.prototype.toItems = function (items) {
        var _this = this;
        return items
            .filter(function (item) { return item.slug && item.title; })
            .map(function (item) { return ({
            name: item.title.trim(),
            path: "/novel/".concat(item.slug),
            cover: _this.cover(item.coverUrl),
        }); });
    };
    ReadAllDay.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var params, sort, status, genre, list;
            var _c, _d, _e;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        params = ["page=".concat(pageNo)];
                        sort = showLatestNovels ? 'updated' : (_c = filters === null || filters === void 0 ? void 0 : filters.sort) === null || _c === void 0 ? void 0 : _c.value;
                        if (sort)
                            params.push("sort=".concat(encodeURIComponent(sort)));
                        status = (_d = filters === null || filters === void 0 ? void 0 : filters.status) === null || _d === void 0 ? void 0 : _d.value;
                        if (status && status !== 'all') {
                            params.push("status=".concat(encodeURIComponent(status)));
                        }
                        genre = (_e = filters === null || filters === void 0 ? void 0 : filters.genre) === null || _e === void 0 ? void 0 : _e.value;
                        if (genre && genre !== 'all') {
                            params.push("genre=".concat(encodeURIComponent(genre)));
                        }
                        return [4 /*yield*/, this.getJson("/novels?".concat(params.join('&')))];
                    case 1:
                        list = _f.sent();
                        return [2 /*return*/, this.toItems(list.items || [])];
                }
            });
        });
    };
    ReadAllDay.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var slug, data, novel, author, genres, summary, chapters, from, page, list, _i, _a, chapter;
            var _b, _c, _d, _e;
            return __generator(this, function (_f) {
                switch (_f.label) {
                    case 0:
                        slug = (_b = NOVEL_PATH.exec(novelPath)) === null || _b === void 0 ? void 0 : _b[1];
                        if (!slug)
                            throw new Error("Read All Day: bad novel path ".concat(novelPath, "."));
                        return [4 /*yield*/, this.getJson("/novels/".concat(slug))];
                    case 1:
                        data = _f.sent();
                        novel = {
                            path: novelPath,
                            name: data.title.trim(),
                            cover: this.cover(data.coverUrl),
                        };
                        author = (_c = data.authorName) === null || _c === void 0 ? void 0 : _c.trim();
                        if (author)
                            novel.author = author;
                        genres = (((_d = data.genres) === null || _d === void 0 ? void 0 : _d.length) ? data.genres : [data.genre])
                            .map(function (genre) { var _a; return (_a = genre === null || genre === void 0 ? void 0 : genre.name) === null || _a === void 0 ? void 0 : _a.trim(); })
                            .filter(Boolean);
                        if (genres.length)
                            novel.genres = genres.join(',');
                        if (data.status === 'finished')
                            novel.status = novelStatus_1.NovelStatus.Completed;
                        else if (data.status === 'ongoing')
                            novel.status = novelStatus_1.NovelStatus.Ongoing;
                        else
                            novel.status = novelStatus_1.NovelStatus.Unknown;
                        summary = (data.synopsisLong || data.synopsis || '').trim();
                        if (summary)
                            novel.summary = summary;
                        if (typeof data.viewCount === 'number') {
                            novel.info = [{ label: 'Views', value: data.viewCount.toLocaleString() }];
                        }
                        chapters = [];
                        from = 1;
                        page = 0;
                        _f.label = 2;
                    case 2:
                        if (!(page < MAX_CHAPTER_PAGES)) return [3 /*break*/, 5];
                        return [4 /*yield*/, this.getJson("/novels/".concat(slug, "/chapters?from=").concat(from, "&to=").concat(from + CHAPTER_STEP - 1))];
                    case 3:
                        list = _f.sent();
                        for (_i = 0, _a = list.items || []; _i < _a.length; _i++) {
                            chapter = _a[_i];
                            chapters.push({
                                name: chapter.title.trim(),
                                path: "/novel/".concat(slug, "/").concat(chapter.id),
                                releaseTime: chapter.publishedAt || null,
                                chapterNumber: chapter.number,
                            });
                        }
                        if (!((_e = list.items) === null || _e === void 0 ? void 0 : _e.length) || list.to >= list.total)
                            return [3 /*break*/, 5];
                        from = list.to + 1;
                        _f.label = 4;
                    case 4:
                        page++;
                        return [3 /*break*/, 2];
                    case 5:
                        novel.chapters = chapters;
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    ReadAllDay.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var match, data, paragraphs;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        match = CHAPTER_PATH.exec(chapterPath);
                        if (!match) {
                            throw new Error("Read All Day: bad chapter path ".concat(chapterPath, "."));
                        }
                        return [4 /*yield*/, this.getJson("/novels/".concat(match[1], "/chapters/").concat(match[2]))];
                    case 1:
                        data = _b.sent();
                        paragraphs = (((_a = data.chapter) === null || _a === void 0 ? void 0 : _a.paragraphs) || [])
                            .map(function (paragraph) { return stripControlChars(paragraph).trim(); })
                            .filter(Boolean)
                            .map(function (paragraph) {
                            return "<p>".concat(paragraph
                                .replace(/&/g, '&amp;')
                                .replace(/</g, '&lt;')
                                .replace(/>/g, '&gt;'), "</p>");
                        });
                        if (!paragraphs.length) {
                            throw new Error('Read All Day: this chapter has no text.');
                        }
                        return [2 /*return*/, paragraphs.join('')];
                }
            });
        });
    };
    ReadAllDay.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var list;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.getJson("/search?q=".concat(encodeURIComponent(searchTerm), "&page=").concat(pageNo))];
                    case 1:
                        list = _a.sent();
                        return [2 /*return*/, this.toItems(list.items || [])];
                }
            });
        });
    };
    return ReadAllDay;
}());
exports.default = new ReadAllDay();
