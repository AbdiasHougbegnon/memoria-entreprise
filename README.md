# Memoria Entreprise

Plateforme de capture et d'analyse intelligente de réunions : enregistrement, transcription
temps réel avec identification des intervenants, comptes rendus générés automatiquement,
suivi des engagements de bout en bout, et recherche sémantique dans l'historique de toutes
les réunions d'une équipe.

## Ce que ça fait

- **Capture audio en direct**, découpée en segments de 30 s (aucune perte de données même en
  cas de coupure réseau — les segments sont mis en tampon côté client et rejoués à la
  reconnexion).
- **Transcription + identification des intervenants** en quasi temps réel (Azure Speech), y
  compris reconnaissance de voix récurrente d'une réunion à l'autre (service maison,
  SpeechBrain, sans dépendance à un service cloud payant).
- **Comptes rendus générés par IA**, mais jamais opaques : chaque décision ou action extraite
  reste reliée au passage exact de la transcription (et donc de l'audio) qui la justifie —
  aucune donnée métier n'est produite sans traçabilité vers la source.
- **Suivi des engagements** : chaque tâche détectée dans une réunion suit un cycle de vie
  (à confirmer → confirmé → terminé), avec relance automatique par email à l'approche de
  l'échéance.
- **Fils de mémoire** : regroupement automatique des réunions traitant du même sujet au fil
  du temps, par similarité d'embeddings — pas de classement manuel.
- **Recherche sémantique** dans l'historique complet, résultat = passage exact + horodatage.
- **Couloirs d'équipe** (espaces partagés multi-utilisateurs) avec gestion fine des droits
  (propriétaire, membres, transfert de propriété).
- **Tableau de bord** : vue d'ensemble des engagements par statut, échéances à risque.

## Pourquoi c'est technique intéressant

- **Architecture hexagonale stricte** : le domaine métier ne dépend d'aucun détail
  d'infrastructure (Azure, base de données) — tout fournisseur externe est un port
  remplaçable. Azure Speech pourrait être remplacé par un autre moteur de transcription sans
  toucher une ligne de logique métier.
- **Résilience pensée dès la conception** : panne Azure → l'audio continue d'être capturé,
  la transcription rattrape son retard automatiquement (job planifié de rattrapage) ; panne
  réseau côté client → reprise depuis le dernier segment confirmé ; redémarrage serveur →
  aucune session active perdue (état persisté, jamais seulement en mémoire).
- **Maîtrise des coûts Azure** : chaque appel (transcription, IA générative, recherche) est
  chiffré et agrégé par service, avec budget mensuel configurable et alerte de dépassement —
  pas de facture surprise.
- **Gouvernance des données (RGPD)** : durée de rétention paramétrable, export et effacement
  des données utilisateur à la demande, journal d'audit des accès administrateur.
- **Qualité imposée en CI** : couverture de tests (JaCoCo) et analyse statique de sécurité
  (SpotBugs + FindSecBugs, seuil "High") bloquent toute régression avant fusion.

## Stack

**Backend** — Java 21, Spring Boot 3.3, PostgreSQL, Spring Security (JWT), Maven.
**Frontend** — React 19, TypeScript, Vite, Tailwind CSS.
**IA / Cloud** — Azure Speech (transcription), Azure OpenAI (comptes rendus, embeddings),
Azure AI Search (recherche sémantique).
**Reconnaissance de locuteur** — service Python maison (FastAPI + SpeechBrain ECAPA-TDNN),
sans dépendance à un service cloud propriétaire.
**Observabilité** — Prometheus, Grafana, OpenTelemetry (traces).
**Infra** — Docker, Docker Compose, Terraform (déploiement mono-instance par client).

## Lancer le projet

Prérequis : Docker, Docker Compose. Des clés Azure (Speech, OpenAI, Document Intelligence,
AI Search) sont optionnelles pour explorer le code — les fonctionnalités IA se dégradent
proprement (log + message clair) si elles sont absentes, le reste de l'application
fonctionne normalement.

```bash
cp .env.example .env   # renseigner les clés Azure si disponibles, sinon laisser vide
docker compose up --build postgres backend frontend speaker-service
```

L'application est servie sur `http://localhost` (le backend n'est jamais exposé
directement, uniquement via le reverse proxy nginx du frontend).

Développement backend/frontend séparé (sans Docker) :

```bash
cd backend && mvn spring-boot:run       # port 8080
cd frontend && npm install && npm run dev   # port 5173
```

## Qualité

```bash
cd backend && mvn clean verify   # tests + couverture JaCoCo + SpotBugs/FindSecBugs
cd frontend && npm run build && npm run lint
```

## Documentation

`docs/phases/` contient une fiche technique par incrément livré (contexte, décisions,
alternatives écartées, vérification effectuée) — l'historique de conception du projet,
phase par phase.
