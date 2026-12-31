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
exports.ReadNovelFullPlugin = void 0;
var htmlparser2_1 = require("htmlparser2");
var fetch_1 = require("@libs/fetch");
var novelStatus_1 = require("@libs/novelStatus");
var storage_1 = require("@libs/storage");
var pluginError_1 = require("@libs/pluginError");
var cheerio_1 = require("cheerio");
var NOT_FOUND_TITLE_REGEX = /^(?:error\s*)?404\b|\b404\s*(?:error|not found|page not found)\b|\bpage not found\b/i;
var RATE_LIMIT_REGEX = /\b(?:you are being rate limited|too many requests)\b/i;
var ALERT_RATE_LIMIT_REGEX = /rate.?limit|too (?:many|fast)|wait\s+\d+|(?:every|in)\s+\d+\s*(?:sec|second|s\b)/i;
var APP_STORE_URL_REGEX = /^https?:\/\/(?:play\.google\.com|apps\.apple\.com)\//i;
var TITLE_TAG_REGEX = /<title[^>]*>([^<]*)<\/title>/i;
var IMG_TAG_REGEX = /<img\b/i;
var SCRIPT_TAG_REGEX = /<script\b[^>]*>[\s\S]*?<\/script>/gi;
var STYLE_TAG_REGEX = /<style\b[^>]*>[\s\S]*?<\/style>/gi;
var HTML_COMMENT_REGEX = /<!--[\s\S]*?-->/g;
var HTML_TAG_REGEX = /<[^>]*>/g;
var NBSP_ENTITY_REGEX = /&nbsp;/gi;
var DOUBLE_QUOTE_REGEX = /"/g;
var COLLAPSE_WS_REGEX = /\s+/g;
var WORD_START_REGEX = /\b\w/g;
var DIGITS_REGEX = /\d+/;
var TOTAL_CHAPTERS_REGEX = /totalChapters:\s*(\d+)/;
var SOURCE_ID_REGEX = /sourceid=(\d+)/;
var ALERT_CALL_REGEX = /alert\((.*?)\)/;
var QUOTED_STRING_REGEX = /^(['"])(.*)\1$/;
var NOVEL_STATUS_MAP = {
    ongoing: novelStatus_1.NovelStatus.Ongoing,
    hiatus: novelStatus_1.NovelStatus.OnHiatus,
    dropped: novelStatus_1.NovelStatus.Cancelled,
    cancelled: novelStatus_1.NovelStatus.Cancelled,
    completed: novelStatus_1.NovelStatus.Completed,
};
var ParsingState;
(function (ParsingState) {
    ParsingState[ParsingState["Idle"] = 0] = "Idle";
    ParsingState[ParsingState["Info"] = 1] = "Info";
    ParsingState[ParsingState["Cover"] = 2] = "Cover";
    ParsingState[ParsingState["Author"] = 3] = "Author";
    ParsingState[ParsingState["Genres"] = 4] = "Genres";
    ParsingState[ParsingState["Status"] = 5] = "Status";
    ParsingState[ParsingState["Hidden"] = 6] = "Hidden";
    ParsingState[ParsingState["Summary"] = 7] = "Summary";
    ParsingState[ParsingState["Stopped"] = 8] = "Stopped";
    ParsingState[ParsingState["Chapter"] = 9] = "Chapter";
    ParsingState[ParsingState["ChapterList"] = 10] = "ChapterList";
    ParsingState[ParsingState["NovelName"] = 11] = "NovelName";
    ParsingState[ParsingState["NovelList"] = 12] = "NovelList";
})(ParsingState || (ParsingState = {}));
var SPAN_TITLE_STATE = {
    Genre: ParsingState.Genres,
    Author: ParsingState.Author,
    Status: ParsingState.Status,
};
var pickCoverAttr = function (attribs) {
    var a = attribs['data-src'];
    if (a && !a.startsWith('data:'))
        return a;
    var b = attribs['data-cfsrc'];
    if (b && !b.startsWith('data:'))
        return b;
    var c = attribs['data-original'];
    if (c && !c.startsWith('data:'))
        return c;
    var d = attribs.src;
    if (d && !d.startsWith('data:'))
        return d;
    return undefined;
};
var escapeMap = {
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
    '\xA0': '&nbsp;',
    '\u200C': '',
};
var escapeHtmlRegex = /[&<>"'\xA0\u200C]/g;
var escapeHtml = function (text) {
    return text.replace(escapeHtmlRegex, function (char) { return escapeMap[char]; });
};
var ReadNovelFullPlugin = /** @class */ (function () {
    function ReadNovelFullPlugin(metadata) {
        var _a, _b, _c;
        this.lastPage = null;
        this.lastSearch = null;
        this.searchInterval = 3400;
        this.id = metadata.id;
        this.name = metadata.sourceName;
        this.icon = "multisrc/readnovelfull/".concat(metadata.id.toLowerCase(), "/icon.png");
        this.site = metadata.sourceSite;
        var versionIncrements = ((_a = metadata.options) === null || _a === void 0 ? void 0 : _a.versionIncrements) || 0;
        this.version = "2.4.".concat(versionIncrements);
        this.options = metadata.options;
        this.filters = metadata.filters;
        if ((_b = this.options) === null || _b === void 0 ? void 0 : _b.hasLocked) {
            this.pluginSettings = {
                hideLocked: {
                    value: false,
                    label: 'Hide locked chapters',
                    type: 'Switch',
                },
            };
        }
        if ((_c = this.options) === null || _c === void 0 ? void 0 : _c.imageReferer) {
            this.imageRequestInit = {
                headers: {
                    'Referer': this.site,
                },
            };
        }
    }
    ReadNovelFullPlugin.prototype.resolvePath = function (href) {
        if (href.startsWith('/'))
            return href.substring(1);
        if (href.startsWith('http')) {
            var schemeEnd = href.indexOf('://');
            if (schemeEnd !== -1) {
                var authorityStart = schemeEnd + 3;
                var pathEnd = href.length;
                var queryIdx = href.indexOf('?', authorityStart);
                if (queryIdx !== -1 && queryIdx < pathEnd)
                    pathEnd = queryIdx;
                var hashIdx = href.indexOf('#', authorityStart);
                if (hashIdx !== -1 && hashIdx < pathEnd)
                    pathEnd = hashIdx;
                var pathStart = href.indexOf('/', authorityStart);
                if (pathStart === -1 || pathStart >= pathEnd)
                    return '';
                return href.slice(pathStart + 1, pathEnd);
            }
        }
        return href;
    };
    ReadNovelFullPlugin.prototype.resolveCover = function (cover) {
        if (!cover)
            return undefined;
        return cover.startsWith('http') ? cover : new URL(cover, this.site).href;
    };
    ReadNovelFullPlugin.prototype.sleep = function (ms) {
        return __awaiter(this, void 0, void 0, function () {
            return __generator(this, function (_a) {
                return [2 /*return*/, new Promise(function (resolve) { return setTimeout(resolve, ms); })];
            });
        });
    };
    ReadNovelFullPlugin.prototype.throwIfErrorPage = function (html, url, notFoundCode) {
        if (notFoundCode) {
            var titleMatch = html.match(TITLE_TAG_REGEX);
            var title = titleMatch ? titleMatch[1].trim() : '';
            if (title && NOT_FOUND_TITLE_REGEX.test(title)) {
                throw (0, pluginError_1.createPluginError)(notFoundCode, { status: 404, url: url });
            }
        }
        if (RATE_LIMIT_REGEX.test(html)) {
            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.RateLimited, { status: 429, url: url });
        }
    };
    ReadNovelFullPlugin.prototype.hasReadableContent = function (html) {
        if (IMG_TAG_REGEX.test(html))
            return true;
        return (html
            .replace(SCRIPT_TAG_REGEX, '')
            .replace(STYLE_TAG_REGEX, '')
            .replace(HTML_COMMENT_REGEX, '')
            .replace(HTML_TAG_REGEX, '')
            .replace(NBSP_ENTITY_REGEX, ' ')
            .trim().length > 0);
    };
    ReadNovelFullPlugin.prototype.checkAppStoreRedirect = function (responseUrl) {
        if (responseUrl && APP_STORE_URL_REGEX.test(responseUrl)) {
            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                message: 'Site redirected to an app store; content is unavailable on the web.',
                url: responseUrl,
            });
        }
    };
    ReadNovelFullPlugin.prototype.fetchText = function (url, options) {
        return __awaiter(this, void 0, void 0, function () {
            var response, responseUrl, body;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url, options === null || options === void 0 ? void 0 : options.fetchInit)];
                    case 1:
                        response = _a.sent();
                        if ((options === null || options === void 0 ? void 0 : options.allowNotFound) && response.status === 404) {
                            return [2 /*return*/, { body: '', url: response.url || url, notFound: true }];
                        }
                        (0, pluginError_1.checkResponse)(response, { notFoundCode: options === null || options === void 0 ? void 0 : options.notFoundCode });
                        responseUrl = response.url || url;
                        this.checkAppStoreRedirect(responseUrl);
                        return [4 /*yield*/, response.text()];
                    case 2:
                        body = _a.sent();
                        (0, pluginError_1.assertNoChallenge)(body, url, response.url);
                        return [2 /*return*/, { body: body, url: responseUrl, notFound: false }];
                }
            });
        });
    };
    ReadNovelFullPlugin.prototype.shouldHideLocked = function () {
        if (!this.options.hasLocked)
            return false;
        var raw = storage_1.storage.get('hideLocked');
        return raw === true || raw === 'true';
    };
    ReadNovelFullPlugin.prototype.parseJsonObject = function (body, responseUrl) {
        var json = null;
        try {
            json = JSON.parse(body);
        }
        catch (_a) {
            this.throwIfErrorPage(body, responseUrl, pluginError_1.PluginError.NovelNotFound);
            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                message: 'Source returned an unexpected chapter list.',
                url: responseUrl,
            });
        }
        if (!json || typeof json !== 'object' || Array.isArray(json)) {
            this.throwIfErrorPage(body, responseUrl, pluginError_1.PluginError.NovelNotFound);
            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                message: 'Source returned an unexpected chapter list.',
                url: responseUrl,
            });
        }
        return json;
    };
    ReadNovelFullPlugin.prototype.parseChapterOptionJson = function (body, responseUrl, hideLocked) {
        var _a, _b;
        var payload = this.parseJsonObject(body, responseUrl);
        if (payload.success === false || !Array.isArray(payload.chapters)) {
            this.throwIfErrorPage(body, responseUrl, pluginError_1.PluginError.NovelNotFound);
            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                message: 'Source returned an unexpected chapter list.',
                url: responseUrl,
            });
        }
        var chapters = [];
        for (var _i = 0, _c = payload.chapters; _i < _c.length; _i++) {
            var item = _c[_i];
            if (!item || typeof item !== 'object')
                continue;
            var rawName = (_a = item.chapter_name) === null || _a === void 0 ? void 0 : _a.trim();
            var rawUrl = (_b = item.url) === null || _b === void 0 ? void 0 : _b.trim();
            if (!rawName || !rawUrl)
                continue;
            var isLocked = Boolean(item.premium || item.platinum);
            if (isLocked && hideLocked)
                continue;
            chapters.push({
                name: isLocked ? "\uD83D\uDD12 ".concat(rawName) : rawName,
                path: this.resolvePath(rawUrl),
                releaseTime: null,
            });
        }
        return chapters;
    };
    ReadNovelFullPlugin.prototype.parseAjaxJson = function (body, responseUrl) {
        var json = this.parseJsonObject(body, responseUrl);
        if (typeof json.html !== 'string') {
            this.throwIfErrorPage(body, responseUrl, pluginError_1.PluginError.NovelNotFound);
            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                message: 'Source returned an unexpected chapter list.',
                url: responseUrl,
            });
        }
        return json;
    };
    ReadNovelFullPlugin.prototype.parseNovels = function (html) {
        var _this = this;
        var novels = [];
        var tempNovel = {};
        var depth;
        var listClass = this.options.listClass;
        var isListStart = function (cls) {
            if (!cls)
                return false;
            if (listClass) {
                return (cls === listClass ||
                    cls.startsWith(listClass + ' ') ||
                    cls.endsWith(' ' + listClass) ||
                    cls.includes(' ' + listClass + ' '));
            }
            return cls.includes('archive') || cls === 'col-content'; // legacy behaviour
        };
        var stateStack = [ParsingState.Idle];
        var currentState = function () { return stateStack[stateStack.length - 1]; };
        var pushState = function (state) { return stateStack.push(state); };
        var popState = function () {
            return stateStack.length > 1 ? stateStack.pop() : currentState();
        };
        var parser = new htmlparser2_1.Parser({
            onopentag: function (name, attribs) {
                var state = currentState();
                if (isListStart(attribs.class) &&
                    (!listClass || state === ParsingState.Idle)) {
                    pushState(ParsingState.NovelList);
                    depth = 0;
                }
                if (state !== ParsingState.NovelList &&
                    state !== ParsingState.NovelName)
                    return;
                switch (name) {
                    case 'img':
                        {
                            var cover = pickCoverAttr(attribs);
                            var resolvedCover = _this.resolveCover(cover);
                            if (resolvedCover) {
                                tempNovel.cover = resolvedCover;
                            }
                        }
                        break;
                    case 'h3':
                        if (state === ParsingState.NovelList) {
                            pushState(ParsingState.NovelName);
                        }
                        break;
                    case 'a':
                        if (state === ParsingState.NovelName) {
                            var href = attribs.href;
                            if (href) {
                                tempNovel.path = _this.resolvePath(href);
                                tempNovel.name = attribs.title;
                            }
                        }
                        break;
                    case 'div':
                        depth++;
                        break;
                    default:
                        return;
                }
            },
            onclosetag: function (name) {
                var state = currentState();
                if (name === 'a' && state === ParsingState.NovelName) {
                    if (tempNovel.name && tempNovel.path) {
                        novels.push(tempNovel);
                    }
                    tempNovel = {};
                    popState();
                }
                if (name === 'div' && state === ParsingState.NovelList) {
                    depth--;
                    if (depth < 0)
                        popState();
                }
            },
        });
        parser.write(html);
        parser.end();
        return novels;
    };
    // ===========================================================================
    //                              HELPERS (chapter-list pagination)
    // ===========================================================================
    ReadNovelFullPlugin.prototype.parseChapterListFragment = function (html, startIndex) {
        var chapters = [];
        var tempChapter = {};
        var i = startIndex;
        var inChapter = false;
        var parser = new htmlparser2_1.Parser({
            onopentag: function (name, attribs) {
                if (name === 'a' && attribs.href) {
                    i++;
                    inChapter = true;
                    tempChapter.name = attribs.title || "Chapter ".concat(i);
                    tempChapter.releaseTime = null;
                    tempChapter.chapterNumber = i;
                    tempChapter.path = attribs.href.startsWith('/')
                        ? attribs.href.substring(1)
                        : attribs.href;
                }
            },
            onclosetag: function (name) {
                if (name === 'a' && inChapter) {
                    if (tempChapter.name && tempChapter.path) {
                        chapters.push(tempChapter);
                    }
                    tempChapter = {};
                    inChapter = false;
                }
            },
        });
        parser.write(html);
        parser.end();
        return chapters;
    };
    ReadNovelFullPlugin.prototype.fetchAllChaptersViaJsonAjax = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var pageSize, rateLimitState, first, allChapters, page, result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        pageSize = 40;
                        rateLimitState = { backoffUntil: 0 };
                        return [4 /*yield*/, this.fetchChapterPageWithRetry(novelPath, 1, pageSize, rateLimitState)];
                    case 1:
                        first = _a.sent();
                        allChapters = __spreadArray([], first.chapters, true);
                        if (!(first.totalPages > 1)) return [3 /*break*/, 5];
                        page = 2;
                        _a.label = 2;
                    case 2:
                        if (!(page <= first.totalPages)) return [3 /*break*/, 5];
                        return [4 /*yield*/, this.fetchChapterPageWithRetry(novelPath, page, pageSize, rateLimitState)];
                    case 3:
                        result = _a.sent();
                        allChapters.push.apply(allChapters, result.chapters);
                        _a.label = 4;
                    case 4:
                        page++;
                        return [3 /*break*/, 2];
                    case 5: return [2 /*return*/, allChapters];
                }
            });
        });
    };
    ReadNovelFullPlugin.prototype.fetchChapterPageWithRetry = function (novelPath, page, pageSize, rateLimitState) {
        return __awaiter(this, void 0, void 0, function () {
            var url, maxAttempts, lastError, attempt, waitMs, result, responseUrl, body, json, chapters, totalPages, retryAfterHeader, parsed, retryAfterMs, cooldownUntil, err_1;
            var _a, _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        url = "".concat(this.site).concat(novelPath, "?ajax=chapters&page=").concat(page, "&pageSize=").concat(pageSize);
                        maxAttempts = 3;
                        attempt = 0;
                        _c.label = 1;
                    case 1:
                        if (!(attempt < maxAttempts)) return [3 /*break*/, 16];
                        waitMs = rateLimitState.backoffUntil - Date.now();
                        if (!(waitMs > 0)) return [3 /*break*/, 3];
                        return [4 /*yield*/, this.sleep(waitMs)];
                    case 2:
                        _c.sent();
                        _c.label = 3;
                    case 3:
                        _c.trys.push([3, 12, , 15]);
                        return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 4:
                        result = _c.sent();
                        responseUrl = result.url || url;
                        if (!result.ok) return [3 /*break*/, 8];
                        this.checkAppStoreRedirect(responseUrl);
                        return [4 /*yield*/, result.text()];
                    case 5:
                        body = _c.sent();
                        (0, pluginError_1.assertNoChallenge)(body, url, result.url);
                        json = this.parseAjaxJson(body, responseUrl);
                        chapters = this.parseChapterListFragment(json.html, (page - 1) * pageSize);
                        totalPages = Number(json.totalPage) || 1;
                        if (!(page < totalPages)) return [3 /*break*/, 7];
                        return [4 /*yield*/, this.sleep(150)];
                    case 6:
                        _c.sent(); // pacing delay — confirmed safe (zero 429s) across multiple runs/novels
                        _c.label = 7;
                    case 7: return [2 /*return*/, {
                            totalPages: totalPages,
                            chapters: chapters,
                        }];
                    case 8:
                        if (result.status === 401 ||
                            result.status === 403 ||
                            result.status === 404) {
                            (0, pluginError_1.checkResponse)(result, { notFoundCode: pluginError_1.PluginError.NovelNotFound });
                        }
                        lastError = (0, pluginError_1.httpError)(result.status, undefined, responseUrl);
                        if (!(result.status === 429)) return [3 /*break*/, 9];
                        if (attempt < maxAttempts - 1) {
                            retryAfterHeader = (_b = (_a = result.headers) === null || _a === void 0 ? void 0 : _a.get) === null || _b === void 0 ? void 0 : _b.call(_a, 'Retry-After');
                            parsed = retryAfterHeader ? Number(retryAfterHeader) : NaN;
                            retryAfterMs = Number.isFinite(parsed) && parsed > 0
                                ? parsed * 1000
                                : 3000 * (attempt + 1);
                            cooldownUntil = Date.now() + retryAfterMs;
                            // Only extend the cooldown, never shorten it
                            if (cooldownUntil > rateLimitState.backoffUntil) {
                                rateLimitState.backoffUntil = cooldownUntil;
                            }
                        }
                        return [3 /*break*/, 11];
                    case 9:
                        if (!(attempt < maxAttempts - 1)) return [3 /*break*/, 11];
                        return [4 /*yield*/, this.sleep(800 * (attempt + 1))];
                    case 10:
                        _c.sent();
                        _c.label = 11;
                    case 11: return [3 /*break*/, 15];
                    case 12:
                        err_1 = _c.sent();
                        if ((0, pluginError_1.isPluginError)(err_1)) {
                            throw err_1;
                        }
                        lastError = (0, pluginError_1.createPluginError)(pluginError_1.PluginError.NetworkError, {
                            message: err_1 instanceof Error ? err_1.message : undefined,
                            url: url,
                        });
                        if (!(attempt < maxAttempts - 1)) return [3 /*break*/, 14];
                        return [4 /*yield*/, this.sleep(800 * (attempt + 1))];
                    case 13:
                        _c.sent();
                        _c.label = 14;
                    case 14: return [3 /*break*/, 15];
                    case 15:
                        attempt++;
                        return [3 /*break*/, 1];
                    case 16: throw lastError !== null && lastError !== void 0 ? lastError : (0, pluginError_1.createPluginError)(pluginError_1.PluginError.NetworkError, { url: url });
                }
            });
        });
    };
    // ============================================================================================
    ReadNovelFullPlugin.prototype.popularNovels = function (pageNo_1, _a) {
        return __awaiter(this, arguments, void 0, function (pageNo, _b) {
            var _c, _d, pageParam, novelListing, _e, typeParam, latestPage, _f, genreParam, _g, genreKey, langParam, urlLangCode, _h, noPages, _j, pageAsPath, url, params, basePage, _k, html, responseUrl, novels, paths, prev;
            var filters = _b.filters, showLatestNovels = _b.showLatestNovels;
            return __generator(this, function (_l) {
                switch (_l.label) {
                    case 0:
                        _c = this.options, _d = _c.pageParam, pageParam = _d === void 0 ? 'page' : _d, novelListing = _c.novelListing, _e = _c.typeParam, typeParam = _e === void 0 ? 'type' : _e, latestPage = _c.latestPage, _f = _c.genreParam, genreParam = _f === void 0 ? 'category_novel' : _f, _g = _c.genreKey, genreKey = _g === void 0 ? 'id' : _g, langParam = _c.langParam, urlLangCode = _c.urlLangCode, _h = _c.noPages, noPages = _h === void 0 ? [] : _h, _j = _c.pageAsPath, pageAsPath = _j === void 0 ? false : _j;
                        // Skip Pagination for FWN & LR
                        if (pageNo !== 1 &&
                            !showLatestNovels &&
                            !filters.genres.value.length &&
                            noPages.length > 0 &&
                            noPages.includes(filters.type.value)) {
                            return [2 /*return*/, []];
                        }
                        url = '';
                        if (novelListing) {
                            params = new URLSearchParams();
                            if (showLatestNovels) {
                                params.append(typeParam, latestPage);
                            }
                            else if (filters.genres.value.length) {
                                params.append(typeParam, genreParam);
                                params.append(genreKey, filters.genres.value);
                            }
                            else {
                                params.append(typeParam, filters.type.value);
                            }
                            // Add language parameter if specified
                            if (langParam && urlLangCode) {
                                params.append(langParam, urlLangCode);
                            }
                            params.append(pageParam, pageNo.toString());
                            url = "".concat(this.site).concat(novelListing, "?").concat(params.toString());
                        }
                        else {
                            basePage = showLatestNovels
                                ? latestPage
                                : filters.genres.value.length
                                    ? filters.genres.value
                                    : filters.type.value;
                            if (pageAsPath) {
                                if (pageNo > 1) {
                                    url = "".concat(this.site).concat(basePage, "/").concat(pageNo.toString());
                                }
                                else {
                                    url = "".concat(this.site).concat(basePage);
                                }
                            }
                            else {
                                url = "".concat(this.site).concat(basePage, "?").concat(pageParam, "=").concat(pageNo.toString());
                            }
                        }
                        return [4 /*yield*/, this.fetchText(url)];
                    case 1:
                        _k = _l.sent(), html = _k.body, responseUrl = _k.url;
                        novels = this.parseNovels(html);
                        if (novels.length === 0) {
                            this.throwIfErrorPage(html, responseUrl, pluginError_1.PluginError.NotFound);
                        }
                        paths = novels.map(function (n) { return n.path; });
                        prev = this.lastPage;
                        if (prev &&
                            pageNo > prev.no &&
                            prev.paths.length === paths.length &&
                            prev.paths.every(function (p, i) { return p === paths[i]; })) {
                            return [2 /*return*/, []];
                        }
                        this.lastPage = { no: pageNo, paths: paths };
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    ReadNovelFullPlugin.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var url, _a, body, responseUrl, novel, summaryParts, statusParts, authorParts, genreArray, infoParts, chapters, novelId, totalChapter, novelTitle, tempChapter, i, depth, stateStack, currentState, pushState, popState, parser, _b, chapterListing, ajaxParam, params, chaptersUrl, fetchOptions, _c, ajaxBody, ajaxResponseUrl, trimmedAjax, ajaxHtml, ajaxChapters_1, tempAjaxChapter_1, ajaxParser;
            var _d;
            var _this = this;
            return __generator(this, function (_e) {
                switch (_e.label) {
                    case 0:
                        url = this.site + novelPath;
                        return [4 /*yield*/, this.fetchText(url, {
                                notFoundCode: pluginError_1.PluginError.NovelNotFound,
                            })];
                    case 1:
                        _a = _e.sent(), body = _a.body, responseUrl = _a.url;
                        novel = {
                            path: novelPath,
                            chapters: [],
                        };
                        summaryParts = [];
                        statusParts = [];
                        authorParts = [];
                        genreArray = [];
                        infoParts = [];
                        chapters = [];
                        novelId = null;
                        totalChapter = null;
                        novelTitle = null;
                        tempChapter = {};
                        i = 0;
                        stateStack = [ParsingState.Idle];
                        currentState = function () { return stateStack[stateStack.length - 1]; };
                        pushState = function (state) { return stateStack.push(state); };
                        popState = function () {
                            return stateStack.length > 1 ? stateStack.pop() : currentState();
                        };
                        parser = new htmlparser2_1.Parser({
                            onopentag: function (name, attribs) {
                                var _a, _b, _c;
                                var state = currentState();
                                switch (name) {
                                    case 'div':
                                        switch (attribs.class) {
                                            case 'books':
                                            case 'm-imgtxt':
                                                pushState(ParsingState.Cover);
                                                return;
                                            case 'inner':
                                            case 'desc-text':
                                            case 'desc-text desc-text-collapsed':
                                                if (state === ParsingState.Cover)
                                                    popState();
                                                pushState(ParsingState.Summary);
                                                break;
                                            case 'info':
                                                pushState(ParsingState.Info);
                                                depth = 0;
                                                break;
                                        }
                                        if (!_this.options.noAjax && attribs.id === 'rating') {
                                            novelId = attribs['data-novel-id'];
                                        }
                                        if (attribs.id === 'indexListPage') {
                                            novelId = attribs['data-novel-id'];
                                            totalChapter = Number(attribs['data-total-chapters']);
                                        }
                                        if (state === ParsingState.Info)
                                            depth++;
                                        break;
                                    case 'img':
                                        if (state === ParsingState.Cover) {
                                            var cover = pickCoverAttr(attribs);
                                            var name_1 = attribs.title;
                                            var resolvedCover = _this.resolveCover(cover);
                                            if (resolvedCover) {
                                                novel.cover = resolvedCover;
                                            }
                                            if (name_1) {
                                                novel.name = name_1;
                                            }
                                            else {
                                                popState();
                                            }
                                        }
                                        break;
                                    case 'h3':
                                        if (state === ParsingState.Cover) {
                                            pushState(ParsingState.NovelName);
                                        }
                                        break;
                                    case 'span':
                                        if (state === ParsingState.Cover && attribs.title) {
                                            var newState = SPAN_TITLE_STATE[attribs.title];
                                            if (newState)
                                                pushState(newState);
                                        }
                                        if ((_a = attribs.class) === null || _a === void 0 ? void 0 : _a.includes('disqus')) {
                                            novelTitle = attribs['data-disqus-identifier'];
                                        }
                                        break;
                                    case 'br':
                                        if (state === ParsingState.Summary) {
                                            summaryParts.push('\n');
                                        }
                                        break;
                                    case 'ul':
                                        if ((_b = attribs.class) === null || _b === void 0 ? void 0 : _b.includes('info-meta')) {
                                            pushState(ParsingState.Info);
                                        }
                                        if (_this.options.noAjax && attribs.id === 'idData') {
                                            pushState(ParsingState.ChapterList);
                                        }
                                        break;
                                    case 'a':
                                        if ((_c = attribs.class) === null || _c === void 0 ? void 0 : _c.includes('set-case')) {
                                            novelId = attribs['data-articleid'];
                                        }
                                        if (state === ParsingState.ChapterList) {
                                            i++;
                                            var href = attribs.href;
                                            pushState(ParsingState.Chapter);
                                            tempChapter.name = attribs.title || "Chapter ".concat(i);
                                            tempChapter.releaseTime = null;
                                            tempChapter.chapterNumber = i;
                                            tempChapter.path =
                                                (href === null || href === void 0 ? void 0 : href.substring(1)) ||
                                                    novelPath.replace('.html', "/chapter-".concat(i, ".html"));
                                        }
                                        break;
                                    case 'script':
                                        pushState(ParsingState.Hidden);
                                        break;
                                }
                            },
                            ontext: function (data) {
                                var state = currentState();
                                if (state === ParsingState.Idle)
                                    return;
                                var text = data.trim();
                                if (!text)
                                    return;
                                switch (state) {
                                    case ParsingState.NovelName:
                                        novel.name = (novel.name || '') + text;
                                        break;
                                    case ParsingState.Summary:
                                        summaryParts.push(data);
                                        break;
                                    case ParsingState.Info:
                                        infoParts.push(text);
                                        break;
                                    case ParsingState.Genres:
                                        genreArray.push(data);
                                        break;
                                    case ParsingState.Author:
                                        authorParts.push(data);
                                        break;
                                    case ParsingState.Status:
                                        statusParts.push(text);
                                        break;
                                    case ParsingState.Hidden: {
                                        if (text.includes('window.chapterPagination')) {
                                            var totalMatch = text.match(TOTAL_CHAPTERS_REGEX);
                                            if (totalMatch)
                                                totalChapter = Number(totalMatch[1]);
                                        }
                                        else if (text.includes('sourceid')) {
                                            var sourceMatch = text.match(SOURCE_ID_REGEX);
                                            if (sourceMatch)
                                                novelId = sourceMatch[1];
                                        }
                                        break;
                                    }
                                }
                            },
                            onclosetag: function (name) {
                                var state = currentState();
                                switch (name) {
                                    case 'div':
                                        switch (state) {
                                            case ParsingState.Info:
                                                depth--;
                                                infoParts.push('\n');
                                                if (depth < 0) {
                                                    popState();
                                                }
                                                break;
                                            case ParsingState.Genres:
                                            case ParsingState.Author:
                                            case ParsingState.Status:
                                            case ParsingState.Summary:
                                                popState();
                                                break;
                                        }
                                        break;
                                    case 'h3':
                                        if (state === ParsingState.NovelName) {
                                            popState();
                                        }
                                        break;
                                    case 'a':
                                        if (state === ParsingState.Chapter) {
                                            if (tempChapter.name && tempChapter.path) {
                                                chapters.push(tempChapter);
                                            }
                                            tempChapter = {};
                                            popState();
                                        }
                                        break;
                                    case 'li':
                                        if (state === ParsingState.Info) {
                                            infoParts.push('\n');
                                        }
                                        break;
                                    case 'ul':
                                        switch (state) {
                                            case ParsingState.Info:
                                            case ParsingState.ChapterList:
                                                popState();
                                                break;
                                        }
                                        break;
                                    case 'script':
                                        if (state === ParsingState.Hidden)
                                            popState();
                                        break;
                                    default:
                                        return;
                                }
                            },
                            onend: function () {
                                if (infoParts.length) {
                                    // Split into lines by the '\n' tokens, keeping each line's
                                    // text nodes separate: joining them first would glue
                                    // multi-element values (e.g. genre chips) into one blob.
                                    var lines = [];
                                    var currentLine = [];
                                    for (var _i = 0, infoParts_1 = infoParts; _i < infoParts_1.length; _i++) {
                                        var part = infoParts_1[_i];
                                        if (part === '\n') {
                                            lines.push(currentLine);
                                            currentLine = [];
                                        }
                                        else {
                                            currentLine.push(part);
                                        }
                                    }
                                    if (currentLine.length)
                                        lines.push(currentLine);
                                    lines.forEach(function (tokens) {
                                        var _a, _b;
                                        var line = tokens.join('').trim();
                                        if (!line.includes(':'))
                                            return;
                                        var colonIdx = line.indexOf(':');
                                        var detailName = line.slice(0, colonIdx).trim().toLowerCase();
                                        var rest = line.slice(colonIdx + 1);
                                        var detail;
                                        if (detailName === 'genre') {
                                            // Genre chips arrive as separate text nodes; keep them
                                            // as separate items instead of gluing them together.
                                            var labelIdx = tokens.findIndex(function (t) { return t.includes(':'); });
                                            var labelToken = (_a = tokens[labelIdx]) !== null && _a !== void 0 ? _a : '';
                                            var labelRest = labelToken
                                                .slice(labelToken.indexOf(':') + 1)
                                                .trim();
                                            var items = __spreadArray(__spreadArray([], (labelRest
                                                ? labelRest
                                                    .split(',')
                                                    .map(function (g) { return g.trim(); })
                                                    .filter(Boolean)
                                                : []), true), tokens
                                                .slice(labelIdx + 1)
                                                .map(function (t) { return t.trim(); })
                                                .filter(Boolean), true);
                                            detail = items.join(', ');
                                        }
                                        else {
                                            detail = rest
                                                .split(',')
                                                .map(function (g) { return g.trim(); })
                                                .join(', ');
                                        }
                                        switch (detailName) {
                                            case 'author':
                                                novel.author = detail;
                                                break;
                                            case 'genre':
                                                novel.genres = detail;
                                                break;
                                            case 'status':
                                                novel.status =
                                                    (_b = NOVEL_STATUS_MAP[detail.toLowerCase()]) !== null && _b !== void 0 ? _b : novelStatus_1.NovelStatus.Unknown;
                                                break;
                                            default:
                                                return;
                                        }
                                    });
                                    if (!novelId) {
                                        var idMatch = novelPath.match(DIGITS_REGEX);
                                        novelId = idMatch ? idMatch[0] : null;
                                    }
                                }
                                else {
                                    novel.genres = genreArray
                                        .map(function (g) { return g.trim(); })
                                        .filter(Boolean)
                                        .join(', ');
                                    novel.author = authorParts.join('').trim();
                                    novel.status = statusParts
                                        .join('')
                                        .toLowerCase()
                                        .replace(WORD_START_REGEX, function (char) { return char.toUpperCase(); });
                                }
                                novel.summary = summaryParts.join('\n\n').trim();
                            },
                        });
                        parser.write(body);
                        parser.end();
                        if (!novel.name && chapters.length === 0) {
                            this.throwIfErrorPage(body, responseUrl, pluginError_1.PluginError.NovelNotFound);
                            if (!novel.cover && !novel.summary) {
                                throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                    url: responseUrl,
                                });
                            }
                        }
                        if (!this.options.chapterListPaginated) return [3 /*break*/, 3];
                        _b = novel;
                        return [4 /*yield*/, this.fetchAllChaptersViaJsonAjax(novelPath)];
                    case 2:
                        _b.chapters = _e.sent();
                        return [3 /*break*/, 6];
                    case 3:
                        if (!(this.options.noAjax && chapters.length > 0 && !totalChapter)) return [3 /*break*/, 4];
                        novel.chapters = chapters;
                        return [3 /*break*/, 6];
                    case 4:
                        if (!(novelId !== null)) return [3 /*break*/, 6];
                        chapterListing = this.options.chapterListing || 'ajax/chapter-archive';
                        ajaxParam = this.options.chapterParam || 'novelId';
                        params = new URLSearchParams((_d = {}, _d[ajaxParam] = novelId, _d));
                        if (this.options.chapterFormat) {
                            params.set('format', this.options.chapterFormat);
                        }
                        chaptersUrl = void 0;
                        fetchOptions = void 0;
                        if (totalChapter) {
                            chaptersUrl = "".concat(this.site).concat(chapterListing);
                            params.set('acode', novelTitle || novelPath.split('/').pop());
                            params.set('cid', String(Math.floor(Math.random() * totalChapter)));
                            fetchOptions = {
                                method: 'POST',
                                body: params.toString(),
                                headers: {
                                    'Content-Type': 'application/x-www-form-urlencoded',
                                    'X-Requested-With': 'XMLHttpRequest',
                                },
                            };
                        }
                        else {
                            chaptersUrl = "".concat(this.site).concat(chapterListing, "?").concat(params.toString());
                            if (this.options.chapterFormat === 'json') {
                                fetchOptions = {
                                    headers: {
                                        Accept: 'application/json',
                                    },
                                };
                            }
                        }
                        return [4 /*yield*/, this.fetchText(chaptersUrl, { fetchInit: fetchOptions, notFoundCode: pluginError_1.PluginError.NovelNotFound })];
                    case 5:
                        _c = _e.sent(), ajaxBody = _c.body, ajaxResponseUrl = _c.url;
                        trimmedAjax = ajaxBody.trim();
                        if (this.options.chapterFormat === 'json') {
                            novel.chapters = this.parseChapterOptionJson(trimmedAjax, ajaxResponseUrl, this.shouldHideLocked());
                        }
                        else {
                            ajaxHtml = trimmedAjax.startsWith('{') || trimmedAjax.startsWith('[')
                                ? this.parseAjaxJson(trimmedAjax, ajaxResponseUrl).html
                                : ajaxBody;
                            ajaxChapters_1 = [];
                            tempAjaxChapter_1 = {};
                            ajaxParser = new htmlparser2_1.Parser({
                                onopentag: function (name, attribs) {
                                    var chapterHref;
                                    var initialName;
                                    if (name === 'a' && attribs.href) {
                                        chapterHref = attribs.href;
                                        initialName = attribs.title || '';
                                        pushState(ParsingState.Chapter);
                                    }
                                    else if (name === 'option' && attribs.value) {
                                        chapterHref = attribs.value;
                                        initialName = '';
                                        pushState(ParsingState.Chapter);
                                    }
                                    if (chapterHref !== undefined) {
                                        tempAjaxChapter_1.path = _this.resolvePath(chapterHref);
                                        tempAjaxChapter_1.name = initialName;
                                    }
                                },
                                ontext: function (data) {
                                    if (currentState() !== ParsingState.Chapter ||
                                        tempAjaxChapter_1.name) {
                                        return;
                                    }
                                    var text = data.trim();
                                    if (text) {
                                        tempAjaxChapter_1.name = text;
                                    }
                                },
                                onclosetag: function (name) {
                                    if ((name === 'a' || name === 'option') &&
                                        currentState() === ParsingState.Chapter) {
                                        if (tempAjaxChapter_1.name && tempAjaxChapter_1.path) {
                                            tempAjaxChapter_1.name = tempAjaxChapter_1.name.trim();
                                            tempAjaxChapter_1.releaseTime = null;
                                            ajaxChapters_1.push(tempAjaxChapter_1);
                                        }
                                        tempAjaxChapter_1 = {};
                                        popState();
                                    }
                                },
                            });
                            ajaxParser.write(ajaxHtml);
                            ajaxParser.end();
                            if (ajaxChapters_1.length === 0) {
                                this.throwIfErrorPage(ajaxHtml, ajaxResponseUrl, pluginError_1.PluginError.NovelNotFound);
                                if (totalChapter && totalChapter > 0) {
                                    throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                        message: "Source reported ".concat(totalChapter, " chapters but returned none."),
                                        url: ajaxResponseUrl,
                                    });
                                }
                            }
                            novel.chapters = ajaxChapters_1;
                        }
                        _e.label = 6;
                    case 6: return [2 /*return*/, novel];
                }
            });
        });
    };
    ReadNovelFullPlugin.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var url, _a, rawHtml, responseUrl, html, $_1, stripClasses, depth, depthHide, chapterHtml, skipClosingTag, currentTagToSkip, stateStack, currentState, pushState, popState, parser, content;
            var _b;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        url = this.site + chapterPath;
                        return [4 /*yield*/, this.fetchText(url, {
                                notFoundCode: pluginError_1.PluginError.ChapterNotFound,
                            })];
                    case 1:
                        _a = _c.sent(), rawHtml = _a.body, responseUrl = _a.url;
                        html = rawHtml;
                        if ((_b = this.options) === null || _b === void 0 ? void 0 : _b.customJs) {
                            try {
                                $_1 = (0, cheerio_1.load)(html);
                                $_1('#article[data-reader-order="pending"]').each(function (_, art) { var kids = $_1(art).children().toArray(); var items = []; var slots = []; kids.forEach(function (n, i) { var $n = $_1(n); if ($n.attr('data-reader-order-anchor') !== undefined)
                                    return; var raw = $n.attr('data-reader-order-index'); if (raw === undefined && /^(p|h4|img)$/i.test(n.tagName || '')) {
                                    var m = /(?:^|;)\s*order\s*:\s*(\d+)/i.exec($n.attr('style') || '');
                                    if (m)
                                        raw = m[1];
                                } if (raw === undefined || !/^\d+$/.test(raw))
                                    return; items.push({ idx: Number(raw), node: n }); slots.push(i); }); items.sort(function (a, b) { return a.idx - b.idx; }); slots.forEach(function (s, k) { return $_1(kids[s]).replaceWith('<i data-ro-slot="' + k + '"></i>'); }); items.forEach(function (it, k) { var $n = $_1(it.node); $n.removeAttr('data-reader-order-index'); var st = ($n.attr('style') || '').replace(/(?:^|;)\s*order\s*:\s*\d+\s*(?:!important)?\s*;?/gi, ''); if (st.trim())
                                    $n.attr('style', st);
                                else
                                    $n.removeAttr('style'); $_1(art).find('i[data-ro-slot="' + k + '"]').replaceWith($n); }); });
                                $_1('.txt, #chr-content, #chapter-content').find('*').addBack().contents().filter(function (_, el) { return el.type === 'text'; }).each(function (_, el) { el.data = el.data.replace(/(?:𝐟|ᵮ|𝑓|𝒇|𝒻|𝓯|𝔣|𝕗|𝖿|𝗳|𝙛|𝚏|ꬵ|ꞙ|ẝ|𝖋|ⓕ|ｆ|ƒ|ḟ|ʃ|բ|ᶠ|⒡|ſ|ꊰ|ʄ|∱|ᶂ|𝘧|\bf)(?:𝚛|ꭇ|ᣴ|ℾ|𝚪|𝛤|𝜞|𝝘|𝞒|Ⲅ|Г|Ꮁ|ᒥ|ꭈ|ⲅ|ꮁ|ⓡ|ｒ|ŕ|ṙ|ř|ȑ|ȓ|ṛ|ṝ|ŗ|г|Ր|ɾ|ᥬ|ṟ|ɍ|ʳ|⒭|ɼ|ѓ|ᴦ|ᶉ|𝐫|𝑟|𝒓|𝓇|𝓻|𝔯|𝕣|𝖗|𝗋|𝗿|𝘳|𝙧|ᵲ|ґ|ᵣ|r)(?:ə|ә|ⅇ|ꬲ|ꞓ|⋴|𝛆|𝛜|𝜀|𝜖|𝜺|𝝐|𝝴|𝞊|𝞮|𝟄|ⲉ|ꮛ|𐐩|Ꞓ|Ⲉ|⍷|𝑒|𝓮|𝕖|𝖊|𝘦|𝗲|𝚎|𝙚|𝒆|𝔢|𝖾|𝐞|Ҿ|ҿ|ⓔ|ｅ|⒠|è|ᧉ|é|ᶒ|ê|ɘ|ἔ|ề|ế|ễ|૯|ǝ|є|ε|ē|ҽ|ɛ|ể|ẽ|ḕ|ḗ|ĕ|ė|ë|ẻ|ě|ȅ|ȇ|ẹ|ệ|ȩ|ɇ|ₑ|ę|ḝ|ḙ|ḛ|℮|е|ԑ|ѐ|ӗ|ᥱ|ё|ἐ|ἑ|ἒ|ἓ|ἕ|ℯ|e)+(?:𝐰|ꝡ|𝑤|𝒘|𝓌|𝔀|𝔴|𝕨|𝖜|𝗐|𝘄|𝘸|𝙬|𝚠|ա|ẁ|ꮃ|ẃ|ⓦ|⍵|ŵ|ẇ|ẅ|ẘ|ẉ|ⱳ|ὼ|ὠ|ὡ|ὢ|ὣ|ω|ὤ|ὥ|ὦ|ὧ|ῲ|ῳ|ῴ|ῶ|ῷ|Ⱳ|ѡ|ԝ|ᴡ|ώ|ᾠ|ᾡ|ᾢ|ᾣ|ᾤ|ᾥ|ᾦ|ɯ|𝝕|𝟉|𝞏|w)(?:ə|ә|ⅇ|ꬲ|ꞓ|⋴|𝛆|𝛜|𝜀|𝜖|𝜺|𝝐|𝝴|𝞊|𝞮|𝟄|ⲉ|ꮛ|𐐩|Ꞓ|Ⲉ|⍷|𝑒|𝓮|𝕖|𝖊|𝘦|𝗲|𝚎|𝙚|𝒆|𝔢|𝖾|𝐞|Ҿ|ҿ|ⓔ|ｅ|⒠|è|ᧉ|é|ᶒ|ê|ɘ|ἔ|ề|ế|ễ|૯|ǝ|є|ε|ē|ҽ|ɛ|ể|ẽ|ḕ|ḗ|ĕ|ė|ë|ẻ|ě|ȅ|ȇ|ẹ|ệ|ȩ|ɇ|ₑ|ę|ḝ|ḙ|ḛ|℮|е|ԑ|ѐ|ӗ|ᥱ|ё|ἐ|ἑ|ἒ|ἓ|ἕ|ℯ|e)(?:ꮟ|Ꮟ|𝐛|𝘣|𝒷|𝔟|𝓫|𝖇|𝖻|𝑏|𝙗|𝕓|𝒃|𝗯|𝚋|♭|ᑳ|ᒈ|ｂ|ᖚ|ᕹ|ᕺ|ⓑ|ḃ|ḅ|ҍ|ъ|ḇ|ƃ|ɓ|ƅ|ᖯ|Ƅ|Ь|ᑲ|þ|Ƃ|⒝|Ъ|ᶀ|ᑿ|ᒀ|ᒂ|ᒁ|ᑾ|ь|ƀ|Ҍ|Ѣ|ѣ|ᔎ |b)(?:ո|ռ|ח|𝒏|𝓷|𝙣|𝑛|𝖓|𝔫|𝗇|𝚗|𝗻|ᥒ|ⓝ|ή|ｎ|ǹ|ᴒ|ń|ñ|ᾗ|η|ṅ|ň|ṇ|ɲ|ņ|ṋ|ṉ|ղ|ຖ|Ռ|ƞ|ŋ|⒩|ภ|ก|ɳ|п|ŉ|л|ԉ|Ƞ|ἠ|ἡ|ῃ|դ|ᾐ|ᾑ|ᾒ|ᾓ|ᾔ|ᾕ|ᾖ|ῄ|ῆ|ῇ|ῂ|ἢ|ἣ|ἤ|ἥ|ἦ|ἧ|ὴ|ή|በ|ቡ|ቢ|ባ|ቤ|ብ|ቦ|ȵ|𝛈|𝜂|𝜼|𝝶|𝞰|𝕟|𝘯|𝐧|𝓃|ᶇ|ᵰ|ᥥ|∩|n)(?:ం|ಂ|ം|ං|૦|௦|۵|ℴ|𝑜|𝒐|𝖔|ꬽ|𝝄|𝛔|𝜎|𝝈|𝞂|ჿ|𝚘|০|୦|ዐ|𝛐|𝗈|𝞼|ဝ|ⲟ|𝙤|၀|𐐬|𝔬|𐓪|𝓸|🇴|⍤|○|ϙ|🅾|𝒪|𝖮|𝟢|𝟶|𝙾|𝘰|𝗼|𝕠|𝜊|𝐨|𝝾|𝞸|ᐤ|ⓞ|ѳ|᧐|ᥲ|ð|ｏ|ఠ|ᦞ|Փ|ò|ө|ӧ|ó|º|ō|ô|ǒ|ȏ|ŏ|ồ|ȭ|ṏ|ὄ|ṑ|ṓ|ȯ|ȫ|๏|ᴏ|ő|ö|ѻ|о|ዐ|ǭ|ȱ|০|୦|٥|౦|೦|൦|๐|໐|ο|օ|ᴑ|०|੦|ỏ|ơ|ờ|ớ|ỡ|ở|ợ|ọ|ộ|ǫ|ø|ǿ|ɵ|ծ|ὀ|ὁ|ό|ὸ|ό|ὂ|ὃ|ὅ|o)(?:∨|⌄|⋁|ⅴ|𝐯|𝑣|𝒗|𝓋|𝔳|𝕧|𝖛|𝗏|ꮩ|ሀ|ⓥ|ｖ|𝜐|𝝊|ṽ|ṿ|౮|ง|ѵ|ע|ᴠ|ν|ט|ᵥ|ѷ|៴|ᘁ|𝙫|𝚟|𝛎|𝜈|𝝂|𝝼|𝞶|𝘷|𝘃|𝓿|v)(?:ə|ә|ⅇ|ꬲ|ꞓ|⋴|𝛆|𝛜|𝜀|𝜖|𝜺|𝝐|𝝴|𝞊|𝞮|𝟄|ⲉ|ꮛ|𐐩|Ꞓ|Ⲉ|⍷|𝑒|𝓮|𝕖|𝖊|𝘦|𝗲|𝚎|𝙚|𝒆|𝔢|𝖾|𝐞|Ҿ|ҿ|ⓔ|ｅ|⒠|è|ᧉ|é|ᶒ|ê|ɘ|ἔ|ề|ế|ễ|૯|ǝ|є|ε|ē|ҽ|ɛ|ể|ẽ|ḕ|ḗ|ĕ|ė|ë|ẻ|ě|ȅ|ȇ|ẹ|ệ|ȩ|ɇ|ₑ|ę|ḝ|ḙ|ḛ|℮|е|ԑ|ѐ|ӗ|ᥱ|ё|ἐ|ἑ|ἒ|ἓ|ἕ|ℯ|e)(?:ⓛ|ｌ|ŀ|ĺ|ľ|ḷ|ḹ|ļ|Ӏ|ℓ|ḽ|ḻ|ł|ﾚ|ɭ|ƚ|ɫ|ⱡ|\||Ɩ|⒧|ʅ|ǀ|ו|ן|Ι|І|｜|ᶩ|ӏ|𝓘|𝕀|𝖨|𝗜|𝘐|𝐥|𝑙|𝒍|𝓁|𝔩|𝕝|𝖑|𝗅|𝗹|𝘭|𝚕|𝜤|𝝞|ı|𝚤|ɩ|ι|𝛊|𝜄|𝜾|𝞲|I|l)(?:.?(?:🝌|ｃ|ⅽ|𝐜|𝑐|𝒄|𝒸|𝓬|𝔠|𝕔|𝖈|𝖼|𝗰|𝘤|𝙘|𝚌|ᴄ|ϲ|ⲥ|с|ꮯ|𐐽|ⲥ|𐐽|ꮯ|ĉ|ｃ|ⓒ|ć|č|ċ|ç|ҁ|ƈ|ḉ|ȼ|ↄ|с|ር|ᴄ|ϲ|ҫ|꒝|ς|ɽ|ϛ|𝙲|ᑦ|᧚|𝐜|𝑐|𝒄|𝒸|𝓬|𝔠|𝕔|𝖈|𝖼|𝗰|𝘤|𝙘|𝚌|₵|🇨|ᥴ|ᒼ|ⅽ|c)(?:ం|ಂ|ം|ං|૦|௦|۵|ℴ|𝑜|𝒐|𝖔|ꬽ|𝝄|𝛔|𝜎|𝝈|𝞂|ჿ|𝚘|০|୦|ዐ|𝛐|𝗈|𝞼|ဝ|ⲟ|𝙤|၀|𐐬|𝔬|𐓪|𝓸|🇴|⍤|○|ϙ|🅾|𝒪|𝖮|𝟢|𝟶|𝙾|𝘰|𝗼|𝕠|𝜊|𝐨|𝝾|𝞸|ᐤ|ⓞ|ѳ|᧐|ᥲ|ð|ｏ|ఠ|ᦞ|Փ|ò|ө|ӧ|ó|º|ō|ô|ǒ|ȏ|ŏ|ồ|ȭ|ṏ|ὄ|ṑ|ṓ|ȯ|ȫ|๏|ᴏ|ő|ö|ѻ|о|ዐ|ǭ|ȱ|০|୦|٥|౦|೦|൦|๐|໐|ο|օ|ᴑ|०|੦|ỏ|ơ|ờ|ớ|ỡ|ở|ợ|ọ|ộ|ǫ|ø|ǿ|ɵ|ծ|ὀ|ὁ|ό|ὸ|ό|ὂ|ὃ|ὅ|o)(?:₥|ᵯ|𝖒|𝐦|𝗆|𝔪|𝕞|𝓂|ⓜ|ｍ|ന|ᙢ|൩|ḿ|ṁ|ⅿ|ϻ|ṃ|ጠ|ɱ|៳|ᶆ|𝒎|𝙢|𝓶|𝚖|𝑚|𝗺|᧕|᧗|m))?/g, ''); });
                                html = $_1.html();
                            }
                            catch (error) {
                                console.error('Error executing customJs:', error);
                                throw error;
                            }
                        }
                        stripClasses = this.options.stripClasses;
                        chapterHtml = [];
                        skipClosingTag = false;
                        currentTagToSkip = '';
                        stateStack = [ParsingState.Idle];
                        currentState = function () { return stateStack[stateStack.length - 1]; };
                        pushState = function (state) { return stateStack.push(state); };
                        popState = function () {
                            return stateStack.length > 1 ? stateStack.pop() : currentState();
                        };
                        parser = new htmlparser2_1.Parser({
                            onopentag: function (name, attribs) {
                                var _a, _b;
                                var state = currentState();
                                switch (state) {
                                    case ParsingState.Idle: {
                                        var attrib = (_a = attribs.class) === null || _a === void 0 ? void 0 : _a.trim();
                                        if (attrib === 'txt' ||
                                            attribs.id === 'chr-content' ||
                                            attribs.id === 'chapter-content') {
                                            pushState(ParsingState.Chapter);
                                            depth = 0;
                                        }
                                        break;
                                    }
                                    case ParsingState.Chapter: {
                                        var attrib_1 = (_b = attribs.class) === null || _b === void 0 ? void 0 : _b.trim();
                                        var isHiddenDiv = name === 'div' &&
                                            !!attrib_1 &&
                                            (attrib_1.includes('unlock-buttons') || attrib_1.includes('ads'));
                                        var isStrippedClass = !!stripClasses &&
                                            !!attrib_1 &&
                                            stripClasses.some(function (cls) { return attrib_1.includes(cls); });
                                        var shouldHide = name === 'sub' ||
                                            name === 'iframe' ||
                                            isHiddenDiv ||
                                            isStrippedClass;
                                        if (shouldHide) {
                                            pushState(ParsingState.Hidden);
                                            depthHide = 0;
                                        }
                                        else if (name === 'div') {
                                            depth++;
                                        }
                                        break;
                                    }
                                    case ParsingState.Hidden:
                                        depthHide++;
                                        break;
                                    default:
                                        return;
                                }
                                if (currentState() === ParsingState.Chapter) {
                                    var attrKeys = Object.keys(attribs);
                                    if (attrKeys.length === 0) {
                                        chapterHtml.push("<".concat(name, ">"));
                                    }
                                    else {
                                        var hasNonEmptyAttr = false;
                                        var attrString = '';
                                        for (var _i = 0, attrKeys_1 = attrKeys; _i < attrKeys_1.length; _i++) {
                                            var key = attrKeys_1[_i];
                                            var val = attribs[key];
                                            if (val.trim() !== '') {
                                                hasNonEmptyAttr = true;
                                            }
                                            attrString += " ".concat(key, "=\"").concat(val.replace(DOUBLE_QUOTE_REGEX, '&quot;'), "\"");
                                        }
                                        if (!hasNonEmptyAttr) {
                                            // Handle tags with empty attributes as text content
                                            // eg: novel/rising-up-from-a-nobleman-to-intergalactic-warlord/chapter-184
                                            skipClosingTag = true;
                                            currentTagToSkip = name;
                                            var uppercaseName = name.replace(WORD_START_REGEX, function (char) {
                                                return char.toUpperCase();
                                            });
                                            chapterHtml.push(escapeHtml("<".concat(uppercaseName, " ").concat(attrKeys.join(' '), ">")));
                                        }
                                        else {
                                            chapterHtml.push("<".concat(name).concat(attrString, ">"));
                                        }
                                    }
                                }
                            },
                            ontext: function (text) {
                                if (currentState() === ParsingState.Chapter) {
                                    chapterHtml.push(escapeHtml(text).replace(COLLAPSE_WS_REGEX, ' '));
                                }
                            },
                            onclosetag: function (name) {
                                var state = currentState();
                                if (state === ParsingState.Hidden) {
                                    depthHide--;
                                    if (depthHide < 0) {
                                        popState();
                                    }
                                    return;
                                }
                                if (state !== ParsingState.Chapter) {
                                    return;
                                }
                                if (!parser['isVoidElement'](name)) {
                                    if (skipClosingTag && name === currentTagToSkip) {
                                        skipClosingTag = false;
                                        currentTagToSkip = '';
                                    }
                                    else {
                                        chapterHtml.push("</".concat(name, ">"));
                                    }
                                }
                                if (name === 'div') {
                                    depth--;
                                    if (depth < 0) {
                                        pushState(ParsingState.Stopped);
                                        parser.pause();
                                    }
                                }
                            },
                        });
                        parser.write(html);
                        parser.end();
                        content = chapterHtml.join('');
                        if (!this.hasReadableContent(content)) {
                            this.throwIfErrorPage(html, responseUrl, pluginError_1.PluginError.ChapterNotFound);
                            throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.EmptyContent, {
                                url: responseUrl,
                            });
                        }
                        return [2 /*return*/, content];
                }
            });
        });
    };
    ReadNovelFullPlugin.prototype.searchNovels = function (searchTerm, page) {
        return __awaiter(this, void 0, void 0, function () {
            var now, elapsed, _a, _b, pageParam, _c, searchKey, postSearch, langParam, urlLangCode, searchPage, params, url, fetchOptions, html, responseUrl, res, rawAlert, alertText, isRateLimit, novels;
            var _d, _e, _f;
            var _g, _h;
            return __generator(this, function (_j) {
                switch (_j.label) {
                    case 0:
                        now = Date.now();
                        if (!this.lastSearch) return [3 /*break*/, 2];
                        elapsed = now - this.lastSearch;
                        if (!(elapsed < this.searchInterval)) return [3 /*break*/, 2];
                        return [4 /*yield*/, this.sleep(this.searchInterval - elapsed)];
                    case 1:
                        _j.sent();
                        _j.label = 2;
                    case 2:
                        _a = this.options, _b = _a.pageParam, pageParam = _b === void 0 ? 'page' : _b, _c = _a.searchKey, searchKey = _c === void 0 ? 'keyword' : _c, postSearch = _a.postSearch, langParam = _a.langParam, urlLangCode = _a.urlLangCode, searchPage = _a.searchPage;
                        params = new URLSearchParams(__assign(__assign((_d = {}, _d[searchKey] = searchTerm, _d), (langParam && urlLangCode && (_e = {}, _e[langParam] = urlLangCode, _e))), (!postSearch && (_f = {}, _f[pageParam] = page.toString(), _f))));
                        url = "".concat(this.site).concat(searchPage).concat(!postSearch ? "?".concat(params.toString()) : '');
                        fetchOptions = postSearch
                            ? {
                                method: 'POST',
                                body: params.toString(),
                                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                            }
                            : undefined;
                        _j.label = 3;
                    case 3:
                        _j.trys.push([3, , 5, 6]);
                        return [4 /*yield*/, this.fetchText(url, {
                                fetchInit: fetchOptions,
                                allowNotFound: page > 1,
                            })];
                    case 4:
                        res = _j.sent();
                        if (res.notFound)
                            return [2 /*return*/, []];
                        html = res.body;
                        responseUrl = res.url;
                        return [3 /*break*/, 6];
                    case 5:
                        this.lastSearch = Date.now();
                        return [7 /*endfinally*/];
                    case 6:
                        rawAlert = ((_h = (_g = html.match(ALERT_CALL_REGEX)) === null || _g === void 0 ? void 0 : _g[1]) === null || _h === void 0 ? void 0 : _h.trim()) || '';
                        alertText = rawAlert.replace(QUOTED_STRING_REGEX, '$2').trim();
                        if (alertText) {
                            isRateLimit = ALERT_RATE_LIMIT_REGEX.test(alertText);
                            throw (0, pluginError_1.createPluginError)(isRateLimit ? pluginError_1.PluginError.RateLimited : pluginError_1.PluginError.InvalidResponse, {
                                status: isRateLimit ? 429 : undefined,
                                message: alertText,
                                url: responseUrl,
                            });
                        }
                        novels = this.parseNovels(html);
                        if (novels.length === 0) {
                            this.throwIfErrorPage(html, responseUrl, page === 1 ? pluginError_1.PluginError.NotFound : undefined);
                        }
                        return [2 /*return*/, novels];
                }
            });
        });
    };
    return ReadNovelFullPlugin;
}());
exports.ReadNovelFullPlugin = ReadNovelFullPlugin;
var plugin = new ReadNovelFullPlugin({ "id": "FWN.com", "sourceSite": "https://freewebnovel.com/", "sourceName": "Free Web Novel", "options": { "latestPage": "sort/latest-release", "searchPage": "search", "postSearch": false, "noAjax": true, "listClass": "ss-custom", "pageAsPath": true, "chapterListing": "api/chapterlist.php", "chapterParam": "aid", "imageReferer": true, "stripClasses": ["reader-ad-skip", "fnw-content-state", "pubadx-slot"], "customJs": "$('#article[data-reader-order=\"pending\"]').each((_, art) => { const kids = $(art).children().toArray(); const items = []; const slots = []; kids.forEach((n, i) => { const $n = $(n); if ($n.attr('data-reader-order-anchor') !== undefined) return; let raw = $n.attr('data-reader-order-index'); if (raw === undefined && /^(p|h4|img)$/i.test(n.tagName || '')) { const m = /(?:^|;)\\s*order\\s*:\\s*(\\d+)/i.exec($n.attr('style') || ''); if (m) raw = m[1]; } if (raw === undefined || !/^\\d+$/.test(raw)) return; items.push({ idx: Number(raw), node: n }); slots.push(i); }); items.sort((a, b) => a.idx - b.idx); slots.forEach((s, k) => $(kids[s]).replaceWith('<i data-ro-slot=\"' + k + '\"></i>')); items.forEach((it, k) => { const $n = $(it.node); $n.removeAttr('data-reader-order-index'); const st = ($n.attr('style') || '').replace(/(?:^|;)\\s*order\\s*:\\s*\\d+\\s*(?:!important)?\\s*;?/gi, ''); if (st.trim()) $n.attr('style', st); else $n.removeAttr('style'); $(art).find('i[data-ro-slot=\"' + k + '\"]').replaceWith($n); }); }); $('.txt, #chr-content, #chapter-content').find('*').addBack().contents().filter((_, el) => el.type === 'text').each((_, el) => { el.data = el.data.replace(/(?:𝐟|ᵮ|𝑓|𝒇|𝒻|𝓯|𝔣|𝕗|𝖿|𝗳|𝙛|𝚏|ꬵ|ꞙ|ẝ|𝖋|ⓕ|ｆ|ƒ|ḟ|ʃ|բ|ᶠ|⒡|ſ|ꊰ|ʄ|∱|ᶂ|𝘧|\\bf)(?:𝚛|ꭇ|ᣴ|ℾ|𝚪|𝛤|𝜞|𝝘|𝞒|Ⲅ|Г|Ꮁ|ᒥ|ꭈ|ⲅ|ꮁ|ⓡ|ｒ|ŕ|ṙ|ř|ȑ|ȓ|ṛ|ṝ|ŗ|г|Ր|ɾ|ᥬ|ṟ|ɍ|ʳ|⒭|ɼ|ѓ|ᴦ|ᶉ|𝐫|𝑟|𝒓|𝓇|𝓻|𝔯|𝕣|𝖗|𝗋|𝗿|𝘳|𝙧|ᵲ|ґ|ᵣ|r)(?:ə|ә|ⅇ|ꬲ|ꞓ|⋴|𝛆|𝛜|𝜀|𝜖|𝜺|𝝐|𝝴|𝞊|𝞮|𝟄|ⲉ|ꮛ|𐐩|Ꞓ|Ⲉ|⍷|𝑒|𝓮|𝕖|𝖊|𝘦|𝗲|𝚎|𝙚|𝒆|𝔢|𝖾|𝐞|Ҿ|ҿ|ⓔ|ｅ|⒠|è|ᧉ|é|ᶒ|ê|ɘ|ἔ|ề|ế|ễ|૯|ǝ|є|ε|ē|ҽ|ɛ|ể|ẽ|ḕ|ḗ|ĕ|ė|ë|ẻ|ě|ȅ|ȇ|ẹ|ệ|ȩ|ɇ|ₑ|ę|ḝ|ḙ|ḛ|℮|е|ԑ|ѐ|ӗ|ᥱ|ё|ἐ|ἑ|ἒ|ἓ|ἕ|ℯ|e)+(?:𝐰|ꝡ|𝑤|𝒘|𝓌|𝔀|𝔴|𝕨|𝖜|𝗐|𝘄|𝘸|𝙬|𝚠|ա|ẁ|ꮃ|ẃ|ⓦ|⍵|ŵ|ẇ|ẅ|ẘ|ẉ|ⱳ|ὼ|ὠ|ὡ|ὢ|ὣ|ω|ὤ|ὥ|ὦ|ὧ|ῲ|ῳ|ῴ|ῶ|ῷ|Ⱳ|ѡ|ԝ|ᴡ|ώ|ᾠ|ᾡ|ᾢ|ᾣ|ᾤ|ᾥ|ᾦ|ɯ|𝝕|𝟉|𝞏|w)(?:ə|ә|ⅇ|ꬲ|ꞓ|⋴|𝛆|𝛜|𝜀|𝜖|𝜺|𝝐|𝝴|𝞊|𝞮|𝟄|ⲉ|ꮛ|𐐩|Ꞓ|Ⲉ|⍷|𝑒|𝓮|𝕖|𝖊|𝘦|𝗲|𝚎|𝙚|𝒆|𝔢|𝖾|𝐞|Ҿ|ҿ|ⓔ|ｅ|⒠|è|ᧉ|é|ᶒ|ê|ɘ|ἔ|ề|ế|ễ|૯|ǝ|є|ε|ē|ҽ|ɛ|ể|ẽ|ḕ|ḗ|ĕ|ė|ë|ẻ|ě|ȅ|ȇ|ẹ|ệ|ȩ|ɇ|ₑ|ę|ḝ|ḙ|ḛ|℮|е|ԑ|ѐ|ӗ|ᥱ|ё|ἐ|ἑ|ἒ|ἓ|ἕ|ℯ|e)(?:ꮟ|Ꮟ|𝐛|𝘣|𝒷|𝔟|𝓫|𝖇|𝖻|𝑏|𝙗|𝕓|𝒃|𝗯|𝚋|♭|ᑳ|ᒈ|ｂ|ᖚ|ᕹ|ᕺ|ⓑ|ḃ|ḅ|ҍ|ъ|ḇ|ƃ|ɓ|ƅ|ᖯ|Ƅ|Ь|ᑲ|þ|Ƃ|⒝|Ъ|ᶀ|ᑿ|ᒀ|ᒂ|ᒁ|ᑾ|ь|ƀ|Ҍ|Ѣ|ѣ|ᔎ |b)(?:ո|ռ|ח|𝒏|𝓷|𝙣|𝑛|𝖓|𝔫|𝗇|𝚗|𝗻|ᥒ|ⓝ|ή|ｎ|ǹ|ᴒ|ń|ñ|ᾗ|η|ṅ|ň|ṇ|ɲ|ņ|ṋ|ṉ|ղ|ຖ|Ռ|ƞ|ŋ|⒩|ภ|ก|ɳ|п|ŉ|л|ԉ|Ƞ|ἠ|ἡ|ῃ|դ|ᾐ|ᾑ|ᾒ|ᾓ|ᾔ|ᾕ|ᾖ|ῄ|ῆ|ῇ|ῂ|ἢ|ἣ|ἤ|ἥ|ἦ|ἧ|ὴ|ή|በ|ቡ|ቢ|ባ|ቤ|ብ|ቦ|ȵ|𝛈|𝜂|𝜼|𝝶|𝞰|𝕟|𝘯|𝐧|𝓃|ᶇ|ᵰ|ᥥ|∩|n)(?:ం|ಂ|ം|ං|૦|௦|۵|ℴ|𝑜|𝒐|𝖔|ꬽ|𝝄|𝛔|𝜎|𝝈|𝞂|ჿ|𝚘|০|୦|ዐ|𝛐|𝗈|𝞼|ဝ|ⲟ|𝙤|၀|𐐬|𝔬|𐓪|𝓸|🇴|⍤|○|ϙ|🅾|𝒪|𝖮|𝟢|𝟶|𝙾|𝘰|𝗼|𝕠|𝜊|𝐨|𝝾|𝞸|ᐤ|ⓞ|ѳ|᧐|ᥲ|ð|ｏ|ఠ|ᦞ|Փ|ò|ө|ӧ|ó|º|ō|ô|ǒ|ȏ|ŏ|ồ|ȭ|ṏ|ὄ|ṑ|ṓ|ȯ|ȫ|๏|ᴏ|ő|ö|ѻ|о|ዐ|ǭ|ȱ|০|୦|٥|౦|೦|൦|๐|໐|ο|օ|ᴑ|०|੦|ỏ|ơ|ờ|ớ|ỡ|ở|ợ|ọ|ộ|ǫ|ø|ǿ|ɵ|ծ|ὀ|ὁ|ό|ὸ|ό|ὂ|ὃ|ὅ|o)(?:∨|⌄|⋁|ⅴ|𝐯|𝑣|𝒗|𝓋|𝔳|𝕧|𝖛|𝗏|ꮩ|ሀ|ⓥ|ｖ|𝜐|𝝊|ṽ|ṿ|౮|ง|ѵ|ע|ᴠ|ν|ט|ᵥ|ѷ|៴|ᘁ|𝙫|𝚟|𝛎|𝜈|𝝂|𝝼|𝞶|𝘷|𝘃|𝓿|v)(?:ə|ә|ⅇ|ꬲ|ꞓ|⋴|𝛆|𝛜|𝜀|𝜖|𝜺|𝝐|𝝴|𝞊|𝞮|𝟄|ⲉ|ꮛ|𐐩|Ꞓ|Ⲉ|⍷|𝑒|𝓮|𝕖|𝖊|𝘦|𝗲|𝚎|𝙚|𝒆|𝔢|𝖾|𝐞|Ҿ|ҿ|ⓔ|ｅ|⒠|è|ᧉ|é|ᶒ|ê|ɘ|ἔ|ề|ế|ễ|૯|ǝ|є|ε|ē|ҽ|ɛ|ể|ẽ|ḕ|ḗ|ĕ|ė|ë|ẻ|ě|ȅ|ȇ|ẹ|ệ|ȩ|ɇ|ₑ|ę|ḝ|ḙ|ḛ|℮|е|ԑ|ѐ|ӗ|ᥱ|ё|ἐ|ἑ|ἒ|ἓ|ἕ|ℯ|e)(?:ⓛ|ｌ|ŀ|ĺ|ľ|ḷ|ḹ|ļ|Ӏ|ℓ|ḽ|ḻ|ł|ﾚ|ɭ|ƚ|ɫ|ⱡ|\\||Ɩ|⒧|ʅ|ǀ|ו|ן|Ι|І|｜|ᶩ|ӏ|𝓘|𝕀|𝖨|𝗜|𝘐|𝐥|𝑙|𝒍|𝓁|𝔩|𝕝|𝖑|𝗅|𝗹|𝘭|𝚕|𝜤|𝝞|ı|𝚤|ɩ|ι|𝛊|𝜄|𝜾|𝞲|I|l)(?:.?(?:🝌|ｃ|ⅽ|𝐜|𝑐|𝒄|𝒸|𝓬|𝔠|𝕔|𝖈|𝖼|𝗰|𝘤|𝙘|𝚌|ᴄ|ϲ|ⲥ|с|ꮯ|𐐽|ⲥ|𐐽|ꮯ|ĉ|ｃ|ⓒ|ć|č|ċ|ç|ҁ|ƈ|ḉ|ȼ|ↄ|с|ር|ᴄ|ϲ|ҫ|꒝|ς|ɽ|ϛ|𝙲|ᑦ|᧚|𝐜|𝑐|𝒄|𝒸|𝓬|𝔠|𝕔|𝖈|𝖼|𝗰|𝘤|𝙘|𝚌|₵|🇨|ᥴ|ᒼ|ⅽ|c)(?:ం|ಂ|ം|ං|૦|௦|۵|ℴ|𝑜|𝒐|𝖔|ꬽ|𝝄|𝛔|𝜎|𝝈|𝞂|ჿ|𝚘|০|୦|ዐ|𝛐|𝗈|𝞼|ဝ|ⲟ|𝙤|၀|𐐬|𝔬|𐓪|𝓸|🇴|⍤|○|ϙ|🅾|𝒪|𝖮|𝟢|𝟶|𝙾|𝘰|𝗼|𝕠|𝜊|𝐨|𝝾|𝞸|ᐤ|ⓞ|ѳ|᧐|ᥲ|ð|ｏ|ఠ|ᦞ|Փ|ò|ө|ӧ|ó|º|ō|ô|ǒ|ȏ|ŏ|ồ|ȭ|ṏ|ὄ|ṑ|ṓ|ȯ|ȫ|๏|ᴏ|ő|ö|ѻ|о|ዐ|ǭ|ȱ|০|୦|٥|౦|೦|൦|๐|໐|ο|օ|ᴑ|०|੦|ỏ|ơ|ờ|ớ|ỡ|ở|ợ|ọ|ộ|ǫ|ø|ǿ|ɵ|ծ|ὀ|ὁ|ό|ὸ|ό|ὂ|ὃ|ὅ|o)(?:₥|ᵯ|𝖒|𝐦|𝗆|𝔪|𝕞|𝓂|ⓜ|ｍ|ന|ᙢ|൩|ḿ|ṁ|ⅿ|ϻ|ṃ|ጠ|ɱ|៳|ᶆ|𝒎|𝙢|𝓶|𝚖|𝑚|𝗺|᧕|᧗|m))?/g, ''); });" }, "filters": { "type": { "type": "Picker", "label": "Novel Type", "value": "sort/most-popular", "options": [{ "label": "All (Latest Release)", "value": "sort/latest-release" }, { "label": "Latest Novels", "value": "sort/latest-novel" }, { "label": "Completed Novels", "value": "sort/completed-novel" }, { "label": "Most Popular (All Visit)", "value": "sort/most-popular" }, { "label": "Most Popular (Day Visit)", "value": "sort/most-popular/dayvisit" }, { "label": "Most Popular (Week Visit)", "value": "sort/most-popular/weekvisit" }, { "label": "Most Popular (Month Visit)", "value": "sort/most-popular/monthvisit" }, { "label": "Most Popular (Recommended)", "value": "sort/most-popular/recommended" }, { "label": "Most Popular (Collected)", "value": "sort/most-popular/collected" }, { "label": "Most Popular (Completed)", "value": "sort/most-popular/completed" }, { "label": "Chinese Novel", "value": "sort/latest-release/chinese-novel" }, { "label": "Korean Novel", "value": "sort/latest-release/korean-novel" }, { "label": "Japanese Novel", "value": "sort/latest-release/japanese-novel" }, { "label": "English Novel", "value": "sort/latest-release/english-novel" }] }, "genres": { "type": "Picker", "label": "Genre", "value": "", "options": [{ "label": "Action", "value": "genre/Action" }, { "label": "Adult", "value": "genre/Adult" }, { "label": "Adventure", "value": "genre/Adventure" }, { "label": "Comedy", "value": "genre/Comedy" }, { "label": "Drama", "value": "genre/Drama" }, { "label": "Eastern", "value": "genre/Eastern" }, { "label": "Ecchi", "value": "genre/Ecchi" }, { "label": "Fantasy", "value": "genre/Fantasy" }, { "label": "Game", "value": "genre/Game" }, { "label": "Gender Bender", "value": "genre/Gender+Bender" }, { "label": "Harem", "value": "genre/Harem" }, { "label": "Historical", "value": "genre/Historical" }, { "label": "Horror", "value": "genre/Horror" }, { "label": "Josei", "value": "genre/Josei" }, { "label": "Martial Arts", "value": "genre/Martial+Arts" }, { "label": "Mature", "value": "genre/Mature" }, { "label": "Mecha", "value": "genre/Mecha" }, { "label": "Mystery", "value": "genre/Mystery" }, { "label": "Psychological", "value": "genre/Psychological" }, { "label": "Reincarnation", "value": "genre/Reincarnation" }, { "label": "Romance", "value": "genre/Romance" }, { "label": "School Life", "value": "genre/School+Life" }, { "label": "Sci-fi", "value": "genre/Sci-fi" }, { "label": "Seinen", "value": "genre/Seinen" }, { "label": "Shoujo", "value": "genre/Shoujo" }, { "label": "Shounen Ai", "value": "genre/Shounen+Ai" }, { "label": "Shounen", "value": "genre/Shounen" }, { "label": "Slice of Life", "value": "genre/Slice+of+Life" }, { "label": "Smut", "value": "genre/Smut" }, { "label": "Sports", "value": "genre/Sports" }, { "label": "Supernatural", "value": "genre/Supernatural" }, { "label": "Tragedy", "value": "genre/Tragedy" }, { "label": "Wuxia", "value": "genre/Wuxia" }, { "label": "Xianxia", "value": "genre/Xianxia" }, { "label": "Xuanhuan", "value": "genre/Xuanhuan" }, { "label": "Yaoi", "value": "genre/Yaoi" }] } } });
exports.default = plugin;
