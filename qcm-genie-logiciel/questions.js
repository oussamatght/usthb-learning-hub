// Banque de QCM – Génie logiciel / UML
// q(cat, source, question, options, bonnes_reponses(indices), explication)
const Q = [];
const q = (cat, src, text, opts, ans, why) => Q.push({ cat, src, text, opts, ans, why });
const vf = (cat, src, text, val, why) => Q.push({ cat, src, text, opts: ["Vrai", "Faux"], ans: [val ? 0 : 1], why, vf: true });

const C = {
  gl: "Génie logiciel & cycle de vie",
  mod: "Modularité & qualité",
  poo: "Orienté objet",
  rel: "Classes & relations",
  uc: "Cas d'utilisation",
  uml: "Diagrammes UML",
  app: "Étude de cas (agence immobilière)",
};

/* ============ SOURCE : ton cours (QCM collés) ============ */
const S1 = "Cours";
q(C.rel, S1, "Les multiplicités peuvent être exprimées sur les relations suivantes :", ["La relation d'agrégation", "La relation d'héritage", "La relation d'association", "Transitive"], [0, 2], "Multiplicité = عدد الـ objets المرتبطين. تتكتب على association و agrégation (نوع من association). الوراثة ما فيهاش multiplicité.");
q(C.rel, S1, "L'héritage est une relation entre classes qui est :", ["Réflexive", "Symétrique", "Transitive"], [2], "Animal ← Mammifère ← Chien : Chien يرث حتى من Animal = transitive. ماشي symétrique (Animal ما يرثش من Chien) ولا réflexive.");
q(C.poo, S1, "Une classe abstraite est une classe :", ["contenant au moins une méthode abstraite", "contenant au moins un attribut abstrait", "qui ne peut être instanciée"], [0, 2], "Classe abstraite ما نقدروش ننشئو منها objet (instanciation). وعادة فيها méthode abstraite. 'Attribut abstrait' ما كاش.");
q(C.rel, S1, "L'agrégation représente une association :", ["transitive", "d'appartenance simple", "d'appartenance forte « physique »"], [1], "Agrégation = احتواء ضعيف (appartenance simple). الاحتواء القوي هو composition.");
q(C.gl, S1, "La phase de vérification permet de tester si le logiciel réalisé :", ["correspond aux besoins exprimés par le client", "est efficace", "est conforme aux documents de spécification / conception"], [2], "Vérification = بنينا المنتج صح؟ (مطابق للمواصفات). Validation = بنينا المنتج لي حاب الكليان؟");
q(C.gl, S1, "Un des avantages du modèle de cycle de vie en incrément est que :", ["il convient aux applications de petite taille", "les premières étapes planifient les tests des dernières étapes", "le développement est moins complexe à chaque itération"], [2], "نقسمو المشروع لأجزاء صغيرة (incréments) كل مرة نبني جزء → التعقيد أقل.");
q(C.gl, S1, "Les différences entre modèle et prototype sont :", ["Un prototype est une réalisation ou maquette d'un modèle", "Un prototype est un modèle conceptuel", "Un prototype est jetable alors qu'un modèle est évolutif", "Le modèle est une représentation conceptuelle", "Un prototype est un modèle d'analyse"], [0, 2, 3], "Modèle = تمثيل conceptuel قابل للتطور. Prototype = maquette/تجسيد للنموذج وغالبا يترمى (jetable).");
q(C.mod, S1, "Pour qu'un logiciel soit extensible et réutilisable, il faut qu'il soit découpé en modules à :", ["Faible cohésion et fort couplage", "Forte cohésion et fort couplage", "Forte cohésion et faible couplage", "Faible cohésion et faible couplage"], [2], "القاعدة الذهبية: forte cohésion (module يخدم هدف واحد) + faible couplage (يعتمد قليل على الآخرين).");
q(C.poo, S1, "L'héritage :", ["permet la réutilisation", "facilite la modélisation en regroupant ce qui est commun aux classes de ce qui ne l'est pas", "permet de propager la valeur d'un attribut d'une classe vers ses sous-classes", "n'est pas défini pendant l'analyse, mais seulement plus tard à l'implémentation"], [0, 1], "الوراثة تعاود استعمال الكود وتجمع المشترك في super-classe. تنقل التعريف ماشي القيمة، وتتحدد في analyse/conception.");
q(C.poo, S1, "Dans le paradigme orienté objet, une méthode est placée dans une classe :", ["dont seules les méthodes internes y font appel", "qui présente la fonction de cette méthode", "qui contient les variables d'instance que cette méthode manipule"], [2], "Méthode تتحط في الـ classe لي فيها الـ attributs لي تخدم عليهم.");

