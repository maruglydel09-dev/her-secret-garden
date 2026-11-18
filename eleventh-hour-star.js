(() => {
  "use strict";

  const trigger = document.getElementById("star-that-fell-the-wrong-way-open");
  const dialog = document.getElementById("star-that-fell-the-wrong-way-dialog");
  if (!trigger || !dialog) return;

  const sky = document.getElementById("star-journey-sky");
  const star = document.getElementById("star-journey-star");
  const startButton = document.getElementById("star-journey-start");
  const guideButton = document.getElementById("star-journey-guide");
  const status = document.getElementById("star-journey-status");
  const completion = document.getElementById("star-journey-completion");
  const constellationName = document.getElementById("star-constellation-name");
  const constellationLine = document.getElementById("star-constellation-line");
  const constellations = [...dialog.querySelectorAll(".star-constellation")];
  const positions = [
    [12, 84], [26, 74], [42, 60], [58, 45], [75, 29], [88, 17]
  ];
  const stories = [
    { key: "key", name: "The Key to a Small Somewhere", line: "Some doors open only after we have been brave enough to look up." },
    { key: "clover", name: "The Clover in the Sky", line: "A little luck can look like finding your way together." },
    { key: "dragon", name: "The Dragon Who Looked Up", line: "Even tiny dragons know that chocolate tastes better after an adventure." },
    { key: "hourglass", name: "The Upside-Down Hourglass", line: "Time made room for one more kind thing." },
    { key: "lantern", name: "The Lantern of Almost-Midnight", line: "A small light is enough to help a traveler feel less alone." }
  ];
  let step = 0;
  let active = false;
  let lastStory = -1;

  function placeStar() {
    const [x, y] = positions[step];
    star.style.left = `${x}%`;
    star.style.top = `${y}%`;
    star.setAttribute("aria-label", step < 5
      ? `Tap to guide the star upward, step ${step + 1} of 5`
      : "The star has found its constellation");
    sky.dataset.progress = String(step);
  }

  function resetJourney() {
    step = 0;
    active = false;
    sky.dataset.progress = "0";
    delete sky.dataset.complete;
    completion.hidden = true;
    guideButton.hidden = true;
    startButton.hidden = false;
    startButton.disabled = false;
    star.disabled = true;
    constellations.forEach((group) => { group.setAttribute("hidden", ""); });
    status.textContent = "The star is resting. When you are ready, invite it to begin.";
    placeStar();
  }

  function beginJourney() {
    if (active) return;
    step = 0;
    active = true;
    startButton.hidden = true;
    guideButton.hidden = false;
    star.disabled = false;
    placeStar();
    status.textContent = "The star is ready. Guide it upward one little step at a time.";
    guideButton.focus();
  }

  function finishJourney() {
    const choices = stories.map((story, index) => index).filter((index) => index !== lastStory);
    const selected = choices[Math.floor(Math.random() * choices.length)];
    const story = stories[selected];
    lastStory = selected;
    const group = constellations.find((item) => item.dataset.constellation === story.key);
    if (group) group.removeAttribute("hidden");
    sky.dataset.complete = "true";
    active = false;
    star.disabled = true;
    guideButton.hidden = true;
    completion.hidden = false;
    constellationName.textContent = story.name;
    constellationLine.textContent = story.line;
    status.textContent = `${story.name} has appeared among the stars.`;
    document.getElementById("star-journey-again").focus();
  }

  function guideStep() {
    if (!active || step >= 5) return;
    step += 1;
    placeStar();
    if (step === 5) {
      finishJourney();
      return;
    }
    status.textContent = [
      "A little higher, and the night makes room.",
      "The star is following the silver curve.",
      "A few more gentle steps, and home will shine.",
      "Nearly there. The sky has begun to recognize its traveler."
    ][step - 1];
  }

  trigger.addEventListener("click", () => {
    resetJourney();
    if (!dialog.open) dialog.showModal();
    document.getElementById("star-story-title").focus();
  });
  startButton.addEventListener("click", beginJourney);
  guideButton.addEventListener("click", guideStep);
  star.addEventListener("click", guideStep);
  document.getElementById("star-journey-again").addEventListener("click", () => {
    resetJourney();
    beginJourney();
  });
  dialog.querySelectorAll("[data-star-close]").forEach((button) => {
    button.addEventListener("click", () => dialog.close());
  });
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    dialog.close();
  });
  dialog.addEventListener("close", () => {
    resetJourney();
    trigger.focus();
  });

  resetJourney();
})();
