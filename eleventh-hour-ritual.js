/* Temporary, in-memory wish ritual for The Minute That Doesn't Exist. */
(() => {
  "use strict";

  const realm = document.getElementById("eleventhHour");
  const trigger = document.getElementById("minute-that-doesnt-exist-open");
  const dialog = document.getElementById("minute-that-doesnt-exist-ritual");
  const title = document.getElementById("minute-ritual-title");
  const wishInput = document.getElementById("minute-written-wish");
  const counter = document.getElementById("minute-written-counter");
  const releaseWritten = dialog?.querySelector('[data-minute-release="written"]');
  const completionMessage = document.getElementById("minute-completion-message");
  const clockStage = realm?.querySelector(".eleventh-hour-clock-stage");
  const views = [...(dialog?.querySelectorAll("[data-minute-view]") || [])];
  if (!realm || !trigger || !dialog || !title || !wishInput || !counter || !releaseWritten || !completionMessage || !clockStage || !views.length) return;

  let pulseTimer = 0;

  function showView(name, focusTarget) {
    views.forEach((view) => { view.hidden = view.dataset.minuteView !== name; });
    (focusTarget || title).focus({ preventScroll: true });
  }

  function updateWrittenControls() {
    counter.value = wishInput.value.length + " / " + wishInput.maxLength;
    releaseWritten.disabled = !wishInput.value.trim();
  }

  function clearWrittenWish() {
    wishInput.value = "";
    updateWrittenControls();
  }

  function closeRitual() {
    if (!dialog.open) return;
    if (wishInput.value.length && !window.confirm("Discard this unwritten wish and close the ritual? It has not been saved.")) {
      showView("written", wishInput);
      return;
    }
    clearWrittenWish();
    showView("choices", title);
    dialog.close();
  }

  function releaseWish(kind) {
    if (kind === "written" && !wishInput.value.trim()) {
      updateWrittenControls();
      wishInput.focus({ preventScroll: true });
      return;
    }

    clearTimeout(pulseTimer);
    realm.classList.remove("is-wish-pulsing");
    // Restart the subtle pulse for each release without retaining any wish text.
    void clockStage.offsetWidth;
    realm.classList.add("is-wish-pulsing");
    pulseTimer = window.setTimeout(() => realm.classList.remove("is-wish-pulsing"), 2600);
    completionMessage.textContent = kind === "silent"
      ? "Some wishes are meant to remain beautifully unspoken."
      : "The stars have carried your words into the quiet.";
    clearWrittenWish();
    showView("complete", completionMessage);
  }

  trigger.addEventListener("click", () => {
    if (dialog.open) return;
    clearWrittenWish();
    dialog.showModal();
    showView("choices", title);
  });

  wishInput.addEventListener("input", updateWrittenControls);
  dialog.querySelectorAll("[data-minute-choice]").forEach((button) => {
    button.addEventListener("click", () => {
      const choice = button.dataset.minuteChoice;
      if (choice === "silent") showView("silent", document.getElementById("minute-silent-title"));
      if (choice === "written") {
        updateWrittenControls();
        showView("written", wishInput);
      }
    });
  });
  dialog.querySelectorAll("[data-minute-release]").forEach((button) => {
    button.addEventListener("click", () => releaseWish(button.dataset.minuteRelease));
  });
  dialog.querySelectorAll("[data-minute-back]").forEach((button) => {
    button.addEventListener("click", () => showView("choices", document.getElementById("minute-ritual-choices-title")));
  });
  dialog.querySelectorAll("[data-minute-close]").forEach((button) => {
    button.addEventListener("click", closeRitual);
  });
  dialog.querySelector("[data-minute-repeat]")?.addEventListener("click", () => showView("choices", document.getElementById("minute-ritual-choices-title")));
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    closeRitual();
  });
  dialog.addEventListener("close", () => {
    clearWrittenWish();
    trigger.focus({ preventScroll: true });
  });

  updateWrittenControls();
})();
