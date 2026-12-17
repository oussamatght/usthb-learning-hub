
/* ---------------------------------------------------------------------
   WIDGETS: encoder, masks, transducer, posologie, glossary
   --------------------------------------------------------------------- */
const hex2 = n => n.toString(16).toUpperCase().padStart(2, '0');

/* ---- encoder ---- */
const CP1252_EXTRA = { 0x20AC: 0x80, 0x201A: 0x82, 0x0192: 0x83, 0x201E: 0x84, 0x2026: 0x85, 0x2020: 0x86, 0x2021: 0x87, 0x02C6: 0x88, 0x2030: 0x89, 0x0160: 0x8A, 0x2039: 0x8B, 0x0152: 0x8C, 0x017D: 0x8E, 0x2018: 0x91, 0x2019: 0x92, 0x201C: 0x93, 0x201D: 0x94, 0x2022: 0x95, 0x2013: 0x96, 0x2014: 0x97, 0x02DC: 0x98, 0x2122: 0x99, 0x0161: 0x9A, 0x203A: 0x9B, 0x0153: 0x9C, 0x017E: 0x9E, 0x0178: 0x9F };
function utf8Bytes(cp) {
  if (cp < 0x80) return [cp];
  if (cp < 0x800) return [0xC0 | (cp >> 6), 0x80 | (cp & 63)];
  if (cp < 0x10000) return [0xE0 | (cp >> 12), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63)];
  return [0xF0 | (cp >> 18), 0x80 | ((cp >> 12) & 63), 0x80 | ((cp >> 6) & 63), 0x80 | (cp & 63)];
}
function encodeChars(text, enc) {
  const out = []; // [{ch, bytes, err}]
  for (const ch of text) {
    const cp = ch.codePointAt(0);
    let bytes = [], err = false;
    if (enc === 'ascii') { if (cp < 128) bytes = [cp]; else { bytes = [0x3F]; err = true; } }
    else if (enc === 'latin1') { if (cp < 256) bytes = [cp]; else { bytes = [0x3F]; err = true; } }
    else if (enc === 'cp1252') {
      if (cp < 0x80 || (cp >= 0xA0 && cp < 256)) bytes = [cp];
      else if (CP1252_EXTRA[cp] != null) bytes = [CP1252_EXTRA[cp]];
      else { bytes = [0x3F]; err = true; }
    }
    else if (enc.startsWith('utf8')) bytes = utf8Bytes(cp);
    else {
      const le = enc.includes('le');
      const units = []; for (let i = 0; i < ch.length; i++) units.push(ch.charCodeAt(i));
      units.forEach(u => bytes.push(...(le ? [u & 255, u >> 8] : [u >> 8, u & 255])));
    }
    out.push({ ch, bytes, err });
  }
  return out;
}
const BOMS = { utf8bom: [0xEF, 0xBB, 0xBF], utf16lebom: [0xFF, 0xFE], utf16bebom: [0xFE, 0xFF] };

