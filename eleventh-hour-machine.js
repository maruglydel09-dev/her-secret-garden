/* A local, in-memory curiosity machine for The Eleventh Hour. */
(() => {
  "use strict";

  const trigger = document.getElementById("coincidence-machine-open");
  const dialog = document.getElementById("coincidence-machine-dialog");
  const title = document.getElementById("coincidence-machine-title");
  const stage = document.getElementById("coincidence-machine-stage");
  const turnButton = document.getElementById("coincidence-machine-turn");
  const crankButton = document.getElementById("coincidence-machine-crank");
  const status = document.getElementById("coincidence-machine-status");
  const result = document.getElementById("coincidence-machine-result");
  const resultTheme = document.getElementById("machine-result-theme");
  const resultSymbol = document.getElementById("machine-result-symbol");
  const resultName = document.getElementById("machine-result-name");
  const resultDescription = document.getElementById("machine-result-description");
  const resultMessage = document.getElementById("machine-result-message");
  const traySurprise = document.getElementById("machine-tray-surprise");
  const traySymbol = document.getElementById("machine-tray-symbol");
  if (!trigger || !dialog || !title || !stage || !turnButton || !crankButton || !status ||
      !result || !resultTheme || !resultSymbol || !resultName || !resultDescription || !resultMessage ||
      !traySurprise || !traySymbol) return;

  const surprises = Object.freeze([
    { theme: "Little Luck", name: "Ladybug, Appointment at Four", symbol: "✿", description: "A very punctual ladybug emerged with a tiny paper calendar and no explanation for the meeting.", message: "You are allowed to arrive at your own pace." },
    { theme: "Little Luck", name: "A Clover in the Wrong Pocket", symbol: "☘", description: "The machine found a velvet pocket with no coat attached and one clover tucked inside.", message: "A good thing can find you by a curious route." },
    { theme: "Little Luck", name: "Penny with Questionable Credentials", symbol: "◉", description: "A brass-colored penny arrived wearing a miniature badge that says ‘Probably Official.’", message: "You do not need a certificate to be enough." },
    { theme: "Little Luck", name: "Rainbow Fragment in Velvet", symbol: "◒", description: "A curved sliver of color rested in a soft envelope and politely declined to explain the weather.", message: "Small bright things count, even on cloudy days." },
    { theme: "Little Luck", name: "The Button from Another Coat", symbol: "✤", description: "One gold button rolled out, certain it belonged to a coat that has not met it yet.", message: "Some connections take the scenic route." },
    { theme: "Little Luck", name: "Acorn with a Tiny Umbrella", symbol: "♧", description: "A polished acorn arrived beneath an umbrella sized for someone with excellent manners.", message: "You can make a little shelter wherever you are." },
    { theme: "Impossible Objects", name: "A Spare Minute from Yesterday", symbol: "◷", description: "The machine returned a quiet minute, carefully folded and stamped ‘found behind Tuesday.’", message: "Rest does not have to be earned by finishing everything." },
    { theme: "Impossible Objects", name: "Key to a Door Not Yet Here", symbol: "⚿", description: "A small brass key arrived with a note saying the door is still considering its options.", message: "You can wait until the next step becomes clear." },
    { theme: "Impossible Objects", name: "Borrowed Moonlight, Bottled", symbol: "☾", description: "A glass vial glimmered softly. The label promises it is only borrowed until morning.", message: "A little light can be enough for this moment." },
    { theme: "Impossible Objects", name: "Paperclip Holding Two Coincidences", symbol: "∞", description: "Two unrelated scraps were clipped together; both insist the meeting was accidental.", message: "Unexpected company can still be welcome." },
    { theme: "Impossible Objects", name: "Map to the Nearest Maybe", symbol: "⌖", description: "A map with one dotted path and no destination folded itself into the output tray.", message: "You can begin before you know the whole way." },
    { theme: "Impossible Objects", name: "A Teacup for a Cloud", symbol: "☁", description: "A tiny porcelain cup appeared, sized for a cloud with a very small tea break.", message: "Even passing thoughts deserve a moment of kindness." },
    { theme: "Small Comforts", name: "Pocket-Sized Sunrise", symbol: "☼", description: "A warm amber disc rose from the tray, bringing its own very manageable morning.", message: "You may begin again in small ways." },
    { theme: "Small Comforts", name: "Cup of Almost-Courage", symbol: "♨", description: "A little cup steamed with the scent of cinnamon and the feeling of trying one gentle thing.", message: "Courage can be quiet and still count." },
    { theme: "Small Comforts", name: "Umbrella for Cloudy Thoughts", symbol: "☂", description: "A lavender umbrella opened over absolutely nothing, just in case the nothing needed shelter.", message: "You can be gentle with yourself before the weather clears." },
    { theme: "Small Comforts", name: "Folded Note from Tomorrow", symbol: "✉", description: "The note contains no schedule, only a small reminder to drink some water and unclench your shoulders.", message: "The next moment can hold one kind thing." },
    { theme: "Small Comforts", name: "A Pillow for One Tired Idea", symbol: "♡", description: "A tiny plum-colored cushion arrived for an idea that has been thinking very hard.", message: "It is fine to pause before you solve anything." },
    { theme: "Small Comforts", name: "A Lantern with a Soft Voice", symbol: "♧", description: "The lantern glows just brightly enough to find the slippers beside the bed.", message: "You do not have to light the whole road tonight." },
    { theme: "Dragon Department", name: "Chocolate Wrapper, Official Treasure", symbol: "◇", description: "A gold-stamped wrapper emerged empty, but the machine insists its former contents were magnificent.", message: "Tiny delights are still worth noticing." },
    { theme: "Dragon Department", name: "Receipt for One Missing Cookie", symbol: "▤", description: "The receipt lists one cookie, paid in crumbs, and bears a suspiciously floury fingerprint.", message: "A small mistake does not define the whole story." },
    { theme: "Dragon Department", name: "Imaginary Lavender Scale Charm", symbol: "✧", description: "A lavender glass charm shaped like a scale appeared, purely imaginary and made for a pocket-sized collection.", message: "Make-believe can be a lovely place to rest a thought." },
    { theme: "Dragon Department", name: "Emergency Chocolate Magic Certificate", symbol: "✦", description: "The certificate authorizes one square of chocolate for ceremonial emergencies. The seal is a cocoa bean.", message: "A little comfort need not justify its existence." },
    { theme: "Dragon Department", name: "Teaspoon for a Dragon-Sized Yawn", symbol: "⌁", description: "A silver spoon arrived with a note: ‘For measuring one very small afternoon nap.’", message: "Rest is a perfectly respectable plan." },
    { theme: "Dragon Department", name: "The Cookie Crumb Compass", symbol: "✣", description: "A tiny compass points toward the nearest biscuit tin, though its accuracy is mostly crumb-based.", message: "Sometimes a little direction is plenty." }
  ]);

  let running = false;
  let lastResultIndex = -1;
  let runTimer = 0;

  function finishTurn() {
    runTimer = 0;
    if (!dialog.open || !running) return;
    const choices = surprises.map((_surprise, index) => index).filter((index) => index !== lastResultIndex);
    const selectedIndex = choices[Math.floor(Math.random() * choices.length)];
    const surprise = surprises[selectedIndex];
    lastResultIndex = selectedIndex;
    resultTheme.textContent = surprise.theme;
    resultSymbol.textContent = surprise.symbol;
    traySymbol.textContent = surprise.symbol;
    traySurprise.removeAttribute("hidden");
    resultName.textContent = surprise.name;
    resultDescription.textContent = surprise.description;
    resultMessage.textContent = surprise.message;
    result.hidden = false;
    stage.classList.remove("is-running");
    stage.setAttribute("aria-busy", "false");
    running = false;
    turnButton.disabled = false;
    crankButton.disabled = false;
    status.textContent = `The machine produced: ${surprise.name}.`;
  }

  function turnMachine() {
    if (!dialog.open || running) return;
    running = true;
    turnButton.disabled = true;
    crankButton.disabled = true;
    result.hidden = true;
    traySurprise.setAttribute("hidden", "");
    traySymbol.textContent = "";
    stage.classList.add("is-running");
    stage.setAttribute("aria-busy", "true");
    status.textContent = "The brass gears are turning. Something is on its way.";
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reducedMotion) {
      finishTurn();
      return;
    }
    runTimer = window.setTimeout(finishTurn, 1350);
  }

  function cleanupTurn() {
    window.clearTimeout(runTimer);
    runTimer = 0;
    running = false;
    stage.classList.remove("is-running");
    stage.setAttribute("aria-busy", "false");
    turnButton.disabled = false;
    crankButton.disabled = false;
    result.hidden = true;
    resultTheme.textContent = "";
    resultSymbol.textContent = "";
    resultName.textContent = "";
    resultDescription.textContent = "";
    resultMessage.textContent = "";
    status.textContent = "The machine is waiting for a curious hand.";
  }

  trigger.addEventListener("click", () => {
    if (dialog.open) return;
    cleanupTurn();
    dialog.showModal();
    title.focus({ preventScroll: true });
  });
  turnButton.addEventListener("click", turnMachine);
  crankButton.addEventListener("click", turnMachine);
  dialog.querySelectorAll("[data-machine-close]").forEach((button) => {
    button.addEventListener("click", () => dialog.close());
  });
  dialog.addEventListener("cancel", (event) => {
    event.preventDefault();
    dialog.close();
  });
  dialog.addEventListener("close", () => {
    cleanupTurn();
    trigger.focus({ preventScroll: true });
  });
})();
