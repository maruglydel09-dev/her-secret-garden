/* In-memory unfolding story for The Clover That Chose You. */
(() => {
  "use strict";

  const trigger = document.getElementById("clover-that-chose-you-open");
  const dialog = document.getElementById("clover-that-chose-you-dialog");
  const frame = dialog?.querySelector(".clover-botanical-frame");
  const cluster = document.getElementById("clover-leaf-cluster");
  const unfoldButton = document.getElementById("clover-let-unfold");
  const status = document.getElementById("clover-unfold-status");
  const plaque = document.getElementById("clover-message-plaque");
  const messageHeading = document.getElementById("clover-message-heading");
  const messageText = document.getElementById("clover-message-text");
  const messageCategory = document.getElementById("clover-message-category");
  const anotherButton = document.getElementById("clover-another-message");
  const chooseAnotherButton = document.getElementById("clover-choose-another-leaf");
  const leaves = [...(cluster?.querySelectorAll("[data-clover-leaf]") || [])];
  const title = document.getElementById("clover-story-title");
  if (!trigger || !dialog || !frame || !cluster || !unfoldButton || !status || !plaque ||
      !messageHeading || !messageText || !messageCategory || !anotherButton ||
      !chooseAnotherButton || leaves.length !== 4 || !title) return;

  const messages = Object.freeze({
    hope: [
      "Somewhere ahead, a lovely little chapter is still waiting for its first sentence.",
      "Even a seed keeps a small green promise tucked beneath the soil.",
      "The moon leaves a silver bookmark in every page not yet turned.",
      "A cloudy evening can still be holding a pocketful of stars.",
      "Tiny beginnings are excellent at hiding how much they can become.",
      "The path may be misty; you can still carry a lantern made of maybe.",
      "Some bright things take the scenic route through the dark.",
      "A new page does not need to know the whole story before it begins."
    ],
    courage: [
      "Even the smallest lantern can make the dark feel less enormous.",
      "A quiet brave is still brave; it does not need to make a trumpet sound.",
      "You may take the next step at the pace of a sleepy little snail.",
      "The wobbly first try is often where courage puts down its roots.",
      "A gentle no can be a sturdy little gate around your peace.",
      "You can be nervous and still bring your kind heart along.",
      "Resting before you try again is one way of keeping your courage warm.",
      "The tiniest key can open a door that looked much too grand."
    ],
    love: [
      "Some magic arrives disguised as someone remembering your favorite little thing.",
      "Care can feel like a warm cup placed within easy reach.",
      "You belong in the story even on the quiet pages.",
      "A kind word can keep glowing long after it has been spoken.",
      "Love leaves little lanterns in ordinary places: a note, a laugh, a saved seat.",
      "There is room for you at the table, crumbs and all.",
      "The softest roots can hold a whole garden together.",
      "Being thought of is a small star with a very long shine."
    ],
    surprise: [
      "A tiny dragon has inspected your luck and declared it suspiciously chocolate-shaped.",
      "A ladybug has left a red comma in the middle of an otherwise ordinary afternoon.",
      "A golden key has appeared, though it seems to fit only the cookie jar.",
      "One small rainbow fragment is practicing being a very fancy bookmark.",
      "A sleepy star says it meant to land here all along. It is already snoring.",
      "A clover has hired a breeze to deliver absolutely no urgent news.",
      "Somewhere, a teacup is wearing a crown made from one excellent bubble.",
      "A paper moon has learned a new trick: turning into a tiny boat."
    ]
  });
  const lastMessageIndex = Object.create(null);
  const unfoldTimers = new Set();
  const motionPreference = window.matchMedia?.("(prefers-reduced-motion: reduce)") || null;
  let unfolded = false;
  let selectedLeaf = "";

  function clearUnfoldTimers() {
    unfoldTimers.forEach((timer) => window.clearTimeout(timer));
    unfoldTimers.clear();
  }

  function resetExperience() {
    clearUnfoldTimers();
    unfolded = false;
    selectedLeaf = "";
    dialog.classList.remove("is-unfolded", "is-settled", "has-message");
    frame.classList.remove("has-selected-leaf");
    cluster.hidden = true;
    leaves.forEach((leaf) => {
      leaf.disabled = true;
      leaf.classList.remove("is-ready", "is-selected");
      leaf.setAttribute("aria-pressed", "false");
    });
    unfoldButton.hidden = false;
    plaque.hidden = true;
    messageCategory.textContent = "";
    messageHeading.textContent = "A little message for you";
    messageText.textContent = "";
    status.textContent = "A little emerald light waits beneath the gilded frame.";
  }

  function chooseMessage(category) {
    const options = messages[category];
    const previous = lastMessageIndex[category];
    let index = Math.floor(Math.random() * options.length);
    if (options.length > 1 && index === previous) index = (index + 1 + Math.floor(Math.random() * (options.length - 1))) % options.length;
    lastMessageIndex[category] = index;
    messageText.textContent = options[index];
  }

  function showLeafMessage(category, focusMessage) {
    if (!Object.prototype.hasOwnProperty.call(messages, category)) return;
    selectedLeaf = category;
    leaves.forEach((leaf) => {
      const selected = leaf.dataset.cloverLeaf === category;
      leaf.classList.toggle("is-selected", selected);
      leaf.setAttribute("aria-pressed", String(selected));
    });
    const label = category.charAt(0).toUpperCase() + category.slice(1);
    messageCategory.textContent = label + " · a gift from the clover";
    messageHeading.textContent = label;
    chooseMessage(category);
    plaque.hidden = false;
    frame.classList.add("has-selected-leaf");
    if (focusMessage) messageHeading.focus({ preventScroll: true });
  }

  function finishUnfold() {
    if (!dialog.open || !unfolded) return;
    clearUnfoldTimers();
    leaves.forEach((leaf) => {
      leaf.disabled = false;
      leaf.classList.add("is-ready");
    });
    dialog.classList.add("is-settled");
    status.textContent = "Four little gifts are ready. Choose whichever leaf calls to you.";
  }

  function unfold() {
    if (unfolded) return;
    unfolded = true;
    unfoldButton.hidden = true;
    cluster.hidden = false;
    dialog.classList.add("is-unfolded");
    status.textContent = "The clover opens, one leaf at a time.";

    if (motionPreference?.matches) {
      finishUnfold();
      leaves[0].focus({ preventScroll: true });
      return;
    }

    const stagger = 300;
    const duration = 720;
    leaves.forEach((leaf) => leaf.classList.add("is-ready"));
    leaves.forEach((leaf, index) => {
      const timer = window.setTimeout(() => {
        unfoldTimers.delete(timer);
        if (!dialog.open || !unfolded) return;
        leaf.disabled = false;
        if (index === leaves.length - 1) finishUnfold();
      }, index * stagger + duration);
      unfoldTimers.add(timer);
    });
    status.focus({ preventScroll: true });
    // The final fallback settles the whole plant even if a browser interrupts CSS animation events.
    const fallback = window.setTimeout(finishUnfold, (leaves.length - 1) * stagger + duration + 250);
    unfoldTimers.add(fallback);
  }

  trigger.addEventListener("click", () => {
    if (dialog.open) return;
    resetExperience();
    dialog.showModal();
    title.focus({ preventScroll: true });
  });
  unfoldButton.addEventListener("click", unfold);
  leaves.forEach((leaf) => {
    leaf.addEventListener("click", () => showLeafMessage(leaf.dataset.cloverLeaf, true));
  });
  anotherButton.addEventListener("click", () => {
    if (selectedLeaf) showLeafMessage(selectedLeaf, false);
  });
  chooseAnotherButton.addEventListener("click", () => {
    plaque.hidden = true;
    frame.classList.remove("has-selected-leaf");
    const selected = leaves.find((leaf) => leaf.dataset.cloverLeaf === selectedLeaf);
    (selected || leaves[0]).focus({ preventScroll: true });
  });
  dialog.querySelectorAll("[data-clover-close]").forEach((button) => {
    button.addEventListener("click", () => dialog.close());
  });
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    dialog.close();
  });
  dialog.addEventListener("close", () => {
    resetExperience();
    trigger.focus({ preventScroll: true });
  });
  motionPreference?.addEventListener?.("change", (event) => {
    if (event.matches && unfolded) finishUnfold();
  });
})();
