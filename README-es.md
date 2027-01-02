# dsh-phone-inbox

**Convierte los adjuntos entrantes del teléfono en archivos direccionables del espacio de trabajo: sin nuevo canal, sin copias redundantes.**

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![DSH](https://img.shields.io/badge/DSH-%E2%89%A50.1.2%20%3C0.4.0-4B67B4?style=flat-square&labelColor=2B3245)](#compatibilidad) [![npm](https://img.shields.io/npm/v/dsh-phone-inbox?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-phone-inbox) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-phone-inbox/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-phone-inbox/actions/workflows/ci.yml) [![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24-339933?style=flat-square&labelColor=2B3245)](#compatibilidad) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-phone-inbox?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-phone-inbox?ref=badge) [![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-phone-inbox)

![Tarjeta de resultado de herramienta dsh-phone-inbox en la interfaz web de DeepSeek Harness](docs/assets/dsh-phone-inbox-tool-card-2026-12-13.png)

*Captura real (2026-12-13, DSH `dsh-v0.3.0-rc.1`): `inbox_adopt` restaurando un `____.csv` dañado por el puente en `phone-inbox/季度报表.csv` con `bytes`, `sha256` y `written via: node-fs`.*

## Descripción general

`dsh-phone-inbox` es una bandeja de entrada sin dependencias para adjuntos entrantes de sesión en DeepSeek Harness. Lista los archivos recibidos del teléfono (puente WeChat) en la sesión actual, copia bajo demanda los elementos seleccionados al directorio `phone-inbox/` del espacio de trabajo y restaura nombres de archivo CJK originales dañados por el puente (como `____.csv`).

## Inicio rápido

1. Instala `dsh-phone-inbox` en tu perfil de DeepSeek Harness:

```sh
dsh plugin --profile web add dsh-phone-inbox
```

2. Envía un archivo desde tu teléfono mediante tu puente WeChat conectado y llama a `inbox_list` para inspeccionar los adjuntos recibidos en la sesión actual.

3. Llama a `inbox_adopt` para copiar un adjunto seleccionado a `phone-inbox/`, restaurando su nombre original y devolviendo la ruta relativa y el resumen `sha256`.

## Capacidades principales

- **Listado autorizado por sesión (`inbox_list`)**: lee únicamente los adjuntos entregados a la sesión activa sin escanear directorios temporales del sistema por defecto.
- **Adopción bajo demanda y recuperación CJK (`inbox_adopt`)**: copia adjuntos en `phone-inbox/`, restaura nombres CJK dañados, añade sufijos `-1` / `-2` ante colisiones e informa tamaño en bytes y `sha256`.
- **Contención de rutas en ambos extremos**: valida tanto las rutas de origen de la bandeja como las de destino en el espacio de trabajo contra traversal.
- **Servicio componible `phoneInbox`**: acoplado de forma flexible a `dsh-wechat` mediante expresiones regulares `markers` configurables y listo para pasar archivos adoptados a `dsh-data-quality`.

## Cómo funciona

![Flujo de datos de dsh-phone-inbox del puente telefónico al espacio de trabajo](docs/assets/dsh-phone-inbox-flow-v5-light.svg)

`dsh-phone-inbox` analiza los marcadores de entrada de sesión emitidos por el puente telefónico para servir `inbox_list`. Cuando se llama a `inbox_adopt`, escribe el archivo mediante `writeChannel` (`auto`, `fs` o `node`) en `defaultSubdir`, restaura el nombre original y opcionalmente omite el registro de adjunto en el host con `registerAttachment: false`.

## Comandos, herramientas e interfaz

| Entrada | Tipo | Descripción |
| :--- | :--- | :--- |
| `inbox_list` | Herramienta del modelo | Lista los adjuntos telefónicos entrantes recibidos en la sesión actual |
| `inbox_adopt` | Herramienta del modelo | Copia un adjunto en `phone-inbox/`, restaura su nombre original y devuelve `sha256` |
| `phoneInbox` | Servicio Cordis | Expone APIs de listado y adopción de bandeja a otros plugins |

## Configuración

Consulta [docs/configuration.md](docs/configuration.md) para las 12 claves de configuración y expresiones regulares `markers` personalizadas.

| Clave | Valor predeterminado | Descripción |
| :--- | :--- | :--- |
| `enabled` | `true` | Habilita o deshabilita la bandeja entrante del teléfono |
| `inboxDir` | Predeterminado del host/puente | Directorio fuente permitido para archivos entrantes |
| `maxItems` | `50` | Máximo de elementos devueltos por `inbox_list` |
| `provider` | `wechat` | Identificador del proveedor del puente entrante |
| `allowTempdirScan` | `false` | Permite escaneo alternativo de directorio temporal (desactivado por defecto) |
| `defaultSubdir` | `phone-inbox` | Subdirectorio destino en el espacio de trabajo para archivos adoptados |
| `writeChannel` | `auto` | Estrategia de escritura en el espacio de trabajo: `auto`, `fs` o `node` |

## Límites de seguridad, permisos y limitaciones conocidas

- **Capacidades declaradas**: `fs:read`, `tools:register`; cero dependencias en ejecución y cero salida de red.
- **Sin escaneo ciego de temporales**: `allowTempdirScan` es `false` por defecto para no exponer archivos temporales locales ajenos a la sesión.
- **Contención doble y escritura no destructiva**: rechaza lecturas o escrituras fuera de los límites de bandeja o espacio de trabajo y añade sufijos `-1` / `-2` en lugar de sobrescribir archivos existentes.

## Compatibilidad

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^22.19 || >=24` · Cero dependencias de ejecución · Última verificación en `dsh-v0.4.0-rc.1` (2026-12-24)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Descargas acumuladas en npm: **4,795** (2026-10-14 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-14:2026-12-21/dsh-phone-inbox); conteo bruto de npm incl. CI/espejos/bots)
<!-- /automd:npm-downloads -->

## Extensiones y uso avanzado

- Personaliza las expresiones regulares `markers` para adaptar `dsh-phone-inbox` a formatos de mensajes de puente sin modificar `dsh-wechat`.
- Encadena hojas de cálculo adoptadas directamente a `dsh-data-quality`, o pasa `registerAttachment: false` cuando solo necesites el archivo en disco.

## Preguntas frecuentes

- **¿Por qué un archivo recién enviado no aparece en `inbox_list`?** Verifica que se haya entregado en la sesión actual mediante el puente; activa `allowTempdirScan` solo si tu puente escribe en un directorio temporal sin marcadores de sesión.
- **¿Cómo se restauran los nombres dañados `____.csv`?** `inbox_adopt` recupera automáticamente el nombre CJK original desde los metadatos del puente.
- **¿Adoptar dos veces el mismo archivo lo sobrescribe?** No; las colisiones reciben sufijos `-1` / `-2` automáticamente.

## Ecosistema e interoperabilidad

`dsh-phone-inbox` forma parte de la familia de plugins PerryLink DSH, conectando archivos entrantes de `dsh-wechat` con herramientas del espacio de trabajo como `dsh-data-quality`. Consulta [docs/family.md](docs/family.md) para el catálogo completo de 99 plugins.

## Desarrollo y licencia

```sh
pnpm install
pnpm run check
```

Licencia: [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-phone-inbox) · [Gitee](https://gitee.com/perrylink/dsh-phone-inbox) · [npm](https://www.npmjs.com/package/dsh-phone-inbox)
<!-- /automd:footer -->
