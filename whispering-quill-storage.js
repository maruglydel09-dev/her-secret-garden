/* Private, local-only Whispering Quill working drafts. */
(() => {
  "use strict";

  const DATABASE = "herSecretGardenWhisperingQuill";
  const VERSION = 2;
  const STORE = "drafts";
  const PAGES = "savedPages";
  const TYPES = new Set(["journal", "letter", "open"]);
  const DEFAULT_THEME = "moonlit-lavender";
  const THEMES = new Set([DEFAULT_THEME, "pressed-flowers", "starlit-manuscript", "rosewater-letter"]);
  // Sticker layout v1 retains its six normalized margin bays. Layout v2 adds
  // explicit paper-space placements while continuing to read unmarked v1 records.
  const STICKER_LAYOUT_VERSION = 2;
  const LEGACY_STICKER_LAYOUT_VERSION = 1;
  const MAX_STICKERS = 12;
  // Anchors identify the six legacy decorative margin bays. Unmarked offsets are normalized
  // within the chosen bay so placement can be rendered independently of viewport size.
  const STICKER_ANCHORS = new Set(["top-left", "top-right", "middle-left", "middle-right", "bottom-left", "bottom-right"]);
  const STICKER_INSTANCE_ID = /^[A-Za-z0-9][A-Za-z0-9_-]{0,63}$/;
  const STICKER_PLACEMENT_KEYS = ["instanceId", "assetId", "anchor", "offsetX", "offsetY", "scale", "rotation", "order"];
  const PAPER_PLACEMENT_KEYS = [...STICKER_PLACEMENT_KEYS, "coordinateSpace"];
  let connection = null;
  const recoveryOperations = new Map();

  class QuillStorageError extends Error {
    constructor(code, message) {
      super(message);
      this.name = "WhisperingQuillStorageError";
      this.code = code;
    }
  }

  let fallbackIdSequence = 0;
  // These are record identifiers, not security tokens. Keep UUID shape for the
  // existing page validators, and check placement IDs before any state changes.
  function createUniqueId(existingIds = new Set()) {
    for (let attempt = 0; attempt < 32; attempt++) {
      let id;
      try {
        if (typeof window.crypto?.randomUUID === "function") id = window.crypto.randomUUID();
      } catch (_) { /* Try the next available source. */ }
      if (typeof id !== "string" || !/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i.test(id)) {
        const bytes = new Uint8Array(16);
        let filled = false;
        try {
          if (typeof window.crypto?.getRandomValues === "function") {
            window.crypto.getRandomValues(bytes);
            filled = true;
          }
        } catch (_) { /* Fall back for restricted development environments. */ }
        if (!filled) {
          // Randomness plus time and a monotonic counter prevents repeated IDs
          // in this context even with a frozen clock or deterministic Math.random.
          for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
          let stamp = Date.now();
          let sequence = ++fallbackIdSequence;
          if (!Number.isSafeInteger(sequence) || sequence > 0xffffffffffff) throw new QuillStorageError("id", "A unique identifier could not be created safely.");
          for (let i = 0; i < 6; i++) {
            bytes[i] ^= stamp % 256; stamp = Math.floor(stamp / 256);
            bytes[10 + i] = sequence % 256; sequence = Math.floor(sequence / 256);
          }
        }
        bytes[6] = (bytes[6] & 15) | 64;
        bytes[8] = (bytes[8] & 63) | 128;
        const hex = Array.from(bytes, byte => byte.toString(16).padStart(2, "0")).join("");
        id = `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
      }
      if (!existingIds.has(id)) return id;
    }
    throw new QuillStorageError("id", "A unique identifier could not be created safely. Please try again.");
  }

  const failInvalid = () => {
    throw new QuillStorageError("invalid", "This writing draft is incomplete or unsupported.");
  };

  function validateType(type) {
    if (!TYPES.has(type)) failInvalid();
    return type;
  }

  function stickerFailure(code, message) {
    throw new QuillStorageError(code, message);
  }

  function manifestStickerIds() {
    const manifest = window.HerSecretGardenWhisperingQuillStickerManifest;
    if (!manifest || !Array.isArray(manifest.collections)) {
      stickerFailure("sticker-manifest", "Sticker metadata could not be checked because the local sticker catalog is unavailable. The existing writing was left unchanged.");
    }
    const ids = new Set();
    for (const collection of manifest.collections) {
      if (!collection || !Array.isArray(collection.stickers)) stickerFailure("sticker-manifest", "The local sticker catalog is incomplete. The existing writing was left unchanged.");
      for (const sticker of collection.stickers) {
        if (!sticker || typeof sticker.id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(sticker.id) || ids.has(sticker.id)) {
          stickerFailure("sticker-manifest", "The local sticker catalog contains an invalid or duplicate asset ID. The existing writing was left unchanged.");
        }
        ids.add(sticker.id);
      }
    }
    return ids;
  }

  function isPlainRecord(value) {
    if (!value || typeof value !== "object" || Array.isArray(value)) return false;
    const prototype = Object.getPrototypeOf(value);
    if (prototype !== Object.prototype && prototype !== null) return false;
    if (Reflect.ownKeys(value).some((key) => typeof key !== "string")) return false;
    return Object.values(Object.getOwnPropertyDescriptors(value)).every((descriptor) =>
      Object.prototype.hasOwnProperty.call(descriptor, "value") && descriptor.enumerable
    );
  }

  function isPlainArray(value) {
    if (!Array.isArray(value) || Object.getPrototypeOf(value) !== Array.prototype) return false;
    const keys = Reflect.ownKeys(value);
    if (keys.some((key) => typeof key !== "string") || keys.length !== value.length + 1 || !keys.includes("length")) return false;
    for (let index = 0; index < value.length; index++) {
      const descriptor = Object.getOwnPropertyDescriptor(value, String(index));
      if (!descriptor || !Object.prototype.hasOwnProperty.call(descriptor, "value") || !descriptor.enumerable) return false;
    }
    return true;
  }

  function validateStickerLayout(layout) {
    if (!isPlainRecord(layout)) stickerFailure("sticker-layout", "Sticker layout data is not in a supported format. Its stored record was preserved; remove or recover the unsupported sticker data before saving again.");
    const layoutKeys = Object.keys(layout).sort();
    if (layoutKeys.length !== 2 || layoutKeys[0] !== "placements" || layoutKeys[1] !== "version") {
      stickerFailure("sticker-layout", "Sticker layout contains unknown fields or a future format. Its stored record was preserved; no automatic repair was made.");
    }
    if (![LEGACY_STICKER_LAYOUT_VERSION, STICKER_LAYOUT_VERSION, 3].includes(layout.version)) stickerFailure("sticker-version", "This page uses a sticker layout version this garden cannot safely edit. Its stored record was preserved.");
    if (!isPlainArray(layout.placements) || layout.placements.length > MAX_STICKERS) {
      stickerFailure("sticker-layout", "Sticker layout must contain no more than 12 placements. Its stored record was preserved.");
    }
    const assetIds = manifestStickerIds();
    const instances = new Set(), orders = new Set();
    const placements = layout.placements.map((placement) => {
      const placementKeys = isPlainRecord(placement) ? Object.keys(placement).sort().join("|") : "";
      const legacyKeys = [...STICKER_PLACEMENT_KEYS].sort().join("|");
      const paperKeys = [...PAPER_PLACEMENT_KEYS].sort().join("|");
      const textKeys = [...PAPER_PLACEMENT_KEYS, "textAnchor"].sort().join("|");
      const validKeys = layout.version === LEGACY_STICKER_LAYOUT_VERSION
        ? placementKeys === legacyKeys
        : placementKeys === legacyKeys || placementKeys === paperKeys || (layout.version === 3 && placementKeys === textKeys);
      if (!isPlainRecord(placement) || !validKeys ||
          ((placementKeys === paperKeys || placementKeys === textKeys) && placement.coordinateSpace !== "paper")) {
        stickerFailure("sticker-layout", "A sticker placement has missing or unknown fields. Its stored record was preserved.");
      }
      if (typeof placement.instanceId !== "string" || !STICKER_INSTANCE_ID.test(placement.instanceId) || instances.has(placement.instanceId)) {
        stickerFailure("sticker-layout", "Sticker placement IDs must be unique plain-text IDs up to 64 characters. Its stored record was preserved.");
      }
      if (typeof placement.assetId !== "string" || !assetIds.has(placement.assetId)) stickerFailure("sticker-layout", "A sticker placement refers to an asset that is not in the local sticker catalog. Its stored record was preserved.");
      if (!STICKER_ANCHORS.has(placement.anchor)) stickerFailure("sticker-layout", "A sticker placement uses an unsupported decorative margin anchor. Its stored record was preserved.");
      if (![placement.offsetX, placement.offsetY, placement.scale, placement.rotation, placement.order].every(Number.isFinite)) {
        stickerFailure("sticker-layout", "Sticker placement numbers must be finite. Its stored record was preserved.");
      }
      if (placement.offsetX < 0 || placement.offsetX > 1 || placement.offsetY < 0 || placement.offsetY > 1 ||
          placement.scale < 0.5 || placement.scale > 2 || placement.rotation < -180 || placement.rotation > 180 ||
          !Number.isInteger(placement.order) || placement.order < 0 || placement.order >= MAX_STICKERS || orders.has(placement.order)) {
        stickerFailure("sticker-layout", "Sticker offsets must be 0–1, scale 0.5–2, rotation −180–180 degrees, and each layer order a unique integer from 0–11. Its stored record was preserved.");
      }
      instances.add(placement.instanceId); orders.add(placement.order);
      const normalized = {
        instanceId: placement.instanceId, assetId: placement.assetId, anchor: placement.anchor,
        offsetX: placement.offsetX, offsetY: placement.offsetY, scale: placement.scale,
        rotation: placement.rotation, order: placement.order
      };
      if (placement.coordinateSpace === "paper") normalized.coordinateSpace = "paper";
      if (placementKeys === textKeys) {
        const a = placement.textAnchor;
        if (!isPlainRecord(a) || Object.keys(a).sort().join("|") !== "lineOffset|offset|quote|state|version" ||
            a.version !== 1 || !Number.isInteger(a.offset) || a.offset < 0 || a.offset > 250000 ||
            typeof a.quote !== "string" || !a.quote.length || a.quote.length > 32 ||
            !Number.isFinite(a.lineOffset) || Math.abs(a.lineOffset) > 2 || !["linked", "needs-link"].includes(a.state)) {
          stickerFailure("sticker-anchor", "A writing link is malformed or unsupported. Its original record was preserved.");
        }
        normalized.textAnchor = { ...a };
      }
      return normalized;
    });
    return { version: layout.version, placements };
  }

  function inspectStickerLayout(record) {
    if (!record || !Object.prototype.hasOwnProperty.call(record, "stickerLayout")) return { status: "none" };
    try { const layout = validateStickerLayout(record.stickerLayout); validateAnchorText(layout, record.body); return { status: "valid", layout }; }
    catch (error) {
      if (!String(error?.code || "").startsWith("sticker-")) throw error;
      return { status: "unsupported", code: error.code, message: error.message };
    }
  }

  function validateAnchorText(layout, body) {
    if (typeof body !== "string") return;
    for (const p of layout.placements) {
      const a = p.textAnchor;
      if (a?.state === "linked" && body.slice(a.offset, a.offset + a.quote.length) !== a.quote) {
        stickerFailure("sticker-anchor", "A writing link does not match this text. The record was preserved; explicitly relink or recover it.");
      }
    }
  }

  function stickerLayoutForWrite(source, existing) {
    const hasSource = Object.prototype.hasOwnProperty.call(source, "stickerLayout");
    const hasExisting = Boolean(existing && Object.prototype.hasOwnProperty.call(existing, "stickerLayout"));
    // The editor no longer exposes sticker features. Treat existing sticker
    // metadata as opaque payload so ordinary writing saves never normalize,
    // reinterpret, or discard legacy and future layouts.
    if (hasSource) return source.stickerLayout;
    if (hasExisting) return existing.stickerLayout;
    return undefined;
  }

  function validateDraft(draft) {
    if (!draft || typeof draft !== "object" || !TYPES.has(draft.type) ||
        draft.id !== `whispering-quill-draft:${draft.type}` ||
        typeof draft.title !== "string" || draft.title.length > 120 ||
        typeof draft.body !== "string" || draft.body.length > 250000 ||
        typeof draft.recipient !== "string" || draft.recipient.length > 120 ||
        typeof draft.journalDate !== "string" || !Number.isSafeInteger(draft.revision) || draft.revision < 1 ||
        !Number.isSafeInteger(draft.createdAt) || !Number.isSafeInteger(draft.updatedAt) ||
        draft.createdAt < 0 || draft.updatedAt < draft.createdAt || draft.updatedAt > 8640000000000000) {
      failInvalid();
    }
    if (draft.type !== "letter" && draft.recipient !== "") failInvalid();
    if (draft.type !== "journal" && draft.journalDate !== "") failInvalid();
    if (draft.type === "journal" && draft.journalDate && !/^\d{4}-\d{2}-\d{2}$/.test(draft.journalDate)) failInvalid();
    const theme = draft.theme ?? DEFAULT_THEME;
    if (!THEMES.has(theme)) failInvalid();
    return { ...draft, theme };
  }

  function open() {
    if (connection) return connection;
    connection = new Promise((resolve, reject) => {
      let request;
      try {
        if (!window.indexedDB) {
          throw new QuillStorageError("unavailable", "Local draft storage is unavailable in this browser.");
        }
        request = indexedDB.open(DATABASE, VERSION);
      } catch (error) {
        connection = null;
        reject(error);
        return;
      }
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(STORE)) db.createObjectStore(STORE, { keyPath: "type" });
        if (!db.objectStoreNames.contains(PAGES)) db.createObjectStore(PAGES, { keyPath: "id" });
      };
      request.onerror = () => {
        connection = null;
        reject(request.error || new QuillStorageError("unavailable", "Local draft storage could not be opened."));
      };
      request.onblocked = () => {
        connection = null;
        reject(new QuillStorageError("blocked", "Local draft storage is busy in another tab. Close older garden tabs and try again."));
      };
      request.onsuccess = () => {
        const db = request.result;
        db.onversionchange = () => { db.close(); connection = null; };
        db.onclose = () => { connection = null; };
        resolve(db);
      };
    });
    connection.catch(() => { connection = null; });
    return connection;
  }

  async function transact(mode, work) {
    const db = await open();
    return new Promise((resolve, reject) => {
      let tx, value, reason;
      try {
        tx = db.transaction([STORE], mode);
        tx.oncomplete = () => resolve(value);
        tx.onabort = () => reject(reason || tx.error || new QuillStorageError("transaction", "The draft could not be stored on this device."));
        tx.onerror = () => { /* IndexedDB aborts failed transactions atomically. */ };
        const done = (result) => { value = result; };
        const abort = (error) => {
          reason = reason || error;
          try { tx.abort(); } catch { reject(reason); }
        };
        work(tx.objectStore(STORE), done, abort);
      } catch (error) {
        if (tx) {
          reason = error;
          try { tx.abort(); } catch { reject(error); }
        } else reject(error);
      }
    });
  }

  async function loadDraft(type) {
    validateType(type);
    const draft = await transact("readonly", (store, done, abort) => {
      const request = store.get(type);
      request.onsuccess = () => {
        try { done(request.result ? validateDraft(request.result) : null); }
        catch (error) { abort(error); }
      };
      request.onerror = () => abort(request.error || new QuillStorageError("read", "The saved draft could not be read."));
    });
    return draft;
  }

  async function saveDraft(snapshot, expectedRevision) {
    validateType(snapshot?.type);
    if (typeof snapshot.title !== "string" || snapshot.title.length > 120 ||
        typeof snapshot.body !== "string" || snapshot.body.length > 250000 ||
        typeof snapshot.recipient !== "string" || snapshot.recipient.length > 120 ||
        typeof snapshot.journalDate !== "string" || !THEMES.has(snapshot.theme ?? DEFAULT_THEME) ||
        !Number.isSafeInteger(expectedRevision) || expectedRevision < 0) failInvalid();

    return transact("readwrite", (store, done, abort) => {
      const request = store.get(snapshot.type);
      request.onerror = () => abort(request.error || new QuillStorageError("read", "The current draft revision could not be checked."));
      request.onsuccess = () => {
        try {
          const old = request.result ? validateDraft(request.result) : null;
          const revision = old?.revision ?? 0;
          if (revision !== expectedRevision) {
            throw new QuillStorageError("conflict", "This draft changed in another tab. Your writing is safe here; this tab will not overwrite the newer draft.");
          }
          if (old && old.revision >= Number.MAX_SAFE_INTEGER) failInvalid();
          const stickerLayout = stickerLayoutForWrite(snapshot, request.result);
          const now = Date.now();
          const nextDraft = {
            id: `whispering-quill-draft:${snapshot.type}`,
            type: snapshot.type,
            title: snapshot.title,
            body: snapshot.body,
            recipient: snapshot.type === "letter" ? snapshot.recipient : "",
            journalDate: snapshot.type === "journal" ? snapshot.journalDate : "",
            theme: snapshot.theme ?? DEFAULT_THEME,
            createdAt: old?.createdAt ?? now,
            updatedAt: Math.max(now, (old?.updatedAt ?? 0) + (old ? 1 : 0)),
            revision: revision + 1
          };
          if (stickerLayout !== undefined) nextDraft.stickerLayout = stickerLayout;
          const draft = validateDraft(nextDraft);
          const put = store.put(draft);
          put.onerror = () => abort(put.error || new QuillStorageError("write", "The draft could not be written."));
          done(draft);
        } catch (error) { abort(error); }
      };
    });
  }

  function validatePage(page) {
    if (!page || typeof page !== "object" || typeof page.id !== "string" || !/^quill-page-[a-f0-9-]{36}$/i.test(page.id) ||
        !TYPES.has(page.type) || typeof page.title !== "string" || page.title.length > 120 ||
        typeof page.body !== "string" || page.body.length > 250000 || !Array.isArray(page.tags) || page.tags.length > 12 ||
        page.tags.some((tag) => typeof tag !== "string" || tag.length > 24) ||
        typeof page.journalDate !== "string" || typeof page.recipient !== "string" || page.recipient.length > 120 ||
        !Number.isSafeInteger(page.revision) || page.revision < 1 ||
        !Number.isSafeInteger(page.createdAt) || !Number.isSafeInteger(page.updatedAt) ||
        page.createdAt < 0 || page.updatedAt < page.createdAt || page.updatedAt > 8640000000000000) failInvalid();
    if (page.type !== "letter" && page.recipient !== "") failInvalid();
    if (page.type !== "journal" && page.journalDate !== "") failInvalid();
    if (page.type === "journal" && page.journalDate && !/^\d{4}-\d{2}-\d{2}$/.test(page.journalDate)) failInvalid();
    const theme = page.theme ?? DEFAULT_THEME;
    if (!THEMES.has(theme)) failInvalid();
    return { ...page, theme };
  }

  function normalizeTags(tags) {
    if (!Array.isArray(tags) || tags.length > 12) failInvalid();
    const clean = [...new Set(tags.map((tag) => {
      if (typeof tag !== "string") failInvalid();
      const value = tag.trim().replace(/[<>\u0000-\u001f]/g, "").slice(0, 24);
      if (!value) failInvalid();
      return value;
    }))];
    if (clean.length > 12) failInvalid();
    return clean;
  }

  async function listPages() {
    return transactStores("readonly", PAGES, (store, done, abort) => {
      const request = store.getAll();
      request.onsuccess = () => {
        try { done(request.result.map(validatePage).sort((a, b) => b.updatedAt - a.updatedAt)); }
        catch (error) { abort(error); }
      };
      request.onerror = () => abort(request.error || new QuillStorageError("read", "The Page Library could not be read."));
    });
  }

  async function loadPage(id) {
    if (typeof id !== "string") failInvalid();
    return transactStores("readonly", PAGES, (store, done, abort) => {
      const request = store.get(id);
      request.onsuccess = () => {
        try { done(request.result ? validatePage(request.result) : null); }
        catch (error) { abort(error); }
      };
      request.onerror = () => abort(request.error || new QuillStorageError("read", "This saved page could not be opened."));
    });
  }

  async function savePage(snapshot, expectedRevision = null, id = null) {
    if (!snapshot || !TYPES.has(snapshot.type) || typeof snapshot.title !== "string" || snapshot.title.length > 120 ||
        typeof snapshot.body !== "string" || snapshot.body.length > 250000 || typeof snapshot.recipient !== "string" ||
        snapshot.recipient.length > 120 || typeof snapshot.journalDate !== "string" || !THEMES.has(snapshot.theme ?? DEFAULT_THEME)) failInvalid();
    const tags = normalizeTags(snapshot.tags || []);
    const newId = id || `quill-page-${createUniqueId()}`;
    return transactStores("readwrite", PAGES, (store, done, abort) => {
      const request = store.get(newId);
      request.onerror = () => abort(request.error || new QuillStorageError("read", "The saved page revision could not be checked."));
      request.onsuccess = () => {
        try {
          const old = request.result ? validatePage(request.result) : null;
          if (expectedRevision === null ? Boolean(old) : (!old || old.revision !== expectedRevision)) {
            throw new QuillStorageError("conflict", "This saved page changed or was removed in another tab. Your text remains here; it was not overwritten.");
          }
          if (old && old.revision >= Number.MAX_SAFE_INTEGER) failInvalid();
          const stickerLayout = stickerLayoutForWrite(snapshot, request.result);
          const now = Date.now();
          const nextPage = {
            id: newId, type: snapshot.type, title: snapshot.title, body: snapshot.body,
            journalDate: snapshot.type === "journal" ? snapshot.journalDate : "",
            recipient: snapshot.type === "letter" ? snapshot.recipient : "", tags,
            theme: snapshot.theme ?? DEFAULT_THEME,
            createdAt: old?.createdAt ?? now,
            updatedAt: Math.max(now, (old?.updatedAt ?? 0) + (old ? 1 : 0)),
            revision: (old?.revision ?? 0) + 1
          };
          if (stickerLayout !== undefined) nextPage.stickerLayout = stickerLayout;
          const page = validatePage(nextPage);
          const put = store.put(page);
          put.onerror = () => abort(put.error || new QuillStorageError("write", "The saved page could not be written."));
          done(page);
        } catch (error) { abort(error); }
      };
    });
  }

  function validateRecoverySnapshot(snapshot) {
    if (!snapshot || !TYPES.has(snapshot.type) || typeof snapshot.title !== "string" || snapshot.title.length > 120 ||
        typeof snapshot.body !== "string" || snapshot.body.length > 250000 || typeof snapshot.recipient !== "string" ||
        snapshot.recipient.length > 120 || typeof snapshot.journalDate !== "string" || !THEMES.has(snapshot.theme ?? DEFAULT_THEME)) failInvalid();
    if (snapshot.type !== "letter" && snapshot.recipient !== "") failInvalid();
    if (snapshot.type !== "journal" && snapshot.journalDate !== "") failInvalid();
    if (snapshot.type === "journal" && snapshot.journalDate && !/^\d{4}-\d{2}-\d{2}$/.test(snapshot.journalDate)) failInvalid();
    return {
      type: snapshot.type, title: snapshot.title, body: snapshot.body,
      recipient: snapshot.type === "letter" ? snapshot.recipient : "",
      journalDate: snapshot.type === "journal" ? snapshot.journalDate : "",
      tags: normalizeTags(snapshot.tags || []), theme: snapshot.theme ?? DEFAULT_THEME
    };
  }

  function recoverWritingAsNewCopy(source, snapshot, expectedRevision, operationId) {
    if (!source || !["draft", "page"].includes(source.kind) || !Number.isSafeInteger(expectedRevision) || expectedRevision < 1 ||
        typeof operationId !== "string" || !/^[A-Za-z0-9_-]{8,80}$/.test(operationId)) failInvalid();
    const clean = validateRecoverySnapshot(snapshot);
    const sourceKey = source.kind === "draft" ? source.type : source.id;
    if ((source.kind === "draft" && !TYPES.has(source.type)) ||
        (source.kind === "page" && (typeof source.id !== "string" || !/^quill-page-[a-f0-9-]{36}$/i.test(source.id)))) failInvalid();
    const key = `${source.kind}:${sourceKey}:${expectedRevision}:${operationId}`;
    if (recoveryOperations.has(key)) return recoveryOperations.get(key);
    const operation = recoverWritingAsNewCopyTransaction(source, clean, expectedRevision);
    recoveryOperations.set(key, operation);
    operation.catch(() => { if (recoveryOperations.get(key) === operation) recoveryOperations.delete(key); });
    return operation;
  }

  async function recoverWritingAsNewCopyTransaction(source, snapshot, expectedRevision) {
    const db = await open();
    return new Promise((resolve, reject) => {
      let tx, value, reason;
      try {
        tx = db.transaction([STORE, PAGES], "readwrite");
        tx.oncomplete = () => resolve(value);
        tx.onabort = () => reject(reason || tx.error || new QuillStorageError("transaction", "The recovery copy could not be confirmed."));
        tx.onerror = () => {};
        const abort = (error) => { reason = reason || error; try { tx.abort(); } catch { reject(reason); } };
        const sourceStore = tx.objectStore(source.kind === "draft" ? STORE : PAGES);
        const sourceRequest = sourceStore.get(source.kind === "draft" ? source.type : source.id);
        sourceRequest.onerror = () => abort(sourceRequest.error || new QuillStorageError("read", "The original writing could not be checked before recovery."));
        sourceRequest.onsuccess = () => {
          try {
            const stored = sourceRequest.result;
            const original = stored ? (source.kind === "draft" ? validateDraft(stored) : validatePage(stored)) : null;
            if (!original || original.revision !== expectedRevision || original.type !== snapshot.type) {
              throw new QuillStorageError("conflict", "The original writing changed in another tab. No recovery copy was created; your current text is still here.");
            }
            if (inspectStickerLayout(original).status !== "unsupported") {
              throw new QuillStorageError("recovery-not-needed", "This writing no longer has unsupported sticker data. No recovery copy was created; refresh the page and continue normally.");
            }
            const now = Date.now();
            const page = validatePage({
              id: `quill-page-${createUniqueId()}`, type: snapshot.type, title: snapshot.title, body: snapshot.body,
              recipient: snapshot.recipient, journalDate: snapshot.journalDate, tags: snapshot.tags,
              theme: snapshot.theme, createdAt: now, updatedAt: now, revision: 1
            });
            const add = tx.objectStore(PAGES).add(page);
            add.onerror = () => abort(add.error || new QuillStorageError("write", "The recovery copy could not be written."));
            value = page;
          } catch (error) { abort(error); }
        };
      } catch (error) {
        if (tx) { reason = error; try { tx.abort(); } catch { reject(error); } }
        else reject(error);
      }
    });
  }

  async function deletePage(id, expectedRevision) {
    return transactStores("readwrite", PAGES, (store, done, abort) => {
      const request = store.get(id);
      request.onerror = () => abort(request.error || new QuillStorageError("read", "The page could not be checked before deleting."));
      request.onsuccess = () => {
        try {
          const page = request.result ? validatePage(request.result) : null;
          if (!page || page.revision !== expectedRevision) throw new QuillStorageError("conflict", "This page changed in another tab. The Library refreshed it; nothing was deleted.");
          const deletion = store.delete(id);
          deletion.onerror = () => abort(deletion.error || new QuillStorageError("write", "The page could not be deleted."));
          done(true);
        } catch (error) { abort(error); }
      };
    });
  }

  async function transactStores(mode, storeName, work) {
    const db = await open();
    return new Promise((resolve, reject) => {
      let tx, value, reason;
      try {
        tx = db.transaction([storeName], mode);
        tx.oncomplete = () => resolve(value);
        tx.onabort = () => reject(reason || tx.error || new QuillStorageError("transaction", "The Library change could not be confirmed."));
        tx.onerror = () => {};
        const abort = (error) => { reason = reason || error; try { tx.abort(); } catch { reject(reason); } };
        work(tx.objectStore(storeName), (result) => { value = result; }, abort);
      } catch (error) {
        if (tx) { reason = error; try { tx.abort(); } catch { reject(error); } }
        else reject(error);
      }
    });
  }

  const BACKUP_APPLICATION = "her-secret-garden.whispering-quill";
  const BACKUP_MAX_BYTES = 16 * 1024 * 1024;
  const BACKUP_MAX_PAGES = 1000;
  const BACKUP_RECORD_KEYS = ["id", "type", "title", "body", "recipient", "journalDate", "theme", "createdAt", "updatedAt", "revision", "stickerLayout"];

  function backupFailure(message) { throw new QuillStorageError("backup", message); }

  function validateBackup(text) {
    if (typeof text !== "string" || text.length > BACKUP_MAX_BYTES || new TextEncoder().encode(text).length > BACKUP_MAX_BYTES) {
      backupFailure("This backup exceeds the 16 MiB limit or is not a JSON text file. Nothing was changed.");
    }
    let data;
    try { data = JSON.parse(text); } catch (_) { backupFailure("This file is not valid backup JSON. Nothing was changed."); }
    const keys = ["application", "formatVersion", "databaseVersion", "exportedAt", "drafts", "pages"];
    if (!isPlainRecord(data) || Object.keys(data).length !== keys.length || keys.some(key => !Object.prototype.hasOwnProperty.call(data, key)) ||
        data.application !== BACKUP_APPLICATION || data.formatVersion !== 1 || data.databaseVersion !== VERSION ||
        !Number.isSafeInteger(data.exportedAt) || data.exportedAt < 0 || data.exportedAt > 8640000000000000 ||
        !isPlainArray(data.drafts) || data.drafts.length > 3 || !isPlainArray(data.pages) || data.pages.length > BACKUP_MAX_PAGES) {
      backupFailure("This backup has an unsupported format, version, or record count. Nothing was changed.");
    }
    const seen = new Set();
    for (const [records, draft] of [[data.drafts, true], [data.pages, false]]) {
      for (const record of records) {
        const allowed = draft ? BACKUP_RECORD_KEYS : [...BACKUP_RECORD_KEYS, "tags"];
        if (!isPlainRecord(record) || Object.keys(record).some(key => !allowed.includes(key))) backupFailure("A record has unknown or unsafe fields. Nothing was changed.");
        try { draft ? validateDraft(record) : validatePage(record); }
        catch (_) { backupFailure("A writing record is incomplete or exceeds supported field limits. Nothing was changed."); }
        if (record.journalDate.length > 10 || seen.has(record.id)) backupFailure("Backup record IDs or dates are invalid or duplicated. Nothing was changed.");
        seen.add(record.id);
      }
    }
    return data;
  }

  async function exportBackup() {
    const db = await open();
    // One readonly transaction across both stores is a coherent IndexedDB
    // snapshot, serialized with concurrent writers. Export never flushes edits.
    return new Promise((resolve, reject) => {
      let tx, drafts, pages;
      try {
        tx = db.transaction([STORE, PAGES], "readonly");
        tx.onabort = () => reject(tx.error || new QuillStorageError("backup", "The backup snapshot could not be read. Nothing was changed."));
        tx.onerror = () => {};
        tx.oncomplete = () => {
          try {
            const text = JSON.stringify({ application: BACKUP_APPLICATION, formatVersion: 1, databaseVersion: VERSION, exportedAt: Date.now(), drafts, pages });
            validateBackup(text);
            resolve(text);
          } catch (error) { reject(error); }
        };
        const draftRequest = tx.objectStore(STORE).getAll(), pageRequest = tx.objectStore(PAGES).getAll();
        draftRequest.onsuccess = () => { drafts = draftRequest.result; };
        pageRequest.onsuccess = () => { pages = pageRequest.result; };
      } catch (error) { reject(error); }
    });
  }

  async function restoreBackup(text, draftChoice = "skip") {
    if (!["skip", "library"].includes(draftChoice)) backupFailure("Choose whether to skip drafts or add them as Library pages.");
    // Parse and validate again at confirmation; never trust a stale preview.
    const data = validateBackup(text);
    const incoming = [...data.pages, ...(draftChoice === "library" ? data.drafts : [])];
    if (!incoming.length) return { added: 0, skippedDrafts: data.drafts.length };
    const db = await open();
    return new Promise((resolve, reject) => {
      let tx, reason;
      try {
        tx = db.transaction(PAGES, "readwrite");
        tx.oncomplete = () => resolve({ added: incoming.length, skippedDrafts: draftChoice === "skip" ? data.drafts.length : 0 });
        tx.onabort = () => reject(reason || tx.error || new QuillStorageError("restore", "Restore failed. No pages were imported; your existing writing is unchanged."));
        tx.onerror = () => {};
        const abort = error => { reason = error; try { tx.abort(); } catch (_) { reject(error); } };
        const store = tx.objectStore(PAGES), request = store.getAllKeys();
        request.onsuccess = () => {
          try {
            const existing = new Set(request.result.map(id => String(id).replace(/^quill-page-/, "")));
            data.pages.forEach(page => existing.add(page.id.replace(/^quill-page-/, "")));
            // Prepare the entire destination set before issuing any writes.
            const prepared = incoming.map(record => {
              const uuid = createUniqueId(existing); existing.add(uuid);
              const page = {
                id: `quill-page-${uuid}`, type: record.type, title: record.title, body: record.body,
                recipient: record.recipient, journalDate: record.journalDate,
                tags: record.tags ? [...record.tags] : [], theme: record.theme ?? DEFAULT_THEME,
                createdAt: record.createdAt, updatedAt: record.updatedAt, revision: 1
              };
              if (Object.prototype.hasOwnProperty.call(record, "stickerLayout")) page.stickerLayout = record.stickerLayout;
              return validatePage(page);
            });
            prepared.forEach(page => { store.add(page); });
          } catch (error) { abort(error); }
        };
      } catch (error) {
        if (tx) { reason = error; try { tx.abort(); } catch (_) { reject(error); } }
        else reject(error);
      }
    });
  }

  window.HerSecretGardenWhisperingQuillStorage = Object.freeze({
    databaseName: DATABASE,
    version: VERSION,
    createUniqueId,
    exportBackup,
    validateBackup,
    restoreBackup,
    backupMaxBytes: BACKUP_MAX_BYTES,
    loadDraft,
    saveDraft,
    listPages,
    loadPage,
    savePage,
    deletePage,
    inspectStickerLayout,
    recoverWritingAsNewCopy
  });
})();
