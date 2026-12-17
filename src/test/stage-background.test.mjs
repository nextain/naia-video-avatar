import test from "node:test";
import assert from "node:assert/strict";

import { StageBackground } from "../main/stage-background.js";

test("stage background switches local images and colors while revoking URLs", () => {
  const element = { style: {} };
  const revoked = [];
  let next = 0;
  const background = new StageBackground(element, {
    urlApi: {
      createObjectURL: () => `blob:bg-${++next}`,
      revokeObjectURL: (url) => revoked.push(url),
    },
  });
  background.setColor("#101722");
  assert.equal(element.style.backgroundColor, "#101722");
  background.setImage(new Blob(["image"], { type: "image/png" }));
  assert.match(element.style.backgroundImage, /blob:bg-1/);
  background.setImage(new Blob(["next"], { type: "image/jpeg" }));
  assert.deepEqual(revoked, ["blob:bg-1"]);
  background.setColor("#203A5F");
  assert.deepEqual(revoked, ["blob:bg-1", "blob:bg-2"]);
  assert.equal(element.style.backgroundImage, "none");
});

test("stage background rejects invalid image and color inputs", () => {
  const background = new StageBackground({ style: {} }, {
    urlApi: { createObjectURL: () => "blob:x", revokeObjectURL() {} },
  });
  assert.throws(() => background.setColor("red"), /#RRGGBB/);
  assert.throws(() => background.setImage(new Blob(["text"], { type: "text/plain" })), /local image/);
});

function makeDomStage() {
  const element = {
    style: {},
    children: [],
    get firstChild() {
      return this.children[0] ?? null;
    },
    querySelector(selector) {
      if (selector !== "video.stage-bg-video") return null;
      return this.children.find((child) => child.tagName === "VIDEO"
        && child.className === "stage-bg-video") ?? null;
    },
    prepend(child) {
      this.children.unshift(child);
      child.parentNode = this;
    },
    insertBefore(child) {
      this.children.unshift(child);
      child.parentNode = this;
    },
    appendChild(child) {
      this.children.push(child);
      child.parentNode = this;
    },
    ownerDocument: {
      createElement(tag) {
        return {
          tagName: String(tag).toUpperCase(),
          className: "",
          autoplay: false,
          loop: false,
          muted: false,
          attributes: {},
          style: {},
          src: undefined,
          parentNode: null,
          playCalls: 0,
          paused: false,
          setAttribute(name, value) {
            this.attributes[name] = value;
          },
          removeAttribute(name) {
            delete this.attributes[name];
            if (name === "src") this.src = undefined;
          },
          play() {
            this.playCalls += 1;
            return Promise.resolve();
          },
          pause() {
            this.paused = true;
          },
          remove() {
            const index = element.children.indexOf(this);
            if (index >= 0) element.children.splice(index, 1);
            this.parentNode = null;
          },
        };
      },
    },
  };
  return element;
}

function makeBackground(element, revoked) {
  let next = 0;
  return new StageBackground(element, {
    urlApi: {
      createObjectURL: () => `blob:bg-video-${++next}`,
      revokeObjectURL: (url) => revoked.push(url),
    },
  });
}

test("stage background plays a local video as the first child behind the avatar", async () => {
  const element = makeDomStage();
  const revoked = [];
  const background = makeBackground(element, revoked);
  const url = background.setVideo(new Blob(["video"], { type: "video/mp4" }));
  assert.match(url, /blob:bg-video-1/);
  const video = element.querySelector("video.stage-bg-video");
  assert.ok(video);
  assert.equal(element.children[0], video);
  assert.equal(video.autoplay, true);
  assert.equal(video.loop, true);
  assert.equal(video.muted, true);
  assert.equal(video.attributes.playsinline, "");
  assert.equal(video.src, url);
  assert.equal(video.style.position, "absolute");
  assert.equal(video.style.inset, "0");
  assert.equal(video.style.width, "100%");
  assert.equal(video.style.height, "100%");
  assert.equal(video.style.objectFit, "cover");
  assert.equal(video.style.pointerEvents, "none");
  assert.equal(video.style.zIndex, "0");
  await Promise.resolve();
  assert.equal(video.playCalls, 1);
});

test("stage background reuses the video element across videos", () => {
  const element = makeDomStage();
  const revoked = [];
  const background = makeBackground(element, revoked);
  background.setVideo(new Blob(["one"], { type: "video/mp4" }));
  const first = element.querySelector("video.stage-bg-video");
  background.setVideo(new Blob(["two"], { type: "video/webm" }));
  const second = element.querySelector("video.stage-bg-video");
  assert.equal(second, first);
  assert.equal(element.children.filter((child) => child.tagName === "VIDEO").length, 1);
  assert.equal(second.src, "blob:bg-video-2");
  assert.deepEqual(revoked, ["blob:bg-video-1"]);
});

test("stage background setMedia routes video and image blobs", () => {
  const element = makeDomStage();
  const revoked = [];
  const background = makeBackground(element, revoked);
  background.setMedia(new Blob(["clip"], { type: "video/webm" }));
  assert.ok(element.querySelector("video.stage-bg-video"));
  background.setMedia(new Blob(["pic"], { type: "image/png" }));
  assert.equal(element.querySelector("video.stage-bg-video"), null);
  assert.match(element.style.backgroundImage, /blob:bg-video-2/);
  assert.deepEqual(revoked, ["blob:bg-video-1"]);
  assert.throws(() => background.setMedia(new Blob(["text"], { type: "text/plain" })), /image or video/);
  assert.throws(() => background.setMedia(new Blob([], { type: "video/mp4" })), /image or video/);
});

test("stage background rejects invalid video inputs", () => {
  const background = new StageBackground({ style: {} }, {
    urlApi: { createObjectURL: () => "blob:x", revokeObjectURL() {} },
  });
  assert.throws(() => background.setVideo(new Blob(["text"], { type: "text/plain" })), /local video/);
  assert.throws(() => background.setVideo(new Blob([], { type: "video/mp4" })), /local video/);
  assert.throws(() => background.setVideo("clip.mp4"), /local video/);
});

test("stage background color, image, and dispose clear the video and revoke its URL", () => {
  const element = makeDomStage();
  const revoked = [];
  const background = makeBackground(element, revoked);
  background.setVideo(new Blob(["clip"], { type: "video/mp4" }));
  const video = element.querySelector("video.stage-bg-video");
  background.setColor("#101722");
  assert.equal(element.querySelector("video.stage-bg-video"), null);
  assert.equal(video.paused, true);
  assert.deepEqual(revoked, ["blob:bg-video-1"]);
  background.setVideo(new Blob(["again"], { type: "video/mp4" }));
  background.setImage(new Blob(["pic"], { type: "image/png" }));
  assert.equal(element.querySelector("video.stage-bg-video"), null);
  assert.deepEqual(revoked, ["blob:bg-video-1", "blob:bg-video-2"]);
  background.setVideo(new Blob(["last"], { type: "video/mp4" }));
  background.dispose();
  assert.equal(element.querySelector("video.stage-bg-video"), null);
  assert.deepEqual(revoked, ["blob:bg-video-1", "blob:bg-video-2", "blob:bg-video-3", "blob:bg-video-4"]);
});