/* ---- masks: a tiny UNITEX ---- */
const MINI_DIC = {}; // word -> [{l,c,s,f}]
(function () {
  const add = (w, l, c, s, f) => { (MINI_DIC[w] = MINI_DIC[w] || []).push({ l, c, s: s ? s.split('+') : [], f: f ? f.split(':') : [] }); };
  add('le', 'le', 'DET', '', 'ms'); add('le', 'le', 'PRO', 'PpvLE', '3ms'); add('la', 'le', 'DET', '', 'fs'); add('les', 'le', 'DET', '', 'mp:fp');
  add('un', 'un', 'DET', '', 'ms'); add('une', 'un', 'DET', '', 'fs');
  add('petit', 'petit', 'A', '', 'ms'); add('petite', 'petit', 'A', '', 'fs'); add('grand', 'grand', 'A', '', 'ms'); add('grands', 'grand', 'A', '', 'mp');
  add('belle', 'beau', 'A', '', 'fs'); add('tranquille', 'tranquille', 'A', '', 'ms:fs'); add('rouge', 'rouge', 'A', '', 'ms:fs'); add('verts', 'vert', 'A', '', 'mp'); add('heureuses', 'heureux', 'A', '', 'fp');
  add('homme', 'homme', 'N', 'Hum', 'ms'); add('hommes', 'homme', 'N', 'Hum', 'mp'); add('femmes', 'femme', 'N', 'Hum', 'fp');
  add('pomme', 'pomme', 'N', 'z1', 'fs'); add('maison', 'maison', 'N', 'z1', 'fs'); add('arbres', 'arbre', 'N', 'z1', 'mp'); add('octobre', 'octobre', 'N', 'Mois', 'ms');
  add('mange', 'manger', 'V', '', 'P3s'); add('part', 'partir', 'V', '', 'P3s'); add('part', 'part', 'N', '', 'fs'); add('sont', 'être', 'V', '', 'P3p');
  add('est', 'être', 'V', '', 'P3s'); add('est', 'est', 'A', '', 'ms:fs'); add('fait', 'faire', 'V', '', 'P3s'); add('fait', 'fait', 'N', '', 'ms');
  add('instruit', 'instruire', 'V', '', 'P3s'); add('instruit', 'instruit', 'A', '', 'ms');
  add('il', 'il', 'PRO', 'PpvIL', '3ms'); add('elles', 'elle', 'PRO', 'PpvIL', '3fp'); add('très', 'très', 'ADV', '', ''); add('froid', 'froid', 'A', '', 'ms'); add('froid', 'froid', 'N', '', 'ms');
  add('et', 'et', 'CONJ', '', ''); add('à', 'à', 'PREP', '', ''); add('de', 'de', 'PREP', '', ''); add('en', 'en', 'PREP', '', ''); add('sur', 'sur', 'PREP', '', ''); add('mourut', 'mourir', 'V', '', 'J3s');
  add('habite', 'habiter', 'V', '', 'P3s'); add('lit', 'lire', 'V', '', 'P3s'); add('livre', 'livre', 'N', 'z1', 'ms'); add('livres', 'livre', 'N', 'z1', 'mp');
})();
const MASK_TEXT = 'Le petit homme tranquille mange une belle pomme rouge. Il fait très très froid. Les hommes sont grands et les femmes sont heureuses. Phileas Fogg part le 2 octobre 1872. Elles lisent 55 livres verts. Le livre est sur la maison.';
function tokenize(text) { return text.match(/\p{L}+(?:['’-]\p{L}+)*|\d+|[^\s\p{L}\d]/gu) || []; }
function analyses(tok) { return MINI_DIC[tok.toLowerCase()] || []; }

function atomMatches(atom, tok) {
  if (atom === '<E>') return true;
  const m = /^<(!?)([^>]+)>$/.exec(atom);
  if (!m) { // plain word: lowercase in the pattern matches both cases, a capital letter only a capital
    return /[A-ZÀ-Ý]/.test(atom) ? tok === atom : tok.toLowerCase() === atom.toLowerCase();
  }
  const neg = m[1] === '!', body = m[2];
  const L2 = /^\p{L}+$/u.test(tok), isNb = /^\d+$/.test(tok);
  let ok;
  switch (body) {
    case 'MOT': case 'WORD': ok = L2; break;
    case 'MIN': case 'LOWER': ok = L2 && tok === tok.toLowerCase(); break;
    case 'MAJ': case 'UPPER': ok = L2 && tok === tok.toUpperCase(); break;
    case 'PRE': case 'FIRST': ok = /^\p{Lu}\p{L}*$/u.test(tok); break;
    case 'NB': ok = isNb; break;
    case 'PNC': ok = /^[^\s\p{L}\d]$/u.test(tok); break;
    case 'TOKEN': ok = true; break;
    case 'DIC': case 'SDIC': ok = analyses(tok).length > 0; break;
    case 'CDIC': ok = false; break;
    default: ok = analyses(tok).some(a => lexMatch(body, a, tok));
  }
  return neg ? !ok : ok;
}
function lexMatch(body, a, tok) {
  const parts = body.split(':'), head = parts[0], flex = parts.slice(1);
  let cond = true;
  if (head.includes(',')) { // <form,lemma.CAT>
    const mm = /^([^,]*),([^.]*)(?:\.(.*))?$/.exec(head);
    if (mm) { if (mm[1] && tok.toLowerCase() !== mm[1].toLowerCase()) return false; if (mm[2] && a.l !== mm[2]) return false;
      if (mm[3]) { const hs = mm[3].split('+'); if (a.c !== hs[0] || !hs.slice(1).every(x => a.s.includes(x))) return false; } }
  } else {
    const hs = head.split('+');
    if (/^[A-Z]+$/.test(hs[0]) && hs[0] !== hs[0].toLowerCase()) { // category (+ semantic codes)
      if (a.c !== hs[0] || !hs.slice(1).every(x => a.s.includes(x))) return false;
    } else if (/^[A-Za-zÀ-ÿ-]+$/.test(head)) { if (a.l !== head) return false; }
    else return false;
  }
  if (flex.length) cond = flex.some(code => a.f.some(fs => [...code].every(ch => fs.includes(ch))));
  return cond;
}
function parseMask(src) {
  const toks = [];
  const re = /\s*(<[^>]*>|\(|\)|\+|\*|\.|[^\s()+*.<>]+)/gy;
  let m; re.lastIndex = 0;
  while (re.lastIndex < src.length && (m = re.exec(src))) toks.push(m[1]);
  if (re.lastIndex < src.trimEnd().length) throw new Error('Unexpected character near: ' + src.slice(re.lastIndex, re.lastIndex + 8));
  let p = 0;
  const peek = () => toks[p];
  function alt() { const parts = [seq()]; while (peek() === '+') { p++; parts.push(seq()); } return parts.length === 1 ? parts[0] : { t: 'alt', parts }; }
  function seq() {
    const parts = [];
    while (p < toks.length && peek() !== ')' && peek() !== '+') { if (peek() === '.') { p++; continue; } parts.push(star()); }
    if (!parts.length) throw new Error('Empty part in the expression');
    return parts.length === 1 ? parts[0] : { t: 'seq', parts };
  }
  function star() {
    let a = atom();
    while (peek() === '*') { p++; a = { t: 'star', a }; }
    return a;
  }
  function atom() {
    const t = toks[p++];
    if (t === undefined) throw new Error('Expression ends too early');
    if (t === '(') { const a = alt(); if (toks[p++] !== ')') throw new Error('Missing )'); return a; }
    if (t === ')' || t === '*' || t === '+') throw new Error('Unexpected ' + t);
    return { t: 'atom', v: t };
  }
  const ast = alt();
  if (p < toks.length) throw new Error('Unexpected ' + toks[p]);
  return ast;
}
function endsOf(node, tokens, i) {
  switch (node.t) {
    case 'atom':
      if (node.v === '<E>') return [i];
      return i < tokens.length && atomMatches(node.v, tokens[i]) ? [i + 1] : [];
    case 'seq': { let cur = [i]; for (const part of node.parts) { const nx = new Set(); cur.forEach(c => endsOf(part, tokens, c).forEach(e => nx.add(e))); cur = [...nx]; if (!cur.length) break; } return cur; }
    case 'alt': { const s = new Set(); node.parts.forEach(pt => endsOf(pt, tokens, i).forEach(e => s.add(e))); return [...s]; }
    case 'star': { const seen = new Set([i]); let frontier = [i]; while (frontier.length) { const nx = []; frontier.forEach(c => endsOf(node.a, tokens, c).forEach(e => { if (!seen.has(e)) { seen.add(e); nx.push(e); } })); frontier = nx; } return [...seen]; }
  }
  return [];
}
function findMatches(src, tokens) {
  const ast = parseMask(src), res = [];
  for (let i = 0; i < tokens.length;) {
    const e = endsOf(ast, tokens, i), best = e.length ? Math.max(...e) : -1;
    if (best > i) { res.push([i, best]); i = best; } else i++;
  }
  return res;
}
function renderMarked(tokens, matches) {
  let html = '', open = false;
  tokens.forEach((t, i) => {
    if (open && matches.some(m => m[1] === i)) { html += '</mark>'; open = false; }
    if (i && !/^[.,;:!?]$/.test(t)) html += ' ';
    if (matches.some(m => m[0] === i)) { html += '<mark>'; open = true; }
    html += esc(t);
  });
  if (open) html += '</mark>';
  return html;
}

const WIDGETS = {
  /* --- glossary with filter --- */
  glossary(el) {
    el.innerHTML = `<div class="widget glossary-filter"><input type="text" placeholder="${esc(L(['Filter terms…', 'تصفية المصطلحات…']))}" style="direction:auto;text-align:start;font-family:inherit"></div>
      <div class="gl-list">${GLOSSARY.map((g, i) => `<div class="gl-item" id="glossary--g${i}"><h4>${esc(g[0])}</h4><p>${esc(L([g[1], g[2]]))}</p></div>`).join('')}</div>`;
    const input = $('input', el);
    input.addEventListener('input', () => {
      const q = input.value.toLowerCase();
      $$('.gl-item', el).forEach((d, i) => { d.style.display = (GLOSSARY[i][0] + ' ' + L([GLOSSARY[i][1], GLOSSARY[i][2]])).toLowerCase().includes(q) ? '' : 'none'; });
    });
  },

  /* --- encoder / byte viewer --- */
  encoder(el, o, key) {
    const st = WIDGET_STATE[key] = WIDGET_STATE[key] || { text: 'école', enc: 'utf8' };
    const encs = [['ascii', 'ASCII'], ['cp1252', 'Windows-1252 (ANSI)'], ['latin1', 'ISO-8859-1 (Latin-1)'], ['utf8', 'UTF-8 (no BOM)'], ['utf8bom', 'UTF-8 + BOM'], ['utf16le', 'UTF-16 LE (no BOM)'], ['utf16lebom', 'UTF-16 LE + BOM'], ['utf16be', 'UTF-16 BE (no BOM)'], ['utf16bebom', 'UTF-16 BE + BOM']];
    el.innerHTML = `<div class="widget">
      <div class="widget-title">🔬 ${L(['Byte viewer', 'عارض البايتات'])} <span class="badge">WinHex-style</span></div>
      <div class="row"><input type="text" id="enc-text" value="${esc(st.text)}" style="direction:auto;text-align:start;font-family:inherit"><select id="enc-sel">${encs.map(e => `<option value="${e[0]}" ${e[0] === st.enc ? 'selected' : ''}>${e[1]}</option>`).join('')}</select></div>
      <div class="chips">${['école', 'coeur', 'cœur', '55 arbres', 'الجزائر', '€'].map(s => `<button class="chip" data-s="${esc(s)}">${esc(s)}</button>`).join('')}</div>
      <div id="enc-out"></div></div>`;
    const draw = () => {
      st.text = $('#enc-text', el).value; st.enc = $('#enc-sel', el).value;
      const chars = encodeChars(st.text, st.enc), bom = BOMS[st.enc] || [];
      const total = bom.length + chars.reduce((n, c) => n + c.bytes.length, 0);
      let hexHtml = bom.length ? `<span class="hx-bom" title="BOM">${bom.map(hex2).join(' ')}</span> ` : '';
      hexHtml += chars.map(c => `<span class="${c.err ? 'hx-err' : 'hx'}" title="${esc(c.ch)}">${c.bytes.map(hex2).join(' ')}</span>`).join(' ');
      const errs = chars.filter(c => c.err);
      el.querySelector('#enc-out').innerHTML = `
        <div class="kv"><div><b>${L(['Size', 'الحجم'])}</b><span>${total} ${L(['bytes', 'بايت'])}</span></div><div><b>${L(['Characters', 'المحارف'])}</b><span>${chars.length}</span></div><div><b>BOM</b><span>${bom.length ? bom.map(hex2).join(' ') : '—'}</span></div></div>
        <div class="hexline" dir="ltr">${hexHtml || '—'}</div>
        <table class="tbl" style="margin-top:10px"><thead><tr><th>${L(['Char', 'المحرف'])}</th><th>${L(['Code point', 'رقمه'])}</th><th>${L(['Bytes', 'البايتات'])}</th></tr></thead><tbody>
        ${chars.map(c => `<tr><td>${esc(c.ch)}</td><td>U+${c.ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}</td><td dir="ltr">${c.bytes.map(hex2).join(' ')}${c.err ? ' ❌' : ''}</td></tr>`).join('')}</tbody></table>
        ${errs.length ? `<div class="note warn"><div>⚠️ ${L(['This encoding cannot represent', 'هذا الترميز لا يستطيع تمثيل'])} <b>${esc(errs.map(e => e.ch).join(' '))}</b> — ${L(['it is written as "?" (3F). Use UTF-8 or UTF-16.', 'يُكتب «?» (3F). استعمل UTF-8 أو UTF-16.'])}</div></div>` : ''}`;
    };
    el.addEventListener('input', draw); el.addEventListener('change', draw);
    el.addEventListener('click', e => { const c = e.target.closest('[data-s]'); if (c) { $('#enc-text', el).value = c.dataset.s; draw(); } });
    draw();
  },

  /* --- lexical mask tester --- */
  masks(el, o, key) {
    const st = WIDGET_STATE[key] = WIDGET_STATE[key] || { text: MASK_TEXT, mask: '<DET> <A> homme' };
    const examples = ['<DET> <A> homme', '<N> <A>', '<N+z1>', '<A:mp:f>', '<DET> (<A>+<E>) <N>', 'il fait très* froid', '(il+elles) <V>', '<!DIC>', '<NB>', '<PRE> <PRE>', '<V> <PREP>', '<être>', '<instruire>', '<PRO+PpvIL:3fp>'];
    el.innerHTML = `<div class="widget">
      <div class="widget-title">🔎 ${L(['Mini-UNITEX — lexical masks', 'Mini-UNITEX — الأقنعة المعجمية'])} <span class="badge">Locate Pattern</span></div>
      <textarea id="mk-text" rows="3">${esc(st.text)}</textarea>
      <div class="row"><input type="text" id="mk-mask" value="${esc(st.mask)}" spellcheck="false"><button class="small-btn" id="mk-go" style="flex:0 0 auto">🔍 ${L(['Search', 'بحث'])}</button></div>
      <div class="chips">${examples.map(s => `<button class="chip" data-m="${esc(s)}">${esc(s)}</button>`).join('')}</div>
      <div id="mk-out"></div>
      <details class="expand"><summary>${L(['Show the dictionary used', 'أظهر القاموس المستعمل'])}</summary><div class="details-body"><pre dir="ltr" style="white-space:pre-wrap;font-size:.8rem">${esc(Object.entries(MINI_DIC).flatMap(([w, as]) => as.map(a => `${w},${a.l}.${a.c}${a.s.length ? '+' + a.s.join('+') : ''}${a.f.length ? ':' + a.f.join(':') : ''}`)).join('\n'))}</pre></div></details></div>`;
    const run = () => {
      st.text = $('#mk-text', el).value; st.mask = $('#mk-mask', el).value;
      const out = $('#mk-out', el), tokens = tokenize(st.text);
      try {
        const ms = findMatches(st.mask, tokens);
        const toks = ms.reduce((n, m) => n + (m[1] - m[0]), 0);
        out.innerHTML = `<div class="kv"><div><b>${L(['Matches', 'المطابقات'])}</b><span>${ms.length}</span></div><div><b>${L(['Tokens covered', 'الوحدات المغطاة'])}</b><span>${toks} / ${tokens.length}</span></div></div>
          <div class="mk-text" dir="ltr">${renderMarked(tokens, ms)}</div>
          ${ms.length ? `<ol dir="ltr" class="mk-list">${ms.map(m => `<li>${esc(tokens.slice(m[0], m[1]).join(' '))}</li>`).join('')}</ol>` : `<p class="muted">${L(['No match.', 'لا توجد مطابقة.'])}</p>`}`;
      } catch (e) { out.innerHTML = `<div class="note danger"><div>⛔ ${esc(e.message)}</div></div>`; }
    };
    $('#mk-go', el).addEventListener('click', run);
    $('#mk-mask', el).addEventListener('keydown', e => { if (e.key === 'Enter') run(); });
    el.addEventListener('click', e => { const c = e.target.closest('[data-m]'); if (c) { $('#mk-mask', el).value = c.dataset.m; run(); } });
    run();
  },

  /* --- Merge / Replace demo --- */
  transducer(el, o, key) {
    const st = WIDGET_STATE[key] = WIDGET_STATE[key] || { mode: 'replace', out: '$N$ $A$', text: 'Il habite une belle maison. C\'est un grand homme.' };
    el.innerHTML = `<div class="widget">
      <div class="widget-title">🔁 ${L(['Merge vs Replace', 'Merge مقابل Replace'])} <span class="badge">&lt;A&gt; &lt;N&gt;</span></div>
      <p class="muted">${L(['The graph recognises an adjective followed by a noun and has the output below. Variables: <b>$A$</b> = the adjective, <b>$N$</b> = the noun.', 'يتعرف الرسم على صفة يليها اسم وله المخرج أدناه. المتغيرات: <b>$A$</b> = الصفة و<b>$N$</b> = الاسم.'])}</p>
      <textarea id="tr-text" rows="2">${esc(st.text)}</textarea>
      <div class="row"><input type="text" id="tr-out" value="${esc(st.out)}" spellcheck="false">
        <select id="tr-mode"><option value="replace" ${st.mode === 'replace' ? 'selected' : ''}>Replace recognized sequences</option><option value="merge" ${st.mode === 'merge' ? 'selected' : ''}>Merge with input text</option></select></div>
      <div class="chips"><button class="chip" data-o="$N$ $A$">$N$ $A$</button><button class="chip" data-o="[GN]">[GN]</button><button class="chip" data-o="[Adjectif= $A$]">[Adjectif= $A$]</button><button class="chip" data-o="&lt;b&gt;$A$ $N$&lt;/b&gt;">&lt;b&gt;$A$ $N$&lt;/b&gt;</button></div>
      <div id="tr-res"></div></div>`;
    const run = () => {
      st.text = $('#tr-text', el).value; st.out = $('#tr-out', el).value; st.mode = $('#tr-mode', el).value;
      const tokens = tokenize(st.text), ms = findMatches('<A> <N>', tokens);
      let html = '', pos = 0;
      const join = (arr) => arr.reduce((s, t, i) => s + (i && !/^[.,;:!?]$/.test(t) ? ' ' : '') + t, '');
      let result = [];
      for (let i = 0; i < tokens.length; i++) {
        const m = ms.find(x => x[0] === i);
        if (m) {
          const A = tokens[m[0]], N = tokens[m[1] - 1];
          const produced = st.out.replace(/\$A\$/g, A).replace(/\$N\$/g, N);
          if (st.mode === 'replace') result.push('<b class="tr-new">' + produced + '</b>');
          else result.push(tokens.slice(m[0], m[1]).join(' ') + ' <b class="tr-new">' + produced + '</b>');
          i = m[1] - 1;
        } else result.push(esc(tokens[i]));
      }
      const text = result.reduce((s, t, i) => s + (i && !/^[.,;:!?]$/.test(t) ? ' ' : '') + t, '');
      $('#tr-res', el).innerHTML = `<div class="kv"><div><b>${L(['Matches', 'المطابقات'])}</b><span>${ms.length}</span></div><div><b>Mode</b><span>${st.mode}</span></div></div><div class="mk-text" dir="ltr">${text.replace(/&lt;/g, '&lt;')}</div>`;
    };
    el.addEventListener('input', run); el.addEventListener('change', run);
    el.addEventListener('click', e => { const c = e.target.closest('[data-o]'); if (c) { $('#tr-out', el).value = c.dataset.o.replace(/&lt;/g, '<').replace(/&gt;/g, '>'); run(); } });
    run();
  },

  /* --- posologie tester (JS port of the tested Python pattern) --- */
  posologie(el, o, key) {
    const SAMPLE = `PLAVIX 75 mg : 1 cp/jour\nLOVENOX 0,4 ml x 1/j en sous cutané\nSIMVASTATINE 20 mg : 1 cp/j à 8 heures pendant un mois\nINEXIUM 40 1 cp par jour le soir\nKEPPRA 500 : 2/jour\nTOPALGIC 100 mg 1 amp, 3 fois par jour, pendant 5 jours\nTahor 10mg: 0-0-1\nZOLPIDEM 10 mg 1 cp au coucher\nCYTARABINE 100 mg/m² de J1 à J7\nIl prend du doliprane si besoin.`;
    const st = WIDGET_STATE[key] = WIDGET_STATE[key] || { text: SAMPLE, drugs: 'plavix lovenox simvastatine inexium keppra topalgic tahor zolpidem cytarabine kardegic lasilix crestor amlor innohep equanil metformine aldactone' };
    el.innerHTML = `<div class="widget">
      <div class="widget-title">💊 ${L(['Posologie tester', 'مجرّب posologie'])} <span class="badge">regex</span></div>
      <textarea id="po-text" rows="8" style="font-family:var(--mono);direction:ltr;text-align:left">${esc(st.text)}</textarea>
      <label class="muted">${L(['Drug list (the <code>&lt;N+subst&gt;</code> dictionary), separated by spaces:', 'قائمة الأدوية (قاموس <code>&lt;N+subst&gt;</code>) مفصولة بفراغات:'])}</label>
      <input type="text" id="po-drugs" value="${esc(st.drugs)}">
      <div id="po-out"></div></div>`;
    const build = (drugs) => {
      const UNIT = '(?:mg|g|ml|mL|µg|UI|unités|mg/m²|mg/kg|mg/24 ?h|%)';
      const DOSE = '(?:\\d+(?: \\d{3})*(?:[.,]\\d+)?\\s?(?:' + UNIT + ')?(?:\\s?/\\s?(?:m²|kg|24 ?h|j))?)';
      const FREQ = '(?:(?:\\d+/\\d+|½|\\d+|un|une)\\s*(?:cp|comprimés?|inj(?:ections?)?|amp(?:oules?)?|gél(?:ules?)?|sachets?)?\\s*(?:par jour|/\\s?j(?:our)?|fois\\s*(?:par jour|/\\s?jour)?|x\\s?\\d|le matin|le soir|au coucher|matin|soir|à \\d+ ?h(?:eures?)?(?:\\d\\d)?)|\\d(?:[-.]\\d){2,3}|\\d+(?:[.,]\\d)?\\s?(?:cp|comprimés?|inj|amp|gél)\\s?(?:/\\s?j(?:our)?|x\\s?\\d)?|\\d* ?[x×]\\s?\\d(?:\\s?/\\s?j(?:our)?)?|/\\s?j(?:our)?)';
      const TIME = '(?:[\\s,]*(?:à \\d+ ?h(?:eures?)?(?:\\d\\d)?|le matin|le soir|au coucher|le midi|à midi|matin et soir|midi))?';
      const DURA = '(?:[\\s,]*(?:pendant (?:encore )?\\d+ (?:jours?|semaines?|mois)|pendant un mois|de J\\d+ à J\\d+))?';
      const D = drugs.slice().sort((a, b) => b.length - a.length).map(s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
      const DUR1 = '(?:pendant (?:encore )?\\d+ (?:jours?|semaines?|mois)|pendant un mois|de J\\d+ à J\\d+)';
      return new RegExp('\\b(' + D + ')\\b\\s*(' + DOSE + ')?\\s*:?\\s*((?:' + FREQ + '(?:\\s*[,–]\\s*' + FREQ + ')?' + TIME + DURA + ')|' + DUR1 + ')', 'gi');
    };
    const run = () => {
      st.text = $('#po-text', el).value; st.drugs = $('#po-drugs', el).value;
      const drugs = st.drugs.split(/\s+/).filter(Boolean), out = $('#po-out', el);
      if (!drugs.length) { out.innerHTML = ''; return; }
      const re = build(drugs); let html = '', last = 0, n = 0, m;
      const txt = st.text.replace(/ /g, ' ');
      const parts = [];
      while ((m = re.exec(txt))) { if (m[0].length === 0) { re.lastIndex++; continue; } n++; html += esc(txt.slice(last, m.index)) + '<mark>' + esc(m[0]) + '</mark>'; last = m.index + m[0].length;
        parts.push([m[1], m[2] || '—', m[3]]); }
      html += esc(txt.slice(last));
      out.innerHTML = `<div class="kv"><div><b>${L(['Posologies found', 'posologies المكتشفة'])}</b><span>${n}</span></div></div><pre class="mk-text" dir="ltr" style="white-space:pre-wrap">${html}</pre>
        ${n ? `<table class="tbl"><thead><tr><th>${L(['Drug', 'الدواء'])}</th><th>${L(['Dose', 'الجرعة'])}</th><th>${L(['Rhythm + time + duration', 'الإيقاع + الوقت + المدة'])}</th></tr></thead><tbody>${parts.map(p => `<tr><td>${esc(p[0])}</td><td>${esc(p[1])}</td><td>${esc(p[2])}</td></tr>`).join('')}</tbody></table>` : ''}`;
    };
    el.addEventListener('input', run); run();
  }
};
