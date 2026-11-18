/* Bureau station controller. Case progress is deliberately page-memory only. */
(() => {
  "use strict";

  const realm = document.getElementById("bureauOfLostThings");
  const entrance = document.getElementById("bureau-entrance");
  const entranceTitle = document.getElementById("bureau-title");
  const enterButton = document.getElementById("bureau-enter");
  const returnGardenButton = document.getElementById("bureau-return-garden");
  const office = document.getElementById("bureau-office");
  const officeTitle = document.getElementById("bureau-office-title");
  const frontDoorButton = document.getElementById("bureau-front-door");
  const stationPanel = document.getElementById("bureau-station-panel");
  const stationTitle = document.getElementById("bureau-station-title");
  const stationIntro = document.getElementById("bureau-station-intro");
  const stationPlaceholder = document.getElementById("bureau-station-placeholder");
  const returnOfficeButton = document.getElementById("bureau-return-office");
  const dragonName = document.getElementById("bureau-dragon-name");
  const caseExperience = document.getElementById("bureau-case-experience");
  const caseSelectionView = document.getElementById("bureau-case-selection-view");
  const incomingView = document.getElementById("bureau-incoming-view");
  const investigationView = document.getElementById("bureau-investigation-view");
  const boardView = document.getElementById("bureau-board-view");
  const resolutionView = document.getElementById("bureau-resolution-view");
  const archiveView = document.getElementById("bureau-archive-preview");
  const caseEngine = window.HerSecretGardenBureauCaseEngine;
  const caseDefinitions = window.HerSecretGardenBureauCaseDefinitions;
  const archivePersistence = window.HerSecretGardenBureauArchive;
  const storageNotice = document.getElementById("bureau-storage-notice");
  const trainingCaseId = "training-misplaced-teaspoon-v1";
  const officialCaseId = "official-case-001-missing-morning-v1";
  const officialCase002Id = "official-case-002-laugh-never-arrived-v1";
  const officialCase003Id = "official-case-003-courage-left-on-train-v1";
  if (!realm || !entrance || !entranceTitle || !enterButton || !returnGardenButton ||
      !office || !officeTitle || !frontDoorButton || !stationPanel || !stationTitle ||
      !stationIntro || !stationPlaceholder || !returnOfficeButton || !dragonName ||
      !caseExperience || !caseSelectionView || !incomingView || !investigationView || !boardView ||
      !resolutionView || !archiveView || !caseEngine || !caseDefinitions || !archivePersistence || !storageNotice) return;

  const stations = Object.freeze({
    "incoming-tray": {
      title: "Incoming Tray",
      intro: "Four files await: a training mystery and three official Bureau assignments.",
      placeholder: ""
    },
    "investigation-desk": {
      title: "Investigation Desk",
      intro: "Inspect case evidence and speak with witnesses at your own pace.",
      placeholder: "No investigation is underway yet."
    },
    "evidence-board": {
      title: "Evidence Board",
      intro: "Review discovered clues and connect the details that belong together.",
      placeholder: "There are no clues to pin yet."
    },
    "resolution-counter": {
      title: "Resolution Counter",
      intro: "Choose how to resolve the active case after the evidence supports a factual deduction.",
      placeholder: ""
    },
    "archive-cabinets": {
      title: "Archive Cabinets",
      intro: "Review saved and temporary records for all official cases and the unlocked Case 000 clues.",
      placeholder: ""
    }
  });

  let openingTrigger = null;
  let stationOpener = null;
  let activeCaseId = null;
  const openedCaseIds = new Set();
  const initialArchiveRecord = archivePersistence.initialRecord;
  const officialSessions = new Map([officialCaseId, officialCase002Id, officialCase003Id].map((id) => {
    const saved = initialArchiveRecord.cases[id];
    return [id, { solvedThisSession: Boolean(saved?.completed), officialEndingId: saved?.officialEndingId || null,
      discoveredEndingIds: new Set(saved?.discoveredEndingIds || []), otherEndingsOpen: false }];
  }));
  const case001Session = officialSessions.get(officialCaseId);
  const case002Session = officialSessions.get(officialCase002Id);
  const case003Session = officialSessions.get(officialCase003Id);
  const anomalyByCase = new Map([[officialCaseId, "case000ToothlessKey"], [officialCase002Id, "case000ForgottenVoice"], [officialCase003Id, "case000ImpossibleTicket"]]);
  officialSessions.forEach((session, caseId) => { session.teaserUnlocked = initialArchiveRecord.anomalies[anomalyByCase.get(caseId)] === true; });
  let endingSaveInProgress = false;
  let resolutionCaseId = officialCaseId;
  function sessionFor(caseId) { return officialSessions.get(caseId); }

  function el(id) { return document.getElementById(id); }
  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  }
  let currentEndingId = null;
  function currentCase() { return activeCaseId ? caseEngine.getCase(activeCaseId) : null; }
  function currentState() { return activeCaseId ? caseEngine.getState(activeCaseId) : null; }
  function updateStorageNotice(state = archivePersistence.getStatus()) {
    storageNotice.textContent = state.message || "";
    storageNotice.dataset.mode = state.mode || "";
    storageNotice.hidden = !state.message;
    const archiveStatus = el("bureau-archive-record-status");
    if (archiveStatus) {
      const savedCases = archivePersistence.getRecord().cases;
      archiveStatus.textContent = state.mode === "ready" && Object.keys(savedCases).length
        ? "Validated saved record(s): " + Object.keys(savedCases).map((id) => "Case " + caseDefinitions.getCase(id).caseNumber).join(" and ") + ". New changes are checked before they are marked saved."
        : state.mode === "ready" && !Object.keys(savedCases).length
          ? "No official case ending has been saved yet."
          : state.message || "";
    }
  }
  function applyArchiveRecord(record) {
    officialSessions.forEach((session, caseId) => {
      const saved = record?.cases?.[caseId];
      if (saved?.completed) {
        session.solvedThisSession = true;
        session.officialEndingId = saved.officialEndingId;
        saved.discoveredEndingIds.forEach((id) => session.discoveredEndingIds.add(id));
      }
    });
    officialSessions.forEach((session, caseId) => {
      if (record?.anomalies?.[anomalyByCase.get(caseId)] === true) session.teaserUnlocked = true;
    });
  }
  function showCaseView(view, focusId) {
    [caseSelectionView, incomingView, investigationView, boardView].forEach((panel) => { panel.hidden = panel !== view; });
    caseExperience.hidden = false;
    resolutionView.hidden = true;
    archiveView.hidden = true;
    stationPlaceholder.hidden = true;
    if (focusId) el(focusId)?.focus({ preventScroll: true });
  }
  function showStationView(view, focusId) {
    caseExperience.hidden = true;
    resolutionView.hidden = view !== resolutionView;
    archiveView.hidden = view !== archiveView;
    stationPlaceholder.hidden = view === resolutionView || view === archiveView;
    if (focusId) el(focusId)?.focus({ preventScroll: true });
  }
  function caseStateFor(caseId) { return caseEngine.getState(caseId); }
  function renderCaseSelection() {
    document.querySelectorAll('[data-bureau-action="choose-case"]').forEach((button) => {
      const state = caseStateFor(button.dataset.caseId);
      const session = sessionFor(button.dataset.caseId);
      const completed = state.completed || Boolean(session?.solvedThisSession);
      button.textContent = completed ? "Revisit completed file" : state.started ? "Resume this case" : (button.dataset.caseId === trainingCaseId ? "Open training file" : "Open official assignment");
    });
  }
  function renderIncomingFile() {
    const caseFile = currentCase();
    if (!caseFile) return;
    el("bureau-file-badge").textContent = caseFile.badge;
    el("bureau-incoming-title").textContent = caseFile.title;
    el("bureau-case-report").textContent = caseFile.report;
    el("bureau-case-objective-text").textContent = caseFile.objective;
    const official = caseFile.kind === "official";
    el("bureau-file-stamp").hidden = !official;
    el("bureau-file-stamp").textContent = official ? caseFile.stamp : "";
    el("bureau-file-motif-002").hidden = caseFile.id !== officialCase002Id;
    el("bureau-file-motif-003").hidden = caseFile.id !== officialCase003Id;
    el("bureau-incoming-view").classList.toggle("bureau-railway-file", caseFile.id === officialCase003Id);
    el("bureau-file-location").hidden = !official;
    el("bureau-file-location").textContent = official ? caseFile.location : "";
    el("bureau-case-premise").hidden = !official;
    el("bureau-case-premise").textContent = official ? caseFile.premise : "";
    el("bureau-envelope-report").hidden = !openedCaseIds.has(activeCaseId);
    const state = currentState();
    const beginButton = el("bureau-envelope-report").querySelector('[data-bureau-action="begin-case"]');
    const completed = state.completed || Boolean(sessionFor(activeCaseId)?.solvedThisSession);
    beginButton.textContent = completed ? "Replay this investigation" : state.started ? "Resume this investigation" : "Begin this investigation";
  }
  function renderInvestigation() {
    const caseFile = currentCase();
    const state = currentState();
    el("bureau-investigation-badge").textContent = caseFile.badge;
    el("bureau-investigation-case-title").textContent = caseFile.kind === "official" ? "CASE " + caseFile.caseNumber + " - " + caseFile.title + " - " + caseFile.location : "TRAINING FILE - " + caseFile.title;
    const root = el("bureau-investigation-content");
    root.replaceChildren();
    const evidenceHeading = make("h4", "", "Evidence to inspect"); root.append(evidenceHeading);
    const evidenceList = make("div", "bureau-evidence-list");
    caseFile.evidence.forEach((evidence) => {
      const item = make("article", "bureau-evidence-card");
      item.dataset.evidenceId = evidence.id;
      const available = caseEngine.isEvidenceAvailable(activeCaseId, evidence.id);
      const button = make("button", "bureau-secondary", state.discoveredEvidenceIds.includes(evidence.id) ? "Inspected: " + evidence.title : available ? "Inspect: " + evidence.title : "Locked evidence: " + evidence.title);
      button.type = "button"; button.dataset.bureauAction = "inspect-evidence"; button.dataset.evidenceId = evidence.id;
      button.disabled = !available;
      const descriptionId = "bureau-evidence-description-" + caseFile.id + "-" + evidence.id;
      if (!available) {
        const witnessName = evidence.unlockedBy?.[0] && caseFile.witnesses.find((witness) => witness.id === evidence.unlockedBy[0].witnessId)?.name;
        button.setAttribute("aria-label", evidence.title + ". Speak with " + (witnessName || "a witness") + " to make this evidence available.");
      }
      item.append(button);
      if (state.discoveredEvidenceIds.includes(evidence.id)) {
        const description = make("p", "", evidence.description);
        description.id = descriptionId;
        button.setAttribute("aria-describedby", descriptionId);
        item.append(description);
        evidence.clueIds.forEach((id) => { const clue = caseFile.clues.find((entry) => entry.id === id); if (clue) item.append(make("p", "bureau-clue-note", "Clue discovered: " + clue.title)); });
      }
      evidenceList.append(item);
    }); root.append(evidenceList);
    const witnessHeading = make("h4", "", "Witnesses"); root.append(witnessHeading);
    caseFile.witnesses.forEach((witness) => {
      const section = make("section", "bureau-witness"); section.append(make("h5", "", witness.name), make("p", "", witness.introduction));
      witness.choices.forEach((choice) => {
        const button = make("button", "bureau-secondary", choice.label); button.type = "button"; button.dataset.bureauAction = "interview"; button.dataset.witnessId = witness.id; button.dataset.choiceId = choice.id; section.append(button);
      });
      if (state.lastInterview?.witnessId === witness.id) {
        const response = witness.choices.find((choice) => choice.id === state.lastInterview.choiceId);
        if (response) {
          const responseMessage = make("p", "bureau-live-message", witness.name + " says: " + response.response);
          responseMessage.setAttribute("role", "status");
          responseMessage.setAttribute("aria-live", "polite");
          section.append(responseMessage);
        }
      }
      root.append(section);
    });
  }
  function renderBoard() {
    const caseFile = currentCase(); const state = currentState(); const root = el("bureau-clue-list"); root.replaceChildren();
    el("bureau-board-badge").textContent = caseFile.badge;
    el("bureau-board-case-title").textContent = caseFile.kind === "official" ? "CASE " + caseFile.caseNumber + " - " + caseFile.title + " - " + caseFile.location : "TRAINING FILE - " + caseFile.title;
    const clues = caseFile.clues.filter((clue) => state.discoveredClueIds.includes(clue.id));
    if (!clues.length) root.append(make("p", "bureau-placeholder", "No clues discovered yet. Visit the Investigation Desk to inspect evidence or speak with a witness."));
    clues.forEach((clue) => {
      const button = make("button", "bureau-clue-card", clue.title + (state.selectedClueIds.includes(clue.id) ? " - Selected" : ""));
      button.type = "button"; button.dataset.bureauAction = "toggle-clue"; button.dataset.clueId = clue.id; button.setAttribute("aria-pressed", String(state.selectedClueIds.includes(clue.id)));
      button.append(make("span", "bureau-clue-summary", clue.summary)); root.append(button);
    });
    const connected = state.connectedPuzzleIds.includes(caseFile.connectionPuzzle.id);
    el("bureau-connection-success").hidden = !connected;
    el("bureau-connection-explanation").textContent = connected ? caseFile.connectionPuzzle.explanation : "";
    el("bureau-deduction-panel").hidden = !connected;
    el("bureau-deduction-prompt").textContent = caseFile.deduction.prompt;
    el("bureau-deduction-label").textContent = caseFile.kind === "official" ? "Choose the explanation best supported by the clues." : "Choose the explanation that best fits the clues.";
    const select = el("bureau-deduction-choice");
    select.replaceChildren(new Option("Choose a theory", ""));
    caseFile.deduction.choices.forEach((choice) => { const option = document.createElement("option"); option.value = choice.id; option.textContent = choice.label; select.append(option); });
    select.value = state.deductionChoiceId || "";
    el("bureau-completion").hidden = !state.completed;
    el("bureau-completion-message").textContent = state.completed ? caseFile.deduction.correctExplanation : "";
    el("bureau-completion-note").textContent = caseFile.kind === "demonstration" ? "This is a repeatable training mystery. Its progress and ending do not count as official case completion." : "Case " + caseFile.caseNumber + " is solved for this page session. Choose a resolution at the Counter.";
    el("bureau-completion").querySelector('[data-bureau-action="reset-training"]').hidden = caseFile.kind !== "demonstration";
    const resolutionButton = el("bureau-completion").querySelector('[data-bureau-action="visit-resolution"]');
    resolutionButton.hidden = caseFile.kind !== "official";
    resolutionButton.dataset.caseId = caseFile.id;
    const feedback = el("bureau-board-feedback"); if (!feedback.textContent) feedback.textContent = "";
    const hint = el("bureau-hint-current"); const action = el("bureau-board-view").querySelector('[data-bureau-action="request-hint"]');
    if (state.lastHintId) {
      const pool = caseFile.hints[state.activePuzzleId] || [];
      const previous = pool.find((entry) => entry.id === state.lastHintId);
      if (previous) hint.textContent = "Hint " + state.hintLevel + " of " + pool.length + ": " + previous.text;
    } else hint.textContent = "No hint has been revealed.";
    const stages = caseFile.hints[state.activePuzzleId] || []; action.disabled = state.hintLevel >= stages.length || state.completed;
  }
  function visitInvestigation() { renderInvestigation(); showCaseView(investigationView, "bureau-investigation-title"); }
  function visitBoard() { renderBoard(); showCaseView(boardView, "bureau-board-title"); }

  function renderResolution(endingToShow) {
    const caseFile = caseEngine.getCase(resolutionCaseId);
    const session = sessionFor(resolutionCaseId);
    endingToShow = endingToShow === undefined ? session.officialEndingId : endingToShow;
    const unlocked = session.solvedThisSession;
    el("bureau-resolution-locked").hidden = unlocked;
    el("bureau-resolution-lock-copy").textContent = "A factual deduction is required before Case " + caseFile.caseNumber + " can be resolved. Complete its evidence connection at the Evidence Board first.";
    el("bureau-resolution-unlocked").hidden = !unlocked;
    if (!unlocked) return;
    const intro = el("bureau-ending-intro");
    const choices = el("bureau-ending-actions");
    const otherChoices = el("bureau-other-ending-actions");
    choices.replaceChildren();
    otherChoices.replaceChildren();
    const officialChosen = Boolean(session.officialEndingId);
    const caseName = "Case " + caseFile.caseNumber;
    intro.textContent = officialChosen
      ? "Official ending for " + caseName + ": " + caseFile.endings.find((ending) => ending.id === session.officialEndingId).title + ". You may reread it or explore other possibilities."
      : "The evidence has established what happened. Choose a resolution for " + caseName + "; every resolution is a good ending.";
    el("bureau-revisit-official").hidden = !officialChosen;
    el("bureau-explore-endings").hidden = !officialChosen;
    otherChoices.hidden = !session.otherEndingsOpen;
    choices.hidden = officialChosen;
    const target = officialChosen && session.otherEndingsOpen ? otherChoices : choices;
    caseFile.endings.forEach((ending) => {
      const actionButton = make("button", "bureau-secondary", ending.title + (session.discoveredEndingIds.has(ending.id) ? " - Reread" : " - Choose this ending"));
      actionButton.type = "button";
      actionButton.dataset.bureauAction = "choose-ending";
      actionButton.dataset.endingId = ending.id;
      if (ending.id === session.officialEndingId) actionButton.setAttribute("aria-label", "Official ending: " + ending.title + ". Revisit this ending.");
      target.append(actionButton);
    });
    if (endingSaveInProgress) {
      choices.querySelectorAll("button").forEach((button) => { button.disabled = true; });
      otherChoices.querySelectorAll("button").forEach((button) => { button.disabled = true; });
    }
    const ending = caseFile.endings.find((entry) => entry.id === endingToShow);
    el("bureau-ending-scene").hidden = !ending;
    if (ending) {
      el("bureau-ending-title").textContent = ending.title;
      el("bureau-ending-copy").textContent = ending.scene;
      el("bureau-ending-stamp").hidden = ending.id !== session.officialEndingId;
    }
    el("bureau-resolution-badge").textContent = "CASE " + caseFile.caseNumber + " - SOLVED IN THIS PAGE SESSION";
    el("bureau-resolution-teaser-001").hidden = !case001Session.teaserUnlocked || resolutionCaseId !== officialCaseId;
    el("bureau-resolution-teaser-002").hidden = !case002Session.teaserUnlocked || resolutionCaseId !== officialCase002Id;
    el("bureau-resolution-teaser-003").hidden = !case003Session.teaserUnlocked || resolutionCaseId !== officialCase003Id;
    el("bureau-replay-case").dataset.caseId = resolutionCaseId;
    el("bureau-replay-case").textContent = "Replay Case " + caseFile.caseNumber + " Investigation";
    el("bureau-ending-feedback").textContent = "";
  }

  function renderArchive() {
    const record = archivePersistence.getRecord();
    for (const caseId of [officialCaseId, officialCase002Id, officialCase003Id]) {
      const caseFile = caseEngine.getCase(caseId), session = sessionFor(caseId), number = caseFile.caseNumber;
      const prefix = "bureau-archive-" + number;
      const saved = record.cases[caseId];
      const officialId = saved?.officialEndingId || session.officialEndingId;
      const discovered = new Set([...(saved?.discoveredEndingIds || []), ...session.discoveredEndingIds]);
      el(prefix + "-heading").textContent = "CASE " + number + " - " + caseFile.title;
      el(prefix + "-status").textContent = saved ? "Saved and verified in this browser's Archive." : session.solvedThisSession ? "Completed for this visit; no verified saved ending yet." : "Not completed.";
      const officialEnding = caseFile.endings.find((ending) => ending.id === officialId);
      el(prefix + "-official").textContent = officialEnding ? "First official ending: " + officialEnding.title + "." : "First official ending: not chosen yet.";
      const list = el(prefix + "-alternates"); list.replaceChildren();
      const alternates = [...discovered].filter((id) => id !== officialId).map((id) => caseFile.endings.find((ending) => ending.id === id)).filter(Boolean);
      if (alternates.length) alternates.forEach((ending) => list.append(make("li", "", ending.title)));
      else list.append(make("li", "", "No alternate endings discovered yet."));
      el(prefix + "-count").textContent = "Endings discovered: " + discovered.size + " of " + caseFile.endings.length + ".";
    }
    el("bureau-archive-anomaly-001").hidden = !case001Session.teaserUnlocked;
    el("bureau-archive-anomaly-002").hidden = !case002Session.teaserUnlocked;
    el("bureau-archive-anomaly-003").hidden = !case003Session.teaserUnlocked;
  }

  async function chooseEnding(endingId) {
    const savingCaseId = resolutionCaseId;
    const caseFile = caseEngine.getCase(savingCaseId);
    const session = sessionFor(savingCaseId);
    const ending = caseFile.endings.find((entry) => entry.id === endingId);
    if (!ending || !session.solvedThisSession || endingSaveInProgress) return;
    endingSaveInProgress = true;
    el("bureau-ending-actions").querySelectorAll("button").forEach((choice) => { choice.disabled = true; });
    el("bureau-other-ending-actions").querySelectorAll("button").forEach((choice) => { choice.disabled = true; });
    updateStorageNotice({ mode: "pending", message: "The Archive is sealing this ending and checking the record." });
    let result;
    try { result = await archivePersistence.recordEnding(savingCaseId, ending.id); }
    catch (_) {
      result = {
        ok: false,
        record: archivePersistence.getRecord(),
        status: { mode: "temporary", message: "The Archive couldn't safely seal this record. Your current investigation can continue in temporary mode." }
      };
    }
    if (result.record) applyArchiveRecord(result.record);
    if (!result.ok) {
      session.solvedThisSession = true;
      if (!session.officialEndingId) session.officialEndingId = ending.id;
      session.discoveredEndingIds.add(ending.id);
      session.teaserUnlocked = true;
      updateStorageNotice(result.status);
    } else {
      updateStorageNotice(result.status);
    }
    endingSaveInProgress = false;
    renderArchive();
    if (resolutionCaseId !== savingCaseId) return;
    currentEndingId = ending.id;
    renderResolution(ending.id);
    if (!result.ok) {
      el("bureau-ending-feedback").textContent = "This ending is available for this visit, but the Archive could not safely save it.";
    } else if (result.officialEndingId !== ending.id) {
      el("bureau-ending-feedback").textContent = "Another tab recorded the official ending first. That ending remains official; this one has been added as an alternate.";
    } else {
      el("bureau-ending-feedback").textContent = session.discoveredEndingIds.size > 1
        ? "This possibility is recorded. The first official ending remains unchanged."
        : "The official ending has been verified in the Archive.";
    }
    if (!stationPanel.hidden && !resolutionView.hidden) {
      el("bureau-ending-scene").scrollIntoView?.({ block: "nearest" });
      el("bureau-ending-title").focus({ preventScroll: true });
    }
  }

  function renderDragonName() {
    const chosenName = window.HerSecretGardenDragonName?.getName?.();
    dragonName.textContent = chosenName || "Your little dragon";
  }

  function focusCurrent() {
    if (!realm.hidden && !stationPanel.hidden) stationTitle.focus({ preventScroll: true });
    else if (!realm.hidden && !office.hidden) officeTitle.focus({ preventScroll: true });
    else if (!realm.hidden) entranceTitle.focus({ preventScroll: true });
  }

  function open(trigger = null) {
    openingTrigger = trigger instanceof HTMLElement
      ? trigger
      : document.activeElement instanceof HTMLElement ? document.activeElement : null;
    stationOpener = null;
    entrance.hidden = false;
    office.hidden = true;
    stationPanel.hidden = true;
    renderDragonName();
    entranceTitle.focus({ preventScroll: true });
  }

  function enterOffice() {
    entrance.hidden = true;
    stationPanel.hidden = true;
    office.hidden = false;
    officeTitle.focus({ preventScroll: true });
  }

  function openStation(button) {
    const station = stations[button.dataset.bureauStation];
    if (!station || office.hidden || !stationPanel.hidden) return;
    stationOpener = button;
    stationTitle.textContent = station.title;
    stationIntro.textContent = station.intro;
    stationPlaceholder.textContent = station.placeholder;
    office.hidden = true;
    stationPanel.hidden = false;
    caseExperience.hidden = true;
    resolutionView.hidden = true;
    archiveView.hidden = true;
    stationPlaceholder.hidden = false;
    if (button.dataset.bureauStation === "incoming-tray") {
      renderCaseSelection();
      showCaseView(caseSelectionView, "bureau-case-selection-title");
    } else if (button.dataset.bureauStation === "investigation-desk" && activeCaseId && currentState().started) {
      renderInvestigation(); showCaseView(investigationView, "bureau-investigation-title");
    } else if (button.dataset.bureauStation === "evidence-board" && activeCaseId && currentState().started) {
      renderBoard(); showCaseView(boardView, "bureau-board-title");
    } else if (button.dataset.bureauStation === "resolution-counter") {
      renderResolution(); showStationView(resolutionView, "bureau-resolution-title");
    } else if (button.dataset.bureauStation === "archive-cabinets") {
      renderArchive(); showStationView(archiveView, "bureau-archive-title");
    } else stationTitle.focus({ preventScroll: true });
  }

  function returnToOffice() {
    if (stationPanel.hidden) return;
    stationPanel.hidden = true;
    office.hidden = false;
    if (stationOpener?.isConnected) stationOpener.focus({ preventScroll: true });
    else officeTitle.focus({ preventScroll: true });
    stationOpener = null;
  }

  function returnToEntrance() {
    stationPanel.hidden = true;
    office.hidden = true;
    entrance.hidden = false;
    enterButton.focus({ preventScroll: true });
    stationOpener = null;
  }

  function returnToGarden() {
    const trigger = openingTrigger;
    const prefersReducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (typeof window.showWelcome === "function") window.showWelcome(prefersReducedMotion ? "auto" : "smooth");
    else {
      realm.hidden = true;
      const welcome = document.getElementById("welcome");
      if (welcome) welcome.hidden = false;
    }
    if (trigger?.isConnected) trigger.focus({ preventScroll: true });
    openingTrigger = null;
    stationOpener = null;
  }

  enterButton.addEventListener("click", enterOffice);
  frontDoorButton.addEventListener("click", returnToEntrance);
  returnOfficeButton.addEventListener("click", returnToOffice);
  returnGardenButton.addEventListener("click", returnToGarden);

  office.addEventListener("click", (event) => {
    const button = event.target instanceof Element
      ? event.target.closest("button[data-bureau-station]")
      : null;
    if (button && office.contains(button)) openStation(button);
  });

  el("bureau-station-panel").addEventListener("click", (event) => {
    const button = event.target instanceof Element ? event.target.closest("button[data-bureau-action]") : null;
    if (!button) return;
    const action = button.dataset.bureauAction;
    if (action === "choose-case") {
      if (![trainingCaseId, officialCaseId, officialCase002Id, officialCase003Id].includes(button.dataset.caseId)) return;
      activeCaseId = button.dataset.caseId;
      renderIncomingFile();
      showCaseView(incomingView, "bureau-incoming-title");
    }
    if (action === "choose-another-case") { renderCaseSelection(); showCaseView(caseSelectionView, "bureau-case-selection-title"); }
    if (action === "open-envelope") {
      if (!currentCase()) return;
      openedCaseIds.add(activeCaseId);
      renderIncomingFile();
      el("bureau-envelope-report").querySelector('[data-bureau-action="begin-case"]')?.focus({ preventScroll: true });
    }
    if (action === "begin-case" && activeCaseId) { caseEngine.begin(activeCaseId); visitInvestigation(); }
    if (action === "open-board" && activeCaseId) visitBoard();
    if (action === "return-investigation" && activeCaseId) visitInvestigation();
    if (action === "inspect-evidence" && activeCaseId) {
      const evidenceId = button.dataset.evidenceId;
      const result = caseEngine.inspectEvidence(activeCaseId, evidenceId);
      if (result.ok) { renderInvestigation(); el("bureau-investigation-content").querySelector('button[data-evidence-id="' + CSS.escape(evidenceId) + '"]')?.focus(); }
    }
    if (action === "interview" && activeCaseId) {
      const choiceId = button.dataset.choiceId;
      const result = caseEngine.interview(activeCaseId, button.dataset.witnessId, choiceId);
      renderInvestigation();
      if (result.ok) el("bureau-investigation-content").querySelector('[data-choice-id="' + CSS.escape(choiceId) + '"]')?.focus();
    }
    if (action === "toggle-clue" && activeCaseId) {
      const clueId = button.dataset.clueId;
      const result = caseEngine.toggleClueSelection(activeCaseId, clueId);
      renderBoard();
      el("bureau-board-feedback").textContent = result.ok ? "Clue selection updated." : "Choose up to two discovered clues.";
      el("bureau-clue-list").querySelector('[data-clue-id="' + CSS.escape(clueId) + '"]')?.focus();
    }
    if (action === "connect-clues" && activeCaseId) {
      const result = caseEngine.connectSelectedClues(activeCaseId);
      renderBoard();
      el("bureau-board-feedback").textContent = result.connected ? "The clues connect." : result.explanation || "Select two discovered clues first.";
      el("bureau-board-title").focus({ preventScroll: true });
    }
    if (action === "submit-deduction" && activeCaseId) {
      caseEngine.chooseDeduction(activeCaseId, el("bureau-deduction-choice").value);
      const result = caseEngine.submitDeduction(activeCaseId);
      renderBoard();
      el("bureau-deduction-feedback").textContent = result.correct ? "The factual deduction is correct." : result.explanation || "Choose a theory first.";
      if (result.correct) { if (sessionFor(activeCaseId)) sessionFor(activeCaseId).solvedThisSession = true; renderArchive(); el("bureau-completion").scrollIntoView?.({ block: "nearest" }); el("bureau-completion").querySelector("h4")?.focus({ preventScroll: true }); }
    }
    if (action === "request-hint" && activeCaseId) {
      const result = caseEngine.requestHint(activeCaseId);
      el("bureau-hint-current").textContent = result.ok ? "Hint " + result.hint.level + " of " + result.total + ": " + result.hint.text : "No further hints are available.";
      renderBoard();
      el("bureau-board-view").querySelector(".bureau-hints").open = true;
      el("bureau-board-view").querySelector('[data-bureau-action="request-hint"]')?.focus();
    }
    if (action === "reset-training" && activeCaseId === trainingCaseId) {
      caseEngine.reset(trainingCaseId);
      openedCaseIds.add(trainingCaseId);
      renderIncomingFile();
      showCaseView(incomingView, "bureau-incoming-title");
    }
    if (action === "visit-resolution") {
      resolutionCaseId = button.dataset.caseId || activeCaseId;
      currentEndingId = sessionFor(resolutionCaseId).officialEndingId;
      stationTitle.textContent = stations["resolution-counter"].title;
      stationIntro.textContent = "Choose how to resolve Case " + caseEngine.getCase(resolutionCaseId).caseNumber + " after the evidence supports a factual deduction.";
      renderResolution();
      showStationView(resolutionView, "bureau-resolution-title");
    }
    if (action === "choose-ending") chooseEnding(button.dataset.endingId);
    if (action === "revisit-official-ending") {
      currentEndingId = sessionFor(resolutionCaseId).officialEndingId;
      renderResolution(currentEndingId);
      el("bureau-ending-title").focus({ preventScroll: true });
    }
    if (action === "explore-endings") {
      sessionFor(resolutionCaseId).otherEndingsOpen = true;
      renderResolution(currentEndingId || sessionFor(resolutionCaseId).officialEndingId);
      el("bureau-other-ending-actions").querySelector("button")?.focus({ preventScroll: true });
    }
    if (action === "replay-official-case" || action === "replay-case") {
      const replayCaseId = button.dataset.caseId || resolutionCaseId;
      caseEngine.reset(replayCaseId);
      activeCaseId = replayCaseId;
      openedCaseIds.add(replayCaseId);
      sessionFor(replayCaseId).otherEndingsOpen = false;
      renderIncomingFile();
      stationTitle.textContent = stations["incoming-tray"].title;
      stationIntro.textContent = stations["incoming-tray"].intro;
      showCaseView(incomingView, "bureau-incoming-title");
    }
  });

  el("bureau-deduction-choice").addEventListener("change", (event) => { if (activeCaseId) caseEngine.chooseDeduction(activeCaseId, event.target.value); });

  realm.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || realm.hidden) return;
    event.preventDefault();
    event.stopPropagation();
    if (!stationPanel.hidden) returnToOffice();
    else if (!office.hidden) returnToEntrance();
    else returnGardenButton.click();
  });

  updateStorageNotice(archivePersistence.initialStatus);
  window.addEventListener("storage", (event) => {
    const refreshed = archivePersistence.refreshFromStorage(event);
    updateStorageNotice(endingSaveInProgress
      ? { mode: "pending", message: "Another tab updated the Archive. Your ending is waiting to be safely merged." }
      : refreshed.status);
    if (!refreshed.ok) return;
    applyArchiveRecord(refreshed.record);
    if (!caseSelectionView.hidden) renderCaseSelection();
    if (!incomingView.hidden && sessionFor(activeCaseId)) renderIncomingFile();
    if (!resolutionView.hidden) {
      const focused = document.activeElement instanceof HTMLElement && resolutionView.contains(document.activeElement)
        ? { id: document.activeElement.id, action: document.activeElement.dataset.bureauAction, endingId: document.activeElement.dataset.endingId }
        : null;
      renderResolution();
      if (focused?.action === "choose-ending" && focused.endingId) {
        const replacement = resolutionView.querySelector('[data-bureau-action="choose-ending"][data-ending-id="' + CSS.escape(focused.endingId) + '"]');
        if (replacement && !replacement.closest("[hidden]")) replacement.focus({ preventScroll: true });
        else el("bureau-resolution-title").focus({ preventScroll: true });
      } else if (focused?.id) el(focused.id)?.focus({ preventScroll: true });
    }
    if (!archiveView.hidden) renderArchive();
  });

  window.addEventListener("her-secret-garden:dragon-name-changed", renderDragonName);
  window.HerSecretGardenBureau = Object.freeze({ open, focusCurrent });
})();
