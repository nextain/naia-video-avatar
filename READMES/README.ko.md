[English](../README.md) | **한국어** — [`.naia` 공개 포맷 스펙 v1.0](../docs/NAIA-FORMAT-SPEC-v1.md)

> 참고: 이 파일이 한국어 정본 미러입니다. 영어 원문은 [README.md](../README.md)입니다.

> 🌐 라이브 웹 뷰어 (`.naia` / `.nva`): **https://nextain.github.io/naia-video-avatar/src/main/viewer.html** — `.naia` 테마를 열고 패키지 배경 공간을 전환하세요, 설치 불필요.

<p align="center">
  <a href="https://youtube.com/shorts/1Hjhs5X4sh4">
    <img src="../docs/assets/naia-avatar-preview.jpg" alt="나이아 아바타 각성 — 29초 론치 트레일러" width="720" />
  </a>
  <br />
  <a href="https://youtube.com/shorts/1Hjhs5X4sh4">▶ 29초 론치 트레일러 보기</a>
</p>

# Naia Player — 공개 `.naia`·`.nva` 아바타 포맷 + 무의존 브라우저 플레이어

**Naia Player**는 공개 AI 캐릭터 패키지를 설치·계정·GPU 없이 재생합니다. 파일을
읽은 뒤에는 네트워크도 필요 없습니다.
- **`.naia` (v1.0)**: CCv3 캐릭터 카드, 내장 `.nva` 비디오 아바타, 음성 설정, `assistant`/`roleplay` 모드, 가상 배경 공간 여러 개를 묶은 공개 AI 캐릭터 패키지 ([전체 스펙](../docs/NAIA-FORMAT-SPEC-v1.md)).
- **`.nva` (v0.3)**: 완성된 idle·action·발화 영상과 작은 JSON manifest를 담은 단독 ZIP 기반 비디오 아바타 포맷. 발화 영상에 음성이 이미 들어 있어 Player는 묶인 미디어를 디코딩해 재생하기만 합니다.

## 왜 `.nva`·`.naia`인가? (3D VRM/Live2D 리깅 불필요)

| | VRM / Live2D 아바타 | `.nva` 비디오 클립 아바타 (이 레포) |
|---|---|---|
| 제작 | 3D 모델 + 리깅 (VRM, Live2D, 블렌더) | 완성 영상 클립 + JSON manifest — 한 번 찍거나 렌더링해 그대로 배포 |
| 립싱크 | 모델별 실시간 모프·본 애니메이션 조율 | 사전 생성 발화 아틀라스 기반 브라우저 실시간 립싱크 재생(`.nva`) |
| 재생 | 엔진 + GPU + 모델 파일 | 모든 브라우저: 압축 해제·디코딩·재생. 의존성 없음 |
| 캐릭터 + 세계 | 모델 파일만 | `.naia`는 CCv3 캐릭터 카드·음성 설정·모션 배경 공간을 한 패키지로 묶음 |

아바타 생성, 텍스트 음성 변환(TTS), 모델 추론, Editor는 의도적으로 포함하지
않습니다. 입 움직임은 사전 생성 발화 아틀라스 기반 브라우저 실시간 립싱크
재생(`.nva`)으로 냅니다.

## `www.naia.land`에서 만들거나 바로 체험