const S2 = "Test 2014/2015";
vf(C.mod, S2, "Approche structurée : l'unité de base de construction des logiciels est la fonction.", true, "في المقاربة الهيكلية نبنيو بالدوال (fonctions).");
vf(C.mod, S2, "Approche structurée : les variables partagées sont un moyen de communication fréquemment utilisé.", true, "الدوال تتواصل بالمتغيرات المشتركة.");
vf(C.mod, S2, "Approche structurée : l'état du système est distribué.", false, "في المقاربة الهيكلية الحالة (état) تكون centralisée (données مشتركة)، ماشي موزعة. التوزيع هو في الكائنات.");
vf(C.mod, S2, "Approche structurée : le couplage entre modules est fréquemment fort.", true, "المتغيرات المشتركة = couplage قوي.");
vf(C.mod, S2, "Approche structurée : cette approche favorise la maintenabilité des logiciels.", false, "Couplage قوي = صيانة صعبة. OO أحسن.");
vf(C.poo, S2, "Approche orientée objet : la conception des modèles de données est séparée de celle des traitements.", false, "في OO الداتا والمعالجة مجموعين في الـ classe. الفصل هو في الهيكلية.");
vf(C.poo, S2, "L'approche orientée objet favorise la réutilisation des logiciels.", true, "بالوراثة والـ composition نعاودو استعمال الكود.");
vf(C.poo, S2, "Un logiciel orienté objet est constitué d'objets ayant des responsabilités.", true, "كل objet عندو مسؤولية محددة.");
vf(C.poo, S2, "L'héritage consiste à interdire les accès externes à la structure interne d'un objet.", false, "هذا هو encapsulation ماشي héritage.");
vf(C.poo, S2, "L'abstraction des données consiste à rendre les attributs et méthodes d'un objet accessibles aux autres objets.", false, "Abstraction = نظهرو الضروري ونخبيو التفاصيل.");
vf(C.poo, S2, "L'interface d'un objet est l'ensemble de ses méthodes publiques.", true, "الواجهة = العمليات العامة (publiques).");
vf(C.poo, S2, "L'encapsulation favorise la maintenabilité des logiciels.", true, "نبدلو الداخل بلا ما نكسرو الباقي.");
vf(C.poo, S2, "La classe est une instance d'un objet.", false, "العكس: الـ objet هو instance تاع classe.");
vf(C.poo, S2, "Un objet ne peut exister sans sa classe d'appartenance.", true, "كل objet ينشأ من classe.");
vf(C.poo, S2, "L'héritage est un mécanisme qui implémente la généralisation des classes.", true, "Héritage = الآلية، généralisation = المفهوم.");
vf(C.uc, S2, "Dans un cas d'utilisation, un acteur est toujours un être humain.", false, "Acteur يقدر يكون système externe، جهاز، service...");
vf(C.rel, S2, "La composition est une agrégation faible.", false, "Composition = agrégation قوية.");
vf(C.rel, S2, "Une classe d'association encapsule les informations concernant une association.", true, "مثل Inscription بين Étudiant و Module (date, note).");
vf(C.uml, S2, "La modélisation UML vise à faciliter la communication des idées.", true, "UML لغة تواصل بين المحلل والمبرمج والكليان.");
vf(C.uml, S2, "Il est possible de documenter un diagramme de cas d'utilisation à l'aide des autres diagrammes dynamiques d'UML.", true, "نشرحو use case بـ séquence/activité.");

q(C.uml, S2, "UML est :", ["un langage de modélisation orientée objet", "une méthode de modélisation orientée objet", "à la fois un langage et une méthode"], [0], "UML = langage (notation). ما يقولكش كيفاش تخدم (هذي هي méthode).");
q(C.uml, S2, "Un modèle UML consiste en :", ["une vue (description) abstraite d'un système à informatiser", "une portion du code source du logiciel"], [0], "Modèle = تمثيل مجرد، ماشي كود.");
q(C.uml, S2, "UML est un langage graphique qui couvre les phases suivantes :", ["Analyse", "Conception", "Codage", "Test", "Maintenance"], [0, 1], "UML نستعملوه أساسا في analyse و conception.");
q(C.uc, S2, "Un cas d'utilisation est une :", ["description d'une fonctionnalité dans le futur système", "description des classes d'objets du futur système", "description des interactions entre les objets du futur système"], [0], "Use case = fonctionnalité يشوفها المستخدم.");
q(C.uc, S2, "Une relation d'inclusion du cas A vers le cas B définit que :", ["A invoque toujours B", "A invoque B sous certaines conditions", "A hérite de B"], [0], "Include = دايما / إلزامي.");
q(C.uc, S2, "Une relation d'extension du cas B vers le cas A définit que :", ["A invoque toujours B", "A invoque B sous certaines conditions", "B hérite de A"], [1], "Extend = اختياري / بشرط.");
q(C.uc, S2, "Une relation de généralisation du cas B vers le cas A définit que :", ["B invoque toujours A", "B invoque A sous certaines conditions", "B hérite de toutes les propriétés et associations de A"], [2], "Généralisation = héritage بين use cases.");
q(C.poo, S2, "Les objets communiquent par :", ["l'utilisation de variables partagées", "l'envoi de messages", "l'accès direct aux informations internes des objets"], [1], "في OO: envoi de messages (appel de méthode).");
q(C.rel, S2, "Les relations suivantes entre classes sont des abstractions des liens entre leurs objets :", ["Relation d'agrégation", "Relation d'héritage", "Relation d'association"], [0, 2], "Association و agrégation = تجريد لـ liens بين objets. الوراثة بين classes فقط.");
q(C.rel, S2, "Les informations générales sont mises en commun dans :", ["les super-classes", "les sous-classes"], [0], "المشترك فوق (super-classe)، الخاص تحت.");
q(C.rel, S2, "L'association est une relation entre classes qui peut être :", ["Réflexive", "Symétrique", "Transitive"], [0, 1], "Association تقدر تكون réflexive (Personne—Personne) و symétrique. ماشي transitive.");
q(C.rel, S2, "L'héritage est une relation entre classes qui est :", ["Réflexive", "Symétrique", "Transitive"], [2], "Héritage = transitive.");
q(C.rel, S2, "La composition est une forme d'agrégation avec un couplage plus fort où :", ["les composants ne sont pas partageables", "la destruction de l'agrégat entraîne la destruction des composants", "la destruction de l'agrégat n'entraîne pas la destruction des composants", "la multiplicité maximale côté conteneur ne doit pas excéder 1"], [0, 1, 3], "Composition: الأجزاء ما تتشاركش، تموت مع الكل، والحاوية واحدة (max 1).");
q(C.rel, S2, "L'agrégation est une forme de couplage entre abstractions où :", ["les composants ne sont pas partageables", "la destruction de l'agrégat entraîne la destruction des composants", "la destruction de l'agrégat n'entraîne pas la destruction des composants", "la multiplicité maximale côté conteneur ne doit pas excéder 1"], [2], "Agrégation: الأجزاء تبقى تعيش بعد ما الكل يتهدم.");
q(C.rel, S2, "Contrairement à l'héritage simple, l'héritage multiple permet :", ["de dériver plusieurs classes spécifiques à partir d'une seule classe générale", "de dériver une classe spécifique à partir de plusieurs classes générales", "de dériver une seule classe spécifique à partir d'une classe générale"], [1], "Multiple = classe fille عندها بزاف classes mères.");
q(C.rel, S2, "L'héritage permet de :", ["rajouter de nouveaux attributs à la classe spécifique", "rajouter de nouvelles méthodes", "redéfinir des méthodes héritées", "supprimer des attributs hérités", "supprimer des méthodes héritées"], [0, 1, 2], "نزيدو ونعاودو تعريف (redéfinition)، ما نحذفوش الموروث.");
q(C.uml, S2, "Le diagramme d'objets contient les éléments de modélisation suivants :", ["les classes", "les instances des classes", "les associations", "les liens", "les multiplicités"], [1, 3], "Diagramme d'objets = instances + liens (لقطة في وقت معين).");

