**English** | [한국어](READMES/README.ko.md) | [`.naia` Open Format Spec (v1.0)](docs/NAIA-FORMAT-SPEC-v1.md)

> 🌐 Open Live Web Viewer (`.naia` / `.nva`): **https://nextain.github.io/naia-video-avatar/src/main/viewer.html** — open a `.naia` theme, switch packaged space backdrops, no install.

<p align="center">
  <a href="https://youtube.com/shorts/Or5rUcF_eqo">
    <img src="docs/assets/naia-avatar-preview.jpg" alt="Naia avatar awakening — 29s launch trailer" width="720" />
  </a>
  <br />
  <a href="https://youtube.com/shorts/Or5rUcF_eqo">▶ Watch 29s Launch Trailer</a>
</p>

<p align="center">
  <a href="https://github.com/nextain/naia-video-avatar/blob/main/LICENSE"><img alt="License: Apache-2.0" src="https://img.shields.io/badge/code-Apache--2.0-blue" /></a>
  <a href="https://www.naia.land/en"><img alt="Live web app" src="https://img.shields.io/badge/live%20web%20app-www.naia.land%2Fen-2563EB" /></a>
  <a href="https://github.com/nextain/naia-video-avatar/blob/main/docs/NAIA-FORMAT-SPEC-v1.md"><img alt=".naia v1.0 spec" src="https://img.shields.io/badge/format-.naia%20v1.0-38BDF8" /></a>
</p>

# Naia Player — open `.naia` & `.nva` avatar format + zero-dependency browser player

**Naia Player** plays open AI character packages with no install, no account,
no GPU, and no network after the file has loaded:
- **`.naia` (v1.0)**: Open AI character package bundling a CCv3 character card, embedded `.nva` video avatar, voice config, `assistant`/`roleplay` mode, and multiple virtual backdrop spaces ([full spec](docs/NAIA-FORMAT-SPEC-v1.md)).
- **`.nva` (v0.3)**: Standalone ZIP-based video avatar format containing completed idle, action, and speech videos plus a small JSON manifest. Speech videos already contain their audio, so the Player only decodes and plays packaged media.

## Why `.nva` & `.naia`? (No 3D VRM/Live2D rigging)

| | VRM / Live2D avatars | `.nva` video-clip avatars (this repo) |
|---|---|---|
| Authoring | 3D model + rigging (VRM, Live2D, Blender) | Finished video clips + JSON manifest — record or render once, ship |
| Lip-sync | Real-time morph/bone animation, tuned per model | Pre-baked speech atlas with real-time browser lip-sync playback (`.nva`) |
| Playback | Engine + GPU + model files | Any browser: unzip, decode, play. Zero dependencies |
| Character + world | Model file only | `.naia` bundles the CCv3 character card, voice config, and motion backdrop spaces in one package |

Scope by design: this repo is the open player and packager. Avatar generation,
text-to-speech, model inference, and Editors live in the hosted **AI Avatar &
Theme** service or sibling tools. Lip movement here comes from a pre-baked
speech atlas with real-time browser lip-sync playback (`.nva`).

## Create or try live on `www.naia.land`

`naia-video-avatar` is the Apache-2.0 open spec and zero-dependency browser
player: you can assemble `.nva` / `.naia` locally with the tools below, or
generate them from any character card on Nextain's hosted **AI Avatar & Theme**
service at **https://www.naia.land/en** (Korean: **https://www.naia.land/ko**).
The open format plays the same files either way — try them live at
**https://www.naia.land/app**.

This repository contains:

- the public **`.naia` v1.0** open character package spec (`docs/NAIA-FORMAT-SPEC-v1.md`) and **NVA v0.3** completed-media schema/validator;
- a dependency-free ZIP loader (`loadNaiaOrNvaBundle` / `loadNvaBundle`);
- a read-only web Player (`src/main/viewer.html`) with `.naia` space backdrop switching;
- deterministic local packaging and validation tools.

## `.naia` v1.0 Character Theme Package

`.nva` is the standalone animated video avatar + lip-sync speech bundle.
`.naia` is the full portable character theme ZIP that wraps one `.nva` with
identity, voice, mode, and virtual backdrop spaces ([full spec](docs/NAIA-FORMAT-SPEC-v1.md)).

```text
<character_id>.naia (ZIP)
├── card.json                # SillyTavern Character Card V3 (CCv3) JSON
├── theme.json               # Naia Theme v1 metadata (voice, mode, backdrops)
├── <nvaModel>.nva           # embedded standalone video avatar bundle
└── <bg_file>.{webp|png|mp4} # 1..20 virtual backdrop assets (16:9 .webp recommended)
```

Minimal `theme.json`:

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

3-layer separation: Layer 1 Core Character Identity (`.nva` + voice + persona,
always active); Layer 2 Virtual Backdrop Spaces (`backgrounds[]`, switchable
ambiance via the `Packaged space backdrop (.naia)` selector); Layer 3 Optional
Roleplay Scenario (CCv3 scenario/lorebook, off by default in `assistant` mode).

## Try the Player

