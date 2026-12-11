/* ref.js — glossaire et rapport de couverture des sources */
(function () {
  const { bi, sec, chips, note, tbl, th } = H;
  window.GLOSSARY = [
    ["Adresse IP", "عنوان IP", "Adresse logique de 32 bits (IPv4) d'une interface, écrite en 4 octets décimaux.", "عنوان منطقي من 32 بتًا لواجهة، يُكتب في أربعة أعداد عشرية."],
    ["Adresse MAC", "عنوان MAC", "Adresse physique de 48 bits gravée dans la carte réseau, écrite en hexadécimal.", "عنوان فيزيائي من 48 بتًا مسجل في بطاقة الشبكة، يُكتب بالست عشري."],
    ["Adresse réseau", "عنوان الشبكة", "Première adresse d'un réseau : tous les bits d'hôte à 0. Non attribuable.", "أول عنوان في الشبكة، كل بتات المضيف 0، لا يُعطى لجهاز."],
    ["Adresse de diffusion", "عنوان البث", "Dernière adresse d'un réseau : bits d'hôte à 1. Un paquet envoyé à cette adresse touche tous les hôtes.", "آخر عنوان في الشبكة، كل بتات المضيف 1، يصل إلى كل الأجهزة."],
    ["ARP", "بروتوكول ARP", "Address Resolution Protocol : trouve la MAC qui correspond à une IP du même réseau.", "بروتوكول يجد عنوان MAC المقابل لعنوان IP في نفس الشبكة."],
    ["Auto-MDIX", "Auto-MDIX", "Fonction d'un port qui détecte et corrige le type de câble ; un câble droit marche alors partout.", "ميزة في المنفذ تكتشف نوع الكابل وتصححه تلقائيًا."],
    ["Bande passante", "عرض النطاق", "Débit maximal d'un lien, en bit/s (10, 100, 1000 Mbit/s…).", "أقصى معدل نقل للرابط بالبت في الثانية."],
    ["Bit", "بت", "Plus petite unité d'information : 0 ou 1.", "أصغر وحدة معلومات: 0 أو 1."],
    ["Câble console (rollover)", "كابل console", "Câble bleu clair qui relie le port série d'un PC au port console d'un équipement Cisco.", "كابل يربط المنفذ التسلسلي للحاسوب بمنفذ console لجهاز سيسكو."],
    ["Câble croisé", "كابل متقاطع", "Câble T568A d'un côté et T568B de l'autre ; relie deux équipements de même famille.", "كابل بمعيار A في طرف و B في الآخر، يربط جهازين من نفس العائلة."],
    ["Câble droit", "كابل مستقيم", "Même norme aux deux extrémités ; relie des équipements de familles différentes.", "نفس المعيار في الطرفين، يربط جهازين من عائلتين مختلفتين."],
    ["Carte réseau (NIC)", "بطاقة الشبكة", "Interface matérielle qui relie un ordinateur au réseau ; porte la MAC.", "عتاد يربط الحاسوب بالشبكة ويحمل عنوان MAC."],
    ["Classe d'adresse", "فئة العنوان", "Ancien découpage IPv4 (A, B, C, D, E) selon le premier octet ; donne le masque par défaut.", "تقسيم قديم حسب البايت الأول يحدد القناع الافتراضي."],
    ["CIDR", "CIDR", "Notation /n du masque : nombre de bits à 1 (ex. /24).", "كتابة القناع بالصيغة ‎/n أي عدد البتات 1."],
    ["CLI", "واجهة الأوامر", "Command-Line Interface : interface en lignes de commande de Cisco IOS.", "واجهة الأوامر النصية في Cisco IOS."],
    ["Coaxial", "الكابل المحوري", "Câble à âme centrale et blindage ; ancien support Ethernet (connecteurs BNC).", "كابل بنواة مركزية وغلاف واقٍ، استُعمل قديمًا."],
    ["Collision", "تصادم", "Deux trames émises en même temps sur un support partagé se détruisent.", "إطاران يُرسلان في نفس الوقت على وسط مشترك فيتلفان."],
    ["Domaine de collision", "مجال التصادم", "Zone où deux émissions simultanées entrent en collision ; le switch et le routeur la coupent, le hub non.", "منطقة يحدث فيها التصادم؛ يقسمها المبدّل والموجّه لا الموزّع."],
    ["Domaine de diffusion", "مجال البث", "Ensemble des hôtes qui reçoivent une diffusion ; seul le routeur le coupe.", "مجموعة الأجهزة التي تستقبل البث؛ يقسمه الموجّه فقط."],
    ["enable password", "enable password", "Mot de passe du mode privilégié, en clair dans la configuration.", "كلمة مرور الوضع المميز، تظهر مقروءة."],
    ["enable secret", "enable secret", "Mot de passe du mode privilégié haché (MD5, type 5) ; prioritaire.", "كلمة مرور الوضع المميز مشفرة ولها الأولوية."],
    ["Ethernet", "إيثرنت", "Technologie de réseau local la plus répandue (normes IEEE 802.3).", "تقنية الشبكات المحلية الأكثر انتشارًا."],
    ["FastEthernet (Fa)", "FastEthernet", "Interface Ethernet à 100 Mbit/s (ex. Fa0/0).", "واجهة إيثرنت بسرعة 100 ميغابت/ث."],
    ["Fibre optique", "الألياف البصرية", "Support qui transporte la lumière ; longues distances, insensible aux perturbations électriques.", "وسط ينقل الضوء لمسافات طويلة دون تشويش كهربائي."],
    ["Hôte", "مضيف", "Équipement terminal qui a une adresse IP (PC, serveur, imprimante).", "جهاز طرفي له عنوان IP."],
    ["Hub (concentrateur)", "الموزّع", "Équipement de couche 1 qui répète les bits reçus sur tous ses ports.", "جهاز في الطبقة 1 يكرر البتات على كل منافذه."],
    ["ICMP", "ICMP", "Protocole de messages de contrôle d'IP ; utilisé par ping.", "بروتوكول رسائل التحكم الذي يستعمله ping."],
    ["Interface", "واجهة", "Point de connexion d'un équipement au réseau (port).", "نقطة اتصال الجهاز بالشبكة (منفذ)."],
    ["IOS", "IOS", "Internetwork Operating System : système d'exploitation des routeurs et switchs Cisco.", "نظام تشغيل أجهزة سيسكو."],
    ["ipconfig", "ipconfig", "Commande Windows qui affiche la configuration IP ; /all ajoute la MAC.", "أمر ويندوز يعرض إعدادات IP، و ‎/all يضيف MAC."],
    ["LAN", "شبكة محلية", "Local Area Network : réseau d'une salle, d'un bâtiment.", "شبكة قاعة أو مبنى."],
    ["Lien série", "رابط تسلسلي", "Liaison WAN entre routeurs (éclair rouge dans Packet Tracer).", "رابط WAN بين الموجّهات."],
    ["line vty", "line vty", "Lignes de terminal virtuel utilisées par les sessions Telnet/SSH.", "خطوط الطرفية الافتراضية لجلسات Telnet."],
    ["login", "login", "Commande de ligne qui oblige à saisir le mot de passe de ligne.", "أمر يفرض إدخال كلمة مرور الخط."],
    ["Masque de sous-réseau", "قناع الشبكة الفرعية", "Suite de 32 bits (1 puis 0) qui sépare la partie réseau de la partie hôte.", "32 بتًا تفصل جزء الشبكة عن جزء المضيف."],
    ["Mode privilégié", "الوضع المميز", "Mode IOS (#) qui permet show, ping, et l'accès à la configuration.", "وضع IOS (#) يسمح بأوامر العرض والدخول إلى الضبط."],
    ["Mode utilisateur", "وضع المستخدم", "Premier mode IOS (>) avec des commandes limitées.", "أول وضع بأوامر محدودة."],
    ["NVRAM", "NVRAM", "Mémoire non volatile qui garde la startup-config.", "ذاكرة دائمة تحفظ إعداد بدء التشغيل."],
    ["Octet", "بايت", "Groupe de 8 bits (valeurs 0 à 255).", "مجموعة من 8 بتات (0 إلى 255)."],
    ["OSI", "نموذج OSI", "Modèle de référence en 7 couches ; les TP utilisent les couches 1 (physique), 2 (liaison) et 3 (réseau).", "نموذج مرجعي من 7 طبقات."],
    ["OTDR", "OTDR", "Réflectomètre optique : localise les défauts d'une fibre.", "جهاز يحدد أعطال الألياف."],
    ["Packet Tracer", "Packet Tracer", "Simulateur de réseaux de Cisco utilisé dans les TP.", "محاكي الشبكات من سيسكو المستعمل في الأعمال التطبيقية."],
    ["Passerelle par défaut", "البوابة الافتراضية", "Adresse du routeur à qui un hôte envoie tout ce qui sort de son réseau.", "عنوان الموجّه الذي يرسل إليه المضيف كل ما يخرج من شبكته."],
    ["Pince à sertir", "كماشة التثبيت", "Outil qui fixe le connecteur RJ45 sur le câble.", "أداة تثبت موصل RJ45 على الكابل."],
    ["ping", "ping", "Test de connectivité par messages ICMP Echo Request / Echo Reply.", "اختبار الاتصال برسائل ICMP."],
    ["Port", "منفذ", "Connecteur physique d'un équipement ; aussi numéro de service TCP/UDP (23 = Telnet).", "موصل فيزيائي، أو رقم خدمة (23 = Telnet)."],
    ["Préfixe", "البادئة", "Nombre de bits réseau, écrit /n.", "عدد بتات الشبكة."],
    ["RJ45", "RJ45", "Connecteur à 8 broches des câbles à paires torsadées.", "موصل بثمانية أسلاك للكوابل المزدوجة."],
    ["Routeur", "الموجّه", "Équipement de couche 3 qui relie des réseaux IP différents et choisit le chemin des paquets.", "جهاز في الطبقة 3 يربط شبكات IP مختلفة."],
    ["running-config", "running-config", "Configuration active en RAM ; perdue au redémarrage si non sauvegardée.", "الإعداد النشط في الذاكرة المؤقتة."],
    ["show run", "show run", "Abréviation de show running-config.", "اختصار show running-config."],
    ["SSH", "SSH", "Accès distant chiffré (TCP 22), remplaçant sûr de Telnet.", "وصول عن بعد مشفر (TCP 22)."],
    ["STP", "STP", "Spanning Tree Protocol : évite les boucles entre switchs (voyant orange au démarrage). Aussi : câble blindé Shielded Twisted Pair.", "بروتوكول يمنع الحلقات؛ وأيضًا كابل مزدوج محمي."],
    ["Sous-réseau", "شبكة فرعية", "Partie d'un réseau obtenue en empruntant des bits d'hôte.", "جزء من شبكة نحصل عليه باستعارة بتات المضيف."],
    ["Switch (commutateur)", "المبدّل", "Équipement de couche 2 qui transmet les trames selon la MAC destination.", "جهاز في الطبقة 2 يمرر الإطارات حسب MAC الوجهة."],
    ["T568A / T568B", "T568A / T568B", "Normes d'ordre des couleurs des fils dans un RJ45.", "معايير ترتيب ألوان الأسلاك."],
    ["Table ARP", "جدول ARP", "Cache des correspondances IP → MAC d'un hôte ou routeur.", "ذاكرة تطابق IP و MAC."],
    ["Table MAC (CAM)", "جدول MAC", "Table du switch : adresse MAC → port, apprise par les adresses source.", "جدول المبدّل: عنوان MAC ← منفذ."],
    ["TCP", "TCP", "Protocole de transport fiable, avec connexion ; utilisé par Telnet.", "بروتوكول نقل موثوق يستعمله Telnet."],
    ["Telnet", "Telnet", "Protocole d'accès distant en mode texte, non chiffré, TCP 23.", "بروتوكول وصول عن بعد غير مشفر."],
    ["Trame", "إطار", "Unité de données de la couche 2, avec MAC source et destination.", "وحدة بيانات الطبقة 2."],
    ["UTP", "UTP", "Unshielded Twisted Pair : paire torsadée non blindée.", "كابل مزدوج مجدول غير محمي."],
    ["VLAN 1", "VLAN 1", "VLAN par défaut du switch ; son interface virtuelle sert à l'administration IP.", "الشبكة الافتراضية للمبدّل وواجهتها للإدارة."],
    ["WAN", "شبكة واسعة", "Wide Area Network : réseau étendu reliant des sites éloignés.", "شبكة تربط مواقع بعيدة."]
  ];
  App.page({
    id: "glossaire", group: "ref", nav: "Glossaire", navAr: "المصطلحات", eyebrow: "Référence", title: "Glossaire français – arabe", titleAr: "معجم المصطلحات فرنسي – عربي",
    body: () => sec("gl", `${window.GLOSSARY.length} termes`, `${window.GLOSSARY.length} مصطلحًا`, chips("exp") + `<div data-widget="glossary"></div>`)
  });

  const T = (a, b, c, d, e) => [a, b, c, d, e];
  App.page({
    id: "sources", group: "ref", nav: "Sources et couverture", navAr: "المصادر والتغطية", eyebrow: "Référence · transparence", title: "Sources, couverture et limites", titleAr: "المصادر والتغطية والحدود",
    body: () =>
      sec("fichiers", "Fichiers analysés", "الملفات المدروسة", chips("off") + tbl([th("Fichier", "الملف"), th("Contenu", "المحتوى"), th("Pages imprimées", "الصفحات"), th("Utilisation", "الاستعمال")], [
        ["Tout les TP.pdf", "Cahier complet (92 pages PDF ; page PDF = page imprimée + 6)", "1 – 85", "Référence principale ; annexes A à E"],
        ["Cahier des Travaux Pratiques-7-14 (2).pdf", "TP1", "1 – 8", "Identique au cahier complet (doublon)"],
        ["Cahier des Travaux Pratiques-17-26.pdf", "TP2", "11 – 20", "Doublon"], ["Cahier des Travaux Pratiques-29-36 (2).pdf", "TP3", "23 – 30", "Doublon"],
        ["Cahier des Travaux Pratiques-39-45.pdf", "TP4", "33 – 39", "Doublon"], ["Cahier des Travaux Pratiques-48-51.pdf", "TP5", "42 – 45", "Doublon"], ["Cahier des Travaux Pratiques-54-59.pdf", "TP6", "48 – 52", "Doublon"],
        ["Screenshot 2026-10-30 210219.png", "Annonce sans rapport avec le module", "—", "<b>Exclu</b>"]]) +
        bi(`<p>Les figures reproduites sur ce site sont extraites du cahier ; chaque figure indique sa page. Auteurs du cahier : Doukha Zouina, Djouama Amir, Bouziane Nabila, Medjahed Djamila (USTHB).</p>`, `<p>الصور المعروضة مستخرجة من الكراس مع ذكر الصفحة. مؤلفو الكراس: دوخة زوينة، جواما أمير، بوزيان نبيلة، مجاهد جميلة (جامعة هواري بومدين).</p>`)) +
      sec("couverture", "Couverture par TP", "التغطية حسب العمل التطبيقي", tbl([th("Partie", "الجزء"), th("Pages", "الصفحات"), th("Contenu du cahier", "محتوى الكراس"), th("Sur le site", "في الموقع"), th("Statut", "الحالة")], [
        T("TP1", "1 – 10", "Câbles, normes, outils, Packet Tracer, schéma de la salle", "Pages Bases (équipements, câbles) + TP1 + TP1-Q1", "Couvert"),
        T("TP2", "11 – 20", "Réseau PC–PC, ping, partage de dossier, switch", "TP2, 2 topologies interactives, TP2-Q1 à Q4", "Couvert"),
        T("TP3", "23 – 30", "Routeur, CLI, passerelle, découpage /26", "TP3, simulateur CLI, TP3-Q1 à Q12, exercices", "Couvert"),
        T("TP4", "33 – 39", "Hub vs switch, MAC, simulation", "TP4, 4 topologies animées, TP4-Q1 à Q17", "Couvert"),
        T("TP5", "42 – 45", "ARP local et distant", "TP5, animations ARP, TP5-Q1 à Q19", "Couvert"),
        T("TP6", "48 – 52", "Telnet, VLAN1, VTY, mots de passe", "TP6, simulateur CLI, TP6-Q1 à Q10, note SSH", "Couvert"),
        T("TP7 – TP8", "53 – 72", "Wireshark ; routage statique", "—", "<b>Hors programme</b> (consigne de l'enseignant : arrêt au TP6)"),
        T("Annexe A", "73 – 75", "Partage de dossier sous Windows", "TP2", "Couvert"),
        T("Annexe B", "76 – 77", "Ajout d'un module d'interface (Router-PT)", "Équipements, TP3", "Couvert"),
        T("Annexe C", "78 – 80", "Modes et commandes IOS", "Commandes Cisco IOS", "Couvert"),
        T("Annexe D", "81 – 83", "12 problèmes d'adressage IPv4", "Calculs (12 solutions détaillées)", "Couvert"),
        T("Annexe E", "84 – 85", "Synthèse sous-réseaux (routage statique)", "Seulement comme preuve des couleurs de liens", "Partiel (dépend du TP8)")].map(r => r.map((c, i) => i === 4 && c === "Couvert" ? { v: "Couvert · مغطى", c: "ok" } : c)))) +
      sec("statuts", "Ce qui est officiel et ce qui est ajouté", "ما هو رسمي وما هو مضاف", tbl([th("Étiquette", "الوسم"), th("Sens", "المعنى")], [
        [H.chip("off"), "Énoncé, tableau, commande ou figure repris du cahier, avec la page."], [H.chip("exp"), "Explication écrite pour ce site à partir du cours."],
        [H.chip("sup"), "Information correcte mais absente du cahier (ex. show ip interface brief, Auto-MDIX, SSH)."], [H.chip("ex"), "Exercice inventé pour l'entraînement."], [H.chip("exam"), "Sujet d'examen blanc, non officiel."]]) +
        note("warn", "Les adresses MAC, les sorties de commandes et certaines adresses IP non fixées par le cahier sont <b>illustratives</b> ou <b>proposées</b>, et marquées comme telles. Dans Packet Tracer, vos valeurs seront différentes.", "عناوين MAC ومخرجات الأوامر وبعض عناوين IP غير المحددة في الكراس <b>توضيحية</b> أو <b>مقترحة</b>، وقيمك في Packet Tracer ستختلف.")) +
      sec("ambig", "Ambiguïtés relevées dans le cahier", "الغموض الملاحظ في الكراس", tbl([th("Endroit", "المكان"), th("Constat", "الملاحظة"), th("Choix du site", "اختيار الموقع")], [
        ["TP3 Tâche 3, p. 28-29", "L'énoncé parle de 3 LAN (Fa0/0, Fa0/1, Fa0/2) mais la figure n'en montre que 2 (Fa0/0, Fa1/0).", "Solution donnée pour 3 LAN ; LAN3 présenté comme option."],
        ["TP3, tableau p. 26", "Colonnes décalées à la mise en page.", "Tableau réaligné, valeurs inchangées."],
        ["TP4 Tâche 4", "Mentionne la topologie 2 puis la topologie 3.", "Les deux cas sont traités."],
        ["TP6 étape 2, p. 49", "Le bloc de commandes reprend en (config)# juste après end.", "Signalé : il faut retaper configure terminal."],
        ["TP2, p. 19", "Point orange sur le lien de PC2.", "Expliqué comme état STP transitoire (convention Packet Tracer, selon version)."]])) +
      sec("ajout-tp", "Ajouter un futur TP", "إضافة عمل تطبيقي لاحق", chips("sup") + bi(`<p>Le site est modulaire : un nouveau TP = un fichier <span class="term">js/content/tp7.js</span> qui appelle <span class="term">App.page({...})</span>, ajoute ses questions à <span class="term">H.QA</span> (tp: 7) et éventuellement ses topologies avec <span class="term">Topo.def</span>. Il suffit ensuite de l'ajouter dans index.html ; la navigation, la recherche, la banque Q&R et la progression se mettent à jour seules. Voir README.md.</p>`, `<p>الموقع مقسم إلى وحدات: يكفي ملف جديد يستدعي App.page ويضيف أسئلته إلى H.QA، ثم يُضاف إلى index.html، فتتحدث القوائم والبحث وبنك الأسئلة تلقائيًا.</p>`))
  });
})();
