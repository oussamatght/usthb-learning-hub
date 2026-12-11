/* =====================================================================
   widgets.js — outils interactifs
   calc (calculatrice IP), divide (découpage), same (même réseau ?),
   practice (exercices aléatoires), cli (simulateur IOS), cables (quiz),
   qcm, exam-gen (générateur de sujet), cmdlib, glossary
   ===================================================================== */
(function () {
  "use strict";
  const W = App.widgets, esc = H.esc;

  /* ---------- outils IPv4 ---------- */
  const IP = {};
  IP.parse = s => {
    const m = String(s).trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    if (!m) return null;
    const o = m.slice(1).map(Number);
    if (o.some(x => x > 255)) return null;
    return ((o[0] << 24) >>> 0) + (o[1] << 16) + (o[2] << 8) + o[3];
  };
  IP.str = n => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join(".");
  IP.mask = p => p === 0 ? 0 : (0xFFFFFFFF << (32 - p)) >>> 0;
  IP.prefixOf = m => { // null si masque non contigu
    let p = 0; while (p < 32 && (m >>> (31 - p)) & 1) p++;
    return IP.mask(p) === m ? p : null;
  };
  IP.bin = n => [n >>> 24, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].map(o => o.toString(2).padStart(8, "0")).join(".");
  IP.cls = n => { const a = n >>> 24; return a < 128 ? "A" : a < 192 ? "B" : a < 224 ? "C" : a < 240 ? "D" : "E"; };
  IP.defPrefix = n => ({ A: 8, B: 16, C: 24 })[IP.cls(n)] || null;
  IP.isPrivate = n => { const a = n >>> 24, b = (n >>> 16) & 255; return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168); };
  IP.info = (ip, p) => {
    const m = IP.mask(p), net = (ip & m) >>> 0, size = 2 ** (32 - p), bc = (net + size - 1) >>> 0;
    let first, last, hosts;
    if (p === 32) { first = last = net; hosts = 1; }
    else if (p === 31) { first = net; last = bc; hosts = 2; }
    else { first = net + 1; last = bc - 1; hosts = size - 2; }
    return { ip, p, m, net, bc, size, first, last, hosts };
  };
  // lit "192.168.1.10/26", ou IP + champ masque/préfixe séparé
  IP.read = (ipTxt, maskTxt) => {
    let t = ipTxt.trim(), mk = (maskTxt || "").trim();
    if (t.includes("/")) { [t, mk] = t.split("/"); }
    const ip = IP.parse(t);
    if (ip == null) return { err: ["Adresse IP invalide : il faut 4 nombres entre 0 et 255 séparés par des points (ex. 192.168.1.10).", "عنوان IP غير صالح: يجب كتابة 4 أعداد بين 0 و255 تفصل بينها نقاط (مثال 192.168.1.10)."] };
    let p;
    mk = mk.replace(/^\//, "");
    if (/^\d{1,2}$/.test(mk)) { p = +mk; if (p > 32) return { err: ["Le préfixe doit être compris entre /0 et /32.", "يجب أن تكون البادئة بين ‎/0‎ و ‎/32‎."] }; }
    else if (mk) { const m = IP.parse(mk); if (m == null) return { err: ["Masque invalide.", "القناع غير صالح."] }; p = IP.prefixOf(m); if (p == null) return { err: ["Masque non contigu : les bits à 1 doivent être tous à gauche (ex. 255.255.255.192 est correct, 255.255.0.255 ne l'est pas).", "قناع غير متصل: يجب أن تكون كل البتات 1 متتالية في اليسار (255.255.255.192 صحيح، 255.255.0.255 خاطئ)."] }; }
    else { p = IP.defPrefix(ip); if (p == null) return { err: ["Indiquez un masque ou un préfixe (classe D/E sans masque par défaut).", "أدخل القناع أو البادئة (الفئتان D و E ليس لهما قناع افتراضي)."] }; }
    return { ip, p };
  };
  window.IP = IP;

  const field = (id, label, ph, val) => `<label class="f" for="${id}">${label}<input class="in" id="${id}" placeholder="${ph || ""}" value="${val || ""}" autocomplete="off" spellcheck="false"></label>`;

  /* ---------- calculatrice IP ---------- */
  W.calc = box => {
    const u = "c" + Math.random().toString(36).slice(2, 7);
    box.innerHTML = `<div class="card"><div class="form">${field(u + "ip", "Adresse IP · عنوان IP", "192.168.1.130", box.dataset.ip || "192.168.1.130")}${field(u + "m", "Masque ou préfixe · القناع أو البادئة", "/26 ou 255.255.255.192", box.dataset.mask || "/26")}<div><button class="btn" type="button">Calculer · احسب</button></div></div><div class="res"></div></div>`;
    const go = () => {
      const r = IP.read(box.querySelector("#" + u + "ip").value, box.querySelector("#" + u + "m").value);
      const out = box.querySelector(".res");
      if (r.err) { out.innerHTML = H.note("bad", r.err[0], r.err[1]); return; }
      const I = IP.info(r.ip, r.p), h = 32 - r.p;
      const cl = IP.cls(r.ip);
      const rows = [
        [H.th("Masque", "القناع"), `${IP.str(I.m)} (/${r.p})`],
        [H.th("Adresse réseau", "عنوان الشبكة"), IP.str(I.net)],
        [H.th("Adresse de diffusion", "عنوان البث"), r.p >= 31 ? "— (aucune · لا يوجد)" : IP.str(I.bc)],
        [H.th("Première adresse utilisable", "أول عنوان صالح"), IP.str(I.first)],
        [H.th("Dernière adresse utilisable", "آخر عنوان صالح"), IP.str(I.last)],
        [H.th("Hôtes utilisables", "عدد المضيفين الصالحين"), `${I.hosts.toLocaleString("fr-FR")}`],
        [H.th("Nombre total d'adresses", "العدد الكلي للعناوين"), `2<sup>${h}</sup> = ${I.size.toLocaleString("fr-FR")}`],
        [H.th("Classe (historique) / type", "الفئة / النوع"), `Classe ${cl} · ${IP.isPrivate(r.ip) ? "privée · خاص" : "publique ou spéciale · عام أو خاص الاستعمال"}`]
      ].map(([a, b]) => [a, { v: b, c: "mono" }]);
      let warn = "";
      if (r.p <= 30 && r.ip === I.net) warn = H.note("warn", "Attention : cette adresse est l'adresse <b>réseau</b>. On ne peut pas la donner à un PC ni à une interface.", "انتبه: هذا هو <b>عنوان الشبكة</b> نفسه، لا يمكن إعطاؤه لحاسوب أو لواجهة.");
      if (r.p <= 30 && r.ip === I.bc) warn = H.note("warn", "Attention : cette adresse est l'adresse de <b>diffusion</b> (broadcast). On ne peut pas la donner à un hôte.", "انتبه: هذا هو <b>عنوان البث</b> (broadcast)، لا يمكن إعطاؤه لمضيف.");
      if (r.p === 31) warn = H.note("sup", "/31 : cas particulier réservé aux liaisons point à point (RFC 3021) : 2 adresses, toutes deux utilisables, pas de diffusion.", "‎/31‎: حالة خاصة بالوصلات نقطة-لنقطة (RFC 3021): عنوانان صالحان ولا يوجد عنوان بث.");
      if (r.p === 32) warn = H.note("sup", "/32 : un seul hôte (route d'hôte). Pas de réseau ni de diffusion à distinguer.", "‎/32‎: مضيف واحد فقط، لا توجد شبكة ولا بث.");
      const colorBin = (n) => { const b = IP.bin(n); let k = 0; return b.split("").map(ch => ch === "." ? "." : `<span class="${k++ < r.p ? "n" : "h"}">${ch}</span>`).join(""); };
      const binv = `<div class="bin">IP        ${colorBin(r.ip)}   ${IP.str(r.ip)}\nMasque    ${colorBin(I.m)}   ${IP.str(I.m)}\nRéseau    ${colorBin(I.net)}   ${IP.str(I.net)}   (IP ET masque)\nDiffusion ${colorBin(I.bc)}   ${IP.str(I.bc)}   (bits hôte à 1)</div><div class="legend"><span><b class="dt" style="background:var(--accent)"></b>bits réseau (${r.p}) · بتات الشبكة</span><span><b class="dt" style="background:var(--warn)"></b>bits hôte (${h}) · بتات المضيف</span></div>`;
      // octet "intéressant"
      const oi = Math.min(3, Math.floor(r.p / 8)), mo = (I.m >>> (24 - 8 * oi)) & 255, block = 256 - mo, io = (r.ip >>> (24 - 8 * oi)) & 255;
      const stepTxt = r.p % 8 === 0 || r.p >= 31 ? ["Le préfixe est un multiple de 8 : les octets du masque valent 255 ou 0. On recopie les octets réseau et on met les octets hôte à 0.", "البادئة من مضاعفات 8: كل بايت في القناع إما 255 أو 0، فننسخ بايتات الشبكة ونضع بايتات المضيف أصفارًا."]
        : [`Octet intéressant = octet n°${oi + 1} (masque ${mo}). Taille de bloc = 256 − ${mo} = <b>${block}</b>. Les sous-réseaux commencent à 0, ${block}, ${2 * block}… ${io} ÷ ${block} = ${Math.floor(io / block)} reste ${io % block}, donc l'octet réseau = ${Math.floor(io / block)} × ${block} = <b>${Math.floor(io / block) * block}</b>.`,
          `البايت المهم هو البايت رقم ${oi + 1} (قيمته في القناع ${mo}). حجم الكتلة = 256 − ${mo} = <b>${block}</b>. الشبكات الفرعية تبدأ عند 0 و ${block} و ${2 * block}… نقسم ${io} على ${block} فنجد ${Math.floor(io / block)} والباقي ${io % block}، إذن بايت الشبكة = <b>${Math.floor(io / block) * block}</b>.`];
      out.innerHTML = warn + H.tbl([H.th("Résultat", "النتيجة"), H.th("Valeur", "القيمة")], rows) + binv +
        H.sub("Calcul pas à pas", "الحساب خطوة بخطوة") +
        H.steps([
          [`Préfixe /${r.p} → ${r.p} bits à 1 puis ${h} bits à 0 → masque <b>${IP.str(I.m)}</b>.`, `البادئة ‎/${r.p}‎ تعني ${r.p} بت بقيمة 1 ثم ${h} بت بقيمة 0، فالقناع هو <b class="ltr">${IP.str(I.m)}</b>.`],
          [`Bits hôte h = 32 − ${r.p} = ${h}. Adresses = 2<sup>${h}</sup> = ${I.size}. Hôtes utilisables = 2<sup>${h}</sup> − 2 = ${r.p >= 31 ? I.hosts + " (cas particulier)" : I.hosts} (on retire l'adresse réseau et la diffusion).`, `عدد بتات المضيف h = 32 − ${r.p} = ${h}. عدد العناوين = 2<sup>${h}</sup> = ${I.size}. المضيفون الصالحون = 2<sup>${h}</sup> − 2 = ${I.hosts} (نحذف عنوان الشبكة وعنوان البث).`],
          [`Adresse réseau = IP ET masque (bit à bit). ${stepTxt[0]} → <b>${IP.str(I.net)}</b>.`, `عنوان الشبكة = IP AND القناع (بتًّا ببت). ${stepTxt[1]} ← <b class="ltr">${IP.str(I.net)}</b>.`],
          [`Diffusion = adresse réseau avec tous les bits hôte à 1 = réseau + ${I.size} − 1 → <b>${IP.str(I.bc)}</b>.`, `عنوان البث = عنوان الشبكة مع جعل كل بتات المضيف 1 = الشبكة + ${I.size} − 1 ← <b class="ltr">${IP.str(I.bc)}</b>.`],
          [`Plage utilisable : de ${IP.str(I.first)} à ${IP.str(I.last)}.`, `المجال الصالح: من <span class="ltr">${IP.str(I.first)}</span> إلى <span class="ltr">${IP.str(I.last)}</span>.`],
          [`Vérification : ${IP.str(r.ip)} se trouve bien entre ${IP.str(I.net)} et ${IP.str(I.bc)}. ✔`, `التحقق: العنوان <span class="ltr">${IP.str(r.ip)}</span> يقع فعلًا بين عنوان الشبكة وعنوان البث. ✔`]
        ]);
    };
    box.querySelector("button").onclick = go;
    box.querySelectorAll("input").forEach(i => i.addEventListener("keydown", e => { if (e.key === "Enter") go(); }));
    go();
  };

  /* ---------- découpage en sous-réseaux (FLSM) ---------- */
  W.divide = box => {
    const u = "d" + Math.random().toString(36).slice(2, 7);
    box.innerHTML = `<div class="card"><div class="form">${field(u + "b", "Réseau de départ · الشبكة الأصلية", "192.168.1.0/24", "192.168.1.0/24")}
      <label class="f" for="${u}mode">Critère · المعيار<select class="in" id="${u}mode"><option value="h">Hôtes par sous-réseau · عدد المضيفين في كل شبكة</option><option value="s">Nombre de sous-réseaux · عدد الشبكات الفرعية</option></select></label>
      ${field(u + "n", "Valeur · القيمة", "50", "50")}<div><button class="btn" type="button">Découper · قسّم</button></div></div><div class="res"></div></div>`;
    const go = () => {
      const out = box.querySelector(".res");
      const r = IP.read(box.querySelector("#" + u + "b").value, "");
      if (r.err) { out.innerHTML = H.note("bad", r.err[0], r.err[1]); return; }
      const mode = box.querySelector("#" + u + "mode").value, n = parseInt(box.querySelector("#" + u + "n").value, 10);
      if (!(n >= 1)) { out.innerHTML = H.note("bad", "Entrez un nombre entier positif.", "أدخل عددًا صحيحًا موجبًا."); return; }
      const base = IP.info(r.ip, r.p);
      let h, s, np, expl;
      if (mode === "h") {
        h = 2; while (2 ** h - 2 < n) h++;
        np = 32 - h; s = np - r.p;
        if (s < 0) { out.innerHTML = H.note("bad", `Impossible : ${n} hôtes demandent ${h} bits hôte, mais le réseau /${r.p} n'en possède que ${32 - r.p}.`, `غير ممكن: ${n} مضيفًا يحتاجون ${h} بت للمضيف، والشبكة ‎/${r.p}‎ لا تملك إلا ${32 - r.p}.`); return; }
        expl = [[`Il faut au moins ${n} adresses d'hôtes. On cherche le plus petit h tel que 2<sup>h</sup> − 2 ≥ ${n} : 2<sup>${h - 1}</sup> − 2 = ${2 ** (h - 1) - 2} (trop petit), 2<sup>${h}</sup> − 2 = ${2 ** h - 2} ✔ → <b>h = ${h}</b>.`, `نحتاج ${n} عنوانًا على الأقل. نبحث عن أصغر h بحيث 2<sup>h</sup> − 2 ≥ ${n}: ‏2<sup>${h - 1}</sup> − 2 = ${2 ** (h - 1) - 2} (غير كافٍ)، ‏2<sup>${h}</sup> − 2 = ${2 ** h - 2} ✔ إذن <b>h = ${h}</b>.`]];
      } else {
        s = 0; while (2 ** s < n) s++;
        np = r.p + s; h = 32 - np;
        if (np > 30) { out.innerHTML = H.note("bad", `Impossible : ${n} sous-réseaux demandent ${s} bits empruntés, ce qui laisse moins de 2 bits hôte.`, `غير ممكن: ${n} شبكات تحتاج ${s} بت مستعار، ولا يبقى ما يكفي للمضيفين.`); return; }
        expl = [[`Il faut ${n} sous-réseaux. Plus petit s tel que 2<sup>s</sup> ≥ ${n} → <b>s = ${s}</b> bit(s) emprunté(s).`, `نحتاج ${n} شبكات فرعية. أصغر s بحيث 2<sup>s</sup> ≥ ${n} ← <b>s = ${s}</b> بت مستعار.`]];
      }
      expl.push([`Bits empruntés s = ${32 - r.p} − ${h} = <b>${s}</b> → nombre de sous-réseaux = 2<sup>${s}</sup> = <b>${2 ** s}</b>.`, `عدد البتات المستعارة s = ${32 - r.p} − ${h} = <b>${s}</b> ← عدد الشبكات الفرعية = 2<sup>${s}</sup> = <b>${2 ** s}</b>.`]);
      expl.push([`Nouveau préfixe = /${r.p} + ${s} = <b>/${np}</b>, masque <b>${IP.str(IP.mask(np))}</b>. Hôtes par sous-réseau = 2<sup>${h}</sup> − 2 = <b>${2 ** h - 2}</b>. Pas (taille de bloc) = ${2 ** h}.`, `البادئة الجديدة = ‎/${r.p} + ${s} = <b>/${np}</b>، والقناع <b class="ltr">${IP.str(IP.mask(np))}</b>. المضيفون في كل شبكة = 2<sup>${h}</sup> − 2 = <b>${2 ** h - 2}</b>. الخطوة (حجم الكتلة) = ${2 ** h}.`]);
      const total = 2 ** s, rows = [];
      for (let k = 0; k < Math.min(total, 64); k++) {
        const net = (base.net + k * 2 ** h) >>> 0, I = IP.info(net, np);
        rows.push([`${k}`, { v: `${IP.str(net)}/${np}`, c: "mono" }, { v: np >= 31 ? "—" : `${IP.str(I.first)} – ${IP.str(I.last)}`, c: "mono" }, { v: np >= 31 ? "—" : IP.str(I.bc), c: "mono" }]);
      }
      out.innerHTML = H.steps(expl) + H.tbl(["N°", H.th("Sous-réseau", "الشبكة الفرعية"), H.th("Plage d'hôtes", "مجال المضيفين"), H.th("Diffusion", "البث")], rows) + (total > 64 ? `<p class="mono">… ${total - 64} autres sous-réseaux non affichés</p>` : "");
    };
    box.querySelector("button").onclick = go; go();
  };

  /* ---------- deux adresses dans le même réseau ? ---------- */
  W.same = box => {
    const u = "s" + Math.random().toString(36).slice(2, 7);
    box.innerHTML = `<div class="card"><div class="form">${field(u + "a", "IP A", "192.168.1.2", "192.168.1.2")}${field(u + "b", "IP B", "192.168.2.2", "192.168.2.2")}${field(u + "m", "Masque · القناع", "255.255.255.0", "255.255.255.0")}<div><button class="btn" type="button">Comparer · قارن</button></div></div><div class="res"></div></div>`;
    const go = () => {
      const out = box.querySelector(".res");
      const a = IP.read(box.querySelector("#" + u + "a").value, box.querySelector("#" + u + "m").value), b = IP.read(box.querySelector("#" + u + "b").value, box.querySelector("#" + u + "m").value);
      if (a.err || b.err) { out.innerHTML = H.note("bad", (a.err || b.err)[0], (a.err || b.err)[1]); return; }
      const A = IP.info(a.ip, a.p), B = IP.info(b.ip, b.p), same = A.net === B.net;
      out.innerHTML = `<div class="bin">A        ${IP.bin(a.ip)}  ${IP.str(a.ip)}\nB        ${IP.bin(b.ip)}  ${IP.str(b.ip)}\nMasque   ${IP.bin(A.m)}  /${a.p}\nA ET m   ${IP.bin(A.net)}  ${IP.str(A.net)}\nB ET m   ${IP.bin(B.net)}  ${IP.str(B.net)}</div>` +
        (same ? H.note("ok", `<b>Même réseau</b> (${IP.str(A.net)}/${a.p}). Les deux machines communiquent directement : ARP cherche la MAC de la destination elle-même, sans passer par la passerelle.`, `<b>نفس الشبكة</b> (<span class="ltr">${IP.str(A.net)}/${a.p}</span>). يتواصل الجهازان مباشرة: يبحث ARP عن عنوان MAC للوجهة نفسها دون المرور بالبوابة.`)
          : H.note("bad", `<b>Réseaux différents</b> (${IP.str(A.net)} ≠ ${IP.str(B.net)}). Le trafic doit passer par un <b>routeur</b> : chaque machine envoie la trame à sa passerelle par défaut, dont elle obtient la MAC par ARP.`, `<b>شبكتان مختلفتان</b> (<span class="ltr">${IP.str(A.net)} ≠ ${IP.str(B.net)}</span>). يجب أن تمر البيانات عبر <b>موجّه</b>: يرسل كل جهاز الإطار إلى بوابته الافتراضية، ويحصل على عنوان MAC الخاص بها عبر ARP.`));
    };
    box.querySelector("button").onclick = go; go();
  };

  /* ---------- exercices aléatoires ---------- */
  W.practice = box => {
    const u = "p" + Math.random().toString(36).slice(2, 7);
    let cur;
    const KEYS = [["net", "Adresse réseau · عنوان الشبكة"], ["bc", "Diffusion · البث"], ["first", "1re utilisable · أول عنوان"], ["last", "Dernière utilisable · آخر عنوان"], ["hosts", "Nb d'hôtes · عدد المضيفين"], ["mask", "Masque décimal · القناع"]];
    const gen = () => {
      const pool = [8, 16, 20, 22, 24, 25, 26, 26, 27, 27, 28, 28, 29, 30];
      const p = pool[Math.floor(Math.random() * pool.length)];
      const firsts = [10, 172, 192]; const a = firsts[Math.floor(Math.random() * 3)];
      const ip = (((a << 24) >>> 0) + ((a === 192 ? 168 : a === 172 ? 16 + Math.floor(Math.random() * 16) : Math.floor(Math.random() * 256)) << 16) + (Math.floor(Math.random() * 256) << 8) + 1 + Math.floor(Math.random() * 254)) >>> 0;
      cur = IP.info(ip, p);
      box.querySelector(".q").innerHTML = `<b class="mono" style="font-size:20px">${IP.str(ip)} /${p}</b>`;
      KEYS.forEach(([k]) => { const i = box.querySelector("#" + u + k); i.value = ""; i.className = "in"; });
      box.querySelector(".res").innerHTML = "";
    };
    box.innerHTML = `<div class="card"><div class="btn-row"><span class="q"></span><button class="btn ghost" type="button" data-g>Nouvelle adresse · عنوان جديد</button></div><div class="form">${KEYS.map(([k, l]) => field(u + k, l, "")).join("")}</div><div class="btn-row"><button class="btn" type="button" data-c>Vérifier · تحقّق</button><button class="btn ghost" type="button" data-s>Voir la solution · عرض الحل</button></div><div class="res"></div></div>`;
    const sol = () => ({ net: IP.str(cur.net), bc: IP.str(cur.bc), first: IP.str(cur.first), last: IP.str(cur.last), hosts: String(cur.hosts), mask: IP.str(cur.m) });
    box.querySelector("[data-g]").onclick = gen;
    box.querySelector("[data-c]").onclick = () => {
      const s = sol(); let ok = 0;
      KEYS.forEach(([k]) => { const i = box.querySelector("#" + u + k); const good = i.value.trim().replace(/\s/g, "") === s[k]; i.className = "in " + (good ? "good" : "wrong"); if (good) ok++; });
      box.querySelector(".res").innerHTML = `<p class="score">${ok} / ${KEYS.length} ${ok === KEYS.length ? "✔ Parfait · ممتاز" : ""}</p>`;
    };
    box.querySelector("[data-s]").onclick = () => {
      const s = sol();
      box.querySelector(".res").innerHTML = H.tbl(["", ""], KEYS.map(([k, l]) => [l, { v: s[k], c: "mono" }])) + `<div data-widget="calc" data-ip="${IP.str(cur.ip)}" data-mask="/${cur.p}"></div>`;
      App.initWidgets(box);
    };
    gen();
  };

  /* ---------- simulateur Cisco IOS ---------- */
  const GOALS = {
    tp3: { kind: "router", host: "Router", title: ["Objectif TP3 : configurer les deux interfaces du routeur", "هدف TP3: ضبط واجهتي الموجّه"], checks: [
      [d => d.ifs["FastEthernet0/0"].ip === "192.168.1.1" && d.ifs["FastEthernet0/0"].mask === "255.255.255.0", "Fa0/0 = 192.168.1.1 255.255.255.0"],
      [d => !d.ifs["FastEthernet0/0"].shut, "Fa0/0 activée (no shutdown)"],
      [d => d.ifs["FastEthernet1/0"].ip === "192.168.2.1" && d.ifs["FastEthernet1/0"].mask === "255.255.255.0", "Fa1/0 = 192.168.2.1 255.255.255.0"],
      [d => !d.ifs["FastEthernet1/0"].shut, "Fa1/0 activée (no shutdown)"],
      [d => d.shown, "Vérifier avec show running-config (ou show ip interface brief)"]] },
    tp6: { kind: "switch", host: "Switch0", title: ["Objectif TP6 : rendre Switch0 accessible par Telnet", "هدف TP6: جعل Switch0 قابلًا للوصول عبر Telnet"], checks: [
      [d => d.ifs.Vlan1.ip === "192.168.1.10" && d.ifs.Vlan1.mask === "255.255.255.0", "interface vlan1 : ip address 192.168.1.10 255.255.255.0"],
      [d => !d.ifs.Vlan1.shut, "Vlan1 activée (no shutdown)"],
      [d => d.vty.pw && d.vty.login, "line vty 0 15 : password + login"],
      [d => d.enPw || d.enSec, "enable password ou enable secret"],
      [d => d.gw === "192.168.1.254", "ip default-gateway 192.168.1.254"],
      [d => d.shown, "Vérifier avec show running-config"]] },
    free: { kind: "router", host: "Router", title: ["Mode libre (routeur)", "وضع حر (موجّه)"], checks: [] }
  };
  function newDev(goal) {
    const g = GOALS[goal];
    const d = { kind: g.kind, host: g.host, mode: "user", cur: null, ifs: {}, vty: { pw: null, login: false }, enPw: null, enSec: null, gw: null, shown: false };
    if (g.kind === "router") ["FastEthernet0/0", "FastEthernet1/0", "Serial2/0", "Serial3/0", "FastEthernet4/0", "FastEthernet5/0"].forEach(n => d.ifs[n] = { ip: null, mask: null, shut: true });
    else { for (let k = 1; k <= 24; k++) d.ifs["FastEthernet0/" + k] = { ip: null, mask: null, shut: false, l2: true }; d.ifs.Vlan1 = { ip: null, mask: null, shut: true }; }
    return d;
  }
  function ifName(tok, d) {
    const t = tok.replace(/\s+/g, "").toLowerCase();
    let m = t.match(/^f(?:a(?:s(?:t(?:e(?:t(?:h(?:e(?:r(?:n(?:e(?:t)?)?)?)?)?)?)?)?)?)?)?(\d+\/\d+)$/);
    if (m) return "FastEthernet" + m[1];
    m = t.match(/^s(?:e(?:r(?:i(?:a(?:l)?)?)?)?)?(\d+\/\d+)$/); if (m) return "Serial" + m[1];
    m = t.match(/^v(?:l(?:a(?:n)?)?)?(\d+)$/); if (m) return "Vlan" + m[1];
    return null;
  }
  const HASH = pw => pw === "cisco" ? "$1$mERr$hx5rVt7rPNoS4wqbXKX7m0" : "$1$" + btoa(pw).replace(/[^a-zA-Z0-9]/g, "").slice(0, 4).padEnd(4, "x") + "$" + btoa(pw + "usthb").replace(/[^a-zA-Z0-9]/g, "").slice(0, 22);
  function prompt(d) { return d.host + ({ user: ">", priv: "#", conf: "(config)#", if: "(config-if)#", line: "(config-line)#" })[d.mode]; }
  function runCfg(d) {
    const L = ["Building configuration...", "", "Current configuration : 1024 bytes", "!", "version 12.2", "no service timestamps log datetime msec", "no service timestamps debug datetime msec", "no service password-encryption", "!", "hostname " + d.host, "!"];
    if (d.enSec) L.push("enable secret 5 " + HASH(d.enSec));
    if (d.enPw) L.push("enable password " + d.enPw);
    if (d.enSec || d.enPw) L.push("!");
    Object.keys(d.ifs).forEach(n => {
      const i = d.ifs[n];
      if (i.l2 && n !== "FastEthernet0/1" && n !== "FastEthernet0/2" && n !== "FastEthernet0/24") { if (n === "FastEthernet0/3") L.push("interface FastEthernet0/3", "!", " ... (ports 0/4 à 0/23 identiques)", "!"); return; }
      L.push("interface " + n);
      if (!i.l2) L.push(i.ip ? ` ip address ${i.ip} ${i.mask}` : " no ip address");
      if (d.kind === "router" && n.startsWith("Fast")) L.push(" duplex auto", " speed auto");
      if (n.startsWith("Serial") && !i.ip) L.push(" clock rate 2000000");
      if (i.shut && !i.l2) L.push(" shutdown");
      L.push("!");
    });
    if (d.gw) L.push("ip default-gateway " + d.gw, "!");
    if (d.kind === "router") L.push("ip classless", "!");
    L.push("line con 0", "!");
    const vty = r => { L.push("line vty " + r); if (d.vty.pw) L.push(" password " + d.vty.pw); if (d.vty.login) L.push(" login"); };
    vty("0 4"); if (d.kind === "switch") vty("5 15");
    L.push("!", "end");
    return L.join("\n");
  }
  function brief(d) {
    const rows = Object.keys(d.ifs).filter(n => !(d.ifs[n].l2 && !/0\/(1|2)$/.test(n))).map(n => {
      const i = d.ifs[n];
      const st = i.shut ? "administratively down" : (i.l2 ? "up" : "up");
      return n.padEnd(23) + (i.ip || "unassigned").padEnd(16) + (i.ip ? "YES manual " : "YES unset  ") + st.padEnd(22) + (i.shut ? "down" : "up");
    });
    return "Interface              IP-Address      OK? Method Status                Protocol\n" + rows.join("\n") + (d.kind === "switch" ? "\n(… autres ports FastEthernet non affichés)" : "");
  }
  const MODECMDS = {
    user: ["enable", "exit", "ping", "show", "?"], priv: ["configure", "disable", "show", "ping", "clear", "copy", "exit", "?"],
    conf: ["hostname", "interface", "line", "enable", "ip", "no", "exit", "end", "do", "?"], if: ["ip", "no", "shutdown", "description", "interface", "exit", "end", "?"], line: ["password", "login", "exit", "end", "?"]
  };
  const pre = (tok, word, min) => tok && tok.length >= (min || 1) && word.startsWith(tok.toLowerCase());
  function exec(d, raw) {
    const line = raw.trim(); if (!line) return "";
    const tk = line.split(/\s+/), t0 = tk[0].toLowerCase();
    const bad = () => `${" ".repeat(prompt(d).length + 1)}^\n% Invalid input detected at '^' marker.`;
    if (t0 === "?") return "Commandes disponibles dans ce mode · الأوامر المتاحة في هذا الوضع :\n  " + MODECMDS[d.mode].filter(c => c !== "?").join("\n  ");
    if (d.mode !== "user" && d.mode !== "priv" && pre(t0, "end", 2)) { d.mode = "priv"; d.cur = null; return ""; }
    if (pre(t0, "exit", 2)) { if (d.mode === "if" || d.mode === "line") { d.mode = "conf"; d.cur = null; } else if (d.mode === "conf") d.mode = "priv"; else if (d.mode === "priv") d.mode = "user"; else return "[Session fermée — on revient au début · انتهت الجلسة]"; return ""; }
    if ((d.mode === "conf" || d.mode === "if" || d.mode === "line") && t0 === "do") {
      const back = d.mode; d.mode = "priv";
      const r = exec(d, tk.slice(1).join(" "));
      if (d.mode === "priv") d.mode = back;
      return r;
    }
    const show = () => {
      const a = (tk[1] || "").toLowerCase();
      if (pre(a, "running-config", 2) || a === "run") { d.shown = true; return runCfg(d); }
      if (pre(a, "ip", 2) && pre((tk[2] || ""), "interface") && pre((tk[3] || ""), "brief")) { d.shown = true; return brief(d); }
      if (pre(a, "mac-address-table", 4) || (a === "mac" && pre(tk[2] || "", "address-table"))) return d.kind === "switch" ? "          Mac Address Table\n-------------------------------------------\n\nVlan    Mac Address       Type        Ports\n----    -----------       --------    -----\n\n(table vide : aucun trafic n'a encore traversé ce switch simulé · الجدول فارغ: لم يمر أي إطار بعد)" : bad();
      if (pre(a, "arp", 2)) { if (d.kind !== "router") return bad(); const L = ["Protocol  Address          Age (min)  Hardware Addr   Type   Interface"]; let k = 1; Object.keys(d.ifs).forEach(n => { const i = d.ifs[n]; if (i.ip && !i.shut) L.push(`Internet  ${i.ip.padEnd(17)}-   0002.17A0.0${String(k++).padStart(3, "0")}  ARPA   ${n}`); }); return L.join("\n") + "\n(seules les adresses du routeur lui-même apparaissent tant qu'aucun PC n'a communiqué)"; }
      return "% Incomplete command." + (a ? "" : "") ;
    };
    switch (d.mode) {
      case "user":
        if (pre(t0, "enable", 2)) { if (d.enSec || d.enPw) return "Password: (dans ce simulateur le mot de passe est accepté automatiquement)\n" + (d.mode = "priv", ""); d.mode = "priv"; return ""; }
        if (pre(t0, "show", 2)) { const a = (tk[1] || "").toLowerCase(); if (pre(a, "running-config", 2)) return bad(); return show(); }
        if (pre(t0, "ping", 2)) return tk[1] ? `Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${tk[1]}, timeout is 2 seconds:\n(simulateur : pas de réseau réel connecté · لا توجد شبكة حقيقية)` : "% Incomplete command.";
        return bad();
      case "priv":
        if (pre(t0, "configure", 4) || t0 === "conf") { if (tk[1] && pre(tk[1], "terminal")) { d.mode = "conf"; return "Enter configuration commands, one per line.  End with CNTL/Z."; } return tk[1] ? bad() : "Configuring from terminal, memory, or network [terminal]? (tapez : configure terminal)"; }
        if (pre(t0, "disable", 4)) { d.mode = "user"; return ""; }
        if (pre(t0, "show", 2)) return show();
        if (pre(t0, "clear", 3)) { if (d.kind === "switch" && tk[1] && /^mac/i.test(tk[1])) return ""; return bad(); }
        if (pre(t0, "copy", 2)) return "Destination filename [startup-config]?\nBuilding configuration...\n[OK]";
        if (pre(t0, "ping", 2)) return tk[1] ? `Type escape sequence to abort.\nSending 5, 100-byte ICMP Echos to ${tk[1]}, timeout is 2 seconds:\n(simulateur : pas de réseau réel connecté)` : "% Incomplete command.";
        return bad();
      case "conf":
        if (pre(t0, "hostname", 3)) { if (!tk[1]) return "% Incomplete command."; d.host = tk[1]; return ""; }
        if (pre(t0, "interface", 3)) { const n = ifName(tk.slice(1).join(""), d); if (!n || !d.ifs[n]) return bad(); d.cur = n; d.mode = "if"; return ""; }
        if (pre(t0, "line", 2)) { const a = (tk[1] || "").toLowerCase(); if (pre(a, "vty")) { if (tk.length < 4) return "% Incomplete command."; d.mode = "line"; d.cur = "vty"; return ""; } if (pre(a, "console")) { d.mode = "line"; d.cur = "con"; return ""; } return bad(); }
        if (pre(t0, "enable", 2)) { const a = (tk[1] || "").toLowerCase(); if (!tk[2]) return "% Incomplete command."; if (pre(a, "password")) { d.enPw = tk[2]; return ""; } if (pre(a, "secret")) { d.enSec = tk[2]; return ""; } return bad(); }
        if (t0 === "ip" && pre((tk[1] || "").toLowerCase(), "default-gateway", 3)) { if (d.kind !== "switch") return bad(); if (IP.parse(tk[2] || "") == null) return "% Incomplete command."; d.gw = tk[2]; return ""; }
        if (t0 === "no" && /^ip$/i.test(tk[1] || "") && pre((tk[2] || "").toLowerCase(), "default-gateway", 3)) { d.gw = null; return ""; }
        return bad();
      case "if": {
        const i = d.ifs[d.cur];
        if (pre(t0, "interface", 3)) { const n = ifName(tk.slice(1).join(""), d); if (!n || !d.ifs[n]) return bad(); d.cur = n; return ""; }
        if (t0 === "ip" && pre((tk[1] || "").toLowerCase(), "address", 2)) {
          if (i.l2) return "% Ce port de switch est un port de couche 2 : l'adresse IP se met sur interface vlan 1.";
          if (!tk[2] || !tk[3]) return "% Incomplete command.";
          const a = IP.parse(tk[2]), m = IP.parse(tk[3]);
          if (a == null) return bad(); if (m == null || IP.prefixOf(m) == null) return `% Invalid input detected (masque ${tk[3]} invalide).`;
          const I = IP.info(a, IP.prefixOf(m));
          if (I.p <= 30 && (a === I.net || a === I.bc)) return `Bad mask 0x${m.toString(16).toUpperCase()} for address ${tk[2]}`;
          i.ip = tk[2]; i.mask = tk[3]; return "";
        }
        if (t0 === "no" && pre((tk[1] || "").toLowerCase(), "shutdown", 4)) {
          if (!i.shut) return ""; i.shut = false;
          return `%LINK-5-CHANGED: Interface ${d.cur}, changed state to up\n\n%LINEPROTO-5-UPDOWN: Line protocol on Interface ${d.cur}, changed state to up`;
        }
        if (t0 === "no" && /^ip$/i.test(tk[1] || "")) { i.ip = i.mask = null; return ""; }
        if (pre(t0, "shutdown", 4)) { if (i.shut) return ""; i.shut = true; return `%LINK-5-CHANGED: Interface ${d.cur}, changed state to administratively down\n\n%LINEPROTO-5-UPDOWN: Line protocol on Interface ${d.cur}, changed state to down`; }
        if (pre(t0, "description", 4)) return "";
        return bad();
      }
      case "line":
        if (pre(t0, "password", 4)) { if (!tk[1]) return "% Incomplete command."; if (d.cur === "vty") d.vty.pw = tk[1]; return ""; }
        if (t0 === "login") { if (d.cur === "vty") d.vty.login = true; return ""; }
        return bad();
    }
    return bad();
  }
  W.cli = box => {
    const goal = box.dataset.goal || "free";
    let d = newDev(goal);
    const hist = []; let hi = 0;
    box.innerHTML = `<div class="card"><div class="chips"><b>${GOALS[goal].title[0]}</b> · <span lang="ar">${GOALS[goal].title[1]}</span></div>
      ${GOALS[goal].checks.length ? `<ul class="tasks"></ul>` : ""}
      <div class="term-box"><div class="term-out" aria-live="polite"></div><div class="term-in"><span class="pr"></span><input type="text" aria-label="Commande IOS" autocomplete="off" spellcheck="false" autocapitalize="off"></div></div>
      <div class="btn-row"><button class="btn ghost" type="button" data-r>Réinitialiser · إعادة</button><span class="hint" style="font-size:13px;color:var(--muted)">Astuces : « ? » liste les commandes, Tab complète le 1er mot, ↑ rappelle l'historique. Sorties simulées à but pédagogique. · « ? » يعرض الأوامر، Tab يكمل الكلمة، ↑ يعيد الأوامر السابقة. المخرجات محاكاة تعليمية.</span></div></div>`;
    const out = box.querySelector(".term-out"), inp = box.querySelector("input"), pr = box.querySelector(".pr");
    const paint = () => {
      pr.textContent = prompt(d);
      const ul = box.querySelector(".tasks");
      if (ul) ul.innerHTML = GOALS[goal].checks.map(([f, l]) => `<li class="${f(d) ? "ok" : ""}">${esc(l)}</li>`).join("");
    };
    const intro = d.kind === "router" ? "Router-PT simulé — interfaces : FastEthernet0/0, FastEthernet1/0, Serial2/0, Serial3/0, FastEthernet4/0, FastEthernet5/0\n\nPress RETURN to get started!\n\n" : "Switch 2950-24 simulé — ports FastEthernet0/1 à 0/24, interface Vlan1\n\nPress RETURN to get started!\n\n";
    out.textContent = intro;
    paint();
    inp.addEventListener("keydown", e => {
      if (e.key === "Enter") {
        const v = inp.value; inp.value = "";
        const p = prompt(d); let r;
        try { r = exec(d, v); } catch (err) { r = "% Erreur du simulateur"; }
        out.textContent += p + v + "\n" + (r ? r + "\n" : "");
        if (v.trim()) { hist.push(v); hi = hist.length; }
        out.scrollTop = out.scrollHeight; paint();
      } else if (e.key === "ArrowUp") { if (hi > 0) { hi--; inp.value = hist[hi]; } e.preventDefault(); }
      else if (e.key === "ArrowDown") { if (hi < hist.length) { hi++; inp.value = hist[hi] || ""; } e.preventDefault(); }
      else if (e.key === "Tab") {
        e.preventDefault();
        const parts = inp.value.split(" ");
        if (parts.length === 1) { const c = MODECMDS[d.mode].filter(w => w.startsWith(parts[0].toLowerCase())); if (c.length === 1) inp.value = c[0] + " "; }
      }
    });
    box.querySelector(".term-out").addEventListener("click", () => inp.focus());
    box.querySelector("[data-r]").onclick = () => { d = newDev(goal); out.textContent = intro; paint(); inp.focus(); };
  };

  /* ---------- quiz : choisir le bon câble ---------- */
  W.cables = box => {
    const Q = [["PC ↔ PC", "cross"], ["PC ↔ Switch", "straight"], ["PC ↔ Hub", "straight"], ["Switch ↔ Routeur (Fa)", "straight"], ["Switch ↔ Switch", "cross"], ["Switch ↔ Hub", "cross"], ["Hub ↔ Hub", "cross"], ["PC ↔ Routeur (port Ethernet)", "cross"], ["Routeur ↔ Routeur (Ethernet)", "cross"], ["PC (RS232/USB) ↔ Routeur (port Console)", "console"], ["PC ↔ Switch (port Console)", "console"]];
    const opt = `<option value="">— choisir · اختر —</option><option value="straight">Droit · مستقيم</option><option value="cross">Croisé · متقاطع</option><option value="console">Console · كونسول</option>`;
    box.innerHTML = `<div class="card">${H.tbl([H.th("Liaison", "الوصلة"), H.th("Votre choix", "اختيارك"), H.th("Correction", "التصحيح")], Q.map((q, k) => [`<b>${q[0]}</b>`, `<select class="in" id="cab${k}" aria-label="${q[0]}">${opt}</select>`, `<span id="cabr${k}"></span>`]))}<div class="btn-row"><button class="btn" type="button">Corriger · صحّح</button></div><div class="res"></div></div>`;
    box.querySelector("button").onclick = () => {
      let ok = 0;
      Q.forEach((q, k) => {
        const s = box.querySelector("#cab" + k), good = s.value === q[1];
        s.className = "in " + (good ? "good" : "wrong"); if (good) ok++;
        box.querySelector("#cabr" + k).innerHTML = good ? '<span class="okc">✔</span>' : `<span class="err">✘ ${({ straight: "Droit · مستقيم", cross: "Croisé · متقاطع", console: "Console · كونسول" })[q[1]]}</span>`;
      });
      box.querySelector(".res").innerHTML = `<p class="score">${ok} / ${Q.length}</p>` + H.note("info", "Règle à retenir : équipements de <b>catégories différentes</b> (hôte ↔ switch/hub, routeur ↔ switch) → <b>droit</b>. Équipements de <b>même catégorie</b> (PC ↔ PC, switch ↔ switch, switch ↔ hub, PC ↔ routeur, routeur ↔ routeur) → <b>croisé</b>. Configuration par le port Console → câble <b>console</b>.", "القاعدة: جهازان من <b>نوعين مختلفين</b> (مضيف ↔ مبدّل/موزّع، موجّه ↔ مبدّل) ← كابل <b>مستقيم</b>. جهازان من <b>نفس النوع</b> (حاسوب ↔ حاسوب، مبدّل ↔ مبدّل، مبدّل ↔ موزّع، حاسوب ↔ موجّه، موجّه ↔ موجّه) ← كابل <b>متقاطع</b>. الضبط عبر منفذ Console ← كابل <b>كونسول</b>.");
      const sc = App.store.get("scores", {}); sc.cables = Math.max(sc.cables || 0, ok); App.store.set("scores", sc);
    };
  };

  /* ---------- QCM ---------- */
  W.qcm = box => {
    const set = box.dataset.set || "all";
    const list = (window.QCM || []).filter(q => set === "all" || q.tp === set);
    let answered = 0, good = 0;
    box.innerHTML = `<p class="score" id="qcmScore">Score : 0 / ${list.length}</p>` + list.map((q, k) => `<div class="mcq" data-k="${k}"><div class="qa-h"><span class="n">Q${k + 1}</span><span>${q.tag || ""}</span></div>${H.bi(`<b>${q.q[0]}</b>`, `<b>${q.q[1]}</b>`)}<div class="opts">${q.o.map((o, j) => `<button class="opt" type="button" data-j="${j}"><b>${"ABCD"[j]}</b><span class="fr">${o[0]}</span><span class="ar" lang="ar">${o[1]}</span></button>`).join("")}</div><div class="why"></div></div>`).join("");
    box.addEventListener("click", e => {
      const b = e.target.closest(".opt"); if (!b) return;
      const card = b.closest(".mcq"); if (card.dataset.done) return;
      card.dataset.done = 1;
      const q = list[+card.dataset.k], j = +b.dataset.j;
      card.querySelectorAll(".opt").forEach((x, i) => { if (i === q.a) x.classList.add("right"); else if (i === j) x.classList.add("wrong"); });
      answered++; if (j === q.a) good++;
      card.querySelector(".why").innerHTML = H.note(j === q.a ? "ok" : "bad", (j === q.a ? "<b>Correct.</b> " : "<b>Incorrect.</b> ") + q.w[0], (j === q.a ? "<b>صحيح.</b> " : "<b>خطأ.</b> ") + q.w[1]);
      box.querySelector("#qcmScore").textContent = `Score : ${good} / ${answered} répondues sur ${list.length}`;
      if (answered === list.length) { const sc = App.store.get("scores", {}); sc["qcm-" + set] = Math.max(sc["qcm-" + set] || 0, good); App.store.set("scores", sc); }
    });
  };

  /* ---------- générateur de sujet d'examen ---------- */
  W.examgen = box => {
    let S;
    const rnd = n => Math.floor(Math.random() * n);
    const make = () => {
      const type = rnd(3);
      let n1, n2, p;
      if (type === 0) { const x = 1 + rnd(200); n1 = IP.parse(`192.168.${x}.0`); n2 = IP.parse(`192.168.${x + 1 + rnd(40)}.0`); p = 24; }
      else if (type === 1) { const x = rnd(250); n1 = IP.parse(`10.${x}.1.0`); n2 = IP.parse(`10.${x}.2.0`); p = 24; }
      else { const x = 16 + rnd(16), y = rnd(255); p = [26, 27][rnd(2)]; n1 = IP.parse(`172.${x}.${y}.0`); n2 = n1 + 2 ** (32 - p); }
      const A = IP.info(n1, p), B = IP.info(n2, p);
      const hubSide = rnd(2);
      S = { p, A, B, hubSide, gwLast: rnd(2) === 1 };
      S.r1 = S.gwLast ? A.last : A.first; S.r2 = S.gwLast ? B.last : B.first;
      const links = [{ a: "R", b: "S1", c: "straight", pa: "Fa0/0", pb: "Fa0/1" }, { a: "R", b: "S2", c: "straight", pa: "Fa1/0", pb: "Fa0/1" },
        { a: "S1", b: "P1", c: "straight", pa: "Fa0/2" }, { a: "S1", b: hubSide ? "S3" : "HUB", c: "cross", pa: "Fa0/3" },
        { a: hubSide ? "S3" : "HUB", b: "P2", c: "straight" }, { a: "S2", b: "P3", c: "straight", pa: "Fa0/2" }, { a: "S2", b: hubSide ? "HUB" : "S3", c: "cross", pa: "Fa0/3" }, { a: hubSide ? "HUB" : "S3", b: "P4", c: "straight" }];
      S.links = links;
      Topo.def("gen", { w: 860, h: 330, aria: "Topologie générée", zones: [{ x: 10, y: 40, w: 390, h: 280, label: "LAN1" }, { x: 460, y: 40, w: 390, h: 280, label: "LAN2", cls: "z2" }],
        nodes: [{ id: "R", t: "router", x: 430, y: 70, label: "R1" }, { id: "S1", t: "switch", x: 290, y: 150, label: "Switch1" }, { id: "S2", t: "switch", x: 570, y: 150, label: "Switch2" },
          { id: hubSide ? "S3" : "HUB", t: hubSide ? "switch" : "hub", x: 110, y: 220, label: hubSide ? "Switch3" : "Hub1" }, { id: hubSide ? "HUB" : "S3", t: hubSide ? "hub" : "switch", x: 750, y: 220, label: hubSide ? "Hub1" : "Switch3" },
          { id: "P1", t: "pc", x: 300, y: 270, label: "PC1" }, { id: "P2", t: "pc", x: 90, y: 290, label: "PC2" }, { id: "P3", t: "pc", x: 560, y: 270, label: "PC3" }, { id: "P4", t: "pc", x: 770, y: 290, label: "PC4" }], links });
      const nm = { R: "R1", S1: "Switch1", S2: "Switch2", S3: "Switch3", HUB: "Hub1", P1: "PC1", P2: "PC2", P3: "PC3", P4: "PC4" };
      const sel = k => `<select class="in" id="eg-c${k}"><option value="">—</option><option value="straight">Droit</option><option value="cross">Croisé</option><option value="console">Console</option></select>`;
      box.querySelector(".eg-body").innerHTML = `<div class="topo" data-widget="topo" data-topo="gen"></div>
        ${H.note("info", `<b>Énoncé.</b> LAN1 utilise le réseau <b class="mono">${IP.str(A.net)}/${p}</b> et LAN2 le réseau <b class="mono">${IP.str(B.net)}/${p}</b>. Le routeur prend la <b>${S.gwLast ? "dernière" : "première"}</b> adresse utilisable de chaque réseau.`, `<b>نص التمرين.</b> تستعمل LAN1 الشبكة <b class="mono ltr">${IP.str(A.net)}/${p}</b> وتستعمل LAN2 الشبكة <b class="mono ltr">${IP.str(B.net)}/${p}</b>. يأخذ الموجّه <b>${S.gwLast ? "آخر" : "أول"}</b> عنوان صالح في كل شبكة.`)}
        ${H.sub("1. Choisir les câbles", "1. اختيار الكابلات")}${H.tbl([H.th("Liaison", "الوصلة"), H.th("Câble", "الكابل")], links.map((l, k) => [`${nm[l.a]} ↔ ${nm[l.b]}`, sel(k)]))}
        ${H.sub("2. Plan d'adressage", "2. مخطط العنونة")}<div class="form">${field("eg-mask", "Masque décimal · القناع", "")}${field("eg-bc1", "Diffusion LAN1 · بث LAN1", "")}${field("eg-r1", "IP de R1 Fa0/0", "")}${field("eg-r2", "IP de R1 Fa1/0", "")}${field("eg-gw4", "Passerelle de PC4 · بوابة PC4", "")}${field("eg-pc2", "Une IP valide pour PC2 · عنوان صالح لـ PC2", "")}${field("eg-pc3", "Une IP valide pour PC3 · عنوان صالح لـ PC3", "")}</div>
        ${H.sub("3. Commandes du routeur (Fa0/0 et Fa1/0)", "3. أوامر الموجّه")}<label class="f" for="eg-cmd">Tapez la configuration complète depuis Router> · اكتب الإعداد الكامل<textarea class="in" id="eg-cmd" placeholder="enable&#10;configure terminal&#10;interface fa0/0&#10;..."></textarea></label>
        <div class="btn-row"><button class="btn" type="button" data-check>Corriger · صحّح</button><button class="btn ghost" type="button" data-sol>Voir le corrigé · عرض الحل</button></div><div class="eg-res"></div>`;
      App.initWidgets(box);
    };
    const inNet = (v, I, excl) => { const x = IP.parse(v); return x != null && x >= I.first && x <= I.last && !excl.includes(x); };
    const check = () => {
      let ok = 0, tot = 0; const mark = (id, good) => { tot++; if (good) ok++; const e = box.querySelector("#" + id); e.className = "in " + (good ? "good" : "wrong"); };
      S.links.forEach((l, k) => mark("eg-c" + k, box.querySelector("#eg-c" + k).value === l.c));
      const v = id => box.querySelector("#" + id).value.trim();
      mark("eg-mask", v("eg-mask") === IP.str(IP.mask(S.p)));
      mark("eg-bc1", v("eg-bc1") === IP.str(S.A.bc));
      mark("eg-r1", v("eg-r1") === IP.str(S.r1)); mark("eg-r2", v("eg-r2") === IP.str(S.r2));
      mark("eg-gw4", v("eg-gw4") === IP.str(S.r2));
      mark("eg-pc2", inNet(v("eg-pc2"), S.A, [S.r1])); mark("eg-pc3", inNet(v("eg-pc3"), S.B, [S.r2]));
      const c = box.querySelector("#eg-cmd").value.toLowerCase().replace(/[ \t]+/g, " ");
      const m = IP.str(IP.mask(S.p));
      const need = [[/(^|\n)\s*en(a(b(le?)?)?)?\s*(\n|$)/, "enable"], [/conf(igure)? t(erminal)?/, "configure terminal"], [/int(erface)? ?f(a(stethernet)?)? ?0\/0/, "interface fa0/0"], [new RegExp("ip add(ress)? " + IP.str(S.r1).replace(/\./g, "\\.") + " " + m.replace(/\./g, "\\.")), `ip address ${IP.str(S.r1)} ${m}`], [/int(erface)? ?f(a(stethernet)?)? ?1\/0/, "interface fa1/0"], [new RegExp("ip add(ress)? " + IP.str(S.r2).replace(/\./g, "\\.") + " " + m.replace(/\./g, "\\.")), `ip address ${IP.str(S.r2)} ${m}`], [/no shut/, "no shutdown"]];
      const miss = need.filter(([re]) => !re.test(c)).map(x => x[1]);
      const nshut = (c.match(/no shut/g) || []).length;
      if (nshut < 2) miss.push("no shutdown (une fois par interface · مرة لكل واجهة)");
      tot++; if (!miss.length) ok++;
      box.querySelector(".eg-res").innerHTML = `<p class="score">${ok} / ${tot}</p>` + (miss.length ? H.note("bad", "Commandes manquantes ou incorrectes : <span class='mono'>" + miss.map(esc).join(" · ") + "</span>", "أوامر ناقصة أو خاطئة: <span class='mono ltr'>" + miss.map(esc).join(" · ") + "</span>") : H.note("ok", "Configuration du routeur complète.", "إعداد الموجّه كامل."));
    };
    const sol = () => {
      const m = IP.str(IP.mask(S.p));
      box.querySelector(".eg-res").innerHTML = H.tbl([H.th("Liaison", "الوصلة"), H.th("Câble", "الكابل")], S.links.map(l => [`${l.a} ↔ ${l.b}`, l.c === "cross" ? "Croisé · متقاطع (même catégorie)" : "Droit · مستقيم (catégories différentes)"])) +
        H.tbl(["", ""], [["Masque", `<span class="mono">${m} (/${S.p})</span>`], ["LAN1", `<span class="mono">${IP.str(S.A.net)} → ${IP.str(S.A.first)} … ${IP.str(S.A.last)}, diffusion ${IP.str(S.A.bc)}</span>`], ["LAN2", `<span class="mono">${IP.str(S.B.net)} → ${IP.str(S.B.first)} … ${IP.str(S.B.last)}, diffusion ${IP.str(S.B.bc)}</span>`], ["R1 Fa0/0", `<span class="mono">${IP.str(S.r1)}</span> = passerelle de PC1, PC2`], ["R1 Fa1/0", `<span class="mono">${IP.str(S.r2)}</span> = passerelle de PC3, PC4`]]) +
        H.code(`Router>enable\nRouter#configure terminal\nRouter(config)#interface fastethernet 0/0\nRouter(config-if)#ip address ${IP.str(S.r1)} ${m}\nRouter(config-if)#no shutdown\nRouter(config-if)#exit\nRouter(config)#interface fastethernet 1/0\nRouter(config-if)#ip address ${IP.str(S.r2)} ${m}\nRouter(config-if)#no shutdown\nRouter(config-if)#end\nRouter#show running-config`, "Corrigé — configuration de R1");
    };
    box.innerHTML = `<div class="card"><div class="btn-row"><button class="btn" type="button" data-new>Générer un nouveau sujet · توليد تمرين جديد</button></div><div class="eg-body"></div></div>`;
    box.querySelector("[data-new]").onclick = make;
    box.addEventListener("click", e => { if (e.target.closest("[data-check]")) check(); if (e.target.closest("[data-sol]")) sol(); });
    make();
  };

  /* ---------- bibliothèque de commandes ---------- */
  W.cmdlib = box => {
    const C = window.COMMANDS || [];
    const cats = [...new Set(C.map(c => c.cat))];
    box.innerHTML = `<div class="form"><label class="f" for="cmdq">Rechercher une commande · ابحث عن أمر<input class="in" id="cmdq" placeholder="ex. vty, arp, shutdown…"></label><label class="f" for="cmdc">Catégorie · الفئة<select class="in" id="cmdc"><option value="">Toutes · الكل</option>${cats.map(c => `<option>${c}</option>`).join("")}</select></label></div><div class="cmd-list"></div>`;
    const draw = () => {
      const q = box.querySelector("#cmdq").value.toLowerCase(), c = box.querySelector("#cmdc").value;
      const L = C.filter(x => (!c || x.cat === c) && (!q || JSON.stringify(x).toLowerCase().includes(q)));
      box.querySelector(".cmd-list").innerHTML = L.length ? L.map(x => `<div class="qa"><div class="qa-h"><span class="n">${esc(x.cat)}</span><span>Mode : ${esc(x.mode)}</span>${x.src ? `<span>${x.src}</span>` : ""}</div><div style="padding:8px 14px">${H.code(x.ex || x.syn, x.syn, { copy: x.syn.replace(/<[^>]+>/g, "") })}${H.bi(`<b>But :</b> ${x.fr}${x.res ? `<br><b>Résultat :</b> ${x.res[0]}` : ""}${x.err ? `<br><b>Erreur fréquente :</b> ${x.err[0]}` : ""}${x.rel ? `<br><b>Liées :</b> <span class="mono">${x.rel}</span>` : ""}`, `<b>الهدف:</b> ${x.ar}${x.res ? `<br><b>النتيجة:</b> ${x.res[1]}` : ""}${x.err ? `<br><b>خطأ شائع:</b> ${x.err[1]}` : ""}`)}${x.out ? H.out(x.out) : ""}</div></div>`).join("") : `<p>Aucune commande trouvée · لا يوجد أمر مطابق</p>`;
    };
    box.querySelector("#cmdq").addEventListener("input", draw); box.querySelector("#cmdc").addEventListener("change", draw); draw();
  };

  /* ---------- glossaire ---------- */
  W.glossary = box => {
    const G = (window.GLOSSARY || []).slice().sort((a, b) => a[0].localeCompare(b[0], "fr"));
    box.innerHTML = `<label class="f" for="glq">Filtrer · تصفية<input class="in" id="glq" placeholder="ex. passerelle, بوابة, MAC…"></label><div class="gl"></div>`;
    const draw = () => {
      const q = box.querySelector("#glq").value.toLowerCase();
      const L = G.filter(g => !q || g.join(" ").toLowerCase().includes(q));
      box.querySelector(".gl").innerHTML = H.tbl([H.th("Terme", "المصطلح"), H.th("Définition (FR)", "التعريف"), H.th("الشرح بالعربية", "Arabe")], L.map(g => [`<b>${g[0]}</b><span class="ar">${g[1]}</span>`, g[2], `<div dir="rtl" lang="ar" style="font-family:var(--font-ar)">${g[3]}</div>`]));
    };
    box.querySelector("#glq").addEventListener("input", draw); draw();
  };
})();
