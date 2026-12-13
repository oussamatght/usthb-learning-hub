/* =====================================================================
   core.js — moteur du site (routage, helpers bilingues, recherche, progrès)
   Chaque page est déclarée dans js/content/*.js avec App.page({...}).
   ===================================================================== */
(function () {
  "use strict";
  const store = {
    get(k, d) { try { const v = localStorage.getItem("usthb-res-" + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem("usthb-res-" + k, JSON.stringify(v)); } catch (e) { /* stockage indisponible */ } }
  };

  const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  /* ---------- helpers de contenu (globaux) ---------- */
  const H = {};
  H.esc = esc;
  // paire bilingue : français | arabe
  H.bi = (fr, ar) => `<div class="bi"><div class="fr" lang="fr">${fr}</div><div class="ar" lang="ar" dir="rtl">${ar}</div></div>`;
  H.sec = (id, fr, ar, body) => `<section class="sec" id="${id}" data-fr="${esc(fr)}"><div class="sec-h"><h2 class="fr">${fr}</h2><h2 class="ar" lang="ar">${ar}</h2></div>${body}</section>`;
  H.sub = (fr, ar) => `<h3 class="sub"><span>${fr}</span><span lang="ar">${ar}</span></h3>`;
  const CHIP = {
    off: ["Officiel — cahier de TP", "رسمي — كراس الأعمال التطبيقية"],
    exp: ["Explication pédagogique", "شرح تعليمي"],
    sup: ["Complément (hors cahier)", "معلومة إضافية (خارج الكراس)"],
    ex: ["Exercice nouveau", "تمرين جديد"],
    exam: ["Examen blanc — non officiel", "امتحان تجريبي — غير رسمي"],
    reel: ["Sujet réel 2026 — corrigé non officiel", "امتحان حقيقي 2026 — تصحيح غير رسمي"]
  };
  H.chip = k => `<span class="chip ${k}">${CHIP[k][0]} · <span class="a">${CHIP[k][1]}</span></span>`;
  H.chips = (...ks) => `<div class="chips">${ks.map(k => typeof k === "string" && CHIP[k] ? H.chip(k) : k).join("")}</div>`;
  // référence source : fichier, TP, page imprimée, tâche
  H.src = (tp, page, task, file) => `<span class="src">📄 ${file || H.fileOf(tp)}${tp ? " · TP" + tp : ""} · p. ${page}${task ? " · " + task : ""}</span>`;
  H.fileOf = tp => ({ 1: "Cahier des Travaux Pratiques-7-14 (2).pdf", 2: "Cahier des Travaux Pratiques-17-26.pdf", 3: "Cahier des Travaux Pratiques-29-36 (2).pdf", 4: "Cahier des Travaux Pratiques-39-45.pdf", 5: "Cahier des Travaux Pratiques-48-51.pdf", 6: "Cahier des Travaux Pratiques-54-59.pdf" })[tp] || "Tout les TP.pdf";
  H.note = (kind, fr, ar, t) => `<div class="note ${kind}">${t ? `<div class="note-t">${t}</div>` : ""}${H.bi(fr, ar)}</div>`;
  H.fig = (img, fr, ar, cls) => `<figure class="${cls || ""}"><img class="src-img" src="img/src/${img}" alt="${esc(fr.replace(/<[^>]+>/g, ""))}" loading="lazy"><figcaption><div class="fr">${fr}</div><div class="ar" lang="ar">${ar}</div></figcaption></figure>`;
  H.tbl = (head, rows, cls) => `<div class="tbl-wrap"><table class="${cls || ""}"><thead><tr>${head.map(h => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map(r => `<tr>${r.map(c => c && typeof c === "object" ? `<td class="${c.c || ""}">${c.v}</td>` : `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
  H.th = (fr, ar) => `${fr}<span class="ar">${ar}</span>`;
  H.t = s => `<span class="term">${s}</span>`;
  H.steps = list => `<ol class="steps">${list.map(s => `<li>${H.bi(s[0], s[1])}</li>`).join("")}</ol>`;
  H.xp = (fr, ar, body, open) => `<details class="xp"${open ? " open" : ""}><summary><span class="fr">${fr}</span><span class="ar" lang="ar">${ar}</span></summary><div>${body}</div></details>`;
  // bloc de code / CLI. Les lignes d'invite (Router#, Switch0(config)#, C:\>) sont colorées,
  // et le bouton "Copier" ne copie que les commandes saisies.
  const PROMPT = /^((?:[A-Za-z][\w-]*)(?:\((?:config[\w-]*|config- ?line)\))?[>#]|C:\\>)\s?(.*)$/;
  H.code = (text, title, opts) => {
    opts = opts || {};
    const lines = text.replace(/^\n/, "").replace(/\s+$/, "").split("\n");
    const cmds = [];
    const html = lines.map(l => {
      const m = l.match(PROMPT);
      if (m && !opts.raw) { if (m[2].trim()) cmds.push(m[2].replace(/\s+!.*$/, "")); return `<span class="p">${esc(m[1])}</span> ${esc(m[2])}`; }
      if (/^\s*!/.test(l)) return `<span class="c">${esc(l)}</span>`;
      return opts.out ? `<span class="o">${esc(l)}</span>` : esc(l);
    }).join("\n");
    const copyTxt = opts.copy || (cmds.length ? cmds.join("\n") : lines.join("\n"));
    return `<div class="code"><div class="code-t"><span>${title || "CLI"}</span><button class="copy" type="button" data-copy="${esc(copyTxt)}">Copier · نسخ</button></div><pre>${html}</pre></div>`;
  };
  H.out = (text, title) => H.code(text, title || "Sortie (illustrative) · مخرجات توضيحية", { raw: true, out: true });

  /* ---------- banque de questions (Q&A) ---------- */
  const QA = [];
  H.QA = QA;
  // q = {id, tp, page, task, fr, ar, ask:[fr,ar], a:[fr,ar], calc?, ex?}
  H.qa = q => {
    const ans = `<div class="qa-a" hidden>${H.bi(q.a[0], q.a[1])}${q.more || ""}</div>`;
    return `<div class="qa" id="q-${q.id}"><div class="qa-h"><span class="n">${q.id}</span><span>TP${q.tp} · p. ${q.page}${q.task ? " · " + q.task : ""}</span>${q.kind ? H.chip(q.kind) : H.chip("off")}</div>
      <div class="qa-q">${H.bi("« " + q.fr + " »", "« " + q.ar + " »")}</div>
      ${q.ask ? `<div class="qa-ask">${H.bi("<b>Ce qu'on demande :</b> " + q.ask[0], "<b>المطلوب:</b> " + q.ask[1])}</div>` : ""}
      <div class="reveal"><button class="btn ghost" type="button" data-reveal>Afficher la réponse · إظهار الجواب</button></div>${ans}</div>`;
  };
  H.qaList = tp => QA.filter(q => q.tp === tp).map(H.qa).join("");
  H.qaById = id => H.qa(QA.find(q => q.id === id));
  // index des questions d'un TP (liens vers les cartes déjà affichées dans la page)
  H.qaIndex = tp => `<div class="tbl-wrap"><table><thead><tr><th>N°</th><th>Page</th><th>Question</th></tr></thead><tbody>${QA.filter(q => q.tp === tp).map(q => `<tr><td class="mono"><button class="copy" style="background:var(--accent);border-color:var(--accent);color:#fff" type="button" data-goto="q-${q.id}">${q.id}</button></td><td class="mono">p. ${q.page}</td><td>${q.fr}<span class="ar" style="display:block;direction:rtl;text-align:right;font-family:var(--font-ar);color:var(--muted)">${q.ar}</span></td></tr>`).join("")}</tbody></table></div>`;

  /* ---------- registre des pages ---------- */
  const PAGES = {}; const ORDER = [];
  const GROUPS = [
    ["start", "Démarrer", "ابدأ"], ["base", "Bases", "الأساسيات"], ["tp", "Travaux pratiques", "الأعمال التطبيقية"],
    ["prat", "Pratique", "التطبيق"], ["exam", "Examens", "الامتحانات"], ["ref", "Référence", "مراجع"]
  ];
  const App = { H, store, PAGES, ORDER, QA };
  App.page = p => { PAGES[p.id] = p; ORDER.push(p.id); };

  /* ---------- état ---------- */
  let lang = store.get("lang", "both");
  let done = store.get("done", {});
  const closed = store.get("navClosed", {});
  App.isDone = id => !!done[id];

  function setLang(l) {
    lang = l; store.set("lang", l);
    document.body.classList.remove("lang-both", "lang-fr", "lang-ar");
    document.body.classList.add("lang-" + l);
    document.querySelectorAll("[data-lang]").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === l ? "true" : "false"));
    // mode arabe seul : toute l'interface passe en RTL (les codes, IP et schémas restent LTR via CSS)
    document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = l === "ar" ? "ar" : "fr";
  }
  function setTheme(t) {
    if (t) document.documentElement.setAttribute("data-theme", t); else document.documentElement.removeAttribute("data-theme");
    store.set("theme", t || null);
  }
  function setNavOpen(open) {
    document.body.classList.toggle("nav-open", open);
    document.getElementById("menuBtn").setAttribute("aria-expanded", String(open));
  }

  function renderNav(cur) {
    const nav = document.getElementById("nav");
    nav.innerHTML = GROUPS.map(([g, fr, ar]) => {
      const items = ORDER.filter(id => PAGES[id].group === g);
      if (!items.length) return "";
      // groupe repliable ; le groupe de la page courante est toujours ouvert
      const open = items.includes(cur) || !closed[g];
      return `<details class="nav-group" data-g="${g}"${open ? " open" : ""}><summary><span>${fr}</span><span class="g-ar">${ar}</span></summary>${items.map(id => {
        const p = PAGES[id];
        return `<a class="nav-link${id === cur ? " active" : ""}${done[id] ? " done" : ""}" href="#${id}"${id === cur ? ' aria-current="page"' : ""}><i class="dot" aria-hidden="true"></i><span class="nfr">${p.nav || p.title}</span><span class="nar" lang="ar">${p.navAr || ""}</span>${done[id] ? '<span class="sr-only"> (étudié)</span>' : ""}</a>`;
      }).join("")}</details>`;
    }).join("");
    const study = ORDER.filter(id => PAGES[id].group !== "start");
    const n = study.filter(id => done[id]).length;
    const pct = Math.round(100 * n / study.length);
    document.getElementById("progress").innerHTML = `Progression · التقدم : <b>${n}/${study.length}</b> (${pct}%)<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${study.length}" aria-valuenow="${n}" aria-label="Pages étudiées"><i style="width:${pct}%"></i></div>`;
    nav.querySelectorAll("details.nav-group").forEach(d => d.addEventListener("toggle", () => { closed[d.dataset.g] = !d.open; store.set("navClosed", closed); }));
  }

  function render(id) {
    if (!PAGES[id]) id = "accueil";
    const p = PAGES[id];
    const el = document.getElementById("content");
    const grp = GROUPS.find(g => g[0] === p.group);
    const crumbs = `<nav aria-label="Fil d'Ariane"><ol class="crumbs"><li><a href="../index.html">USTHB Learning Hub</a></li><li><a href="#accueil">Réseaux Informatiques</a></li>${id !== "accueil" && grp ? `<li>${grp[1]}</li>` : ""}${id !== "accueil" ? `<li aria-current="page">${p.nav || p.title}</li>` : ""}</ol></nav>`;
    el.classList.remove("enter"); void el.offsetWidth; el.classList.add("enter");
    el.innerHTML = crumbs + `<header class="page-head"><div class="eyebrow">${p.eyebrow || ""}</div><h1>${p.title}</h1><div class="h1ar" lang="ar">${p.titleAr || ""}</div>${p.lead || ""}</header><div class="toc" id="toc"></div>` + p.body();
    // sommaire
    const secs = [...el.querySelectorAll("section.sec")];
    document.getElementById("toc").innerHTML = secs.length > 2 ? secs.map(s => `<button type="button" data-goto="${s.id}">${s.dataset.fr}</button>`).join("") : "";
    // pager + bouton "étudié"
    const i = ORDER.indexOf(id);
    const prev = ORDER[i - 1], next = ORDER[i + 1];
    document.getElementById("pager").innerHTML =
      (prev ? `<a class="prev" href="#${prev}"><small>← Précédent · السابق</small>${PAGES[prev].nav || PAGES[prev].title}</a>` : "") +
      (next ? `<a class="next" href="#${next}"><small>Suivant · التالي →</small>${PAGES[next].nav || PAGES[next].title}</a>` : "");
    store.set("last", { id, t: Date.now() });
    const dr = document.getElementById("doneRow");
    dr.innerHTML = p.group === "start" ? "" : `<button class="btn${done[id] ? "" : " ghost"}" type="button" id="doneBtn">${done[id] ? "✓ Étudié · تمت المراجعة" : "Marquer comme étudié · تحديد كمُراجَع"}</button>`;
    const db = document.getElementById("doneBtn");
    if (db) db.onclick = () => { done[id] = !done[id]; store.set("done", done); render(id); };
    renderNav(id);
    if (p.init) p.init(el);
    App.initWidgets(el);
    document.title = (id === "accueil" ? "" : (p.nav || p.title) + " · ") + "USTHB Réseaux Informatiques";
    setNavOpen(false);
  }
  App.render = render;
  App.go = (id, anchor) => {
    if (location.hash.slice(1) !== id) { App._anchor = anchor; location.hash = id; }
    else if (anchor) { const t = document.getElementById(anchor); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); }
  };

  /* ---------- widgets génériques ---------- */
  App.widgets = {};
  App.initWidgets = root => {
    root.querySelectorAll("[data-widget]").forEach(w => {
      const f = App.widgets[w.dataset.widget];
      if (f && !w._init) { w._init = true; try { f(w); } catch (e) { w.innerHTML = `<p class="err">Erreur du module : ${esc(e.message)}</p>`; } }
    });
  };

  document.addEventListener("click", e => {
    const c = e.target.closest(".copy");
    if (c) {
      const txt = c.dataset.copy;
      const ok = () => { c.textContent = "Copié ✓ · تم"; c.classList.add("done"); setTimeout(() => { c.textContent = "Copier · نسخ"; c.classList.remove("done"); }, 1600); };
      try { navigator.clipboard.writeText(txt).then(ok, () => fallbackCopy(txt, ok)); } catch (err) { fallbackCopy(txt, ok); }
      return;
    }
    const r = e.target.closest("[data-reveal]");
    if (r) {
      const a = r.closest(".qa, .reveal-box").querySelector(".qa-a");
      a.hidden = !a.hidden;
      r.textContent = a.hidden ? "Afficher la réponse · إظهار الجواب" : "Masquer la réponse · إخفاء الجواب";
      return;
    }
    const g = e.target.closest("[data-goto]");
    if (g) { const t = document.getElementById(g.dataset.goto); if (t) t.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
    const gp = e.target.closest("[data-page]");
    if (gp) { e.preventDefault(); App.go(gp.dataset.page, gp.dataset.anchor); }
  });
  function fallbackCopy(txt, ok) {
    const ta = document.createElement("textarea"); ta.value = txt; document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); ok(); } catch (e) { /* ignore */ } ta.remove();
  }

  /* ---------- recherche ---------- */
  let INDEX = null;
  const norm = s => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[\u064B-\u0652]/g, "");
  function buildIndex() {
    INDEX = [];
    const tmp = document.createElement("div");
    ORDER.forEach(id => {
      const p = PAGES[id];
      try { tmp.innerHTML = p.body(); } catch (e) { return; }
      INDEX.push({ id, anchor: null, title: p.title, where: p.nav || p.title, text: norm(p.title + " " + (p.titleAr || "")) });
      tmp.querySelectorAll("section.sec").forEach(s => {
        INDEX.push({ id, anchor: s.id, title: s.dataset.fr, where: p.nav || p.title, text: norm(s.textContent) });
      });
      tmp.querySelectorAll(".qa").forEach(q => {
        const question = q.querySelector(".qa-q .fr");
        if (!question) return;
        INDEX.push({ id, anchor: q.id, title: question.textContent.slice(0, 90), where: (p.nav || p.title) + " · Q&R", text: norm(q.textContent) });
      });
    });
  }
  function search(q) {
    const box = document.getElementById("searchResults");
    const words = norm(q).split(/\s+/).filter(w => w.length > 1);
    if (!words.length) { box.hidden = true; return; }
    if (!INDEX) buildIndex();
    const res = INDEX.map(r => {
      let s = 0;
      for (const w of words) { const i = r.text.indexOf(w); if (i < 0) return null; s += norm(r.title).includes(w) ? 5 : 1; }
      return { r, s };
    }).filter(Boolean).sort((a, b) => b.s - a.s).slice(0, 18);
    box.innerHTML = res.length ? res.map(({ r }) => `<button type="button" data-page="${r.id}" ${r.anchor ? `data-anchor="${r.anchor}"` : ""}>${esc(r.title)}<small>${esc(r.where)}</small></button>`).join("")
      : `<button type="button" disabled>Aucun résultat · لا توجد نتائج</button>`;
    box.hidden = false;
  }

  App.start = () => {
    setLang(lang);
    const th = store.get("theme", null); if (th) setTheme(th);
    document.querySelectorAll("[data-lang]").forEach(b => b.onclick = () => setLang(b.dataset.lang));
    document.getElementById("themeBtn").onclick = () => {
      const cur = document.documentElement.getAttribute("data-theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      setTheme(cur === "dark" ? "light" : "dark");
    };
    const menuBtn = document.getElementById("menuBtn");
    menuBtn.onclick = () => setNavOpen(menuBtn.getAttribute("aria-expanded") !== "true");
    document.getElementById("overlay").onclick = () => setNavOpen(false);
    document.addEventListener("keydown", e => {
      if (e.key === "Escape" && document.body.classList.contains("nav-open")) {
        setNavOpen(false);
        menuBtn.focus();
      }
    });
    const s = document.getElementById("search");
    s.addEventListener("input", () => search(s.value));
    s.addEventListener("keydown", e => { if (e.key === "Escape") { s.value = ""; search(""); } });
    document.getElementById("searchResults").addEventListener("click", () => { document.getElementById("searchResults").hidden = true; s.value = ""; });
    // clavier : Ctrl+K ou « / » ouvre la recherche ; flèches pour parcourir les résultats
    document.addEventListener("keydown", e => {
      const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
      if ((e.key === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !typing)) { e.preventDefault(); s.focus(); s.select(); }
    });
    const rbox = document.getElementById("searchResults");
    s.addEventListener("keydown", e => { if (e.key === "ArrowDown" && !rbox.hidden) { e.preventDefault(); const b = rbox.querySelector("button:not([disabled])"); if (b) b.focus(); } });
    rbox.addEventListener("keydown", e => {
      const bs = [...rbox.querySelectorAll("button:not([disabled])")], i = bs.indexOf(document.activeElement);
      if (e.key === "ArrowDown" && i < bs.length - 1) { e.preventDefault(); bs[i + 1].focus(); }
      if (e.key === "ArrowUp") { e.preventDefault(); (i > 0 ? bs[i - 1] : s).focus(); }
      if (e.key === "Escape") { rbox.hidden = true; s.focus(); }
    });
    // lien d'évitement : ne pas toucher au routage par #hash
    const skip = document.querySelector(".skip");
    if (skip) skip.addEventListener("click", e => { e.preventDefault(); document.getElementById("main").focus(); });
    // recherche lancée depuis le hub : index.html?q=...
    const q0 = new URLSearchParams(location.search).get("q");
    if (q0) setTimeout(() => { s.value = q0; search(q0); s.focus(); }, 50);
    const route = () => {
      render(location.hash.slice(1));
      const a = App._anchor; App._anchor = null;
      if (a) setTimeout(() => { const t = document.getElementById(a); if (t) { t.scrollIntoView({ block: "start" }); const btn = t.querySelector && t.querySelector("[data-reveal]"); if (btn && t.classList.contains("qa")) btn.click(); } }, 30);
      else window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", route);
    route();
  };
  window.App = App;
  window.H = H;
})();
