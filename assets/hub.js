/* =====================================================================
   USTHB Learning Hub — home page behaviour
   · language (FR+ع / FR / ع with RTL) and theme, shared with the course
     sites through the same localStorage keys (usthb-res-lang / -theme)
   · search dialog (Ctrl+K) over the real catalogue below
   · "continue learning" from the progress actually saved by the courses
   ===================================================================== */
(function () {
  "use strict";
  const KEY = "usthb-res-";
  const store = {
    get(k, d) { try { const v = localStorage.getItem(KEY + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
    set(k, v) { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch (e) { /* storage unavailable */ } }
  };
  const $ = s => document.querySelector(s);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
  const norm = s => String(s).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[ً-ْ]/g, "");

  /* ---------- language ---------- */
  function setLang(l) {
    store.set("lang", l);
    document.body.classList.remove("lang-both", "lang-fr", "lang-ar");
    document.body.classList.add("lang-" + l);
    document.documentElement.dir = l === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = l === "ar" ? "ar" : "fr";
    document.querySelectorAll("[data-lang]").forEach(b => b.setAttribute("aria-pressed", String(b.dataset.lang === l)));
  }
  setLang(store.get("lang", "both"));
  document.querySelectorAll("[data-lang]").forEach(b => b.addEventListener("click", () => setLang(b.dataset.lang)));

  /* ---------- theme ---------- */
  $("#themeBtn").addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
    const next = cur === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    store.set("theme", next);
  });

  /* ---------- catalogue (only pages that exist) ---------- */
  const R = "reseaux-site/index.html#";
  const RES = [
    ["accueil", "Accueil du laboratoire Réseaux", "الصفحة الرئيسية للمخبر", "Réseaux"], ["fondamentaux", "Fondamentaux des réseaux", "أساسيات الشبكات", "Bases"],
    ["equipements", "Équipements : PC, hub, switch, routeur", "الأجهزة", "Bases"], ["cables", "Câbles, normes T568A/B et couleurs", "الكابلات", "Bases"],
    ["tp1", "TP1 — Environnement de travail", "العمل التطبيقي 1 — بيئة العمل", "TP"], ["tp2", "TP2 — Création d'un réseau local", "العمل التطبيقي 2 — شبكة محلية", "TP"],
    ["tp3", "TP3 — Sous-réseaux et routeurs", "العمل التطبيقي 3 — الشبكات الفرعية والموجّهات", "TP"], ["tp4", "TP4 — Hub vs Switch, adresses MAC", "العمل التطبيقي 4 — الموزّع والمبدّل", "TP"],
    ["tp5", "TP5 — Le protocole ARP", "العمل التطبيقي 5 — بروتوكول ARP", "TP"], ["tp6", "TP6 — Telnet et équipements d'interconnexion", "العمل التطبيقي 6 — Telnet", "TP"],
    ["archi", "Architecture complexe — deux LAN et un routeur", "بنية معقدة — شبكتان وموجّه", "Pratique"], ["calculs", "Calculatrice IP et sous-réseaux", "حاسبة IP والشبكات الفرعية", "Outil"],
    ["commandes", "Bibliothèque de commandes Cisco IOS", "مكتبة أوامر سيسكو", "Outil"], ["depannage", "Diagnostic et dépannage", "تشخيص وإصلاح الأعطال", "Outil"],
    ["qr", "Questions-réponses des TP", "أسئلة وأجوبة الأعمال التطبيقية", "Examens"], ["qcm", "QCM corrigés", "أسئلة متعددة الخيارات", "Examens"],
    ["exercices", "Exercices et sujets générés", "تمارين ومواضيع مولّدة", "Examens"], ["examens", "Examens blancs (mode examen)", "امتحانات تجريبية", "Examens"],
    ["fiches", "Fiches de révision", "بطاقات المراجعة", "Examens"], ["glossaire", "Glossaire français – arabe", "معجم المصطلحات", "Outil"],
    ["sources", "Sources et couverture", "المصادر والتغطية", "Réseaux"]
  ];
  const CAT = [
    ...RES.map(([id, fr, ar, g]) => ({ url: R + id, fr, ar, g, k: g === "TP" ? fr.slice(0, 3) : g === "Outil" ? "⌘" : g === "Examens" ? "EX" : "RÉS", kw: id })),
    { url: "sys02-site/index.html", fr: "SYS02 — Systèmes d'exploitation (TP1 → TP3)", ar: "أنظمة التشغيل", g: "Cours", k: "OS", kw: "linux c appels systeme fichiers partition montage" },
    { url: "#cours", fr: "Théorie des Graphes (ThGRA) — en préparation", ar: "نظرية المخططات — قيد التحضير", g: "Cours", k: "G", kw: "thgra graphe" },
    { url: "reseaux-site/guide.html", fr: "Guide de révision imprimable (Réseaux)", ar: "دليل المراجعة القابل للطباعة", g: "Examens", k: "PDF", kw: "imprimer pdf print" }
  ];

  /* ---------- search dialog ---------- */
  const dlg = $("#searchDlg"), q = $("#sdQ"), list = $("#sdList");
  let sel = 0, items = [];
  function draw() {
    const words = norm(q.value).split(/\s+/).filter(Boolean);
    items = CAT.filter(c => { const t = norm(c.fr + " " + c.ar + " " + c.g + " " + c.kw); return words.every(w => t.includes(w)); });
    if (q.value.trim()) items.push({ url: "reseaux-site/index.html?q=" + encodeURIComponent(q.value.trim()) + "#accueil", fr: `Chercher « ${q.value.trim()} » dans tout le contenu Réseaux`, ar: "ابحث في كل محتوى الشبكات", g: "Plein texte", k: "↵" });
    sel = Math.min(sel, Math.max(0, items.length - 1));
    let last = "";
    list.innerHTML = items.length ? items.map((c, i) => {
      const head = c.g !== last ? `<li class="grp" role="presentation">${esc(c.g)}</li>` : ""; last = c.g;
      return `${head}<li role="presentation"><a role="option" id="sd${i}" href="${esc(c.url)}" aria-selected="${i === sel}"><span class="k" aria-hidden="true">${esc(c.k)}</span><span>${esc(c.fr)}<small lang="ar" dir="rtl">${esc(c.ar)}</small></span></a></li>`;
    }).join("") : `<li class="none">Aucun résultat · لا توجد نتائج</li>`;
    q.setAttribute("aria-activedescendant", items.length ? "sd" + sel : "");
  }
  function open() { if (dlg.open) return; q.value = ""; sel = 0; draw(); if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", ""); q.focus(); }
  function close() { if (dlg.close) dlg.close(); else dlg.removeAttribute("open"); }
  $("#openSearch").addEventListener("click", open);
  document.addEventListener("keydown", e => {
    const typing = /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if ((e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey)) || (e.key === "/" && !typing)) { e.preventDefault(); open(); }
  });
  q.addEventListener("input", () => { sel = 0; draw(); });
  q.addEventListener("keydown", e => {
    if (e.key === "ArrowDown") { e.preventDefault(); sel = Math.min(items.length - 1, sel + 1); draw(); $("#sd" + sel)?.scrollIntoView({ block: "nearest" }); }
    if (e.key === "ArrowUp") { e.preventDefault(); sel = Math.max(0, sel - 1); draw(); $("#sd" + sel)?.scrollIntoView({ block: "nearest" }); }
    if (e.key === "Enter" && items[sel]) { e.preventDefault(); close(); location.href = items[sel].url; }
  });
  list.addEventListener("click", e => { if (e.target.closest("a")) close(); });
  dlg.addEventListener("click", e => { if (e.target === dlg) close(); });

  /* ---------- continue learning (real saved progress only) ---------- */
  const done = store.get("done", {}), last = store.get("last", null);
  const STUDY = RES.filter(r => r[0] !== "accueil").map(r => r[0]);
  const n = STUDY.filter(id => done[id]).length, pct = Math.round(100 * n / STUDY.length);
  const page = last && RES.find(r => r[0] === last.id);
  const nextUp = STUDY.find(id => !done[id]);
  const nextPage = nextUp && RES.find(r => r[0] === nextUp);
  const when = t => { try { return new Date(t).toLocaleDateString(document.documentElement.lang === "ar" ? "ar-DZ" : "fr-FR", { day: "numeric", month: "long" }); } catch (e) { return ""; } };
  const box = $("#continue");
  if (page) {
    $("#heroContinue").href = R + page[0];
    box.innerHTML = `<div class="panel"><div class="lab"><span class="fr">Reprendre où vous en étiez</span><span class="ar u" lang="ar"> تابع من حيث توقفت</span></div>
      <h3>${esc(page[1])}</h3><p class="ar" lang="ar">${esc(page[2])}</p>
      <div class="row"><p>Réseaux Informatiques · ${esc(when(last.t))}</p><a class="btn" href="${R + page[0]}"><span class="fr">Continuer</span><span class="ar u" lang="ar"> متابعة</span></a></div></div>
      <div class="panel"><div class="lab"><span class="fr">Progression Réseaux</span><span class="ar u" lang="ar"> التقدم</span></div>
      <div class="prog-line" style="margin-top:12px"><div class="ring" style="--p:${pct}" role="img" aria-label="${n} pages étudiées sur ${STUDY.length}"><span>${pct}%</span></div>
      <div><h3 style="margin:0"><bdi class="ltr" dir="ltr">${n} / ${STUDY.length}</bdi></h3><p><span class="fr">pages marquées « étudiées »</span><span class="ar u" lang="ar"> صفحة مراجَعة</span></p>${nextPage ? `<p><span class="fr">Suivante : </span><span class="ar u" lang="ar">التالي: </span><a href="${R + nextPage[0]}"><span class="fr">${esc(nextPage[1])}</span><span class="ar u" lang="ar">${esc(nextPage[2])}</span></a></p>` : ""}</div></div></div>`;
  } else {
    box.innerHTML = `<div class="panel empty"><div class="lab"><span class="fr">Continuer l'apprentissage</span><span class="ar u" lang="ar"> واصل التعلم</span></div>
      <h3><span class="fr">Vous n'avez pas encore commencé.</span><span class="ar u" lang="ar"> لم تبدأ بعد.</span></h3>
      <p class="fr">Votre dernière page et votre progression apparaîtront ici, enregistrées uniquement dans ce navigateur.</p><p class="ar" lang="ar">ستظهر هنا آخر صفحة وتقدمك، محفوظة في هذا المتصفح فقط.</p>
      <div class="row"><span></span><a class="btn" href="${R}fondamentaux"><span class="fr">Commencer par les fondamentaux</span><span class="ar u" lang="ar"> ابدأ بالأساسيات</span></a></div></div>
      <div class="panel empty"><div class="lab"><span class="fr">Conseil</span><span class="ar u" lang="ar"> نصيحة</span></div>
      <h3><span class="fr">Ordre recommandé</span><span class="ar u" lang="ar"> الترتيب المقترح</span></h3>
      <p>Fondamentaux → Équipements → Câbles → TP1 … TP6 → Pratique → Examens</p></div>`;
  }

  /* ---------- reveal on scroll ---------- */
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const rv = document.querySelectorAll(".rv");
  if (reduce || !("IntersectionObserver" in window)) rv.forEach(e => e.classList.add("in"));
  else {
    const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -8% 0px" });
    rv.forEach(e => io.observe(e));
  }

  /* ---------- hero: packets travelling along edges (skipped with reduced motion) ---------- */
  if (!reduce) {
    const NS = "http://www.w3.org/2000/svg", g = $("#pkts");
    [["e2", 0, ""], ["e4", 1.2, ""], ["e6", .4, "t"], ["e7", 1.8, "t"], ["e11", 2.6, "t"], ["e5", 2.2, ""]].forEach(([id, delay, cls]) => {
      const c = document.createElementNS(NS, "circle"); c.setAttribute("r", "4.5"); c.setAttribute("class", "pkt " + cls);
      const m = document.createElementNS(NS, "animateMotion");
      m.setAttribute("dur", "3.2s"); m.setAttribute("repeatCount", "indefinite"); m.setAttribute("begin", "-" + delay + "s");
      const mp = document.createElementNS(NS, "mpath"); mp.setAttribute("href", "#" + id);
      m.appendChild(mp); c.appendChild(m); g.appendChild(c);
    });
  }
})();
