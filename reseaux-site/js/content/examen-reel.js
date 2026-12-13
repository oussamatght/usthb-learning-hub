/* examen-reel.js — Test de TP Réseaux (L3 ACAD, 45 min, /10), session 2026 : corrigé détaillé.
   Énoncé recopié à partir de photos du sujet ; le corrigé n'est PAS un corrigé officiel. */
(function () {
  const { bi, sec, sub, note, tbl, th, code, out } = H;
  // question + barème + réponse cachée
  const Q = (n, pts, fr, ar, body) => `<div class="qa" id="q-REEL-${n.replace(/\./g, "-")}"><div class="qa-h"><span class="n">${n}</span><span>${pts} pt</span>${H.chip("reel")}</div>
    <div class="qa-q">${bi(fr, ar)}</div>
    <div class="reveal"><button class="btn ghost" type="button" data-reveal>Afficher la réponse · إظهار الجواب</button></div><div class="qa-a" hidden>${body}</div></div>`;
  const why = (fr, ar) => note("info", "<b>Pourquoi ?</b> " + fr, "<b>لماذا؟</b> " + ar);
  const trap = (fr, ar) => note("warn", "<b>Piège :</b> " + fr, "<b>فخ:</b> " + ar);

  const TOPO = `
              LAN 1 (SR 3)                                    LAN 2 (SR 6)

  PC0 ──┐                                                                        PC3
        │                                                                         │ Fa0/1
      Hub0 ──── Fa0/4 [Switch0] Fa0/1 ──── Fa0/0 [Router1] Fa0/1 ──── Fa0/1 [Switch1] Fa0/3 ──── Fa0/3 [Switch2]
        │                                                                  │ Fa0/2
  PC1 ──┘                                                                 PC2`;

  App.page({
    id: "examen-reel", group: "exam", nav: "Examen TP 2026 — corrigé", navAr: "امتحان 2026 — التصحيح", eyebrow: "Examen · sujet réel",
    title: "Test de TP Réseaux 2026 : corrigé détaillé", titleAr: "اختبار الأعمال التطبيقية للشبكات 2026: التصحيح المفصل",
    body: () =>
      sec("reel-intro", "Le sujet", "الموضوع",
        H.chips("reel") +
        note("warn", "L'énoncé vient de photos du sujet (L3 ACAD, 45 min, noté sur 10, documents interdits). Le corrigé est rédigé pour ce site : <b>ce n'est pas le corrigé officiel</b>. Essayez chaque question avant d'afficher la réponse.", "نص الأسئلة مأخوذ من صور ورقة الامتحان (L3 ACAD، ‏45 دقيقة، على 10، بدون وثائق). التصحيح كُتب لهذا الموقع: <b>ليس التصحيح الرسمي</b>. حاول كل سؤال قبل إظهار الجواب.") +
        tbl([th("Exercice", "التمرين"), th("Thème", "الموضوع"), "Pts"], [
          ["1", "Câbles, T568B, fibre · الكوابل والألياف", "1,5"],
          ["2", "Sous-réseaux · الشبكات الفرعية", "2,5"],
          ["3", "Configuration du routeur, passerelle · ضبط الموجّه والبوابة", "2"],
          ["4", "Tables MAC, ARP, hub et switch · جداول MAC و ARP", "4"]]) +
        out(TOPO, "Topologie (redessinée) · المخطط")) +

      /* ================= Exercice 1 ================= */
      sec("reel-ex1", "Exercice 1 — Câblage (1,5 pt)", "التمرين 1 — الكوابل (1.5 نقطة)",
        Q("1.1", "0,5", "Complétez le tableau : type de câble (droit, croisé ou console) et normes / ports, pour PC0↔Hub0, Hub0↔Switch0, Router1↔Switch1, Switch1↔Switch2.", "أكمل الجدول: نوع الكابل (مستقيم، متقاطع أو console) والمعايير / المنافذ.",
          tbl([th("Liaison", "الرابط"), th("Câble", "الكابل"), th("Normes", "المعيار"), th("Ports", "المنافذ")], [
            ["PC0 ↔ Hub0", "<b>Droit</b> · مستقيم", "T568B — T568B", "carte réseau (Fa) ↔ port du hub"],
            ["Hub0 ↔ Switch0", "<b>Croisé</b> · متقاطع", "T568A — T568B", "port du hub ↔ Fa0/4"],
            ["Router1 ↔ Switch1", "<b>Droit</b> · مستقيم", "T568B — T568B", "Fa0/1 ↔ Fa0/1"],
            ["Switch1 ↔ Switch2", "<b>Croisé</b> · متقاطع", "T568A — T568B", "Fa0/3 ↔ Fa0/3"]]) +
          why("Deux familles : <b>{PC, routeur}</b> émettent sur les broches 1-2 ; <b>{switch, hub}</b> émettent sur 3-6. Familles différentes → les paires se correspondent déjà → câble <b>droit</b>. Même famille → il faut croiser 1-2 avec 3-6 → câble <b>croisé</b>. Le câble console ne sert qu'à configurer un équipement depuis un PC (aucune liaison du tableau).", "عائلتان: <b>{PC، الموجّه}</b> يرسلان على السلكين 1-2، و<b>{المبدّل، الموزّع}</b> على 3-6. عائلتان مختلفتان ← كابل <b>مستقيم</b>. نفس العائلة ← يجب عكس 1-2 مع 3-6 ← كابل <b>متقاطع</b>. كابل console يُستعمل فقط لضبط الجهاز من حاسوب.")) +

        Q("1.2", "0,5", "Un câble est monté en T568B des deux côtés : quel type, et sur quelle liaison du schéma ? Donnez l'ordre des 8 couleurs T568B.", "كابل مركّب بمعيار T568B من الطرفين: ما نوعه وأين يُستعمل في المخطط؟ اذكر ترتيب الألوان الثمانية.",
          bi("<p><b>Type : droit.</b> Exemple : PC0 ↔ Hub0 (ou PC2 ↔ Switch1, PC3 ↔ Switch2, Switch0 ↔ Router1).</p>", "<p><b>النوع: مستقيم.</b> مثال: PC0 ↔ Hub0 (أو PC2 ↔ Switch1، أو Switch0 ↔ Router1).</p>") +
          tbl(["1", "2", "3", "4", "5", "6", "7", "8"], [["Blanc-orange<br>أبيض-برتقالي", "Orange<br>برتقالي", "Blanc-vert<br>أبيض-أخضر", "Bleu<br>أزرق", "Blanc-bleu<br>أبيض-أزرق", "Vert<br>أخضر", "Blanc-marron<br>أبيض-بني", "Marron<br>بني"]]) +
          why("Même norme aux deux bouts = chaque broche reste sur le même numéro. Pour la mémoire : orange, vert (coupé en deux par la paire bleue : 3 à gauche, 6 à droite), bleu, marron.", "نفس المعيار في الطرفين = كل سلك يبقى في نفس الرقم. للحفظ: برتقالي، ثم الأخضر (تقطعه زوج الأزرق: 3 و 6)، ثم البني.")) +

        Q("1.3", "0,5", "Pourquoi les fils sont-ils torsadés ? Longueur maximale conseillée ? Deux différences entre fibre monomode et multimode.", "لماذا الأسلاك مجدولة؟ ما الطول الأقصى؟ اذكر فرقين بين الألياف أحادية النمط ومتعددة الأنماط.",
          bi("<p><b>Torsadage :</b> il réduit les <b>interférences électromagnétiques</b> et la <b>diaphonie</b> (le signal d'une paire qui se mélange à la paire voisine). Les deux fils d'une paire reçoivent le même parasite, et le récepteur fait la différence : le parasite s'annule.</p><p><b>Longueur maximale : 100 m.</b></p>", "<p><b>الجدل:</b> يقلل <b>التشويش الكهرومغناطيسي</b> و<b>التداخل بين الأزواج (diaphonie)</b>. السلكان يتلقيان نفس التشويش، والمستقبِل يأخذ الفرق فيلغى التشويش.</p><p><b>الطول الأقصى: 100 متر.</b></p>") +
          tbl(["", "Monomode · أحادي النمط", "Multimode · متعدد الأنماط"], [
            ["Cœur · القلب", "très fin, ≈ 9 µm", "plus gros, 50 ou 62,5 µm"],
            ["Source · المصدر", "laser", "LED (ou VCSEL)"],
            ["Distance · المسافة", "dizaines de km", "quelques centaines de m à 2 km"],
            ["Coût · التكلفة", "plus cher (émetteurs)", "moins cher"]]) +
          note("", "Deux différences suffisent : par exemple le diamètre du cœur et la distance.", "يكفي فرقان: مثلًا قطر القلب والمسافة."))) +

      /* ================= Exercice 2 ================= */
      sec("reel-ex2", "Exercice 2 — Sous-réseaux (2,5 pt)", "التمرين 2 — الشبكات الفرعية (2.5 نقطة)",
        note("", "Réseau <b>192.168.200.0/24</b>, sous-réseaux de même taille : <b>au moins 10 sous-réseaux</b> et <b>au moins 10 PC</b> par sous-réseau.", "الشبكة <b>192.168.200.0/24</b> تُقسّم إلى شبكات متساوية: <b>10 شبكات على الأقل</b> و<b>10 أجهزة على الأقل</b> في كل شبكة.") +
        Q("2.1", "0,75", "Calculez : bits SR, masque, nombre total de SR, nombre maximal de PC par SR. Justifiez.", "احسب: بتات الشبكة الفرعية، القناع، العدد الكلي للشبكات، أقصى عدد أجهزة. برّر.",
          tbl([th("Bits SR", "البتات"), th("Masque", "القناع"), th("Total SR", "عدد الشبكات"), th("Max PC/SR", "أقصى الأجهزة")], [["<b>4</b>", "<b>255.255.255.240 (/28)</b>", "<b>16</b>", "<b>14</b>"]]) +
          H.steps([
            ["Sous-réseaux : 2³ = 8 &lt; 10, insuffisant. 2⁴ = <b>16 ≥ 10</b> → on emprunte <b>4 bits</b>.", "الشبكات: ‏2³ = 8 أقل من 10. ‏2⁴ = <b>16 ≥ 10</b> ← نستعير <b>4 بتات</b>."],
            ["Il reste 8 − 4 = 4 bits d'hôtes : 2⁴ − 2 = <b>14 ≥ 10</b> ✔ (on enlève l'adresse réseau et la diffusion).", "يبقى 4 بتات للأجهزة: ‏2⁴ − 2 = <b>14 ≥ 10</b> ✔ (ننقص عنوان الشبكة وعنوان البث)."],
            ["Masque : /24 + 4 = /28 → dernier octet 11110000 = 240.", "القناع: ‎/24 + 4 = ‎/28 ← البايت الأخير 11110000 = 240."],
            ["Pas (taille d'un bloc) : 256 − 240 = <b>16</b>. Les sous-réseaux commencent à .0, .16, .32, .48…", "الخطوة: ‏256 − 240 = <b>16</b>. الشبكات تبدأ من ‎.0 و‎.16 و‎.32 و‎.48…"]])) +

        Q("2.2", "1,25", "SR 3 pour LAN 1, SR 6 pour LAN 2. Router1 prend la première adresse utilisable ; PC0 et PC2 la dernière ; PC1 la deuxième de LAN 1 ; PC3 l'avant-dernière de LAN 2. Complétez le tableau.", "‏SR 3 للشبكة 1 و SR 6 للشبكة 2. الموجّه يأخذ أول عنوان، PC0 و PC2 الأخير، PC1 الثاني في LAN 1، PC3 ما قبل الأخير في LAN 2. أكمل الجدول.",
          bi("<p>SR n commence à n × 16. SR 3 = <b>.48</b> (hôtes .49 à .62, diffusion .63). SR 6 = <b>.96</b> (hôtes .97 à .110, diffusion .111).</p>", "<p>الشبكة رقم n تبدأ من n × 16. ‏SR 3 = <b>‎.48</b> (الأجهزة ‎.49–.62، البث ‎.63). ‏SR 6 = <b>‎.96</b> (الأجهزة ‎.97–.110، البث ‎.111).</p>") +
          tbl([th("Équipement", "الجهاز"), th("Adresse IP / réseau", "العنوان"), th("Masque", "القناع"), th("Passerelle", "البوابة")], [
            ["<b>LAN 1 (SR 3)</b>", "<b>192.168.200.48</b>", "255.255.255.240", "—"],
            ["PC0 (dernière)", "192.168.200.62", "255.255.255.240", "192.168.200.49"],
            ["PC1 (deuxième)", "192.168.200.50", "255.255.255.240", "192.168.200.49"],
            ["<b>LAN 2 (SR 6)</b>", "<b>192.168.200.96</b>", "255.255.255.240", "—"],
            ["PC2 (dernière)", "192.168.200.110", "255.255.255.240", "192.168.200.97"],
            ["PC3 (avant-dernière)", "192.168.200.109", "255.255.255.240", "192.168.200.97"],
            ["Router1 Fa0/0", "192.168.200.49", "255.255.255.240", "—"],
            ["Router1 Fa0/1", "192.168.200.97", "255.255.255.240", "—"]]) +
          why("La passerelle d'un PC est l'adresse de l'interface du routeur <b>dans son propre LAN</b>. Le routeur n'a pas de passerelle ici.", "بوابة الحاسوب هي عنوان واجهة الموجّه <b>في نفس شبكته</b>. الموجّه لا يحتاج بوابة هنا.")) +

        Q("2.3", "0,5", "Pourquoi ne peut-on pas attribuer 192.168.200.96/28 et 192.168.200.111/28 à un nouveau PC de LAN 2 ?", "لماذا لا يمكن إعطاء 192.168.200.96/28 و 192.168.200.111/28 لحاسوب جديد في LAN 2؟",
          bi("<p><b>.96</b> est l'<b>adresse réseau</b> de SR 6 (tous les bits d'hôte à 0) : elle désigne le réseau lui-même. <b>.111</b> est l'<b>adresse de diffusion</b> (tous les bits d'hôte à 1) : elle vise toutes les machines à la fois. Ni l'une ni l'autre ne peut être donnée à une machine.</p>", "<p><b>‎.96</b> هو <b>عنوان الشبكة</b> (كل بتات الجهاز 0): يدل على الشبكة نفسها. <b>‎.111</b> هو <b>عنوان البث</b> (كل بتات الجهاز 1): يخاطب كل الأجهزة. لا يمكن إعطاء أي منهما لجهاز.</p>") +
          code("96  = 0110 0000   → bits d'hôte 0000 : adresse RÉSEAU\n111 = 0110 1111   → bits d'hôte 1111 : adresse de DIFFUSION", "Vérification en binaire · التحقق بالثنائي", { raw: true }) +
          note("", "Sur la photo du sujet la seconde adresse semble écrite « 192.<b>169</b>.200.111 ». Si c'est bien 169, elle n'appartient même pas au réseau 192.168.200.0.", "في صورة الورقة يبدو العنوان الثاني «192.<b>169</b>.200.111». إن كان فعلًا 169 فهو ليس حتى من الشبكة 192.168.200.0."))) +

      /* ================= Exercice 3 ================= */
      sec("reel-ex3", "Exercice 3 — Routeur et passerelle (2 pt)", "التمرين 3 — الموجّه والبوابة (2 نقطة)",
        code("interface FastEthernet0/0\n ip address 192.168.200.48 255.255.255.240\n shutdown\n!\ninterface FastEthernet0/1\n ip address 192.168.200.87 255.255.255.192", "Extrait observé sur Router1 (faux) · الإعداد الخاطئ", { raw: true }) +
        Q("3.1.a", "0,25", "Commande Cisco qui affiche le résumé des interfaces (IP et état up/down).", "الأمر الذي يعرض ملخص الواجهات (العنوان والحالة).",
          code("Router# show ip interface brief")) +
        Q("3.1.b", "0,5", "Trouvez les 3 erreurs de l'extrait.", "جد الأخطاء الثلاثة.",
          tbl([th("Erreur", "الخطأ"), th("Explication", "الشرح"), th("Correction", "التصحيح")], [
            ["1. Fa0/0 : <b>.48</b>", "c'est l'adresse réseau de SR 3 · عنوان الشبكة", "192.168.200.49"],
            ["2. Fa0/0 : <b>shutdown</b>", "l'interface est désactivée · الواجهة مطفأة", "no shutdown"],
            ["3. Fa0/1 : <b>.87 /26</b>", "adresse et masque faux : .87 /26 n'est pas la première adresse de SR 6 · عنوان وقناع خاطئان", "192.168.200.97 255.255.255.240"]]) +
          note("", "Les chiffres de l'extrait sont peu nets sur la photo. Quelle que soit leur valeur exacte, les commandes de la question c) donnent la bonne configuration.", "أرقام الإعداد غير واضحة في الصورة. مهما كانت قيمتها الدقيقة، أوامر السؤال c تعطي الإعداد الصحيح.")) +
        Q("3.1.c", "0,5", "Écrivez toutes les commandes (à partir de Router>) pour corriger Fa0/0 et Fa0/1, puis sauvegarder.", "اكتب كل الأوامر (ابتداءً من Router>) لتصحيح الواجهتين ثم الحفظ.",
          code(`Router> enable
Router# configure terminal
Router(config)# interface FastEthernet0/0
Router(config-if)# ip address 192.168.200.49 255.255.255.240
Router(config-if)# no shutdown
Router(config-if)# exit
Router(config)# interface FastEthernet0/1
Router(config-if)# ip address 192.168.200.97 255.255.255.240
Router(config-if)# no shutdown
Router(config-if)# end
Router# copy running-config startup-config`, "Corrigé · التصحيح") +
          why("<code>enable</code> ouvre le mode privilégié, <code>configure terminal</code> le mode de configuration, <code>interface …</code> choisit l'interface. Les interfaces d'un routeur sont éteintes par défaut : d'où <code>no shutdown</code>. La sauvegarde copie la configuration de la RAM vers la NVRAM (sinon elle est perdue au redémarrage). <code>write memory</code> est aussi accepté.", "‏<code>enable</code> للوضع المميز، <code>configure terminal</code> لوضع الضبط، <code>interface</code> لاختيار الواجهة. واجهات الموجّه مطفأة افتراضيًا لذلك <code>no shutdown</code>. الحفظ ينسخ الإعداد من RAM إلى NVRAM وإلا ضاع عند إعادة التشغيل.")) +
        Q("3.2", "0,75", "On met par erreur la passerelle 192.168.200.49 sur PC2. Le ping PC2 → PC3 réussit-il ? Et PC2 → PC0 ? Justifiez.", "وُضعت خطأً البوابة 192.168.200.49 في PC2. هل ينجح ping من PC2 إلى PC3؟ وإلى PC0؟ برّر.",
          tbl([th("Ping", "الاختبار"), th("Résultat", "النتيجة"), th("Raison", "السبب")], [
            ["PC2 → PC3 (.109)", "<b>✔ réussit</b> · ينجح", "même sous-réseau (.96/28) : PC2 envoie directement, la passerelle n'est pas utilisée · نفس الشبكة، لا حاجة للبوابة"],
            ["PC2 → PC0 (.62)", "<b>✘ échoue</b> · يفشل", "autre sous-réseau : PC2 doit passer par la passerelle, or .49 appartient à LAN 1 et n'est pas joignable directement depuis LAN 2 · البوابة ليست في شبكة PC2"]]) +
          why("Une passerelle doit être dans le <b>même sous-réseau</b> que le PC. La bonne valeur est 192.168.200.97.", "البوابة يجب أن تكون في <b>نفس الشبكة الفرعية</b> للحاسوب. القيمة الصحيحة 192.168.200.97."))) +

      /* ================= Exercice 4 ================= */
      sec("reel-ex4", "Exercice 4 — MAC, ARP, hub et switch (4 pt)", "التمرين 4 — MAC و ARP والموزّع والمبدّل (4 نقاط)",
        note("", "Tables MAC et ARP <b>vides</b>. Étape 1 : ping <b>PC2 → PC1</b> (PC3 n'envoie rien). Étape 2 : ping <b>PC0 → PC1</b>.", "كل الجداول <b>فارغة</b>. المرحلة 1: ‏ping من <b>PC2 إلى PC1</b> (PC3 لا يرسل شيئًا). المرحلة 2: من <b>PC0 إلى PC1</b>.") +
        H.xp("Comprendre l'étape 1, message par message", "فهم المرحلة 1 رسالة برسالة", H.steps([
          ["PC1 est dans un autre réseau → PC2 cherche la MAC de sa <b>passerelle</b> : requête ARP en diffusion « qui a 192.168.200.97 ? ». Switch1 apprend <b>MAC_PC2 sur Fa0/2</b> et inonde Fa0/1 (routeur) et Fa0/3 (Switch2 → PC3).", "‏PC1 في شبكة أخرى ← PC2 يبحث عن MAC <b>البوابة</b>: طلب ARP بث. ‏Switch1 يتعلم <b>MAC_PC2 على Fa0/2</b> ويغمر Fa0/1 و Fa0/3."],
          ["Seul Router1 répond (unicast) « .97 = MAC_Fa0/1 ». Switch1 apprend <b>MAC_Fa0/1 sur Fa0/1</b> et envoie la réponse seulement vers Fa0/2.", "الموجّه وحده يرد. ‏Switch1 يتعلم <b>MAC_Fa0/1 على Fa0/1</b> ويرسل الرد إلى Fa0/2 فقط."],
          ["PC2 envoie l'ICMP Echo Request à MAC_Fa0/1. Le routeur doit maintenant livrer à PC1 : il diffuse une requête ARP sur LAN 1 « qui a .50 ? ». Switch0 apprend <b>MAC_Fa0/0 sur Fa0/1</b> et inonde vers le hub, qui répète à PC0 et PC1.", "‏PC2 يرسل ICMP إلى الموجّه. الموجّه يرسل طلب ARP في LAN 1 عن ‎.50. ‏Switch0 يتعلم <b>MAC_Fa0/0 على Fa0/1</b> ويغمر نحو الموزّع."],
          ["PC1 répond. Switch0 apprend <b>MAC_PC1 sur Fa0/4</b>. Puis l'Echo Request arrive à PC1 et l'Echo Reply revient à PC2 par le routeur.", "‏PC1 يرد. ‏Switch0 يتعلم <b>MAC_PC1 على Fa0/4</b>. ثم يصل الطلب إلى PC1 ويعود الرد إلى PC2 عبر الموجّه."]])) +

        Q("4.1", "1", "Remplissez les tables MAC de Switch0 et Switch1 après l'étape 1. Pourquoi MAC_PC3 n'apparaît-elle dans aucun switch ?", "املأ جدولي MAC بعد المرحلة 1. لماذا لا يظهر MAC_PC3 في أي مبدّل؟",
          sub("Switch0", "Switch0") + tbl([th("Adresse MAC", "العنوان"), "Port"], [["MAC_Fa0/0", "Fa0/1"], ["MAC_PC1", "Fa0/4"]]) +
          sub("Switch1", "Switch1") + tbl([th("Adresse MAC", "العنوان"), "Port"], [["MAC_PC2", "Fa0/2"], ["MAC_Fa0/1", "Fa0/1"]]) +
          why("Un switch n'apprend que les adresses <b>source</b> des trames qu'il reçoit. PC3 a reçu la requête ARP en diffusion, mais il n'a <b>rien émis</b> (ce n'était pas son adresse) : sa MAC n'a jamais été source d'une trame. MAC_PC0 est absente de Switch0 pour la même raison. (Des lignes en plus sur la feuille ne signifient pas qu'il faut toutes les remplir.)", "المبدّل يتعلم فقط عنوان <b>المصدر</b> للإطارات. ‏PC3 استقبل طلب البث لكنه <b>لم يرسل شيئًا</b> لأن العنوان المطلوب ليس عنوانه. ‏MAC_PC0 غائب من Switch0 لنفس السبب. (وجود أسطر زائدة في الورقة لا يعني وجوب ملئها كلها.)")) +

        Q("4.2", "0,75", "Étape 2 (PC0 → PC1) : les messages arrivent-ils sur le port Fa0/4 de Switch0 ? Une fois les MAC connues, que fait Switch0 d'un message de PC0 destiné à PC1 ?", "في المرحلة 2: هل تصل الرسائل إلى المنفذ Fa0/4 في Switch0؟ وعندما يعرف العنوانين ماذا يفعل بإطار من PC0 إلى PC1؟",
          bi("<p><b>Oui.</b> Le hub répète chaque trame sur <b>tous</b> ses ports : PC1 la reçoit, et le port Fa0/4 de Switch0 aussi.</p><p>Quand Switch0 connaît les deux adresses, il voit que MAC_PC1 se trouve sur le <b>même port (Fa0/4)</b> que celui d'arrivée : il <b>filtre (jette) la trame</b>. Il ne l'envoie <b>pas</b> vers Router1.</p>", "<p><b>نعم.</b> الموزّع يكرر كل إطار على <b>كل</b> منافذه: يصل إلى PC1 وإلى المنفذ Fa0/4.</p><p>بعد معرفة العنوانين يرى Switch0 أن MAC_PC1 على <b>نفس منفذ الوصول (Fa0/4)</b> فيقوم بـ<b>تصفية (إهمال) الإطار</b> ولا يرسله إلى الموجّه.</p>") +
          trap("la toute première requête ARP de PC0 est une <b>diffusion</b> : celle-là, Switch0 la transmet bien vers Router1 (Fa0/1). Seuls les messages unicast entre PC0 et PC1 sont filtrés.", "أول طلب ARP من PC0 هو <b>بث</b>: هذا يمرره Switch0 نحو الموجّه. الإطارات الأحادية فقط هي التي تُصفّى.")) +

        Q("4.3", "1", "Pour l'ICMP Reply de PC1 vers PC2, donnez IP source, IP destination, MAC source, MAC destination sur les liaisons Switch0–Router1 et Router1–Switch1.", "لرد ICMP من PC1 إلى PC2 أعط العناوين على الرابطين.",
          tbl([th("Liaison", "الرابط"), "IP source", "IP dest.", "MAC source", "MAC dest."], [
            ["Switch0 — Router1 (LAN 1)", "192.168.200.50", "192.168.200.110", "MAC_PC1", "MAC_Fa0/0"],
            ["Router1 — Switch1 (LAN 2)", "192.168.200.50", "192.168.200.110", "MAC_Fa0/1", "MAC_PC2"]]) +
          why("Les adresses <b>IP</b> désignent les deux extrémités et <b>ne changent pas</b>. Les adresses <b>MAC</b> ne valent que sur une liaison locale : le routeur les <b>remplace</b> à chaque réseau traversé.", "عناوين <b>IP</b> تمثل الطرفين و<b>لا تتغير</b>. عناوين <b>MAC</b> تخص الشبكة المحلية فقط، والموجّه <b>يبدلها</b> في كل شبكة.")) +

        Q("4.4", "0,75", "a) Citez tous les équipements qui reçoivent la première requête ARP de PC2 et celui qui répond. b) Juste après, PC2 ping l'interface Fa0/0 (192.168.200.49) : une nouvelle ligne apparaît-elle dans sa table ARP ?", "أ) اذكر كل الأجهزة التي تستقبل أول طلب ARP من PC2 ومن يرد. ب) بعدها PC2 يرسل ping إلى 192.168.200.49: هل يضاف سطر جديد إلى جدول ARP؟",
          bi("<p><b>a)</b> Switch1, Router1 (interface Fa0/1), Switch2 et PC3. <b>Seul Router1 répond</b> (les switchs ne font que transmettre ; PC3 ignore la requête). Le routeur <b>ne transmet pas</b> la diffusion vers LAN 1 : Switch0, Hub0, PC0 et PC1 ne la reçoivent pas.</p><p><b>b) Non.</b> 192.168.200.49 n'est pas dans le sous-réseau de PC2 (.96/28). PC2 envoie donc la trame à sa passerelle .97, dont la MAC est <b>déjà</b> dans sa table. Une table ARP ne contient que des voisins du même réseau.</p>", "<p><b>أ)</b> Switch1 والموجّه (Fa0/1) و Switch2 و PC3. <b>الموجّه وحده يرد</b>. الموجّه <b>لا يمرر</b> البث إلى LAN 1.</p><p><b>ب) لا.</b> العنوان ‎.49 ليس في شبكة PC2 الفرعية، فيرسل الإطار إلى بوابته ‎.97 وعنوانها MAC موجود <b>مسبقًا</b>. جدول ARP يحتوي الجيران في نفس الشبكة فقط.</p>")) +

        Q("4.5", "0,5", "Commande pour afficher la table MAC d'un switch Cisco ; la table ARP d'un PC ; que fait un switch si la MAC destination est absente de sa table ?", "أمر عرض جدول MAC في مبدّل سيسكو، وجدول ARP في حاسوب، وماذا يفعل المبدّل إذا كان عنوان الوجهة غير موجود؟",
          code("Switch# show mac address-table\nC:\\> arp -a") +
          note("", "Sur certaines versions (et dans le cahier de TP) la commande s'écrit <code>show mac-address-table</code>.", "في بعض الإصدارات (وفي الكراس) يُكتب الأمر <code>show mac-address-table</code>.") +
          bi("<p>Il <b>inonde</b> (flooding) : il envoie la trame sur <b>tous les ports sauf celui d'arrivée</b>. Quand le destinataire répond, il apprend son port et n'inonde plus.</p>", "<p>يقوم بـ<b>الغمر (flooding)</b>: يرسل الإطار على <b>كل المنافذ ماعدا منفذ الوصول</b>. عندما يرد المستقبل يتعلم منفذه.</p>"))) +

      /* ================= Méthode ================= */
      sec("reel-meth", "Ce qu'il faut retenir pour un autre sujet", "ما يجب تذكره لموضوع آخر",
        H.steps([
          ["Sous-réseaux : bits SR s avec 2ˢ ≥ demandé ; vérifier 2ʰ − 2 ≥ PC ; pas = 256 − octet du masque ; SR n commence à n × pas.", "الشبكات: ‏2ˢ ≥ المطلوب، تحقق من 2ʰ − 2، الخطوة = 256 − بايت القناع، الشبكة n تبدأ من n × الخطوة."],
          ["Jamais l'adresse réseau ni la diffusion sur une machine ou une interface.", "لا نعطي عنوان الشبكة ولا البث لأي جهاز."],
          ["Routeur : adresse + <code>no shutdown</code> + sauvegarde.", "الموجّه: العنوان + <code>no shutdown</code> + الحفظ."],
          ["Passerelle = interface du routeur dans le même sous-réseau.", "البوابة = واجهة الموجّه في نفس الشبكة."],
          ["Switch : apprend la <b>source</b>, décide avec la <b>destination</b> ; même port → filtre ; inconnue ou diffusion → inonde.", "المبدّل: يتعلم من <b>المصدر</b> ويقرر بـ<b>الوجهة</b>؛ نفس المنفذ ← يصفي؛ مجهول أو بث ← يغمر."],
          ["À travers un routeur : les IP restent, les MAC changent ; la diffusion ARP s'arrête au routeur.", "عبر الموجّه: ‏IP ثابت و MAC يتغير، وبث ARP يتوقف عند الموجّه."]]))
  });
})();
