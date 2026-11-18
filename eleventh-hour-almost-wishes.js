/* Private, local-only paper stars for The Almost-Wishes. */
(() => {
  "use strict";

  // Format: { version: 1, stars: [{ id, wish, createdAt }] }.
  const STORAGE_KEY = "herSecretGardenAlmostWishes";
  const STORAGE_LOCK = "herSecretGardenAlmostWishes-write";
  const trigger = document.getElementById("almost-wishes-open");
  const dialog = document.getElementById("almost-wishes-dialog");
  const title = document.getElementById("almost-wishes-title");
  const textarea = document.getElementById("almost-wish-text");
  const counter = document.getElementById("almost-wish-counter");
  const compose = dialog?.querySelector(".almost-compose");
  const foldButton = document.getElementById("almost-wish-fold");
  const foldStage = document.getElementById("almost-folding-stage");
  const foldedActions = dialog?.querySelector(".almost-folded-actions");
  const keepButton = document.getElementById("almost-wish-keep");
  const releaseButton = document.getElementById("almost-wish-release");
  const status = document.getElementById("almost-wishes-status");
  const list = document.getElementById("almost-star-list");
  const emptyState = document.getElementById("almost-collection-empty");
  const reading = document.getElementById("almost-wish-reading");
  const readingText = document.getElementById("almost-wish-reading-text");
  const readingClose = document.getElementById("almost-wish-reading-close");
  const readingRelease = document.getElementById("almost-wish-reading-release");
  if (!trigger || !dialog || !title || !textarea || !counter || !compose || !foldButton ||
      !foldStage || !foldedActions || !keepButton || !releaseButton || !status || !list ||
      !emptyState || !reading || !readingText || !readingClose || !readingRelease) return;

  let phase = "writing";
  let foldedReady = false;
  let foldTimer = 0;
  let releaseTimer = 0;
  let selectedId = null;
  let lastReadButton = null;
  let savedStars = [];
  let releaseInProgress = false;
  let saveInProgress = false;

  function hasExactKeys(value, expected) {
    const keys = Object.keys(value).sort();
    return keys.length === expected.length && keys.every((key, index) => key === [...expected].sort()[index]);
  }

  function validateSavedData(raw) {
    if (raw === null) return [];
    const data = JSON.parse(raw);
    if (!data || !hasExactKeys(data, ["version", "stars"]) || data.version !== 1 || !Array.isArray(data.stars)) {
      throw new Error("incompatible");
    }
    const ids = new Set();
    for (const star of data.stars) {
      if (!star || !hasExactKeys(star, ["id", "wish", "createdAt"]) || typeof star.id !== "string" || !star.id || ids.has(star.id) ||
          typeof star.wish !== "string" || !star.wish.trim() || star.wish.length > 500 ||
          typeof star.createdAt !== "string" || !Number.isFinite(Date.parse(star.createdAt))) {
        throw new Error("incompatible");
      }
      ids.add(star.id);
    }
    return data.stars;
  }

  function readSavedData() {
    try {
      return validateSavedData(window.localStorage.getItem(STORAGE_KEY));
    } catch (_error) {
      throw operationError("read");
    }
  }

  function operationError(code) {
    const error = new Error(code);
    error.code = code;
    return error;
  }

  async function withCollectionWrite(action) {
    const locks = window.navigator?.locks;
    if (!locks?.request) throw operationError("coordination-unsupported");

    let lockAcquired = false;
    try {
      return await locks.request(STORAGE_LOCK, { mode: "exclusive", ifAvailable: true }, async (lock) => {
        if (!lock) throw operationError("coordination-busy");
        lockAcquired = true;
        let current;
        try {
          // Read and validate only after obtaining the shared add/delete lock.
          current = readSavedData();
        } catch (_error) {
          throw operationError("read");
        }
        return action(current);
      });
    } catch (error) {
      if (error?.code) throw error;
      throw operationError(lockAcquired ? "write" : "coordination-failed");
    }
  }

  function writeCollection(stars, operation) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ version: 1, stars }));
    } catch (_error) {
      throw operationError(operation);
    }
  }

  function errorMessage(error) {
    switch (error?.code) {
      case "read":
        return "I couldn't read the saved stars safely. I left the existing data untouched.";
      case "save":
        return "I couldn't save this little star. Your existing saved stars are untouched; please try again.";
      case "delete":
        return "I couldn't release that star. Your saved collection is unchanged; please try again.";
      case "coordination-unsupported":
        return "This browser cannot safely coordinate changes across tabs, so I couldn't change the saved stars. Your collection is untouched.";
      case "coordination-busy":
        return "Another tab is changing the saved stars just now. Nothing was changed; please try again in a moment.";
      case "coordination-failed":
        return "I couldn't safely coordinate this change across tabs. Nothing was changed; please try again.";
      default:
        return "I couldn't complete that saved-star change. Your existing collection has been left untouched.";
    }
  }

  function announce(message) {
    status.textContent = message;
  }

  function updateCounter() {
    counter.value = `${textarea.value.length} / 500`;
  }

  function showStorageError(error) {
    announce(errorMessage(error));
  }

  function renderStars() {
    list.replaceChildren();
    emptyState.hidden = savedStars.length > 0;
    savedStars.forEach((star, index) => {
      const item = document.createElement("div");
      item.className = "almost-star-item";
      item.dataset.starId = star.id;
      item.setAttribute("role", "listitem");

      const readButton = document.createElement("button");
      readButton.type = "button";
      readButton.className = "almost-star-read";
      readButton.setAttribute("aria-label", `Read kept star ${index + 1}`);
      const label = document.createElement("span");
      label.className = "almost-star-label";
      label.textContent = `Star ${index + 1}`;
      const hint = document.createElement("span");
      hint.className = "almost-star-hint";
      hint.textContent = "Open to read";
      readButton.append(label, hint);
      readButton.addEventListener("click", () => {
        selectedId = star.id;
        lastReadButton = readButton;
        readingText.textContent = star.wish;
        reading.hidden = false;
        readingText.focus();
      });

      item.append(readButton);
      list.append(item);
    });
  }

  function loadStars() {
    try {
      savedStars = readSavedData();
      renderStars();
      return true;
    } catch (_error) {
      savedStars = [];
      renderStars();
      emptyState.hidden = true;
      showStorageError();
      return false;
    }
  }

  function clearFoldState() {
    window.clearTimeout(foldTimer);
    window.clearTimeout(releaseTimer);
    phase = "writing";
    foldedReady = false;
    compose.hidden = false;
    foldStage.hidden = true;
    foldedActions.hidden = true;
    foldStage.querySelector(".almost-folding-star")?.classList.remove("is-releasing");
  }

  function resetAfterChoice(message) {
    textarea.value = "";
    updateCounter();
    clearFoldState();
    reading.hidden = true;
    selectedId = null;
    announce(message);
    textarea.focus({ preventScroll: true });
  }

  function requestClose() {
    if (!dialog.open) return;
    if (releaseInProgress) {
      announce("Please let the little star finish its journey first.");
      return;
    }
    if (saveInProgress) {
      announce("Please let the little star settle safely before leaving.");
      return;
    }
    const hasUnkeptWish = Boolean(textarea.value.trim()) && (phase === "writing" || phase === "folding" || phase === "folded");
    if (hasUnkeptWish && !window.confirm("Leave this quiet place and discard the unfinished or unfolded wish? It has not been saved.")) {
      if (phase === "folded") keepButton.focus();
      else textarea.focus();
      return;
    }
    clearFoldState();
    textarea.value = "";
    updateCounter();
    reading.hidden = true;
    readingText.textContent = "";
    selectedId = null;
    dialog.close();
  }

  async function saveCurrentStar() {
    if (!foldedReady || phase !== "folded" || releaseInProgress || saveInProgress) return;
    saveInProgress = true;
    foldedReady = false;
    const star = {
      id: window.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`,
      wish: textarea.value,
      createdAt: new Date().toISOString()
    };
    try {
      savedStars = await withCollectionWrite((current) => {
        const merged = [...current];
        if (!merged.some((existing) => existing.id === star.id)) merged.push(star);
        writeCollection(merged, "save");
        return merged;
      });
      renderStars();
      resetAfterChoice("Your little star is safe in this browser on this device.");
    } catch (error) {
      foldedReady = true;
      showStorageError(error);
      keepButton.focus();
    } finally {
      saveInProgress = false;
    }
  }

  function releaseNewStar() {
    if (!foldedReady || phase !== "folded" || releaseInProgress || saveInProgress) return;
    phase = "releasing-new";
    foldedActions.hidden = true;
    foldStage.querySelector(".almost-folding-star")?.classList.add("is-releasing");
    announce("Your little paper star is drifting into the night.");
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    releaseTimer = window.setTimeout(() => {
      resetAfterChoice("Some things are beautiful even when we let them go.");
    }, reducedMotion ? 40 : 820);
  }

  async function releaseSavedStar(id, item) {
    const target = savedStars.find((star) => star.id === id);
    if (!target || releaseInProgress || saveInProgress) return;
    if (!window.confirm("Release this saved almost-wish? Its deletion from this browser is permanent.")) return;
    releaseInProgress = true;
    phase = "releasing-saved";
    list.querySelectorAll("button").forEach((button) => { button.disabled = true; });
    readingRelease.disabled = true;
    try {
      await withCollectionWrite(async (latest) => {
        if (!latest.some((star) => star.id === id)) return { stars: latest, deleted: false };

        if (item) item.classList.add("is-releasing");
        announce("The kept star is being released.");
        const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
        await new Promise((resolve) => window.setTimeout(resolve, reducedMotion ? 40 : 820));

        const next = latest.filter((star) => star.id !== id);
        writeCollection(next, "delete");
        return { stars: next, deleted: true };
      }).then((result) => {
        savedStars = result.stars;
        renderStars();
        reading.hidden = true;
        readingText.textContent = "";
        selectedId = null;
        announce(result.deleted
          ? "Some things are beautiful even when we let them go."
          : "That star is no longer in this collection. The other stars are safe.");
        document.getElementById("almost-collection-heading").focus({ preventScroll: true });
      });
    } catch (error) {
      item?.classList.remove("is-releasing");
      showStorageError(error);
    } finally {
      releaseInProgress = false;
      phase = "writing";
      list.querySelectorAll("button").forEach((button) => { button.disabled = false; });
      readingRelease.disabled = false;
    }
  }

  textarea.addEventListener("input", updateCounter);
  foldButton.addEventListener("click", () => {
    if (releaseInProgress || saveInProgress) return;
    if (!textarea.value.trim()) {
      announce("Write a little thought before folding it into a star.");
      textarea.focus();
      return;
    }
    phase = "folding";
    foldedReady = false;
    compose.hidden = true;
    foldStage.hidden = false;
    foldedActions.hidden = true;
    announce("Folding your private thought into a little star.");
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    foldTimer = window.setTimeout(() => {
      phase = "folded";
      foldedReady = true;
      foldedActions.hidden = false;
      announce("Your little star is ready to keep or release.");
      keepButton.focus({ preventScroll: true });
    }, reducedMotion ? 20 : 920);
  });
  keepButton.addEventListener("click", saveCurrentStar);
  releaseButton.addEventListener("click", releaseNewStar);
  readingClose.addEventListener("click", () => {
    reading.hidden = true;
    readingText.textContent = "";
    if (lastReadButton?.isConnected) lastReadButton.focus();
    else document.getElementById("almost-collection-heading").focus();
  });
  readingRelease.addEventListener("click", () => {
    if (!selectedId) return;
    const item = [...list.children].find((node) => node.dataset.starId === selectedId);
    releaseSavedStar(selectedId, item);
  });

  trigger.addEventListener("click", () => {
    if (dialog.open) return;
    clearFoldState();
    textarea.value = "";
    updateCounter();
    reading.hidden = true;
    announce("");
    loadStars();
    dialog.showModal();
    title.focus({ preventScroll: true });
  });
  dialog.querySelectorAll("[data-almost-close]").forEach((button) => button.addEventListener("click", requestClose));
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    requestClose();
  });
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) requestClose();
  });
  dialog.addEventListener("close", () => {
    clearFoldState();
    trigger.focus({ preventScroll: true });
  });
})();