const S3 = "Test 3";
q(C.gl, S3, "Le manque de maîtrise des coûts de développement de logiciels a engendré :", ["l'augmentation des prix des équipements", "la crise du logiciel", "l'augmentation des bugs dans les applications"], [1], "Crise du logiciel: تأخر، تكلفة زايدة، جودة ناقصة.");
q(C.gl, S3, "Pour maîtriser la complexité des systèmes logiciels, il convient de :", ["décomposer le problème en sous-problèmes plus simples", "engager plus de moyens matériels", "investir plus d'argent", "recruter du personnel qualifié"], [0, 3], "نقسمو المشكل + فريق مؤهل. الفلوس والعتاد وحدهم ما يحلوش التعقيد.");
q(C.gl, S3, "Le modèle de cycle de vie en spirale est adapté pour :", ["les petits projets", "les projets de taille moyenne", "les grands projets"], [2], "Spirale = gestion des risques → مشاريع كبيرة ومعقدة.");
q(C.gl, S3, "Les modèles de cycle de vie qui prennent en compte la gestion des risques sont :", ["Modèle en cascade", "Modèle en V", "Modèle en spirale", "Modèle par prototypage"], [2], "السبيرال هو لي يحلل المخاطر في كل دورة.");
q(C.uml, S3, "Quels diagrammes représentent l'aspect dynamique d'un système ?", ["Diagramme de séquences", "Diagramme d'objets", "Diagramme de classes", "Diagramme d'états-transitions", "Diagramme d'activité"], [0, 3, 4], "Dynamique: séquence, états-transitions, activité. Classes/objets = statique.");
q(C.uc, S3, "Le lien « Extend » entre deux use cases A et B (A « étend » B) signifie :", ["B est plus général que A", "A est plus général que B", "A est une possibilité de B", "B ne peut s'accomplir sans A", "Aucune réponse n'est correcte"], [2], "A اختياري يزيد على B (مثال: code promo يزيد على paiement).");

