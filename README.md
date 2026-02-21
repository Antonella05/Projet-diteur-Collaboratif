# Éditeur de Texte Collaboratif

Un éditeur de texte collaboratif moderne développé avec React, Zustand et Tailwind CSS. Cette application simule un environnement de collaboration en temps réel avec gestion des conflits, latence réseau variable et interface utilisateur intuitif.

## Démarrage Rapide

```bash
# Installation des dépendances
npm install

# Lancement en mode développement
npm run dev
```

L'application sera accessible sur `http://localhost:5173`

## Fonctionnalités Principales

L'application propose une simulation complète d'édition collaborative avec les fonctionnalités suivantes:

- Édition collaborative simulée avec trois utilisateurs actifs simultanément
- Gestion automatique des conflits avec transformation opérationnelle simplifiée
- Simulation de latence réseau variable entre 100ms et 1500ms
- Interface utilisateur moderne avec support du mode sombre et clair
- Système d'historique complet avec fonctions annuler et rétablir
- Affichage des curseurs multiples en temps réel
- Système de chat simulé entre les utilisateurs
- Métriques de performance affichées en temps réel

## Architecture

### Structure du Projet

Le projet est organisé selon une architecture modulaire claire qui sépare les responsabilités :

```
src/
├── components/features/    # Composants d'interface utilisateur modulaires
│   ├── Header.jsx         # Barre d'outils et contrôles principaux
│   ├── LeftPanel.jsx      # Panneau des utilisateurs connectés
│   ├── Editor.jsx         # Éditeur de texte principal
│   ├── RightPanel.jsx     # Panneau des logs et du chat
│   └── Footer.jsx         # Barre de statut et métriques
├── store/                 # Gestion d'état avec Zustand
│   ├── documentStore.js   # État du document et historique
│   ├── usersStore.js      # Gestion des utilisateurs et curseurs
│   ├── simulationStore.js # Simulation réseau et événements
│   └── uiStore.js         # État de l'interface utilisateur
├── services/
│   └── collaborationService.js # Logique de collaboration
└── utils/
    └── textUtils.js       # Fonctions utilitaires pour le texte
```

### Technologies Utilisées

Le projet utilise un ensemble de technologies modernes pour garantir performance et maintenabilité :

- React 18 pour la construction de l'interface utilisateur
- Zustand pour une gestion d'état performante et simple
- Tailwind CSS pour un styling moderne et responsive
- Vite comme outil de build pour un développement rapide

## Utilisation

### Description de l'Interface

L'interface de l'application est divisée en cinq zones principales :

- **Header** : Contient le titre du document éditable, les boutons d'annulation et de rétablissement, les contrôles de taille de police, et le bouton de basculement de thème
- **Panneau Gauche** : Affiche la liste des utilisateurs connectés avec leurs avatars colorés et les indicateurs d'activité en temps réel
- **Éditeur Central** : Zone principale d'édition de texte avec numérotation des lignes et affichage des curseurs des autres utilisateurs
- **Panneau Droit** : Contient deux onglets pour consulter les logs des opérations et le chat simulé entre utilisateurs
- **Footer** : Présente les métriques de performance, le mode de synchronisation actuel et les statistiques en temps réel

### Modes de Synchronisation

L'application propose quatre modes de synchronisation pour simuler différentes conditions réseau :

- **Normal** : Latence standard comprise entre 100 et 1500 millisecondes
- **Temps Réel** : Latence minimale entre 50 et 200 millisecondes pour une synchronisation quasi-instantanée
- **Différé** : Latence élevée entre 1000 et 3000 millisecondes pour simuler des connexions lentes
- **Hors Ligne** : Aucune synchronisation, les modifications restent locales

### Raccourcis Clavier

Les raccourcis clavier suivants sont disponibles pour améliorer l'efficacité d'utilisation :

