/* Isolated local Studio persistence. No localStorage or other garden databases. */
(() => {
  "use strict";
  const NAME = "herSecretGardenArtStudio", VERSION = 1;
  const BACKGROUNDS = ["parchment", "lavender", "midnight", "cottage", "meadow", "transparent"];
  let connection = null;
  class StorageError extends Error {
    constructor(code, message) { super(message); this.name = "StudioStorageError"; this.code = code; }
  }
  const invalid = () => { throw new StorageError("invalid", "This saved project is incomplete or damaged. It has been left unchanged."); };
  const validId = (id) => typeof id === "string" && /^[a-zA-Z0-9_-]{1,128}$/.test(id);
  const validTitle = (title) => typeof title === "string" && title.trim().length > 0 && title.length <= 80;
  const newId = () => crypto.randomUUID ? crypto.randomUUID() : Array.from(crypto.getRandomValues(new Uint32Array(4)), (v) => v.toString(16).padStart(8, "0")).join("");
  function validateProject(p) {
    if (!p || !validId(p.id) || !validTitle(p.title) || p.width !== 1024 || p.height !== 1024 ||
        !Number.isSafeInteger(p.revision) || p.revision < 1 ||
        !Number.isSafeInteger(p.createdAt) || !Number.isSafeInteger(p.updatedAt) || p.createdAt < 0 || p.updatedAt < p.createdAt || p.updatedAt > 8640000000000000 ||
        !BACKGROUNDS.includes(p.background) || !Array.isArray(p.layers) || p.layers.length < 1 || p.layers.length > 6 ||
        !(p.thumbnail instanceof Blob) || p.thumbnail.type !== "image/png" || !p.thumbnail.size || p.thumbnail.size > 2 * 1024 * 1024) invalid();
    const ids = new Set();
    for (const l of p.layers) {
      if (!l || !Number.isSafeInteger(l.id) || l.id < 1 || l.id > 1e9 || ids.has(l.id) ||
          typeof l.name !== "string" || !l.name.trim() || l.name.length > 40 || typeof l.visible !== "boolean" ||
          !Number.isInteger(l.opacity) || l.opacity < 0 || l.opacity > 100) invalid();
      ids.add(l.id);
    }
    return p;
  }
  async function validatePNG(blob, width, height) {
    if (!(blob instanceof Blob) || blob.type !== "image/png" || blob.size < 24 || blob.size > 16 * 1024 * 1024) invalid();
    const bytes = new Uint8Array(await blob.slice(0, 24).arrayBuffer());
    if (![137,80,78,71,13,10,26,10,0,0,0,13,73,72,68,82].every((v, i) => bytes[i] === v)) invalid();
    const header = new DataView(bytes.buffer);
    if (header.getUint32(16) !== width || header.getUint32(20) !== height) invalid();
  }
  async function decode(blob, width, height) {
    await validatePNG(blob, width, height);
    // Decode before a caller publishes state. Object URLs always get revoked.
    const url = URL.createObjectURL(blob);
    try {
      const image = new Image(); image.src = url;
      await image.decode();
      if (image.naturalWidth !== width || image.naturalHeight !== height) invalid();
      return image;
    } catch { invalid(); }
    finally { URL.revokeObjectURL(url); }
  }
  async function validateBundle(bundle, decodeImages = false) {
    const p = validateProject(bundle?.project), images = bundle.images;
    if (!Array.isArray(images) || images.length !== p.layers.length) invalid();
    const ids = new Set();
    for (const image of images) {
      if (!image || image.projectId !== p.id || ids.has(image.layerId) || !p.layers.some((l) => l.id === image.layerId)) invalid();
      ids.add(image.layerId);
      if (decodeImages) await decode(image.blob, 1024, 1024);
      else await validatePNG(image.blob, 1024, 1024);
    }
    if (decodeImages) await decode(p.thumbnail, 192, 192);
    else await validatePNG(p.thumbnail, 192, 192);
    return bundle;
  }
  function open() {
    if (connection) return connection;
    connection = new Promise((resolve, reject) => {
      let request, rejected = false;
      const fail = (error) => { rejected = true; connection = null; reject(error); };
      try {
        if (!window.indexedDB) throw new StorageError("unavailable", "Local saving is unavailable in this browser. You can still draw temporarily.");
        request = indexedDB.open(NAME, VERSION);
      } catch (error) { fail(error); return; }
      request.onupgradeneeded = () => {
        const db = request.result;
        db.createObjectStore("projects", { keyPath: "id" });
        const images = db.createObjectStore("layerImages", { keyPath: ["projectId", "layerId"] });
        images.createIndex("projectId", "projectId", { unique: false });
      };
      request.onerror = () => fail(request.error);
      request.onblocked = () => fail(new StorageError("blocked", "Local saving is waiting for another tab. Close older Studio tabs and try again."));
      request.onsuccess = () => {
        const db = request.result;
        if (rejected) { db.close(); return; }
        db.onversionchange = () => { db.close(); connection = null; };
        db.onclose = () => { connection = null; };
        resolve(db);
      };
    });
    // Synchronous open failures must not leave a rejected promise cached.
    connection.catch(() => { connection = null; });
    return connection;
  }
  async function transaction(mode, work) {
    const db = await open();
    return new Promise((resolve, reject) => {
      let tx, result, reason;
      try {
        tx = db.transaction(["projects", "layerImages"], mode);
        tx.oncomplete = () => resolve(result);
        tx.onabort = () => reject(reason || tx.error || new StorageError("transaction", "Local storage could not finish the operation."));
        tx.onerror = () => { /* Default IndexedDB error handling aborts atomically. */ };
        const fail = (error) => { reason = reason || error; try { tx.abort(); } catch { /* Already aborting. */ } };
        work(tx.objectStore("projects"), tx.objectStore("layerImages"), (value) => { result = value; }, fail);
      } catch (error) { if (tx) { reason = error; try { tx.abort(); } catch { reject(error); } } else reject(error); }
    });
  }
  function requireRevision(current, expected) {
    if (!current) throw new StorageError("missing", "This project no longer exists. Save As New will keep your version separately.");
    validateProject(current);
    if (current.revision !== expected) throw new StorageError("conflict", "Another tab changed this project. Your drawing is safe here. Use Save As New to keep your version separately.");
    if (current.revision >= Number.MAX_SAFE_INTEGER) invalid();
  }
  function eraseImages(images, id) {
    const request = images.index("projectId").openKeyCursor(IDBKeyRange.only(id));
    request.onsuccess = () => { const cursor = request.result; if (cursor) { images.delete(cursor.primaryKey); cursor.continue(); } };
  }
  async function list() {
    const records = await transaction("readonly", (projects, images, done) => { const r = projects.getAll(); r.onsuccess = () => done(r.result); });
    const projects = []; let unreadable = 0;
    for (const p of records) { try { validateProject(p); projects.push(p); } catch { unreadable++; } }
    projects.sort((a, b) => b.updatedAt - a.updatedAt);
    return { projects, unreadable };
  }
  async function load(id) {
    if (!validId(id)) invalid();
    const bundle = await transaction("readonly", (projects, images, done) => {
      const p = projects.get(id), data = images.index("projectId").getAll(id);
      const ready = () => { if (p.readyState === "done" && data.readyState === "done") done({ project: p.result, images: data.result }); };
      p.onsuccess = data.onsuccess = ready;
    });
    if (!bundle.project) throw new StorageError("missing", "That project is no longer in this browser's gallery.");
    return validateBundle(bundle, true);
  }
  async function save(snapshot, id = null, expectedRevision = null) {
    const projectId = id || newId(), now = Date.now();
    const p = { id: projectId, title: snapshot.title, width: 1024, height: 1024, createdAt: now, updatedAt: now,
      revision: 1, background: snapshot.background, activeId: snapshot.activeId,
      layers: snapshot.layers.map(({ id, name, visible, opacity }) => ({ id, name, visible, opacity })), thumbnail: snapshot.thumbnail };
    const data = snapshot.layers.map((l) => ({ projectId, layerId: l.id, blob: l.blob }));
    await validateBundle({ project: p, images: data }, true);
    return transaction("readwrite", (projects, images, done, fail) => {
      const request = projects.get(projectId);
      request.onsuccess = () => {
        try {
          const old = request.result;
          if (id) { requireRevision(old, expectedRevision); p.createdAt = old.createdAt; p.updatedAt = Math.max(now, old.updatedAt); p.revision = old.revision + 1; }
          else if (old) throw new StorageError("conflict", "That project ID already exists. Please try Save As New again.");
          // Enumerate all existing image keys for this project, including any
          // orphan records, before queuing deletion and replacement. Never run a
          // deleting cursor alongside puts that the cursor could later visit.
          const keys = images.index("projectId").getAllKeys(projectId);
          keys.onsuccess = () => {
            try {
              for (const key of keys.result) images.delete(key);
              projects.put(p); for (const image of data) images.put(image);
              done(p);
            } catch (error) { fail(error); }
          };
        } catch (error) { fail(error); }
      };
    });
  }
  async function rename(id, expectedRevision, title) {
    if (!validId(id) || !validTitle(title)) invalid();
    return transaction("readwrite", (projects, images, done, fail) => {
      const r = projects.get(id);
      r.onsuccess = () => {
        try {
          const p = r.result; requireRevision(p, expectedRevision);
          if (p.title !== title) { p.title = title; p.updatedAt = Math.max(Date.now(), p.updatedAt); p.revision++; projects.put(p); }
          done(p);
        } catch (error) { fail(error); }
      };
    });
  }
  async function remove(id, expectedRevision) {
    if (!validId(id)) invalid();
    return transaction("readwrite", (projects, images, done, fail) => {
      const r = projects.get(id);
      r.onsuccess = () => {
        try { requireRevision(r.result, expectedRevision); projects.delete(id); eraseImages(images, id); done(id); }
        catch (error) { fail(error); }
      };
    });
  }
  async function duplicate(id, expectedRevision) {
    const bundle = await load(id);
    requireRevision(bundle.project, expectedRevision);
    return save({ ...bundle.project, title: (bundle.project.title + " (copy)").slice(0, 80),
      layers: bundle.project.layers.map((l) => ({ ...l, blob: bundle.images.find((i) => i.layerId === l.id).blob.slice(0, undefined, "image/png") })) });
  }
  function encode(canvas) {
    return new Promise((resolve, reject) => {
      try { canvas.toBlob((blob) => blob ? resolve(blob) : reject(new StorageError("encoding", "The artwork could not be encoded. Your drawing is still here.")), "image/png"); }
      catch (error) { reject(error); }
    });
  }
  window.HerSecretGardenArtStorage = Object.freeze({ open, list, load, save, rename, duplicate, remove, encode, decode });
})();
