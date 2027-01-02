# dsh-phone-inbox

**Transformez les pièces jointes reçues du téléphone en fichiers adressables dans l'espace de travail — sans nouveau canal ni copies inutiles.**

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

![Carte outil dsh-phone-inbox dans l'interface web DeepSeek Harness](docs/assets/dsh-phone-inbox-tool-card-2026-12-13.png)

*Capture réelle (2026-12-13, DSH `dsh-v0.3.0-rc.1`) : `inbox_adopt` restaure un `____.csv` altéré par le pont en `phone-inbox/季度报表.csv` avec `bytes`, `sha256` et `written via: node-fs`.*

## Présentation

`dsh-phone-inbox` est une boîte de réception sans dépendance pour les pièces jointes entrantes de session dans DeepSeek Harness. Il liste les fichiers réellement reçus du téléphone (pont WeChat) dans la session active, copie à la demande les éléments choisis dans `phone-inbox/` et restaure les noms CJK originaux altérés par le pont (tels que `____.csv`).

## Démarrage rapide

1. Installez `dsh-phone-inbox` dans votre profil DeepSeek Harness :

```sh
dsh plugin --profile web add dsh-phone-inbox
```

2. Envoyez un fichier depuis votre téléphone via le pont WeChat connecté, puis utilisez `inbox_list` et `inbox_adopt` dans la conversation.
3. `inbox_adopt` copie la pièce jointe dans `phone-inbox/`, restaure son nom d'origine et retourne son chemin relatif ainsi que son empreinte `sha256`.

## Capacités principales

- **Liste fidèle à la session (`inbox_list`)** : ne lit par défaut que les pièces jointes reçues dans la session en cours sans balayer les répertoires temporaires du système.
- **Adoption à la demande et restauration CJK (`inbox_adopt`)** : copie dans `phone-inbox/`, restaure les noms CJK, ajoute `-1` / `-2` en cas de conflit et retourne taille et `sha256`.
- **Confinement des chemins aux deux extrémités** : vérifie la source et la destination contre toute traversée de répertoire.
- **Service composable `phoneInbox`** : découplé de `dsh-wechat` via des expressions régulières `markers` configurables et prêt à alimenter `dsh-data-quality`.

## Fonctionnement

![Flux de données dsh-phone-inbox du pont mobile vers l'espace de travail](docs/assets/dsh-phone-inbox-flow-v5-light.svg)

`dsh-phone-inbox` analyse les marqueurs entrants écrits par le pont mobile pour servir `inbox_list`, puis écrit via `writeChannel` (`auto`, `fs` ou `node`) dans `defaultSubdir` lors de `inbox_adopt`.

## Commandes, outils et interface

| Entrée | Type | Description |
| :--- | :--- | :--- |
| `inbox_list` | Outil modèle | Liste les pièces jointes mobiles reçues dans la session en cours |
| `inbox_adopt` | Outil modèle | Copie une pièce jointe dans `phone-inbox/`, restaure le nom d'origine et renvoie `sha256` |
| `phoneInbox` | Service Cordis | Expose les API de liste et d'adoption aux autres plugins |

## Configuration

Les 12 clés complètes et les règles `markers` sont détaillées dans [docs/configuration.md](docs/configuration.md).

| Clé | Valeur par défaut | Description |
| :--- | :--- | :--- |
| `enabled` | `true` | Active ou désactive la boîte de réception mobile |
| `inboxDir` | Défaut hôte/pont | Répertoire source autorisé pour les pièces jointes entrantes |
| `maxItems` | `50` | Nombre maximal d'éléments renvoyés par `inbox_list` |
| `provider` | `wechat` | Identifiant du fournisseur de pont entrant |
| `allowTempdirScan` | `false` | Autorise le balayage de secours du dossier temporaire (désactivé par défaut) |
| `defaultSubdir` | `phone-inbox` | Sous-répertoire cible dans l'espace de travail |
| `writeChannel` | `auto` | Stratégie d'écriture : `auto`, `fs` ou `node` |

## Limites de sécurité, permissions et restrictions connues

- **Capacités déclarées** : `fs:read`, `fs:write`, `tools:register` ; aucune dépendance runtime ni trafic réseau sortant.
- **Aucun scan aveugle du dossier temporaire** : `allowTempdirScan` vaut `false` par défaut.
- **Confinement bilatéral et écriture non destructive** : rejette tout chemin hors limites et ajoute `-1` / `-2` au lieu d'écraser.

## Compatibilité

DSH `>=0.4.0-rc.1 <0.5.0-0` (aligné sur le mode PTC `0.4.1-alpha.1` avec `isConcurrencySafe` sur `inbox_list`) · Node `^24.22.3 || >=26.13.1` · Zéro dépendance.

> Téléchargements npm cumulés : **4,795** (du 2026-10-14 au 2026-12-21 ; incl. CI/miroirs/bots)

## Extensions et usage avancé

- Adaptez les regex `markers` aux formats de pont personnalisés sans modifier `dsh-wechat`.
- Chaînez directement les fichiers adoptés vers `dsh-data-quality` ou utilisez `registerAttachment: false` pour écrire uniquement sur disque.

## FAQ

- **Pourquoi un fichier récemment envoyé n'apparaît-il pas dans `inbox_list` ?** Vérifiez qu'il a bien été livré dans la session courante ; activez `allowTempdirScan` uniquement si votre pont écrit sans marqueur de session.
- **Comment les noms `____.csv` sont-ils restaurés ?** `inbox_adopt` récupère automatiquement le nom CJK original depuis les métadonnées du pont.
- **Adopter deux fois le même fichier l'écrase-t-il ?** Non, un suffixe `-1` / `-2` est ajouté automatiquement.

## Écosystème et interopérabilité

`dsh-phone-inbox` appartient à la famille PerryLink pour DeepSeek Harness et relie `dsh-wechat` à `dsh-data-quality`. Catalogue complet dans [docs/family.md](docs/family.md).

## Développement et licence

```sh
pnpm install
pnpm run check
```

Licence : [Apache-2.0](LICENSE).