/* ============ SOURCE : PDF ACAD 2023/2024 ============ */
const S4 = "ACAD 2023/24";
q(C.mod, S4, "Pour qu'un logiciel soit extensible et réutilisable, il faut qu'il soit découpé en modules à :", ["Faible cohésion et fort couplage", "Forte cohésion et fort couplage", "Forte cohésion et faible couplage", "Faible cohésion et faible couplage"], [2], "Forte cohésion + faible couplage.");
q(C.mod, S4, "Les dépendances entre les modules logiciels augmentent si :", ["il y a des variables partagées", "l'accès aux variables locales est autorisé", "la coopération se fait uniquement par envoi de messages entre modules"], [0], "Variables partagées = couplage أقوى. المتغيرات المحلية والرسائل ما تزيدش الارتباط.");
q(C.uml, S4, "UML est :", ["un langage de modélisation orientée objet", "une méthode de modélisation orientée objet", "à la fois un langage et une méthode de modélisation orientée objet"], [0], "UML = langage.");
q(C.uml, S4, "Un modèle UML consiste en :", ["une vue (description) abstraite d'un système à informatiser", "une portion du code source du logiciel"], [0], "تمثيل مجرد ماشي كود.");
q(C.uc, S4, "Un cas d'utilisation est une :", ["description d'une fonctionnalité dans le futur système", "description des classes d'objets du futur système", "description des interactions entre les instances des classes du futur système"], [0], "Use case = fonctionnalité.");
q(C.uc, S4, "Un acteur :", ["est exclusivement l'être humain capable d'activer les cas d'utilisation", "est toute personne ou chose capable d'activer les cas d'utilisation", "peut être aussi un autre système informatique qui déclenche l'activation des cas d'utilisation", "correspond aux rôles joués par les utilisateurs du futur système", "correspond aux développeurs du futur système"], [1, 2, 3], "Acteur = rôle (مش شخص بعينو)، يقدر يكون système خارجي. ماشي exclusivement humain، وماشي المطورين.");
q(C.uc, S4, "Les descriptions des cas d'utilisation (diagrammes d'activité / narratives) servent à préciser :", ["uniquement le scénario normal", "uniquement le scénario d'exception", "les scénarios anormaux en plus du scénario nominal"], [2], "نكتبو السيناريو العادي + البدائل + الاستثناءات.");
q(C.rel, S4, "Les relations suivantes entre classes sont des abstractions des liens entre leurs objets :", ["la relation d'agrégation", "la relation d'héritage", "la relation d'association"], [0, 2], "الوراثة مش lien بين objets.");
q(C.rel, S4, "Les multiplicités peuvent être exprimées sur les relations suivantes :", ["la relation d'agrégation", "la relation d'héritage", "la relation d'association"], [0, 2], "Association + agrégation.");
q(C.rel, S4, "Les informations générales sont mises en commun dans :", ["les super-classes", "les sous-classes"], [0], "Super-classes.");
q(C.rel, S4, "L'association est une relation entre classes qui peut être :", ["Réflexive", "Symétrique", "Transitive"], [0, 1], "Réflexive و symétrique (حسب الصياغة).");
q(C.rel, S4, "L'héritage est une relation entre classes qui est :", ["Réflexive", "Symétrique", "Transitive"], [2], "Transitive.");
q(C.rel, S4, "La composition est une forme d'agrégation avec un couplage plus fort où :", ["les composants ne sont pas partageables", "la destruction de l'agrégat entraîne la destruction des composants agrégés", "la destruction de l'agrégat n'entraîne pas la destruction des composants agrégés", "la valeur maximale de multiplicité du côté du conteneur ne doit pas excéder 1"], [0, 1, 3], "Composition قوية.");
q(C.rel, S4, "L'agrégation est une forme de couplage entre abstractions où :", ["les composants ne sont pas partageables", "la destruction de l'agrégat entraîne la destruction des composants agrégés", "la destruction de l'agrégat n'entraîne pas la destruction des composants agrégés", "la valeur maximale de multiplicité du côté du conteneur ne doit pas excéder 1"], [2], "Agrégation: الأجزاء تبقى.");
q(C.rel, S4, "Contrairement à l'héritage simple, l'héritage multiple permet :", ["de dériver plusieurs classes spécifiques à partir d'une seule classe générale", "de dériver une classe spécifique à partir de plusieurs classes générales", "de dériver une seule classe spécifique à partir d'une classe générale"], [1], "Une classe fille ← plusieurs mères.");
q(C.rel, S4, "L'héritage permet de :", ["rajouter de nouveaux attributs à la classe spécifique", "rajouter de nouvelles méthodes à la classe spécifique", "redéfinir des méthodes héritées des superclasses", "supprimer des attributs hérités des superclasses", "supprimer des méthodes héritées des superclasses"], [0, 1, 2], "زيادة + redéfinition، ماشي حذف.");
q(C.uml, S4, "Le diagramme des objets contient les éléments de modélisation suivants :", ["les classes", "les instances des classes", "les associations", "les liens", "les multiplicités"], [1, 3], "Instances + liens.");

/* ============ AJOUTS ============ */
const A = "Ajout";

