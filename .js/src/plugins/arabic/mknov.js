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
/**
 * Substitution maps extracted from each `protected-font-N.woff2`
 * version that the site rotates through. The chapter RSC content is
 * encrypted by mapping each real Arabic letter to a sibling, then
 * displayed through a @font-face whose glyph cmap holds the cipher.
 * The page tells us which font (and therefore which cipher) applies via
 * the `protected-font-N` name in the chapter HTML.
 *
 * Each map: raw codepoint in the RSC text -> real Arabic letter.
 * The site also rotates long dashes `―` per map, omitted here.
 */
var FONT_CMAPS = {
    1: {
        'آ': 'د',
        'أ': 'إ',
        'ؤ': 'ر',
        'إ': 'ا',
        'ئ': 'غ',
        'ا': 'أ',
        'ب': 'ن',
        'ة': 'ز',
        'ت': 'ض',
        'ث': 'ت',
        'ج': 'ث',
        'ح': 'ع',
        'خ': 'ب',
        'د': 'ة',
        'ذ': 'آ',
        'ر': 'ذ',
        'ز': 'و',
        'س': 'ك',
        'ش': 'ف',
        'ص': 'م',
        'ض': 'ظ',
        'ط': 'س',
        'ظ': 'ق',
        'ع': 'ح',
        'غ': 'ئ',
        'ف': 'ش',
        'ق': 'ي',
        'ك': 'ص',
        'ل': 'ط',
        'م': 'ه',
        'ن': 'ج',
        'ه': 'ل',
        'و': 'ؤ',
        'ي': 'خ',
        '۱': '١',
        '۳': '٣',
        '۸': '٨',
        '۹': '٩',
    },
    2: {
        'آ': 'أ',
        'أ': 'ا',
        'ؤ': 'و',
        'إ': 'ز',
        'ئ': 'ق',
        'ا': 'ؤ',
        'ب': 'غ',
        'ة': 'ذ',
        'ت': 'ئ',
        'ث': 'ظ',
        'ج': 'ب',
        'ح': 'ه',
        'خ': 'ج',
        'د': 'آ',
        'ذ': 'ة',
        'ر': 'إ',
        'ز': 'د',
        'س': 'م',
        'ش': 'ض',
        'ص': 'س',
        'ض': 'ت',
        'ط': 'ح',
        'ظ': 'ف',
        'ع': 'ط',
        'غ': 'خ',
        'ف': 'ي',
        'ق': 'ن',
        'ك': 'ص',
        'ل': 'ع',
        'م': 'ل',
        'ن': 'ش',
        'ه': 'ك',
        'و': 'ر',
        'ي': 'ث',
        '۱': '١',
        '۳': '٣',
        '۸': '٨',
        '۹': '٩',
    },
    3: {
        'آ': 'ز',
        'أ': 'ؤ',
        'ؤ': 'و',
        'إ': 'ة',
        'ئ': 'غ',
        'ا': 'أ',
        'ب': 'ج',
        'ة': 'إ',
        'ت': 'ش',
        'ث': 'ض',
        'ج': 'ق',
        'ح': 'م',
        'خ': 'ئ',
        'د': 'ر',
        'ذ': 'د',
        'ر': 'ا',
        'ز': 'آ',
        'س': 'ه',
        'ش': 'ظ',
        'ص': 'ل',
        'ض': 'خ',
        'ط': 'س',
        'ظ': 'ي',
        'ع': 'ص',
        'غ': 'ن',
        'ف': 'ب',
        'ق': 'ث',
        'ك': 'ع',
        'ل': 'ح',
        'م': 'ط',
        'ن': 'ت',
        'ه': 'ك',
        'و': 'ذ',
        'ي': 'ف',
        '۱': '١',
        '۳': '٣',
        '۸': '٨',
        '۹': '٩',
    },
    4: {
        'آ': 'ذ',
        'أ': 'ة',
        'ؤ': 'أ',
        'إ': 'ر',
        'ئ': 'غ',
        'ا': 'د',
        'ب': 'ش',
        'ة': 'آ',
        'ت': 'ف',
        'ث': 'ض',
        'ج': 'ي',
        'ح': 'ك',
        'خ': 'ج',
        'د': 'و',
        'ذ': 'ز',
        'ر': 'ؤ',
        'ز': 'إ',
        'س': 'ه',
        'ش': 'خ',
        'ص': 'ح',
        'ض': 'ب',
        'ط': 'ل',
        'ظ': 'ن',
        'ع': 'ص',
        'غ': 'ق',
        'ف': 'ت',
        'ق': 'ئ',
        'ك': 'ع',
        'ل': 'س',
        'م': 'ط',
        'ن': 'ظ',
        'ه': 'م',
        'و': 'ا',
        'ي': 'ث',
        '۱': '١',
        '۳': '٣',
        '۸': '٨',
        '۹': '٩',
    },
    5: {
        'آ': 'و',
        'أ': 'ا',
        'ؤ': 'ر',
        'إ': 'ذ',
        'ئ': 'خ',
        'ا': 'د',
        'ب': 'ج',
        'ة': 'إ',
        'ت': 'ث',
        'ث': 'ظ',
        'ج': 'غ',
        'ح': 'ع',
        'خ': 'ش',
        'د': 'ز',
        'ذ': 'آ',
        'ر': 'ؤ',
        'ز': 'ة',
        'س': 'م',
        'ش': 'ت',
        'ص': 'ه',
        'ض': 'ئ',
        'ط': 'ص',
        'ظ': 'ق',
        'ع': 'ط',
        'غ': 'ي',
        'ف': 'ن',
        'ق': 'ض',
        'ك': 'ل',
        'ل': 'ح',
        'م': 'س',
        'ن': 'ب',
        'ه': 'ك',
        'و': 'أ',
        'ي': 'ف',
        '۱': '١',
        '۳': '٣',
        '۸': '٨',
        '۹': '٩',
    },
    6: {
        'آ': 'ؤ',
        'أ': 'ة',
        'ؤ': 'ا',
        'إ': 'آ',
        'ئ': 'خ',
        'ا': 'ز',
        'ب': 'ج',
        'ة': 'أ',
        'ت': 'ب',
        'ث': 'ف',
        'ج': 'ض',
        'ح': 'ط',
        'خ': 'ش',
        'د': 'و',
        'ذ': 'د',
        'ر': 'ذ',
        'ز': 'إ',
        'س': 'ح',
        'ش': 'ق',
        'ص': 'ك',
        'ض': 'ي',
        'ط': 'ص',
        'ظ': 'ئ',
        'ع': 'ه',
        'غ': 'ن',
        'ف': 'ث',
        'ق': 'ظ',
        'ك': 'ل',
        'ل': 'س',
        'م': 'ع',
        'ن': 'ت',
        'ه': 'م',
        'و': 'ر',
        'ي': 'غ',
        '۱': '١',
        '۳': '٣',
        '۸': '٨',
        '۹': '٩',
    },
    7: {
        'آ': 'د',
        'أ': 'ة',
        'ؤ': 'إ',
        'إ': 'ذ',
        'ئ': 'ف',
        'ا': 'ر',
        'ب': 'ي',
        'ة': 'ز',
        'ت': 'ض',
        'ث': 'ج',
        'ج': 'ظ',
        'ح': 'ع',
        'خ': 'ش',
        'د': 'أ',
        'ذ': 'و',
        'ر': 'آ',
        'ز': 'ؤ',
        'س': 'ك',
        'ش': 'ق',
        'ص': 'ح',
        'ض': 'ت',
        'ط': 'ص',
        'ظ': 'غ',
        'ع': 'ل',
        'غ': 'خ',
        'ف': 'ن',
        'ق': 'ب',
        'ك': 'م',
        'ل': 'ط',
        'م': 'ه',
        'ن': 'ث',
        'ه': 'س',
        'و': 'ا',
        'ي': 'ئ',
        '۱': '١',
        '۳': '٣',
        '۸': '٨',
        '۹': '٩',
    },
    8: {
        'آ': 'ا',
        'أ': 'د',
        'ؤ': 'ذ',
        'إ': 'ز',
        'ئ': 'ي',
        'ا': 'إ',
        'ب': 'ش',
        'ة': 'ؤ',
        'ت': 'ث',
        'ث': 'ت',
        'ج': 'ف',
        'ح': 'س',
        'خ': 'ئ',
        'د': 'و',
        'ذ': 'أ',
        'ر': 'ة',
        'ز': 'ر',
        'س': 'ع',
        'ش': 'ق',
        'ص': 'م',
        'ض': 'ظ',
        'ط': 'ل',
        'ظ': 'ب',
        'ع': 'ه',
        'غ': 'ن',
        'ف': 'غ',
        'ق': 'ض',
        'ك': 'ص',
        'ل': 'ط',
        'م': 'ك',
        'ن': 'ج',
        'ه': 'ح',
        'و': 'آ',
        'ي': 'خ',
        '۱': '١',
        '۳': '٣',
        '۸': '٨',
        '۹': '٩',
    },
    9: {
        'آ': 'ؤ',
        'أ': 'د',
        'ؤ': 'و',
        'إ': 'ة',
        'ئ': 'غ',
        'ا': 'ذ',
        'ب': 'ت',
        'ة': 'إ',
        'ت': 'ن',
        'ث': 'ش',
        'ج': 'ث',
        'ح': 'ك',
        'خ': 'ي',
        'د': 'ز',
        'ذ': 'آ',
        'ر': 'أ',
        'ز': 'ا',
        'س': 'م',
        'ش': 'ق',
        'ص': 'س',
        'ض': 'ئ',
        'ط': 'ع',
        'ظ': 'ج',
        'ع': 'ل',
        'غ': 'خ',
        'ف': 'ب',
        'ق': 'ف',
        'ك': 'ه',
        'ل': 'ص',
        'م': 'ح',
        'ن': 'ظ',
        'ه': 'ط',
        'و': 'ر',
        'ي': 'ض',
        '۱': '١',
        '۳': '٣',
        '۸': '٨',
        '۹': '٩',
    },
    10: {
        'آ': 'د',
        'أ': 'آ',
        'ؤ': 'ز',
        'إ': 'ذ',
        'ئ': 'ش',
        'ا': 'ة',
        'ب': 'ف',
        'ة': 'إ',
        'ت': 'ض',
        'ث': 'ج',
        'ج': 'ئ',
        'ح': 'ع',
        'خ': 'ث',
        'د': 'و',
        'ذ': 'ؤ',
        'ر': 'أ',
        'ز': 'ا',
        'س': 'ح',
        'ش': 'ظ',
        'ص': 'م',
        'ض': 'ن',
        'ط': 'ك',
        'ظ': 'ب',
        'ع': 'ط',
        'غ': 'ت',
        'ف': 'خ',
        'ق': 'غ',
        'ك': 'ل',
        'ل': 'ه',
        'م': 'ص',
        'ن': 'ي',
        'ه': 'س',
        'و': 'ر',
        'ي': 'ق',
        '۱': '١',
        '۳': '٣',
        '۸': '٨',
        '۹': '٩',
    },
    11: {
        'آ': 'و',
        'أ': 'ؤ',
        'ؤ': 'ر',
        'إ': 'ز',
        'ئ': 'ف',
        'ا': 'د',
        'ب': 'ج',
        'ة': 'إ',
        'ت': 'ي',
        'ث': 'ق',
        'ج': 'غ',
        'ح': 'ص',
        'خ': 'ن',
        'د': 'آ',
        'ذ': 'ا',
        'ر': 'أ',
        'ز': 'ة',
        'س': 'ح',
        'ش': 'خ',
        'ص': 'ك',
        'ض': 'ت',
        'ط': 'ه',
        'ظ': 'ب',
        'ع': 'ل',
        'غ': 'ض',
        'ف': 'ظ',
        'ق': 'ش',
        'ك': 'م',
        'ل': 'ط',
        'م': 'س',
        'ن': 'ئ',
        'ه': 'ع',
        'و': 'ذ',
        'ي': 'ث',
        '۱': '١',
        '۳': '٣',
        '۸': '٨',
        '۹': '٩',
    },
    12: {
        'آ': 'إ',
        'أ': 'ا',
        'ؤ': 'أ',
        'إ': 'ر',
        'ئ': 'ن',
        'ا': 'آ',
        'ب': 'ض',
        'ة': 'ذ',
        'ت': 'غ',
        'ث': 'ش',
        'ج': 'ق',
        'ح': 'ص',
        'خ': 'ي',
        'د': 'ة',
        'ذ': 'و',
        'ر': 'ز',
        'ز': 'ؤ',
        'س': 'م',
        'ش': 'خ',
        'ص': 'ه',
        'ض': 'ئ',
        'ط': 'ك',
        'ظ': 'ب',
        'ع': 'ل',
        'غ': 'ف',
        'ف': 'ظ',
        'ق': 'ث',
        'ك': 'ح',
        'ل': 'ط',
        'م': 'ع',
        'ن': 'ج',
        'ه': 'س',
        'و': 'د',
        'ي': 'ت',
        '۱': '١',
        '۳': '٣',
        '۸': '٨',
        '۹': '٩',
    },
    13: {
        'آ': 'ر',
        'أ': 'ؤ',
        'ؤ': 'ذ',
        'إ': 'ة',
        'ئ': 'ث',
        'ا': 'آ',
        'ب': 'ئ',
        'ة': 'إ',
        'ت': 'ب',
        'ث': 'ق',
        'ج': 'ش',
        'ح': 'ص',
        'خ': 'ي',
        'د': 'و',
        'ذ': 'د',
        'ر': 'أ',
        'ز': 'ا',
        'س': 'ه',
        'ش': 'ف',
        'ص': 'ع',
        'ض': 'ن',
        'ط': 'ك',
        'ظ': 'ج',
        'ع': 'ط',
        'غ': 'ض',
        'ف': 'ظ',
        'ق': 'ت',
        'ك': 'س',
        'ل': 'م',
        'م': 'ح',
        'ن': 'غ',
        'ه': 'ل',
        'و': 'ز',
        'ي': 'خ',
        '۱': '١',
        '۳': '٣',
        '۸': '٨',
        '۹': '٩',
    },
    14: {
        'آ': 'أ',
        'أ': 'ة',
        'ؤ': 'ر',
        'إ': 'ذ',
        'ئ': 'ي',
        'ا': 'إ',
        'ب': 'ش',
        'ة': 'ا',
        'ت': 'ئ',
        'ث': 'ق',
        'ج': 'ن',
        'ح': 'م',
        'خ': 'ظ',
        'د': 'و',
        'ذ': 'آ',
        'ر': 'ؤ',
        'ز': 'د',
        'س': 'ح',
        'ش': 'ض',
        'ص': 'س',
        'ض': 'ب',
        'ط': 'ص',
        'ظ': 'غ',
        'ع': 'ط',
        'غ': 'ث',
        'ف': 'ج',
        'ق': 'ف',
        'ك': 'ه',
        'ل': 'ك',
        'م': 'ع',
        'ن': 'ت',
        'ه': 'ل',
        'و': 'ز',
        'ي': 'خ',
        '۱': '١',
        '۳': '٣',
        '۸': '٨',
        '۹': '٩',
    },
    15: {
        'آ': 'ز',
        'أ': 'ذ',
        'ؤ': 'د',
        'إ': 'ا',
        'ئ': 'ش',
        'ا': 'إ',
        'ب': 'ت',
        'ة': 'و',
        'ت': 'ظ',
        'ث': 'ق',
        'ج': 'ي',
        'ح': 'ه',
        'خ': 'ئ',
        'د': 'أ',
        'ذ': 'ة',
        'ر': 'ؤ',
        'ز': 'ر',
        'س': 'ع',
        'ش': 'ب',
        'ص': 'ك',
        'ض': 'ث',
        'ط': 'ل',
        'ظ': 'ف',
        'ع': 'م',
        'غ': 'ن',
        'ف': 'غ',
        'ق': 'خ',
        'ك': 'ط',
        'ل': 'ح',
        'م': 'س',
        'ن': 'ج',
        'ه': 'ص',
        'و': 'آ',
        'ي': 'ض',
        '۱': '١',
        '۳': '٣',
        '۸': '٨',
        '۹': '٩',
    },
    16: {
        'آ': 'و',
        'أ': 'ؤ',
        'ؤ': 'ر',
        'إ': 'آ',
        'ئ': 'ت',
        'ا': 'ة',
        'ب': 'غ',
        'ة': 'د',
        'ت': 'ث',
        'ث': 'ظ',
        'ج': 'خ',
        'ح': 'ط',
        'خ': 'ش',
        'د': 'ذ',
        'ذ': 'ز',
        'ر': 'أ',
        'ز': 'إ',
        'س': 'ص',
        'ش': 'ن',
        'ص': 'ك',
        'ض': 'ق',
        'ط': 'ل',
        'ظ': 'ئ',
        'ع': 'ه',
        'غ': 'ج',
        'ف': 'ي',
        'ق': 'ض',
        'ك': 'م',
        'ل': 'س',
        'م': 'ع',
        'ن': 'ف',
        'ه': 'ح',
        'و': 'ا',
        'ي': 'ب',
        '۱': '١',
        '۳': '٣',
        '۸': '٨',
        '۹': '٩',
    },
    17: {
        'آ': 'إ',
        'أ': 'ة',
        'ؤ': 'و',
        'إ': 'آ',
        'ئ': 'ب',
        'ا': 'ؤ',
        'ب': 'ق',
        'ة': 'ز',
        'ت': 'غ',
        'ث': 'ش',
        'ج': 'ث',
        'ح': 'ه',
        'خ': 'ن',
        'د': 'ر',
        'ذ': 'د',
        'ر': 'أ',
        'ز': 'ا',
        'س': 'ك',
        'ش': 'ف',
        'ص': 'ط',
        'ض': 'ي',
        'ط': 'م',
        'ظ': 'ئ',
        'ع': 'س',
        'غ': 'ظ',
        'ف': 'ت',
        'ق': 'خ',
        'ك': 'ل',
        'ل': 'ع',
        'م': 'ص',
        'ن': 'ض',
        'ه': 'ح',
        'و': 'ذ',
        'ي': 'ج',
        '۱': '١',
        '۳': '٣',
        '۸': '٨',
        '۹': '٩',
    },
    18: {
        'آ': 'ا',
        'أ': 'ذ',
        'ؤ': 'آ',
        'إ': 'ر',
        'ئ': 'ض',
        'ا': 'ؤ',
        'ب': 'خ',
        'ة': 'إ',
        'ت': 'ف',
        'ث': 'ئ',
        'ج': 'ظ',
        'ح': 'م',
        'خ': 'ش',
        'د': 'أ',
        'ذ': 'ز',
        'ر': 'و',
        'ز': 'د',
        'س': 'ح',
        'ش': 'ي',
        'ص': 'ط',
        'ض': 'ب',
        'ط': 'ع',
        'ظ': 'ن',
        'ع': 'ه',
        'غ': 'ث',
        'ف': 'ق',
        'ق': 'ج',
        'ك': 'ص',
        'ل': 'س',
        'م': 'ك',
        'ن': 'غ',
        'ه': 'ل',
        'و': 'ة',
        'ي': 'ت',
        '۱': '١',
        '۳': '٣',
        '۸': '٨',
        '۹': '٩',
    },
    19: {
        'آ': 'ذ',
        'أ': 'ؤ',
        'ؤ': 'ة',
        'إ': 'ا',
        'ئ': 'خ',
        'ا': 'ز',
        'ب': 'ت',
        'ة': 'د',
        'ت': 'ش',
        'ث': 'ن',
        'ج': 'ب',
        'ح': 'ع',
        'خ': 'ي',
        'د': 'ر',
        'ذ': 'و',
        'ر': 'أ',
        'ز': 'آ',
        'س': 'ل',
        'ش': 'ق',
        'ص': 'ك',
        'ض': 'ظ',
        'ط': 'س',
        'ظ': 'ض',
        'ع': 'ه',
        'غ': 'ث',
        'ف': 'غ',
        'ق': 'ج',
        'ك': 'م',
        'ل': 'ح',
        'م': 'ص',
        'ن': 'ئ',
        'ه': 'ط',
        'و': 'إ',
        'ي': 'ف',
        '۱': '١',
        '۳': '٣',
        '۸': '٨',
        '۹': '٩',
    },
};
/** Pick the cipher matching the font version found on the page. */
function pickCmap(fontVersion) {
    var _a;
    return (_a = FONT_CMAPS[fontVersion]) !== null && _a !== void 0 ? _a : FONT_CMAPS[14];
}
/** Decode a raw T-record payload with the given cipher. */
function decodeChapter(content, cmap) {
    return (
    // Array.from() rather than `[...content]` — TypeScript downlevels the
    // spread to a helper that requires a real array and breaks on strings.
    Array.from(content)
        .map(function (ch) { var _a; return (_a = cmap[ch]) !== null && _a !== void 0 ? _a : ch; })
        .join('')
        // CJK / Hangul / Katakana & other scripts the font renders as nothing
        .replace(/[぀-ヿ一-鿿가-힯ㇰ-ㇿ㈀-䶿豈-﫿]/g, '')
        // Zero-width, format & bidi controls
        .replace(/[\u200B-\u200F\u2060-\u2063\u202A-\u202E\u061C\uFEFF]/g, '')
        // Arabic diacritics (harakat, sukun, superscript alef) are noise here,
        // listed individually so ESLint's no-misleading-character-class stays quiet
        .replace(/[\u064B\u064C\u064D\u064E\u064F\u0650\u0651\u0652\u0670]/g, ''));
}
var MKNOV = /** @class */ (function () {
    function MKNOV() {
        var _this = this;
        this.id = 'mknov';
        this.name = 'مملكه الروايات';
        this.version = '1.0.0';
        this.icon = 'src/ar/mknov/icon.png';
        this.site = 'https://mknov.com';
        this.baseUrl = 'https://mknov.com';
        this.allWorksCache = null;
        this.maxOffset = 2000;
        this.resolveUrl = function (path) { return _this.site + path; };
    }
    /** Fetch JSON from an endpoint. */
    MKNOV.prototype.fetchJson = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        res = _a.sent();
                        if (!res.ok) {
                            throw new Error("Could not reach site (".concat(res.status, ")"));
                        }
                        return [2 /*return*/, res.json()];
                }
            });
        });
    };
    /** Fetch raw text. */
    MKNOV.prototype.fetchText = function (url) {
        return __awaiter(this, void 0, void 0, function () {
            var res;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0: return [4 /*yield*/, (0, fetch_1.fetchApi)(url)];
                    case 1:
                        res = _a.sent();
                        if (!res.ok) {
                            throw new Error("Could not reach site (".concat(res.status, ")"));
                        }
                        return [2 /*return*/, res.text()];
                }
            });
        });
    };
    /** /api/works returns a `MKWork[]` array (all works) directly. */
    MKNOV.prototype.fetchAllWorks = function () {
        return __awaiter(this, void 0, void 0, function () {
            var works;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (this.allWorksCache) {
                            return [2 /*return*/, this.allWorksCache];
                        }
                        return [4 /*yield*/, this.fetchJson("".concat(this.baseUrl, "/api/works?limit=").concat(this.maxOffset))];
                    case 1:
                        works = _a.sent();
                        this.allWorksCache = works || [];
                        return [2 /*return*/, this.allWorksCache];
                }
            });
        });
    };
    /** Return only the fields we're sure the site provides. */
    MKNOV.prototype.toNovelItem = function (work) {
        return {
            name: work.titleAr || work.title || "\u0631\u0648\u0627\u064A\u0629 ".concat(work.id),
            path: "/novel/".concat(work.id),
            cover: work.image || '',
        };
    };
    MKNOV.prototype.popularNovels = function (pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var limit, offset, works;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        limit = 50;
                        offset = (pageNo - 1) * limit;
                        // Fetching more than the site allows would fail; keep pagination naive.
                        if (offset >= this.maxOffset) {
                            return [2 /*return*/, []];
                        }
                        return [4 /*yield*/, this.fetchJson("".concat(this.baseUrl, "/api/works?offset=").concat(offset, "&limit=").concat(limit))];
                    case 1:
                        works = _a.sent();
                        return [2 /*return*/, (works || []).map(function (work) { return _this.toNovelItem(work); })];
                }
            });
        });
    };
    MKNOV.prototype.parseNovel = function (novelPath) {
        return __awaiter(this, void 0, void 0, function () {
            var id, works, work, novel, data, chapters, volumes, _i, volumes_1, volume, _a, _b, ch;
            return __generator(this, function (_c) {
                switch (_c.label) {
                    case 0:
                        id = novelPath.replace('/novel/', '').replace(/\/$/, '');
                        return [4 /*yield*/, this.fetchAllWorks()];
                    case 1:
                        works = _c.sent();
                        work = works.find(function (w) { return String(w.id) === id; });
                        novel = {
                            path: novelPath,
                            name: (work === null || work === void 0 ? void 0 : work.titleAr) || (work === null || work === void 0 ? void 0 : work.title) || '',
                            cover: (work === null || work === void 0 ? void 0 : work.image) || '',
                            author: (work === null || work === void 0 ? void 0 : work.author) || undefined,
                            summary: (work === null || work === void 0 ? void 0 : work.description) || '',
                            genres: ((work === null || work === void 0 ? void 0 : work.genres) || []).join(', '),
                            status: ((work === null || work === void 0 ? void 0 : work.status) || '').toLowerCase().includes('مستمر')
                                ? novelStatus_1.NovelStatus.Ongoing
                                : ((work === null || work === void 0 ? void 0 : work.status) || '').toLowerCase().includes('مكتمل')
                                    ? novelStatus_1.NovelStatus.Completed
                                    : novelStatus_1.NovelStatus.Unknown,
                        };
                        return [4 /*yield*/, this.fetchJson("".concat(this.baseUrl, "/api/works/").concat(id, "/chapters"))];
                    case 2:
                        data = _c.sent();
                        chapters = [];
                        volumes = data.volumes || [];
                        for (_i = 0, volumes_1 = volumes; _i < volumes_1.length; _i++) {
                            volume = volumes_1[_i];
                            for (_a = 0, _b = volume.chapters || []; _a < _b.length; _a++) {
                                ch = _b[_a];
                                chapters.push({
                                    name: ch.chapterTitle || "\u0627\u0644\u0641\u0635\u0644 ".concat(ch.chapterNumber),
                                    path: "/novel/".concat(id, "/chapter/").concat(ch.id),
                                    releaseTime: ch.publishDate || '',
                                    chapterNumber: ch.chapterNumber,
                                });
                            }
                        }
                        novel.chapters = chapters;
                        return [2 /*return*/, novel];
                }
            });
        });
    };
    MKNOV.prototype.parseChapter = function (chapterPath) {
        return __awaiter(this, void 0, void 0, function () {
            var url, html, allChunks, textRe, match, fullPayload, tRe, content, hlen, start, contentIdx, pStart, depth, inStr, i, ch, fontVer, fontMatch, cmap, cleaned, readable;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        url = "".concat(this.baseUrl).concat(chapterPath);
                        return [4 /*yield*/, this.fetchText(url)];
                    case 1:
                        html = _a.sent();
                        allChunks = [];
                        textRe = /self\.__next_f\.push\(\[\s*1\s*,\s*("(?:[^"\\]|\\.)*")\s*\]/g;
                        while ((match = textRe.exec(html)) !== null) {
                            try {
                                allChunks.push(JSON.parse(match[1]));
                            }
                            catch (_b) {
                                // skip unparseable chunks
                            }
                        }
                        fullPayload = allChunks.join('');
                        tRe = /([0-9a-f]+):T([0-9a-f]+),/g;
                        content = '';
                        while ((match = tRe.exec(fullPayload)) !== null) {
                            hlen = parseInt(match[2], 16);
                            start = match.index + match[0].length;
                            content += fullPayload.slice(start, start + hlen);
                        }
                        // If no T-record, try a raw "content"-style paragraph block in the payload
                        if (!content.trim()) {
                            contentIdx = fullPayload.indexOf('"content":');
                            if (contentIdx > -1) {
                                pStart = fullPayload.indexOf('"', contentIdx + 9);
                                if (pStart > -1) {
                                    depth = 0;
                                    inStr = false;
                                    for (i = pStart + 1; i < fullPayload.length; i++) {
                                        ch = fullPayload[i];
                                        if (ch === '\\') {
                                            i++;
                                            continue;
                                        }
                                        if (inStr) {
                                            if (ch === '"')
                                                inStr = false;
                                            continue;
                                        }
                                        if (ch === '{')
                                            depth++;
                                        else if (ch === '}') {
                                            depth--;
                                            if (depth === 0) {
                                                content = fullPayload.slice(pStart + 1, i);
                                                break;
                                            }
                                        }
                                    }
                                }
                            }
                        }
                        if (!content.trim()) {
                            return [2 /*return*/, '<p>المحتوى غير متاح.</p>'];
                        }
                        fontVer = 0;
                        fontMatch = html.match(/protected-font-(\d+)/);
                        if (fontMatch) {
                            fontVer = parseInt(fontMatch[1], 10);
                        }
                        cmap = pickCmap(fontVer);
                        cleaned = decodeChapter(content, cmap);
                        readable = cleaned.replace(/[^؀-ۿݐ-ݿ\s،.;?!…0-9"'()\-–—:«»]/g, '');
                        // Wrap paragraphs
                        return [2 /*return*/, readable
                                .split(/\n{2,}/)
                                .map(function (p) { return p.trim(); })
                                .filter(Boolean)
                                .map(function (p) { return "<p>".concat(p.replace(/\n/g, '<br>'), "</p>"); })
                                .join('')];
                }
            });
        });
    };
    MKNOV.prototype.searchNovels = function (searchTerm, pageNo) {
        return __awaiter(this, void 0, void 0, function () {
            var works, term, filtered;
            var _this = this;
            return __generator(this, function (_a) {
                switch (_a.label) {
                    case 0:
                        if (pageNo !== 1)
                            return [2 /*return*/, []];
                        return [4 /*yield*/, this.fetchAllWorks()];
                    case 1:
                        works = _a.sent();
                        term = searchTerm.trim().toLowerCase();
                        filtered = works.filter(function (w) {
                            var _a, _b, _c;
                            return ((_a = w.titleAr) === null || _a === void 0 ? void 0 : _a.toLowerCase().includes(term)) ||
                                ((_b = w.title) === null || _b === void 0 ? void 0 : _b.toLowerCase().includes(term)) ||
                                ((_c = w.author) === null || _c === void 0 ? void 0 : _c.toLowerCase().includes(term));
                        });
                        return [2 /*return*/, filtered.map(function (w) { return _this.toNovelItem(w); })];
                }
            });
        });
    };
    return MKNOV;
}());
exports.default = new MKNOV();
