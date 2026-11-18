/* Reusable in-memory investigation mechanics. No persistence or side effects. */
(() => {
  "use strict";

  const definitions = window.HerSecretGardenBureauCaseDefinitions;
  if (!definitions || !Array.isArray(definitions.cases)) return;

  const caseById = new Map(definitions.cases.map((caseFile) => [caseFile.id, caseFile]));
  const statesByCaseId = new Map();

  function getDefinition(caseId) {
    return typeof caseId === "string" ? caseById.get(caseId) || null : null;
  }

  function findById(items, id) {
    return typeof id === "string" && Array.isArray(items)
      ? items.find((item) => item.id === id) || null
      : null;
  }

  function createState(caseFile) {
    return {
      caseId: caseFile.id,
      started: false,
      discoveredEvidenceIds: new Set(),
      discoveredClueIds: new Set(),
      interviewedChoices: new Set(),
      lastInterview: null,
      selectedClueIds: [],
      connectedPuzzleIds: new Set(),
      activePuzzleId: caseFile.connectionPuzzle.id,
      deductionChoiceId: null,
      hintLevel: 0,
      lastHintId: null,
      completed: false
    };
  }

  function ensureState(caseId) {
    const caseFile = getDefinition(caseId);
    if (!caseFile) return null;
    if (!statesByCaseId.has(caseId)) statesByCaseId.set(caseId, createState(caseFile));
    return { caseFile, state: statesByCaseId.get(caseId) };
  }

  function snapshot(state) {
    if (!state) return null;
    return Object.freeze({
      caseId: state.caseId,
      started: state.started,
      discoveredEvidenceIds: Object.freeze([...state.discoveredEvidenceIds]),
      discoveredClueIds: Object.freeze([...state.discoveredClueIds]),
      interviewedChoices: Object.freeze([...state.interviewedChoices]),
      lastInterview: state.lastInterview ? Object.freeze({ ...state.lastInterview }) : null,
      selectedClueIds: Object.freeze([...state.selectedClueIds]),
      connectedPuzzleIds: Object.freeze([...state.connectedPuzzleIds]),
      activePuzzleId: state.activePuzzleId,
      deductionChoiceId: state.deductionChoiceId,
      hintLevel: state.hintLevel,
      lastHintId: state.lastHintId,
      completed: state.completed
    });
  }

  function addDiscoveredClues(caseFile, state, clueIds) {
    const added = [];
    if (!Array.isArray(clueIds)) return added;
    for (const clueId of clueIds) {
      if (!findById(caseFile.clues, clueId)) continue;
      if (!state.discoveredClueIds.has(clueId)) {
        state.discoveredClueIds.add(clueId);
        added.push(clueId);
      }
    }
    return added;
  }

  function begin(caseId) {
    const context = ensureState(caseId);
    if (context) context.state.started = true;
    return context ? snapshot(context.state) : null;
  }

  function getCase(caseId) {
    return getDefinition(caseId);
  }

  function getState(caseId) {
    const context = ensureState(caseId);
    return context ? snapshot(context.state) : null;
  }

  function isEvidenceAvailable(caseId, evidenceId) {
    const context = ensureState(caseId);
    if (!context) return false;
    const evidence = findById(context.caseFile.evidence, evidenceId);
    if (!evidence) return false;
    if (!Array.isArray(evidence.unlockedBy) || !evidence.unlockedBy.length) return true;
    return evidence.unlockedBy.some((gate) =>
      gate && typeof gate.witnessId === "string" && typeof gate.choiceId === "string" &&
      context.state.interviewedChoices.has(`${gate.witnessId}:${gate.choiceId}`)
    );
  }

  function inspectEvidence(caseId, evidenceId) {
    const context = ensureState(caseId);
    if (!context) return { ok: false, reason: "invalid-case" };
    const evidence = findById(context.caseFile.evidence, evidenceId);
    if (!evidence) return { ok: false, reason: "invalid-evidence" };
    if (!isEvidenceAvailable(caseId, evidenceId)) return { ok: false, reason: "evidence-locked", state: snapshot(context.state) };
    context.state.discoveredEvidenceIds.add(evidence.id);
    const addedClueIds = addDiscoveredClues(context.caseFile, context.state, evidence.clueIds);
    return { ok: true, evidenceId: evidence.id, addedClueIds, state: snapshot(context.state) };
  }

  function interview(caseId, witnessId, choiceId) {
    const context = ensureState(caseId);
    if (!context) return { ok: false, reason: "invalid-case" };
    const witness = findById(context.caseFile.witnesses, witnessId);
    if (!witness) return { ok: false, reason: "invalid-witness" };
    const choice = findById(witness.choices, choiceId);
    if (!choice) return { ok: false, reason: "invalid-dialogue-choice" };

    const choiceKey = `${witness.id}:${choice.id}`;
    context.state.interviewedChoices.add(choiceKey);
    context.state.lastInterview = { witnessId: witness.id, choiceId: choice.id };
    const addedClueIds = addDiscoveredClues(context.caseFile, context.state, choice.clueIds);
    return { ok: true, response: choice.response, addedClueIds, state: snapshot(context.state) };
  }

  function toggleClueSelection(caseId, clueId) {
    const context = ensureState(caseId);
    if (!context) return { ok: false, reason: "invalid-case" };
    if (!findById(context.caseFile.clues, clueId) || !context.state.discoveredClueIds.has(clueId)) {
      return { ok: false, reason: "clue-not-discovered" };
    }
    const selected = context.state.selectedClueIds;
    const existingIndex = selected.indexOf(clueId);
    if (existingIndex >= 0) selected.splice(existingIndex, 1);
    else if (selected.length < 2) selected.push(clueId);
    else return { ok: false, reason: "select-two-clues" };
    return { ok: true, state: snapshot(context.state) };
  }

  function connectSelectedClues(caseId) {
    const context = ensureState(caseId);
    if (!context) return { ok: false, reason: "invalid-case" };
    const { caseFile, state } = context;
    if (state.completed || state.connectedPuzzleIds.has(caseFile.connectionPuzzle.id)) {
      return { ok: false, reason: "already-connected", state: snapshot(state) };
    }
    if (state.selectedClueIds.length !== 2) {
      return { ok: false, reason: "select-two-clues", state: snapshot(state) };
    }
    const required = [...caseFile.connectionPuzzle.requiredClueIds].sort();
    const selected = [...state.selectedClueIds].sort();
    if (required.length !== 2 || required.some((id) => !findById(caseFile.clues, id))) {
      return { ok: false, reason: "invalid-case-definition", state: snapshot(state) };
    }
    if (required.some((id) => !state.discoveredClueIds.has(id))) {
      return { ok: false, reason: "clues-not-discovered", state: snapshot(state) };
    }
    if (required[0] !== selected[0] || required[1] !== selected[1]) {
      return { ok: true, connected: false, explanation: "Those clues do not quite share a route yet. Nothing is lost; try another pair or ask for an optional hint.", state: snapshot(state) };
    }

    state.connectedPuzzleIds.add(caseFile.connectionPuzzle.id);
    state.selectedClueIds = [];
    state.activePuzzleId = caseFile.deduction.id;
    state.deductionChoiceId = null;
    state.hintLevel = 0;
    state.lastHintId = null;
    return { ok: true, connected: true, explanation: caseFile.connectionPuzzle.explanation, state: snapshot(state) };
  }

  function chooseDeduction(caseId, choiceId) {
    const context = ensureState(caseId);
    if (!context) return { ok: false, reason: "invalid-case" };
    const { caseFile, state } = context;
    if (!state.connectedPuzzleIds.has(caseFile.connectionPuzzle.id) || state.activePuzzleId !== caseFile.deduction.id) {
      return { ok: false, reason: "deduction-locked", state: snapshot(state) };
    }
    if (!findById(caseFile.deduction.choices, choiceId)) {
      return { ok: false, reason: "invalid-deduction-choice", state: snapshot(state) };
    }
    state.deductionChoiceId = choiceId;
    return { ok: true, state: snapshot(state) };
  }

  function submitDeduction(caseId) {
    const context = ensureState(caseId);
    if (!context) return { ok: false, reason: "invalid-case" };
    const { caseFile, state } = context;
    if (!state.connectedPuzzleIds.has(caseFile.connectionPuzzle.id) || state.activePuzzleId !== caseFile.deduction.id) {
      return { ok: false, reason: "deduction-locked", state: snapshot(state) };
    }
    const choice = findById(caseFile.deduction.choices, state.deductionChoiceId);
    if (!choice) return { ok: false, reason: "choose-deduction", state: snapshot(state) };
    if (!choice.isCorrect) {
      return { ok: true, correct: false, explanation: "That answer is not quite supported by the clues yet. No progress is lost; try again or request an optional hint.", state: snapshot(state) };
    }
    state.completed = true;
    return { ok: true, correct: true, explanation: caseFile.deduction.correctExplanation, state: snapshot(state) };
  }

  function requestHint(caseId) {
    const context = ensureState(caseId);
    if (!context) return { ok: false, reason: "invalid-case" };
    const { caseFile, state } = context;
    const stages = caseFile.hints[state.activePuzzleId];
    if (!Array.isArray(stages) || !stages.length) return { ok: false, reason: "no-hints" };
    if (state.hintLevel >= stages.length) return { ok: false, reason: "all-hints-shown", state: snapshot(state) };
    const hint = stages[state.hintLevel];
    if (!hint || typeof hint.id !== "string" || typeof hint.text !== "string") return { ok: false, reason: "invalid-hint" };
    state.hintLevel += 1;
    state.lastHintId = hint.id;
    return { ok: true, hint: { ...hint, level: state.hintLevel }, total: stages.length, state: snapshot(state) };
  }

  function reset(caseId) {
    if (!getDefinition(caseId)) return false;
    return statesByCaseId.delete(caseId);
  }

  window.HerSecretGardenBureauCaseEngine = Object.freeze({
    version: 1,
    getCase,
    begin,
    getState,
    isEvidenceAvailable,
    inspectEvidence,
    interview,
    toggleClueSelection,
    connectSelectedClues,
    chooseDeduction,
    submitDeduction,
    requestHint,
    reset
  });
})();
