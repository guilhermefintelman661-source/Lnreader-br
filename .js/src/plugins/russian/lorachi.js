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
var fetch_1 = require("@libs/fetch");
var novelStatus_1 = require("@libs/novelStatus");
var filterInputs_1 = require("@libs/filterInputs");
var LorachiPlugin = /** @class */ (function () {
    function LorachiPlugin() {
        this.id = 'lorachi';
        this.name = 'Lorachi';
        this.icon = 'src/ru/lorachi/icon.png'; // положи свою иконку 96x96 (путь смотри у соседних плагинов)
        this.site = 'https://lorachi.baconana.com';
        this.version = '1.0.3';
        this.api = "".concat(this.site, "/api/v1");
        this.headers = { Accept: 'application/json' };
        // ---------- фильтры ----------
        this.filters = {
            sort: {
                label: 'Сортировка',
                value: 'views',
                options: [
                    { label: 'По просмотрам', value: 'views' },
                    { label: 'По рейтингу', value: 'ratings.average' },
                    { label: 'По дате', value: 'createdAt' },
                    { label: 'По названию', value: 'title' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            order: {
                label: 'Порядок',
                value: 'desc',
                options: [
                    { label: 'По убыванию', value: 'desc' },
                    { label: 'По возрастанию', value: 'asc' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            genre: {
                label: 'Жанр (как на сайте, например «Юри»)',
                value: '',
                type: filterInputs_1.FilterTypes.TextInput,
            },
        };
    }
    // ---------- helpers ----------
    LorachiPlugin.prototype.abs = function (url) {
        if (!url)
            return undefined;
        if (url.startsWith('//'))
            return 'https:' + url;
        if (url.startsWith('/'))
            return this.site + url;
        return url;
    };
    LorachiPlugin.prototype.getJson = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var res, text, json, code;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url, { headers: this.headers })];
                    case 1:
                        res = _c.sent();
                        return [4 /*yield*/, res.text()];
                    case 2:
                        text = _c.sent();
                        try {
                            json = JSON.parse(text);
                        }
                        catch (_d) {
                            throw new Error('Сайт вернул не JSON (возможно, блокировка, капча или VPN). Открой сайт в WebView.');
                        }
                        if (!res.ok) {
                            code = ((_a = json === null || json === void 0 ? void 0 : json.error) === null || _a === void 0 ? void 0 : _a.code) ? " [".concat(json.error.code, "]") : '';
                            throw new Error((((_b = json === null || json === void 0 ? void 0 : json.error) === null || _b === void 0 ? void 0 : _b.message) || "HTTP ".concat(res.status)) + code);
                        }
                        return [2 /*return*/, json];
                }
            });
        });
    };
    LorachiPlugin.prototype.toNovelItem = function (card) {
        return {
            name: card.title,
            path: "/novel/".concat(card.id),
            cover: this.abs(card.coverUrl),
        };
    };
    LorachiPlugin.prototype.novelId = function (path) {
        return path.split('?')[0].split('/').filter(Boolean).pop();
    };
    LorachiPlugin.prototype.chapterId = function (path) {
        var m = path.match(/[?&]cid=([^&]+)/);
        if (m)
            return m[1];
        return this.novelId(path);
    };
    LorachiPlugin.prototype.parseStatus = function (s) {
        var v = (s || '').toLowerCase();
        if (/ongoing|онгоинг|выходит|продолжа/.test(v))
            return novelStatus_1.NovelStatus.Ongoing;
        if (/complet|finish|заверш|законч/.test(v))
            return novelStatus_1.NovelStatus.Completed;
        if (/hiatus|pause|froz|заморож|пауз/.test(v))
            return novelStatus_1.NovelStatus.OnHiatus;
        if (/cancel|drop|брош|отмен/.test(v))
            return novelStatus_1.NovelStatus.Cancelled;
        if (/licens|лиценз/.test(v))
            return novelStatus_1.NovelStatus.Licensed;
        return novelStatus_1.NovelStatus.Unknown;
    };
    // ---------- каталог ----------
    LorachiPlugin.prototype.fetchCatalog = function (pageNo, params) {
        return __awaiter(this, void 0, void 0, function () {
            var build, json, items;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        build = function (extra) {
                            var q = new URLSearchParams(__assign({ type: 'novel', page: String(pageNo), limit: '30' }, extra));
                            return "".concat(_this.api, "/catalog?").concat(q.toString());
                        };
                        return [4 /*yield*/, this.getJson(build(params))];
                    case 1:
                        json = _a.sent();
                        items = (json === null || json === void 0 ? void 0 : json.data) || [];
                        return [2 /*return*/, items.map(function (c) { return _this.toNovelItem(c); })];
                }
            });
        });
    };
    LorachiPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var params, genre;
            var _c, _d, _e, _f;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_g) {
                params = showLatestNovels
                    ? { sort: 'createdAt', order: 'desc' }
                    : {
                        sort: ((_c = filters === null || filters === void 0 ? void 0 : filters.sort) === null || _c === void 0 ? void 0 : _c.value) || 'views',
                        order: ((_d = filters === null || filters === void 0 ? void 0 : filters.order) === null || _d === void 0 ? void 0 : _d.value) || 'desc',
                    };
                genre = (_f = (_e = filters === null || filters === void 0 ? void 0 : filters.genre) === null || _e === void 0 ? void 0 : _e.value) === null || _f === void 0 ? void 0 : _f.trim();
                if (genre)
                    params.genre = genre;
                return [2 /*return*/, this.fetchCatalog(pageNo, params)];
            });
        });
    };
    LorachiPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var term, limit, q, json, total, cards;
            var _this = this;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        term = searchTerm.trim();
                        if (term.length < 2)
                            return [2 /*return*/, []]; // API требует минимум 2 символа
                        limit = 30;
                        q = new URLSearchParams({
                            q: term,
                            type: 'novel',
                            page: String(pageNo),
                            limit: String(limit),
                        });
                        return [4 /*yield*/, this.getJson("".concat(this.api, "/search?").concat(q.toString()))];
                    case 1:
                        json = _c.sent();
                        total = (_a = json === null || json === void 0 ? void 0 : json.meta) === null || _a === void 0 ? void 0 : _a.total;
                        if (typeof total === 'number' && (pageNo - 1) * limit >= total)
                            return [2 /*return*/, []];
                        cards = ((_b = json === null || json === void 0 ? void 0 : json.data) === null || _b === void 0 ? void 0 : _b.novels) || [];
                        return [2 /*return*/, cards.map(function (c) { return _this.toNovelItem(c); })];
                }
            });
        });
    };
    // ---------- тайтл ----------
    LorachiPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var id, json, n, genres, novel, refs, page, res, num, a, b, va, vb, descending, multiVolume;
            var _a, _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        id = this.novelId(novelPath);
                        return [4 /*yield*/, this.getJson("".concat(this.api, "/novels/").concat(id))];
                    case 1:
                        json = _d.sent();
                        n = json.data;
                        genres = __spreadArray(__spreadArray([], (n.genres || []), true), (n.tags || []), true);
                        novel = {
                            path: "/novel/".concat(id),
                            name: n.title,
                            cover: this.abs(n.coverUrl),
                            summary: n.description || undefined,
                            author: n.author || undefined,
                            artist: n.artist || undefined,
                            genres: Array.from(new Set(genres)).join(', ') || undefined,
                            status: this.parseStatus(n.status || n.publishStatus),
                            chapters: [],
                        };
                        refs = [];
                        page = 1;
                        _d.label = 2;
                    case 2:
                        if (!(page <= 300)) return [3 /*break*/, 5];
                        return [4 /*yield*/, this.getJson("".concat(this.api, "/novels/").concat(id, "/chapters?page=").concat(page, "&limit=100"))];
                    case 3:
                        res = _d.sent();
                        refs.push.apply(refs, (res.data || []));
                        if (!((_a = res.meta) === null || _a === void 0 ? void 0 : _a.hasMore))
                            return [3 /*break*/, 5];
                        _d.label = 4;
                    case 4:
                        page++;
                        return [3 /*break*/, 2];
                    case 5:
                        num = function (c) { return parseFloat(c.number); };
                        if (refs.length > 1) {
                            a = refs[0];
                            b = refs[refs.length - 1];
                            va = (_b = a.volume) !== null && _b !== void 0 ? _b : 0;
                            vb = (_c = b.volume) !== null && _c !== void 0 ? _c : 0;
                            descending = va !== vb
                                ? va > vb
                                : !isNaN(num(a)) && !isNaN(num(b)) && num(a) > num(b);
                            if (descending)
                                refs.reverse();
                        }
                        multiVolume = new Set(refs.map(function (c) { var _a; return (_a = c.volume) !== null && _a !== void 0 ? _a : 1; })).size > 1;
                        novel.chapters = refs.map(function (c, i) {
                            var _a;
                            var parsed = num(c);
                            var base = c.url || "/novel/".concat(id, "/chapter/").concat(c.number);
                            var vol = multiVolume ? "\u0422\u043E\u043C ".concat((_a = c.volume) !== null && _a !== void 0 ? _a : 1, ". ") : '';
                            var lock = c.isPaid ? '🔒 ' : '';
                            return {
                                name: "".concat(lock).concat(vol, "\u0413\u043B\u0430\u0432\u0430 ").concat(c.number).concat(c.title ? ": ".concat(c.title) : ''),
                                path: "".concat(base, "?cid=").concat(c.id),
                                releaseTime: c.publishedAt || undefined,
                                chapterNumber: isNaN(parsed) ? i + 1 : parsed,
                            };
                        });
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    // ---------- глава ----------
    LorachiPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var id, json, content;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        id = this.chapterId(chapterPath);
                        return [4 /*yield*/, this.getJson("".concat(this.api, "/chapters/").concat(id))];
                    case 1:
                        json = _b.sent();
                        content = ((_a = json === null || json === void 0 ? void 0 : json.data) === null || _a === void 0 ? void 0 : _a.content) || '';
                        if (!content.trim()) {
                            throw new Error('Глава пуста (или это глава манги).');
                        }
                        // всегда проходим через экранирование: сырой HTML с сайта не возвращаем
                        return [2 /*return*/, this.markdownToHtml(content)];
                }
            });
        });
    };
    // ---------- мини-конвертер markdown -> html ----------
    LorachiPlugin.prototype.escapeHtml = function (s) {
        return s
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
    };
    // пропускаем только http(s)-ссылки, javascript: и прочее отбрасываем
    LorachiPlugin.prototype.safeUrl = function (url) {
        var full = this.abs(url) || '';
        return /^https?:\/\//i.test(full) ? full : '#';
    };
    LorachiPlugin.prototype.inline = function (text) {
        var _this = this;
        var t = this.escapeHtml(text);
        t = t.replace(/!\[([^\]]*)\]\(([^)\s]+)(?:\s+&quot;[^)]*&quot;)?\)/g, function (_m, alt, src) { return "<img src=\"".concat(_this.safeUrl(src), "\" alt=\"").concat(alt, "\">"); });
        t = t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, function (_m, label, href) { return "<a href=\"".concat(_this.safeUrl(href), "\">").concat(label, "</a>"); });
        t = t.replace(/\*\*\*(.+?)\*\*\*/g, '<strong><em>$1</em></strong>');
        t = t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
        t = t.replace(/__(.+?)__/g, '<strong>$1</strong>');
        t = t.replace(/(^|[^*])\*([^\s*](?:[^*]*[^\s*])?)\*(?!\*)/g, '$1<em>$2</em>');
        t = t.replace(/~~(.+?)~~/g, '<s>$1</s>');
        return t;
    };
    LorachiPlugin.prototype.markdownToHtml = function (md) {
        var _this = this;
        var lines = md.replace(/\r\n?/g, '\n').split('\n');
        var out = [];
        var para = [];
        var flush = function () {
            if (para.length) {
                out.push('<p>' + para.map(function (l) { return _this.inline(l); }).join('<br>') + '</p>');
                para = [];
            }
        };
        for (var _i = 0, lines_1 = lines; _i < lines_1.length; _i++) {
            var raw = lines_1[_i];
            var line = raw.trim();
            if (!line) {
                flush();
                continue;
            }
            if (/^([*_-])(\s*\1){2,}$/.test(line)) {
                flush();
                out.push('<hr>');
                continue;
            }
            var h = line.match(/^(#{1,6})\s+(.*)$/);
            if (h) {
                flush();
                out.push("<h".concat(h[1].length, ">").concat(this.inline(h[2]), "</h").concat(h[1].length, ">"));
                continue;
            }
            var q = line.match(/^>\s?(.*)$/);
            if (q) {
                flush();
                out.push("<blockquote>".concat(this.inline(q[1]), "</blockquote>"));
                continue;
            }
            para.push(line);
        }
        flush();
        return out.join('\n');
    };
    return LorachiPlugin;
}());
exports.default = new LorachiPlugin();
