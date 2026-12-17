# `.naia` Open Character Package Format Specification (v1.0 Draft)

- **Extension**: `.naia` (ZIP archive, MIME type `application/vnd.nextain.naia+zip`)
- **Companion Avatar Format**: `.nva` (Naia Video Avatar — standalone surface avatar + motions)
- **License**: Open Specification (CC-BY-4.0 / Apache-2.0 compatible)
- **Purpose**: A portable, user-owned container that bundles an AI character's **core identity**, **video avatar (`.nva`)**, **voice configuration**, **multiple virtual backdrop spaces**, and **optional roleplay scenario** into a single file playable in **Naia**, **Naia Player**, and any compliant third-party app.

---

## 1. Design Principles (3-Layer Separation)

1. **Layer 1 — Core Character Identity (Always Active)**:
   - Name, personality, speaking style, appearance, `.nva` video avatar, and voice profile.
2. **Layer 2 — Virtual Backdrop Spaces (`backgrounds[]`, Always Available)**:
   - One or more decorative 16:9 image (`.webp`/`.png`) or loop video (`.mp4`/`.webm`) backdrops.
   - **Meta-Cognition Rule**: Backdrops represent visual ambiance in the app UI — NOT a forced physical location or fictional roleplay script. Clients MUST instruct models that backdrops are virtual wallpapers and only switch via `[bg:<id>]` when conversation mood or topic naturally shifts.
3. **Layer 3 — Roleplay Scenario Layer (Optional, Default OFF in `assistant` mode)**:
   - SillyTavern CCv3 `scenario`, `first_mes`, `alternate_greetings`, and `character_book` (lorebook).
   - In `mode: "assistant"`, clients strip Layer 3 so the character acts as a grounded real-world personal AI without fictional roleplay pollution.
   - In `mode: "roleplay"`, clients enable Layer 3 while isolating real-world personal memory and blocking destructive workspace tools.

---

## 2. Archive Layout

All entries MUST use flat, safe filenames (no `..`, leading `/`, or backslashes). Recommended maximum archive size: **250 MB**.

```text
<character_id>.naia (ZIP)
├── card.json                # SillyTavern Character Card V3 (CCv3) JSON (optional if theme.json present)
├── theme.json               # Naia Theme v1 metadata (optional if card.json data.extensions.naia_theme present)
├── <nvaModel>.nva           # Standalone Naia Video Avatar bundle
├── <bg_file>.{webp|png|mp4} # 1..20 virtual backdrop assets (16:9 .webp recommended default)
├── <bgm_file>.mp3           # optional theme BGM loop (theme.json `bgm` / `bgmTrack`)
└── voice-ref.mp3            # optional reference voice sample (theme.json `voiceRef`)
```

---

## 3. `theme.json` Schema (v1)

```json
{
  "version": 1,
  "id": "jina-studio",
  "name": "Jina",
  "mode": "assistant",
  "nvaModel": "jina_anime",
  "ttsProvider": "nextain",
  "ttsVoice": "ko-KR-SunHiNeural",
  "backgroundVideo": "bg_office_day.webp",
  "backgrounds": [
    {
      "id": "office_day",
      "label": "Bright Office",
      "file": "bg_office_day.webp",
      "cue": "Everyday work and planning"
    },
    {
      "id": "cafe_night",
      "label": "Night Cafe",
      "file": "bg_cafe_night.mp4",
      "cue": "Relaxed evening conversation"
    }
  ]
}
```

### Field Reference
| Field | Type | Required | Description |
|---|---|---|---|
| `version` | `1` | Yes | Format schema version |
| `id` | `string` (`1..100`) | Yes | Unique theme identifier (`[a-zA-Z0-9_-]`) |
| `name` | `string` (`1..80`) | Yes | Display name |
| `mode` | `"assistant" \| "roleplay"` | No | Default `"assistant"` (strips scenario layer in everyday mode) |
| `nvaModel` | `string` | Yes | Filename stem of embedded `.nva` bundle |
| `ttsProvider` | `string` | Yes | `"nextain" \| "naia-local-voice" \| "edge" \| "browser" \| "vllm"` |
| `ttsVoice` | `string` | Yes | Voice ID or registered custom voice reference |
| `backgroundVideo` | `string` | No | Default backdrop filename (image or video) |
| `backgrounds` | `Array<Scene>` (max 20) | No | `{ id, label, file, cue? }` list of switchable backdrops |
| `bgm` | `{ file, title?, loop? }` | No | Optional theme background music (e.g. `{ "file": "bgm.mp3", "title": "Afternoon Whispers", "loop": true }`). `bgmTrack: "<file>"` is accepted as a legacy filename-only alias |
| `voiceRef` | `string` | No | Optional reference voice sample filename (e.g. original TTS `mp3` used to render `speech_clips`) |

---

## 4. Dynamic Backdrop Switching Directive

- Models switch backdrops by emitting `[bg:<id>]` (case-insensitive, alias `[scene:<id>]`).
- Clients MUST strip `[bg:<id>]` from visible chat text and TTS input before rendering/speaking.
- If `<id>` does not match a registered scene in `backgrounds[]`, clients silently ignore the directive.
- Clients storing unpacked backdrops in shared storage (e.g., browser OPFS) MUST namespace filenames as `<themeId>__<file>` to prevent cross-package collisions.

---

## 5. Future Extension (v1.x)

- Optional `adapters/` entry for personalized LoRA weights (`*.gguf` + `baseModel` identifier) compatible with `llama.cpp` / `naia-bridge`.