// Génie logiciel / cycle de vie
q(C.gl, A, "Le modèle en cascade :", ["enchaîne des phases séquentielles, chacune commençant après la précédente", "permet des retours en arrière faciles à n'importe quelle phase", "intègre une analyse de risques à chaque cycle", "convient quand les besoins sont stables et bien connus"], [0, 3], "Cascade: كل مرحلة تبدأ بعد ما تكمل لي قبلها، والرجوع للخلف غالي. مناسب لما المتطلبات واضحة وثابتة.");
q(C.gl, A, "Le modèle en V met l'accent sur :", ["la correspondance entre phases de conception et phases de test", "l'analyse de risques à chaque itération", "la réalisation de prototypes jetables", "la livraison de versions incrémentales"], [0], "V = كل مرحلة conception عندها مرحلة test مقابلة (spécification ↔ test d'acceptation).");
q(C.gl, A, "La validation d'un logiciel consiste à s'assurer que :", ["le logiciel répond aux besoins réels du client", "le code compile sans erreur", "le logiciel est conforme aux spécifications", "le code est bien commenté"], [0], "Validation = المنتج الصح (حاجة الكليان). Vérification = مطابقة المواصفات.");
q(C.gl, A, "Le prototypage est particulièrement utile quand :", ["les besoins du client sont flous ou mal connus", "les besoins sont parfaitement figés", "il n'y a aucune interface utilisateur", "on veut éviter tout dialogue avec le client"], [0], "نبني maquette باش الكليان يشوف ويوضح طلبو.");
q(C.gl, A, "La maintenance corrective a pour but de :", ["corriger les erreurs détectées après livraison", "ajouter de nouvelles fonctionnalités", "adapter le logiciel à un nouvel environnement", "réorganiser le code sans changer son comportement"], [0], "Corrective = تصحيح bugs. Perfective = تحسين/ميزات. Adaptative = بيئة جديدة.");
q(C.gl, A, "La maintenance adaptative a pour but de :", ["adapter le logiciel à un nouvel environnement (OS, matériel, loi)", "corriger les bugs", "ajouter des fonctionnalités demandées par les utilisateurs"], [0], "Adaptative = تغيير البيئة (système, réglementation).");
q(C.gl, A, "La maintenance perfective consiste à :", ["améliorer les performances ou ajouter des fonctionnalités", "corriger uniquement les bugs", "changer de système d'exploitation"], [0], "Perfective = تحسين الأداء/إضافة ميزات.");
q(C.gl, A, "Dans le cycle de vie d'un logiciel, la phase généralement la plus coûteuse est :", ["la spécification", "le codage", "les tests unitaires", "la maintenance"], [3], "الصيانة تاخذ أغلب التكلفة (60-80%) على مدى حياة البرنامج.");
q(C.gl, A, "Parmi les causes de la crise du logiciel, on trouve :", ["des dépassements de délais et de budget", "des logiciels non conformes aux besoins", "le prix trop bas du matériel", "une maintenance difficile"], [0, 1, 3], "Crise: délais, budget, non-conformité, maintenance difficile.");
q(C.gl, A, "La robustesse d'un logiciel est sa capacité à :", ["réagir de manière acceptable face à des situations non prévues", "produire des résultats conformes à sa spécification", "s'exécuter rapidement", "être transféré sur une autre machine"], [0], "Robustesse = يتصرف مليح في الحالات غير المتوقعة. Correction = مطابق للمواصفات. Portabilité = ينتقل لبيئة أخرى.");
q(C.gl, A, "La portabilité d'un logiciel est son aptitude à :", ["être transféré dans différents environnements matériels/logiciels", "s'exécuter rapidement", "résister aux erreurs", "être facilement modifié"], [0], "Portabilité = ينتقل بين الأنظمة.");
q(C.gl, A, "L'extensibilité d'un logiciel est la facilité avec laquelle :", ["on peut y ajouter de nouvelles fonctionnalités", "on peut le déplacer sur un autre OS", "on le rend plus rapide", "on corrige ses erreurs de syntaxe"], [0], "Extensibilité = سهولة إضافة ميزات.");
q(C.gl, A, "Le développement incrémental consiste à :", ["livrer le logiciel par parties successives enrichies à chaque incrément", "livrer le logiciel en une seule fois à la fin", "ne faire que des prototypes jetables", "supprimer la phase de test"], [0], "نسلمو جزء بجزء، كل incrément يزيد على اللي قبله.");
vf(C.gl, A, "Le génie logiciel regroupe les méthodes, outils et techniques pour produire des logiciels de qualité dans les délais et coûts prévus.", true, "هذا تعريف الـ génie logiciel.");
vf(C.gl, A, "La phase de spécification des besoins répond à la question « comment réaliser le système ? ».", false, "Spécification = QUOI (ماذا). Conception = COMMENT.");
vf(C.gl, A, "Dans le modèle en spirale, l'analyse des risques est effectuée à chaque cycle.", true, "هذي هي ميزة السبيرال.");
vf(C.gl, A, "Un prototype est généralement destiné à être livré tel quel au client final.", false, "Prototype غالبا jetable، لتوضيح الطلب فقط.");
vf(C.gl, A, "Plus une erreur est détectée tard dans le cycle de vie, plus elle est coûteuse à corriger.", true, "تكلفة التصحيح تزيد مع الوقت.");

// Modularité
q(C.mod, A, "La cohésion d'un module mesure :", ["le degré de relation entre les éléments à l'intérieur du module", "le degré de dépendance entre modules", "la taille du module en lignes de code", "la vitesse d'exécution du module"], [0], "Cohésion = داخل المودول. Couplage = بين المودولات.");
q(C.mod, A, "Le couplage entre deux modules mesure :", ["leur degré de dépendance", "le nombre de lignes de code", "la cohérence interne de chaque module", "leur vitesse d'exécution"], [0], "Couplage = dépendance.");
q(C.mod, A, "Quelles pratiques augmentent le couplage ?", ["utiliser des variables globales partagées", "accéder directement aux données internes d'un autre module", "communiquer via une interface bien définie", "masquer les détails d'implémentation"], [0, 1], "المتغيرات المشتركة والوصول المباشر للداخل = couplage قوي. الواجهة والإخفاء = أقل.");
q(C.mod, A, "Le masquage d'information (information hiding) permet de :", ["limiter l'impact d'une modification interne sur le reste du système", "rendre toutes les données publiques", "augmenter le couplage", "supprimer les interfaces"], [0], "نخبيو الداخل → تبديل داخلي ما يأثرش على الباقي.");
q(C.mod, A, "Un module à forte cohésion :", ["regroupe des éléments qui contribuent à une même tâche", "regroupe des fonctions sans rapport entre elles", "dépend fortement des autres modules", "ne contient qu'une seule ligne de code"], [0], "Forte cohésion = كلشي يخدم نفس الهدف.");
q(C.mod, A, "Parmi ces facteurs de qualité, lesquels sont externes (perçus par l'utilisateur) ?", ["fiabilité", "robustesse", "lisibilité du code", "modularité interne"], [0, 1], "Externes: fiabilité, robustesse, efficacité... Internes: lisibilité, modularité (يشوفها المطور).");
vf(C.mod, A, "L'objectif d'une bonne conception modulaire est : faible cohésion et fort couplage.", false, "العكس: forte cohésion + faible couplage.");
vf(C.mod, A, "La décomposition en modules aide à maîtriser la complexité d'un système.", true, "Diviser pour régner.");

