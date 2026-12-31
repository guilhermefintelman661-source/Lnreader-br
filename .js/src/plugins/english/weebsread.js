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
var pluginError_1 = require("@libs/pluginError");
var cheerio_1 = require("cheerio");
/**
 * www.weebsread.com is a Blogger blog. Its labels carry the structure:
 * "novel" marks a novel's page, "chapter" a chapter, every novel has a label
 * of its own shared by its page and chapters, and "featured", "completed" and
 * "dropped" mark novels. Lists come from Blogger's JSON feeds (at most 150
 * entries per request, paged by start-index):
 *
 * - novels: `/feeds/posts/summary/-/novel`
 * - one novel: `/feeds/posts/default/<post id>` (details are in the post HTML)
 * - chapters: `/feeds/posts/summary/-/chapter/<novel label>`
 * - chapter: the post page, text in `#chapterContent`
 *
 * Paths are the post's own path, e.g. `2026/10/<slug>.html`.
 */
var SITE = 'https://www.weebsread.com/';
var PER_REQUEST = 150;
var MAX_PAGES = 40;
/**
 * True for attribute values that would run script when the reader follows
 * or loads them. Browsers ignore control characters and spaces inside a URL
 * scheme (`java&#10;script:`), so those are dropped first; the parser has
 * already decoded entities.
 */
