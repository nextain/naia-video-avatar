import test from "node:test";
import assert from "node:assert/strict";
import { loadNaiaOrNvaBundle, mimeType } from "../main/nva-bundle-loader.js";

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let i = 0; i < 8; i++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function buildStoredZip(files) {
  const encoder = new TextEncoder();
  const localParts = [];
  const centralParts = [];
  let offset = 0;

  for (const [name, content] of Object.entries(files)) {
    const nameBytes = encoder.encode(name);
    const data = content instanceof Uint8Array ? content : encoder.encode(content);
    const crc = crc32(data);

    const local = new Uint8Array(30 + nameBytes.length);
    const lv = new DataView(local.buffer);
    lv.setUint32(0, 0x04034b50, true);
    lv.setUint16(4, 20, true);
    lv.setUint32(14, crc, true);
    lv.setUint32(18, data.length, true);
    lv.setUint32(22, data.length, true);
    lv.setUint16(26, nameBytes.length, true);
    local.set(nameBytes, 30);
    localParts.push(local, data);

    const central = new Uint8Array(46 + nameBytes.length);
    const cv = new DataView(central.buffer);
    cv.setUint32(0, 0x02014b50, true);
    cv.setUint16(4, 20, true);
    cv.setUint16(6, 20, true);
    cv.setUint32(16, crc, true);
    cv.setUint32(20, data.length, true);
    cv.setUint32(24, data.length, true);
    cv.setUint16(28, nameBytes.length, true);
    cv.setUint32(42, offset, true);
    central.set(nameBytes, 46);
    centralParts.push(central);

    offset += local.length + data.length;
  }

  const centralSize = centralParts.reduce((sum, p) => sum + p.length, 0);
  const eocd = new Uint8Array(22);
  const ev = new DataView(eocd.buffer);
  ev.setUint32(0, 0x06054b50, true);
  ev.setUint16(8, Object.keys(files).length, true);
  ev.setUint16(10, Object.keys(files).length, true);
  ev.setUint32(12, centralSize, true);
  ev.setUint32(16, offset, true);

  const total = offset + centralSize + eocd.length;
  const out = new Uint8Array(total);
  let pos = 0;
  for (const part of [...localParts, ...centralParts, eocd]) {
    out.set(part, pos);
    pos += part.length;
  }
  return out;
}

test("loadNaiaOrNvaBundle unpacks a .naia v1 package with embedded .nva, CCv3 card, and space backdrops", async () => {
  const innerNva = buildStoredZip({
    "manifest.json": JSON.stringify({
      version: "0.3",
      meta: { name: "Jina" },
      canvas: { width: 512, height: 512 },
      clips: { idle: { file: "idle.mp4" } },
    }),
    "idle.mp4": new Uint8Array([0, 0, 0, 24, 102, 116, 121, 112]),
  });

  const naiaZip = buildStoredZip({
    "theme.json": JSON.stringify({
      version: 1,
      id: "jina-studio",
      name: "Jina",
      mode: "assistant",
      nvaModel: "jina",
      ttsProvider: "nextain",
      ttsVoice: "ko-KR-SunHiNeural",
      backgroundVideo: "office.webp",
      backgrounds: [
        { id: "office", label: "Bright Office", file: "office.webp", cue: "Work" },
        { id: "cafe", label: "Night Cafe", file: "cafe.png", cue: "Rest" },
      ],
    }),
    "card.json": JSON.stringify({
      spec: "chara_card_v3",
      spec_version: "3.0",
      data: { name: "Jina", personality: "Warm" },
    }),
    "jina.nva": innerNva,
    "office.webp": new Uint8Array([0x52, 0x49, 0x46, 0x46]),
    "cafe.png": new Uint8Array([0x89, 0x50, 0x4e, 0x47]),
  });

  const loaded = await loadNaiaOrNvaBundle(new Blob([naiaZip], { type: "application/zip" }));
  assert.equal(loaded.kind, "naia");
  assert.equal(loaded.theme.id, "jina-studio");
  assert.equal(loaded.theme.mode, "assistant");
  assert.equal(loaded.manifest.meta.name, "Jina");
  assert.equal(loaded.backgrounds.length, 2);
  assert.equal(loaded.backgrounds[0].id, "office");
  assert.equal(loaded.backgrounds[0].blob.type, "image/webp");
  assert.equal(loaded.backgrounds[1].id, "cafe");
  assert.equal(loaded.backgrounds[1].blob.type, "image/png");
});

