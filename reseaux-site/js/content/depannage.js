/* depannage.js — DIAGNOSTIC ET DÉPANNAGE : 12 scénarios guidés (FR + AR) */
(function () {
  const { bi, sec, chips, note, tbl, th, steps, code, out } = H;

  // chaque scénario : t (titre), topo, sym (symptômes), cau (causes possibles), cmd (commandes), find (constat), fix (commandes de correction), ver (vérification), tp
  const S = [
    { id: "d1", tp: "TP2", t: ["Le ping échoue entre deux PC du même switch", "فشل ping بين حاسوبين على نفس المبدّل"],
      topo: ["PC0 192.168.1.2/24 — Switch0 — PC1 192.168.1.3/24 (TP2, topologie 2).", "PC0 ‏192.168.1.2/24 — Switch0 — PC1 ‏192.168.1.3/24 (TP2، المخطط 2)."],
      sym: ["PC0 → ping 192.168.1.3 : « Request timed out » 4 fois.", "من PC0 نحو 192.168.1.3: «Request timed out» أربع مرات."],
      cau: ["Câble débranché ou mauvais port ; voyant rouge ; IP non saisie (ou saisie sur le mauvais PC) ; pare-feu Windows (salle réelle).", "كابل غير موصول أو في منفذ خاطئ؛ مؤشر أحمر؛ عنوان غير مُدخل؛ جدار حماية ويندوز (في القاعة الحقيقية)."],
      cmd: "C:\\>ipconfig\nC:\\>ping 127.0.0.1\nC:\\>ping 192.168.1.3",
      find: ["ipconfig sur PC1 affiche 0.0.0.0 : l'adresse n'a jamais été validée dans Desktop → IP Configuration.", "ipconfig في PC1 يعرض 0.0.0.0: العنوان لم يُحفظ في Desktop ← IP Configuration."],
      fix: "PC1 : Desktop → IP Configuration → Static\nIP 192.168.1.3   Mask 255.255.255.0",
      ver: ["ping 192.168.1.3 depuis PC0 → 4 « Reply from ». Le premier peut être perdu (ARP).", "ping من PC0 ← أربعة «Reply from»، وقد يضيع الأول بسبب ARP."] },
    { id: "d2", tp: "TP2/TP3", t: ["Adresse IP erronée", "عنوان IP خاطئ"],
      topo: ["LAN 192.168.1.0/24 ; PC1 a été configuré en 192.168.11.3.", "الشبكة 192.168.1.0/24، و PC1 مضبوط على 192.168.11.3."],
      sym: ["PC1 ne joint ni ses voisins ni la passerelle ; les autres PC se joignent entre eux.", "PC1 لا يصل إلى جيرانه ولا إلى البوابة، بينما الآخرون يتواصلون."],
      cau: ["Faute de frappe dans un octet ; adresse d'un autre LAN ; doublon d'adresse.", "خطأ كتابي في أحد البايتات؛ عنوان شبكة أخرى؛ عنوان مكرر."],
      cmd: "C:\\>ipconfig\nRouter#show running-config",
      find: ["192.168.<b>11</b>.3 ET 255.255.255.0 = 192.168.11.0 ≠ 192.168.1.0 : PC1 se croit dans un autre réseau, il envoie tout à sa passerelle… qu'il ne peut pas joindre.", "‏192.168.11.3 AND القناع = 192.168.11.0 ≠ 192.168.1.0: يظن PC1 أنه في شبكة أخرى."],
      fix: "PC1 : IP 192.168.1.3   Mask 255.255.255.0   Gateway 192.168.1.1",
      ver: ["ping de la passerelle puis d'un voisin : réponses. Si deux PC ont la même IP, Windows signale un conflit d'adresse.", "ping البوابة ثم الجار: ردود. وإذا تكرر العنوان ينبه ويندوز إلى تعارض."] },
    { id: "d3", tp: "TP3", t: ["Masque erroné", "قناع خاطئ"],
      topo: ["LAN2 = 192.168.1.64/26 (TP3 Tâche 3). PC2 = 192.168.1.66 mais masque 255.255.255.0.", "LAN2 = 192.168.1.64/26. PC2 = 192.168.1.66 لكن قناعه 255.255.255.0."],
      sym: ["PC2 joint PC3 et sa passerelle, mais pas PC0 (192.168.1.2) de LAN1.", "PC2 يصل إلى PC3 وإلى البوابة، لكنه لا يصل إلى PC0 في LAN1."],
      cau: ["Masque /24 laissé par défaut après le découpage en /26.", "القناع /24 بقي افتراضيًا بعد التقسيم إلى /26."],
      cmd: "C:\\>ipconfig\nRouter#show running-config",
      find: ["Avec /24, PC2 pense que 192.168.1.2 est local : il envoie une requête ARP directe, que personne ne reçoit (le routeur ne transmet pas les diffusions). Avec /26 il aurait utilisé sa passerelle .65.", "مع /24 يظن PC2 أن 192.168.1.2 محلي، فيرسل طلب ARP مباشرًا لا يصل إلى أحد. مع /26 كان سيستعمل البوابة ‎.65."],
      fix: "PC2 : Mask 255.255.255.192   Gateway 192.168.1.65",
      ver: ["ping 192.168.1.2 depuis PC2 : réponses ; arp -a montre la MAC de la passerelle, pas celle de PC0.", "ping من PC2: ردود؛ و arp -a يعرض MAC البوابة لا MAC الجهاز PC0."] },
    { id: "d4", tp: "TP3/TP5", t: ["Passerelle erronée ou absente", "بوابة خاطئة أو غائبة"],
      topo: ["PC0 192.168.1.2/24, passerelle saisie 192.168.1.254 alors que Fa0/0 = 192.168.1.1.", "PC0 مع بوابة 192.168.1.254 بينما Fa0/0 = 192.168.1.1."],
      sym: ["Ping dans le LAN : OK. Ping vers 192.168.2.2 : « Request timed out ».", "ping داخل الشبكة ناجح، ونحو 192.168.2.2 يفشل."],
      cau: ["Passerelle vide (0.0.0.0) ; passerelle = adresse d'un PC ou inexistante ; passerelle hors du réseau du PC.", "بوابة فارغة؛ بوابة هي عنوان حاسوب أو غير موجودة؛ بوابة خارج شبكة الحاسوب."],
      cmd: "C:\\>ipconfig\nC:\\>ping 192.168.1.1\nC:\\>arp -a",
      find: ["ipconfig : Default Gateway 192.168.1.254 ; aucun appareil n'a cette adresse, l'ARP pour .254 reste sans réponse.", "Default Gateway = 192.168.1.254، ولا يوجد جهاز بهذا العنوان، فلا رد على ARP."],
      fix: "PC0 : Gateway 192.168.1.1",
      ver: ["ping 192.168.2.2 : réponses ; arp -a contient 192.168.1.1 avec la MAC de Fa0/0.", "ping ناجح، و arp -a يحتوي 192.168.1.1 مع MAC الواجهة Fa0/0."] },
    { id: "d5", tp: "TP3", t: ["Interface du routeur éteinte (shutdown)", "واجهة الموجّه مطفأة"],
      topo: ["R1 Fa1/0 = 192.168.2.1/24 configurée mais sans no shutdown.", "Fa1/0 مضبوطة دون no shutdown."],
      sym: ["Voyants rouges des deux côtés du lien R1–Switch1 ; LAN1 ne joint pas LAN2.", "مؤشرات حمراء على طرفي الرابط؛ LAN1 لا يصل إلى LAN2."],
      cau: ["Interfaces de routeur éteintes par défaut ; shutdown tapé par erreur.", "واجهات الموجّه مطفأة افتراضيًا؛ أو كُتب shutdown خطأ."],
      cmd: "Router#show ip interface brief\nRouter#show running-config",
      out: "FastEthernet1/0        192.168.2.1     YES manual administratively down down",
      find: ["« administratively down » = éteinte par l'administrateur ; dans show run, la ligne « shutdown » apparaît sous interface FastEthernet1/0.", "«administratively down» يعني أن المسؤول أطفأها، ويظهر shutdown تحت الواجهة في show run."],
      fix: "Router#configure terminal\nRouter(config)#interface fastethernet 1/0\nRouter(config-if)#no shutdown\nRouter(config-if)#end",
      ver: ["Voyants verts ; show ip interface brief : up / up ; ping inter-LAN OK.", "مؤشرات خضراء، up/up، و ping بين الشبكتين ناجح."] },
    { id: "d6", tp: "TP3", t: ["Mauvaise configuration d'une interface du routeur", "ضبط خاطئ لواجهة الموجّه"],
      topo: ["L'adresse 192.168.2.1 a été mise sur Fa0/0 (côté LAN1) puis 192.168.1.1 sur Fa1/0 : interfaces inversées.", "وُضع 192.168.2.1 على Fa0/0 و 192.168.1.1 على Fa1/0: الواجهتان معكوستان."],
      sym: ["Tous les voyants sont verts, mais aucun PC ne joint sa passerelle.", "كل المؤشرات خضراء لكن لا حاسوب يصل إلى بوابته."],
      cau: ["Inversion des interfaces ; mauvais masque sur l'interface ; adresse de passerelle ≠ adresse de l'interface ; câbles branchés sur les mauvais ports.", "عكس الواجهات؛ قناع خاطئ؛ عنوان البوابة لا يطابق الواجهة؛ كوابل في منافذ خاطئة."],
      cmd: "Router#show ip interface brief\nRouter#show running-config\n(survoler le lien dans Packet Tracer pour voir les ports)",
      find: ["Fa0/0 est câblée vers Switch0 (LAN1 : 192.168.1.x) mais porte 192.168.2.1.", "Fa0/0 موصولة بالمبدّل Switch0 (LAN1) لكنها تحمل 192.168.2.1."],
      fix: "Router(config)#interface fa0/0\nRouter(config-if)#ip address 192.168.1.1 255.255.255.0\nRouter(config-if)#interface fa1/0\nRouter(config-if)#ip address 192.168.2.1 255.255.255.0",
      ver: ["show ip route : C 192.168.1.0/24 … FastEthernet0/0 et C 192.168.2.0/24 … FastEthernet1/0 ; pings OK.", "show ip route يعرض كل شبكة على واجهتها الصحيحة، و ping ناجح."] },
    { id: "d7", tp: "TP2/TP4", t: ["Mauvais type de câble", "نوع كابل خاطئ"],
      topo: ["PC0 relié directement à PC1 avec un câble droit (TP2 topologie 1) ; ou Switch1–Switch2 avec un câble droit (TP4 topologie 4).", "PC0 موصول مباشرة بـ PC1 بكابل مستقيم؛ أو مبدّل بمبدّل بكابل مستقيم."],
      sym: ["Voyants rouges sur le lien ; ping impossible.", "مؤشرات حمراء على الرابط وتعذّر ping."],
      cau: ["Équipements de même famille (PC–PC, switch–switch, switch–hub, PC–routeur) reliés en droit au lieu de croisé ; câble console utilisé comme câble réseau.", "أجهزة من نفس العائلة موصولة بكابل مستقيم بدل المتقاطع؛ أو كابل console بدل كابل الشبكة."],
      cmd: "(survoler le lien : type de câble et ports)\nC:\\>ping 192.168.1.3",
      find: ["Ligne continue entre deux PC = câble droit ; il faut une ligne en pointillés (croisé).", "خط متصل بين حاسوبين = كابل مستقيم؛ يلزم خط متقطع (متقاطع)."],
      fix: "Supprimer le lien → Connections → Copper Cross-Over → relier FastEthernet0 des deux PC",
      ver: ["Voyants verts ; ping OK. Sur du vrai matériel avec Auto-MDIX, un câble droit aurait pu fonctionner : le TP attend quand même la règle traditionnelle.", "مؤشرات خضراء و ping ناجح. مع Auto-MDIX قد يعمل المستقيم، لكن الأعمال التطبيقية تنتظر القاعدة التقليدية."] },
    { id: "d8", tp: "TP4", t: ["La table MAC du switch est vide", "جدول MAC للمبدّل فارغ"],
      topo: ["Topologie 2 du TP4 : 4 PC sur un switch, que l'on vient de démarrer.", "المخطط 2 في TP4: أربعة حواسيب على مبدّل شُغّل للتو."],
      sym: ["show mac-address-table n'affiche que l'en-tête.", "الأمر لا يعرض إلا رأس الجدول."],
      cau: ["Aucune trame n'a encore traversé le switch (cas normal) ; entrées expirées après 300 s ; clear mac-address-table ; PC non branchés.", "لم تمر أي إطارات بعد (حالة عادية)؛ انتهاء صلاحية المداخل بعد 300 ثانية؛ مسح الجدول؛ حواسيب غير موصولة."],
      cmd: "Switch#show mac-address-table\nC:\\>ping 192.168.1.3\nSwitch#show mac-address-table",
      find: ["Le switch apprend l'adresse <b>source</b> des trames qu'il reçoit. Sans trafic, pas d'apprentissage : ce n'est pas une panne.", "المبدّل يتعلم عنوان <b>المصدر</b> للإطارات التي يستقبلها، فبدون حركة لا يوجد تعلم وهذا ليس عطلًا."],
      fix: "Générer du trafic : ping de PC0 vers PC1 (et vers les autres)",
      ver: ["La table contient la MAC de PC0 sur Fa0/1 et celle de PC1 sur Fa0/2 (type DYNAMIC).", "يحتوي الجدول MAC الجهاز PC0 على Fa0/1 و PC1 على Fa0/2."] },
    { id: "d9", tp: "TP5", t: ["L'entrée ARP attendue est absente", "مدخل ARP المنتظر غائب"],
      topo: ["TP5 topologie 4 : PC0 (192.168.1.2) ping PC1 (192.168.2.2) à travers le routeur.", "المخطط 4 في TP5: PC0 يرسل ping إلى PC1 عبر الموجّه."],
      sym: ["arp -a sur PC0 ne contient pas 192.168.2.2.", "arp -a في PC0 لا يحتوي 192.168.2.2."],
      cau: ["Comportement normal : on ne résout par ARP que les adresses <b>du même réseau</b>. Pour un réseau distant, PC0 résout sa passerelle. Autres cas : cache vidé (arp -d), entrée expirée, aucun trafic.", "سلوك عادي: ARP يحل عناوين <b>نفس الشبكة</b> فقط، وللشبكة البعيدة يحل PC0 عنوان البوابة. حالات أخرى: مسح الذاكرة أو انتهاء الصلاحية أو غياب الحركة."],
      cmd: "C:\\>arp -a\nRouter#show arp",
      find: ["PC0 a l'entrée 192.168.1.1 → MAC de Fa0/0. Le routeur a dans show arp l'entrée 192.168.2.2 → MAC de PC1 (sur Fa1/0).", "لدى PC0 المدخل 192.168.1.1 ← MAC الواجهة Fa0/0، ولدى الموجّه المدخل 192.168.2.2 ← MAC الجهاز PC1."],
      fix: "Rien à corriger. Pour remplir le cache local : ping 192.168.1.3 (voisin)",
      ver: ["arp -a montre l'IP voisine avec sa MAC, type dynamic.", "arp -a يعرض عنوان الجار مع MAC من نوع dynamic."] },
    { id: "d10", tp: "TP6", t: ["Telnet échoue", "فشل Telnet"],
      topo: ["PC0 192.168.1.1 → telnet 192.168.1.10 (Switch0, VLAN1).", "PC0 ← telnet 192.168.1.10."],
      sym: ["« Connection timed out » ; ou « Password required, but none set » ; ou connexion acceptée mais enable répond « % No password set ».", "«Connection timed out» أو «Password required, but none set» أو «% No password set» عند enable."],
      cau: ["Timeout : VLAN1 sans IP ou shutdown, ping déjà impossible. « Password required » : pas de password sous line vty. « No password set » : pas d'enable password/secret.", "Timeout: لا عنوان على VLAN1 أو مطفأة. «Password required»: لا كلمة مرور تحت line vty. «No password set»: لا enable password/secret."],
      cmd: "C:\\>ping 192.168.1.10\nSwitch0#show running-config\nSwitch0#show ip interface brief",
      find: ["show run : « interface Vlan1 / ip address 192.168.1.10 255.255.255.0 / shutdown » → interface d'administration éteinte.", "show run يعرض shutdown تحت interface Vlan1."],
      fix: "Switch0(config)#interface vlan 1\nSwitch0(config-if)#no shutdown\nSwitch0(config-if)#exit\nSwitch0(config)#line vty 0 15\nSwitch0(config-line)#password cisco-line\nSwitch0(config-line)#login\nSwitch0(config-line)#exit\nSwitch0(config)#enable secret cisco",
      ver: ["telnet 192.168.1.10 → Password: cisco-line → Switch0> → enable → Password: cisco → Switch0#.", "telnet ← cisco-line ← Switch0> ← enable ← cisco ← Switch0#."] },
    { id: "d11", tp: "TP6", t: ["Le switch n'est pas joignable depuis un autre réseau", "المبدّل غير قابل للوصول من شبكة أخرى"],
      topo: ["PC3 (192.168.3.1) → telnet 192.168.1.10 ; Telnet depuis PC0 (même LAN) fonctionne.", "PC3 ← telnet 192.168.1.10، بينما ينجح من PC0."],
      sym: ["Depuis PC3 : ping et Telnet vers 192.168.1.10 en timeout. PC3 joint pourtant PC0.", "من PC3 يفشل ping و Telnet، رغم أنه يصل إلى PC0."],
      cau: ["Pas d'ip default-gateway sur le switch : il reçoit la requête mais ne sait pas où renvoyer la réponse vers 192.168.3.0.", "غياب ip default-gateway: المبدّل يستقبل الطلب لكنه لا يعرف أين يرسل الرد."],
      cmd: "Switch0#show running-config\nC:\\>ping 192.168.1.254",
      find: ["Aucune ligne « ip default-gateway » dans show run.", "لا يوجد سطر ip default-gateway في show run."],
      fix: "Switch0(config)#ip default-gateway 192.168.1.254",
      ver: ["Telnet depuis PC3 et PC2 : invite Password. C'est l'étape 4 du TP6 (p. 50).", "Telnet من PC3 و PC2 يطلب كلمة المرور. هذه هي الخطوة 4 من TP6."] },
    { id: "d12", tp: "TP3/TP5", t: ["Ça marche dans le LAN mais pas entre les LAN", "يعمل داخل الشبكة لا بين الشبكات"],
      topo: ["Topologie du TP3 : PC0/PC1 en 192.168.1.0/24, PC2/PC3 en 192.168.2.0/24, R1 au milieu.", "مخطط TP3 مع شبكتين وموجّه بينهما."],
      sym: ["PC0↔PC1 OK, PC2↔PC3 OK, PC0→PC2 échoue.", "PC0↔PC1 ناجح و PC2↔PC3 ناجح، و PC0→PC2 يفشل."],
      cau: ["Il manque un élément du chemin : passerelle d'un PC (aller <b>ou retour</b>), interface du routeur éteinte ou mal adressée, câble routeur–switch.", "عنصر مفقود في المسار: بوابة أحد الحواسيب (ذهابًا <b>أو إيابًا</b>)، أو واجهة موجّه مطفأة أو بعنوان خاطئ، أو كابل الموجّه."],
      cmd: "C:\\>ipconfig            (sur PC0 ET sur PC2)\nC:\\>ping 192.168.1.1     (sa passerelle)\nC:\\>ping 192.168.2.1     (l'autre interface)\nRouter#show ip interface brief\nRouter#show ip route",
      find: ["PC0 joint 192.168.1.1 et 192.168.2.1, mais PC2 n'a pas de passerelle : la réponse ne peut pas revenir. Toujours vérifier les <b>deux sens</b>.", "PC0 يصل إلى الواجهتين، لكن PC2 بلا بوابة فلا يعود الرد. تحقق دائمًا من <b>الاتجاهين</b>."],
      fix: "PC2 : Gateway 192.168.2.1   (PC3 aussi)",
      ver: ["Matrice de ping complète du TP3 : tout répond.", "مصفوفة ping كاملة في TP3: الكل يرد."] }];

  const card = s => `<div class="qa" id="q-${s.id}"><div class="qa-h"><span class="n">${s.id.toUpperCase()}</span><span>${s.tp}</span>${H.chip("exp")}</div>
    ${bi(`<b>${s.t[0]}</b>`, `<b>${s.t[1]}</b>`)}
    ${tbl([th("Étape", "المرحلة"), th("Détail", "التفاصيل")], [
      ["Topologie · المخطط", bi(s.topo[0], s.topo[1])], ["Symptômes · الأعراض", bi(s.sym[0], s.sym[1])], ["Causes possibles · الأسباب المحتملة", bi(s.cau[0], s.cau[1])]])}
    ${code(s.cmd, "Commandes de diagnostic · أوامر التشخيص")}${s.out ? out(s.out) : ""}
    <div class="reveal"><button class="btn ghost" type="button" data-reveal>Afficher le constat et la correction · إظهار التشخيص والإصلاح</button></div>
    <div class="qa-a" hidden>${tbl([th("Étape", "المرحلة"), th("Détail", "التفاصيل")], [["Constat · ما وجدناه", bi(s.find[0], s.find[1])]])}${code(s.fix, "Correction · الإصلاح")}${tbl([th("Étape", "المرحلة"), th("Détail", "التفاصيل")], [["Vérification · التحقق", bi(s.ver[0], s.ver[1])]])}</div></div>`;

  App.page({
    id: "depannage", group: "prat", nav: "Diagnostic et dépannage", navAr: "تشخيص وإصلاح", eyebrow: "Pratique · dépannage", title: "DIAGNOSTIC ET DÉPANNAGE", titleAr: "تشخيص وإصلاح مشاكل الشبكة",
    body: () =>
      sec("methode", "Méthode logique : de la couche 1 à la couche 3", "طريقة منطقية: من الطبقة 1 إلى الطبقة 3", chips("exp") +
        bi(`<p>On ne change rien au hasard. On part du bas (le câble) vers le haut (IP, passerelle, Telnet), on teste à chaque étape, et on ne corrige qu'une chose à la fois.</p>`, `<p>لا نغيّر شيئًا عشوائيًا. ننطلق من الأسفل (الكابل) إلى الأعلى (IP والبوابة و Telnet)، ونختبر عند كل خطوة، ونصلح شيئًا واحدًا في كل مرة.</p>`) +
        steps([
          ["<b>Physique :</b> voyants verts ? bon type de câble ? bons ports ? (survol du lien dans Packet Tracer)", "<b>الفيزيائي:</b> المؤشرات خضراء؟ نوع الكابل صحيح؟ المنافذ صحيحة؟"],
          ["<b>Interfaces :</b> show ip interface brief — up/up ? « administratively down » = no shutdown manquant.", "<b>الواجهات:</b> show ip interface brief — هل هي up/up؟"],
          ["<b>Adressage :</b> ipconfig / show run — IP, masque, même réseau que la passerelle ?", "<b>العنونة:</b> ipconfig و show run — العنوان والقناع، ونفس شبكة البوابة؟"],
          ["<b>Local :</b> ping 127.0.0.1, puis un voisin, puis la passerelle.", "<b>المحلي:</b> ping ‏127.0.0.1 ثم الجار ثم البوابة."],
          ["<b>Distant :</b> ping de l'autre interface du routeur, puis de l'hôte distant ; vérifier le <b>retour</b> (passerelle de l'hôte distant).", "<b>البعيد:</b> ping الواجهة الأخرى ثم المضيف البعيد، وتحقق من <b>طريق العودة</b>."],
          ["<b>Tables :</b> arp -a, show arp, show mac-address-table — qui a appris quoi ?", "<b>الجداول:</b> arp -a و show arp و show mac-address-table."],
          ["<b>Service :</b> Telnet → VTY (password + login), enable secret, ip default-gateway du switch.", "<b>الخدمة:</b> Telnet ← VTY و enable secret و ip default-gateway."]]) +
        tbl([th("Message", "الرسالة"), th("Signification probable", "المعنى المحتمل")], [
          [{ v: "Request timed out", c: "mono" }, "aucune réponse : câble, IP, masque, passerelle aller ou retour"], [{ v: "Destination host unreachable", c: "mono" }, "l'émetteur (ou un routeur) ne trouve pas de chemin / pas de réponse ARP"],
          [{ v: "administratively down", c: "mono" }, "interface éteinte : no shutdown"], [{ v: "% Invalid input detected at '^' marker", c: "mono" }, "commande mal tapée ou mauvais mode"],
          [{ v: "% Incomplete command.", c: "mono" }, "il manque un argument (ex. le masque)"], [{ v: "Password required, but none set", c: "mono" }, "pas de password sous line vty"], [{ v: "% No password set", c: "mono" }, "pas d'enable password/secret (accès distant)"]])) +
      sec("scenarios", "Les 12 scénarios", "السيناريوهات الاثنا عشر", chips("exp", "ex") + note("warn", "Scénarios construits pour l'entraînement à partir des topologies du cahier. Les sorties sont illustratives. Lisez symptômes et commandes, formulez votre hypothèse, <b>puis</b> affichez le constat.", "سيناريوهات مبنية للتدريب انطلاقًا من مخططات الكراس، والمخرجات توضيحية. اقرأ الأعراض والأوامر، وضع فرضيتك، <b>ثم</b> أظهر التشخيص.") + S.map(card).join(""))
  });
})();
