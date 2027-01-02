# dsh-phone-inbox

**Transforme anexos recebidos do celular em arquivos endereçáveis no workspace — sem novo canal, sem cópias redundantes.**

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

[![License](https://img.shields.io/badge/license-Apache--2.0-3366CC?style=flat-square&labelColor=2B3245)](LICENSE) [![DSH](https://img.shields.io/badge/DSH-%E2%89%A50.1.2%20%3C0.4.0-4B67B4?style=flat-square&labelColor=2B3245)](#compatibilidade) [![npm](https://img.shields.io/npm/v/dsh-phone-inbox?style=flat-square&labelColor=2B3245&color=CB3837)](https://www.npmjs.com/package/dsh-phone-inbox) [![CI](https://img.shields.io/github/actions/workflow/status/PerryLink/dsh-phone-inbox/ci.yml?branch=main&label=CI&style=flat-square&labelColor=2B3245)](https://github.com/PerryLink/dsh-phone-inbox/actions/workflows/ci.yml) [![Node](https://img.shields.io/badge/node-%5E22.19%20%7C%7C%20%3E%3D24-339933?style=flat-square&labelColor=2B3245)](#compatibilidade) [![dshfind](https://dshfind.com/api/badge/PerryLink/dsh-phone-inbox?metric=downloads)](https://dshfind.com/plugins/PerryLink/dsh-phone-inbox?ref=badge) [![Gitee](https://img.shields.io/badge/Gitee-mirror-C71D23?style=flat-square&labelColor=2B3245&logo=gitee)](https://gitee.com/perrylink/dsh-phone-inbox)

![Cartão de resultado da ferramenta dsh-phone-inbox na interface web do DeepSeek Harness](docs/assets/dsh-phone-inbox-tool-card-2026-12-13.png)

*Captura real (2026-12-13, DSH `dsh-v0.3.0-rc.1`): `inbox_adopt` restaurando um `____.csv` corrompido pela ponte em `phone-inbox/季度报表.csv` com `bytes`, `sha256` e `written via: node-fs`.*

## Visão geral

`dsh-phone-inbox` é uma caixa de entrada sem dependências para anexos recebidos na sessão do DeepSeek Harness. Ele lista anexos do celular (ponte WeChat) efetivamente recebidos na sessão atual, copia itens selecionados sob demanda para `phone-inbox/` no workspace e restaura nomes de arquivos CJK originais corrompidos pela ponte (como `____.csv`).

## Início rápido

1. Instale `dsh-phone-inbox` no seu perfil do DeepSeek Harness:

```sh
dsh plugin --profile web add dsh-phone-inbox
```

2. Envie um arquivo do celular pela ponte WeChat conectada e chame `inbox_list` para inspecionar os anexos recebidos na sessão atual.

3. Chame `inbox_adopt` para copiar um anexo selecionado para `phone-inbox/`, restaurando o nome original e retornando o caminho relativo e o hash `sha256`.

## Capacidades principais

- **Listagem autoritativa por sessão (`inbox_list`)**: lê apenas anexos entregues à sessão ativa, sem varrer diretórios temporários do sistema por padrão.
- **Adoção sob demanda e recuperação CJK (`inbox_adopt`)**: copia anexos para `phone-inbox/`, restaura nomes CJK corrompidos, acrescenta sufixos `-1` / `-2` em colisões e informa tamanho em bytes e `sha256`.
- **Contenção de caminhos nas duas pontas**: valida caminhos de origem da caixa de entrada e de destino no workspace contra traversal.
- **Serviço componível `phoneInbox`**: acoplado de forma flexível ao `dsh-wechat` via regexes `markers` configuráveis e pronto para entregar arquivos adotados ao `dsh-data-quality`.

## Como funciona

![Fluxo de dados do dsh-phone-inbox da ponte telefônica para o workspace](docs/assets/dsh-phone-inbox-flow-v5-light.svg)

`dsh-phone-inbox` analisa marcadores de entrada da sessão emitidos pela ponte telefônica para servir `inbox_list`. Quando `inbox_adopt` é chamado, grava o arquivo via `writeChannel` (`auto`, `fs` ou `node`) em `defaultSubdir`, restaura o nome original e opcionalmente omite o registro de anexo no host com `registerAttachment: false`.

## Comandos, ferramentas e interface

| Entrada | Tipo | Descrição |
| :--- | :--- | :--- |
| `inbox_list` | Ferramenta do modelo | Lista anexos recebidos do celular na sessão atual |
| `inbox_adopt` | Ferramenta do modelo | Copia um anexo para `phone-inbox/`, restaura o nome original e retorna `sha256` |
| `phoneInbox` | Serviço Cordis | Expõe APIs de listagem e adoção da caixa de entrada para outros plugins |

## Configuração

Consulte [docs/configuration.md](docs/configuration.md) para todas as 12 chaves de configuração e regexes `markers` personalizadas.

| Chave | Padrão | Descrição |
| :--- | :--- | :--- |
| `enabled` | `true` | Ativa ou desativa a caixa de entrada do celular |
| `inboxDir` | Padrão do host/ponte | Diretório de origem permitido para arquivos recebidos |
| `maxItems` | `50` | Máximo de itens retornados por `inbox_list` |
| `provider` | `wechat` | Identificador do provedor da ponte de entrada |
| `allowTempdirScan` | `false` | Permite varredura alternativa de diretório temporário (desativado por padrão) |
| `defaultSubdir` | `phone-inbox` | Subdiretório de destino no workspace para arquivos adotados |
| `writeChannel` | `auto` | Estratégia de escrita no workspace: `auto`, `fs` ou `node` |

## Limites de segurança, permissões e limitações conhecidas

- **Capacidades declaradas**: `fs:read`, `tools:register`; zero dependências de runtime e zero saída de rede.
- **Sem varredura cega de temporários**: `allowTempdirScan` tem padrão `false` para evitar expor arquivos temporários locais não relacionados à sessão.
- **Contenção dupla e escrita não destrutiva**: rejeita leituras ou gravações fora dos limites da caixa de entrada ou workspace e adiciona sufixos `-1` / `-2` em vez de sobrescrever arquivos existentes.

## Compatibilidade

<!-- automd:compat -->
DSH `>=0.4.0-rc.1 <0.5.0-0` · Node `^22.19 || >=24` · Zero dependências de runtime · Última verificação em `dsh-v0.4.0-rc.1` (2026-12-24)
<!-- /automd:compat -->

<!-- automd:npm-downloads -->
> Downloads acumulados no npm: **4,795** (2026-10-14 a 2026-12-21, [API oficial](https://api.npmjs.org/downloads/point/2026-10-14:2026-12-21/dsh-phone-inbox); contagem bruta do npm incl. CI/espelhos/bots)
<!-- /automd:npm-downloads -->

## Extensões e uso avançado

- Personalize regexes `markers` para adaptar o `dsh-phone-inbox` a formatos de mensagem de ponte sem modificar o `dsh-wechat`.
- Encadeie planilhas adotadas diretamente no `dsh-data-quality`, ou passe `registerAttachment: false` quando precisar apenas do arquivo em disco.

## Perguntas frequentes

- **Por que um arquivo recém-enviado não aparece em `inbox_list`?** Verifique se foi entregue na sessão atual pela ponte; ative `allowTempdirScan` apenas se sua ponte gravar em tempdir sem marcadores de sessão.
- **Como nomes corrompidos `____.csv` são restaurados?** `inbox_adopt` recupera automaticamente o nome CJK original a partir dos metadados da ponte.
- **Adotar o mesmo arquivo duas vezes sobrescreve o anterior?** Não; colisões recebem sufixos `-1` / `-2` automaticamente.

## Ecossistema e interoperabilidade

`dsh-phone-inbox` faz parte da família de plugins PerryLink DSH, conectando arquivos recebidos do `dsh-wechat` a ferramentas de workspace como `dsh-data-quality`. Veja [docs/family.md](docs/family.md) para o catálogo completo de 99 plugins.

## Desenvolvimento e licença

```sh
pnpm install
pnpm run check
```

Licença: [Apache-2.0](LICENSE).

<!-- automd:footer -->
© PerryLink · [GitHub](https://github.com/PerryLink/dsh-phone-inbox) · [Gitee](https://gitee.com/perrylink/dsh-phone-inbox) · [npm](https://www.npmjs.com/package/dsh-phone-inbox)
<!-- /automd:footer -->