test("mimeType maps mp4/mp3/wav/ogg container extensions", () => {
  assert.equal(mimeType("bg_autumn_office.mp4"), "video/mp4");
  assert.equal(mimeType("BG_SKY_GARDEN.MP4"), "video/mp4");
  assert.equal(mimeType("bgm_afternoon_whispers.mp3"), "audio/mpeg");
  assert.equal(mimeType("voice-ref.MP3"), "audio/mpeg");
  assert.equal(mimeType("sample.wav"), "audio/wav");
  assert.equal(mimeType("sample.ogg"), "audio/ogg");
  assert.equal(mimeType("clip.webm"), "video/webm");
});

test("loadNaiaOrNvaBundle parses .naia BGM object, bgmTrack alias, and voiceRef", async () => {
  const innerNva = buildStoredZip({
    "manifest.json": JSON.stringify({
      version: "0.3",
      meta: { name: "Naia" },
      canvas: { width: 540, height: 960 },
      clips: { idle: { file: "idle.mp4" } },
    }),
    "idle.mp4": new Uint8Array([0, 0, 0, 24, 102, 116, 121, 112]),
  });

  const naiaZip = buildStoredZip({
    "theme.json": JSON.stringify({
      version: 1,
      id: "naia-sample",
      name: "Naia",
      mode: "assistant",
      nvaModel: "naia",
      ttsProvider: "nextain",
      ttsVoice: "ko-KR-SunHiNeural",
      backgroundVideo: "bg_autumn_office.mp4",
      backgrounds: [
        { id: "autumn_office", label: "Autumn Office", file: "bg_autumn_office.mp4", cue: "Warm" },
      ],
      bgm: { file: "bgm_afternoon_whispers.mp3", title: "Afternoon Whispers", loop: true },
      bgmTrack: "bgm_afternoon_whispers.mp3",
      voiceRef: "voice-ref.mp3",
    }),
    "card.json": JSON.stringify({
      spec: "chara_card_v3",
      spec_version: "3.0",
      data: {
        name: "Naia",
        extensions: { naia_theme: { id: "naia-sample", mode: "assistant" } },
      },
    }),
    "naia.nva": innerNva,
    "bg_autumn_office.mp4": new Uint8Array([0, 0, 0, 24, 102, 116, 121, 112]),
    "bgm_afternoon_whispers.mp3": new Uint8Array([0x49, 0x44, 0x33, 0x04]),
    "voice-ref.mp3": new Uint8Array([0x49, 0x44, 0x33, 0x05]),
  });

  const loaded = await loadNaiaOrNvaBundle(new Blob([naiaZip], { type: "application/zip" }));
  assert.equal(loaded.kind, "naia");
  assert.equal(loaded.bgm.file, "bgm_afternoon_whispers.mp3");
  assert.equal(loaded.bgm.title, "Afternoon Whispers");
  assert.equal(loaded.bgm.loop, true);
  assert.equal(loaded.bgm.blob.type, "audio/mpeg");
  assert.equal(loaded.bgm.blob.size, 4);
  assert.equal(loaded.voiceRef.file, "voice-ref.mp3");
  assert.equal(loaded.voiceRef.blob.type, "audio/mpeg");
  assert.equal(loaded.backgrounds[0].blob.type, "video/mp4");
});

test("loadNaiaOrNvaBundle returns null bgm/voiceRef when the theme omits them", async () => {
  const innerNva = buildStoredZip({
    "manifest.json": JSON.stringify({
      version: "0.3",
      meta: { name: "Solo" },
      canvas: { width: 512, height: 512 },
      clips: { idle: { file: "idle.mp4" } },
    }),
    "idle.mp4": new Uint8Array([1, 2, 3, 4]),
  });
  const naiaZip = buildStoredZip({
    "theme.json": JSON.stringify({
      version: 1, id: "solo", name: "Solo", nvaModel: "solo",
      ttsProvider: "nextain", ttsVoice: "v",
    }),
    "solo.nva": innerNva,
  });
  const loaded = await loadNaiaOrNvaBundle(new Blob([naiaZip], { type: "application/zip" }));
  assert.equal(loaded.kind, "naia");
  assert.equal(loaded.bgm, null);
  assert.equal(loaded.voiceRef, null);
});