// POO
q(C.poo, A, "Un objet est caractérisé par :", ["une identité", "un état", "un comportement", "un compilateur"], [0, 1, 2], "Objet = identité + état (attributs) + comportement (méthodes).");
q(C.poo, A, "Une classe est :", ["un modèle (moule) décrivant les attributs et méthodes de ses objets", "une instance d'un objet", "un diagramme UML", "un programme exécutable"], [0], "Classe = قالب، objet = نسخة.");
q(C.poo, A, "Le polymorphisme permet :", ["à une même opération de se comporter différemment selon le type de l'objet", "de cacher les attributs", "de créer plusieurs classes à partir d'une seule", "de supprimer l'héritage"], [0], "Polymorphisme = نفس الاسم، سلوك مختلف حسب النوع.");
q(C.poo, A, "La redéfinition (overriding) d'une méthode consiste à :", ["réécrire dans la sous-classe une méthode héritée avec la même signature", "écrire plusieurs méthodes de même nom avec des paramètres différents dans la même classe", "supprimer la méthode de la super-classe"], [0], "Redéfinition = نفس signature في sous-classe. الـ surcharge = نفس الاسم، paramètres مختلفة.");
q(C.poo, A, "La surcharge (overloading) consiste à :", ["définir plusieurs méthodes de même nom mais de signatures différentes", "réécrire une méthode héritée", "cacher une méthode", "supprimer une méthode"], [0], "Surcharge = نفس الاسم، paramètres مختلفة.");
q(C.poo, A, "Une méthode abstraite :", ["est déclarée sans implémentation", "doit être redéfinie dans les sous-classes concrètes", "peut être appelée directement sur une instance de classe abstraite", "est toujours privée"], [0, 1], "Méthode abstraite = signature فقط، الـ sous-classes تكملها.");
q(C.poo, A, "Une interface définit :", ["un ensemble de signatures d'opérations (un contrat)", "obligatoirement l'implémentation complète des méthodes", "uniquement des attributs privés", "une base de données"], [0], "Interface = عقد (opérations) بلا تنفيذ (في التعريف الكلاسيكي).");
q(C.poo, A, "En UML, la visibilité « # » désigne :", ["protégé (protected)", "privé", "public", "package"], [0], "+ public, - privé, # protégé, ~ package.");
q(C.poo, A, "En UML, la visibilité « - » désigne :", ["privé", "public", "protégé"], [0], "- = private (ظاهر غير داخل الكلاس).");
q(C.poo, A, "En UML, la visibilité « + » désigne :", ["public", "privé", "protégé"], [0], "+ = public.");
q(C.poo, A, "Un attribut de classe (statique, souligné en UML) est :", ["partagé par toutes les instances de la classe", "propre à chaque instance", "toujours privé", "interdit en UML"], [0], "Static = واحد مشترك بين كل الـ objets.");
q(C.poo, A, "Le constructeur d'une classe sert à :", ["initialiser un objet lors de sa création", "détruire un objet", "hériter d'une classe", "afficher les attributs"], [0], "Constructeur = initialisation عند الإنشاء.");
q(C.poo, A, "La liaison dynamique signifie que :", ["la méthode exécutée est choisie à l'exécution selon le type réel de l'objet", "la méthode est choisie à la compilation", "les attributs changent de type", "les classes sont chargées au démarrage"], [0], "Liaison dynamique = الـ runtime يختار الـ méthode (أساس الـ polymorphisme).");
q(C.poo, A, "L'encapsulation consiste à :", ["regrouper données et traitements et masquer la structure interne", "rendre tous les attributs publics", "hériter de plusieurs classes", "séparer données et traitements"], [0], "Encapsulation = تجميع + إخفاء.");
vf(C.poo, A, "On peut instancier directement une classe abstraite.", false, "ممنوع. ننشئو غير من classes concrètes.");
vf(C.poo, A, "En programmation orientée objet, les attributs devraient généralement être privés et accessibles via des méthodes.", true, "Encapsulation: getters/setters.");
vf(C.poo, A, "Java autorise l'héritage multiple de classes.", false, "Java: héritage multiple عبر interfaces فقط، ماشي classes.");

