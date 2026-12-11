# Rapport de couverture — USTHB Réseaux Informatiques (TP1 → TP6)

## Fichiers analysés

| Fichier | Contenu | Pages imprimées | Utilisation |
|---|---|---|---|
| Tout les TP.pdf | Cahier complet (92 pages PDF ; page PDF = page imprimée + 6) | 1–85 | Référence principale + annexes |
| Cahier des Travaux Pratiques-7-14 (2).pdf | TP1 | 1–8 | Doublon exact du cahier complet |
| Cahier des Travaux Pratiques-17-26.pdf | TP2 | 11–20 | Doublon |
| Cahier des Travaux Pratiques-29-36 (2).pdf | TP3 | 23–30 | Doublon |
| Cahier des Travaux Pratiques-39-45.pdf | TP4 | 33–39 | Doublon |
| Cahier des Travaux Pratiques-48-51.pdf | TP5 | 42–45 | Doublon |
| Cahier des Travaux Pratiques-54-59.pdf | TP6 | 48–52 | Doublon |
| Screenshot 2026-10-30 210219.png | Annonce sans rapport avec le module | — | **Exclu** |

## Couverture

| Partie | Contenu du cahier | Sur le site | Statut |
|---|---|---|---|
| TP1 (p. 1–10) | Câbles, T568A/B, outils, fabrication, Packet Tracer, schéma de la salle | Bases (3 pages) + page TP1, 1 question | Couvert |
| TP2 (p. 11–20) | PC–PC croisé, IP statique, ping, partage, switch | Page TP2, 2 topologies, 4 questions | Couvert |
| TP3 (p. 23–30) | Routeur, CLI, passerelle, découpage /26 | Page TP3, simulateur CLI, 12 questions, exercices | Couvert |
| TP4 (p. 33–39) | Hub / switch, MAC, simulation, 5 topologies | Page TP4, 4 topologies animées, 17 questions | Couvert |
| TP5 (p. 42–45) | ARP local et distant, arp -a / -d, show arp | Page TP5, 2 animations ARP, 19 questions | Couvert |
| TP6 (p. 48–52) | Telnet, VLAN1, VTY, enable password/secret, passerelle du switch | Page TP6, simulateur CLI, 10 questions, note SSH | Couvert |
| TP7–TP8 (p. 53–72) | Wireshark, routage statique | — | Hors programme (consigne de l'enseignant) |
| Annexe A (p. 73–75) | Partage de dossier | TP2 | Couvert |
| Annexe B (p. 76–77) | Module d'interface Router-PT | Équipements, TP3 | Couvert |
| Annexe C (p. 78–80) | Modes et commandes IOS | Commandes Cisco IOS (29 fiches) | Couvert |
| Annexe D (p. 81–83) | 12 problèmes IPv4 | Calculs : 12 solutions détaillées | Couvert |
| Annexe E (p. 84–85) | Synthèse sous-réseaux + routage statique | Seulement comme preuve des couleurs de liens | Partiel (dépend du TP8) |

Totaux :

- 63 questions du cahier, chacune avec réponse FR + AR et source (TP, page, tâche).
- 32 QCM.
- 8 exercices corrigés et un générateur de sujets.
- 3 examens blancs avec barème.
- 12 scénarios de dépannage.
- 64 termes de glossaire.

## Officiel et ajouté

- **Officiel :** les énoncés, tableaux, commandes et figures du cahier, avec leur page.
- **Ajoutés et étiquetés :**
  - explications ;
  - compléments (show ip interface brief, Auto-MDIX, SSH, copy run start) ;
  - nouveaux exercices ;
  - architecture complexe ;
  - examens blancs ;
  - adresses IP « proposées » lorsque le cahier n'en fixe pas.
- **Valeurs illustratives :** adresses MAC et sorties de commandes.

## Ambiguïtés relevées

1. **TP3 Tâche 3 (p. 28–29) :** l'énoncé parle de 3 LAN (Fa0/0, Fa0/1, Fa0/2), mais la figure n'en montre que 2 (Fa0/0, Fa1/0). Le site donne la solution pour 3 LAN, avec LAN3 en option.
2. **TP3, tableau p. 26 :** colonnes décalées. Le tableau est réaligné, les valeurs sont inchangées.
3. **TP4 Tâche 4 :** l'énoncé cite la topologie 2 puis la topologie 3. Les deux cas sont traités.
4. **TP6 étape 2 (p. 49) :** le bloc de commandes reprend en `(config)#` juste après `end`. Le site signale qu'il faut retaper `configure terminal`.
5. **Couleurs de liens :** seules celles visibles dans le cahier sont données comme sources :
   - trait plein ;
   - pointillés ;
   - éclair rouge (série) ;
   - points verts ;
   - point orange (TP2 p. 19) ;
   - points rouges (annexe E).

   Le reste de la légende Packet Tracer est indiqué comme dépendant de la version.
