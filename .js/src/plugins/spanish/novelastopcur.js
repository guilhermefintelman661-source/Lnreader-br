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
var cheerio_1 = require("cheerio");
var novelStatus_1 = require("@libs/novelStatus");
// The site is a Blogger blog: the catalogue is a static page, every novel is a
// static page whose body holds the synopsis and the chapter links, and every
// chapter is a regular post (/YYYY/MM/slug.html).
var SITE_HOST = /^animeshoy12\.blogspot\./i;
var CATALOGUE_PATH = '/p/lista-de-novelas.html';
var NOVEL_PATH = /^\/p\/[^/]+\.html$/;
var CHAPTER_PATH = /^\/\d{4}\/\d{2}\/[^/]+\.html$/;
// Links to posts that are not chapters (power-level guides and the like) have
// no number in their text.
var CHAPTER_TEXT = /\d|pr[oó]logo|ep[ií]logo|extra|especial|prefacio/i;
// "Anterior - Índice - Siguiente" and the author's donation/sharing lines.
var NAVIGATION = /^[\s\-–—|]*(?:anterior|[ií]ndice|siguiente)(?:[\s\-–—|]+(?:anterior|[ií]ndice|siguiente))*[\s\-–—|]*$/i;
var DONATION = /patreon|esponsor|anslid/i;
var SHARING = /compart(?:an|ir)(?:lo)?\s+(?:la\s+)?(?:novela|p[aá]gina)\b|compart\w*\s+(?:lo\s+)?\S*\s*ayudar[ií]a mucho|m[aá]s cap[ií]tulos\s+(?:gratis|en|:|\()|muchas gracias por todo/i;
var isPromotion = function (text) {
    return DONATION.test(text) || (text === text.toUpperCase() && SHARING.test(text));
};
var SEPARATOR = /^[\s\-–—_=.·|~*]*$/;
// Left over at the very end of a chapter once the links are gone.
var TRAILING = /^[\s\-–—_=.·|~*]*(?:tambi[eé]n\s*:?)?[\s\-–—_=.·|~*]*$/i;
var SYNOPSIS_START = /^(?:[^:]{0,40}?[-–]\s*)?(?:leer\s+)?sin[oó]psis\s*\d*\s*:?\s*(.*)$/i;
var SYNOPSIS_STOP = /^(?:t[ií]tulos?\b|otros\s+t[ií]tulos|nota\b|todos\s+los\s+vol|vol[uú]menes?\b|volumen\b|sin[oó]psis\s*\d|del mismo autor|g[eé]neros?\s*:|autor\s*:|estado\s*:|tipo\s*:)/i;
var LABEL = /^(autor|estado|g[eé]neros?|tipo)\s*:\s*(.*)$/i;
// Two or more consecutive empty blocks (spacing between paragraphs).
var BLANK_BLOCKS = /(?:<(?:div|p)[^>]*>(?:<(?:span|b|i|u)[^>]*>)*(?:<br\s*\/?>|&nbsp;|\s)*(?:<\/(?:span|b|i|u)>)*<\/(?:div|p)>\s*){2,}/gi;
var SUMMARY_LIMIT = 3000;
var COVER_SIZE = 's400';
var NovelasTopcur = /** @class */ (function () {
    function NovelasTopcur() {
        var _this = this;
        this.id = 'novelastopcur';
        this.name = 'Novelas Topcur';
        this.site = 'https://animeshoy12.blogspot.com';
        this.icon = 'src/es/novelastopcur/icon.png';
        this.version = '1.0.1';
        this.resolveUrl = function (path) { return new URL(path, _this.site).href; };
    }
    NovelasTopcur.prototype.request = function (path) {
        return __awaiter(this, void 0, void 0, function () {
            var response;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(this.resolveUrl(path))];
                    case 1:
                        response = _a.sent();
                        if (!response.ok) {
                            throw new Error("Novelas Topcur: HTTP ".concat(response.status, "."));
                        }
                        return [2 /*return*/, response];
                }
            });
        });
    };
    /**
     * Loads a page or post through Blogger's public JSON feed (far less likely to
     * be rate limited than the HTML) and rebuilds the markup the parsers expect.
     * Falls back once to the HTML page when the feed has no usable entry.
     */
    NovelasTopcur.prototype.document = function (path) {
        return __awaiter(this, void 0, void 0, function () {
            var kind, response, entry, content, title, _a, _b;
            var _c, _d, _e, _f, _g;
            return __generator(this, function (_h) {
                switch (_h.label) {
                    case 0:
                        _h.trys.push([0, 4, , 5]);
                        kind = path.startsWith('/p/') ? 'pages' : 'posts';
                        return [4 /*yield*/, (0, fetch_1.fetchApi)("".concat(this.site, "/feeds/").concat(kind, "/default?alt=json&path=").concat(encodeURIComponent(path)))];
                    case 1:
                        response = _h.sent();
                        if (!response.ok) return [3 /*break*/, 3];
                        return [4 /*yield*/, response.json()];
                    case 2:
                        entry = (_e = (_d = (_c = (_h.sent())) === null || _c === void 0 ? void 0 : _c.feed) === null || _d === void 0 ? void 0 : _d.entry) === null || _e === void 0 ? void 0 : _e[0];
                        content = (_f = entry === null || entry === void 0 ? void 0 : entry.content) === null || _f === void 0 ? void 0 : _f.$t;
                        if (content) {
                            title = String(((_g = entry.title) === null || _g === void 0 ? void 0 : _g.$t) || '')
                                .replace(/&/g, '&amp;')
                                .replace(/</g, '&lt;')
                                .replace(/>/g, '&gt;');
                            return [2 /*return*/, (0, cheerio_1.load)("<h3 class=\"post-title\">".concat(title, "</h3><div class=\"post-body\">").concat(content, "</div>"))];
                        }
                        _h.label = 3;
                    case 3: return [3 /*break*/, 5];
                    case 4:
                        _a = _h.sent();
                        return [3 /*break*/, 5];
                    case 5:
                        _b = cheerio_1.load;
                        return [4 /*yield*/, this.request(path)];
                    case 6: return [4 /*yield*/, (_h.sent()).text()];
                    case 7: return [2 /*return*/, _b.apply(void 0, [_h.sent()])];
                }
            });
        });
    };
    NovelasTopcur.prototype.clean = function (text) {
        return text.replace(/[\s\u00a0]+/g, ' ').trim();
    };
    /** Turns an href into a site-relative path, or undefined for other sites. */
    NovelasTopcur.prototype.sitePath = function (href) {
        if (!href)
            return undefined;
        try {
            var url = new URL(href, this.site);
            return SITE_HOST.test(url.hostname) ? url.pathname : undefined;
        }
        catch (_a) {
            return undefined;
        }
    };
    /** Blogger serves covers at any size: ask for a sharper one than the grid's. */
    NovelasTopcur.prototype.cover = function (src) {
        if (!src || src.startsWith('data:') || /notavailable/i.test(src)) {
            return undefined;
        }
        return src
            .replace(/=(?:[ws]\d+(?:-h\d+)?)(?:-[a-z0-9]+)*$/i, "=".concat(COVER_SIZE))
            .replace(/\/(?:w\d+-h\d+|s\d+)(?:-[a-z0-9]+)*\//i, "/".concat(COVER_SIZE, "/"));
    };
    /** "Nano Machine Novela Español" -> "Nano Machine" */
    NovelasTopcur.prototype.title = function (text) {
        return this.clean(text)
            .replace(/^\d+\s*\.\s*/, '')
            .replace(/\s*\bnovela(?:\s+espa[ñn]ol)?\s*$/i, '')
            .replace(/^lista de cap[ií]tulos\s+mga\b/i, 'Martial God Asura')
            .trim();
    };
    /** "NANO MACHINE" -> "Nano Machine"; mixed-case titles are left alone. */
    NovelasTopcur.prototype.titleCase = function (text) {
        if (text.length < 5 || text !== text.toUpperCase())
            return text;
        return text
            .toLowerCase()
            .replace(/(^|\s)(\S)/g, function (_, space, letter) { return space + letter.toUpperCase(); });
    };
    NovelasTopcur.prototype.normalize = function (text) {
        return text.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
    };
    /**
     * The catalogue is one page: every novel appears as a numbered link with its
     * cover image linked to the same novel page, in no fixed order.
     */
    NovelasTopcur.prototype.catalogue = function () {
        return __awaiter(this, void 0, void 0, function () {
            var $, entries, novels;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.document(CATALOGUE_PATH)];
                    case 1:
                        $ = _a.sent();
                        entries = new Map();
                        $('.post-body a[href]').each(function (_, link) {
                            var path = _this.sitePath($(link).attr('href'));
                            if (!path || !NOVEL_PATH.test(path) || path === CATALOGUE_PATH)
                                return;
                            var entry = entries.get(path) || { parts: [], cover: undefined };
                            var text = _this.title($(link).text());
                            if (text && !entry.parts.includes(text))
                                entry.parts.push(text);
                            entry.cover || (entry.cover = $(link).find('img').first().attr('src'));
                            entries.set(path, entry);
                        });
                        novels = [];
                        entries.forEach(function (entry, path) {
                            var name = _this.title(entry.parts.join(' '));
                            if (!name)
                                return;
                            novels.push({ name: name, path: path, cover: _this.cover(entry.cover) });
                        });
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    NovelasTopcur.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                // The catalogue is a single page without pagination.
                if (pageNo > 1)
                    return [2 /*return*/, []];
                return [2 /*return*/, this.catalogue()];
            });
        });
    };
    /** Plain-text lines of an HTML fragment, one per block or line break. */
    NovelasTopcur.prototype.lines = function (fragment) {
        var _this = this;
        var text = (0, cheerio_1.load)(fragment
            .replace(/<br\s*\/?>/gi, '\n')
            .replace(/<\/(?:div|p|li|h\d|tr)>/gi, '\n')).text();
        return text
            .split('\n')
            .map(function (line) { return _this.clean(line); })
            .filter(Boolean);
    };
    NovelasTopcur.prototype.status = function (text) {
        if (!text)
            return undefined;
        if (/finaliz|complet|termin/i.test(text))
            return novelStatus_1.NovelStatus.Completed;
        if (/paus|hiatus/i.test(text))
            return novelStatus_1.NovelStatus.OnHiatus;
        if (/cancel|abandon/i.test(text))
            return novelStatus_1.NovelStatus.Cancelled;
        if (/activ|en curso|emisi[oó]n|publicando/i.test(text)) {
            return novelStatus_1.NovelStatus.Ongoing;
        }
        return undefined;
    };
    NovelasTopcur.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, body, isChapter, seen, listed, elsewhere, hosts, prefixOf, counts, commonPrefix, stripPrefix, chapters, bodyHtml, firstLink, header, labels, summary, start, parts, _i, _a, line, name, genres;
            var _this = this;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, this.document(novelPath)];
                    case 1:
                        $ = _b.sent();
                        body = $('.post-body').first();
                        if (!body.length) {
                            throw new Error('Novelas Topcur: the novel page has no content.');
                        }
                        isChapter = function (link) {
                            var path = _this.sitePath(link.attr('href'));
                            return (!!path && CHAPTER_PATH.test(path) && CHAPTER_TEXT.test(link.text()));
                        };
                        seen = new Set();
                        listed = [];
                        body.find('a[href]').each(function (_, el) {
                            var link = $(el);
                            if (!isChapter(link))
                                return;
                            var path = _this.sitePath(link.attr('href'));
                            var name = _this.clean(link.text());
                            if (!name || seen.has(path))
                                return;
                            seen.add(path);
                            listed.push({ name: name, path: path });
                        });
                        elsewhere = new Set();
                        body.find('a[href]').each(function (_, el) {
                            try {
                                var url = new URL($(el).attr('href') || '', _this.site);
                                if (!SITE_HOST.test(url.hostname) &&
                                    /^\/novela\/|^\/\d{4}\/\d{2}\//.test(url.pathname)) {
                                    elsewhere.add(url.hostname.replace(/^www\./i, ''));
                                }
                            }
                            catch (_a) {
                                // Ignore malformed links.
                            }
                        });
                        hosts = Array.from(elsewhere).join(', ');
                        if (!listed.length) {
                            throw new Error(hosts
                                ? "Novelas Topcur: los cap\u00EDtulos de esta novela est\u00E1n en ".concat(hosts, ", no en este blog.")
                                : 'Novelas Topcur: no chapters were found.');
                        }
                        prefixOf = function (name) { var _a; return ((_a = /^(.*?)\s*(?=\bcap[ií]tulo\b)/i.exec(name)) === null || _a === void 0 ? void 0 : _a[1]) || ''; };
                        counts = new Map();
                        listed.forEach(function (_a) {
                            var name = _a.name;
                            var prefix = prefixOf(name);
                            if (prefix)
                                counts.set(prefix, (counts.get(prefix) || 0) + 1);
                        });
                        commonPrefix = '';
                        counts.forEach(function (count, prefix) {
                            if (count > (counts.get(commonPrefix) || 0))
                                commonPrefix = prefix;
                        });
                        stripPrefix = (counts.get(commonPrefix) || 0) * 2 >= listed.length;
                        chapters = listed.map(function (_a) {
                            var _b, _c;
                            var name = _a.name, path = _a.path;
                            var chapterName = stripPrefix && commonPrefix && prefixOf(name) === commonPrefix
                                ? name.slice(commonPrefix.length).trim()
                                : name;
                            // Some lists only link the number.
                            if (/^\d+(?:\.\d+)?$/.test(chapterName)) {
                                chapterName = "Cap\u00EDtulo ".concat(chapterName);
                            }
                            var number = ((_b = /\bcap[ií]tulo\s*(\d+(?:\.\d+)?)/i.exec(name)) === null || _b === void 0 ? void 0 : _b[1]) ||
                                ((_c = /\bC(\d+(?:\.\d+)?)\b/.exec(name)) === null || _c === void 0 ? void 0 : _c[1]);
                            return {
                                name: chapterName,
                                path: path,
                                chapterNumber: number ? Number(number) : undefined,
                            };
                        });
                        bodyHtml = body.html() || '';
                        firstLink = /<a\b[^>]*href="[^"]*\/\d{4}\/\d{2}\/[^"]+"/i.exec(bodyHtml);
                        header = this.lines(firstLink ? bodyHtml.slice(0, firstLink.index) : bodyHtml);
                        labels = {};
                        header.forEach(function (line, index) {
                            var match = LABEL.exec(line);
                            if (!match)
                                return;
                            var key = match[1].toLowerCase().replace('é', 'e');
                            var value = match[2] || (LABEL.test(header[index + 1]) ? '' : header[index + 1]);
                            if (value && !labels[key])
                                labels[key] = value;
                        });
                        summary = '';
                        start = header.findIndex(function (line) { return SYNOPSIS_START.test(line); });
                        if (start >= 0) {
                            parts = [SYNOPSIS_START.exec(header[start])[1]];
                            for (_i = 0, _a = header.slice(start + 1); _i < _a.length; _i++) {
                                line = _a[_i];
                                if (SYNOPSIS_STOP.test(line) || SEPARATOR.test(line))
                                    break;
                                parts.push(line);
                            }
                            summary = parts.filter(Boolean).join('\n').slice(0, SUMMARY_LIMIT).trim();
                        }
                        if (hosts) {
                            summary += "".concat(summary ? '\n\n' : '', "Nota: los cap\u00EDtulos que faltan est\u00E1n en ").concat(hosts, ".");
                        }
                        name = this.titleCase(this.title($('h3.post-title, h1.post-title').first().text())) ||
                            this.title($('title').text()) ||
                            'Untitled';
                        genres = labels.genero || labels.generos;
                        return [2 /*return*/, {
                                path: novelPath,
                                name: name,
                                cover: this.cover(body.find('img[src]').first().attr('src')),
                                author: labels.autor,
                                genres: genres || undefined,
                                status: this.status(labels.estado),
                                summary: summary || undefined,
                                chapters: chapters,
                            }];
                }
            });
        });
    };
    NovelasTopcur.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var $, body, guard, last, chapter;
            var _this = this;
            var _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, this.document(chapterPath)];
                    case 1:
                        $ = _b.sent();
                        body = $('.post-body').first();
                        body
                            .find('script, style, noscript, iframe, ins, form, .adsbygoogle')
                            .remove();
                        // Drop the "Anterior - Índice - Siguiente" line and the author's sharing and
                        // donation lines. Only short blocks are touched so that a wrapper around
                        // the story text is never removed.
                        body.find('div, p, span').each(function (_, el) {
                            var text = _this.clean($(el).text());
                            if (text.length < 250 && (NAVIGATION.test(text) || isPromotion(text))) {
                                $(el).remove();
                            }
                        });
                        // Trim the empty and separator-only blocks left at the end, innermost first.
                        for (guard = 0; guard < 100; guard++) {
                            last = body
                                .find('*')
                                .filter(function (_, el) {
                                return !$(el).children().length && !$(el).is('img, br, hr, figure');
                            })
                                .last();
                            if (!last.length || !TRAILING.test(this.clean(last.text())))
                                break;
                            last.remove();
                        }
                        chapter = (((_a = body.html()) === null || _a === void 0 ? void 0 : _a.trim()) || '').replace(BLANK_BLOCKS, '<div><br></div>');
                        if (this.clean((0, cheerio_1.load)(chapter).text()).length < 100) {
                            throw new Error('Novelas Topcur: no readable chapter text found.');
                        }
                        return [2 /*return*/, chapter];
                }
            });
        });
    };
    NovelasTopcur.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var tokens, novels;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        tokens = this.normalize(searchTerm).split(/\s+/).filter(Boolean);
                        if (!tokens.length || pageNo > 1)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, this.catalogue()];
                    case 1:
                        novels = _a.sent();
                        return [2 /*return*/, novels.filter(function (novel) {
                                var name = _this.normalize(novel.name);
                                return tokens.every(function (token) { return name.includes(token); });
                            })];
                }
            });
        });
    };
    return NovelasTopcur;
}());
exports.default = new NovelasTopcur();