function isUnsafeUrl(value) {
    // eslint-disable-next-line no-control-regex
    var url = value.replace(/[\u0000- \u007f]/g, '').toLowerCase();
    return (url.startsWith('javascript:') ||
        url.startsWith('vbscript:') ||
        (url.startsWith('data:') && !url.startsWith('data:image/')));
}
var STRUCTURE = {
    novel: true,
    chapter: true,
    featured: true,
    completed: true,
    dropped: true,
};
var clean = function (s) {
    return String(s !== null && s !== void 0 ? s : '')
        .replace(/[\u200B-\u200D\u2060\uFEFF]/g, '')
        .replace(/\s+/g, ' ')
        .trim();
};
var titleKey = function (s) {
    return clean(s)
        .toLowerCase()
        .replace(/[\u2018\u2019\u02bc]/g, "'")
        .replace(/[^a-z0-9]+/g, '');
};
var pathOf = function (url) {
    var _a;
    return ((_a = String(url || '').match(/^https?:\/\/(?:www\.)?weebsread\.com\/([^?#]+?)\/?(?:[?#].*)?$/i)) === null || _a === void 0 ? void 0 : _a[1]) || null;
};
var entryPath = function (e) { var _a; return pathOf((_a = (e.link || []).find(function (l) { return l.rel === 'alternate'; })) === null || _a === void 0 ? void 0 : _a.href); };
var labelsOf = function (e) {
    return (e.category || []).map(function (c) { return c.term; });
};
/** Feed thumbnails are 72px crops; ask Blogger's image server for 400px. */
var coverOf = function (e) {
    var _a;
    return (_a = e.media$thumbnail) === null || _a === void 0 ? void 0 : _a.url.replace(/\/s\d+(-c)?\//, '/s400/').replace(/=s\d+(-c)?$/, '=s400');
};
var WeebsReadPlugin = /** @class */ (function () {
    function WeebsReadPlugin() {
        this.id = 'weebsread';
        this.name = 'WeebsRead';
        this.icon = 'src/en/weebsread/icon.png';
        this.site = SITE;
        this.version = '1.0.0';
        // The blog's own labels for novels.
        this.filters = {
            label: {
                type: filterInputs_1.FilterTypes.Picker,
                label: 'Show',
                value: '',
                options: [
                    { label: 'All novels', value: '' },
                    { label: 'Featured', value: 'featured' },
                    { label: 'Translation completed', value: 'completed' },
                    { label: 'Translation dropped', value: 'dropped' },
                ],
            },
        };
        this.resolveUrl = function (path) { return SITE + path.replace(/^\/+/, ''); };
    }
    WeebsReadPlugin.prototype.json = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var r, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url, { headers: { Accept: 'application/json' } })];
                    case 1:
                        r = _b.sent();
                        (0, pluginError_1.checkResponse)(r);
                        _b.label = 2;
                    case 2:
                        _b.trys.push([2, 4, , 5]);
                        return [4 /*yield*/, r.json()];
                    case 3: return [2 /*return*/, (_b.sent())];
                    case 4:
                        _a = _b.sent();
                        throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, { url: url });
                    case 5: return [2 /*return*/];
                }
            });
        });
    };
    /**
     * Every entry of a feed, newest first, following its 150-entry pages.
     * Fails rather than return part of a feed: a chapter list that lost its
     * older entries would otherwise look complete.
     */
    WeebsReadPlugin.prototype.allEntries = function (base) {
        return __awaiter(this, void 0, void 0, function () {
            var entries, i, url, d, total, got;
            var _a, _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        entries = [];
                        i = 0;
                        _d.label = 1;
                    case 1:
                        if (!(i < MAX_PAGES)) return [3 /*break*/, 4];
                        url = base +
                            (base.includes('?') ? '&' : '?') +
                            'alt=json&orderby=published&max-results=' +
                            PER_REQUEST +
                            '&start-index=' +
                            (1 + entries.length);
                        return [4 /*yield*/, this.json(url)];
                    case 2:
                        d = _d.sent();
                        total = parseInt((_c = (_b = (_a = d.feed) === null || _a === void 0 ? void 0 : _a.openSearch$totalResults) === null || _b === void 0 ? void 0 : _b.$t) !== null && _c !== void 0 ? _c : '', 10);
                        if (!d.feed || isNaN(total)) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                message: "WeebsRead's feed gives no entry total.",
                                url: url,
                            });
                        }
                        got = d.feed.entry || [];
                        entries = entries.concat(got);
                        if (entries.length >= total)
                            return [2 /*return*/, entries];
                        if (!got.length) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                message: "WeebsRead's feed stopped at ".concat(entries.length, " of ").concat(total, " entries."),
                                url: url,
                            });
                        }
                        _d.label = 3;
                    case 3:
                        i++;
                        return [3 /*break*/, 1];
                    case 4: throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                        message: "WeebsRead's feed has more than ".concat(MAX_PAGES * PER_REQUEST, " entries."),
                        url: base,
                    });
                }
            });
        });
    };
    WeebsReadPlugin.prototype.novelEntries = function () {
        return __awaiter(this, void 0, void 0, function () {
            var entries;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, this.allEntries(SITE + 'feeds/posts/summary/-/novel')];
                    case 1:
                        entries = _a.sent();
                        if (!entries.length) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                message: 'WeebsRead\'s feed lists no novels (label "novel").',
                                url: SITE,
                            });
                        }
                        return [2 /*return*/, entries];
                }
            });
        });
    };
    WeebsReadPlugin.prototype.toNovels = function (entries) {
        var novels = [];
        for (var _i = 0, entries_1 = entries; _i < entries_1.length; _i++) {
            var e = entries_1[_i];
            var path = entryPath(e);
            if (path)
                novels.push({ name: clean(e.title.$t), path: path, cover: coverOf(e) });
        }
        return novels;
    };
    WeebsReadPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var label, entries, recent, rank_1, at_1;
            var _c, _d;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        if (pageNo > 1)
                            return [2 /*return*/, []]; // every novel comes on the first page
                        label = (_c = filters === null || filters === void 0 ? void 0 : filters.label) === null || _c === void 0 ? void 0 : _c.value;
                        return [4 /*yield*/, this.novelEntries()];
                    case 1:
                        entries = _e.sent();
                        if (label)
                            entries = entries.filter(function (e) { return labelsOf(e).includes(label); });
                        if (!showLatestNovels) return [3 /*break*/, 3];
                        return [4 /*yield*/, this.json(SITE +
                                'feeds/posts/summary/-/chapter?alt=json&orderby=published&max-results=' +
                                PER_REQUEST)];
                    case 2:
                        recent = _e.sent();
                        rank_1 = {};
                        (((_d = recent.feed) === null || _d === void 0 ? void 0 : _d.entry) || []).forEach(function (c, i) {
                            return labelsOf(c).forEach(function (l) {
                                if (!STRUCTURE[l] && rank_1[l] === undefined)
                                    rank_1[l] = i;
                            });
                        });
                        at_1 = function (e) {
                            return Math.min.apply(Math, __spreadArray([Infinity], labelsOf(e)
                                .map(function (l) { return rank_1[l]; })
                                .filter(function (x) { return x !== undefined; }), false));
                        };
                        entries = entries
                            .map(function (e, i) { return ({ e: e, r: at_1(e), i: i }); })
                            .sort(function (a, b) { return a.r - b.r || a.i - b.i; })
                            .map(function (x) { return x.e; });
                        _e.label = 3;
                    case 3: return [2 /*return*/, this.toNovels(entries)];
                }
            });
        });
    };
    WeebsReadPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var want, _a;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        want = titleKey(searchTerm);
                        _a = this.toNovels;
                        return [4 /*yield*/, this.novelEntries()];
                    case 1: return [2 /*return*/, _a.apply(this, [_b.sent()]).filter(function (n) { return !want || titleKey(n.name).includes(want); })];
                }
            });
        });
    };
    WeebsReadPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var path, entry, labels, own, postId, full, _a, $, status, synopsis, author, name, prefix, seen, posted, last, chapters, novel, cover, s, genres;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        path = novelPath.replace(/^\/+|\/+$/g, '');
                        return [4 /*yield*/, this.novelEntries()];
                    case 1:
                        entry = (_d.sent()).find(function (e) { return entryPath(e) === path; });
                        if (!entry) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.NovelNotFound, { url: SITE + path });
                        }
                        labels = labelsOf(entry);
                        own = labels.filter(function (l) { return !STRUCTURE[l]; });
                        if (own.length !== 1) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                message: "WeebsRead's novel \"".concat(clean(entry.title.$t), "\" has ").concat(own.length, " labels of its own (").concat(own.join(', '), "); its chapters are found by exactly one."),
                                url: SITE + path,
                            });
                        }
                        postId = (_b = entry.id.$t.match(/post-(\d+)$/)) === null || _b === void 0 ? void 0 : _b[1];
                        if (!postId) return [3 /*break*/, 3];
                        return [4 /*yield*/, this.json(SITE + 'feeds/posts/default/' + postId + '?alt=json')];
                    case 2:
                        _a = (_d.sent())
                            .entry;
                        return [3 /*break*/, 4];
                    case 3:
                        _a = undefined;
                        _d.label = 4;
                    case 4:
                        full = _a;
                        $ = (0, cheerio_1.load)(((_c = full === null || full === void 0 ? void 0 : full.content) === null || _c === void 0 ? void 0 : _c.$t) || '');
                        status = '';
                        $('span').each(function (_, el) {
                            if (!status && clean($(el).text()) === 'Status:') {
                                status = clean($(el).next('span').text());
                            }
                        });
                        synopsis = $('#synopsis p')
                            .map(function (_, p) { return clean($(p).text()); })
                            .get()
                            .filter(Boolean);
                        if (!synopsis.length) {
                            synopsis = $('.screen-reader-only p')
                                .map(function (_, p) { return clean($(p).text()); })
                                .get()
                                .filter(Boolean);
                        }
                        if (labels.includes('dropped')) {
                            synopsis.push('WeebsRead marks this translation as dropped.');
                        }
                        else if (labels.includes('completed')) {
                            synopsis.push('WeebsRead marks this translation as completed.');
                        }
                        author = clean($('p')
                            .filter(function (_, p) { return /^By\b/.test(clean($(p).text())); })
                            .first()
                            .find('span')
                            .first()
                            .text());
                        name = clean(entry.title.$t);
                        prefix = new RegExp('^' +
                            name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') +
                            '\\s*[-\u2013\u2014:]\\s*', 'i');
                        seen = {};
                        return [4 /*yield*/, this.allEntries(SITE + 'feeds/posts/summary/-/chapter/' + encodeURIComponent(own[0]))];
                    case 5:
                        posted = (_d.sent())
                            .map(function (c) {
                            var _a, _b;
                            var title = clean(c.title.$t);
                            var num = (_a = title.match(/chapter\s*([0-9]+(?:\.[0-9]+)?)/i)) === null || _a === void 0 ? void 0 : _a[1];
                            return {
                                name: title.replace(prefix, '') || title,
                                path: entryPath(c) || '',
                                releaseTime: (_b = c.published) === null || _b === void 0 ? void 0 : _b.$t,
                                chapterNumber: num ? parseFloat(num) : undefined,
                            };
                        })
                            .filter(function (c) {
                            if (!c.path || seen[c.path])
                                return false;
                            seen[c.path] = true;
                            return true;
                        })
                            .sort(function (a, b) {
                            return String(a.releaseTime).localeCompare(String(b.releaseTime));
                        });
                        last = 0;
                        chapters = posted
                            .map(function (c, i) {
                            var _a;
                            if (c.chapterNumber !== undefined)
                                last = c.chapterNumber;
                            return {
                                c: c,
                                key: (_a = c.chapterNumber) !== null && _a !== void 0 ? _a : last,
                                numbered: c.chapterNumber !== undefined ? 0 : 1,
                                i: i,
                            };
                        })
                            .sort(function (a, b) { return a.key - b.key || a.numbered - b.numbered || a.i - b.i; })
                            .map(function (x) { return x.c; });
                        novel = { path: path, name: name, chapters: chapters };
                        cover = $('img[alt="Novel Cover"]').first().attr('src') || coverOf(entry);
                        if (cover)
                            novel.cover = cover;
                        if (synopsis.length)
                            novel.summary = synopsis.join('\n\n');
                        if (author)
                            novel.author = author;
                        s = status.toLowerCase();
                        if (s.includes('ongoing'))
                            novel.status = novelStatus_1.NovelStatus.Ongoing;
                        else if (s.includes('complete'))
                            novel.status = novelStatus_1.NovelStatus.Completed;
                        else if (s.includes('hiatus'))
                            novel.status = novelStatus_1.NovelStatus.OnHiatus;
                        else if (labels.includes('dropped'))
                            novel.status = novelStatus_1.NovelStatus.Cancelled;
                        genres = $('.genre-tag')
                            .map(function (_, g) { return clean($(g).text()); })
                            .get();
                        if (genres.length)
                            novel.genres = genres.join(', ');
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    WeebsReadPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var url, r, $, _a, content;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        url = SITE + chapterPath.replace(/^\/+/, '');
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url, { headers: { Accept: 'text/html' } })];
                    case 1:
                        r = _b.sent();
                        (0, pluginError_1.checkResponse)(r, { notFoundCode: pluginError_1.PluginError.ChapterNotFound });
                        _a = cheerio_1.load;
                        return [4 /*yield*/, r.text()];
                    case 2:
                        $ = _a.apply(void 0, [_b.sent()]);
                        content = $('#chapterContent').first();
                        if (!content.length) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                message: "WeebsRead's chapter page has no #chapterContent block.",
                                url: url,
                            });
                        }
                        // Embedded documents and page-level tags can run script or reroute links.
                        content
                            .find('script, style, noscript, ins, iframe, frame, frameset, object, embed, ' +
                            'applet, svg, math, template, base, meta, link, button, form')
                            .remove();
                        content.find('*').each(function (_, el) {
                            for (var _i = 0, _a = Object.keys(el.attribs); _i < _a.length; _i++) {
                                var attr = _a[_i];
                                if (/^on/i.test(attr) || isUnsafeUrl(el.attribs[attr])) {
                                    $(el).removeAttr(attr);
                                }
                            }
                        });
                        if (clean(content.text()).length < 20) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, { url: url });
                        }
                        if (content.find('p').length)
                            return [2 /*return*/, content.html() || ''];
                        // Lines separated by <br>, with zero-width spaces on the blank ones.
                        return [2 /*return*/, String(content.html() || '')
                                .split(/<br\s*\/?>/i)
                                .map(function (line) {
                                return line
                                    .replace(/[\u200B-\u200D\u2060\uFEFF]/g, '')
                                    .replace(/&nbsp;/g, ' ')
                                    .trim();
                            })
                                .filter(function (line) {
                                var l = (0, cheerio_1.load)(line).root();
                                return clean(l.text()) || l.find('img[src]').length;
                            })
                                .map(function (line) { return '<p>' + line + '</p>'; })
                                .join('\n')];
                }
            });
        });
    };
    return WeebsReadPlugin;
}());
exports.default = new WeebsReadPlugin();
