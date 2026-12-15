# PorteJunes

Envoyez et recevez des Ğ1 (monnaie libre, [Duniter](https://duniter.org)) via le Réseau Social
Universel — un "hot wallet" éphémère, généré à la demande de l'utilisateur et lié à votre WebID
via `foaf:tipjar`, inspiré de [G1nkgo](https://g1nkgo.comunes.org/).

Construit avec [Refine](https://refine.dev/) + [Ant Design](https://ant.design/). Toutes les données
sont stockées dans les porte-données des utilisateurs ; l'agent (le backend) ne garde que sa clé et la
liste des utilisateurs qui ont installé l'application (dans `data/`). Il notifie le destinataire d'un
paiement.

L'application dépend de fonctionnalités disponibles uniquement sur la branche `next` d'ActivityPods
(versions `2.4.0-next.*`).

## Statut

Travail en cours — voir le plan d'implémentation pour le détail des choix techniques et des
risques encore ouverts (en particulier : l'historique des transactions dépend d'un indexeur
communautaire expérimental, et le comportement exact de Duniter sur les transferts wallet-à-wallet
fraîchement créés reste à vérifier).

Implémenté : agent + frontend (Refine/Antd), création de
portefeuille, activité `Offer{g1:Payment}` (émission + réception), écrans Payer/Recevoir/Opérations/Contacts.

Pas encore testé de bout en bout avec deux vrais comptes Pod.

## Développement

Prérequis : Node 24, Yarn 1 et Docker.

```bash
# Pod provider de test (images activitypods/backend:next et activitypods/frontend:next, avec Oxigraph,
# Redis et Mailcatcher). Backend sur http://localhost:3000, frontend sur http://localhost:5000,
# mails sur http://localhost:1080. Le backend utilise le réseau de l'hôte pour joindre l'app (Linux).
docker compose up -d

cp .env.example .env
yarn install
yarn run dev
```

L'application est disponible sur http://localhost:4004. Toujours passer par cette URL, pas par le
port de Vite : l'agent sert le client ID (`/app.json`) et le frontend.

Par défaut, tout pointe vers **Ğ1-Test** (réseau de test Duniter, fausse monnaie) — voir les
variables `VITE_DUNITER_*` de `.env.example` pour basculer vers Ğ1 (mainnet, argent réel), à ne faire
qu'une fois l'application testée et prête.

## Déploiement avec Docker

```bash
docker build -t portejunes \
  --build-arg PUBLIC_URL=https://portejunes.com \
  --build-arg VITE_POD_PROVIDER_URL=https://mypod.store \
  .
docker run -d -p 4000:4000 -v ./data:/data -e PUBLIC_URL=https://portejunes.com portejunes
```

`PUBLIC_URL` est nécessaire au build (le client ID est généré avec) et à l'exécution. Les variables
`VITE_*` (voir `.env.example`) ne sont lues qu'au build. Le volume `/data` garde la clé de l'agent et
les utilisateurs qui ont installé l'application : il faut le sauvegarder. `BANNER_MESSAGE` est lue au
démarrage du conteneur.

## Structure

- `agent/` — backend `@activitypods/agent`. `pay-activity.service.ts` ne fait qu'écouter la
  réception de l'activité `Offer{g1:Payment}` (`onReceive`) pour notifier le destinataire — le
  virement Ğ1 lui-même a déjà eu lieu côté frontend à ce stade, voir plus bas. Les besoins d'accès
  (access needs) sont déclarés dans `frontend/app-manifest.json`.
- `frontend/` — app Refine + Antd. Tant que le compte n'a pas de portefeuille, `PageLayout`
  affiche `pages/WalletSetupPage.tsx` à la place de tous les écrans : elle explique ce qu'est un
  hot wallet et où il est stocké, et c'est le bouton "Générer" qui appelle
  `hooks/useWallet.ts#createWallet()` (clé générée dans le navigateur, jamais stockée en
  `localStorage`, immédiatement persistée sur le Pod) — la création n'est volontairement plus
  automatique. `useWallet` expose aussi `pay()` : le virement Ğ1 est signé et diffusé sur la chaîne directement depuis
  le navigateur (`hooks/useDuniter.ts`), pas par le backend — délibérément, pour qu'aucune autre
  app du Réseau Social Universel ne puisse déclencher un virement en postant simplement une
  activité `Offer{g1:Payment}` dans l'outbox (ce qui était le cas avant : n'importe quelle app
  disposant du droit générique `apods:PostOutbox` pouvait faire bouger de l'argent réel, sans
  consentement spécifique au paiement). Une autre app qui veut permettre un paiement redirige donc
  vers cette app (`?to=<WebID ou adresse Ğ1>&amount=<Ğ1>&comment=<texte>` sur `/`, voir
  `PayerPage.tsx`) plutôt que de poster l'activité elle-même ; l'utilisateur n'a plus qu'à cliquer
  sur "Envoyer". `hooks/useDuniter.ts` lit aussi le solde/historique directement depuis le réseau
  Duniter, sans passer par le backend.
- Shapes — la ressource `g1:WalletSecret` propre à cette app (namespace
  `https://portejunes.com/ns/core#`) est publiée sur https://shapes.activitypods.org/ comme les
  shapes standard (source dans le dépôt [activitypods/shapes](https://github.com/activitypods/shapes),
  `packages/shape-definitions/source/{shapes,shapetrees}/g1/WalletSecret.ttl`).