Live (no install): **https://nextain.github.io/naia-video-avatar/src/main/viewer.html**.
Or serve locally:

```bash
python3 -m http.server 8099 --bind 127.0.0.1
```

Visitors can immediately pick **Naia Theme (.naia — 3D avatar + 3 backdrop spaces)**
or **Naia Video Avatar (.nva — standalone)** from the **`Packaged samples`** dropdown
and click **Open selected sample**.

Open `http://127.0.0.1:8099/src/main/viewer.html`, choose a `.naia` theme file
first (or an `.nva` file), then switch packaged space backdrops in the
`Packaged space backdrop (.naia)` selector and play one of the packaged speech
videos or actions. A background color or a local image can be chosen to preview
the transparent character in a service layout. No account, key, server-side
application, GPU, or network API is required after the file has loaded.

## NVA v0.3 layout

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

The `.nva` extension is a regular ZIP archive. `manifest.json` uses
`nva_version: "0.3"` and `profile: "completed-media"`. Every `speech_clips`
entry references a finished MP4 or WebM with embedded audio and a BCP 47
language tag. See [the format guide](docs/nva-format-guide.md) and [the speech atlas format](docs/nva-speech-atlas-format.md).

> **Note (Optional speech atlas):** Speech atlas binaries (`speech/atlas.bin`,
> `speech/atlas-index.json`, `speech/neutral-head.png`) are **optional** assets
> that bundle authors supply themselves. Valid `.nva` bundles need only `idle`,
> `talking`, and action clips. The Player loads and plays bundles without error even when
> `speech/atlas.bin` or `speech_motion`/`speech_atlas` metadata is absent,
> safely falling back to `animations.talking` (or `idle` if unavailable).

## Build a final NVA

The packager converts an existing v0.2 NVA directory or ZIP plus one or more
finished speech videos into a deterministic v0.3 delivery file:

```bash
python3 scripts/build-final-nva.py \
  --base /path/to/legacy-avatar.nva \
  --speech 'hello-ko|ko-KR|Korean greeting|/path/to/hello-ko.mp4' \
  --speech 'hello-en|en-US|English greeting|/path/to/hello-en.mp4' \
  --output /path/to/avatar-final.nva
```

Each speech input must match the NVA canvas and contain both video and embedded
audio. The packager retains only media referenced by the final public manifest.

Private samples can be made available to localhost without recording their
source paths:

```bash
python3 scripts/prepare-local-samples.py \
  --sample 'First avatar=/path/to/first-final.nva' \
  --sample 'Second avatar=/path/to/second-final.nva'
```

Then open:

```text
http://127.0.0.1:8099/src/main/viewer.html?catalog=../../examples/.local/catalog.json
```

`examples/.local/` is ignored by Git.

## Validate

```bash
node --test src/test/*.test.mjs
python3 src/test/local-sample-prep.test.py
python3 src/test/final-nva.test.py
node scripts/check-traceability.mjs
./scripts/enforce-root-structure.sh
```

Browser integration tests are in `src/test/standalone-player.e2e.py` and
`src/test/local-samples.e2e.py`.

## Ecosystem & Governance

`naia-video-avatar` adopts the naia-pj-adk standard workflow (planning PC → FE,
verification UT → QC); artifact locations follow
[docs/planning/README.md](docs/planning/README.md). It powers the avatars in
[naia-shell](https://github.com/nextain/naia-shell).

## Compatibility

The JavaScript loader keeps read compatibility with existing NVA v0.2 files.
New distributable files should use the smaller v0.3 completed-media contract.

## License & Patent Notice

- **Code (`Apache-2.0`):** Licensed under the [Apache License 2.0 (`Apache-2.0`)](LICENSE). Free to use, modify, and distribute—including for commercial purposes, paid hosted or managed services (SaaS), and organizations of any size. Section 3 of the Apache License 2.0 includes a patent license for the code contained in this repository.
- **Patents:** [`PATENTS.md`](PATENTS.md) explains the claim boundary split, lists Nextain's patent applications, and grants an additional conditional patent covenant (beyond the scope already licensed under Section 3 of the Apache License 2.0) for individuals, non-profits, and conforming Naia ecosystem developers. That additional covenant does not cover practicing a Listed Patent through a method or module not contained in this repository in paid hosted services for third parties, closed/OEM products, or enterprise-wide deployments meeting or exceeding the revenue or seat thresholds in [`PATENTS.md`](PATENTS.md) Section 2; see [`PATENTS.md`](PATENTS.md) Sections 2 and 3.
- **Commercial:** [`LICENSE-COMMERCIAL.md`](LICENSE-COMMERCIAL.md) covers proprietary Nextain Tier-2 modules and cloud pipelines not published in this repository, commercial patent licenses for methods not contained here, and enterprise support and indemnification.
- **Contributing:** see [`CONTRIBUTING.md`](CONTRIBUTING.md). Pull requests are accepted under [`CLA.md`](CLA.md) (or [`CLA-CORPORATE.md`](CLA-CORPORATE.md) for corporate contributions).
- **Media:** Media inside an NVA file keeps its own declared license.
