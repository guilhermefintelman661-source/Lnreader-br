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
var novelStatus_1 = require("@libs/novelStatus");
var pluginError_1 = require("@libs/pluginError");
var cheerio_1 = require("cheerio");
/**
 * novelscroll.com is WordPress (GeneratePress) on WordPress.com hosting.
 *
 * - catalogue: `/genre/all/`, every novel on one page (`div.manga-item` cards
 *   linking to `/manga/<slug>/`)
 * - latest: the homepage's "Latest Releases" (`.ns-lr .ns-li`)
 * - novel: `/manga/<slug>/` redirects to the novel's page; `.ns-hd` holds
 *   title, status and cover, `.ns-sum` the synopsis, `.auto-toc` every chapter
 *   in reading order; premium chapters are on Patreon and not listed
 * - chapter: the post's `div.entry-content`
 *
 * The site makes every client that names itself a browser pass a JavaScript
 * check ("Checking your browser...") and serves its pages to other clients,
 * so this plugin names itself in its User-Agent instead of sending the app's
 * browser one. It solves no check. Its uploads answer a browser user agent
 * with the check page too; the same files load through the site's Jetpack
 * image CDN (i0.wp.com).
 *
 * Paths: `manga/<slug>` for a novel in the catalogue, the novel page's own
 * slug for one that is not; the post's own path for a chapter.
 */
