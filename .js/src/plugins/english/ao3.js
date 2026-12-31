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
var cheerio_1 = require("cheerio");
var fetch_1 = require("@libs/fetch");
var filterInputs_1 = require("@libs/filterInputs");
var pluginError_1 = require("@libs/pluginError");
var tagAutocompletePaths = {
    fandoms: 'fandom',
    characters: 'character',
    relationships: 'relationship',
    additionalTags: 'freeform',
    // The exclude box accepts any tag type; autocomplete searches freeform only.
    excludedTags: 'freeform',
};
function setTagNames(params, parameter, values) {
    var tagNames = (values || []).map(function (value) { return value.trim(); }).filter(Boolean);
    if (tagNames.length > 0) {
        params.set("work_search[".concat(parameter, "]"), tagNames.join(','));
    }
}
// AO3 shows its adult-content interstitial unless this cookie is sent.
// `?view_adult=true` covers one URL; the cookie covers every request.
var REQUEST_HEADERS = { Cookie: 'view_adult=true' };
function classifyPage(res, html) {
    var url = res.url || '';
    if (res.status === 404) {
        return { kind: 'not-found', html: html };
    }
    if (res.status === 429 || /Retry later/i.test(html)) {
        return { kind: 'rate-limited', html: html };
    }
    if (res.status === 403 ||
        res.status === 503 ||
        (0, pluginError_1.isChallengeHtml)(html, url, url)) {
        return { kind: 'challenge', html: html };
    }
    // Requires both signals: a normal page always has `#chapters`, so a stray
    // `restricted=true` link (related works, return_to) cannot reject a work
    // that actually loaded.
    var hasChapters = html.includes('id="chapters"');
    if (!hasChapters &&
        (/restricted=true/i.test(html) || /\/users\/login/i.test(url))) {
        return { kind: 'login-required', html: html };
    }
    if (!hasChapters && html.includes('could have adult content')) {
        return { kind: 'adult-gate', html: html };
    }
    // Everything above is a page AO3 meant us to read. Anything else that is not
    // a success is a failure: a 502 with an unremarkable body has no markers, so
    // without this it would parse as `ok` and read as an empty chapter.
    if (res.status < 200 || res.status >= 300) {
        return { kind: 'http-error', status: res.status, html: html };
    }
    return { kind: 'ok', html: html };
}
function fetchPage(url) {
    return __awaiter(this, void 0, void 0, function () {
        var res, _a, _b;
        return __generator(this, function (_c) {
            switch (_c.label) {
                case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url, { headers: REQUEST_HEADERS })];
                case 1:
                    res = _c.sent();
                    _a = classifyPage;
                    _b = [res];
                    return [4 /*yield*/, res.text()];
                case 2: return [2 /*return*/, _a.apply(void 0, _b.concat([_c.sent()]))];
            }
        });
    });
}
// Turns a page state into the code the app and `check:plugin` expect. The
// message is what the reader shows; the novel screen uses its own string.
function pageError(page, context) {
    switch (page.kind) {
        case 'not-found':
            return (0, pluginError_1.createPluginError)(context === 'listing'
                ? pluginError_1.PluginError.InvalidResponse
                : context === 'chapter'
                    ? pluginError_1.PluginError.ChapterNotFound
                    : pluginError_1.PluginError.NovelNotFound, { status: 404 });
        case 'login-required':
            return (0, pluginError_1.createPluginError)(pluginError_1.PluginError.AuthRequired, {
                status: 401,
                message: 'This work is restricted to registered AO3 users. Open it in the WebView, log in to AO3, then try again.',
            });
        case 'adult-gate':
            return (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                status: 200,
                message: 'AO3 asked for adult-content confirmation. Open this work once in the WebView, then try again.',
            });
        case 'challenge':
            return (0, pluginError_1.createPluginError)(pluginError_1.PluginError.Captcha, {
                status: 403,
                message: 'AO3 is showing a bot check. Open the work in the WebView, then try again.',
            });
        case 'rate-limited':
            return (0, pluginError_1.createPluginError)(pluginError_1.PluginError.RateLimited, { status: 429 });
        case 'http-error':
            return (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                status: page.status,
                message: "AO3 answered HTTP ".concat(page.status, "."),
            });
    }
}
var ArchiveOfOurOwn = /** @class */ (function () {
    function ArchiveOfOurOwn() {
        this.id = 'archiveofourown';
        this.name = 'Archive Of Our Own';
        this.version = '1.3.0';
        this.icon = 'src/en/ao3/icon.png';
        this.site = 'https://archiveofourown.org/';
        this.filters = {
            sort: {
                value: 'hits',
                label: 'Sort by',
                options: [
                    { label: 'Best Match', value: '_score' },
                    { label: 'Hits', value: 'hits' },
                    { label: 'Kudos', value: 'kudos' },
                    { label: 'Comments', value: 'comments' },
                    { label: 'Bookmarks', value: 'bookmarks' },
                    { label: 'Word Count', value: 'word_count' },
                    { label: 'Date Updated', value: 'revised_at' },
                    { label: 'Date Posted', value: 'created_at' },
                    { label: 'Author', value: 'authors_to_sort_on' },
                    { label: 'Title', value: 'title_to_sort_on' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            sortdir: {
                value: 'desc',
                label: 'Sort direction',
                options: [
                    { label: 'Descending', value: 'desc' },
                    { label: 'Ascending', value: 'asc' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            ratings: {
                value: '',
                label: 'Ratings',
                options: [
                    // A picker can only clear a choice through an option, and AO3's select
                    // starts at "Any": without this entry a chosen rating is permanent.
                    { label: 'Any rating', value: '' },
                    { label: 'Not Rated', value: '9' },
                    { label: 'General Audiences', value: '10' },
                    { label: 'Teen And Up Audiences', value: '11' },
                    { label: 'Mature', value: '12' },
                    { label: 'Explicit', value: '13' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            language: {
                value: 'en',
                label: 'Language',
                // Mirrors `select[name="work_search[language_id]"]` on /works/search.
                options: [
                    { label: 'None', value: '' },
                    { label: 'af Soomaali', value: 'so' },
                    { label: 'Afrikaans', value: 'afr' },
                    { label: '𒀝𒅗𒁺𒌑', value: 'akk' },
                    { label: 'العربية', value: 'ar' },
                    { label: 'American Sign Language', value: 'ase' },
                    { label: '𓂋𓏺𓈖 𓆎𓅓𓏏𓊖', value: 'egy' },
                    { label: 'Ἑλληνικὴ φωνή', value: 'grc' },
                    { label: 'Anishinaabemowin', value: 'oji' },
                    { label: 'ܐܪܡܝܐ | ארמיא', value: 'arc' },
                    { label: 'հայերեն', value: 'hy' },
                    { label: 'asturianu', value: 'ast' },
                    { label: 'Aynu itak | アイヌ イタㇰ', value: 'ain' },
                    { label: 'Azərbaycan dili | آذربایجان دیلی', value: 'azj' },
                    { label: 'Bahasa Indonesia', value: 'id' },
                    { label: 'Bahasa Malaysia', value: 'ms' },
                    { label: 'Български', value: 'bg' },
                    { label: 'বাংলা', value: 'bn' },
                    { label: 'Basa Jawa', value: 'jv' },
                    { label: 'ᮘᮞ ᮞᮥᮔ᮪ᮓ | Basa Sunda', value: 'sun' },
                    { label: 'Башҡорт теле', value: 'ba' },
                    { label: 'беларуская', value: 'be' },
                    { label: 'Boarisch', value: 'bar' },
                    { label: 'Bosanski', value: 'bos' },
                    { label: 'Brezhoneg', value: 'br' },
                    { label: 'British Sign Language', value: 'bfi' },
                    { label: 'Буряад хэлэн | ᠪᠤᠷᠢᠶᠠᠳ ᠮᠣᠩᠭᠣᠯ ᠬᠡᠯᠡ', value: 'bua' },
                    { label: 'Català', value: 'ca' },
                    { label: 'Cebuano', value: 'ceb' },
                    { label: 'Čeština', value: 'cs' },
                    { label: 'Chinuk Wawa', value: 'chn' },
                    { label: 'Чӑваш чӗлхи', value: 'chv' },
                    { label: 'Creolese', value: 'gyn' },
                    { label: 'Cymraeg', value: 'cy' },
                    { label: 'Dansk', value: 'da' },
                    { label: 'Deutsch', value: 'de' },
                    { label: 'ދިވެހި,', value: 'div' },
                    { label: 'eesti keel', value: 'et' },
                    { label: 'Ελληνικά', value: 'el' },
                    { label: '𒅴𒂠', value: 'sux' },
                    { label: 'Eald Englisċ', value: 'ang' },
                    { label: 'English', value: 'en' },
                    { label: 'Español', value: 'es' },
                    { label: 'Esperanto', value: 'eo' },
                    { label: 'Euskara', value: 'eu' },
                    { label: 'فارسی', value: 'fa' },
                    { label: 'Filipino', value: 'fil' },
                    { label: 'Finuʼ Chamorro', value: 'cha' },
                    { label: 'Vlaams Nederlands', value: 'nld' },
                    { label: 'Français', value: 'fr' },
                    { label: 'Friisk', value: 'frr' },
                    { label: 'Frysk', value: 'fry' },
                    { label: 'Furlan', value: 'fur' },
                    { label: 'Gaeilge', value: 'ga' },
                    { label: 'Gàidhlig', value: 'gd' },
                    { label: 'Galego', value: 'gl' },
                    { label: '𐌲𐌿𐍄𐌹𐍃𐌺𐌰', value: 'got' },
                    { label: '한국어', value: 'ko' },
                    { label: 'Hausa | هَرْشَن هَوْسَ', value: 'hau' },
                    { label: 'हिन्दी', value: 'hi' },
                    { label: 'Hmoob dawb', value: 'mww' },
                    { label: 'Hrvatski', value: 'hr' },
                    { label: 'ʻŌlelo Hawaiʻi', value: 'haw' },
                    { label: 'Interlingua', value: 'ia' },
                    { label: 'isiZulu', value: 'zu' },
                    { label: 'Íslenska', value: 'is' },
                    { label: 'Italiano', value: 'it' },
                    { label: 'עברית', value: 'he' },
                    { label: 'Kalaallisut', value: 'kal' },
                    { label: 'Хальмг Өөрдин келн', value: 'xal' },
                    { label: 'Kanienʼkéha', value: 'moh' },
                    { label: 'ಕನ್ನಡ', value: 'kan' },
                    { label: 'ქართული', value: 'kat' },
                    { label: 'Kernewek', value: 'cor' },
                    { label: 'ភាសាខ្មែរ', value: 'khm' },
                    { label: 'Khuzdul', value: 'qkz' },
                    { label: 'Kiswahili', value: 'sw' },
                    { label: 'kreyòl ayisyen', value: 'ht' },
                    { label: 'Kurdî | کوردی', value: 'ku' },
                    { label: 'Кыргызча', value: 'kir' },
                    { label: 'Ladino / לאדינו', value: 'lad' },
                    { label: 'Langue des signes québécoise', value: 'fcs' },
                    { label: 'Latviešu valoda', value: 'lv' },
                    { label: 'Lëtzebuergesch', value: 'lb' },
                    { label: 'Lietuvių kalba', value: 'lt' },
                    { label: 'Lingua latina', value: 'la' },
                    { label: 'Magyar', value: 'hu' },
                    { label: 'македонски', value: 'mk' },
                    { label: 'മലയാളം', value: 'ml' },
                    { label: 'Malti', value: 'mt' },
                    { label: 'ᠮᠠᠨᠵᡠ ᡤᡳᠰᡠᠨ', value: 'mnc' },
                    { label: "Mando'a", value: 'qmd' },
                    { label: 'मराठी', value: 'mr' },
                    { label: "Mi'kmaq", value: 'mic' },
                    { label: 'Middel Englisch', value: 'enm' },
                    { label: 'Mikisúkî', value: 'mik' },
                    { label: 'Moob leeg', value: 'hnj' },
                    { label: 'ᠮᠣᠩᠭᠣᠯ ᠪᠢᠴᠢᠭ᠌ | Монгол Кирилл үсэг', value: 'mon' },
                    { label: 'မြန်မာဘာသာ', value: 'my' },
                    { label: 'Lìʼfya leNaʼvi', value: 'qnv' },
                    { label: 'Nāhuatl', value: 'nah' },
                    { label: 'Nawat', value: 'ppl' },
                    { label: 'Nederlands', value: 'nl' },
                    { label: '日本語', value: 'ja' },
                    { label: 'Norsk', value: 'no' },
                    { label: 'Нохчийн мотт', value: 'ce' },
                    { label: 'O’odham Ñiok', value: 'ood' },
                    { label: 'لسان عثمانى', value: 'ota' },
                    { label: 'پښتو', value: 'ps' },
                    { label: 'Pennsilfaanisch Deitsch', value: 'pdc' },
                    { label: 'Plattdüütsch', value: 'nds' },
                    { label: 'Polski', value: 'pl' },
                    { label: 'Português brasileiro', value: 'ptBR' },
                    { label: 'Português europeu', value: 'ptPT' },
                    { label: 'Pulaar', value: 'fuc' },
                    { label: 'ਪੰਜਾਬੀ', value: 'pa' },
                    { label: 'qazaqşa | қазақша', value: 'kaz' },
                    { label: 'Quenya', value: 'qya' },
                    { label: 'Română', value: 'ro' },
                    { label: 'RRomani Ćhib', value: 'rom' },
                    { label: 'Русский', value: 'ru' },
                    { label: 'Sámi', value: 'smi' },
                    { label: 'саха тыла', value: 'sah' },
                    { label: 'Scots', value: 'sco' },
                    { label: 'Shqip', value: 'sq' },
                    { label: 'Sindarin', value: 'sjn' },
                    { label: 'සිංහල', value: 'si' },
                    { label: 'Slovenčina', value: 'sk' },
                    { label: 'Slovenščina', value: 'slv' },
                    { label: 'Slověnьskъ Językъ', value: 'sla' },
                    { label: 'Sprēkō Þiudiskō', value: 'gem' },
                    { label: 'Српски', value: 'sr' },
                    { label: 'suomi', value: 'fi' },
                    { label: 'Svenska', value: 'sv' },
                    { label: 'தமிழ்', value: 'ta' },
                    { label: 'te reo Māori', value: 'mri' },
                    { label: 'తెలుగు', value: 'tel' },
                    { label: 'ትግርኛ', value: 'tir' },
                    { label: 'ไทย', value: 'th' },
                    { label: 'Thermian', value: 'tqx' },
                    { label: 'བོད་སྐད་', value: 'bod' },
                    { label: 'Tiếng Việt', value: 'vi' },
                    { label: 'ϯⲙⲉⲧⲣⲉⲙⲛ̀ⲭⲏⲙⲓ', value: 'cop' },
                    { label: 'tlhIngan-Hol', value: 'tlh' },
                    { label: 'Tok Pisin', value: 'tpi' },
                    { label: 'toki pona', value: 'tok' },
                    { label: 'Trinidadian Creole', value: 'trf' },
                    { label: 'τσακώνικα', value: 'tsd' },
                    { label: 'ᏣᎳᎩ ᎦᏬᏂᎯᏍᏗ', value: 'chr' },
                    { label: 'Türkçe', value: 'tr' },
                    { label: 'Українська', value: 'uk' },
                    { label: 'Unangam Tunuu', value: 'ale' },
                    { label: 'Uncategorized Constructed Languages', value: 'qlq' },
                    { label: 'اُردُو', value: 'urd' },
                    { label: 'ئۇيغۇر تىلى', value: 'uig' },
                    { label: "O'zbekcha", value: 'uzb' },
                    { label: 'Volapük', value: 'vol' },
                    { label: 'Walon', value: 'wln' },
                    { label: 'יידיש', value: 'yi' },
                    { label: 'maayaʼ tʼàan', value: 'yua' },
                    { label: 'къырымтатар тили | qırımtatar tili', value: 'crh' },
                    { label: 'татар теле', value: 'tat' },
                    { label: 'Эрзянь кель', value: 'myv' },
                    { label: 'አማርኛ', value: 'amh' },
                    { label: '中文-吴语', value: 'wuu' },
                    { label: '中文-客家话', value: 'hak' },
                    { label: '中文-广东话 粵語', value: 'yue' },
                    { label: '中文-普通话 國語', value: 'zh' },
                    { label: '中文-闽南话 臺語', value: 'nan' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            completion: {
                value: '',
                label: 'Completion Status',
                options: [
                    { label: 'All works', value: '' },
                    { label: 'Complete works only', value: 'T' },
                    { label: 'Works in progress only', value: 'F' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            crossover: {
                value: '',
                label: 'Crossover Status',
                options: [
                    { label: 'Include crossovers', value: '' },
                    { label: 'Exclude crossovers', value: 'F' },
                    { label: 'Only crossovers', value: 'T' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            categories: {
                value: [],
                label: 'Categories',
                options: [
                    { label: 'F/F', value: '116' },
                    { label: 'F/M', value: '22' },
                    { label: 'Gen', value: '21' },
                    { label: 'M/M', value: '23' },
                    { label: 'Multi', value: '2246' },
                    { label: 'Other', value: '24' },
                ],
                type: filterInputs_1.FilterTypes.CheckboxGroup,
            },
            warningsFilter: {
                value: [],
                label: 'Warnings',
                options: [
                    { label: 'Creator Chose Not To Use Archive Warnings', value: '14' },
                    { label: 'Graphic Depictions Of Violence', value: '17' },
                    { label: 'Major Character Death', value: '18' },
                    { label: 'No Archive Warnings Apply', value: '16' },
                    { label: 'Rape/Non-Con', value: '19' },
                    { label: 'Underage', value: '20' },
                ],
                type: filterInputs_1.FilterTypes.CheckboxGroup,
            },
            fandoms: {
                value: [],
                label: 'Fandoms',
                type: filterInputs_1.FilterTypes.MultiText,
                autocomplete: true,
            },
            characters: {
                value: [],
                label: 'Characters',
                type: filterInputs_1.FilterTypes.MultiText,
                autocomplete: true,
            },
            relationships: {
                value: [],
                label: 'Relationships',
                type: filterInputs_1.FilterTypes.MultiText,
                autocomplete: true,
            },
            additionalTags: {
                value: [],
                label: 'Additional Tags',
                type: filterInputs_1.FilterTypes.MultiText,
                autocomplete: true,
            },
            excludedTags: {
                value: [],
                label: 'Exclude Tags',
                type: filterInputs_1.FilterTypes.MultiText,
                autocomplete: true,
            },
            singlechap: {
                value: false,
                label: 'Single Chapter Stories',
                type: filterInputs_1.FilterTypes.Switch,
            },
            author: {
                value: '',
                label: 'Author/Artist',
                type: filterInputs_1.FilterTypes.TextInput,
            },
            dateFilter: {
                value: '',
                label: 'Enter single Number only Date',
                type: filterInputs_1.FilterTypes.TextInput,
            },
            dateIncrements: {
                value: 'days+ago',
                label: 'Must choose date type',
                options: [
                    { label: 'Days', value: 'days+ago' },
                    { label: 'Weeks', value: 'weeks+ago' },
                    { label: 'Months', value: 'months+ago' },
                    { label: 'Years', value: 'years+ago' },
                ],
                type: filterInputs_1.FilterTypes.Picker,
            },
            words: {
                value: '',
                label: 'Word Count, exact number eg. 40 or  less than eg. <40 or greater than eg. >40 or range eg. 10-100',
                type: filterInputs_1.FilterTypes.TextInput,
            },
            hits: {
                value: '',
                label: 'Hits',
                type: filterInputs_1.FilterTypes.TextInput,
            },
            bookmarks: {
                value: '',
                label: 'Bookmarks',
                type: filterInputs_1.FilterTypes.TextInput,
            },
            comments: {
                value: '',
                label: 'Comments',
                type: filterInputs_1.FilterTypes.TextInput,
            },
            kudos: {
                value: '',
                label: 'Kudos',
                type: filterInputs_1.FilterTypes.TextInput,
            },
        };
    }
    ArchiveOfOurOwn.prototype.parseNovels = function (loadedCheerio) {
        var novels = [];
        loadedCheerio('li.work').each(function (idx, ele) {
            var _a;
            var novelName = loadedCheerio(ele)
                .find('h4.heading > a')
                .first()
                .text()
                .trim();
            var novelUrl = (_a = loadedCheerio(ele)
                .find('h4.heading > a')
                .first()
                .attr('href')) === null || _a === void 0 ? void 0 : _a.trim();
            if (!novelUrl)
                return;
            var novel = {
                name: novelName,
                path: novelUrl.slice(1),
            };
            novels.push(novel);
        });
        return novels;
    };
    ArchiveOfOurOwn.prototype.popularNovels = function (page_1, _a) {
        return __awaiter(this, arguments, void 0, function (page, _b) {
            var params, link, result;
            var showLatestNovels = _b.showLatestNovels, filters = _b.filters;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        // `filters` is optional in the plugin API, so a caller that omits it still
                        // gets a working search instead of crashing on `filters.language`.
                        if (!filters)
                            filters = this.filters;
                        params = new URLSearchParams({
                            commit: 'Search',
                            page: page.toString(),
                            'work_search[language_id]': filters.language.value,
                        });
                        if (showLatestNovels) {
                            params.set('work_search[sort_column]', 'revised_at');
                        }
                        else {
                            params.set('work_search[sort_column]', filters.sort.value);
                        }
                        params.set('work_search[sort_direction]', filters.sortdir.value);
                        // `rating_ids` is a single-value select on AO3, not a `[]` checkbox group.
                        if (filters.ratings.value !== '') {
                            params.set('work_search[rating_ids]', filters.ratings.value);
                        }
                        if (filters.completion.value !== '') {
                            params.set('work_search[complete]', filters.completion.value);
                        }
                        if (filters.crossover.value !== '') {
                            params.set('work_search[crossover]', filters.crossover.value);
                        }
                        if (filters.categories.value.length > 0) {
                            filters.categories.value.forEach(function (category) {
                                params.append('work_search[category_ids][]', category);
                            });
                        }
                        if (filters.warningsFilter.value.length > 0) {
                            filters.warningsFilter.value.forEach(function (warning) {
                                params.append('work_search[archive_warning_ids][]', warning);
                            });
                        }
                        setTagNames(params, 'fandom_names', filters.fandoms.value);
                        setTagNames(params, 'character_names', filters.characters.value);
                        setTagNames(params, 'relationship_names', filters.relationships.value);
                        setTagNames(params, 'freeform_names', filters.additionalTags.value);
                        // AO3's search form has an exclude box next to every tag field; the plugin
                        // only ever sent the include half.
                        setTagNames(params, 'excluded_tag_names', filters.excludedTags.value);
                        if (filters.singlechap.value) {
                            params.set('work_search[single_chapter]', '1');
                        }
                        if (filters.author.value !== '') {
                            params.set('work_search[creators]', filters.author.value);
                        }
                        if (filters.dateFilter.value !== '' &&
                            filters.dateIncrements.value !== '') {
                            params.set('work_search[revised_at]', "".concat(filters.dateFilter.value, " ").concat(filters.dateIncrements.value));
                        }
                        if (filters.words.value !== '') {
                            params.set('work_search[word_count]', filters.words.value);
                        }
                        if (filters.hits.value !== '') {
                            params.set('work_search[hits]', filters.hits.value);
                        }
                        if (filters.bookmarks.value !== '') {
                            params.set('work_search[bookmarks_count]', filters.bookmarks.value);
                        }
                        if (filters.comments.value !== '') {
                            params.set('work_search[comments_count]', filters.comments.value);
                        }
                        if (filters.kudos.value !== '') {
                            params.set('work_search[kudos_count]', filters.kudos.value);
                        }
                        link = "".concat(this.site, "works/search?").concat(params.toString());
                        return [4 /*yield*/, fetchPage(link)];
                    case 1:
                        result = _c.sent();
                        if (result.kind !== 'ok') {
                            throw pageError(result, 'listing');
                        }
                        return [2 /*return*/, this.parseNovels((0, cheerio_1.load)(result.html))];
                }
            });
        });
    };
    ArchiveOfOurOwn.prototype.parseNovel = function (novelUrl) {
        return __awaiter(this, void 0, void 0, function () {
            var novelHttpUrl, navHttpUrl, _a, page, chapterPage, chapterlistload, loadedCheerio, novel, byline, authors, tagText, summaryBlock, summary, tagList, fandom, rating, warning, series, relation, character, stats, details, chapterItems, releaseTimeText;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        novelHttpUrl = new URL(novelUrl, this.site);
                        novelHttpUrl.searchParams.set('view_adult', 'true');
                        navHttpUrl = new URL(novelHttpUrl.pathname.replace(/\/$/, '') + '/navigate', this.site);
                        navHttpUrl.searchParams.set('view_adult', 'true');
                        return [4 /*yield*/, Promise.all([
                                fetchPage(novelHttpUrl.toString()),
                                fetchPage(navHttpUrl.toString()),
                            ])];
                    case 1:
                        _a = _b.sent(), page = _a[0], chapterPage = _a[1];
                        if (page.kind !== 'ok') {
                            throw pageError(page, 'work');
                        }
                        if (chapterPage.kind !== 'ok') {
                            throw pageError(chapterPage, 'work');
                        }
                        chapterlistload = (0, cheerio_1.load)(chapterPage.html);
                        loadedCheerio = (0, cheerio_1.load)(page.html);
                        novel = {
                            path: novelUrl,
                            name: loadedCheerio('h2.title').text().trim() || 'Untitled',
                            status: loadedCheerio('dt.status').text().includes('Updated')
                                ? 'Ongoing'
                                : 'Completed',
                            chapters: [],
                        };
                        byline = loadedCheerio('.byline');
                        authors = byline
                            .find('a[rel="author"]')
                            .map(function (_, el) { return loadedCheerio(el).text().trim(); })
                            .get()
                            .filter(Boolean);
                        // Unscoped `a[rel="author"]` also matches the translations/related-works
                        // list in the notes (up to 58 names), so the byline is the only safe scope.
                        // Anonymous works have no author link at all; their byline text is
                        // "Anonymous", which is the only thing left to read.
                        novel.author =
                            authors.join(', ') || byline.first().text().trim() || undefined;
                        tagText = function (selector) {
                            return Array.from(loadedCheerio(selector))
                                .map(function (el) { return loadedCheerio(el).text().trim(); })
                                .filter(Boolean);
                        };
                        // The library filters by genre, and on AO3 the fandom is the axis people
                        // actually browse by, so fandoms and categories count as genres too.
                        // De-duped with indexOf rather than a Set: the plugin compiles at ES5
                        // without downlevelIteration, where spreading a Set is a type error.
                        novel.genres = __spreadArray(__spreadArray(__spreadArray([], tagText('dd.fandom.tags li a.tag'), true), tagText('dd.category.tags li a.tag'), true), tagText('dd.freeform.tags li a.tag'), true).filter(function (tag, index, all) { return all.indexOf(tag) === index; })
                            .join(',');
                        summaryBlock = loadedCheerio('.summary blockquote.userstuff');
                        summaryBlock.find('br').replaceWith('\n');
                        summaryBlock.find('p').each(function (_, el) {
                            loadedCheerio(el).append('\n\n');
                        });
                        summary = summaryBlock
                            .text()
                            .replace(/[ \t]+\n/g, '\n')
                            .replace(/\n{3,}/g, '\n\n')
                            .trim();
                        tagList = function (selector) { return tagText(selector).join(' · '); };
                        fandom = tagList('dd.fandom.tags li a.tag');
                        rating = tagList('dd.rating.tags li a.tag');
                        warning = tagList('dd.warning.tags li a.tag');
                        series = tagList('dd.series li a.tag');
                        relation = tagList('dd.relationship.tags li a.tag');
                        character = tagList('dd.character.tags li a.tag');
                        stats = loadedCheerio('dl.stats dt')
                            .map(function (_, dt) {
                            var label = loadedCheerio(dt).text().trim().replace(/:$/, '');
                            var value = loadedCheerio(dt).next('dd').text().trim();
                            return value ? "".concat(label, " ").concat(value) : '';
                        })
                            .get()
                            .filter(Boolean)
                            .join(' · ');
                        details = [
                            ['Fandom', fandom],
                            ['Rating', rating],
                            ['Warnings', warning],
                            ['Series', series],
                            ['Relationships', relation],
                            ['Characters', character],
                            ['Stats', stats],
                        ]
                            .filter(function (_a) {
                            var value = _a[1];
                            return value;
                        })
                            .map(function (_a) {
                            var label = _a[0], value = _a[1];
                            return "".concat(label, ": ").concat(value);
                        })
                            .join('\n\n');
                        novel.summary = summary
                            ? details
                                ? "".concat(summary, "\n\n\u00B7 \u00B7 \u00B7\n\n").concat(details)
                                : summary
                            : details;
                        chapterItems = [];
                        chapterlistload('ol.index li').each(function (i, el) {
                            var _a;
                            var a = chapterlistload(el).find('a');
                            var href = (_a = a.attr('href')) === null || _a === void 0 ? void 0 : _a.trim();
                            if (!href)
                                return;
                            var releaseTimeText = chapterlistload(el)
                                .find('span.datetime')
                                .text()
                                .replace(/[()]/g, '')
                                .trim();
                            chapterItems.push({
                                name: a.text().trim() || "Chapter ".concat(i + 1),
                                path: href.replace(/^\//, ''),
                                releaseTime: releaseTimeText
                                    ? new Date(releaseTimeText).toISOString()
                                    : null,
                            });
                        });
                        if (chapterItems.length === 0) {
                            // Anything without a work title is not a work page. AO3 serves the adult
                            // interstitial, a login notice and a rate-limit notice with HTTP 200, and
                            // the app stores whatever a parser returns: a novel saved with no
                            // chapters can never be opened again, because the stored row stops the
                            // novel screen from fetching. A real one-shot keeps its work title, so it
                            // still gets the single-chapter fallback below.
                            if (!loadedCheerio('h2.title').length) {
                                throw (0, pluginError_1.createPluginError)(pluginError_1.PluginError.InvalidResponse, {
                                    status: 200,
                                    message: 'AO3 returned a page with no work title or chapter list',
                                });
                            }
                            releaseTimeText = loadedCheerio('.wrapper dd.published')
                                .text()
                                .trim();
                            chapterItems.push({
                                name: novel.name,
                                path: novelUrl,
                                releaseTime: releaseTimeText
                                    ? new Date(releaseTimeText).toISOString()
                                    : null,
                            });
                        }
                        novel.chapters = chapterItems;
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    /**
     * AO3 has no paged chapter list, so any page is the whole list. The app asks
     * for a page when a novel it already knows about has no chapters stored (for
     * example a row written by an older plugin version from an interstitial or a
     * rate-limit page); answering with the real chapters repairs that novel on
     * the next open instead of failing with "Could not fetch chapters".
     */
    ArchiveOfOurOwn.prototype.parsePage = function (novelPath, page) {
        return __awaiter(this, void 0, void 0, function () {
            var novel;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        void page;
                        return [4 /*yield*/, this.parseNovel(novelPath)];
                    case 1:
                        novel = _a.sent();
                        return [2 /*return*/, { chapters: novel.chapters || [] }];
                }
            });
        });
    };
    ArchiveOfOurOwn.prototype.parseChapter = function (chapterUrl) {
        return __awaiter(this, void 0, void 0, function () {
            var chapterHttpUrl, page, loadedCheerio, chapterText;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        chapterHttpUrl = new URL(chapterUrl, this.site);
                        chapterHttpUrl.searchParams.set('view_adult', 'true');
                        return [4 /*yield*/, fetchPage(chapterHttpUrl.toString())];
                    case 1:
                        page = _a.sent();
                        if (page.kind !== 'ok') {
                            throw pageError(page, 'chapter');
                        }
                        loadedCheerio = (0, cheerio_1.load)(page.html);
                        loadedCheerio('h3.title').each(function (i, el) {
                            var $h3 = loadedCheerio(el);
                            var $a = $h3.find('a');
                            $a.removeAttr('href');
                            var aText = $a.text().trim();
                            var nextSiblingText = $h3
                                .contents()
                                .filter(function (_, node) { return node.nodeType === 3; })
                                .text()
                                .trim();
                            $h3.html("".concat(aText, "<br>").concat(nextSiblingText));
                        });
                        loadedCheerio('h3.landmark.heading#work').remove();
                        chapterText = loadedCheerio('div#chapters > div').html() ||
                            loadedCheerio('div#chapters').html() ||
                            '';
                        return [2 /*return*/, chapterText];
                }
            });
        });
    };
    ArchiveOfOurOwn.prototype.searchNovels = function (searchTerm, page) {
        return __awaiter(this, void 0, void 0, function () {
            var params, searchUrl, result;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        params = new URLSearchParams({
                            commit: 'Search',
                            page: page.toString(),
                            'work_search[language_id]': 'en',
                            'work_search[query]': searchTerm,
                        });
                        searchUrl = "".concat(this.site, "works/search?").concat(params.toString());
                        return [4 /*yield*/, fetchPage(searchUrl)];
                    case 1:
                        result = _a.sent();
                        if (result.kind !== 'ok') {
                            throw pageError(result, 'listing');
                        }
                        return [2 /*return*/, this.parseNovels((0, cheerio_1.load)(result.html))];
                }
            });
        });
    };
    ArchiveOfOurOwn.prototype.getFilterSuggestions = function (filterKey, query) {
        return __awaiter(this, void 0, void 0, function () {
            var path, term, params, url, page, body, parsed;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        path = tagAutocompletePaths[filterKey];
                        term = query.trim();
                        if (!path || !term) {
                            return [2 /*return*/, []];
                        }
                        params = new URLSearchParams({ term: term });
                        url = "".concat(this.site, "autocomplete/").concat(path, "?").concat(params.toString());
                        return [4 /*yield*/, fetchPage(url)];
                    case 1:
                        page = _a.sent();
                        if (page.kind !== 'ok') {
                            throw pageError(page, 'listing');
                        }
                        body = page.html;
                        try {
                            parsed = JSON.parse(body);
                        }
                        catch (_b) {
                            throw new Error('Failed to parse AO3 filter suggestions');
                        }
                        if (!Array.isArray(parsed) ||
                            !parsed.every(function (suggestion) {
                                return suggestion !== null &&
                                    typeof suggestion === 'object' &&
                                    !Array.isArray(suggestion);
                            })) {
                            throw new Error('Unexpected AO3 filter suggestions response');
                        }
                        return [2 /*return*/, parsed
                                .map(function (suggestion) {
                                return suggestion.name || suggestion.id;
                            })
                                .filter(function (name) { return Boolean(name); })
                                .map(function (name) { return ({ label: name, value: name }); })];
                }
            });
        });
    };
    return ArchiveOfOurOwn;
}());
exports.default = new ArchiveOfOurOwn();