// Relations
q(C.rel, A, "La multiplicité « 0..* » signifie :", ["zéro ou plusieurs", "exactement un", "un ou plusieurs", "zéro ou un"], [0], "0..* = صفر أو أكثر.");
q(C.rel, A, "La multiplicité « 1..* » signifie :", ["au moins un", "zéro ou plusieurs", "exactement un", "zéro ou un"], [0], "1..* = واحد على الأقل.");
q(C.rel, A, "La multiplicité « 0..1 » signifie :", ["zéro ou un (optionnel)", "au moins un", "exactement un", "plusieurs"], [0], "0..1 = اختياري.");
q(C.rel, A, "En UML, la composition se représente par :", ["un losange plein côté composé", "un losange vide côté agrégat", "un triangle vide", "une flèche pointillée"], [0], "Composition = ◆ مملوء. Agrégation = ◇ فارغ. Héritage = ▷.");
q(C.rel, A, "En UML, l'agrégation se représente par :", ["un losange vide côté agrégat", "un losange plein", "un triangle vide", "une flèche ouverte pointillée"], [0], "Agrégation = ◇.");
q(C.rel, A, "En UML, l'héritage (généralisation) se représente par :", ["une flèche à triangle vide pointant vers la super-classe", "un losange plein", "une flèche pointillée ouverte", "une simple ligne"], [0], "Triangle vide → نحو الـ classe mère.");
q(C.rel, A, "En UML, une dépendance se représente par :", ["une flèche pointillée", "un losange plein", "un triangle vide", "une ligne continue sans flèche"], [0], "Dépendance = سهم متقطع.");
q(C.rel, A, "Une classe d'association sert à :", ["porter des attributs propres à l'association elle-même", "remplacer l'héritage", "définir une interface", "représenter un acteur"], [0], "مثال: Inscription (date, note) بين Étudiant و Module.");
q(C.rel, A, "Une association réflexive :", ["relie une classe à elle-même", "relie deux classes différentes", "est une forme d'héritage", "n'existe pas en UML"], [0], "مثال: Employé — manager — Employé.");
q(C.rel, A, "La relation entre « Maison » et « Pièce » est plutôt :", ["une composition", "une agrégation faible", "un héritage", "une dépendance"], [0], "الغرفة ما تعيش بلا الدار → composition.");
q(C.rel, A, "La relation entre « Équipe » et « Joueur » est plutôt :", ["une agrégation", "une composition", "un héritage"], [0], "اللاعب يبقى موجود بعد ما الفريق يتحل → agrégation.");
q(C.rel, A, "Une relation « est un » se modélise par :", ["un héritage", "une composition", "une dépendance", "une association réflexive"], [0], "'est un' = héritage، 'a un' = agrégation/composition.");
q(C.rel, A, "Une relation « a un » / « est composé de » se modélise par :", ["une agrégation ou une composition", "un héritage", "un diagramme de séquence"], [0], "Has-a = agrégation / composition.");
q(C.rel, A, "La spécialisation consiste à :", ["créer des sous-classes plus spécifiques à partir d'une classe générale", "regrouper des classes en une classe plus générale", "supprimer des attributs", "créer des objets"], [0], "Spécialisation = ننزلو للأخص. Généralisation = نطلعو للأعم.");
q(C.rel, A, "Une sous-classe hérite :", ["des attributs et méthodes non privés de sa super-classe", "uniquement des méthodes", "uniquement des attributs", "de rien, elle doit tout redéfinir"], [0], "ترث الأعضاء (غير privés) من الأم.");
q(C.rel, A, "Le principe de substitution dit qu'un objet d'une sous-classe peut être utilisé :", ["là où un objet de la super-classe est attendu", "uniquement dans sa propre classe", "à la place d'une interface seulement"], [0], "Chien peut remplacer Animal في أي مكان.");
q(C.uml, A, "Le diagramme de classes représente :", ["l'aspect statique du système", "l'aspect dynamique du système", "le déploiement physique", "les scénarios d'utilisation"], [0], "Classes = static.");

// Use cases
q(C.uc, A, "Le diagramme de cas d'utilisation décrit :", ["les besoins fonctionnels du point de vue des utilisateurs", "la structure interne des classes", "l'ordre temporel des messages", "le déploiement du logiciel"], [0], "Use case = ماذا يعمل النظام للمستخدم.");
q(C.uc, A, "Dans un diagramme de cas d'utilisation, la frontière du système est représentée par :", ["un rectangle englobant les cas d'utilisation", "un cercle autour des acteurs", "un losange", "une flèche"], [0], "المستطيل = حدود النظام. الأكتور برا، الـ use cases جوا.");
q(C.uc, A, "Les acteurs sont situés :", ["à l'extérieur du système", "à l'intérieur du système", "dans les classes", "dans les méthodes"], [0], "Acteurs خارج النظام.");
q(C.uc, A, "La relation « include » se représente par :", ["une flèche pointillée stéréotypée <<include>> vers le cas inclus", "un triangle vide", "un losange plein", "une ligne continue sans flèche"], [0], "A --<<include>>--> B: A يستعمل B.");
q(C.uc, A, "La relation « extend » se représente par :", ["une flèche pointillée <<extend>> du cas d'extension vers le cas de base", "du cas de base vers le cas d'extension", "un triangle vide", "une ligne continue"], [0], "الاتجاه: من الـ extension نحو الـ base.");
q(C.uc, A, "Un acteur est relié à un cas d'utilisation par :", ["une association (ligne simple)", "un héritage", "une composition", "un message"], [0], "ligne بسيطة.");
q(C.uc, A, "Pour décrire textuellement un cas d'utilisation, on précise notamment :", ["pré-conditions", "scénario nominal", "scénarios alternatifs et d'exception", "post-conditions"], [0, 1, 2, 3], "الكل صحيح: pré/post conditions + السيناريوهات.");
q(C.uc, A, "Un acteur secondaire est :", ["un acteur sollicité par le système (ex. système de paiement externe)", "toujours le développeur", "le principal déclencheur du cas", "une classe"], [0], "Principal يبدأ الـ use case. Secondaire يستعينو به النظام.");
q(C.uc, A, "Le cas « Valider le paiement » est toujours réalisé lors de « Passer commande ». On utilise :", ["include", "extend", "généralisation", "dépendance"], [0], "دايما ← include.");
q(C.uc, A, "Le cas « Appliquer un coupon » est optionnel dans « Payer ». On utilise :", ["extend", "include", "généralisation", "composition"], [0], "اختياري ← extend.");
vf(C.uc, A, "Un acteur est une partie interne du système.", false, "Acteur خارجي.");
vf(C.uc, A, "Un même acteur peut être associé à plusieurs cas d'utilisation.", true, "نعم، وعدة acteurs يشاركو use case واحد.");

