/* Stage 3 writing desk and protected, local-only autosaved drafts. */
(() => {
  "use strict";

  const room = document.getElementById("whisperingQuill");
  const storage = window.HerSecretGardenWhisperingQuillStorage;
  if (!room || !storage) return;

  const spaces = document.getElementById("whispering-quill-spaces");
  const editor = document.getElementById("whispering-quill-editor");
  const titleInput = document.getElementById("quill-draft-title");
  const dateField = document.getElementById("quill-journal-date-field");
  const dateInput = document.getElementById("quill-journal-date");
  const recipientField = document.getElementById("quill-recipient-field");
  const recipientInput = document.getElementById("quill-recipient");
  const bodyInput = document.getElementById("quill-draft-body");
  const status = document.getElementById("quill-draft-status");
  const retryButton = document.getElementById("quill-retry-save");
  const selectionStatus = document.getElementById("quill-selection-status");
  const library = document.getElementById("whispering-quill-library");
  const libraryList = document.getElementById("quill-library-list");
  const libraryStatus = document.getElementById("quill-library-status");
  const librarySearch = document.getElementById("quill-library-search");
  const libraryType = document.getElementById("quill-library-type");
  const tagsInput = document.getElementById("quill-page-tags");
  const librarySaveStatus = document.getElementById("quill-library-save-status");
  const exportStatus = document.getElementById("quill-export-status");
  const reading = document.getElementById("whispering-quill-reading");
  const readingPaper = document.getElementById("quill-reading-paper");
  const readingTitle = document.getElementById("quill-reading-title");
  const readingBody = document.getElementById("quill-reading-body");
  const readingTags = document.getElementById("quill-reading-tags");
  const readingExportStatus = document.getElementById("quill-reading-export-status");
  const themeInputs = [...room.querySelectorAll('input[name="quill-paper-theme"]')];
  const switchDialog = document.getElementById("quill-switch-dialog");
  const switchMessage = document.getElementById("quill-switch-message");
  const guard = document.getElementById("quill-guard-dialog");
  const guardMessage = document.getElementById("quill-guard-message");
  const guardRetry = document.getElementById("quill-guard-retry");
  const guardStay = document.getElementById("quill-guard-stay");
  const guardDiscard = document.getElementById("quill-guard-discard");
  const openButtons = [...room.querySelectorAll("[data-quill-open]")];
  const SAVE_DELAY = 650;
  const DEFAULT_THEME = "moonlit-lavender";
  const THEMES = new Set([DEFAULT_THEME, "pressed-flowers", "starlit-manuscript", "rosewater-letter"]);

  const writingSpaces = {
    journal: {
      kind: "Little Journal",
      title: "A page from my journal",
      intro: "Keep a small memory, a reflection, or whatever today leaves in your heart.",
      label: "Journal entry",
      placeholder: "What would you like to remember about this day?"
    },
    letter: {
      kind: "Unsent Letters",
      title: "An unsent letter",
      intro: "Write to someone special, or leave the recipient blank. This letter is never sent or shared by the website.",
      label: "Letter",
      placeholder: "Write as much or as little as you like. This letter can stay right here."
    },
    open: {
      kind: "Open Pages",
      title: "An open page",
      intro: "A little room for poems, stories, ideas, or words that do not need a particular shape.",
      label: "Your page",
      placeholder: "Begin anywhere. A first line can be a tiny door."
    }
  };

  let activeType = null;
  let currentDraft = null;
  let metadataSourceRecord = null;
  let editorOpen = false;
  let loadingType = false;
  let loadGeneration = 0;
  let editVersion = 0;
  let savedVersion = 0;
  let composing = false;
  let remoteConflict = false;
  let autosaveTimer = 0;
  let flushTask = null;
  let leavePending = false;
  let pendingAction = null;
  let unloadWarningAttached = false;
  let editorMode = "draft";
  let savedPage = null;
  let libraryPages = [];
  let libraryBusy = false;
  let returnToLibrary = false;
  let returnToReading = false;
  let readingPage = null;
  function localDateString() {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
  }

  function selectedTheme() {
    return themeInputs.find((input) => input.checked)?.value || DEFAULT_THEME;
  }

  function setTheme(theme) {
    const value = THEMES.has(theme) ? theme : DEFAULT_THEME;
    room.dataset.quillTheme = value;
    themeInputs.forEach((input) => { input.checked = input.value === value; });
  }

  function resizeBody() {
    bodyInput.style.height = "auto";
    const minimum = Number.parseFloat(getComputedStyle(bodyInput).minHeight) || 220;
    bodyInput.style.height = `${Math.max(bodyInput.scrollHeight, minimum)}px`;
  }

  function defaultSnapshot(type) {
    return {
      type,
      title: writingSpaces[type].title,
      body: "",
      recipient: "",
      journalDate: type === "journal" ? localDateString() : "",
      theme: DEFAULT_THEME
    };
  }

  function currentSnapshot() {
    const snapshot = {
      type: activeType,
      title: titleInput.value,
      body: bodyInput.value,
      recipient: activeType === "letter" ? recipientInput.value : "",
      journalDate: activeType === "journal" ? dateInput.value : "",
      theme: selectedTheme()
    };
    if (metadataSourceRecord && Object.prototype.hasOwnProperty.call(metadataSourceRecord, "stickerLayout")) {
      snapshot.stickerLayout = metadataSourceRecord.stickerLayout;
    }
    return snapshot;
  }

  function updateUnloadWarning() {
    const needed = editorOpen && (editVersion !== savedVersion || composing || remoteConflict);
    if (needed === unloadWarningAttached) return;
    unloadWarningAttached = needed;
    window[needed ? "addEventListener" : "removeEventListener"]("beforeunload", beforeUnload);
  }

  function beforeUnload(event) {
    if (!editorOpen || (editVersion === savedVersion && !composing && !remoteConflict)) return;
    event.preventDefault();
    event.returnValue = "";
  }

  function setStatus(message, failed = false) {
    status.textContent = message;
    status.dataset.state = failed ? "error" : "normal";
    retryButton.hidden = !failed || remoteConflict || editorMode === "library";
    updateUnloadWarning();
  }

  function setEntryButtonsDisabled(disabled) {
    openButtons.forEach((button) => { button.disabled = disabled; });
  }

  function showSpaces(focusType = null) {
    editorOpen = false;
    editor.hidden = true;
    spaces.hidden = false;
    room.removeAttribute("data-quill-type");
    room.removeAttribute("data-quill-theme");
    library.hidden = true;
    reading.hidden = true;
    readingPage = null;
    returnToReading = false;
    returnToLibrary = false;
    updateUnloadWarning();
    if (focusType) room.querySelector(`[data-quill-open="${focusType}"]`)?.focus({ preventScroll: true });
  }

  function showEditor(type, draft, loadError = null) {
    const config = writingSpaces[type];
    const value = draft || defaultSnapshot(type);
    activeType = type;
    currentDraft = draft;
    metadataSourceRecord = draft;
    savedPage = null;
    editorMode = "draft";
    returnToLibrary = false;
    returnToReading = false;
    editVersion = 0;
    savedVersion = 0;
    composing = false;
    remoteConflict = false;
    editorOpen = true;
    document.getElementById("quill-editor-kind").textContent = config.kind;
    document.getElementById("quill-back-to-spaces").textContent = "← Back to writing spaces";
    document.getElementById("quill-editor-title").textContent = config.kind;
    document.getElementById("quill-editor-intro").textContent = config.intro;
    document.getElementById("quill-body-label").textContent = config.label;
    bodyInput.placeholder = config.placeholder;
    titleInput.value = value.title;
    bodyInput.value = value.body;
    resizeBody();
    dateInput.value = type === "journal" ? (value.journalDate || localDateString()) : "";
    recipientInput.value = type === "letter" ? value.recipient : "";
    setTheme(value.theme || DEFAULT_THEME);
    tagsInput.value = "";
    dateField.hidden = type !== "journal";
    recipientField.hidden = type !== "letter";
    spaces.hidden = true;
    library.hidden = true;
    reading.hidden = true;
    editor.hidden = false;
    resizeBody();
    room.dataset.quillType = type;
    if (loadError) {
      remoteConflict = loadError.code === "conflict";
      setStatus(`Couldn't load a saved draft. Your writing area is open, but a save will be checked safely before it can replace anything. ${loadError.message}`);
    } else if (draft) {
      setStatus("Saved on this device. New changes will autosave here.");
    } else {
      setStatus("No saved draft yet. New changes will autosave here.");
    }
    document.getElementById("quill-editor-title").focus({ preventScroll: true });
    librarySaveStatus.textContent = "This working draft is separate from saved Library pages.";
  }

  async function openWritingSpace(type) {
    if (!writingSpaces[type] || loadingType || editorOpen) return;
    const generation = ++loadGeneration;
    loadingType = true;
    setEntryButtonsDisabled(true);
    selectionStatus.textContent = `Opening ${writingSpaces[type].kind}…`;
    let draft = null;
    let loadError = null;
    try { draft = await storage.loadDraft(type); }
    catch (error) { loadError = error; }
    if (generation !== loadGeneration) return;
    loadingType = false;
    setEntryButtonsDisabled(false);
    selectionStatus.textContent = loadError
      ? "A saved draft could not be read. You can still write here; the cottage will protect your text if saving is unavailable."
      : "Choose a quiet place for your words.";
    showEditor(type, draft, loadError);
  }

  function applyDraft(draft, type) {
    const value = draft || defaultSnapshot(type);
    currentDraft = draft;
    metadataSourceRecord = draft;
    titleInput.value = value.title;
    bodyInput.value = value.body;
    resizeBody();
    dateInput.value = type === "journal" ? (value.journalDate || localDateString()) : "";
    recipientInput.value = type === "letter" ? value.recipient : "";
    setTheme(value.theme || DEFAULT_THEME);
    editVersion = 0;
    savedVersion = 0;
    remoteConflict = false;
    editorMode = "draft";
    savedPage = null;
    tagsInput.value = "";
    setStatus(draft ? "Saved on this device. New changes will autosave here." : "No saved draft yet. New changes will autosave here.");
  }

  function setGuardMessage(message, conflict = remoteConflict) {
    guardMessage.textContent = message;
    guardRetry.hidden = conflict;
  }

  function openGuard(message, conflict = remoteConflict) {
    setGuardMessage(message, conflict);
    guardRetry.disabled = false;
    guardDiscard.disabled = false;
    guardStay.disabled = false;
    if (!guard.open) guard.showModal();
    (conflict ? guardStay : guardRetry).focus({ preventScroll: true });
  }

  function continuePendingAction() {
    const action = pendingAction;
    pendingAction = null;
    leavePending = false;
    if (guard.open) guard.close();
    if (switchDialog.open) switchDialog.close();
    action?.();
  }

  function resolveProtectedSave(saved) {
    if (!leavePending) return;
    if (saved) continuePendingAction();
    else openGuard(remoteConflict
      ? "Another tab has a newer draft. Your current text remains here and this tab will not replace it. Stay here to copy or review your words."
      : "The latest changes could not be confirmed as saved. Your writing is still here. Retry Save, stay on this page, or explicitly discard these changes.");
  }

  async function flushLatest() {
    if (flushTask) return flushTask;
    clearTimeout(autosaveTimer);
    autosaveTimer = 0;
    if (!editorOpen) return true;
    if (editorMode === "library") return editVersion === savedVersion;
    if (remoteConflict) return false;

    let task;
    task = (async () => {
      while (editorOpen && savedVersion !== editVersion) {
        const versionBeingSaved = editVersion;
        const snapshot = currentSnapshot();
        setStatus("Saving…");
        try {
          currentDraft = await storage.saveDraft(snapshot, currentDraft?.revision ?? 0);
          metadataSourceRecord = currentDraft;
          savedVersion = versionBeingSaved;
          if (savedVersion === editVersion) setStatus("Saved on this device.");
          else setStatus("Saving your latest changes…");
        } catch (error) {
          remoteConflict = error?.code === "conflict";
          setStatus(remoteConflict
            ? "This draft changed in another tab. Your text is safe in this tab, but it will not overwrite the newer draft."
            : `Couldn't save this draft. Your text is still here. ${error?.message || "Try again when local storage is available."}`, true);
          return false;
        }
      }
      return true;
    })();
    let tracked;
    tracked = task.finally(() => { if (flushTask === tracked) flushTask = null; });
    flushTask = tracked;
    return tracked;
  }

  function queueAutosave() {
    clearTimeout(autosaveTimer);
    autosaveTimer = 0;
    if (!editorOpen || composing || remoteConflict || editVersion === savedVersion) return;
    if (editorMode === "library") {
      librarySaveStatus.textContent = "Unsaved Library page changes. Save to Library or choose Save As New.";
      setStatus("Unsaved changes to this saved page.");
      return;
    }
    setStatus("Changes waiting to save…");
    autosaveTimer = window.setTimeout(() => { void flushLatest(); }, SAVE_DELAY);
  }

  function markEdited() {
    if (!editorOpen) return;
    editVersion++;
    exportStatus.textContent = "";
    updateUnloadWarning();
    queueAutosave();
  }

  function beginProtectedTransition(action) {
    if (libraryBusy) {
      leavePending = true;
      pendingAction = action || null;
      switchMessage.textContent = "A Library save is still in progress. Your writing is safe here; wait for the save result before choosing what to do next.";
      if (!switchDialog.open) switchDialog.showModal();
      ["quill-switch-save", "quill-switch-new", "quill-switch-discard", "quill-switch-stay"].forEach((id) => { document.getElementById(id).disabled = true; });
      document.getElementById("quill-switch-stay").focus({ preventScroll: true });
      return false;
    }
    if (editorOpen && editorMode === "library" && (editVersion !== savedVersion || composing)) {
      if (leavePending) return false;
      leavePending = true;
      pendingAction = action || null;
      switchMessage.textContent = composing
        ? "Finish your current composition before switching pages. Your changes are held in this editor."
        : "This saved page has edits that are not in the Library yet. Save them, keep them as a new page, or discard these edits before switching.";
      if (!switchDialog.open) switchDialog.showModal();
      document.getElementById("quill-switch-stay").focus({ preventScroll: true });
      return false;
    }
    if (!editorOpen || (editVersion === savedVersion && !composing && !remoteConflict)) {
      action?.();
      return true;
    }
    if (leavePending) return false;
    leavePending = true;
    pendingAction = action || null;
    if (composing) {
      setStatus("Finish typing your composition; saving will continue as soon as it is complete.");
      return false;
    }
    setStatus("Saving before you leave this page…");
    void flushLatest().then(resolveProtectedSave);
    return false;
  }

  function requestLeave(onReady) {
    if (!editorOpen) {
      if (loadingType) {
        loadGeneration++;
        loadingType = false;
        setEntryButtonsDisabled(false);
      }
      return true;
    }
    if (editVersion === savedVersion && !composing && !remoteConflict) return true;
    return beginProtectedTransition(onReady);
  }

  function currentPageSnapshot() {
    const snapshot = { type: activeType, title: titleInput.value, body: bodyInput.value,
      recipient: activeType === "letter" ? recipientInput.value : "",
      journalDate: activeType === "journal" ? dateInput.value : "",
      theme: selectedTheme(),
      tags: tagsInput.value.split(",").map((tag) => tag.trim()).filter(Boolean) };
    if (metadataSourceRecord && Object.prototype.hasOwnProperty.call(metadataSourceRecord, "stickerLayout")) {
      snapshot.stickerLayout = metadataSourceRecord.stickerLayout;
    }
    return snapshot;
  }

  async function saveCurrentPage(asNew = false) {
    if (!editorOpen || composing || libraryBusy) return false;
    libraryBusy = true;
    document.getElementById("quill-save-library").disabled = true;
    document.getElementById("quill-save-new").disabled = true;
    [titleInput, dateInput, recipientInput, bodyInput, tagsInput, ...themeInputs].forEach((control) => { control.disabled = true; });
    librarySaveStatus.textContent = "Saving to this device…";
    let versionBeingSaved = editVersion;
    let saveSucceeded = false;
    try {
      if (editorMode === "draft" && editVersion !== savedVersion) {
        const draftConfirmed = await flushLatest();
        if (!draftConfirmed) {
          librarySaveStatus.textContent = "The working draft could not be confirmed as saved. Your text is still here; retry its draft save before saving a Library page.";
          return false;
        }
      }
      versionBeingSaved = editVersion;
      const snapshot = currentPageSnapshot();
      const saved = await storage.savePage(snapshot,
        asNew || !savedPage ? null : savedPage.revision,
        asNew || !savedPage ? null : savedPage.id);
      savedPage = saved;
      metadataSourceRecord = saved;
      editorMode = "library";
      savedVersion = versionBeingSaved;
      saveSucceeded = true;
      setStatus(editVersion === savedVersion ? "Saved to the Page Library on this device." : "A version is saved in the Library; newer edits are still here.");
      updateUnloadWarning();
      librarySaveStatus.textContent = editVersion === savedVersion
        ? `Saved to the Page Library · ${new Date(saved.updatedAt).toLocaleString()}`
        : "A version was saved. Newer edits remain unsaved in this editor.";
      await refreshLibrary();
      return true;
    } catch (error) {
      librarySaveStatus.textContent = error?.code === "conflict"
        ? `${error.message} You can keep editing or use Save As New.`
        : `Couldn't save to the Page Library. Your text is still here. ${error?.message || "Try again when storage is available."}`;
      if (editorMode === "library") setStatus(librarySaveStatus.textContent, true);
      return false;
    } finally {
      libraryBusy = false;
      document.getElementById("quill-save-library").disabled = false;
      document.getElementById("quill-save-new").disabled = false;
      [titleInput, dateInput, recipientInput, bodyInput, tagsInput, ...themeInputs].forEach((control) => { control.disabled = false; });
      if (switchDialog.open && leavePending) {
        ["quill-switch-save", "quill-switch-new", "quill-switch-discard", "quill-switch-stay"].forEach((id) => { document.getElementById(id).disabled = false; });
        if (saveSucceeded && editVersion === savedVersion) continuePendingAction();
        else switchMessage.textContent = `${librarySaveStatus.textContent} Save to Library, Save As New, discard edits, or stay here.`;
      }
    }
  }

  async function refreshLibrary() {
    libraryStatus.textContent = "Opening the shelves…";
    try {
      libraryPages = await storage.listPages();
      renderLibrary();
    } catch (error) {
      libraryStatus.textContent = `The Page Library could not be read. ${error?.message || "Local storage is unavailable."}`;
      libraryList.replaceChildren();
    }
  }

  function renderLibrary() {
    const query = librarySearch.value.trim().toLocaleLowerCase();
    const type = libraryType.value;
    const matches = libraryPages.filter((page) => (type === "all" || page.type === type) &&
      (!query || `${page.title} ${page.body} ${page.tags.join(" ")}`.toLocaleLowerCase().includes(query)));
    libraryList.replaceChildren();
    libraryStatus.textContent = matches.length
      ? `${matches.length} ${matches.length === 1 ? "page" : "pages"} on your shelves.`
      : (libraryPages.length ? "No pages match these filters. Try another search." : "Your shelves are waiting for their first saved page.");
    matches.forEach((page) => {
      const card = document.createElement("article");
      card.className = `whispering-quill-library-card quill-card-${page.type}`;
      card.dataset.quillTheme = THEMES.has(page.theme) ? page.theme : DEFAULT_THEME;
      const heading = document.createElement("h4"); heading.textContent = page.title || "Untitled page";
      const meta = document.createElement("p"); meta.className = "quill-library-meta";
      meta.textContent = `${writingSpaces[page.type].kind}${page.journalDate ? ` · ${page.journalDate}` : ""}${page.recipient ? ` · To ${page.recipient}` : ""}`;
      const preview = document.createElement("p"); preview.className = "quill-library-preview";
      preview.textContent = page.body.trim().slice(0, 180) || "A quiet page, still waiting for its first words.";
      const tags = document.createElement("p"); tags.className = "quill-library-tags";
      tags.textContent = page.tags.length ? page.tags.map((tag) => `✧ ${tag}`).join("  ") : "No tags yet";
      const updated = document.createElement("p"); updated.className = "quill-library-updated";
      updated.textContent = `Updated ${new Date(page.updatedAt).toLocaleDateString()}`;
      const actions = document.createElement("div"); actions.className = "quill-library-actions";
      [["Open page", "open"], ["Duplicate", "duplicate"], ["Delete", "delete"]].forEach(([label, action]) => {
        const button = document.createElement("button"); button.type = "button"; button.textContent = label;
        button.dataset.pageAction = action; button.dataset.pageId = page.id; button.dataset.pageRevision = String(page.revision);
        if (action === "open") button.classList.add("quill-library-primary");
        actions.append(button);
      });
      card.append(heading, meta, preview, tags, updated, actions); libraryList.append(card);
    });
  }

  function showLibrary(focus = true) {
    if (editorOpen) { editorOpen = false; editor.hidden = true; }
    spaces.hidden = true; reading.hidden = true; readingPage = null; library.hidden = false; room.removeAttribute("data-quill-type"); room.removeAttribute("data-quill-theme");
    returnToReading = false;
    returnToLibrary = true;
    void refreshLibrary();
    if (focus) document.getElementById("quill-library-title").focus({ preventScroll: true });
  }

  async function openSavedPage(id) {
    try {
      const page = await storage.loadPage(id);
      if (!page) { libraryStatus.textContent = "That saved page is no longer on this shelf. The Library has been refreshed."; await refreshLibrary(); return; }
      showReading(page);
    } catch (error) { libraryStatus.textContent = `This page could not be opened. ${error?.message || "Try again."}`; }
  }

  function showReading(page) {
    readingPage = page;
    editorOpen = false;
    editor.hidden = true;
    library.hidden = true;
    spaces.hidden = true;
    reading.hidden = false;
    reading.dataset.quillTheme = THEMES.has(page.theme) ? page.theme : DEFAULT_THEME;
    reading.dataset.quillType = page.type;
    readingPaper.dataset.quillTheme = reading.dataset.quillTheme;
    readingPaper.dataset.quillType = page.type;
    room.dataset.quillTheme = reading.dataset.quillTheme;
    document.getElementById("quill-reading-kind").textContent = writingSpaces[page.type].kind;
    readingTitle.textContent = page.title || "Untitled page";
    const details = [];
    if (page.journalDate) details.push(`Journal date · ${page.journalDate}`);
    if (page.recipient) details.push(`To · ${page.recipient}`);
    details.push(`Updated · ${new Date(page.updatedAt).toLocaleDateString()}`);
    document.getElementById("quill-reading-meta").textContent = details.join("  ·  ");
    const greeting = document.getElementById("quill-reading-greeting");
    greeting.textContent = page.type === "letter" ? (page.recipient ? `Dear ${page.recipient},` : "Dear someone dear,") : "";
    const savedBody = page.body || "";
    const bodyAlreadyHasGreeting = /^dear(?:\s|[,!:])/i.test(savedBody.trimStart());
    greeting.hidden = page.type !== "letter" || bodyAlreadyHasGreeting;
    readingBody.textContent = savedBody;
    readingTags.textContent = page.tags?.length ? `Tags · ${page.tags.join("  ·  ")}` : "";
    readingTags.hidden = !page.tags?.length;
    document.getElementById("quill-reading-letter-note").hidden = page.type !== "letter";
    room.dataset.quillType = page.type;
    updateUnloadWarning();
    readingTitle.focus({ preventScroll: true });
  }

  async function enterSavedPageEditor(page) {
    if (!page) return;
    showEditor(page.type, null);
    editorMode = "library";
    savedPage = page;
    metadataSourceRecord = page;
    currentDraft = null;
    returnToReading = true;
    returnToLibrary = false;
    titleInput.value = page.title;
    bodyInput.value = page.body;
    resizeBody();
    dateInput.value = page.journalDate || "";
    recipientInput.value = page.recipient || "";
    tagsInput.value = (page.tags || []).join(", ");
    setTheme(page.theme || DEFAULT_THEME);
    editVersion = 0;
    savedVersion = 0;
    setStatus("Opened from the Page Library. Changes stay here until you save them.");
    librarySaveStatus.textContent = `Opened saved page · revision ${page.revision}`;
    document.getElementById("quill-back-to-spaces").textContent = "← Back to saved page";
    document.getElementById("quill-editor-title").focus({ preventScroll: true });
  }

  async function returnToLibraryFromReading() {
    const pageId = readingPage?.id;
    reading.hidden = true;
    readingPage = null;
    library.hidden = false;
    await refreshLibrary();
    const button = pageId && [...libraryList.querySelectorAll('[data-page-action="open"]')].find((item) => item.dataset.pageId === pageId);
    (button || document.getElementById("quill-library-title")).focus({ preventScroll: true });
  }

  async function handleLibraryAction(event) {
    const button = event.target.closest("button[data-page-action]");
    if (!button) return;
    const { pageAction, pageId, pageRevision } = button.dataset;
    const revision = Number(pageRevision);
    if (pageAction === "open") return openSavedPage(pageId);
    const page = libraryPages.find((item) => item.id === pageId);
    if (!page) return refreshLibrary();
    if (pageAction === "duplicate") {
      try { await storage.savePage({ ...page, title: `${page.title.slice(0, 113)} (copy)` }, null); libraryStatus.textContent = "A separate copy was saved to the Library."; await refreshLibrary(); }
      catch (error) { libraryStatus.textContent = `The copy could not be saved. ${error?.message || "Try again."}`; }
    } else if (pageAction === "delete" && window.confirm(`Delete “${page.title || "Untitled page"}” from the Page Library? This cannot be undone.`)) {
      try { await storage.deletePage(pageId, revision); libraryStatus.textContent = "The page was removed from the Library."; await refreshLibrary(); }
      catch (error) { libraryStatus.textContent = `${error?.message || "The page was not deleted."} Refreshing the shelves.`; await refreshLibrary(); }
    }
  }

  function exportSnapshot() {
    if (!editorOpen && readingPage) {
      return { type: readingPage.type, title: readingPage.title || "", body: readingPage.body || "",
        recipient: readingPage.recipient || "", journalDate: readingPage.journalDate || "",
        theme: THEMES.has(readingPage.theme) ? readingPage.theme : DEFAULT_THEME,
        tags: [...(readingPage.tags || [])],
        ...(Object.prototype.hasOwnProperty.call(readingPage, "stickerLayout") ? { stickerLayout: readingPage.stickerLayout } : {}) };
    }
    const snapshot = currentPageSnapshot();
    snapshot.tags = savedPage ? [...snapshot.tags] : [];
    return snapshot;
  }

  function hasUnsavedEditorChanges() {
    return composing || editVersion !== savedVersion;
  }

  function safeFilename(title) {
    let name = String(title || "").normalize("NFKC")
      .replace(/[<>:"/\\|?*\u0000-\u001f]/g, " ")
      .replace(/\s+/g, " ").replace(/[. ]+$/g, "").trim();
    name = Array.from(name).slice(0, 80).join("").trim();
    if (!name) name = "whispering-quill-page";
    if (/^(con|prn|aux|nul|com[1-9]|lpt[1-9])$/i.test(name)) name = `page-${name}`;
    return `${name}.txt`;
  }

  function buildExportText(snapshot) {
    const details = [`Writing space: ${writingSpaces[snapshot.type].kind}`];
    if (snapshot.type === "journal" && snapshot.journalDate) details.push(`Journal date: ${snapshot.journalDate}`);
    if (snapshot.type === "letter" && snapshot.recipient) details.push(`To: ${snapshot.recipient}`);
    if (snapshot.tags.length) details.push(`Tags: ${snapshot.tags.join(", ")}`);
    return [snapshot.title || "Untitled page", "=".repeat(Math.max(8, Math.min(48, (snapshot.title || "Untitled page").length))), ...details, "", snapshot.body].join("\n");
  }

  function downloadText() {
    const targetStatus = readingPage && !editorOpen ? readingExportStatus : exportStatus;
    if ((!editorOpen && !readingPage) || (editorOpen && composing)) {
      targetStatus.textContent = "Finish the current composition before exporting.";
      return;
    }
    const snapshot = exportSnapshot();
    const unsaved = editorOpen && hasUnsavedEditorChanges();
    let objectUrl = "";
    try {
      const blob = new Blob([buildExportText(snapshot)], { type: "text/plain;charset=utf-8" });
      objectUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = objectUrl;
      link.download = safeFilename(snapshot.title);
      link.hidden = true;
      document.body.append(link);
      link.click();
      link.remove();
      targetStatus.textContent = unsaved
        ? "TXT downloaded with the current unsaved editor changes. Your saved draft or Library page was not changed."
        : "TXT downloaded from the saved page. Your Library page was not changed.";
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    } catch (error) {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      targetStatus.textContent = `The TXT file could not be prepared. Your writing was not changed. ${error?.message || "Try again."}`;
    }
  }

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, (character) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;"
    })[character]);
  }

  function buildPrintDocument(snapshot) {
    const title = snapshot.title || "Untitled page";
    const printTheme = THEMES.has(snapshot.theme) ? snapshot.theme : DEFAULT_THEME;
    const printThemeAttribute = printTheme ? ` data-paper-theme="${printTheme}"` : "";
    const metadata = [`<span>${escapeHTML(writingSpaces[snapshot.type].kind)}</span>`];
    if (snapshot.type === "journal" && snapshot.journalDate) metadata.push(`<span>Journal date: ${escapeHTML(snapshot.journalDate)}</span>`);
    const tags = snapshot.tags.length ? `<p class="tags">Tags: ${snapshot.tags.map(escapeHTML).join(" · ")}</p>` : "";
    const greeting = snapshot.type === "letter" && !/^dear(?:\s|[,!:])/i.test(snapshot.body.trimStart())
      ? `<p class="print-greeting">${escapeHTML(snapshot.recipient ? `Dear ${snapshot.recipient},` : "Dear someone dear,")}</p>` : "";
    return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHTML(title)}</title><style>
      @page { size: A4; margin: 19mm 18mm; }
      * { box-sizing: border-box; }
      html { color: #302b37; background: #fff; }
      body { --print-paper: #fffdf7; --print-edge: #c4a96e; --print-ink: #44344f; margin: 0; background: #e3dce5; color: #302b37; font: 12pt/1.65 Georgia, "Times New Roman", serif; overflow-wrap: anywhere; }
      .sheet { position: relative; width: 174mm; height: 259mm; margin: 12px auto; background: var(--print-paper); overflow: hidden; break-inside: avoid; page-break-inside: avoid; break-after: page; page-break-after: always; }
      .sheet:last-child { break-after: auto; page-break-after: auto; }
      .sheet { padding: 13mm 12mm 22mm; border: 1px solid var(--print-edge); background: var(--print-paper); }
      .sheet::before { content: ""; position: absolute; inset: 12px; border: 1px solid var(--print-edge); outline: 1px solid #a88c5955; outline-offset: 4px; pointer-events: none; }
      body[data-writing-type="journal"] .sheet::after { content: ""; position: absolute; top: 0; right: 12%; width: 18px; height: 45px; background: var(--print-edge); clip-path: polygon(0 0,100% 0,100% 100%,50% 82%,0 100%); }
      .print-greeting { margin: 0 0 14px; color: var(--print-ink); font: italic 15pt/1.5 Georgia,serif; }
      .sheet-footer { position: absolute; bottom: 8mm; left: 12mm; right: 12mm; border-top: 1px solid var(--print-edge); padding-top: 6px; text-align: center; color: var(--print-ink); font: italic 9pt/1.5 Georgia,serif; }
      .sheet-footer .closing { display: block; color: var(--print-edge); font-size: 12pt; letter-spacing: .2em; }
      .print-notice { max-width: 174mm; margin: 12px auto; padding: 12px; background: #fff; font: 14px/1.5 Arial, sans-serif; }
      body[data-paper-theme="moonlit-lavender"] { --print-paper: #f3edf9; --print-edge: #80649b; --print-ink: #49335f; }
      body[data-paper-theme="pressed-flowers"] { --print-paper: #f8f3e6; --print-edge: #78816a; --print-ink: #40503c; }
      body[data-paper-theme="starlit-manuscript"] { --print-paper: #eaf0f5; --print-edge: #304866; --print-ink: #29394f; }
      body[data-paper-theme="rosewater-letter"] { --print-paper: #fff0f2; --print-edge: #a65b73; --print-ink: #542f3e; }
      header { position: relative; margin: 0 0 24px; padding: 0 0 15px; border-bottom: 2px solid var(--print-edge); break-inside: avoid; page-break-inside: avoid; }
      h1 { margin: 0 0 11px; color: var(--print-ink); font: normal 25pt/1.2 "Palatino Linotype", "Book Antiqua", Georgia, serif; overflow-wrap: anywhere; break-after: avoid-page; page-break-after: avoid; }
      body[data-paper-theme="moonlit-lavender"] header::after { color: #80649b; content: "☾ · ✧"; }
      body[data-paper-theme="pressed-flowers"] header::after { color: #78816a; content: "✿ · ❀"; }
      body[data-paper-theme="starlit-manuscript"] header::after { color: #a27a2d; content: "☾ · ✦"; }
      body[data-paper-theme="rosewater-letter"] header::after { color: #a65b73; content: "❀ · ♡"; }
      body[data-paper-theme] header { padding-right: 58px; }
      body[data-paper-theme] header::after { position: absolute; right: 0; bottom: 12px; font-size: 13pt; letter-spacing: .1em; }
      body[data-paper-theme] header { padding: 0 0 12px; border-bottom: 1px solid var(--print-edge); text-align: center; }
      body[data-paper-theme] header::after { position: static; display: block; margin-top: 14px; font-size: 15pt; letter-spacing: .2em; }
      body .metadata { justify-content: center; font-family: Georgia,serif; font-style: italic; }
      .metadata { display: flex; flex-wrap: wrap; gap: 4px 18px; color: #54495a; font: 10pt/1.5 Arial, sans-serif; }
      .tags { margin: 16px 0; color: #5c4a69; font: italic 10pt/1.5 Georgia, serif; overflow-wrap: anywhere; }
      main { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; word-break: normal; color: var(--print-ink); }
      @media print { body { background: #fff; print-color-adjust: exact; -webkit-print-color-adjust: exact; } .sheet { margin: 0; } .print-notice { display: none; } }
    </style></head><body${printThemeAttribute} data-writing-type="${snapshot.type}"><aside class="print-notice" role="status">Preparing A4 stationery. Use A4 paper and default scale. Enable background graphics for the paper colors.</aside><article class="sheet"><header><h1>${escapeHTML(title)}</h1><div class="metadata">${metadata.join("")}</div></header>${tags}${greeting}<main></main></article></body></html>`;
  }

  async function preparePrintSheets(printWindow, snapshot) {
    const doc = printWindow.document;
    await Promise.race([doc.fonts?.ready || Promise.resolve(), new Promise((_, reject) => setTimeout(() => reject(new Error("Print fonts did not become ready. Please try again.")), 8000))]);
    const sheets = [];
    let remaining = snapshot.body;
    do {
      if (sheets.length && !remaining.trim()) { sheets[sheets.length - 1].querySelector("main").textContent += remaining; break; }
      const sheet = sheets.length ? doc.createElement("article") : doc.querySelector(".sheet");
      if (sheets.length) { sheet.className = "sheet"; sheet.append(doc.createElement("main")); doc.body.append(sheet); }
      const main = sheet.querySelector("main");
      main.style.height = `${Math.max(1, sheet.clientHeight - main.offsetTop - parseFloat(printWindow.getComputedStyle(sheet).paddingBottom) - 2)}px`;
      const fits = count => { main.textContent = remaining.slice(0, count); return main.scrollHeight <= main.clientHeight; };
      let lo = 0, hi = remaining.length;
      while (lo < hi) { const mid = Math.ceil((lo + hi) / 2); if (fits(mid)) lo = mid; else hi = mid - 1; }
      if (remaining.length && !lo) throw new Error("The print header leaves no room for writing. Shorten its metadata and retry.");
      if (lo < remaining.length) {
        const boundary = remaining.slice(0, lo).search(/\s+\S*$/);
        if (boundary > 0) lo = boundary + 1;
        if (/[\uD800-\uDBFF]/.test(remaining[lo - 1]) && /[\uDC00-\uDFFF]/.test(remaining[lo])) lo--;
      }
      main.textContent = remaining.slice(0, lo);
      remaining = remaining.slice(lo);
      sheets.push(sheet);
    } while (remaining.length);
    sheets.forEach((sheet, index) => {
      const footer = doc.createElement("footer"); footer.className = "sheet-footer";
      const closing = doc.createElement("span"); closing.className = "closing"; closing.textContent = "✧  ♡  ✧"; footer.append(closing);
      if (snapshot.type === "letter" && index === sheets.length - 1) footer.append(doc.createTextNode("This is a private letter. It is never sent by the garden. "));
      footer.append(doc.createTextNode(`${index + 1} / ${sheets.length}`)); sheet.append(footer);
    });
    return sheets.length;
  }

  async function printCurrentPage() {
    const targetStatus = readingPage && !editorOpen ? readingExportStatus : exportStatus;
    if ((!editorOpen && !readingPage) || (editorOpen && composing)) {
      targetStatus.textContent = "Finish the current composition before opening print preview.";
      return;
    }
    const snapshot = exportSnapshot();
    const unsaved = editorOpen && hasUnsavedEditorChanges();

    let printWindow;
    try {
      printWindow = window.open("", "_blank");
      if (!printWindow) {
        targetStatus.textContent = "The print window was blocked. Allow a pop-up for this garden, then try again.";
        return;
      }
      printWindow.opener = null;
      printWindow.document.open();
      printWindow.document.write(buildPrintDocument(snapshot));
      printWindow.document.close();
      targetStatus.textContent = "Preparing your stationery. Your writing is unchanged.";
      const count = await preparePrintSheets(printWindow, snapshot);
      printWindow.document.querySelector(".print-notice").textContent = `${unsaved ? "Current unsaved editor content." : "Saved content."} Ready: ${count} A4 sheet(s). Use A4, default scale, background graphics, and turn browser headers/footers off.`;
      targetStatus.textContent = unsaved
        ? "Print preview includes your current unsaved editor changes. Choose Print or Save as PDF in the browser dialog."
        : "Print preview is ready from the saved page. Choose Print or Save as PDF in the browser dialog.";
      window.setTimeout(() => {
        try { printWindow.focus(); printWindow.print(); }
        catch (error) { targetStatus.textContent = `The browser print dialog could not open. ${error?.message || "Use the print command in the preview tab."}`; }
      }, 120);
    } catch (error) {
      try { if (printWindow && !printWindow.closed) printWindow.document.querySelector(".print-notice").textContent = `Print preparation failed: ${error?.message || "Please retry."} Do not print this incomplete preview.`; } catch {}
      targetStatus.textContent = `Print preview could not be prepared. Your writing was not changed. ${error?.message || "Try again."}`;
    }
  }

  async function discardAndContinue() {
    if (!window.confirm("Discard the writing in this tab and use only the latest saved draft? This cannot be undone.")) return;
    try {
      const latest = await storage.loadDraft(activeType);
      applyDraft(latest, activeType);
      continuePendingAction();
    } catch {
      clearTimeout(autosaveTimer);
      autosaveTimer = 0;
      editorOpen = false;
      editor.hidden = true;
      spaces.hidden = false;
      room.removeAttribute("data-quill-type");
      activeType = null;
      currentDraft = null;
      editVersion = 0;
      savedVersion = 0;
      composing = false;
      remoteConflict = false;
      selectionStatus.textContent = "Your confirmed discard left saved drafts on this device unchanged.";
      updateUnloadWarning();
      continuePendingAction();
    }
  }

  openButtons.forEach((button) => {
    button.addEventListener("click", () => { void openWritingSpace(button.dataset.quillOpen); });
  });

  document.getElementById("quill-open-library").addEventListener("click", () => showLibrary());
  document.getElementById("quill-reading-back").addEventListener("click", () => { void returnToLibraryFromReading(); });
  document.getElementById("quill-reading-edit").addEventListener("click", () => { void enterSavedPageEditor(readingPage); });
  document.getElementById("quill-reading-download-txt").addEventListener("click", downloadText);
  document.getElementById("quill-reading-print-pdf").addEventListener("click", printCurrentPage);
  document.getElementById("quill-close-library").addEventListener("click", () => {
    library.hidden = true; spaces.hidden = false; document.getElementById("quill-open-library").focus({ preventScroll: true });
  });
  librarySearch.addEventListener("input", renderLibrary);
  libraryType.addEventListener("change", renderLibrary);
  libraryList.addEventListener("click", (event) => { void handleLibraryAction(event); });
  themeInputs.forEach((input) => input.addEventListener("change", () => {
    if (!input.checked || !THEMES.has(input.value)) return;
    setTheme(input.value);
    markEdited();
  }));
  document.getElementById("quill-download-txt").addEventListener("click", downloadText);
  document.getElementById("quill-print-pdf").addEventListener("click", printCurrentPage);
  document.getElementById("quill-save-library").addEventListener("click", () => { void saveCurrentPage(false); });
  document.getElementById("quill-save-new").addEventListener("click", () => { void saveCurrentPage(true); });
  tagsInput.addEventListener("input", () => {
    if (composing) return;
    if (editorMode === "library") markEdited();
    else librarySaveStatus.textContent = "Tags will be kept when you save this page to the Library.";
  });
  tagsInput.addEventListener("compositionstart", () => { composing = true; updateUnloadWarning(); });
  tagsInput.addEventListener("compositionend", () => {
    composing = false;
    if (editorMode === "library") markEdited();
    else librarySaveStatus.textContent = "Tags will be kept when you save this page to the Library.";
    if (leavePending && editorMode === "library") switchMessage.textContent = "Your composition is complete. Save to Library, Save As New, discard these edits, or stay here.";
  });
  document.getElementById("quill-switch-save").addEventListener("click", async () => {
    const saved = await saveCurrentPage(false);
    if (saved && editVersion === savedVersion) continuePendingAction();
    else switchMessage.textContent = `${librarySaveStatus.textContent} You can try Save As New, stay here, or discard these edits.`;
  });
  document.getElementById("quill-switch-new").addEventListener("click", async () => {
    const saved = await saveCurrentPage(true);
    if (saved && editVersion === savedVersion) continuePendingAction();
    else switchMessage.textContent = `${librarySaveStatus.textContent} You can try again or stay here.`;
  });
  document.getElementById("quill-switch-discard").addEventListener("click", () => {
    if (!window.confirm("Discard these unsaved edits and continue? The last saved Library page and working draft will remain unchanged.")) return;
    continuePendingAction();
  });
  document.getElementById("quill-switch-stay").addEventListener("click", () => {
    pendingAction = null; leavePending = false; switchDialog.close();
    document.getElementById("quill-draft-title").focus({ preventScroll: true });
  });
  switchDialog.addEventListener("cancel", (event) => { event.preventDefault(); document.getElementById("quill-switch-stay").click(); });

  document.getElementById("quill-draft-form").addEventListener("submit", (event) => {
    event.preventDefault();
  });

  [titleInput, dateInput, recipientInput, bodyInput].forEach((control) => {
    control.addEventListener("input", (event) => {
      if (event.isComposing || composing) return;

      markEdited();
    });
    control.addEventListener("compositionstart", () => {
      composing = true;
      updateUnloadWarning();
      clearTimeout(autosaveTimer);
      autosaveTimer = 0;
    });
    control.addEventListener("compositionend", () => {
      composing = false;
      if (control === bodyInput) resizeBody();
      markEdited();
      if (leavePending) {
        if (editorMode === "library") {
          switchMessage.textContent = "Your composition is complete. Save to Library, Save As New, discard these edits, or stay here.";
        } else void flushLatest().then(resolveProtectedSave);
      }
    });
  });

  document.getElementById("quill-back-to-spaces").addEventListener("click", () => {
    const type = activeType;
    const action = returnToReading && savedPage
      ? () => { void openSavedPage(savedPage.id); }
      : returnToLibrary ? () => showLibrary() : () => showSpaces(type);
    beginProtectedTransition(action);
  });

  retryButton.addEventListener("click", () => { void flushLatest(); });
  guardRetry.addEventListener("click", () => {
    if (remoteConflict) return;
    guardRetry.disabled = true;
    guardMessage.textContent = "Retrying the local save…";
    void flushLatest().then((saved) => {
      if (saved) continuePendingAction();
      else {
        guardRetry.disabled = false;
        openGuard(remoteConflict
          ? "Another tab has a newer draft. Your current text remains here and this tab will not replace it. Stay here to copy or review your words."
          : "The latest changes still could not be saved. Your text remains here. You can retry, stay, or explicitly discard it.");
      }
    });
  });
  guardStay.addEventListener("click", () => {
    pendingAction = null;
    leavePending = false;
    guard.close();
  });
  guardDiscard.addEventListener("click", () => {
    if (guardDiscard.disabled) return;
    guardDiscard.disabled = true;
    void discardAndContinue().finally(() => {
      if (guard.open) guardDiscard.disabled = false;
    });
  });
  guard.addEventListener("cancel", (event) => {
    event.preventDefault();
    guardStay.click();
  });

  room.addEventListener("whispering-quill-restored", () => { if (!library.hidden) void refreshLibrary(); });
  window.HerSecretGardenWhisperingQuill = Object.freeze({
    requestLeave,
    canTransferWriting: () => !(editorOpen || loadingType || libraryBusy || leavePending)
  });
})();
