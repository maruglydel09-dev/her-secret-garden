/* Versioned Studio backups and browser downloads. No IndexedDB writes here. */
(() => {
  "use strict";
  const FORMAT = "her-secret-garden-art", VERSION = 1, SIZE = 1024;
  const MAX_FILE = 40 * 1024 * 1024, MAX_PNG = 6 * 1024 * 1024, MAX_TOTAL_PNG = 30 * 1024 * 1024;
  const BACKGROUNDS = ["parchment", "lavender", "midnight", "cottage", "meadow", "transparent"];
  const codec = window.HerSecretGardenArtStorage;
  const crcTable = Uint32Array.from({ length: 256 }, (_, n) => {
    for (let bit = 0; bit < 8; bit++) n = n & 1 ? 0xedb88320 ^ (n >>> 1) : n >>> 1;
    return n >>> 0;
  });
  class TransferError extends Error {
    constructor(message) { super(message); this.name = "StudioTransferError"; }
  }
  const reject = (message) => { throw new TransferError(message); };
  const text = (value, max) => typeof value === "string" && value.trim().length > 0 && value.length <= max && !/[\u0000-\u001f\u007f]/.test(value);
  function exactKeys(value, keys) {
    return value !== null && typeof value === "object" && !Array.isArray(value) &&
      Object.keys(value).length === keys.length && keys.every((key) => Object.hasOwn(value, key));
  }
  function filename(title, extension) {
    const base = String(title || "").normalize("NFKC").replace(/[^a-zA-Z0-9 _-]/g, " ")
      .replace(/\s+/g, " ").trim().slice(0, 70).trim() || "A Little Daydream";
    // Prefix prevents Windows device names (CON, NUL, etc.) and hidden paths.
    return `Her Secret Garden - ${base}.${extension}`;
  }
  function dataURL(blob) {
    return new Promise((resolve, rejectPromise) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reader.onabort = () => rejectPromise(new TransferError("The layer could not be read for backup. Your drawing is unchanged."));
      reader.readAsDataURL(blob);
    });
  }
  // Check structure and dimension limits BEFORE invoking any image decoder.
  // Static PNG only, no URLs/SVG, APNG animation, trailing payload or huge IHDR.
  function pngBytes(value) {
    const prefix = "data:image/png;base64,";
    if (typeof value !== "string" || !value.startsWith(prefix) || value.length > prefix.length + Math.ceil(MAX_PNG / 3) * 4) reject("A backup layer must contain a PNG image no larger than 6 MiB.");
    const encoded = value.slice(prefix.length);
    const padding = encoded.indexOf("=");
    if (!encoded.length || encoded.length % 4 || /[^A-Za-z0-9+/=]/.test(encoded) ||
        (padding !== -1 && (padding < encoded.length - 2 || !/^={1,2}$/.test(encoded.slice(padding))))) reject("A layer has invalid PNG base64 data.");
    let binary;
    try { binary = atob(encoded); } catch { reject("A layer has invalid PNG base64 data."); }
    if (binary.length < 45 || binary.length > MAX_PNG) reject("A layer PNG is empty, incomplete or too large.");
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0)), header = new DataView(bytes.buffer);
    if (![137,80,78,71,13,10,26,10].every((v, i) => bytes[i] === v)) reject("A layer is not a PNG image.");
    let offset = 8, count = 0, hasData = false, ended = false;
    const dataChunks = [];
    while (offset < bytes.length) {
      if (++count > 4096 || offset + 12 > bytes.length) reject("A layer PNG has an invalid chunk structure.");
      const length = header.getUint32(offset), type = String.fromCharCode(...bytes.subarray(offset + 4, offset + 8));
      if (length > MAX_PNG || offset + length + 12 > bytes.length || !/^[A-Za-z]{4}$/.test(type)) reject("A layer PNG is truncated or malformed.");
      if (count === 1 && (type !== "IHDR" || length !== 13 || header.getUint32(offset + 8) !== SIZE || header.getUint32(offset + 12) !== SIZE)) reject("Every layer PNG must be exactly 1024 by 1024 pixels.");
      if (count > 1 && type === "IHDR") reject("A layer PNG contains duplicate headers.");
      // Some native decoders display partial pixels even with a damaged IDAT.
      // Verify every chunk's CRC ourselves before accepting any decoded artwork.
      let crc = 0xffffffff;
      for (let i = offset + 4; i < offset + 8 + length; i++) crc = crcTable[(crc ^ bytes[i]) & 255] ^ (crc >>> 8);
      if (((crc ^ 0xffffffff) >>> 0) !== header.getUint32(offset + 8 + length)) reject("A layer PNG failed its integrity check. Nothing has been imported.");
      if (["acTL", "fcTL", "fdAT"].includes(type)) reject("Animated PNG layers are not supported. Use a static Studio backup.");
      if (type === "IDAT") { hasData = true; dataChunks.push(bytes.subarray(offset + 8, offset + 8 + length)); }
      offset += length + 12;
      if (type === "IEND") {
        if (length || !hasData || offset !== bytes.length) reject("A layer PNG has unexpected trailing content.");
        ended = true; break;
      }
    }
    if (!ended) reject("A layer PNG is incomplete.");
    const depth = bytes[24], color = bytes[25], interlace = bytes[28];
    const depths = { 0: [1,2,4,8,16], 2: [8,16], 3: [1,2,4,8], 4: [8,16], 6: [8,16] };
    if (!depths[color]?.includes(depth) || bytes[26] !== 0 || bytes[27] !== 0 || interlace > 1) reject("A layer PNG has unsupported image encoding.");
    return { bytes, dataChunks, depth, color, interlace };
  }
  async function verifyCompressedPNG(png) {
    if (typeof DecompressionStream !== "function") reject("This browser cannot verify compressed backup images. Use a browser with DecompressionStream support to import safely. Your drawing is unchanged.");
    const channels = { 0: 1, 2: 3, 3: 1, 4: 2, 6: 4 }[png.color], rows = [];
    const passes = png.interlace ? [[0,0,8,8],[4,0,8,8],[0,4,4,8],[2,0,4,4],[0,2,2,4],[1,0,2,2],[0,1,1,2]] : [[0,0,1,1]];
    for (const [x,y,dx,dy] of passes) {
      const width = Math.ceil((SIZE - x) / dx), height = Math.ceil((SIZE - y) / dy);
      if (width > 0 && height > 0) for (let row = 0; row < height; row++) rows.push(1 + Math.ceil(width * channels * png.depth / 8));
    }
    const expected = rows.reduce((sum, size) => sum + size, 0);
    const reader = new Blob(png.dataChunks).stream().pipeThrough(new DecompressionStream("deflate")).getReader();
    let row = 0, position = 0, total = 0;
    try {
      for (;;) {
        const { value, done } = await reader.read(); if (done) break;
        total += value.byteLength;
        if (total > expected) reject("A layer PNG exceeds its allowed decoded image size.");
        let i = 0;
        while (i < value.length) {
          if (position === 0 && value[i] > 4) reject("A layer PNG has invalid scanline filters.");
          const step = Math.min(rows[row] - position, value.length - i);
          i += step; position += step;
          if (position === rows[row]) { row++; position = 0; }
        }
      }
      if (total !== expected || row !== rows.length || position !== 0) reject("A layer PNG has incomplete decoded image data.");
    } catch (error) {
      if (error?.name === "StudioTransferError") throw error;
      reject("A layer PNG has damaged compressed image data. Nothing has been imported.");
    } finally { try { await reader.cancel(); } catch { /* Decoder may already be errored. */ } reader.releaseLock(); }
  }
  async function writeBackup(snapshot) {
    if (!codec) reject("Image encoding is unavailable. Your drawing is unchanged.");
    if (!text(snapshot.title, 80) || snapshot.layers.some((l) => !text(l.name, 40))) reject("Use a title and layer names without control characters before exporting an editable backup.");
    const record = { format: FORMAT, version: VERSION, title: snapshot.title,
      width: SIZE, height: SIZE, background: snapshot.background, activeId: snapshot.activeId, layers: [] };
    let total = 0;
    for (const l of snapshot.layers) {
      const blob = await codec.encode(l.canvas);
      total += blob.size;
      if (blob.size > MAX_PNG || total > MAX_TOTAL_PNG) reject("This backup is too large to transfer safely. Your drawing is unchanged.");
      record.layers.push({ id: l.id, name: l.name, visible: l.visible, opacity: l.opacity, png: await dataURL(blob) });
    }
    const blob = new Blob([JSON.stringify(record)], { type: "application/json" });
    if (blob.size > MAX_FILE) reject("This backup exceeds the 40 MiB file limit.");
    return blob;
  }
  async function readBackup(file) {
    if (!(file instanceof Blob) || !file.size || file.size > MAX_FILE) reject("Choose an editable .hsgart backup between 1 byte and 40 MiB.");
    if (!codec) reject("Image decoding is unavailable. Nothing has been imported.");
    let raw;
    try { raw = JSON.parse(new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer())); }
    catch { reject("This file is not valid UTF-8 JSON. Choose a Studio .hsgart editable backup."); }
    if (!raw || raw.format !== FORMAT) reject("This is not a Her Secret Garden editable backup.");
    if (raw.version !== VERSION) reject("This backup version is not supported. This Studio reads .hsgart version 1.");
    if (!exactKeys(raw, ["format", "version", "title", "width", "height", "background", "activeId", "layers"]) ||
        !text(raw.title, 80) || raw.width !== SIZE || raw.height !== SIZE || !BACKGROUNDS.includes(raw.background) ||
        !Array.isArray(raw.layers) || raw.layers.length < 1 || raw.layers.length > 6) reject("The backup metadata is invalid. Use 1024 by 1024 artwork, 1–6 layers, and a supported background.");
    const ids = new Set(), validated = []; let total = 0;
    // Validate all metadata and image headers before allocating any decoded canvas.
    for (const l of raw.layers) {
      if (!exactKeys(l, ["id", "name", "visible", "opacity", "png"]) || !Number.isSafeInteger(l.id) || l.id < 1 || l.id > 1e9 || ids.has(l.id) ||
          !text(l.name, 40) || typeof l.visible !== "boolean" || !Number.isInteger(l.opacity) || l.opacity < 0 || l.opacity > 100) reject("A layer has an invalid ID, name, visibility or opacity. Layer IDs must be unique.");
      ids.add(l.id);
      const png = pngBytes(l.png); total += png.bytes.byteLength;
      if (total > MAX_TOTAL_PNG) reject("The backup exceeds the 30 MiB combined PNG limit.");
      validated.push({ id: l.id, name: l.name, visible: l.visible, opacity: l.opacity, blob: new Blob([png.bytes], { type: "image/png" }), png });
    }
    if (!Number.isSafeInteger(raw.activeId) || !ids.has(raw.activeId)) reject("The backup's active layer does not exist.");
    // At most six 1024² RGBA canvases: 24 MiB logical decoded layer data.
    const layers = [];
    for (const l of validated) {
      await verifyCompressedPNG(l.png);
      let image;
      try { image = await codec.decode(l.blob, SIZE, SIZE); }
      catch { reject("A layer PNG could not be decoded. Nothing has been imported."); }
      const canvas = document.createElement("canvas"); canvas.width = canvas.height = SIZE;
      const context = canvas.getContext("2d");
      if (!context) reject("There is not enough Canvas support to open this backup. Your drawing is unchanged.");
      context.drawImage(image, 0, 0);
      layers.push({ id: l.id, name: l.name, visible: l.visible, opacity: l.opacity, blob: l.blob, canvas });
    }
    return { title: raw.title, width: SIZE, height: SIZE, background: raw.background, activeId: raw.activeId, layers };
  }
  function download(blob, name) {
    let url;
    const link = document.createElement("a");
    try {
      url = URL.createObjectURL(blob); link.href = url; link.download = name;
      if (!("download" in link)) reject("This browser does not support file downloads from the Studio.");
      link.hidden = true; document.body.append(link); link.click();
    } catch { if (url) URL.revokeObjectURL(url); reject("The download could not be started. Your drawing is unchanged. Please try again or check browser download settings."); }
    finally { link.remove(); }
    // Allow asynchronous browser download consumers to read the Blob first.
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
  }
  window.HerSecretGardenArtTransfer = Object.freeze({ filename, writeBackup, readBackup, download });
})();
