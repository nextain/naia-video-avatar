export class StageBackground {
  constructor(element, { urlApi = globalThis.URL } = {}) {
    if (!element?.style) throw new TypeError("stage element is required");
    if (typeof urlApi?.createObjectURL !== "function" || typeof urlApi?.revokeObjectURL !== "function")
      throw new TypeError("object URL API is required");
    this.element = element;
    this.urlApi = urlApi;
    this.imageUrl = null;
    this.videoUrl = null;
  }

  setColor(color) {
    if (typeof color !== "string" || !/^#[0-9a-f]{6}$/i.test(color))
      throw new Error("background color must be #RRGGBB");
    this.#releaseMedia();
    this.element.style.backgroundColor = color;
    this.element.style.backgroundImage = "none";
  }

  setImage(file) {
    if (!(file instanceof Blob) || !file.type.startsWith("image/") || file.size === 0)
      throw new Error("a non-empty local image is required");
    this.#releaseMedia();
    this.imageUrl = this.urlApi.createObjectURL(file);
    this.element.style.backgroundImage = `url("${this.imageUrl}")`;
    return this.imageUrl;
  }

  setVideo(file) {
    if (!(file instanceof Blob) || !file.type.startsWith("video/") || file.size === 0)
      throw new Error("a non-empty local video is required");
    this.#revokeUrls();
    this.element.style.backgroundImage = "none";
    this.videoUrl = this.urlApi.createObjectURL(file);
    const video = this.#ensureVideoElement();
    video.src = this.videoUrl;
    try {
      const played = video.play?.();
      played?.catch?.(() => {});
    } catch {
      // play() may throw synchronously outside a browser; the muted
      // autoplay attributes still carry the intent.
    }
    return this.videoUrl;
  }

  setMedia(file) {
    if (file instanceof Blob && file.size > 0) {
      if (file.type.startsWith("video/")) return this.setVideo(file);
      if (file.type.startsWith("image/")) return this.setImage(file);
    }
    throw new Error("a non-empty local image or video is required");
  }

  dispose() {
    this.#releaseMedia();
  }

  #ensureVideoElement() {
    const existing = this.element.querySelector?.("video.stage-bg-video");
    if (existing) return existing;
    const doc = this.element.ownerDocument ?? globalThis.document;
    if (!doc || typeof doc.createElement !== "function")
      throw new Error("background video needs a document to create the video element");
    const video = doc.createElement("video");
    video.className = "stage-bg-video";
    video.autoplay = true;
    video.loop = true;
    video.muted = true;
    video.setAttribute("autoplay", "");
    video.setAttribute("loop", "");
    video.setAttribute("muted", "");
    video.setAttribute("playsinline", "");
    video.style.position = "absolute";
    video.style.inset = "0";
    video.style.width = "100%";
    video.style.height = "100%";
    video.style.objectFit = "cover";
    video.style.pointerEvents = "none";
    video.style.zIndex = "0";
    if (typeof this.element.prepend === "function") this.element.prepend(video);
    else if (typeof this.element.insertBefore === "function")
      this.element.insertBefore(video, this.element.firstChild ?? null);
    else if (typeof this.element.appendChild === "function") this.element.appendChild(video);
    return video;
  }

  #revokeUrls() {
    if (this.imageUrl) this.urlApi.revokeObjectURL(this.imageUrl);
    this.imageUrl = null;
    if (this.videoUrl) this.urlApi.revokeObjectURL(this.videoUrl);
    this.videoUrl = null;
  }

  #removeVideoElement() {
    const video = this.element.querySelector?.("video.stage-bg-video");
    if (!video) return;
    try {
      video.pause?.();
    } catch {
      // ignore pause failures during teardown
    }
    video.removeAttribute?.("src");
    if (typeof video.remove === "function") video.remove();
    else if (video.parentNode) video.parentNode.removeChild(video);
  }

  #releaseMedia() {
    this.#revokeUrls();
    this.#removeVideoElement();
    this.element.style.backgroundImage = "none";
  }

  #releaseImage() {
    this.#releaseMedia();
  }
}