`naia-video-avatar`은 Apache-2.0 공개 스펙과 무의존 브라우저 플레이어입니다.
아래 도구로 직접 `.nva` / `.naia`를 조립하거나, Nextain 호스티드 **AI 아바타 &
테마** 서비스(**https://www.naia.land/ko**, 영어: **https://www.naia.land/en**)
에서 캐릭터 카드로 생성하세요. 공개 포맷이라 어느 쪽 파일도 똑같이 재생됩니다.
**https://www.naia.land/app**에서 바로 체험할 수 있습니다.

이 저장소에 들어 있는 것은 다음과 같습니다.

- 공개 **`.naia` v1.0** 캐릭터 패키지 스펙([`NAIA-FORMAT-SPEC-v1.md`](../docs/NAIA-FORMAT-SPEC-v1.md))과 **NVA v0.3** completed-media 스키마/검증기
- 외부 의존성이 없는 ZIP 로더
- 읽기 전용 웹 Player
- 결정론적 로컬 패키징·검증 도구

## `.naia` v1.0 캐릭터 테마 패키지

`.nva`는 단독 애니메이션 비디오 아바타 + 립싱크 발화 묶음입니다. `.naia`는 하나의
`.nva`에 정체성·음성·모드·가상 배경 공간을 함께 담은 휴대용 캐릭터 테마 ZIP입니다
([전체 스펙](../docs/NAIA-FORMAT-SPEC-v1.md)).

```text
<character_id>.naia (ZIP)
├── card.json                # SillyTavern 캐릭터 카드 V3 (CCv3) JSON
├── theme.json               # Naia 테마 v1 메타데이터 (음성·모드·배경)
├── <nvaModel>.nva           # 내장 단독 비디오 아바타 번들
└── <bg_file>.{webp|png|mp4} # 가상 배경 에셋 1..20개 (16:9 .webp 권장)
```

최소 `theme.json`:

```json
{
  "version": 1,
  "id": "jina-studio",
  "name": "Jina",
  "mode": "assistant",
  "nvaModel": "jina_anime",
  "ttsProvider": "nextain",
  "ttsVoice": "ko-KR-SunHiNeural",
  "backgrounds": [
    { "id": "office_day", "label": "Bright Office", "file": "bg_office_day.webp" },
    { "id": "cafe_night", "label": "Night Cafe", "file": "bg_cafe_night.mp4" }
  ]
}
```

3층 분리: 1층 핵심 캐릭터 정체성(`.nva` + 음성 + 페르소나, 항상 활성), 2층 가상
배경 공간(`backgrounds[]`, `Packaged space backdrop (.naia)` 선택기로 전환하는
분위기), 3층 선택 롤플레이 시나리오(CCv3 시나리오/로어북, `assistant` 모드 기본 OFF).

## Player 실행

라이브 (설치 불필요): **https://nextain.github.io/naia-video-avatar/src/main/viewer.html**.
또는 로컬 제공:

```bash
python3 -m http.server 8099 --bind 127.0.0.1
```

방문자는 **`Packaged samples`** 드롭다운에서 **Naia Theme (.naia — 3D avatar + 3 backdrop spaces)**
또는 **Naia Video Avatar (.nva — standalone)** 을 바로 골라 **Open selected sample**을 클릭하면 됩니다.

`http://127.0.0.1:8099/src/main/viewer.html`을 열고 `.naia` 테마 파일을 먼저 선택하고
(또는 `.nva` 파일), `Packaged space backdrop (.naia)` 선택기에서 패키지 배경 공간을
전환한 뒤 포함된 발화 영상이나 action을 재생합니다. 투명 캐릭터가 서비스 화면에서
어떻게 보이는지 확인하도록 배경 색상이나 로컬 이미지를 고를 수 있습니다. 파일을 읽은
뒤에는 계정, 키, 서버 애플리케이션, GPU, 네트워크 API가 필요하지 않습니다.

## NVA v0.3 구조

```text
avatar.nva
├── manifest.json
├── clips/
│   ├── idle.webm
│   └── wave.webm
└── speech/
    ├── greeting-ko.mp4
    └── greeting-en.mp4
```

`.nva` 확장자는 일반 ZIP 아카이브입니다. `manifest.json`은 `nva_version: "0.3"`과
`profile: "completed-media"`를 사용합니다. 모든 `speech_clips` 항목은 음성이 내장된
완성 MP4 또는 WebM과 BCP 47 언어 태그를 가리킵니다. 자세한 내용은
[포맷 가이드](../docs/nva-format-guide.ko.md)와 [발화 조각 묶음 포맷](../docs/nva-speech-atlas-format.ko.md)을 참고하세요.

> **안내 (발화 아틀라스는 선택 자산):** 발화 아틀라스 바이너리(`speech/atlas.bin`,
> `speech/atlas-index.json`, `speech/neutral-head.png`)는 번들 제작자가 직접
> 준비하는 **선택(optional) 자산**입니다. `idle`·`talking`·동작 클립만으로 유효한
> `.nva` 번들을 만들 수 있습니다. Player는
> `speech/atlas.bin`이나 `speech_motion`·`speech_atlas` 메타데이터가 없어도 오류 없이
> 로드·재생하며, 발화 시 `animations.talking`(없으면 `idle`)으로 안전하게 폴백합니다.

## 최종 NVA 만들기

패키징 도구는 기존 v0.2 NVA 디렉터리 또는 ZIP과 하나 이상의 완성 발화 영상을 받아
결정론적인 v0.3 배포 파일로 변환합니다.

```bash
python3 scripts/build-final-nva.py \
  --base /path/to/legacy-avatar.nva \
  --speech 'hello-ko|ko-KR|Korean greeting|/path/to/hello-ko.mp4' \
  --speech 'hello-en|en-US|English greeting|/path/to/hello-en.mp4' \
  --output /path/to/avatar-final.nva
```

각 발화 입력은 NVA 캔버스 크기와 같아야 하며 영상과 내장 음성을 모두 포함해야 합니다.
패키징 도구는 최종 공개 manifest가 참조하는 미디어만 남깁니다.

비공개 샘플은 원본 경로를 기록하지 않고 localhost에서 사용할 수 있게 준비할 수 있습니다.

```bash
python3 scripts/prepare-local-samples.py \
  --sample 'First avatar=/path/to/first-final.nva' \
  --sample 'Second avatar=/path/to/second-final.nva'
```

그런 다음 다음 주소를 엽니다.

```text
http://127.0.0.1:8099/src/main/viewer.html?catalog=../../examples/.local/catalog.json
```

`examples/.local/`은 Git이 무시하도록 설정되어 있습니다.

## 검증

```bash
node --test src/test/*.test.mjs
python3 src/test/local-sample-prep.test.py
python3 src/test/final-nva.test.py
node scripts/check-traceability.mjs
./scripts/enforce-root-structure.sh
```

브라우저 통합 테스트는 `src/test/standalone-player.e2e.py`와
`src/test/local-samples.e2e.py`에 있습니다.

## 생태계와 거버넌스

`naia-video-avatar`은 naia-pj-adk 표준 절차(기획 PC → FE, 검증 UT → QC)를
따릅니다. 산출물 위치는 [docs/planning/README.ko.md](../docs/planning/README.ko.md)를
따릅니다. 이 포맷의 아바타는 [naia-shell](https://github.com/nextain/naia-shell)에서
재생됩니다.

## 호환성

JavaScript 로더는 기존 NVA v0.2 파일의 읽기 호환을 유지합니다. 새로 배포하는 파일은
더 작은 v0.3 completed-media 계약을 사용해야 합니다.

## 라이선스 및 특허 고지 (License & Patent Notice)

코드는 [Apache License 2.0 (`Apache-2.0`)](../LICENSE)으로 배포되며(NVA 파일 안의 미디어는 각자 명시한 라이선스를 따름), 특허 경계 및 조건부 특허 서약([`PATENTS.md`](../PATENTS.md)), 상용·엔터프라이즈 라이선스([`LICENSE-COMMERCIAL.md`](../LICENSE-COMMERCIAL.md)), 기여자 약정([`CONTRIBUTING.md`](../CONTRIBUTING.md), [`CLA.md`](../CLA.md), [`CLA-CORPORATE.md`](../CLA-CORPORATE.md)) 전문은 영문 [`README.md`의 License & Patent Notice](../README.md#license--patent-notice) 절을 참고하세요.
