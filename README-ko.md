# dsh-phone-inbox

**휴대폰에서 보낸 첨부 파일을 워크스페이스에서 바로 다룰 수 있는 파일로 변환합니다 — 새 채널도, 불필요한 복사도 없습니다.**

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

![DeepSeek Harness 웹 UI의 dsh-phone-inbox 도구 결과 카드](docs/assets/dsh-phone-inbox-tool-card-2026-12-13.png)

*실제 캡처(2026-12-13, DSH `dsh-v0.3.0-rc.1`): `inbox_adopt`가 브리지에서 깨진 `____.csv`를 `phone-inbox/季度报表.csv`로 복원하고 `bytes` / `sha256` / `written via: node-fs`를 기록한 화면.*

## 개요

`dsh-phone-inbox`는 DeepSeek Harness용 무의존성 세션 인바운드 첨부 수신함입니다. 현재 세션에서 휴대폰(WeChat 브리지)으로 실제 수신한 첨부 파일을 나열하고, 필요한 항목만 워크스페이스 `phone-inbox/` 디렉터리로 가져오며 깨진 CJK 파일명(`____.csv` 등)을 원본 이름으로 복원합니다.

## 빠른 시작

1. DeepSeek Harness 프로필에 `dsh-phone-inbox`를 설치합니다.

```sh
dsh plugin --profile web add dsh-phone-inbox
```

2. 연결된 WeChat 브리지를 통해 현재 세션으로 파일을 보낸 뒤 채팅에서 `inbox_list`와 `inbox_adopt`를 실행합니다.
3. `inbox_adopt`가 선택한 파일을 `phone-inbox/`로 복사하고 원본 파일명과 `sha256` 해시를 반환합니다.

## 핵심 기능

- **세션 기준 목록(`inbox_list`)**: 기본 설정에서는 현재 세션에 실제 전달된 첨부만 조회하며 시스템 임시 폴더를 무작정 스캔하지 않습니다.
- **온디맨드 가져오기 및 CJK 파일명 복원(`inbox_adopt`)**: `phone-inbox/`로 복사하면서 원본 파일명을 복원하고, 충돌 시 `-1` / `-2` 접미사를 붙이며 `sha256`을 반환합니다.
- **양단 경로 격리**: 원본 수신함 경로와 대상 워크스페이스 경로 모두에서 경로 탐색 공격을 차단합니다.
- **조합 가능한 `phoneInbox` 서비스**: 설정 가능한 `markers` 정규식으로 `dsh-wechat`와 느슨하게 연동하고 `dsh-data-quality` 등 후속 플러그인으로 넘길 수 있습니다.

## 동작 원리

![dsh-phone-inbox 휴대폰 브리지에서 워크스페이스 가져오기 데이터 흐름](docs/assets/dsh-phone-inbox-flow-v5-light.svg)

`dsh-phone-inbox`는 브리지가 세션에 남긴 인바운드 마커를 파싱해 `inbox_list`를 제공하며, `inbox_adopt` 호출 시 `writeChannel`(`auto` / `fs` / `node`)을 통해 `defaultSubdir`에 저장하고 원본 파일명을 복원합니다.

## 명령어, 도구 및 UI

| 항목 | 유형 | 설명 |
| :--- | :--- | :--- |
| `inbox_list` | 모델 도구 | 현재 세션에서 수신한 휴대폰 인바운드 첨부 파일 목록 조회 |
| `inbox_adopt` | 모델 도구 | 선택한 첨부 파일을 `phone-inbox/`로 복사하고 원본 파일명 및 `sha256` 반환 |
| `phoneInbox` | Cordis 서비스 | 동일 호스트의 다른 플러그인에 수신함 조회·가져오기 API 제공 |

## 설정

전체 12개 설정 키와 `markers` 규칙은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

| 설정 키 | 기본값 | 설명 |
| :--- | :--- | :--- |
| `enabled` | `true` | 휴대폰 인바운드 수신함 활성화 여부 |
| `inboxDir` | 호스트/브리지 기본 | 인바운드 첨부 파일 허용 원본 디렉터리 경계 |
| `maxItems` | `50` | `inbox_list` 최대 반환 항목 수 |
| `provider` | `wechat` | 인바운드 브리지 공급자 식별자 |
| `allowTempdirScan` | `false` | 임시 디렉터리 폴백 스캔 허용 여부(기본 비활성) |
| `defaultSubdir` | `phone-inbox` | 가져온 파일을 저장할 기본 하위 디렉터리 |
| `writeChannel` | `auto` | 워크스페이스 쓰기 방식: `auto` / `fs` / `node` |

## 보안 경계, 권한 및 알려진 제한

- **선언 능력**: `fs:read`, `fs:write`, `tools:register`; 런타임 의존성 및 외부 네트워크 통신 없음.
- **임시 폴더 무단 스캔 방지**: `allowTempdirScan` 기본값이 `false`이므로 무관한 로컬 임시 파일이 노출되지 않습니다.
- **양단 경계 검증 및 비파괴 쓰기**: 경계 밖 접근을 차단하고 중복 파일명에는 `-1` / `-2`를 자동 추가합니다.

## 호환성

DSH `>=0.4.0-rc.1 <0.5.0-0`(`0.4.1-alpha.1` PTC 기본 모드 정렬: 읽기 전용 `inbox_list`에 `isConcurrencySafe` 표시) · Node `^24.22.3 || >=26.13.1` · 무의존성.

> npm 누적 다운로드: **4,795** (2026-10-14 ~ 2026-12-21; CI/미러/봇 포함)

## 확장 및 고급 사용법

- `dsh-wechat` 코드를 수정하지 않고 `markers` 정규식으로 브리지 메시지 형식을 맞출 수 있습니다.
- 가져온 CSV / Excel 파일을 곧바로 `dsh-data-quality`로 넘겨 품질 검사를 수행할 수 있습니다.

## FAQ

- **방금 보낸 파일이 `inbox_list`에 보이지 않는 이유는 무엇인가요?** 현재 세션에 브리지를 통해 전달되었는지 확인하고, 임시 폴더에만 기록되는 환경이면 `allowTempdirScan`을 켜세요.
- **`____.csv`로 깨진 파일명은 어떻게 복원되나요?** `inbox_adopt`가 브리지 메타데이터에서 원본 CJK 파일명을 자동 복원합니다.
- **같은 파일을 다시 가져오면 덮어쓰나요?** 아니요. 충돌 시 자동으로 `-1`, `-2` 접미사가 붙습니다.

## 생태계 및 상호운용성

`dsh-phone-inbox`는 PerryLink DSH 플러그인 패밀리의 일부로 `dsh-wechat`와 `dsh-data-quality`를 연결합니다. 전체 목록은 [docs/family.md](docs/family.md)를 확인하세요.

## 개발 및 라이선스

```sh
pnpm install
pnpm run check
```

라이선스: [Apache-2.0](LICENSE).
