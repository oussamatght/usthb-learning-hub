/* =====================================================================
   topo.js — schémas de topologie interactifs (SVG) + lecteur de paquets
   Topo.def(id, spec)   : déclare une topologie
   Topo.scen(id, spec)  : déclare un scénario (déplacement de paquets pas à pas)
   H.topo(id, scenIds, captionFr, captionAr) : insère le schéma dans une page
   ===================================================================== */
(function () {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const T = {}, SC = {};
  const R = { pc: 20, laptop: 20, server: 20, switch: 29, hub: 25, router: 24 };

  const DEV = {
    pc: { fr: "PC (poste de travail, hôte)", ar: "حاسوب (محطة عمل / مضيف)",
      rfr: "Machine terminale : elle émet et reçoit les données. Elle possède une carte réseau (adresse MAC) et une configuration IP : adresse, masque et passerelle par défaut.",
      rar: "جهاز طرفي يُرسل ويستقبل البيانات. يملك بطاقة شبكة لها عنوان MAC، ونضبط له عنوان IP والقناع والبوابة الافتراضية.",
      cmd: "ipconfig · ipconfig /all · ping · arp -a · telnet" },
    laptop: { fr: "Ordinateur portable (hôte)", ar: "حاسوب محمول (مضيف)", rfr: "Même rôle qu'un PC.", rar: "نفس دور الحاسوب العادي.", cmd: "ipconfig · ping" },
    server: { fr: "Serveur (hôte)", ar: "خادم (مضيف)", rfr: "Hôte qui offre des services.", rar: "مضيف يقدّم خدمات.", cmd: "ping" },
    switch: { fr: "Commutateur (switch) — couche 2", ar: "مُبدِّل (Switch) — الطبقة 2",
      rfr: "Relie les machines d'un même LAN. Il apprend l'adresse MAC source de chaque trame et l'associe au port d'arrivée (table MAC). Il envoie ensuite chaque trame seulement vers le port de destination. Il n'a pas besoin d'adresse IP pour commuter ; une IP sur l'interface VLAN1 sert seulement à l'administrer (ping, Telnet).",
      rar: "يربط أجهزة نفس الشبكة المحلية. يتعلّم عنوان MAC المصدر لكل إطار ويربطه بالمنفذ الذي وصل منه (جدول MAC)، ثم يرسل الإطار إلى منفذ الوجهة فقط. لا يحتاج إلى عنوان IP ليعمل؛ عنوان IP على الواجهة VLAN1 يُستعمل فقط لإدارته عن بُعد (ping و Telnet).",
      cmd: "enable · show mac-address-table · clear mac-address-table · interface vlan 1 · ip default-gateway" },
    hub: { fr: "Concentrateur (hub) — couche 1", ar: "مُكرِّر/موزِّع (Hub) — الطبقة 1",
      rfr: "Répète le signal reçu sur un port vers tous les autres ports. Il ne lit aucune adresse et ne garde aucune table. Il n'a pas d'adresse IP. Tous ses ports forment un seul domaine de collision.",
      rar: "يكرّر الإشارة التي تصله من منفذ إلى جميع المنافذ الأخرى، دون قراءة أي عنوان ودون جدول. لا يملك عنوان IP، وكل منافذه تشكّل مجال تصادم واحدًا.",
      cmd: "Aucune commande (équipement passif, non configurable) · لا توجد أوامر" },
    router: { fr: "Routeur — couche 3", ar: "موجِّه (Router) — الطبقة 3",
      rfr: "Relie des réseaux IP différents. Chaque interface appartient à un réseau et reçoit une adresse IP de ce réseau. Pour les PC de ce réseau, cette adresse est la passerelle par défaut. Le routeur ne transmet pas les diffusions (broadcasts) d'un LAN à l'autre.",
      rar: "يربط بين شبكات IP مختلفة. كل واجهة تنتمي إلى شبكة وتأخذ عنوان IP منها، وهذا العنوان هو البوابة الافتراضية لأجهزة تلك الشبكة. الموجّه لا يمرّر رسائل البث (broadcast) من شبكة إلى أخرى.",
      cmd: "enable · configure terminal · interface fa0/0 · ip address · no shutdown · show running-config · show arp · show ip interface brief" }
  };
  const CABLE = {
    straight: { fr: "Câble droit (Copper Straight-Through)", ar: "كابل مستقيم (Straight-Through)",
      why: ["Relie deux équipements de catégories différentes : hôte ↔ switch/hub, ou routeur ↔ switch. Les deux extrémités sont câblées de la même façon (T568B–T568B ou T568A–T568A).", "يربط جهازين من نوعين مختلفين: حاسوب ↔ مبدّل أو موزّع، أو موجّه ↔ مبدّل. طرفا الكابل مرتّبان بنفس المعيار (T568B في الطرفين)."] },
    cross: { fr: "Câble croisé (Copper Cross-Over)", ar: "كابل متقاطع (Cross-Over)",
      why: ["Relie deux équipements de même catégorie : PC ↔ PC, switch ↔ switch, switch ↔ hub, routeur ↔ routeur, PC ↔ routeur. Une extrémité en T568A, l'autre en T568B : l'émission d'un côté arrive sur la réception de l'autre.", "يربط جهازين من نفس النوع: حاسوب ↔ حاسوب، مبدّل ↔ مبدّل، مبدّل ↔ موزّع، موجّه ↔ موجّه، حاسوب ↔ موجّه. طرف بمعيار T568A والآخر بـ T568B، فتصل أسلاك الإرسال في جهة إلى أسلاك الاستقبال في الجهة الأخرى."] },
    console: { fr: "Câble console (rollover / renversement)", ar: "كابل الكونسول (Rollover)",
      why: ["Relie le port série (RS232) ou USB d'un PC au port Console d'un routeur ou d'un switch Cisco. Il ne transporte pas de trafic réseau : il sert seulement à ouvrir la CLI pour configurer l'équipement.", "يربط المنفذ التسلسلي RS232 (أو USB) للحاسوب بمنفذ Console في الموجّه أو المبدّل. لا ينقل بيانات الشبكة، بل يفتح واجهة الأوامر CLI لضبط الجهاز."] },
    serial: { fr: "Câble série (Serial DCE/DTE)", ar: "كابل تسلسلي (Serial)",
      why: ["Liaison WAN entre deux routeurs. Dans Packet Tracer il apparaît en rouge, en zigzag. Ce câble n'est pas utilisé dans les TP1 à TP6.", "وصلة WAN بين موجّهين، تظهر حمراء متعرّجة في Packet Tracer. لا تُستعمل في الأعمال التطبيقية من 1 إلى 6."] }
  };
  const ST = { up: ["vert : liaison active", "أخضر: الوصلة تعمل"], amber: ["orange : port pas encore prêt à transmettre (switch)", "برتقالي: المنفذ لم يصبح جاهزًا للتمرير بعد"], down: ["rouge : liaison coupée", "أحمر: الوصلة معطّلة"] };

  function el(tag, attrs, parent) { const e = document.createElementNS(NS, tag); for (const k in attrs) e.setAttribute(k, attrs[k]); if (parent) parent.appendChild(e); return e; }
  function icon(g, t) {
    if (t === "pc" || t === "laptop") {
      el("rect", { x: -17, y: -16, width: 34, height: 24, rx: 3, class: "body" }, g);
      el("rect", { x: -13, y: -12, width: 26, height: 16, rx: 1, class: "scr" }, g);
      el("rect", { x: -13, y: 10, width: 26, height: 5, rx: 2, class: "body" }, g);
    } else if (t === "server") {
      el("rect", { x: -13, y: -20, width: 26, height: 40, rx: 3, class: "body" }, g);
      [-10, -2, 6].forEach(y => el("line", { x1: -8, y1: y, x2: 8, y2: y, class: "glyph" }, g));
    } else if (t === "switch") {
      el("rect", { x: -28, y: -12, width: 56, height: 24, rx: 4, class: "body" }, g);
      el("path", { d: "M-17 -4 H13 M9 -8 L14 -4 L9 0 M17 5 H-13 M-9 1 L-14 5 L-9 9", class: "glyph" }, g);
    } else if (t === "hub") {
      el("rect", { x: -24, y: -12, width: 48, height: 24, rx: 3, class: "body" }, g);
      [-14, -7, 0, 7, 14].forEach(x => el("circle", { cx: x, cy: 0, r: 2.6, class: "gdot" }, g));
    } else if (t === "router") {
      el("ellipse", { cx: 0, cy: 0, rx: 23, ry: 15, class: "body" }, g);
      el("path", { d: "M-15 -4 H-4 M-8 -8 L-4 -4 L-8 0 M15 4 H4 M8 0 L4 4 L8 8", class: "glyph" }, g);
    }
  }

  function draw(host, id) {
    const s = T[id];
    const svg = el("svg", { viewBox: `0 0 ${s.w} ${s.h}`, role: "img", "aria-label": s.aria || id });
    const N = {}; s.nodes.forEach(n => N[n.id] = n);
    (s.zones || []).forEach(z => {
      el("rect", { x: z.x, y: z.y, width: z.w, height: z.h, rx: 14, class: "zone " + (z.cls || "") }, svg);
      const t = el("text", { x: z.x + 12, y: z.y + 20, class: "zlabel" }, svg); t.textContent = z.label;
    });
    const linkLayer = el("g", {}, svg);
    s.links.forEach((L, i) => {
      const a = N[L.a], b = N[L.b];
      const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d;
      const ra = R[a.t] || 22, rb = R[b.t] || 22;
      const g = el("g", { class: "link-g", "data-link": i }, linkLayer);
      const x1 = a.x + ux * ra, y1 = a.y + uy * ra, x2 = b.x - ux * rb, y2 = b.y - uy * rb;
      if (L.c === "serial") {
        const mx = (x1 + x2) / 2, my = (y1 + y2) / 2, px = -uy * 10, py = ux * 10;
        el("polyline", { points: `${x1},${y1} ${mx + px - ux * 8},${my + py - uy * 8} ${mx - px + ux * 8},${my - py + uy * 8} ${x2},${y2}`, class: "link serial" }, g);
      } else el("line", { x1, y1, x2, y2, class: "link " + (L.c || "straight") }, g);
      el("line", { x1, y1, x2, y2, class: "link-hit" }, g);
      const st = L.st || ["up", "up"];
      if (L.c !== "console") {
        el("circle", { cx: a.x + ux * (ra + 7), cy: a.y + uy * (ra + 7), r: 4.2, class: "ld " + st[0] }, g);
        el("circle", { cx: b.x - ux * (rb + 7), cy: b.y - uy * (rb + 7), r: 4.2, class: "ld " + st[1] }, g);
      }
      const port = (n, txt, r, sign) => {
        if (!txt) return;
        const off = L.po || 9;
        const t = el("text", { x: n.x + sign * ux * (r + 22) - uy * off, y: n.y + sign * uy * (r + 22) + ux * off + 4, class: "port", "text-anchor": "middle" }, g);
        t.textContent = txt;
      };
      port(a, L.pa, ra, 1); port(b, L.pb, rb, -1);
    });
    s.nodes.forEach(n => {
      const g = el("g", { class: "node", transform: `translate(${n.x},${n.y})`, "data-node": n.id, tabindex: 0 }, svg);
      icon(g, n.t);
      const ly = (R[n.t] || 20) + (n.t === "pc" || n.t === "laptop" ? 12 : 4) + 10;
      const lab = el("text", { x: n.lx || 0, y: n.ly != null ? n.ly : ly, class: "nlabel", "text-anchor": n.anchor || "middle" }, g); lab.textContent = n.label || n.id;
      (n.ip || []).forEach((ip, k) => { const t = el("text", { x: n.lx || 0, y: (n.ly != null ? n.ly : ly) + 13 + k * 12, class: "nip", "text-anchor": n.anchor || "middle" }, g); t.textContent = ip; });
    });
    const pk = el("g", { class: "pkts" }, svg);
    host.appendChild(svg);
    return { svg, N, pk };
  }

  function nodeInfo(n) {
    const d = DEV[n.t] || DEV.pc;
    const ips = (n.ip || []).map(H.esc).join("<br>");
    return `<div class="chips"><b>${H.esc(n.label || n.id)}</b> — ${d.fr} · <span lang="ar">${d.ar}</span></div>` +
      H.bi(`${d.rfr}${ips ? `<br><b>Configuration :</b><br><span class="mono">${ips}</span>` : ""}${n.info ? "<br>" + n.info[0] : ""}<br><b>Commandes utiles :</b> <span class="mono">${d.cmd}</span>`,
        `${d.rar}${ips ? `<br><b>الإعدادات:</b><br><span class="mono ltr">${ips}</span>` : ""}${n.info ? "<br>" + n.info[1] : ""}<br><b>أوامر مفيدة:</b> <span class="mono ltr">${d.cmd}</span>`);
  }
  function linkInfo(L, N) {
    const c = CABLE[L.c || "straight"], st = L.st || ["up", "up"];
    const a = N[L.a], b = N[L.b];
    const ends = `${H.esc(a.label || a.id)}${L.pa ? " (" + L.pa + ")" : ""} ↔ ${H.esc(b.label || b.id)}${L.pb ? " (" + L.pb + ")" : ""}`;
    return `<div class="chips"><b>${ends}</b> — ${c.fr} · <span lang="ar">${c.ar}</span></div>` +
      H.bi(`${c.why[0]}${L.note ? "<br>" + L.note[0] : ""}<br><b>Voyants :</b> ${ST[st[0]][0]} / ${ST[st[1]][0]}`, `${c.why[1]}${L.note ? "<br>" + L.note[1] : ""}<br><b>المؤشرات:</b> ${ST[st[0]][1]} / ${ST[st[1]][1]}`);
  }

  /* ---------- lecteur de scénarios ---------- */
  function player(box, ctx, scen) {
    const S = SC[scen];
    const wrap = document.createElement("div"); wrap.className = "player";
    wrap.innerHTML = `<div class="chips"><b>${S.title[0]}</b> · <span lang="ar">${S.title[1]}</span></div>
      <div class="btn-row"><button class="btn ghost" type="button" data-a="reset">⟲ Début · البداية</button><button class="btn ghost" type="button" data-a="prev">◀ Précédent · السابق</button><button class="btn" type="button" data-a="next">Étape suivante · الخطوة التالية ▶</button><button class="btn ghost" type="button" data-a="auto">▶▶ Lecture auto · تشغيل تلقائي</button></div>
      <div class="pl-n"></div><div class="pl-cap"></div><div class="state"></div>`;
    box.appendChild(wrap);
    let i = -1, timer = null, anim = null;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const clear = () => { ctx.pk.innerHTML = ""; ctx.svg.querySelectorAll(".node").forEach(n => n.classList.remove("hl")); };
    function show(k) {
      if (anim) cancelAnimationFrame(anim);
      clear(); i = k;
      const cap = wrap.querySelector(".pl-cap"), num = wrap.querySelector(".pl-n"), state = wrap.querySelector(".state");
      if (k < 0) { num.textContent = `0 / ${S.steps.length}`; cap.innerHTML = H.bi(S.intro ? S.intro[0] : "Cliquez sur « Étape suivante ».", S.intro ? S.intro[1] : "اضغط على « الخطوة التالية »."); state.innerHTML = S.state0 || ""; return; }
      const st = S.steps[k];
      num.textContent = `Étape ${k + 1} / ${S.steps.length}` + (st.k ? ` · ${st.k.toUpperCase()}` : "");
      cap.innerHTML = H.bi(st.fr, st.ar);
      state.innerHTML = st.state || "";
      (st.hl || []).forEach(id => { const n = ctx.svg.querySelector(`[data-node="${id}"]`); if (n) n.classList.add("hl"); });
      // chaque élément de paths est une suite de nœuds parcourue hop par hop ; segs = chemins d'un seul hop
      const paths = (st.paths || []).concat(st.segs || []).map(p => p.map(id => ctx.N[id]));
      const dots = paths.map(p => ({ p, c: el("circle", { r: 7, class: "pkt " + (st.k || "icmp"), cx: p[0].x, cy: p[0].y }, ctx.pk) }));
      const fin = () => (st.drop || []).forEach(id => { const n = ctx.N[id]; el("path", { d: `M${n.x + 14} ${n.y - 26} l12 12 M${n.x + 26} ${n.y - 26} l-12 12`, class: "xmark" }, ctx.pk); });
      const place = (d, hopsDone) => {
        const hops = d.p.length - 1, h = Math.min(hops, hopsDone), k = Math.min(hops - 1, Math.floor(h)), f = h - k;
        const a = d.p[k], b = d.p[k + 1];
        d.c.setAttribute("cx", a.x + (b.x - a.x) * f); d.c.setAttribute("cy", a.y + (b.y - a.y) * f);
      };
      const maxH = Math.max(1, ...dots.map(d => d.p.length - 1));
      if (reduce || !dots.length) { dots.forEach(d => place(d, d.p.length - 1)); fin(); return; }
      const t0 = performance.now(), dur = 750 * maxH;
      const tick = now => {
        const p = Math.min(1, (now - t0) / dur);
        dots.forEach(d => place(d, p * maxH));
        if (p < 1) anim = requestAnimationFrame(tick); else fin();
      };
      anim = requestAnimationFrame(tick);
    }
    wrap.addEventListener("click", e => {
      const a = e.target.closest("[data-a]"); if (!a) return;
      const act = a.dataset.a;
      if (act !== "auto" && timer) { clearInterval(timer); timer = null; }
      if (act === "reset") show(-1);
      if (act === "prev") show(Math.max(-1, i - 1));
      if (act === "next") show(Math.min(S.steps.length - 1, i + 1));
      if (act === "auto") {
        if (timer) { clearInterval(timer); timer = null; return; }
        if (i >= S.steps.length - 1) show(-1);
        timer = setInterval(() => { if (i >= S.steps.length - 1) { clearInterval(timer); timer = null; return; } show(i + 1); }, 2600);
      }
    });
    show(-1);
  }

  App.widgets.topo = box => {
    const id = box.dataset.topo, s = T[id];
    if (!s) { box.textContent = "Topologie inconnue : " + id; return; }
    const holder = document.createElement("div"); holder.className = "topo-svg"; box.appendChild(holder);
    const ctx = draw(holder, id);
    const leg = document.createElement("div"); leg.className = "legend";
    leg.innerHTML = `<span><i></i>droit · مستقيم</span><span><i class="cross"></i>croisé · متقاطع</span>${s.console ? '<span><i class="console"></i>console · كونسول</span>' : ""}<span><b class="dt" style="background:#22c55e"></b>liaison active · وصلة نشطة</span>${s.amber ? '<span><b class="dt" style="background:#f59e0b"></b>port en préparation · منفذ قيد التحضير</span>' : ""}${s.red ? '<span><b class="dt" style="background:#ef4444"></b>liaison coupée · وصلة معطلة</span>' : ""}<span>Cliquez sur un appareil ou un câble · اضغط على جهاز أو كابل</span>`;
    box.appendChild(leg);
    const info = document.createElement("div"); info.className = "topo-info";
    info.innerHTML = `<div class="hint">Sélectionnez un élément du schéma pour voir son rôle, son câble, sa configuration et ses commandes. · اختر عنصرًا من المخطط لعرض دوره وكابله وإعداداته وأوامره.</div>`;
    box.appendChild(info);
    const sel = (elx, html) => { ctx.svg.querySelectorAll(".sel").forEach(x => x.classList.remove("sel")); elx.classList.add("sel"); info.innerHTML = html; };
    ctx.svg.addEventListener("click", e => {
      const n = e.target.closest(".node"); if (n) return sel(n, nodeInfo(ctx.N[n.dataset.node]));
      const l = e.target.closest(".link-g"); if (l) return sel(l, linkInfo(s.links[+l.dataset.link], ctx.N));
    });
    ctx.svg.addEventListener("keydown", e => { if (e.key === "Enter") { const n = e.target.closest(".node"); if (n) sel(n, nodeInfo(ctx.N[n.dataset.node])); } });
    (box.dataset.scen || "").split(",").filter(Boolean).forEach(sc => player(box, ctx, sc));
    if (box.dataset.cap) { const c = document.createElement("div"); c.innerHTML = box.dataset.cap; box.appendChild(c.firstChild); }
  };

  window.Topo = { def: (id, s) => { T[id] = s; }, scen: (id, s) => { SC[id] = s; }, DEV, CABLE };
  H.topo = (id, scens, fr, ar) => `<div class="topo" data-widget="topo" data-topo="${id}" data-scen="${scens || ""}"${fr ? ` data-cap="${H.esc(`<figcaption><div class="fr">${fr}</div><div class="ar" lang="ar">${ar}</div></figcaption>`)}"` : ""}></div>`;
})();