var SITE = 'https://novelscroll.com/';
var VERSION = '1.0.0';
var HEADERS = {
    'User-Agent': 'LNReader-NovelScroll/' +
        VERSION +
        ' (+https://github.com/LNReader/lnreader-plugins)',
    'Accept': 'text/html',
};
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
var NOVEL_PATH = /^(?:manga\/)?[^/?#]+$/;
var clean = function (s) {
    return String(s !== null && s !== void 0 ? s : '')
        .replace(/\s+/g, ' ')
        .trim();
};
/**
 * Title key for matching the homepage's entries to the catalogue's; the
 * homepage may add a short form in brackets: "... BL Novel (MHIPBLN)".
 */
var titleKey = function (s) {
    return clean(s)
        .replace(/\s*\([A-Z0-9]{2,12}\)$/, '')
        .toLowerCase()
        .replace(/[‘’ʼ]/g, "'")
        .replace(/[^a-z0-9]+/g, '');
};
var cdn = function (u) {
    if (!u)
        return undefined;
    var m = u.match(/^https?:\/\/(?:www\.)?novelscroll\.com\/(wp-content\/uploads\/[^?#]+)/i);
    if (!m)
        return u;
    var rest = m[1];
    try {
        rest = decodeURI(rest);
    }
    catch (_a) {
        // keep as given
    }
    return 'https://i0.wp.com/novelscroll.com/' + encodeURI(rest) + '?ssl=1';
};
var pathOf = function (url) {
    var m = String(url || '').match(/^https?:\/\/(?:www\.)?novelscroll\.com\/([^#]+?)\/?(?:#.*)?$/i);
    return m ? m[1] : null;
};
var urlOf = function (path) {
    var p = path.replace(/^\/+|\/+$/g, '');
    return SITE + p + (p.includes('?') ? '' : '/');
};
/** "02-12-2026" -> "2026-12-02" */
var isoDate = function (text) {
    var m = clean(text).match(/^(\d{2})-(\d{2})-(\d{4})$/);
    return m ? m[3] + '-' + m[2] + '-' + m[1] : undefined;
};
var styleUrl = function (style) { var _a; return (_a = (style || '').match(/url\((['"]?)([^'")]+)\1\)/)) === null || _a === void 0 ? void 0 : _a[2]; };
var NovelScrollPlugin = /** @class */ (function () {
    function NovelScrollPlugin() {
        this.id = 'novelscroll';
        this.name = 'NovelScroll';
        this.icon = 'src/en/novelscroll/icon.png';
        this.site = SITE;
        this.version = VERSION;
        this.imageRequestInit = { headers: { 'User-Agent': HEADERS['User-Agent'] } };
        this.resolveUrl = function (path) { return urlOf(path); };
    }
    NovelScrollPlugin.prototype.fetchPage = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var r, html;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url, { headers: HEADERS })];
                    case 1:
                        r = _a.sent();
                        return [4 /*yield*/, r.text()];
                    case 2:
                        html = _a.sent();
                        if (/<title>\s*Checking your browser/i.test(html)) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.Captcha, {
                                status: r.status,
                                message: 'NovelScroll answered with its "Checking your browser..." page, which only a browser can pass. Read it in WebView for now.',
                                url: url,
                            });
                        }
                        (0, pluginError_1.checkResponse)(r);
                        return [2 /*return*/, (0, cheerio_1.load)(html)];
                }
            });
        });
    };
    NovelScrollPlugin.prototype.layoutChanged = function (what, url) {
        return (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
            message: "NovelScroll's ".concat(what, ": its layout changed."),
            url: url,
        });
    };
    NovelScrollPlugin.prototype.catalogue = function () {
        return __awaiter(this, void 0, void 0, function () {
            var url, $, novels, seen;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        url = SITE + 'genre/all/';
                        return [4 /*yield*/, this.fetchPage(url)];
                    case 1:
                        $ = _a.sent();
                        novels = [];
                        seen = {};
                        $('div.manga-item').each(function (_, el) {
                            var link = $(el).find('h3.manga-title a').first();
                            var path = pathOf(link.attr('href'));
                            if (!path || !/^manga\/[^/]+$/.test(path) || seen[path])
                                return;
                            seen[path] = true;
                            novels.push({
                                name: clean(link.text()),
                                path: path,
                                cover: cdn($(el).find('img').first().attr('src')),
                            });
                        });
                        if (!novels.length)
                            throw this.layoutChanged('catalogue has no novels', url);
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    NovelScrollPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var all, $, items, byTitle, novels, seen;
            var showLatestNovels = _b.showLatestNovels;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        if (pageNo > 1)
                            return [2 /*return*/, []]; // the catalogue is one page
                        return [4 /*yield*/, this.catalogue()];
                    case 1:
                        all = _c.sent();
                        if (!showLatestNovels)
                            return [2 /*return*/, all];
                        return [4 /*yield*/, this.fetchPage(SITE)];
                    case 2:
                        $ = _c.sent();
                        items = $('.ns-lr .ns-li');
                        if (!items.length) {
                            throw this.layoutChanged('homepage has no "Latest Releases"', SITE);
                        }
                        byTitle = {};
                        all.forEach(function (n) { return (byTitle[titleKey(n.name)] = n); });
                        novels = [];
                        seen = {};
                        items.each(function (_, el) {
                            var link = $(el).find('a.ns-lt').first();
                            var title = clean(link.text());
                            var novel = byTitle[titleKey(title)];
                            if (!novel) {
                                var path = pathOf(link.attr('href'));
                                if (!path || !NOVEL_PATH.test(path))
                                    return;
                                novel = {
                                    name: title,
                                    path: path,
                                    cover: cdn(styleUrl($(el).find('.ns-th').first().attr('style'))),
                                };
                            }
                            if (seen[novel.path])
                                return;
                            seen[novel.path] = true;
                            novels.push(novel);
                        });
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    NovelScrollPlugin.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var want, all;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        // The site's own search lists chapter posts; the catalogue is one page, so
                        // novels are matched by title there.
                        if (pageNo > 1)
                            return [2 /*return*/, []];
                        want = titleKey(searchTerm);
                        return [4 /*yield*/, this.catalogue()];
                    case 1:
                        all = _a.sent();
                        return [2 /*return*/, want ? all.filter(function (n) { return titleKey(n.name).includes(want); }) : all];
                }
            });
        });
    };
    NovelScrollPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var path, url, $, name, summary, toc, chapters, seen, novel, cover, status;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        path = novelPath.replace(/^\/+|\/+$/g, '');
                        if (!NOVEL_PATH.test(path)) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.NovelNotFound, {
                                message: 'Not a NovelScroll novel path: ' + novelPath,
                            });
                        }
                        url = urlOf(path);
                        return [4 /*yield*/, this.fetchPage(url)];
                    case 1:
                        $ = _a.sent();
                        name = clean($('.ns-hd .ns-hd-t').first().text());
                        if (!name)
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.NovelNotFound, { url: url });
                        summary = $('.ns-sum .ns-sb p')
                            .filter(function (_, p) { return !$(p).find('a').length; })
                            .map(function (_, p) { return clean($(p).text()); })
                            .get()
                            .filter(Boolean);
                        if ($('.nsp-toc').length) {
                            summary.push("Premium (advance) chapters are on the translator's Patreon and are not listed here.");
                        }
                        toc = $('.auto-toc');
                        if (!toc.length)
                            throw this.layoutChanged('novel page has no chapter list', url);
                        chapters = [];
                        seen = {};
                        toc.find('a[href]').each(function (_, el) {
                            var a = $(el);
                            var chapterPath = pathOf(a.attr('href'));
                            if (!chapterPath || seen[chapterPath])
                                return;
                            seen[chapterPath] = true;
                            var date = clean(a.find('span').first().text());
                            chapters.push({
                                name: clean(a.clone().children('span').remove().end().text()),
                                path: chapterPath,
                                releaseTime: isoDate(date),
                                chapterNumber: chapters.length + 1,
                            });
                        });
                        novel = { path: path, name: name, chapters: chapters };
                        cover = cdn(styleUrl($('.ns-hd .ns-cv').first().attr('style')));
                        if (cover)
                            novel.cover = cover;
                        if (summary.length)
                            novel.summary = summary.join('\n\n');
                        status = clean($('.ns-hd .ns-bd').first().text()).toLowerCase();
                        if (status.includes('ongoing'))
                            novel.status = novelStatus_1.NovelStatus.Ongoing;
                        else if (status.includes('complete'))
                            novel.status = novelStatus_1.NovelStatus.Completed;
                        else if (status.includes('hiatus'))
                            novel.status = novelStatus_1.NovelStatus.OnHiatus;
                        else if (status.includes('drop'))
                            novel.status = novelStatus_1.NovelStatus.Cancelled;
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    NovelScrollPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var url, $, body, blocks;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        url = urlOf(chapterPath);
                        return [4 /*yield*/, this.fetchPage(url)];
                    case 1:
                        $ = _a.sent();
                        body = $('article div.inside-article div.entry-content').first();
                        if (!body.length)
                            throw this.layoutChanged('chapter page has no text', url);
                        blocks = body.children('p, h1, h2, h3, h4, h5, h6, blockquote, hr, ul, ol, figure, table, pre');
                        // Embedded documents and page-level tags can run script or reroute links.
                        blocks
                            .find('script, style, noscript, ins, iframe, frame, frameset, object, embed, ' +
                            'applet, svg, math, template, base, meta, link, button, form')
                            .remove();
                        blocks.find('img').each(function (_, img) {
                            var src = $(img).attr('src');
                            $(img).attr('src', cdn(src) || src || '');
                        });
                        blocks.add(blocks.find('*')).each(function (_, el) {
                            for (var _i = 0, _a = Object.keys(el.attribs); _i < _a.length; _i++) {
                                var attr = _a[_i];
                                if (/^on/i.test(attr) || isUnsafeUrl(el.attribs[attr])) {
                                    $(el).removeAttr(attr);
                                }
                            }
                        });
                        if (clean(blocks.text()).length < 20) {
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, { url: url });
                        }
                        return [2 /*return*/, blocks
                                .map(function (_, b) { return $.html(b); })
                                .get()
                                .join('\n')];
                }
            });
        });
    };
    return NovelScrollPlugin;
}());
exports.default = new NovelScrollPlugin();
