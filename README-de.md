# dsh-phone-inbox

**Eingehende Handy-Anhänge direkt in adressierbare Workspace-Dateien verwandeln — ohne neuen Kanal und ohne unnötige Kopien.**

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

![dsh-phone-inbox Tool-Ergebniskarte in der DeepSeek Harness Web UI](docs/assets/dsh-phone-inbox-tool-card-2026-12-13.png)

*Echte Aufnahme (2026-12-13, DSH `dsh-v0.3.0-rc.1`): `inbox_adopt` stellt eine von der Bridge beschädigte `____.csv` als `phone-inbox/季度报表.csv` mit `bytes`, `sha256` und `written via: node-fs` wieder her.*

## Überblick

`dsh-phone-inbox` ist ein abhängigkeitsfreier Sitzungs-Posteingang für eingehende Handy-Anhänge in DeepSeek Harness. Er listet tatsächlich in der aktuellen Sitzung empfangene Anhänge (WeChat-Bridge) auf, übernimmt ausgewählte Dateien bei Bedarf nach `phone-inbox/` und stellt beschädigte CJK-Dateinamen (`____.csv`) wieder her.

## Schnellstart

1. Installieren Sie `dsh-phone-inbox` in Ihrem DeepSeek-Harness-Profil:

```sh
dsh plugin --profile web add dsh-phone-inbox
```

2. Senden Sie eine Datei über die verbundene WeChat-Bridge an die Sitzung und rufen Sie im Chat `inbox_list` sowie `inbox_adopt` auf.
3. `inbox_adopt` kopiert die Datei nach `phone-inbox/`, stellt den Originalnamen wieder her und liefert Pfad sowie `sha256`.

## Kernfunktionen

- **Sitzungsgebundene Liste (`inbox_list`)**: Zeigt standardmäßig nur wirklich in dieser Sitzung empfangene Anhänge, ohne blind temporäre Verzeichnisse zu durchsuchen.
- **Bedarfsübernahme & CJK-Wiederherstellung (`inbox_adopt`)**: Kopiert nach `phone-inbox/`, stellt Originalnamen her, hängt bei Konflikten `-1` / `-2` an und meldet `sha256`.
- **Beidseitige Pfad-Eindämmung**: Prüft Quell- und Zielpfade gegen Path-Traversal.
- **Kombinierbarer `phoneInbox`-Dienst**: Über konfigurierbare `markers`-Regexes lose mit `dsh-wechat` gekoppelt und direkt mit `dsh-data-quality` nutzbar.

## Funktionsweise

![dsh-phone-inbox Datenfluss von der Mobile-Bridge in den Workspace](docs/assets/dsh-phone-inbox-flow-v5-light.svg)

`dsh-phone-inbox` liest eingehende Sitzungsmarkierungen der Bridge für `inbox_list` aus und schreibt bei `inbox_adopt` über `writeChannel` (`auto`, `fs` oder `node`) in `defaultSubdir`.

## Befehle, Tools und Oberfläche

| Einstieg | Typ | Beschreibung |
| :--- | :--- | :--- |
| `inbox_list` | Modell-Tool | Listet eingehende Handy-Anhänge der aktuellen Sitzung auf |
| `inbox_adopt` | Modell-Tool | Kopiert einen Anhang nach `phone-inbox/`, stellt den Dateinamen wieder her und liefert `sha256` |
| `phoneInbox` | Cordis-Dienst | Stellt anderen Plugins Posteingangs-APIs bereit |

## Konfiguration

Alle 12 Schlüssel sowie `markers`-Regeln stehen in [docs/configuration.md](docs/configuration.md).

| Schlüssel | Standard | Beschreibung |
| :--- | :--- | :--- |
| `enabled` | `true` | Aktiviert oder deaktiviert den Handy-Posteingang |
| `inboxDir` | Host/Bridge-Standard | Erlaubtes Quellverzeichnis für eingehende Anhänge |
| `maxItems` | `50` | Maximale Anzahl von Einträgen in `inbox_list` |
| `provider` | `wechat` | Kennung des Bridge-Anbieters |
| `allowTempdirScan` | `false` | Fallback-Scan des Temp-Verzeichnisses (standardmäßig aus) |
| `defaultSubdir` | `phone-inbox` | Standard-Unterverzeichnis im Workspace |
| `writeChannel` | `auto` | Schreibkanal: `auto`, `fs` oder `node` |

## Sicherheitsgrenzen, Berechtigungen und bekannte Einschränkungen

- **Deklarierte Fähigkeiten**: `fs:read`, `fs:write`, `tools:register`; null Laufzeitabhängigkeiten und kein ausgehender Netzwerkverkehr.
- **Kein blinder Tempdir-Scan**: `allowTempdirScan` ist standardmäßig `false`.
- **Beidseitige Grenzen & kein Überschreiben**: Lehnt Pfade außerhalb der Grenzen ab und vergibt bei Kollisionen `-1` / `-2`.

## Kompatibilität

DSH `>=0.4.0-rc.1 <0.5.0-0` (abgestimmt auf `0.4.1-alpha.1` PTC mit `isConcurrencySafe` für `inbox_list`) · Node `^24.22.3 || >=26.13.1` · Keine Laufzeitabhängigkeiten.

> Kumulierte npm-Downloads: **4,795** (2026-10-14 bis 2026-12-21; inkl. CI/Mirrors/Bots)

## Erweiterungen und fortgeschrittene Nutzung

- Passen Sie `markers`-Regexes ohne Änderungen an `dsh-wechat` an eigene Bridge-Formate an.
- Übergeben Sie übernommene Tabellen direkt an `dsh-data-quality` oder deaktivieren Sie mit `registerAttachment: false` die Host-Registrierung.

## FAQ

- **Warum fehlt eine neu gesendete Datei in `inbox_list`?** Prüfen Sie, ob sie über die Bridge in der aktuellen Sitzung ankam; aktivieren Sie `allowTempdirScan` nur bei Bridges ohne Sitzungsmarker.
- **Wie werden `____.csv`-Namen wiederhergestellt?** `inbox_adopt` liest den ursprünglichen CJK-Dateinamen aus den Bridge-Metadaten.
- **Überschreibt eine doppelte Übernahme die vorhandene Datei?** Nein, es werden automatisch `-1` / `-2` angehängt.

## Ökosystem und Interoperabilität

`dsh-phone-inbox` ist Teil der PerryLink-Plugin-Familie für DeepSeek Harness und verbindet `dsh-wechat` mit `dsh-data-quality`. Gesamtkatalog unter [docs/family.md](docs/family.md).

## Entwicklung und Lizenz

```sh
pnpm install
pnpm run check
```

Lizenz: [Apache-2.0](LICENSE).