- `Ctrl+Z` : Annuler la dernière opération
- `Ctrl+Y` : Rétablir l'opération annulée
- `Ctrl++` : Augmenter la taille de la police
- `Ctrl+-` : Réduire la taille de la police

## Scripts Disponibles

Les commandes suivantes sont disponibles pour le développement et la production :

```bash
npm run dev      # Lance le serveur de développement avec rechargement automatique
npm run build    # Génère la version de production optimisée
npm run preview  # Lance un serveur de prévisualisation du build de production
npm run lint     # Exécute la vérification de la qualité du code
```

## Choix Techniques

### Justification de l'utilisation de Zustand

Zustand a été choisi comme solution de gestion d'état pour plusieurs raisons techniques importantes :

- Interface de programmation simple qui ne nécessite pas de code répétitif complexe
- Performances optimisées qui évitent les re-rendus inutiles des composants
- Support du middleware `subscribeWithSelector` permettant des écoutes ciblées sur des parties spécifiques de l'état

### Approche par Simulation

Le choix d'implémenter une simulation côté client plutôt qu'un backend complet présente plusieurs avantages :

- Démonstration efficace des concepts de collaboration sans infrastructure serveur complexe
- Facilité de test de différents scénarios de latence et de gestion des conflits
- Possibilité de déploiement simple comme site web statique
- Concentration sur l'interface utilisateur et la logique métier

### Optimisations de Performance

Plusieurs techniques d'optimisation ont été mises en place pour garantir une expérience utilisateur fluide :

- Utilisation de `React.memo` pour éviter les re-rendus inutiles des composants
- Implémentation de `useCallback` et `useMemo` pour stabiliser les références des fonctions et valeurs calculées
- Mise à jour ciblée de l'éditeur sans re-rendu global de l'application
- Application de techniques de debouncing pour les opérations fréquentes

## Fonctionnalités Avancées

### Gestion des Conflits

Le système implémente une approche de gestion des conflits basée sur les principes suivants :

- Transformation opérationnelle simplifiée pour résoudre les conflits de position
- Résolution automatique des conflits lorsque plusieurs utilisateurs modifient simultanément le même contenu
- Journalisation détaillée de toutes les opérations conflictuelles pour le débogage et l'analyse

### Simulation Réseau

La simulation réseau reproduit fidèlement les conditions réelles de collaboration :

- Latence variable et configurable selon le mode de synchronisation sélectionné
- Simulation de perte de paquets avec un taux par défaut de 1 pour cent
- Système de queue d'événements avec traitement asynchrone pour reproduire les délais réseau

### Métriques en Temps Réel

L'application fournit des métriques détaillées pour surveiller les performances :

- Suivi continu de la latence réseau simulée
- Compteurs individuels d'opérations effectuées par chaque utilisateur
- Statistiques globales de performance et de synchronisation

## Personnalisation

### Système de Thèmes

L'application propose deux thèmes visuels avec les caractéristiques suivantes :

- Mode sombre activé par défaut pour réduire la fatigue oculaire
- Mode clair disponible pour les environnements très éclairés
- Transitions fluides de 300 millisecondes entre les thèmes
- Persistance automatique des préférences utilisateur dans le stockage local

### Configuration Avancée

Les paramètres de l'application peuvent être modifiés en éditant les fichiers de store correspondants :

- Configuration de la latence dans le fichier `simulationStore.js`
- Gestion des utilisateurs simulés dans le fichier `usersStore.js`
- Paramètres d'interface dans le fichier `uiStore.js`

## Déploiement

Pour déployer l'application en production, suivez ces étapes :

```bash
# Génération du build de production
npm run build

# Les fichiers optimisés sont générés dans le dossier 'dist'
# Ces fichiers peuvent être déployés sur n'importe quel serveur web statique
```


**Note importante** : Cette application constitue une simulation développée à des fins de démonstration et d'apprentissage. Pour un déploiement en environnement de production, il serait nécessaire d'implémenter un backend complet avec WebSockets, un système d'authentification utilisateur et une base de données persistante.