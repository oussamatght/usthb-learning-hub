/* archi.js — Architecture complexe : deux LANs, 3 switchs, 1 hub, 1 routeur (topologie d'entraînement, non officielle) */
(function () {
  const { bi, sec, sub, chips, src, note, fig, tbl, th, t, steps, xp, code, out } = H;
  const P = { PC1: "192.168.1.11", PC2: "192.168.1.12", PC3: "192.168.1.13", PC4: "192.168.1.21", PC5: "192.168.1.22", PC6: "192.168.2.11", PC7: "192.168.2.12", PC8: "192.168.2.21", PC9: "192.168.2.22", PC10: "192.168.2.23" };
  const pc = (id, x, y) => ({ id, t: "pc", x, y, label: id, ip: [P[id]] });
  Topo.def("archi", { w: 980, h: 410, aria: "Architecture complexe : Router relie LAN1 (Switch1, Switch2, PC1 à PC5) et LAN2 (Switch3, Hub, PC6 à PC10)",
    zones: [{ x: 10, y: 95, w: 465, h: 305, label: "LAN1 — 192.168.1.0/24 — passerelle 192.168.1.1" }, { x: 505, y: 95, w: 465, h: 305, label: "LAN2 — 192.168.2.0/24 — passerelle 192.168.2.1", cls: "z2" }],
    nodes: [{ id: "R", t: "router", x: 490, y: 45, label: "Router", ip: [], lx: 34, ly: 4, anchor: "start" }, { id: "S1", t: "switch", x: 320, y: 175, label: "Switch1" }, { id: "S2", t: "switch", x: 115, y: 190, label: "Switch2" },
      pc("PC1", 250, 320), pc("PC2", 355, 335), pc("PC3", 435, 250), pc("PC4", 55, 320), pc("PC5", 165, 335),
      { id: "S3", t: "switch", x: 650, y: 175, label: "Switch3" }, { id: "HUB", t: "hub", x: 855, y: 190, label: "Hub" }, pc("PC6", 560, 270), pc("PC7", 650, 335), pc("PC8", 770, 330), pc("PC9", 870, 340), pc("PC10", 935, 255)],
    links: [{ a: "R", b: "S1", pa: "Fa0/0", pb: "Fa0/1", note: ["Routeur ↔ switch : catégories différentes → droit.", "موجّه ↔ مبدّل: صنفان مختلفان ← مستقيم."] }, { a: "S1", b: "S2", c: "cross", pa: "Fa0/2", pb: "Fa0/1", po: -10, note: ["Switch ↔ switch : même catégorie → croisé.", "مبدّل ↔ مبدّل: نفس الصنف ← متقاطع."] },
      { a: "S1", b: "PC1", pa: "Fa0/3" }, { a: "S1", b: "PC2", pa: "Fa0/4" }, { a: "S1", b: "PC3", pa: "Fa0/5" }, { a: "S2", b: "PC4", pa: "Fa0/2" }, { a: "S2", b: "PC5", pa: "Fa0/3" },
      { a: "R", b: "S3", pa: "Fa1/0", pb: "Fa0/1" }, { a: "S3", b: "HUB", c: "cross", pa: "Fa0/2", po: -10, note: ["Switch ↔ hub : même catégorie → croisé.", "مبدّل ↔ موزّع: نفس الصنف ← متقاطع."] }, { a: "S3", b: "PC6", pa: "Fa0/3" }, { a: "S3", b: "PC7", pa: "Fa0/4" },
      { a: "HUB", b: "PC8" }, { a: "HUB", b: "PC9" }, { a: "HUB", b: "PC10" }] });
  const S = (id, fr, ar, steps) => Topo.scen(id, { topo: "archi", title: [fr, ar], steps });
  S("ar1", "1. PC1 → PC2 (même switch, LAN1)", "1. من PC1 إلى PC2 (نفس المبدّل)", [
    { paths: [["PC1", "S1", "PC2"], ["PC1", "S1", "PC3"], ["PC1", "S1", "S2", "PC4"], ["PC1", "S1", "S2", "PC5"], ["PC1", "S1", "R"]], k: "arp", drop: ["PC3", "PC4", "PC5", "R"], fr: "Destination locale. La requête ARP est diffusée dans <b>tout LAN1</b> : Switch1 l'inonde vers ses ports, Switch2 et le routeur. Le routeur ne la propage pas dans LAN2.", ar: "الوجهة محلية. طلب ARP يُبث في <b>كل LAN1</b>: يغرقه Switch1 نحو منافذه و Switch2 والموجّه، والموجّه لا ينقله إلى LAN2." },
    { paths: [["PC2", "S1", "PC1"]], k: "arp", fr: "PC2 répond en unicast. Switch1 a appris PC1 (port Fa0/3) et PC2 (Fa0/4).", ar: "يرد PC2 ردًا موجّهًا. تعلّم Switch1 مكان PC1 (Fa0/3) و PC2 (Fa0/4)." },
    { paths: [["PC1", "S1", "PC2"]], k: "icmp", fr: "ICMP : Switch1 seul suffit. Seul équipement traversé : Switch1 (couche 2).", ar: "ICMP: يكفي Switch1 وحده، وهو الجهاز الوحيد الذي تمر عبره (الطبقة 2)." }]);
  S("ar2", "2. PC1 → PC4 (à travers Switch1 et Switch2)", "2. من PC1 إلى PC4 (عبر Switch1 و Switch2)", [
    { paths: [["PC1", "S1", "S2", "PC4"]], k: "icmp", fr: "Même réseau 192.168.1.0/24 : pas de routeur. Switch1 sait que PC4 est derrière son port Fa0/2 (lien vers Switch2), et Switch2 le livre sur Fa0/2. <b>Deux sauts de couche 2</b>, aucun saut IP.", ar: "نفس الشبكة 192.168.1.0/24 فلا حاجة للموجّه. يعرف Switch1 أن PC4 خلف المنفذ Fa0/2 (نحو Switch2)، و Switch2 يسلّمه عبر Fa0/2. <b>قفزتان في الطبقة 2</b> ولا قفزة IP." },
    { paths: [["PC4", "S2", "S1", "PC1"]], k: "icmp", fr: "Réponse : TTL inchangé (128), car aucun routeur n'est traversé. Dans la table de Switch1, PC4 et PC5 sont tous deux sur Fa0/2.", ar: "الرد: TTL لم يتغير (128) لأنه لم يمر بموجّه. في جدول Switch1 يظهر PC4 و PC5 معًا على المنفذ Fa0/2." }]);
  S("ar3", "3. PC6 → PC9 (PC derrière le hub, LAN2)", "3. من PC6 إلى PC9 (خلف الموزّع)", [
    { paths: [["PC6", "S3", "HUB", "PC9"], ["PC6", "S3", "HUB", "PC8"], ["PC6", "S3", "HUB", "PC10"]], k: "icmp", drop: ["PC8", "PC10"], fr: "Switch3 envoie vers son port Fa0/2 (hub). Le <b>hub répète vers PC8, PC9 et PC10</b> ; PC8 et PC10 rejettent la trame.", ar: "يرسل Switch3 نحو منفذه Fa0/2 (الموزّع)، و<b>الموزّع يكرر نحو PC8 و PC9 و PC10</b>، فيرفض PC8 و PC10 الإطار." },
    { paths: [["PC9", "HUB", "S3", "PC6"], ["PC9", "HUB", "PC8"], ["PC9", "HUB", "PC10"]], k: "icmp", drop: ["PC8", "PC10"], fr: "La réponse est elle aussi répétée par le hub, puis Switch3 la remet seulement à PC6. Les PCs du hub partagent un même domaine de collision.", ar: "الرد يكرره الموزّع أيضًا، ثم يسلّمه Switch3 إلى PC6 فقط. أجهزة الموزّع تتقاسم مجال تصادم واحدًا." }]);
  S("ar4", "4. PC1 (LAN1) → PC8 (LAN2)", "4. من PC1 في LAN1 إلى PC8 في LAN2", [
    { paths: [["PC1", "S1", "R"]], k: "icmp", fr: "192.168.2.21 est distant : trame vers la MAC de Fa0/0 (passerelle 192.168.1.1).", ar: "192.168.2.21 بعيد: الإطار نحو MAC الواجهة Fa0/0 (البوابة 192.168.1.1)." },
    { paths: [["R", "S3", "HUB", "PC8"], ["R", "S3", "HUB", "PC9"], ["R", "S3", "HUB", "PC10"]], k: "icmp", drop: ["PC9", "PC10"], fr: "Le <b>routeur</b> choisit Fa1/0 (réseau 192.168.2.0 directement connecté), crée une nouvelle trame et décrémente le TTL. Switch3 → hub → répétition.", ar: "<b>الموجّه</b> يختار Fa1/0 (الشبكة 192.168.2.0 موصولة مباشرة)، يبني إطارًا جديدًا وينقص TTL. ثم Switch3 ← الموزّع ← تكرار." },
    { paths: [["PC8", "HUB", "S3", "R", "S1", "PC1"]], k: "icmp", fr: "Réponse de PC8 via <b>sa</b> passerelle 192.168.2.1. Équipements traversés : Hub (L1), Switch3 (L2), Router (L3), Switch1 (L2).", ar: "رد PC8 عبر بوابته 192.168.2.1. الأجهزة المعبورة: الموزّع (L1) ثم Switch3 (L2) ثم الموجّه (L3) ثم Switch1 (L2)." }]);
  S("ar5", "5. PC9 → sa passerelle 192.168.2.1", "5. من PC9 إلى بوابته", [
    { paths: [["PC9", "HUB", "S3", "R"], ["PC9", "HUB", "PC8"], ["PC9", "HUB", "PC10"]], k: "arp", drop: ["PC8", "PC10"], fr: "ARP « Qui a 192.168.2.1 ? » : diffusion répétée par le hub, inondée par Switch3, et reçue par le routeur (Fa1/0).", ar: "ARP «من يملك 192.168.2.1؟»: بث يكرره الموزّع ويغرقه Switch3 فيصل إلى الموجّه (Fa1/0)." },
    { paths: [["R", "S3", "HUB", "PC9"]], k: "icmp", fr: "Réponse puis ping : la passerelle répond. Si cela échoue, vérifier l'interface Fa1/0 (no shutdown) et la passerelle de PC9.", ar: "الرد ثم ping: البوابة ترد. إذا فشل فافحص الواجهة Fa1/0 (no shutdown) وبوابة PC9." }]);
  S("ar6", "6. PC4 ping un réseau distant (PC7), caches vides", "6. PC4 يرسل ping إلى شبكة بعيدة (PC7)", [
    { paths: [["PC4", "S2", "S1", "R"]], k: "arp", fr: "PC4 fait un ARP pour sa passerelle 192.168.1.1 (pas pour PC7). La diffusion traverse Switch2 et Switch1.", ar: "يرسل PC4 طلب ARP لبوابته 192.168.1.1 (وليس لـ PC7)، ويعبر البث Switch2 و Switch1." },
    { paths: [["PC4", "S2", "S1", "R"]], k: "icmp", fr: "ICMP vers le routeur.", ar: "ICMP نحو الموجّه." },
    { paths: [["R", "S3", "PC7"], ["R", "S3", "PC6"], ["R", "S3", "HUB"]], k: "arp", drop: ["PC6", "HUB"], fr: "Le routeur fait un ARP dans LAN2 pour 192.168.2.12. Le premier écho est souvent perdu : « Request timed out ».", ar: "يرسل الموجّه طلب ARP في LAN2 عن 192.168.2.12، وغالبًا يضيع أول رد: «Request timed out»." },
    { paths: [["PC4", "S2", "S1", "R", "S3", "PC7"]], k: "icmp", fr: "Les échos suivants passent : Reply from 192.168.2.12, TTL=127.", ar: "الطلبات التالية تمر: Reply from 192.168.2.12 مع TTL=127." }]);

  const ipRows = [["Router Fa0/0", "192.168.1.1", "—", "Switch1 Fa0/1", "droit"], ["Router Fa1/0", "192.168.2.1", "—", "Switch3 Fa0/1", "droit"],
    ["PC1", P.PC1, "192.168.1.1", "Switch1 Fa0/3", "droit"], ["PC2", P.PC2, "192.168.1.1", "Switch1 Fa0/4", "droit"], ["PC3", P.PC3, "192.168.1.1", "Switch1 Fa0/5", "droit"], ["PC4", P.PC4, "192.168.1.1", "Switch2 Fa0/2", "droit"], ["PC5", P.PC5, "192.168.1.1", "Switch2 Fa0/3", "droit"],
    ["PC6", P.PC6, "192.168.2.1", "Switch3 Fa0/3", "droit"], ["PC7", P.PC7, "192.168.2.1", "Switch3 Fa0/4", "droit"], ["PC8", P.PC8, "192.168.2.1", "Hub port 1", "droit"], ["PC9", P.PC9, "192.168.2.1", "Hub port 2", "droit"], ["PC10", P.PC10, "192.168.2.1", "Hub port 3", "droit"],
    ["Switch1 ↔ Switch2", "—", "—", "Fa0/2 ↔ Fa0/1", "croisé"], ["Switch3 ↔ Hub", "—", "—", "Fa0/2 ↔ port 0", "croisé"]];

  App.page({
    id: "archi", group: "prat", nav: "Architecture complexe", navAr: "بنية معقدة", eyebrow: "Topologie d'entraînement · non officielle", title: "Architecture complexe — deux LANs interconnectés par un routeur", titleAr: "بنية معقدة — شبكتان محليتان يربطهما موجّه",
    body: () =>
      sec("intro", "Le scénario", "السيناريو", chips("ex") + note("warn", "Cette topologie <b>n'est pas une figure du cahier</b>. C'est un exercice d'entraînement qui combine les éléments des TP2 à TP6 : routeur (TP3), switchs en cascade (TP4 topologie 4), switch + hub (TP4 topologie 3) et adressage du TP3.", "هذا المخطط <b>ليس من الكراس</b>، بل تمرين تدريبي يجمع عناصر الأعمال من 2 إلى 6: الموجّه (TP3)، مبدّلات متسلسلة (TP4)، مبدّل مع موزّع (TP4)، وعناوين TP3.") +
        bi(`<ul><li><b>LAN1</b> : interface Fa0/0 du routeur → Switch1 ; Switch1 → Switch2 ; PC1-PC3 sur Switch1, PC4-PC5 sur Switch2.</li><li><b>LAN2</b> : interface Fa1/0 → Switch3 ; Switch3 → Hub ; PC6-PC7 sur Switch3, PC8-PC10 sur le Hub.</li><li><b>Router</b> : relie les deux réseaux IP.</li></ul>`, `<ul><li><b>LAN1</b>: الواجهة Fa0/0 ← Switch1 ← Switch2؛ الأجهزة PC1-PC3 على Switch1 و PC4-PC5 على Switch2.</li><li><b>LAN2</b>: الواجهة Fa1/0 ← Switch3 ← الموزّع؛ PC6-PC7 على Switch3 و PC8-PC10 على الموزّع.</li><li><b>الموجّه</b>: يربط شبكتي IP.</li></ul>`) +
        H.topo("archi", "ar1,ar2,ar3,ar4,ar5,ar6", "Cliquez sur chaque appareil ou câble. Six animations montrent qui transmet le trafic à chaque étape.", "اضغط على كل جهاز أو كابل. ست محاكيات تبيّن من يمرّر الحركة في كل مرحلة.")) +
      sec("adressage", "Plan d'adressage complet", "مخطط العنونة الكامل", chips("ex") +
        tbl([th("Équipement / liaison", "الجهاز / الوصلة"), "IP /24", th("Passerelle", "البوابة"), th("Branché sur", "موصول بـ"), th("Câble", "الكابل")], ipRows.map(r => [`<b>${r[0]}</b>`, { v: r[1], c: "mono" }, { v: r[2], c: "mono" }, { v: r[3], c: "mono" }, r[4]])) +
        bi(`<ul><li>Tous les PCs de LAN1 ont une IP en <b>192.168.1.x</b> et la passerelle <b>192.168.1.1</b> ; tous ceux de LAN2 sont en <b>192.168.2.x</b> avec <b>192.168.2.1</b>. Peu importe le switch ou le hub sur lequel ils sont branchés.</li><li><b>PCs derrière le hub</b> : un hub n'est qu'un répéteur de couche 1. Il prolonge le câble de Switch3 sans créer de frontière. PC8-PC10 sont donc dans le <b>même LAN</b> que PC6-PC7.</li><li><b>Hub</b> : <b>aucune IP</b>, il ne lit même pas les trames.</li><li><b>Switchs</b> : <b>aucune IP n'est nécessaire</b> pour commuter. Une IP de gestion sur VLAN1 (ex. Switch1 = 192.168.1.2, Switch3 = 192.168.2.2, avec ip default-gateway) ne sert qu'à les administrer par Telnet, comme au TP6.</li></ul>`,
          `<ul><li>كل حواسيب LAN1 عناوينها <b>192.168.1.x</b> وبوابتها <b>192.168.1.1</b>، وكل حواسيب LAN2 عناوينها <b>192.168.2.x</b> وبوابتها <b>192.168.2.1</b>، مهما كان المبدّل أو الموزّع الموصولة به.</li><li><b>الحواسيب خلف الموزّع</b>: الموزّع مجرد مكرّر من الطبقة 1، يمدّد كابل Switch3 دون أن ينشئ حدودًا، لذلك PC8-PC10 في <b>نفس الشبكة</b> مع PC6-PC7.</li><li><b>الموزّع</b>: <b>بلا عنوان IP</b>، ولا يقرأ الإطارات أصلًا.</li><li><b>المبدّلات</b>: <b>لا تحتاج عنوان IP</b> لتعمل. عنوان إدارة على VLAN1 (مثل Switch1 = 192.168.1.2) مع ip default-gateway مفيد فقط لإدارتها بـ Telnet كما في TP6.</li></ul>`)) +
      sec("domaines", "Domaines de collision et de diffusion", "مجالات التصادم والبث", chips("ex") +
        tbl([th("Domaine", "المجال"), th("Nombre", "العدد"), th("Détail", "التفصيل")], [
          [th("Diffusion (broadcast)", "البث"), { v: "2", c: "mono" }, "LAN1 et LAN2 : une par interface de routeur · واحد لكل واجهة موجّه"],
          [th("Collision — LAN1", "التصادم في LAN1"), { v: "7", c: "mono" }, "R–S1, S1–S2, S1–PC1, S1–PC2, S1–PC3, S2–PC4, S2–PC5 : chaque port de switch est un domaine"],
          [th("Collision — LAN2", "التصادم في LAN2"), { v: "4", c: "mono" }, "R–S3, S3–PC6, S3–PC7, et <b>un seul</b> pour S3–Hub + PC8 + PC9 + PC10 (le hub ne sépare rien)"],
          [th("Collision — total", "المجموع"), { v: "11", c: "mono" }, ""]])) +
      sec("config", "Configuration complète", "الإعداد الكامل", chips("ex") +
        code(`Router>enable
Router#configure terminal
Router(config)#interface fastethernet 0/0
Router(config-if)#ip address 192.168.1.1 255.255.255.0
Router(config-if)#no shutdown
Router(config-if)#exit
Router(config)#interface fastethernet 1/0
Router(config-if)#ip address 192.168.2.1 255.255.255.0
Router(config-if)#no shutdown
Router(config-if)#end
Router#show ip interface brief`, "Routeur") +
        out(`Interface              IP-Address      OK? Method Status                Protocol
FastEthernet0/0        192.168.1.1     YES manual up                    up
FastEthernet1/0        192.168.2.1     YES manual up                    up
Serial2/0              unassigned      YES unset  administratively down down
Serial3/0              unassigned      YES unset  administratively down down`, "show ip interface brief attendu (illustratif)") +
        code(`Switch>enable
Switch#configure terminal
Switch(config)#hostname Switch1
Switch1(config)#interface vlan 1
Switch1(config-if)#ip address 192.168.1.2 255.255.255.0
Switch1(config-if)#no shutdown
Switch1(config-if)#exit
Switch1(config)#ip default-gateway 192.168.1.1
Switch1(config)#line vty 0 15
Switch1(config-line)#password cisco-line
Switch1(config-line)#login
Switch1(config-line)#exit
Switch1(config)#enable secret cisco
Switch1(config)#end`, "Optionnel : administration de Switch1 par Telnet (comme TP6)") +
        steps([["Construire : 1 Router-PT, 3 switchs 2950-24, 1 Hub-PT, 10 PC-PT.", "البناء: موجّه، 3 مبدّلات، موزّع، 10 حواسيب."], ["Câbler : droits partout, sauf <b>Switch1–Switch2</b> et <b>Switch3–Hub</b> en <b>croisé</b>.", "التوصيل: مستقيم في كل مكان ما عدا <b>Switch1–Switch2</b> و <b>Switch3–الموزّع</b> بكابل <b>متقاطع</b>."], ["Configurer le routeur (bloc ci-dessus) : ses voyants passent au vert.", "ضبط الموجّه فتصير مؤشراته خضراء."], ["Configurer IP, masque et passerelle des 10 PCs selon le tableau.", "ضبط العنوان والقناع والبوابة للحواسيب العشرة حسب الجدول."], ["Tester : ping local, ping passerelle, ping distant ; puis show mac-address-table sur Switch1 et arp -a sur un PC.", "الاختبار: ping محلي، ثم نحو البوابة، ثم بعيد؛ ثم show mac-address-table و arp -a."]])) +
      sec("tests", "Tests et résultats attendus", "الاختبارات والنتائج المتوقعة", chips("ex") +
        tbl([th("Test", "الاختبار"), th("Résultat attendu", "النتيجة"), th("Ce que cela prouve", "ماذا يثبت")], [
          ["PC1 → 192.168.1.12 (PC2)", { v: "Reply, TTL=128", c: "ok" }, "Switch1 et câbles PC OK"], ["PC1 → 192.168.1.21 (PC4)", { v: "Reply, TTL=128", c: "ok" }, "câble croisé S1–S2 OK"], ["PC1 → 192.168.1.1", { v: "Reply", c: "ok" }, "Fa0/0 active, passerelle joignable"],
          ["PC1 → 192.168.2.1", { v: "Reply", c: "ok" }, "le routeur répond pour Fa1/0"], ["PC1 → 192.168.2.22 (PC9)", { v: "1re fois : 1 perte possible, puis Reply TTL=127", c: "ok" }, "routage + hub + passerelle de PC9 OK"],
          ["Switch1# show mac-address-table", "MAC de PC4 et PC5 sur Fa0/2 ; MAC du routeur sur Fa0/1", "apprentissage à travers la cascade"], ["PC1 : arp -a après ping de PC9", "seulement 192.168.1.1 (et les PCs locaux pingés)", "ARP reste dans LAN1"]])) +
      sec("panne", "Pannes typiques de ce scénario", "أعطال نموذجية في هذا السيناريو", chips("ex") +
        tbl([th("Symptôme", "العَرَض"), th("Cause probable", "السبب المحتمل"), th("Vérification / correction", "التحقق / الإصلاح")], [
          ["PC4 et PC5 ne joignent personne, liens S1–S2 rouges", "câble droit entre deux switchs (selon modèle et version)", "remplacer par un croisé"], ["LAN1 fonctionne, LAN2 injoignable depuis LAN1", "Fa1/0 en shutdown ou sans IP", "show ip interface brief → no shutdown"],
          ["Seul PC9 ne sort pas du LAN", "passerelle de PC9 fausse (ex. 192.168.1.1)", "corriger : 192.168.2.1"], ["PC8 joint PC9 mais pas PC6", "lien Switch3–Hub mal câblé (droit)", "câble croisé, voyants verts"],
          ["PC3 joint LAN2 mais pas PC1 (même LAN)", "masque de PC3 erroné (ex. /16) ou IP en double", "ipconfig, corriger"]])) +
      sec("variante", "Variante 2 : autres effectifs, autres adresses", "النسخة 2: أعداد وعناوين أخرى", chips("ex") + bi(
        `<p><b>Énoncé</b> : on dispose de <span class="term">172.16.0.0/24</span>. LAN1 : Switch1 (2 PCs) en cascade avec Switch2 (3 PCs). LAN2 : Switch3 (1 PC) relié à un Hub (2 PCs). Le routeur prend la <b>dernière</b> adresse utilisable de chaque LAN. Découper en 2 sous-réseaux égaux et donner tout l'adressage.</p>`,
        `<p><b>نص التمرين</b>: لدينا <span class="term">172.16.0.0/24</span>. LAN1: Switch1 (حاسوبان) متسلسل مع Switch2 (3 حواسيب). LAN2: Switch3 (حاسوب واحد) موصول بموزّع (حاسوبان). يأخذ الموجّه <b>آخر</b> عنوان صالح في كل شبكة. قسّم إلى شبكتين متساويتين وأعطِ كل العناوين.</p>`) +
        `<div class="reveal-box qa"><div class="reveal"><button class="btn ghost" type="button" data-reveal>Afficher la réponse · إظهار الجواب</button></div><div class="qa-a" hidden>` +
        bi(`<p>2 sous-réseaux → s = 1 bit emprunté → <b>/25 = 255.255.255.128</b>, 126 hôtes chacun. LAN1 = <b>172.16.0.0/25</b> (hôtes .1-.126, diffusion .127), passerelle <b>172.16.0.126</b>. LAN2 = <b>172.16.0.128/25</b> (hôtes .129-.254, diffusion .255), passerelle <b>172.16.0.254</b>.</p>`, `<p>شبكتان ← نستعير بتًا واحدًا ← <b>/25 = 255.255.255.128</b> و 126 مضيفًا لكل شبكة. LAN1 = <b>172.16.0.0/25</b> (المضيفون ‎.1 إلى ‎.126 والبث ‎.127) وبوابتها <b>172.16.0.126</b>. LAN2 = <b>172.16.0.128/25</b> (‎.129 إلى ‎.254 والبث ‎.255) وبوابتها <b>172.16.0.254</b>.</p>`) +
        tbl([th("Équipement", "الجهاز"), "IP", th("Masque", "القناع"), th("Passerelle", "البوابة")], [["R Fa0/0", "172.16.0.126", "255.255.255.128", "—"], ["R Fa1/0", "172.16.0.254", "255.255.255.128", "—"], ["PCa, PCb (Switch1)", "172.16.0.1 / .2", "255.255.255.128", "172.16.0.126"], ["PCc, PCd, PCe (Switch2)", "172.16.0.3 / .4 / .5", "255.255.255.128", "172.16.0.126"], ["PCf (Switch3)", "172.16.0.129", "255.255.255.128", "172.16.0.254"], ["PCg, PCh (Hub)", "172.16.0.130 / .131", "255.255.255.128", "172.16.0.254"]].map(r => r.map(c => ({ v: c, c: "mono" })))) +
        code(`Router(config)#interface fastethernet 0/0
Router(config-if)#ip address 172.16.0.126 255.255.255.128
Router(config-if)#no shutdown
Router(config-if)#interface fastethernet 1/0
Router(config-if)#ip address 172.16.0.254 255.255.255.128
Router(config-if)#no shutdown`, "Routeur — variante 2") +
        note("ok", "Vérification : 172.16.0.126 ET 255.255.255.128 = 172.16.0.0 ✔ (dans LAN1) ; 172.16.0.254 ET masque = 172.16.0.128 ✔ (dans LAN2). Domaines : diffusion = 2 ; collision = LAN1 : 7 (R–S1, S1–S2, 2 PCs, 3 PCs) ; LAN2 : 3 (R–S3, S3–PCf, S3–Hub + 2 PCs) → 10.", "التحقق: 172.16.0.126 AND القناع = 172.16.0.0 ✔، و 172.16.0.254 AND القناع = 172.16.0.128 ✔. مجالات البث = 2، ومجالات التصادم: LAN1 = 7 و LAN2 = 3، المجموع 10.") + `</div></div>`)
  });
})();
