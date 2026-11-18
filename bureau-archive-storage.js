/* The Bureau's isolated, versioned Archive store. It owns one localStorage key only. */
(() => {
  "use strict";

  const STORAGE_KEY = "herSecretGardenBureauProgress";
  const LOCK_NAME = "herSecretGardenBureauArchive-write-v1";
  const SCHEMA_VERSION = 1;
  const CASE_001_ID = "official-case-001-missing-morning-v1";
  const CASE_002_ID = "official-case-002-laugh-never-arrived-v1";
  const CASE_003_ID = "official-case-003-courage-left-on-train-v1";
  const definitions = window.HerSecretGardenBureauCaseDefinitions;
  const officialCaseIds = [CASE_001_ID, CASE_002_ID, CASE_003_ID];
  const anomalyByCase = new Map([
    [CASE_001_ID, "case000ToothlessKey"],
    [CASE_002_ID, "case000ForgottenVoice"],
    [CASE_003_ID, "case000ImpossibleTicket"]
  ]);
  const endingIdsByCase = new Map(officialCaseIds.map((id) => [id, new Set((definitions?.getCase?.(id)?.endings || []).map((ending) => ending.id))]));
  const expectedTopKeys = ["anomalies", "cases", "version"];
  const expectedCaseKeys = ["completed", "discoveredEndingIds", "officialEndingId"];
  let currentRecord = emptyRecord();
  let writeEnabled = false;
  let readOnly = false;
  let status = { mode: "uninitialized", message: "" };

  function emptyRecord() { return { version: SCHEMA_VERSION, cases: {}, anomalies: { case000ToothlessKey: false } }; }
  function isPlainObject(value) { return value !== null && typeof value === "object" && !Array.isArray(value) && Object.getPrototypeOf(value) === Object.prototype; }
  function hasExactKeys(value, keys) {
    const actual = Object.keys(value).sort(), expected = [...keys].sort();
    return actual.length === expected.length && actual.every((key, index) => key === expected[index]);
  }

  function validateRecord(value) {
    if (!isPlainObject(value)) return { ok: false, reason: "invalid-shape" };
    if (value.version !== SCHEMA_VERSION) return { ok: false, reason: "unsupported-version" };
    if (!hasExactKeys(value, expectedTopKeys) || !isPlainObject(value.cases) || !isPlainObject(value.anomalies)) return { ok: false, reason: "invalid-shape" };
    const anomalyKeys = Object.keys(value.anomalies);
    if (anomalyKeys.some((key) => !["case000ToothlessKey", "case000ForgottenVoice", "case000ImpossibleTicket"].includes(key)) ||
        !Object.prototype.hasOwnProperty.call(value.anomalies, "case000ToothlessKey") ||
        typeof value.anomalies.case000ToothlessKey !== "boolean" ||
        anomalyKeys.some((key) => typeof value.anomalies[key] !== "boolean")) {
      return { ok: false, reason: "invalid-anomaly" };
    }
    const caseKeys = Object.keys(value.cases);
    if (caseKeys.some((id) => !officialCaseIds.includes(id))) return { ok: false, reason: "unknown-case" };

    const normalized = emptyRecord();
    normalized.anomalies.case000ToothlessKey = value.anomalies.case000ToothlessKey;
    for (const key of ["case000ForgottenVoice", "case000ImpossibleTicket"]) {
      if (Object.prototype.hasOwnProperty.call(value.anomalies, key)) normalized.anomalies[key] = value.anomalies[key];
    }
    for (const id of caseKeys) {
      const storedCase = value.cases[id], validEndingIds = endingIdsByCase.get(id);
      if (!validEndingIds || !isPlainObject(storedCase) || !hasExactKeys(storedCase, expectedCaseKeys) ||
          storedCase.completed !== true || typeof storedCase.officialEndingId !== "string" || !validEndingIds.has(storedCase.officialEndingId) ||
          !Array.isArray(storedCase.discoveredEndingIds) || storedCase.discoveredEndingIds.some((endingId) => typeof endingId !== "string" || !validEndingIds.has(endingId))) {
        return { ok: false, reason: "invalid-case-record" };
      }
      // Preserve the stored Case 001 array exactly when validating an existing record.
      // A different case's save must not normalize another case as a side effect.
      const discoveredEndingIds = [...storedCase.discoveredEndingIds];
      if (!discoveredEndingIds.includes(storedCase.officialEndingId)) return { ok: false, reason: "official-ending-not-discovered" };
      normalized.cases[id] = { completed: true, officialEndingId: storedCase.officialEndingId, discoveredEndingIds };
    }
    if (!caseKeys.length && Object.values(normalized.anomalies).some((unlocked) => unlocked === true)) return { ok: false, reason: "anomaly-without-case-completion" };
    for (const [caseId, anomalyKey] of anomalyByCase) {
      if (normalized.anomalies[anomalyKey] === true && !normalized.cases[caseId]) return { ok: false, reason: "anomaly-without-case-completion" };
      if (normalized.cases[caseId] && Object.prototype.hasOwnProperty.call(normalized.anomalies, anomalyKey) && normalized.anomalies[anomalyKey] !== true) return { ok: false, reason: "case-without-anomaly" };
    }
    return { ok: true, record: normalized };
  }

  function parseStoredValue(raw) {
    if (raw === null) return { ok: true, record: emptyRecord() };
    let value;
    try { value = JSON.parse(raw); } catch (_) { return { ok: false, reason: "malformed-json" }; }
    return validateRecord(value);
  }
  function setReadOnly(message, mode = "readonly") { writeEnabled = false; readOnly = true; status = { mode, message }; }
  function readLatest() {
    try {
      const storage = window.localStorage, raw = storage.getItem(STORAGE_KEY);
      if (raw === null) return { ok: true, record: emptyRecord(), storage, missing: true };
      const parsed = parseStoredValue(raw);
      if (!parsed.ok) { setReadOnly("The Archive record could not be safely read. It has been left untouched; this visit will use temporary progress."); return parsed; }
      currentRecord = parsed.record;
      return { ...parsed, storage };
    } catch (_) { setReadOnly("The Archive is unavailable in this browser. You can continue with temporary progress for this visit.", "temporary"); return { ok: false, reason: "storage-unavailable" }; }
  }
  function initialize() {
    const loaded = readLatest(); if (loaded.ok) currentRecord = loaded.record;
    if (readOnly) return { record: getRecord(), status: getStatus() };
    let locksAvailable = false;
    try { locksAvailable = typeof navigator !== "undefined" && navigator.locks && typeof navigator.locks.request === "function"; } catch (_) { locksAvailable = false; }
    if (!locksAvailable) setReadOnly("This browser cannot safely coordinate Archive writes between tabs. The Archive is read-only here; new progress is temporary.", "temporary");
    else { writeEnabled = true; status = { mode: "ready", message: "The Archive is ready. An ending will be marked saved only after it is verified." }; }
    return { record: getRecord(), status: getStatus() };
  }
  function cloneRecord(record) {
    const anomalies = { case000ToothlessKey: record.anomalies.case000ToothlessKey };
    for (const key of ["case000ForgottenVoice", "case000ImpossibleTicket"]) {
      if (Object.prototype.hasOwnProperty.call(record.anomalies, key)) anomalies[key] = record.anomalies[key];
    }
    return { version: SCHEMA_VERSION, cases: Object.fromEntries(Object.entries(record.cases).map(([id, savedCase]) => [id, { completed: savedCase.completed, officialEndingId: savedCase.officialEndingId, discoveredEndingIds: [...savedCase.discoveredEndingIds] }])), anomalies };
  }
  function disableAfterFailure(message, mode = "readonly") { setReadOnly(message, mode); return { ok: false, record: getRecord(), status: getStatus() }; }
  function refreshForTemporaryMode() {
    const latest = readLatest(); if (!latest.ok) return false;
    if (latest.missing && (Object.keys(currentRecord.cases).length || Object.values(currentRecord.anomalies).some((unlocked) => unlocked === true))) {
      setReadOnly("The Archive record disappeared in another tab. This tab will not replace it; progress is temporary."); return false;
    }
    return true;
  }

  async function recordEnding(caseId, chosenEndingId) {
    if (!endingIdsByCase.get(caseId)?.has(chosenEndingId)) return { ok: false, reason: "invalid-ending", record: getRecord(), status: getStatus() };
    if (!writeEnabled || readOnly) { refreshForTemporaryMode(); return { ok: false, reason: "read-only", record: getRecord(), status: getStatus() }; }
    let lockTimeout;
    try {
      const abortController = new AbortController(); lockTimeout = window.setTimeout(() => abortController.abort(), 10000);
      return await navigator.locks.request(LOCK_NAME, { mode: "exclusive", signal: abortController.signal }, async () => {
        if (!writeEnabled || readOnly) return { ok: false, reason: "read-only", record: getRecord(), status: getStatus() };
        const latest = readLatest(); if (!latest.ok) return { ok: false, reason: latest.reason, record: getRecord(), status: getStatus() };
        if (latest.missing && (Object.keys(currentRecord.cases).length || Object.values(currentRecord.anomalies).some((unlocked) => unlocked === true))) return disableAfterFailure("The Archive record disappeared in another tab. This tab will not replace it; progress is temporary.");
        const merged = cloneRecord(latest.record), prior = merged.cases[caseId];
        const officialEndingId = prior ? prior.officialEndingId : chosenEndingId;
        merged.cases[caseId] = { completed: true, officialEndingId, discoveredEndingIds: [...new Set([...(prior?.discoveredEndingIds || []), officialEndingId, chosenEndingId])] };
        const anomalyKey = anomalyByCase.get(caseId);
        merged.anomalies[anomalyKey] = true;
        try { latest.storage.setItem(STORAGE_KEY, JSON.stringify(merged)); }
        catch (_) { return disableAfterFailure("The Archive couldn't safely seal this record. Your investigation can continue, but this visit may not be remembered after you leave."); }
        const verified = readLatest(); if (!verified.ok) return { ok: false, reason: "read-back-invalid", record: getRecord(), status: getStatus() };
        const savedCase = verified.record.cases[caseId];
        const anomalyCommitted = verified.record.anomalies[anomalyKey] === true;
        const committed = savedCase?.completed === true && savedCase.officialEndingId === officialEndingId && savedCase.discoveredEndingIds.includes(chosenEndingId) && anomalyCommitted;
        if (!committed) return disableAfterFailure("The Archive could not verify the new record. Your current ending remains available temporarily.");
        currentRecord = verified.record; status = { mode: "saved", message: "The ending has been safely recorded in this browser's Archive." };
        return { ok: true, chosenEndingId, officialEndingId: savedCase.officialEndingId, record: getRecord(), status: getStatus() };
      });
    } catch (_) {
      if (!refreshForTemporaryMode()) return { ok: false, reason: "lock-or-storage-failure", record: getRecord(), status: getStatus() };
      return disableAfterFailure("The Archive lock could not be secured in time. You can continue in temporary mode; this ending may not be remembered after you leave.", "temporary");
    } finally { if (lockTimeout !== undefined) window.clearTimeout(lockTimeout); }
  }
  function refreshFromStorage(event) {
    if (event && event.key !== STORAGE_KEY && event.key !== null) return { ok: false, ignored: true, record: getRecord(), status: getStatus() };
    if (event && event.newValue === null) return disableAfterFailure("The Archive changed or was removed in another tab. This tab will not replace it; progress is temporary.");
    const latest = readLatest(); if (!latest.ok) return { ok: false, record: getRecord(), status: getStatus() };
    if (event && latest.missing) return disableAfterFailure("The Archive record changed or was removed in another tab. This tab will not replace it; progress is temporary.");
    currentRecord = latest.record;
    if (!readOnly && writeEnabled) status = { mode: "updated", message: "The Archive was updated in another tab and has been checked." };
    return { ok: true, record: getRecord(), status: getStatus() };
  }
  function getRecord() { return cloneRecord(currentRecord); }
  function getStatus() { return { ...status, persistentWritesEnabled: writeEnabled && !readOnly, readOnly }; }
  const initial = initialize();
  window.HerSecretGardenBureauArchive = Object.freeze({ storageKey: STORAGE_KEY, initialRecord: initial.record, initialStatus: initial.status, recordEnding, refreshFromStorage, getRecord, getStatus, validateRecord });
})();
