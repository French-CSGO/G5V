# Changelog

## [Unreleased]

### Features
- **Pied de page** : « Iwhite » à la place de « Phlex Plexico »
- **Cast** : colonne Pause dans les matchs en cours, mise à jour aussitôt : type, équipe, chrono et pauses tactiques utilisées ; la ligne d'un match en pause est colorée
- **Équipes** : choix « Equipe publique » retiré, toutes les équipes le sont
- **Discord** : salon des vetos séparé de celui des matchs lancés dans les salons d'une saison
- **Discord** : salon des prochains matchs à lancer dans les salons d'une saison
- **Challonge** : plusieurs clés API dans les paramètres ; la suivante prend le relais quand la limite est atteinte, et la clé épuisée est supprimée
- **TeamSpeak** : page par saison pour choisir le serveur et le salon de toutes les équipes, avec association automatique par nom (admins)
- **Toornament** : rencontres classées par onglets (à lancer, en cours, terminées), avec le score et le détail de chaque map
- **Toornament** : import d'une saison en choisissant le tournoi dans une liste (admins), ou avec son URL
- **TeamSpeak** : serveurs réglés dans les paramètres (onglet TeamSpeak), et salon de chaque équipe dans son formulaire (admins)
- **Pterodactyl** : plusieurs panels dans les paramètres ; le panel de chaque serveur est indiqué dans les listes
- **DatHost** : bouton pour louer un serveur à la création d'un match (admins), réglé dans les paramètres
- **Discord** : salons propres à une saison, avec un bouton de test (page de la saison, admins)
- **Thème** : clair, sombre ou comme l'appareil, enregistré avec le compte (page du profil)
- **Langue** : traduction russe ; textes japonais manquants ajoutés
- **Match terminé** : bouton de suppression complète (super admins), avec les statistiques, le veto, les démos et les backups
- **Toornament** : bouton pour délier un match, dont la rencontre peut ensuite être recréée
- **Changement de serveur** : le dernier backup est proposé par défaut, et le match peut aussi être chargé depuis le début
- **Utilisateurs** : création et suppression d'un utilisateur par un super admin
- **Pauses** : type de pause, équipe et chrono sur la page du match et dans les listes, avec les pauses tactiques utilisées par chaque équipe (MatchZy 0.9.4)
- **Veto** : choix de qui décide de l'ordre du veto en jeu (pierre-feuille-ciseaux par défaut, équipe 1 ou équipe 2), à la création du match et dans les réglages de saison (MatchZy 0.9.4)
- **Listes** : filtre « En direct » et recherche sur les matchs ; recherche sur les saisons, les serveurs et les classements

### Fixes
- **Équipes** : une modification refusée est affichée, avec la raison, et la fenêtre reste ouverte ; un joueur n'est plus retiré de la liste si sa suppression échoue
- **Équipes** : le surnom et les options saisis avant l'identifiant Steam ne sont plus effacés
- **Équipes** : la suppression d'une équipe n'est proposée qu'à son propriétaire et aux super admins
- **Dépendances** : `axios`, `core-js`, `prettier` et 10 dépendances de construction mises à jour
- **Serveurs** : textes manquants du choix du serveur Pterodactyl ; délier un serveur de son panel est de nouveau enregistré
- **Serveurs** : si le serveur choisi vient d'être pris par un autre match, un message clair s'affiche, la liste des serveurs est rechargée et l'utilisateur revient au choix du serveur (création de match, Challonge, Toornament, changement de serveur)
- **Challonge** : la création en lot affiche la raison de chaque match non créé

## [1.8.0] - 2026-03-07

### Features
- **Queue 5v5** : nouvelle page de file d'attente avec taille configurable (1–10 joueurs), redirection automatique vers le match à la création
- **Toornament** : section matches dans la vue Saison avec création de match ; page dédiée `/season/:id/toornament`
- **Toornament** : page de calendrier par round avec accordéon stage/round
- **Toornament** : affichage du format (BO1/BO3…) avec fallback sur les paramètres du stage
- **Pterodactyl** : champ et sélecteur d'ID serveur dans le formulaire serveur
- **Pterodactyl** : page de liaison en masse des 32 serveurs (`/servers/pterodactyl-link`) accessible aux admins
- **UX** : message "serveur en cours de démarrage" lors de la création de match (manuel, Toornament, queue)

### Fixes
- Toornament : format `single_set` affiché comme BO1
- Toornament : héritage de `skip_veto`, `map_pool`, `side_type`, `map_sides`, `min_players_to_ready`, `players_per_team`, `wingman` depuis la saison
- Toornament : `map_sides` converti de séparation par espaces à virgules pour l'API match
- Toornament : bouton "créer match" masqué pour les matchs en cours ou terminés
- Queue : gestion du `matchId` dans la réponse `CreateQueue` pour la redirection immédiate
- Correction de l'URL leaderboard par saison
- Espacement du bouton Pterodactyl dans la barre d'outils serveurs

### Performance
- Build Docker limité à `amd64`, ajout du cache GHA par couches

### Misc
- Suppression de tous les `console.log/error/debug` restants dans les composants

---

## [1.7.3] - précédente version
