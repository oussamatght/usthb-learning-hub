const H     = (en, ar) => ({ t: 'h2', txt: [en, ar] });           // section title
const H3    = (en, ar) => ({ t: 'h3', txt: [en, ar] });           // sub-title
const P     = (en, ar) => ({ t: 'p', txt: [en, ar] });            // paragraph
const UL    = (...items) => ({ t: 'ul', items });                 // bullet list of [en, ar]
const OL    = (...items) => ({ t: 'ol', items });                 // numbered list
const CODE  = (code, lang = 'c', title = '') => ({ t: 'code', code, lang, title });
const OUT   = (code, title) => CODE(code, 'out', title || ['Terminal output', 'ما يظهر في الطرفية']);
const NOTE  = (kind, en, ar) => ({ t: 'note', kind, txt: [en, ar] }); // kind: info | tip | warn | danger
const DET   = (en, ar, ...blocks) => ({ t: 'details', txt: [en, ar], blocks });
const TABLE = (head, ...rows) => ({ t: 'table', head, rows });
const CARDS = (...items) => ({ t: 'cards', items });              // {i, t:[en,ar], d:[en,ar], href}
const FLOW  = (...steps) => ({ t: 'flow', steps });               // [titleEn, titleAr, subEn, subAr]
const STACK = (...layers) => ({ t: 'stack', layers });            // [en, ar, tagEn, tagAr, color]
const QUIZ  = (title, ...items) => ({ t: 'quiz', title, items });
const Q     = (kind, q, opts, answer, exp, code) => ({ kind, q, opts, answer, exp, code });
const TF    = (q, isTrue, exp, code) => Q('tf', q, [['True', 'صحيح'], ['False', 'خطأ']], isTrue ? 0 : 1, exp, code);
const REVEAL = (q, a, code, lang) => ({ t: 'reveal', q, a, code, lang: lang || 'c' });
const CMP   = (before, after, changes, titles) => ({ t: 'compare', before, after, changes, titles });
const WIDGET = (name, opts = {}) => ({ t: 'widget', name, opts });
const REF   = (o) => Object.assign({ t: 'ref' }, o);
const HTML  = (en, ar) => ({ t: 'html', txt: [en, ar] });         // raw HTML block
