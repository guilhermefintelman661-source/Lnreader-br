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
var filterInputs_1 = require("@libs/filterInputs");
var novelStatus_1 = require("@libs/novelStatus");
var ChireadsPlugin = /** @class */ (function () {
    function ChireadsPlugin() {
        this.id = 'chireads';
        this.name = 'Chireads';
        this.icon = 'src/fr/chireads/icon.png';
        this.site = 'https://chireads.com';
        this.version = '2.3.5';
        // The site is fronted by Cloudflare, which serves different HTML/JSON to a
        // plain device User-Agent (the mobile app injects its own UA via fetchApi)
        // than to a desktop browser. Send the same desktop Chrome UA on every
        // request — HTML pages and the wp-json REST endpoints alike — so a novel's
        // chapter list survives on the app.
        this.browserHeaders = {
            Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/125.0 Safari/537.36',
        };
        this.restHeaders = {
            Accept: 'application/json, */*;q=0.8',
            'User-Agent': this.browserHeaders['User-Agent'],
        };
        this.filters = {
            tag: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Tag',
                value: 'all',
                options: [
                    { label: 'Tous', value: 'all' },
                    { label: 'Arts martiaux', value: 'arts-martiaux' },
                    { label: 'De faible à fort', value: 'de-faible-a-fort' },
                    { label: 'Adapté en manhua', value: 'adapte-en-manhua' },
                    { label: 'Cultivation', value: 'cultivation' },
                    { label: 'Action', value: 'action' },
                    { label: 'Aventure', value: 'aventure' },
                    { label: 'Monstres', value: 'monstres' },
                    { label: 'Xuanhuan', value: 'xuanhuan' },
                    { label: 'Fantastique', value: 'fantastique' },
                    { label: 'Adapté en Animé', value: 'adapte-en-anime' },
                    { label: 'Alchimie', value: 'alchimie' },
                    { label: 'Éléments de jeux', value: 'elements-de-jeux' },
                    { label: 'Calme Protagoniste', value: 'calme-protagoniste' },
                    {
                        label: 'Protagoniste intelligent',
                        value: 'protagoniste-intelligent',
                    },
                    { label: 'Polygamie', value: 'polygamie' },
                    { label: 'Belle femelle Lea', value: 'belle-femelle-lea' },
                    { label: 'Personnages arrogants', value: 'personnages-arrogants' },
                    { label: 'Système de niveau', value: 'systeme-de-niveau' },
                    { label: 'Cheat', value: 'cheat' },
                    { label: 'Protagoniste génie', value: 'protagoniste-genie' },
                    { label: 'Comédie', value: 'comedie' },
                    { label: 'Gamer', value: 'gamer' },
                    { label: 'Mariage', value: 'mariage' },
                    { label: 'seeking Protag', value: 'seeking-protag' },
                    { label: 'Romance précoce', value: 'romance-precoce' },
                    { label: 'Croissance accélérée', value: 'croissance-acceleree' },
                    { label: 'Artefacts', value: 'artefacts' },
                    {
                        label: 'Intelligence artificielle',
                        value: 'intelligence-artificielle',
                    },
                    { label: 'Mariage arrangé', value: 'mariage-arrange' },
                    { label: 'Mature', value: 'mature' },
                    { label: 'Adulte', value: 'adulte' },
                    {
                        label: 'Administrateur de système',
                        value: 'administrateur-de-systeme',
                    },
                    { label: 'Beau protagoniste', value: 'beau-protagoniste' },
                    {
                        label: 'Protagoniste charismatique',
                        value: 'protagoniste-charismatique',
                    },
                    { label: 'Protagoniste masculin', value: 'protagoniste-masculin' },
                    { label: 'Démons', value: 'demons' },
                    { label: 'Reincarnation', value: 'reincarnation' },
                    { label: 'Académie', value: 'academie' },
                    {
                        label: 'Cacher les vraies capacités',
                        value: 'cacher-les-vraies-capacites',
                    },
                    {
                        label: 'Protagoniste surpuissant',
                        value: 'protagoniste-surpuissant',
                    },
                    { label: 'Joueur', value: 'joueur' },
                    {
                        label: 'Protagoniste fort dès le départ',
                        value: 'protagoniste-fort-des-le-depart',
                    },
                    { label: 'Immortels', value: 'immortels' },
                    { label: 'Cultivation rapide', value: 'cultivation-rapide' },
                    { label: 'Harem', value: 'harem' },
                    { label: 'Assasins', value: 'assasins' },
                    { label: 'De pauvre à riche', value: 'de-pauvre-a-riche' },
                    {
                        label: 'Système de classement de jeux',
                        value: 'systeme-de-classement-de-jeux',
                    },
                    { label: 'Capacités spéciales', value: 'capacites-speciales' },
                    { label: 'Vengeance', value: 'vengeance' },
                ],
            },
        };
    }
    ChireadsPlugin.prototype.getCheerio = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var r, body;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url, { headers: this.browserHeaders })];
                    case 1:
                        r = _a.sent();
                        if (!r.ok)
                            throw new Error("HTTP ".concat(r.status, " while loading ").concat(url));
                        return [4 /*yield*/, r.text()];
                    case 2:
                        body = _a.sent();
                        return [2 /*return*/, (0, cheerio_1.load)(body)];
                }
            });
        });
    };
    ChireadsPlugin.prototype.absoluteUrl = function (url) {
        if (!url)
            return undefined;
        try {
            var absolute = new URL(url, this.site);
            return /^https?:$/.test(absolute.protocol) ? absolute.href : undefined;
        }
        catch (_a) {
            return undefined;
        }
    };
    ChireadsPlugin.prototype.toPath = function (url) {
        if (!url)
            return '';
        var parsed = new URL(url, this.site);
        if (!/(?:^|\.)chireads\.com$/i.test(parsed.hostname))
            return '';
        return "".concat(parsed.pathname).concat(parsed.search);
    };
    ChireadsPlugin.prototype.compactChapterPath = function (url) {
        if (!url)
            return '';
        var parsed = new URL(url, this.site);
        if (!/(?:^|\.)chireads\.com$/i.test(parsed.hostname))
            return '';
        var segments = parsed.pathname.split('/').filter(Boolean);
        if (segments[0] === 'c' && segments[1])
            return "/c/".concat(segments[1], "/");
        var last = function (offset) { return segments[segments.length - offset]; };
        var hasDateSuffix = /^\d{4}$/.test(last(3) || '') &&
            /^\d{1,2}$/.test(last(2) || '') &&
            /^\d{1,2}$/.test(last(1) || '');
        var chapterSlug = last(hasDateSuffix ? 4 : 1);
        return chapterSlug ? "/c/".concat(chapterSlug, "/") : '';
    };
    ChireadsPlugin.prototype.parseCards = function ($) {
        var _this = this;
        var novels = [];
        var seen = new Set();
        $('ul.refresh-card-grid li.refresh-card').each(function (i, el) {
            var novelUrl = $(el).find('.refresh-card-title a').attr('href');
            if (!novelUrl || seen.has(novelUrl))
                return;
            seen.add(novelUrl);
            novels.push({
                name: $(el).find('.refresh-card-title a').text().trim(),
                cover: _this.absoluteUrl($(el).find('.refresh-card-cover img').attr('src')),
                path: _this.toPath(novelUrl),
            });
        });
        return novels;
    };
    ChireadsPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var $_1, novels_1, seen_1, covers_1, tag, isAll, bases, catalogues, _c, novels, seen, _i, catalogues_1, catalogue, $, _d, _e, novel;
            var _f;
            var _this = this;
            var _g;
            var filters = _b.filters, showLatestNovels = _b.showLatestNovels;
            return __generator(this, function (_h) {
                switch (_h.label) {
                    case 0:
                        if (!showLatestNovels) return [3 /*break*/, 3];
                        if (pageNo !== 1)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, this.getCheerio(this.site)];
                    case 1:
                        $_1 = _h.sent();
                        novels_1 = [];
                        seen_1 = new Set();
                        $_1('.dernieres-tabel tbody tr').each(function (i, el) {
                            var novelUrl = $_1(el).find('td').first().find('a').attr('href');
                            if (!novelUrl || seen_1.has(novelUrl))
                                return;
                            seen_1.add(novelUrl);
                            novels_1.push({
                                name: $_1(el)
                                    .find('td')
                                    .first()
                                    .find('a')
                                    .text()
                                    .trim()
                                    .replace(/^\[[TO]\]\s*/, ''),
                                path: _this.toPath(novelUrl),
                            });
                        });
                        return [4 /*yield*/, Promise.allSettled(novels_1.map(function (novel) { return __awaiter(_this, void 0, void 0, function () {
                                var page, cover;
                                return __generator(this, function (_a) {
                                    switch (_a.label) {
                                        case 0: return [4 /*yield*/, this.getCheerio(this.site + novel.path)];
                                        case 1:
                                            page = _a.sent();
                                            cover = page('.refresh-detail-cover img').attr('src') ||
                                                page('.refresh-detail-cover img').attr('data-src');
                                            return [2 /*return*/, cover ? this.absoluteUrl(cover) : undefined];
                                    }
                                });
                            }); }))];
                    case 2:
                        covers_1 = _h.sent();
                        return [2 /*return*/, novels_1.map(function (novel, index) {
                                var _a;
                                return (__assign(__assign({}, novel), { cover: ((_a = covers_1[index]) === null || _a === void 0 ? void 0 : _a.status) === 'fulfilled'
                                        ? covers_1[index].value
                                        : undefined }));
                            })];
                    case 3:
                        tag = (_g = filters === null || filters === void 0 ? void 0 : filters.tag) === null || _g === void 0 ? void 0 : _g.value;
                        isAll = typeof tag !== 'string' || tag === '' || tag === 'all';
                        bases = isAll
                            ? ['/category/translatedtales', '/category/original']
                            : ["/tag/".concat(tag)];
                        if (!isAll) return [3 /*break*/, 5];
                        return [4 /*yield*/, Promise.allSettled(bases.map(function (base) {
                                return _this.getCheerio("".concat(_this.site).concat(base, "/page/").concat(pageNo));
                            }))];
                    case 4:
                        _c = _h.sent();
                        return [3 /*break*/, 7];
                    case 5:
                        _f = {
                            status: 'fulfilled'
                        };
                        return [4 /*yield*/, this.getCheerio("".concat(this.site).concat(bases[0], "/page/").concat(pageNo))];
                    case 6:
                        _c = [
                            (_f.value = _h.sent(),
                                _f)
                        ];
                        _h.label = 7;
                    case 7:
                        catalogues = _c;
                        if (isAll &&
                            catalogues.every(function (catalogue) { return catalogue.status === 'rejected'; })) {
                            throw new Error('All catalogue pages failed');
                        }
                        novels = [];
                        seen = new Set();
                        for (_i = 0, catalogues_1 = catalogues; _i < catalogues_1.length; _i++) {
                            catalogue = catalogues_1[_i];
                            if (catalogue.status !== 'fulfilled')
                                continue;
                            $ = catalogue.value;
                            for (_d = 0, _e = this.parseCards($); _d < _e.length; _d++) {
                                novel = _e[_d];
                                if (seen.has(novel.path))
                                    continue;
                                seen.add(novel.path);
                                novels.push(novel);
                            }
                        }
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    ChireadsPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var novel, $, chapters;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        novel = {
                            path: this.toPath(novelPath),
                            name: '',
                        };
                        return [4 /*yield*/, this.getCheerio(this.site + novel.path)];
                    case 1:
                        $ = _a.sent();
                        novel.name = $('h1.refresh-detail-title').first().text().trim();
                        novel.cover = this.absoluteUrl($('.refresh-detail-cover img').attr('src') ||
                            $('.refresh-detail-cover img').attr('data-src'));
                        novel.summary = $('.refresh-detail-summary-content').text().trim();
                        $('.refresh-detail-meta > div').each(function (i, el) {
                            var label = $(el).find('dt').text().trim();
                            var value = $(el).find('dd').text().trim();
                            if (label.includes('Auteur'))
                                novel.author = value;
                            else if (label.includes('Statut')) {
                                var status_1 = value.toLowerCase();
                                if (status_1.includes('en pause') || status_1.includes('hiatus'))
                                    novel.status = novelStatus_1.NovelStatus.OnHiatus;
                                else if (status_1.includes('complet') || status_1.includes('termin'))
                                    novel.status = novelStatus_1.NovelStatus.Completed;
                                else
                                    novel.status = novelStatus_1.NovelStatus.Ongoing;
                            }
                        });
                        chapters = new Map();
                        $('.refresh-detail-chapter-list a').each(function (i, el) {
                            var chapterUrl = $(el).attr('href');
                            var path = _this.compactChapterPath(chapterUrl);
                            if (!path || chapters.has(path))
                                return;
                            var title = $(el).text().trim();
                            var match = title.match(/^Chapitre\s+(\d+(?:[.,]\d+)?)\s*(?:(?:–|-|:)\s*)?(.*)$/i);
                            var segments = new URL(chapterUrl, _this.site).pathname
                                .split('/')
                                .filter(Boolean);
                            var date = segments.slice(-3);
                            var hasDate = /^\d{4}$/.test(date[0] || '') &&
                                /^\d{1,2}$/.test(date[1] || '') &&
                                /^\d{1,2}$/.test(date[2] || '');
                            chapters.set(path, __assign(__assign({ name: match
                                    ? "".concat(match[1]).concat(match[2] ? " - ".concat(match[2].trim()) : '')
                                    : title, path: path }, (match ? { chapterNumber: Number(match[1].replace(',', '.')) } : {})), (hasDate
                                ? {
                                    releaseTime: "".concat(date[0], "-").concat(date[1].padStart(2, '0'), "-").concat(date[2].padStart(2, '0')),
                                }
                                : {})));
                        });
                        novel.chapters = Array.from(chapters.values());
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    ChireadsPlugin.prototype.parseChapter = function (chapterUrl) {
        return __awaiter(this, void 0, void 0, function () {
            var $, content;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.getCheerio(this.site + this.compactChapterPath(chapterUrl))];
                    case 1:
                        $ = _a.sent();
                        content = $('#content').first();
                        content
                            .find('script, style, iframe, form, nav, footer, .sharedaddy, .ads')
                            .remove();
                        if (content.text().replace(/\s+/g, ' ').trim().length < 200) {
                            throw new Error('Chapter content is not readable');
                        }
                        return [2 /*return*/, content.html() || ''];
                }
            });
        });
    };
    ChireadsPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var parents, categories, seen;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, Promise.allSettled([2, 811].map(function (parent) { return __awaiter(_this, void 0, void 0, function () {
                            var response, categories;
                            return __generator(this, function (_a) {
                                switch (_a.label) {
                                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)("".concat(this.site, "/wp-json/wp/v2/categories?parent=").concat(parent, "&search=").concat(encodeURIComponent(searchTerm), "&per_page=100&page=").concat(pageNo), { headers: this.restHeaders })];
                                    case 1:
                                        response = _a.sent();
                                        if (!response.ok)
                                            throw new Error("Search parent ".concat(parent, " failed"));
                                        return [4 /*yield*/, response.json()];
                                    case 2:
                                        categories = _a.sent();
                                        if (!Array.isArray(categories) ||
                                            !categories.every(function (category) {
                                                return category !== null &&
                                                    typeof category === 'object' &&
                                                    typeof category.name === 'string' &&
                                                    typeof category.link === 'string';
                                            }))
                                            throw new Error("Search parent ".concat(parent, " returned invalid data"));
                                        return [2 /*return*/, categories];
                                }
                            });
                        }); }))];
                    case 1:
                        parents = _a.sent();
                        categories = parents.flatMap(function (parent) {
                            return parent.status === 'fulfilled' ? parent.value : [];
                        });
                        if (parents.every(function (parent) { return parent.status === 'rejected'; }))
                            throw new Error('Chireads search failed for all category parents');
                        seen = new Set();
                        return [2 /*return*/, categories
                                .map(function (category) { return ({
                                name: category.name,
                                path: _this.toPath(category.link),
                            }); })
                                .filter(function (novel) {
                                return (novel.path.startsWith('/category/translatedtales/') ||
                                    novel.path.startsWith('/category/original/')) &&
                                    !seen.has(novel.path) &&
                                    Boolean(seen.add(novel.path));
                            })];
                }
            });
        });
    };
    return ChireadsPlugin;
}());
exports.default = new ChireadsPlugin();
