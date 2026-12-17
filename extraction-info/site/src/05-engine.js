let LANG = 'en';
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

/* L(): pick the text of the current language. [en, ar] -> string */
function L(x) {
  if (x == null) return '';
  if (Array.isArray(x)) return LANG === 'ar' ? (x[1] != null && x[1] !== '' ? x[1] : x[0]) : x[0];
  return String(x);
}
/* escape text before putting it inside HTML */
function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}
/* remove HTML tags (for search) */
function plain(s) {
  return String(s).replace(/<[^>]*>/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&')
    .replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim();
}
const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode: ignore */ } }
};

/* ----- 5.1 Syntax highlighting (simple, regex based) ----- */
const C_KEYWORDS = new Set('int char void return if else for while do switch case break continue default struct const static unsigned signed long short sizeof typedef enum extern volatile'.split(' '));
const C_TYPES = new Set('size_t ssize_t mode_t DIR FILE pid_t uid_t gid_t off_t time_t nlink_t'.split(' '));

function highlight(code, lang) {
  if (lang === 'c') {
    const re = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|("(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*')|(^[ \t]*#[^\n]*)|\b(\d+)\b|\b([A-Za-z_]\w*)\b(\s*\()?/gm;
    let out = '', last = 0, m;
    while ((m = re.exec(code))) {
      out += esc(code.slice(last, m.index));
      if (m[1]) out += `<span class="tk-com">${esc(m[1])}</span>`;
      else if (m[2]) out += `<span class="tk-str">${esc(m[2])}</span>`;
      else if (m[3]) out += `<span class="tk-pre">${esc(m[3])}</span>`;
      else if (m[4]) out += `<span class="tk-num">${m[4]}</span>`;
      else if (m[5]) {
        const w = m[5], paren = m[6] || '';
        let cls = '';
        if (C_KEYWORDS.has(w)) cls = 'tk-kw';
        else if (C_TYPES.has(w)) cls = 'tk-type';
        else if (/^[A-Z][A-Z0-9_]{2,}$/.test(w)) cls = 'tk-const';
        else if (paren) cls = 'tk-fn';
        out += (cls ? `<span class="${cls}">${w}</span>` : w) + esc(paren);
      }
      last = re.lastIndex;
    }
    return out + esc(code.slice(last));
  }
  if (lang === 'bash') {
    return code.split('\n').map(line => {
      let comment = '';
      const ci = line.search(/(^|\s)#/);
      if (ci >= 0) { comment = line.slice(ci); line = line.slice(0, ci); }
      let html = esc(line)
        .replace(/^(\s*)((?:\$|#)\s)?(sudo\s+)?([\w./-]+)/, (all, sp, pr, su, cmd) =>
          `${sp}${pr ? `<span class="tk-prompt">${pr}</span>` : ''}${su ? `<span class="tk-kw">${su}</span>` : ''}<span class="tk-cmd">${cmd}</span>`)
        .replace(/(\s)(--?[A-Za-z][\w-]*)/g, '$1<span class="tk-opt">$2</span>')
        .replace(/(&quot;[^&]*?&quot;)/g, '<span class="tk-str">$1</span>');
      return html + (comment ? `<span class="tk-com">${esc(comment)}</span>` : '');
    }).join('\n');
  }
  if (lang === 'py') {
    const PYK = new Set('import from as def return if elif else for while in not and or is None True False with try except class print lambda open'.split(' '));
    const re = /(#[^\n]*)|((?:[rRbBfF]{0,2})(?:"""[\s\S]*?"""|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'))|\b(\d+(?:\.\d+)?)\b|\b([A-Za-z_]\w*)\b/g;
    let out = '', last = 0, m;
    while ((m = re.exec(code))) {
      out += esc(code.slice(last, m.index));
      if (m[1]) out += `<span class="tk-com">${esc(m[1])}</span>`;
      else if (m[2]) out += `<span class="tk-str">${esc(m[2])}</span>`;
      else if (m[3]) out += `<span class="tk-num">${m[3]}</span>`;
      else out += PYK.has(m[4]) ? `<span class="tk-kw">${m[4]}</span>` : m[4];
      last = re.lastIndex;
    }
    return out + esc(code.slice(last));
  }
  return esc(code);
}

/* ----- 5.2 Block renderers ----- */
let headingCounter = 0;       // gives every heading a unique id (used by search)
let CODE_STORE = [];          // raw code for the copy buttons
let QUIZ_STORE = [];          // quiz data for the current page
let WIDGET_STORE = [];        // widget options for the current page
let QUIZ_ANSWERS = store.get('ext-answers', {}); // remembered answers

function codeBlock(code, lang, title) {
  const id = CODE_STORE.push(code) - 1;
  const langName = { c: 'C', bash: 'bash', out: 'output', text: 'text', py: 'Python', unitex: 'UNITEX' }[lang] || lang;
  return `<div class="code-block lang-${lang}">
    <div class="code-head"><span class="code-title">${esc(title || '')}</span><span class="code-lang">${langName}</span>
    <button class="copy-btn" data-copy="${id}">${L(UI.copy)}</button></div>
    <pre dir="ltr"><code>${highlight(code, lang)}</code></pre></div>`;
}

function renderBlocks(blocks, lid) { return blocks.map(b => renderBlock(b, lid)).join(''); }

function renderBlock(b, lid) {
  switch (b.t) {
    case 'h2': case 'h3': {
      headingCounter++;
      return `<${b.t} id="${lid}--h${headingCounter}">${L(b.txt)}</${b.t}>`;
    }
    case 'p': return `<p>${L(b.txt)}</p>`;
    case 'html': return L(b.txt);
    case 'ul': case 'ol': return `<${b.t}>${b.items.map(i => `<li>${L(i)}</li>`).join('')}</${b.t}>`;
    case 'code': return codeBlock(L(b.code), b.lang, L(b.title));
    case 'note': {
      const icon = { info: 'ℹ️', tip: '💡', warn: '⚠️', danger: '⛔' }[b.kind] || 'ℹ️';
      return `<div class="note ${b.kind}"><div class="note-title">${icon} ${L(UI.notes[b.kind])}</div><div>${L(b.txt)}</div></div>`;
    }
    case 'details':
      return `<details class="expand"><summary>${L(b.txt)}</summary><div class="details-body">${renderBlocks(b.blocks, lid)}</div></details>`;
    case 'table': {
      const head = `<tr>${b.head.map(c => `<th>${L(c)}</th>`).join('')}</tr>`;
      const rows = b.rows.map(r => `<tr>${r.map(c => `<td>${L(c)}</td>`).join('')}</tr>`).join('');
      return `<div class="table-wrap"><table class="tbl"><thead>${head}</thead><tbody>${rows}</tbody></table></div>`;
    }
    case 'cards':
      return `<div class="cards">${b.items.map(c => {
        const inner = `<div class="card-icon">${c.i}</div><h4>${L(c.t)}</h4><p>${L(c.d)}</p>`;
        return c.href ? `<a class="card" href="${c.href}">${inner}</a>` : `<div class="card">${inner}</div>`;
      }).join('')}</div>`;
    case 'flow':
      return `<div class="flow">${b.steps.map((s, i) =>
        (i ? '<span class="flow-arrow">→</span>' : '') +
        `<div class="flow-step"><b>${esc(L([s[0], s[1]]))}</b><small>${esc(L([s[2], s[3]]))}</small></div>`).join('')}</div>`;
    case 'stack':
      return `<div class="stack">${b.layers.map(l =>
        `<div class="stack-layer" style="background:${l[4]}"><span>${esc(L([l[0], l[1]]))}</span><small>${esc(L([l[2], l[3]]))}</small></div>`).join('')}</div>`;
    case 'quiz': return renderQuiz(b, lid);
    case 'reveal':
      return `<div class="reveal"><div class="reveal-q">💡 ${L(b.q)}</div>
        <button class="reveal-btn" data-reveal>${L(UI.show)}</button>
        <div class="reveal-a" hidden><p>${L(b.a)}</p>${b.code ? codeBlock(b.code, b.lang, '') : ''}</div></div>`;
    case 'compare': {
      const t = b.titles || [UI.original, UI.corrected];
      return `<div class="compare">
        <div class="compare-col before"><h5>✗ ${L(t[0])}</h5>${codeBlock(b.before, 'c', '')}</div>
        <div class="compare-col after"><h5>✓ ${L(t[1])}</h5>${codeBlock(b.after, 'c', '')}</div></div>
        <div class="changes"><b>${L(UI.changed)}</b><ul>${b.changes.map(c => `<li>${L(c)}</li>`).join('')}</ul></div>`;
    }
    case 'widget': {
      const id = WIDGET_STORE.push({ name: b.name, opts: b.opts, key: `${lid}-${WIDGET_STORE.length}` }) - 1;
      return `<div class="widget" data-widget="${id}"></div>`;
    }
    case 'ref': {
      const slug = b.name.replace(/\W/g, '');
      const params = b.params.length
        ? `<ul>${b.params.map(p => `<li><code>${esc(p[0])}</code>: ${esc(L([p[1], p[2]]))}</li>`).join('')}</ul>`
        : `<p>${L(UI.ref.none)}</p>`;
      return `<div class="ref" id="${lid}--r-${slug}">
        <div class="ref-head"><h3>${esc(b.name)}</h3><span class="ref-kind ${b.kind}">${L(UI.ref[b.kind])}</span><span class="ref-header" dir="ltr">${esc(b.header)}</span></div>
        <div class="ref-body">
          ${codeBlock(b.proto, 'c', '')}
          <h5>${L(UI.ref.purpose)}</h5><p>${L(b.purpose)}</p>
          <h5>${L(UI.ref.params)}</h5>${params}
          <h5>${L(UI.ref.ret)}</h5><p>${L(b.ret)}</p>
          <h5>${L(UI.ref.ex)}</h5>${codeBlock(b.example, 'c', '')}
          <h5>${L(UI.ref.mist)}</h5><ul>${b.mistakes.map(m => `<li>${L(m)}</li>`).join('')}</ul>
        </div></div>`;
    }
    default: return '';
  }
}

/* ----- 5.3 Quizzes ----- */
function renderQuiz(b, lid) {
  const qi = QUIZ_STORE.push({ block: b, lid }) - 1;
  const letters = 'ABCDEFG';
  const items = b.items.map((q, i) => `
    <div class="q" data-i="${i}">
      <div class="q-meta">${L(['Question', 'سؤال'])} ${i + 1} · ${L(UI.kinds[q.kind] || UI.kinds.mcq)}</div>
      <div class="q-text">${L(q.q)}</div>
      ${q.code ? codeBlock(q.code, 'c', '') : ''}
      <div class="opts">${q.opts.map((o, j) => `<button class="opt" data-o="${j}">${letters[j]}. ${L(o)}</button>`).join('')}</div>
      <div class="feedback" hidden></div>
    </div>`).join('');
  return `<div class="quiz" data-quiz="${qi}">
    <div class="quiz-head"><span>📝 ${L(b.title)}</span><span class="grow"></span>
      <span class="quiz-score">${L(UI.score)}: <b>0</b> / ${b.items.length}</span>
      <button class="small-btn" data-quiz-reset>${L(UI.reset)}</button></div>${items}</div>`;
}

function answerKey(qi, i) { const q = QUIZ_STORE[qi]; return `${q.lid}:${plain(L(q.block.title[0]))}:${i}`; }

function showAnswer(quizEl, qEl, chosen) {
  const qi = +quizEl.dataset.quiz, i = +qEl.dataset.i;
  const q = QUIZ_STORE[qi].block.items[i];
  const ok = chosen === q.answer;
  $$('.opt', qEl).forEach(btn => {
    const j = +btn.dataset.o;
    btn.disabled = true;
    if (j === q.answer) btn.classList.add('correct');
    if (j === chosen && !ok) btn.classList.add('wrong');
  });
  const fb = $('.feedback', qEl);
  fb.hidden = false;
  fb.className = 'feedback ' + (ok ? 'ok' : 'bad');
  fb.innerHTML = ok
    ? `✅ <b>${L(UI.correct)}</b> ${L(q.exp)}`
    : `❌ <b>${L(UI.wrong)}</b> ${L(UI.correctIs)} <b>${'ABCDEFG'[q.answer]}. ${L(q.opts[q.answer])}</b><br>${L(q.exp)}`;
  qEl.dataset.done = ok ? 'ok' : 'bad';
  const score = $$('.q', quizEl).filter(e => e.dataset.done === 'ok').length;
  $('.quiz-score b', quizEl).textContent = score;
}

function initQuizzes(root) {
  $$('.quiz', root).forEach(quizEl => {
    const qi = +quizEl.dataset.quiz;
    // restore saved answers
    $$('.q', quizEl).forEach(qEl => {
      const saved = QUIZ_ANSWERS[answerKey(qi, +qEl.dataset.i)];
      if (saved != null) showAnswer(quizEl, qEl, saved);
    });
    quizEl.addEventListener('click', e => {
      const opt = e.target.closest('.opt');
      if (opt && !opt.disabled) {
        const qEl = opt.closest('.q');
        const chosen = +opt.dataset.o;
        QUIZ_ANSWERS[answerKey(qi, +qEl.dataset.i)] = chosen;
        store.set('ext-answers', QUIZ_ANSWERS);
        showAnswer(quizEl, qEl, chosen);
      }
      if (e.target.closest('[data-quiz-reset]')) {
        $$('.q', quizEl).forEach(qEl => {
          delete QUIZ_ANSWERS[answerKey(qi, +qEl.dataset.i)];
          delete qEl.dataset.done;
          $$('.opt', qEl).forEach(b => { b.disabled = false; b.classList.remove('correct', 'wrong'); });
          $('.feedback', qEl).hidden = true;
        });
        store.set('ext-answers', QUIZ_ANSWERS);
        $('.quiz-score b', quizEl).textContent = '0';
      }
    });
  });
}

/* ----- 5.4 Copy buttons & reveal buttons (event delegation) ----- */
function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
  // fallback for file:// pages
  return new Promise((resolve, reject) => {
    const ta = document.createElement('textarea');
    ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    try { document.execCommand('copy') ? resolve() : reject(); } catch (err) { reject(err); }
    ta.remove();
  });
}
document.addEventListener('click', e => {
  const cb = e.target.closest('[data-copy]');
  if (cb) {
    copyText(CODE_STORE[+cb.dataset.copy]).then(() => {
      cb.textContent = L(UI.copied); cb.classList.add('done');
      setTimeout(() => { cb.textContent = L(UI.copy); cb.classList.remove('done'); }, 1400);
    }).catch(() => { cb.textContent = '✗'; });
  }
  const rb = e.target.closest('[data-reveal]');
  if (rb) {
    const a = rb.nextElementSibling;
    a.hidden = !a.hidden;
    rb.textContent = L(a.hidden ? UI.show : UI.hide);
  }
});

/* ----- 5.5 Search ----- */
let SEARCH_INDEX = [];

function blockText(b) {
  switch (b.t) {
    case 'p': case 'note': case 'html': return L(b.txt);
    case 'ul': case 'ol': return b.items.map(L).join(' · ');
    case 'code': return L(b.title) + ' ' + L(b.code);
    case 'table': return [b.head, ...b.rows].map(r => r.map(L).join(' | ')).join(' · ');
    case 'cards': return b.items.map(c => L(c.t) + ': ' + L(c.d)).join(' · ');
    case 'flow': return b.steps.map(s => L([s[0], s[1]])).join(' → ');
    case 'stack': return b.layers.map(s => L([s[0], s[1]])).join(' · ');
    case 'quiz': return b.items.map(q => L(q.q)).join(' · ');
    case 'reveal': return L(b.q) + ' ' + L(b.a);
    case 'compare': return b.changes.map(L).join(' · ');
    case 'details': return L(b.txt);
    default: return '';
  }
}

function buildSearchIndex() {
  SEARCH_INDEX = [];
  LESSONS.forEach(les => {
    let hc = 0, anchor = les.id, where = L(les.short);
    const walk = blocks => blocks.forEach(b => {
      if (b.t === 'h2' || b.t === 'h3') {
        hc++; anchor = `${les.id}--h${hc}`; where = L(les.short) + ' › ' + plain(L(b.txt));
        SEARCH_INDEX.push({ lid: les.id, anchor, where, text: plain(L(b.txt)), weight: 3 });
        return;
      }
      if (b.t === 'ref') {
        SEARCH_INDEX.push({ lid: les.id, anchor: `${les.id}--r-${b.name.replace(/\W/g, '')}`, where: L(les.short) + ' › ' + b.name,
          text: b.name + ' ' + b.proto + ' ' + b.header + ' ' + L(b.purpose), weight: 4 });
        return;
      }
      const t = plain(blockText(b));
      if (t) SEARCH_INDEX.push({ lid: les.id, anchor, where, text: t, weight: 1 });
      if (b.t === 'details') walk(b.blocks);
    });
    SEARCH_INDEX.push({ lid: les.id, anchor: les.id, where: L(les.short), text: plain(L(les.title) + ' ' + L(les.lead)), weight: 2 });
    walk(les.blocks);
  });
  GLOSSARY.forEach((g, i) => SEARCH_INDEX.push({ lid: 'glossary', anchor: `glossary--g${i}`, where: L(['Glossary', 'المسرد']) + ' › ' + g[0], text: g[0] + ' — ' + L([g[1], g[2]]), weight: 3 }));
}

function searchFor(query) {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (!terms.length) return [];
  const best = new Map();
  SEARCH_INDEX.forEach(entry => {
    const low = entry.text.toLowerCase();
    if (!terms.every(t => low.includes(t) || entry.where.toLowerCase().includes(t))) return;
    let score = entry.weight;
    terms.forEach(t => { if (entry.where.toLowerCase().includes(t)) score += 2; });
    const prev = best.get(entry.anchor);
    if (!prev || prev.score < score) best.set(entry.anchor, { ...entry, score });
  });
  return [...best.values()].sort((a, b) => b.score - a.score).slice(0, 14);
}

function snippet(text, terms) {
  const low = text.toLowerCase();
  let pos = -1;
  for (const t of terms) { pos = low.indexOf(t); if (pos >= 0) break; }
  const start = Math.max(0, pos - 40);
  let s = (start > 0 ? '…' : '') + text.slice(start, start + 130) + (text.length > start + 130 ? '…' : '');
  s = esc(s);
  terms.forEach(t => {
    if (t.length < 2) return;
    const re = new RegExp('(' + esc(t).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
    s = s.replace(re, '<mark>$1</mark>');
  });
  return s;
}

function initSearch() {
  const input = $('#search'), box = $('#searchResults');
  let active = -1;
  const close = () => { box.hidden = true; active = -1; };
  const run = () => {
    const q = input.value.trim();
    if (q.length < 2) { close(); return; }
    const terms = q.toLowerCase().split(/\s+/).filter(Boolean);
    const res = searchFor(q);
    box.innerHTML = res.length
      ? res.map(r => `<button data-go="${r.anchor}"><div class="sr-where">${esc(r.where)}</div><div class="sr-text">${snippet(r.text, terms)}</div></button>`).join('')
      : `<div class="sr-empty">${L(UI.noResults)}</div>`;
    box.hidden = false; active = -1;
  };
  let timer;
  input.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(run, 120); });
  input.addEventListener('focus', run);
  input.addEventListener('keydown', e => {
    const items = $$('button', box);
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      if (!items.length) return;
      active = (active + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
      items.forEach((b, i) => b.classList.toggle('active', i === active));
      items[active].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') {
      const target = items[active >= 0 ? active : 0];
      if (target) target.click();
    } else if (e.key === 'Escape') { close(); input.blur(); }
  });
  box.addEventListener('click', e => {
    const b = e.target.closest('[data-go]');
    if (!b) return;
    close(); input.value = '';
    goTo(b.dataset.go);
  });
  document.addEventListener('click', e => { if (!e.target.closest('.search-wrap')) close(); });
  document.addEventListener('keydown', e => {
    if (e.key === '/' && !/INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName)) { e.preventDefault(); input.focus(); }
  });
}

/* ----- 5.6 Navigation, routing, progress ----- */
let currentLesson = null;
let visited = store.get('ext-visited', []);

function goTo(anchor) {
  if (location.hash === '#' + anchor) route(); else location.hash = anchor;
}

function renderNav() {
  const nav = $('#nav');
  nav.innerHTML = `<div class="side-title">${L(UI.lessons)}</div>` + LESSONS.map((l, i) => `
    <a class="nav-link ${currentLesson === l.id ? 'active' : ''}" href="#${l.id}">
      <span class="nav-num">${l.icon}</span><span class="nav-text">${i}. ${esc(L(l.short))}</span>
      ${visited.includes(l.id) ? '<span class="nav-check">✓</span>' : ''}</a>
    ${currentLesson === l.id ? '<div class="nav-sub" id="navSub"></div>' : ''}`).join('');
  const sub = $('#navSub');
  if (sub) sub.innerHTML = $$('#content h2').map(h => `<a href="#${h.id}">${esc(h.textContent)}</a>`).join('');
  const pct = Math.round(100 * visited.length / LESSONS.length);
  $('#progress').innerHTML = `${L(UI.progress)}: ${visited.length} / ${LESSONS.length} ${L(UI.lessonsDone)}<div class="progress-bar"><span style="width:${pct}%"></span></div>`;
}

function renderLesson(id) {
  const idx = Math.max(0, LESSONS.findIndex(l => l.id === id));
  const les = LESSONS[idx];
  currentLesson = les.id;
  headingCounter = 0; CODE_STORE = []; QUIZ_STORE = []; WIDGET_STORE = [];
  const content = $('#content');
  content.innerHTML = `
    <header class="lesson-head">
      <div class="crumb">Extraction · ${L(['Lesson', 'الدرس'])} ${idx} / ${LESSONS.length - 1}</div>
      <h1>${les.icon} ${L(les.title)}</h1>
      <p class="lead">${L(les.lead)}</p>
    </header>` + renderBlocks(les.blocks, les.id);
  initQuizzes(content);
  initWidgets(content);
  // previous / next
  const prev = LESSONS[idx - 1], next = LESSONS[idx + 1];
  $('#pager').innerHTML =
    (prev ? `<a class="prev" href="#${prev.id}"><small>← ${L(UI.prev)}</small>${prev.icon} ${esc(L(prev.short))}</a>` : '<span></span>') +
    (next ? `<a class="next" href="#${next.id}"><small>${L(UI.next)} →</small>${next.icon} ${esc(L(next.short))}</a>` : '');
  if (!visited.includes(les.id)) { visited.push(les.id); store.set('ext-visited', visited); }
  document.title = `${L(les.short)} — Extraction d'information`;
  renderNav();
}

/* read the URL hash (#tp1 or #tp1--h3) and show the right lesson / section */
function route() {
  const hash = decodeURIComponent(location.hash.slice(1)) || 'home';
  const lid = hash.split('--')[0];
  const known = LESSONS.some(l => l.id === lid);
  if (!known) { location.hash = 'home'; return; }
  if (lid !== currentLesson) renderLesson(lid);
  document.body.classList.remove('menu-open');
  if (hash.includes('--')) {
    const el = document.getElementById(hash);
    if (el) {
      if (el.closest('details')) el.closest('details').open = true;
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash');
    }
  } else {
    window.scrollTo({ top: 0 });
  }
}

/* ---------------------------------------------------------------------
   6. WIDGETS
   --------------------------------------------------------------------- */
const WIDGET_STATE = {};   // keeps simulator state when the language changes

function initWidgets(root) {
  $$('[data-widget]', root).forEach(el => {
    const w = WIDGET_STORE[+el.dataset.widget];
    const fn = WIDGETS[w.name];
    if (fn) fn(el, w.opts || {}, w.key);
  });
}

