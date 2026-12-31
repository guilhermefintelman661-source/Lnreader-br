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
var WeTruyenPlugin = /** @class */ (function () {
    function WeTruyenPlugin() {
        this.id = 'wetruyen';
        this.name = 'WeTruyen';
        this.icon = 'src/vi/wetruyen/icon.png';
        this.site = 'https://wetruyen.com';
        this.version = '1.0.0';
        this.filters = {
            list: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Danh sách',
                value: 'truyen-hot',
                options: [
                    { label: 'Truyện hot', value: 'truyen-hot' },
                    { label: 'Truyện mới cập nhật', value: 'truyen-moi-cap-nhat' },
                    { label: 'Truyện mới đăng', value: 'truyen-moi-dang' },
                    { label: 'Truyện full', value: 'truyen-full' },
                ],
            },
            genre: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Thể loại (chỉ truyện full, bỏ qua danh sách ở trên)',
                value: '',
                options: [
                    { label: 'Không chọn', value: '' },
                    { label: 'Tiên Hiệp', value: 'tien-hiep' },
                    { label: 'Kiếm Hiệp', value: 'kiem-hiep' },
                    { label: 'Ngôn Tình', value: 'ngon-tinh' },
                    { label: 'Quan Trường', value: 'quan-truong' },
                    { label: 'Xuyên Không', value: 'xuyen-khong' },
                    { label: 'Trinh Thám', value: 'trinh-tham' },
                    { label: 'Thám Hiểm', value: 'tham-hiem' },
                    { label: 'Linh Dị', value: 'linh-di' },
                    { label: 'Ngược', value: 'nguoc' },
                    { label: 'Sủng', value: 'sung' },
                    { label: 'Cung Đấu', value: 'cung-dau' },
                    { label: 'Nữ Cường', value: 'nu-cuong' },
                    { label: 'Đông Phương', value: 'dong-phuong' },
                    { label: 'Đam Mỹ', value: 'dam-my' },
                    { label: 'Bách Hợp', value: 'bach-hop' },
                    { label: 'Hài Hước', value: 'hai-huoc' },
                    { label: 'Cổ Đại', value: 'co-dai' },
                    { label: 'Mạt Thế', value: 'mat-the' },
                    { label: 'Tiểu Thuyết', value: 'tieu-thuyet' },
                    { label: 'Võng Du', value: 'vong-du' },
                    { label: 'Khoa Huyễn', value: 'khoa-huyen' },
                    { label: 'Dị Năng', value: 'di-nang' },
                    { label: 'Huyền Huyễn', value: 'huyen-huyen' },
                    { label: 'Trọng Sinh', value: 'trong-sinh' },
                    { label: 'Đô Thị', value: 'do-thi' },
                    { label: 'Dị Giới', value: 'di-gioi' },
                    { label: 'Gia Đấu', value: 'gia-dau' },
                    { label: 'Điền Văn', value: 'dien-van' },
                    { label: 'Nữ Phụ', value: 'nu-phu' },
                    { label: 'Quân Sự', value: 'quan-su' },
                    { label: 'Lịch Sử', value: 'lich-su' },
                    { label: 'Truyện Teen', value: 'teen' },
                    { label: 'Light Novel', value: 'light-novel' },
                    { label: 'Đoản Văn', value: 'doan-van' },
                    { label: 'Việt Nam', value: 'viet-nam' },
                    { label: 'Dã Sử', value: 'da-su' },
                    { label: 'Phương Tây', value: 'phuong-tay' },
                    { label: 'Hệ Thống', value: 'he-thong' },
                    { label: 'Xuyên Nhanh', value: 'xuyen-nhanh' },
                    { label: 'Hiện Đại', value: 'hien-dai' },
                    { label: 'Tổng Tài', value: 'tong-tai' },
                    { label: 'Khác', value: 'khac' },
                ],
            },
        };
    }
    WeTruyenPlugin.prototype.toPath = function (url) {
        return url.replace(this.site, '');
    };
    WeTruyenPlugin.prototype.parseNovelList = function ($) {
        var _this = this;
        var novels = [];
        $('.list-truyen .row').each(function (_, element) {
            var row = $(element);
            var link = row.find('h3.truyen-title > a').first();
            var href = link.attr('href');
            if (!href)
                return;
            var name = (link.attr('title') || link.text()).trim();
            if (!name)
                return;
            var cover = row.find('div[data-classname="cover"]').first();
            novels.push({
                name: name,
                path: _this.toPath(href),
                cover: cover.attr('data-desk-image') || cover.attr('data-image'),
            });
        });
        return novels;
    };
    WeTruyenPlugin.prototype.loadPage = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var response, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        response = _b.sent();
                        if (!response.ok) {
                            throw new Error("WeTruyen: HTTP ".concat(response.status, " for ").concat(url));
                        }
                        _a = cheerio_1.load;
                        return [4 /*yield*/, response.text()];
                    case 2: return [2 /*return*/, _a.apply(void 0, [_b.sent()])];
                }
            });
        });
    };
    WeTruyenPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var listPath, url, _c;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        listPath = '/truyen-hot/';
                        if (showLatestNovels) {
                            listPath = '/truyen-moi-cap-nhat/';
                        }
                        else if (filters === null || filters === void 0 ? void 0 : filters.genre.value) {
                            listPath = "/truyen-".concat(filters.genre.value, "/full/");
                        }
                        else if (filters === null || filters === void 0 ? void 0 : filters.list.value) {
                            listPath = "/".concat(filters.list.value, "/");
                        }
                        url = pageNo > 1
                            ? "".concat(this.site).concat(listPath, "trang-").concat(pageNo, "/")
                            : "".concat(this.site).concat(listPath);
                        _c = this.parseNovelList;
                        return [4 /*yield*/, this.loadPage(url)];
                    case 1: return [2 /*return*/, _c.apply(this, [_d.sent()])];
                }
            });
        });
    };
    WeTruyenPlugin.prototype.parseChapterList = function ($) {
        var _this = this;
        var chapters = [];
        $('#list-chapter ul.list-chapter > li > a').each(function (_, element) {
            var _a, _b;
            var href = $(element).attr('href');
            if (!href)
                return;
            var path = _this.toPath(href);
            var chapterNumber = parseFloat((_b = (_a = path.match(/\/chuong-(\d+(?:\.\d+)?)/)) === null || _a === void 0 ? void 0 : _a[1]) !== null && _b !== void 0 ? _b : '');
            var name = $(element)
                .text()
                .replace(/\s+/g, ' ')
                .trim()
                .replace(/\s*:$/, '');
            chapters.push({
                name: name,
                path: path,
                chapterNumber: Number.isFinite(chapterNumber)
                    ? chapterNumber
                    : undefined,
            });
        });
        return chapters;
    };
    WeTruyenPlugin.prototype.novelUrl = function (novelPath, page) {
        var base = this.site + (novelPath.endsWith('/') ? novelPath : "".concat(novelPath, "/"));
        return page && page !== '1' ? "".concat(base, "trang-").concat(page, "/") : base;
    };
    WeTruyenPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, totalPages, name, novel, author, genres, status, description, summary;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.loadPage(this.novelUrl(novelPath))];
                    case 1:
                        $ = _a.sent();
                        totalPages = 1;
                        $('ul.pagination a').each(function (_, element) {
                            var _a, _b;
                            var page = Number((_b = (_a = $(element)
                                .attr('href')) === null || _a === void 0 ? void 0 : _a.match(/\/trang-(\d+)\//)) === null || _b === void 0 ? void 0 : _b[1]);
                            if (page > totalPages)
                                totalPages = page;
                        });
                        name = $('.col-info-desc h1.title').first().text().trim();
                        if (!name) {
                            throw new Error("WeTruyen: novel page not found for ".concat(novelPath));
                        }
                        novel = {
                            path: novelPath,
                            name: name,
                            cover: $('.col-info-desc .book img').first().attr('src'),
                            chapters: this.parseChapterList($),
                            totalPages: totalPages,
                        };
                        author = $('.info [itemprop="author"]').first().text().trim();
                        if (author)
                            novel.author = author;
                        genres = $('.info a[itemprop="genre"]')
                            .map(function (_, element) { return $(element).text().trim(); })
                            .get()
                            .filter(Boolean);
                        if (genres.length)
                            novel.genres = genres.join(', ');
                        status = $('.info h3:contains("Trạng thái")')
                            .next()
                            .text()
                            .trim()
                            .toLowerCase();
                        if (status === 'full') {
                            novel.status = novelStatus_1.NovelStatus.Completed;
                        }
                        else if (status.includes('đang ra')) {
                            novel.status = novelStatus_1.NovelStatus.Ongoing;
                        }
                        else {
                            novel.status = novelStatus_1.NovelStatus.Unknown;
                        }
                        description = $('.desc-text').first();
                        description.find('br').replaceWith('\n');
                        summary = description
                            .text()
                            .split('\n')
                            .map(function (line) { return line.replace(/\s+/g, ' ').trim(); })
                            .join('\n')
                            .replace(/\n{3,}/g, '\n\n')
                            .trim();
                        if (summary)
                            novel.summary = summary;
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    WeTruyenPlugin.prototype.parsePage = function (novelPath, page) {
        return __awaiter(this, void 0, void 0, function () {
            var $;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.loadPage(this.novelUrl(novelPath, page))];
                    case 1:
                        $ = _a.sent();
                        return [2 /*return*/, { chapters: this.parseChapterList($) }];
                }
            });
        });
    };
    WeTruyenPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, content, text;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, this.loadPage(this.site + chapterPath)];
                    case 1:
                        $ = _b.sent();
                        content = $('#chapter-c').first();
                        content.find('.ads, ins, script, style, iframe').remove();
                        text = (_a = content.html()) === null || _a === void 0 ? void 0 : _a.trim();
                        if (!text)
                            throw new Error('WeTruyen: chapter content not found');
                        return [2 /*return*/, text];
                }
            });
        });
    };
    WeTruyenPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var url, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        url = "".concat(this.site, "/tim-kiem/?tukhoa=").concat(encodeURIComponent(searchTerm), "&paged=").concat(pageNo);
                        _a = this.parseNovelList;
                        return [4 /*yield*/, this.loadPage(url)];
                    case 1: return [2 /*return*/, _a.apply(this, [_b.sent()])];
                }
            });
        });
    };
    return WeTruyenPlugin;
}());
exports.default = new WeTruyenPlugin();