// Diagrammes UML
q(C.uml, A, "Le diagramme de séquence met en évidence :", ["l'ordre temporel des échanges de messages entre objets", "la structure des classes", "le déploiement des composants", "les cas d'utilisation"], [0], "Séquence = الزمن + الرسائل.");
q(C.uml, A, "Dans un diagramme de séquence, une ligne de vie représente :", ["l'existence d'un participant (objet/acteur) au cours du temps", "une classe abstraite", "une relation d'héritage", "un cas d'utilisation"], [0], "Ligne de vie = خط عمودي متقطع تحت كل participant.");
q(C.uml, A, "Le diagramme d'activité sert à modéliser :", ["un flux d'activités / un workflow", "la structure statique du système", "le déploiement matériel", "la hiérarchie des classes"], [0], "Activité = تدفق العمليات.");
q(C.uml, A, "Le diagramme d'états-transitions décrit :", ["les différents états d'un objet et les transitions entre eux", "les classes du système", "les acteurs", "l'architecture matérielle"], [0], "États = دورة حياة objet.");
q(C.uml, A, "Parmi ces diagrammes, lesquels sont statiques (structurels) ?", ["classes", "objets", "composants", "séquence", "activité"], [0, 1, 2], "Structurels: classes, objets, composants, déploiement, paquetages. Séquence/activité = dynamiques.");
q(C.uml, A, "Parmi ces diagrammes, lesquels sont comportementaux (dynamiques) ?", ["cas d'utilisation", "séquence", "activité", "états-transitions", "classes"], [0, 1, 2, 3], "Comportementaux: use case, séquence, activité, états, communication. Classes = structurel.");
q(C.uml, A, "Le diagramme de déploiement représente :", ["l'architecture physique (nœuds matériels et artefacts)", "les cas d'utilisation", "les classes", "les messages entre objets"], [0], "Déploiement = السيرفرات والأجهزة.");
q(C.uml, A, "Dans un diagramme d'objets, le nom d'une instance est noté :", ["souligné, ex. ali:Etudiant", "en gras sans soulignement", "avec un losange", "entre chevrons"], [0], "الـ instance تتكتب مسطرة: nom:Classe.");
q(C.uml, A, "Un stéréotype UML se note :", ["entre guillemets français <<...>>", "entre accolades {...}", "entre crochets [...]", "en italique seulement"], [0], "<<include>>, <<interface>>...");
q(C.uml, A, "UML est normalisé par :", ["l'OMG (Object Management Group)", "l'ISO uniquement", "Microsoft", "Oracle"], [0], "OMG هي الهيئة (وISO تبنّاه كذلك لكن الأصل OMG).");
vf(C.uml, A, "UML est indépendant d'un langage de programmation particulier.", true, "UML لغة نمذجة عامة.");
vf(C.uml, A, "UML est un langage de programmation.", false, "UML نمذجة (modélisation) ماشي برمجة.");
vf(C.uml, A, "Le diagramme de communication met l'accent sur l'organisation structurelle des objets qui échangent des messages.", true, "Communication = نفس séquence لكن التركيز على التنظيم المكاني.");

/* ============ Étude de cas : agence immobilière (PDF) ============ */
const P = "ACAD 2023/24 (Ex.1)";
q(C.app, P, "Dans le système de l'agence immobilière, « Appartement », « Villa » et « Terrain » se modélisent au mieux comme :", ["des sous-classes d'une super-classe « BienImmobilier »", "des attributs de la classe Agent", "des acteurs", "des composants d'une composition de Client"], [0], "'Appartement est un Bien' → héritage. المشترك (adresse, prix, statut) في BienImmobilier.");
q(C.app, P, "« Particulier » et « Personne morale » sont deux types de clients. Il faut modéliser :", ["une super-classe Client avec deux sous-classes", "deux classes sans lien", "Client comme attribut de Transaction", "un seul acteur"], [0], "Généralisation: Client ← Particulier, PersonneMorale.");
q(C.app, P, "Les visiteurs consultent les offres sans authentification. Dans le diagramme de cas d'utilisation :", ["« Consulter les offres » n'inclut pas « S'authentifier »", "« Consulter les offres » inclut toujours « S'authentifier »", "le Visiteur est un sous-système", "il n'y a pas d'acteur Visiteur"], [0], "الزائر acteur، ما يحتاجش auth. أما عمليات الوكيل (ajout/modif/suppression) فتحتاج include <<S'authentifier>>.");
q(C.app, P, "Les opérations d'ajout, modification et suppression d'un bien nécessitent une authentification. On modélise :", ["<<include>> S'authentifier depuis chaque cas", "<<extend>> S'authentifier (optionnel)", "une généralisation Visiteur → Agent", "une composition"], [0], "الـ auth إلزامية → include.");
q(C.app, P, "Une transaction (location, vente, échange) concerne des biens et des clients. La classe « Transaction » peut être modélisée par :", ["une classe (éventuellement abstraite) avec des sous-classes Location, Vente, Echange", "un acteur", "un attribut de Bien", "un cas d'utilisation"], [0], "Transaction عامة، و Location/Vente/Echange sous-classes.");
q(C.app, P, "Les honoraires = taux de pourcentage × valeur de la transaction, et le taux est modifiable. Le taux doit être :", ["un attribut (paramétrable) et non une constante codée en dur", "supprimé du modèle", "un acteur", "un cas d'utilisation"], [0], "تاع taux يتبدل → attribut / paramètre قابل للتعديل.");
q(C.app, P, "Un client acquéreur peut être acheteur ou locataire ; un propriétaire est vendeur ou bailleur. Ces rôles se modélisent bien par :", ["des rôles d'association / sous-classes de Client", "des attributs privés de l'agent", "une dépendance", "un diagramme de déploiement"], [0], "الأدوار (acquéreur, propriétaire) نرسموهم كـ rôles أو spécialisations.");
q(C.app, P, "Dans ce système, l'acteur principal des opérations de mise à jour du catalogue est :", ["l'agent immobilier", "le visiteur", "le client", "le terrain"], [0], "Agent immobilier هو لي يعدل الكتالوج (بعد auth).");
