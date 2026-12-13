
/* HER SECRET GARDEN: ENTRANCE AND SCREEN NAVIGATION */

const openButton = document.getElementById("openGate");
const gate = document.querySelector(".gate");
const gateScene = document.querySelector(".gate-scene");
const entrance = document.getElementById("entrance");
const welcomeIntro = document.getElementById("welcomeIntro");
const gateContent = document.getElementById("gateContent");
const gardenLoading = document.getElementById("gardenLoading");
const welcome = document.getElementById("welcome");
const flowerMeadow = document.getElementById("flowerMeadow");
const lettersCottage = document.getElementById("lettersCottage");
const fireflyWishes = document.getElementById("fireflyWishes");
const soundtrack = document.getElementById("soundtrack");
const birthdayRoom = document.getElementById("birthdaySurprise");
const solacewoodRoom = document.getElementById("solacewood");
const fairyMazeRoom = document.getElementById("fairyMaze");
const starlightObservatoryRoom = document.getElementById("starlightObservatory");
const dragonsDen = document.getElementById("dragonsDen");
const somewhereBetween = document.getElementById("somewhereBetween");
const enchantedArtStudio = document.getElementById("enchantedArtStudio");
const whisperingQuill = document.getElementById("whisperingQuill");
const eleventhHour = document.getElementById("eleventhHour");
const bureauOfLostThings = document.getElementById("bureauOfLostThings");
const livingStorybook = document.getElementById("livingStorybook");
const littleWonders = document.getElementById("littleWonders");
const littleWondersBack = document.getElementById("littleWondersBack");
const birthdayTarget = new Date("2026-11-21T16:00:00Z");

const DESTINATION_DISCOVERIES_KEY = "herSecretGardenDiscoveredDestinations";
const DESTINATION_DISCOVERY_REGISTRY = [
  { id: "flowerMeadow", name: "The Flower Meadow", icon: "🌷" },
  { id: "fireflyWishes", name: "The Firefly Wishes", icon: "🪄" },
  { id: "lettersCottage", name: "The Letters Cottage", icon: "💌" },
  { id: "soundtrack", name: "The Soundtrack", icon: "🎵" },
  { id: "birthdaySurprise", name: "A Birthday Surprise", icon: "🎂" },
  { id: "solacewood", name: "The Solacewood", icon: "🌿" },
  { id: "fairyMaze", name: "The Lost Fairy's Maze", icon: "🧚" },
  { id: "starlightObservatory", name: "The Starlight Observatory", icon: "🔭" },
  { id: "dragonsDen", name: "Miffy's Cozy Room", icon: "🐰" },
  { id: "somewhereBetween", name: "The Somewhere Between", icon: "☁" },
  { id: "enchantedArtStudio", name: "Enchanted Art Studio", icon: "🎨", quarter: "Creative Quarter" },
  { id: "whisperingQuill", name: "Whispering Quill", icon: "✒️", quarter: "Creative Quarter" },
  { id: "eleventhHour", name: "The Eleventh Hour", icon: "🍀" },
  { id: "bureauOfLostThings", name: "The Bureau of Lost Things", icon: "🗝️", quarter: "Creative Quarter" },
  { id: "livingStorybook", name: "Mimi’s Living Storybook", icon: "📖", quarter: "Creative Quarter" },
  { id: "littleWonders", name: "Mimi’s Little Wonders", icon: "✨", quarter: "Creative Quarter" }
];
const destinationDiscoveryIds = new Set(
  DESTINATION_DISCOVERY_REGISTRY.map((destination) => destination.id)
);

function loadDiscoveredDestinationIds() {
  try {
    const savedIds = JSON.parse(
      localStorage.getItem(DESTINATION_DISCOVERIES_KEY) || "[]"
    );

    return new Set(
      Array.isArray(savedIds)
        ? savedIds.filter((id) => typeof id === "string" && destinationDiscoveryIds.has(id))
        : []
    );
  } catch (error) {
    console.warn("Could not load discovered destinations:", error);
    return new Set();
  }
}

const discoveredDestinationIds = loadDiscoveredDestinationIds();
// Keep the Bureau visitable on every visit without persisting its discovery.
discoveredDestinationIds.add("bureauOfLostThings");
discoveredDestinationIds.add("livingStorybook");

function saveDiscoveredDestinationIds() {
  try {
    localStorage.setItem(
      DESTINATION_DISCOVERIES_KEY,
      JSON.stringify([...discoveredDestinationIds].filter((id) => id !== "bureauOfLostThings"))
    );
    return true;
  } catch (error) {
    console.warn("Could not save discovered destinations:", error);
    return false;
  }
}

function recordDestinationDiscovery(id) {
  if (!destinationDiscoveryIds.has(id) || discoveredDestinationIds.has(id)) {
    return false;
  }

  discoveredDestinationIds.add(id);
  if (!saveDiscoveredDestinationIds()) {
    discoveredDestinationIds.delete(id);
    return false;
  }

  refreshEnchantedMap();
  return true;
}

const enchantedMapInterface = document.getElementById("enchantedMapInterface");
const enchantedMapLandmarks = document.getElementById("enchantedMapLandmarks");
const welcomeDestinationNavigation = document.getElementById("welcomeDestinationNavigation");

function syncDiscoveredDestinationIds() {
  const latestDiscoveredIds = loadDiscoveredDestinationIds();
  latestDiscoveredIds.forEach((id) => discoveredDestinationIds.add(id));
}

function renderEnchantedMapLandmarks() {
  if (!enchantedMapLandmarks) return;

  enchantedMapLandmarks.setAttribute("role", "group");
  enchantedMapLandmarks.replaceChildren();

  DESTINATION_DISCOVERY_REGISTRY.forEach((destination) => {
    const isDiscovered = discoveredDestinationIds.has(destination.id);
    const landmark = isDiscovered
      ? document.createElement("button")
      : document.createElement("div");

    landmark.className = isDiscovered
      ? "enchanted-map-landmark is-discovered"
      : "enchanted-map-landmark is-undiscovered";

    if (isDiscovered) {
      landmark.type = "button";
      landmark.dataset.mapDestination = destination.id;
      landmark.setAttribute("aria-label", `Visit ${destination.name}`);

      const icon = document.createElement("span");
      icon.className = "enchanted-map-landmark-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = destination.icon;

      const name = document.createElement("span");
      name.className = "enchanted-map-landmark-name";
      name.textContent = destination.name;
      landmark.append(icon, name);
      landmark.style.cssText = "box-sizing:border-box;width:100%;display:flex;align-items:center;gap:10px;min-width:0;min-height:64px;padding:12px;border:1px solid rgba(214,185,111,.72);border-radius:14px;background:linear-gradient(135deg,rgba(86,52,119,.8),rgba(33,21,46,.94));color:#F3E8C9;text-align:left;cursor:pointer;box-shadow:inset 0 0 14px rgba(214,185,111,.1);";
      icon.style.cssText = "flex:0 0 auto;font-size:24px;filter:drop-shadow(0 0 7px rgba(243,216,144,.45));";
      name.style.cssText = "min-width:0;font-family:Georgia,serif;font-size:14px;line-height:1.35;overflow-wrap:anywhere;";
    } else {
      landmark.setAttribute("role", "img");
      landmark.setAttribute("aria-label", `${destination.name}, not yet discovered`);
      landmark.setAttribute("aria-disabled", "true");

      const mysteryMark = document.createElement("span");
      mysteryMark.className = "enchanted-map-landmark-mystery";
      mysteryMark.setAttribute("aria-hidden", "true");
      mysteryMark.textContent = "?";

      const name = document.createElement("span");
      name.className = "enchanted-map-landmark-name";
      name.textContent = destination.name;

      landmark.append(mysteryMark, name);
      landmark.style.cssText = "box-sizing:border-box;width:100%;display:flex;align-items:center;gap:10px;min-width:0;min-height:64px;padding:12px;border:1px dashed rgba(214,185,111,.38);border-radius:14px;background:linear-gradient(135deg,rgba(86,52,119,.25),rgba(16,27,53,.55));color:rgba(232,221,245,.8);user-select:none;";
      mysteryMark.style.cssText = "flex:0 0 auto;font-family:Georgia,serif;font-size:22px;text-shadow:0 0 15px rgba(232,221,245,.5);";
      name.style.cssText = "min-width:0;font-family:Georgia,serif;font-size:14px;line-height:1.35;overflow-wrap:anywhere;";
    }

    enchantedMapLandmarks.appendChild(landmark);
  });
}

function refreshEnchantedMap() {
  syncDiscoveredDestinationIds();
  renderEnchantedMapLandmarks();
}


/* Miffy keepsakes — preserve the existing storage key so saved treasures remain available. */
const DRAGON_KEEPSAKE_STORAGE_KEY = "herSecretGardenDragonKeepsakes_v1";
const DRAGON_DELIVERIES = [
  { id: "moonbutton", title: "A moon-shaped button", note: "Miffy found it tucked beneath a fern. It is cool to the touch and shines when held up to the moon." },
  { id: "ribbon", title: "A little violet ribbon", note: "A ribbon from somewhere between the trees. Miffy insists it looked lonely without a home." },
  { id: "bellseed", title: "A silver bell-seed", note: "It gives one tiny chime whenever someone remembers a kind moment." }
];
const DRAGON_TRAILS = [
  { id: "pawprints", title: "The pawprints by the old roots", note: "The prints lead to a smooth pebble, warm with a little stored sunlight." },
  { id: "feather", title: "The feather caught in a crystal", note: "Behind it, Miffy left a folded note: 'I was exploring. I brought you back a piece of the sky.'" },
  { id: "stardust", title: "The glittering trail", note: "The last sparkles gather around a tiny star-shaped keepsake. Miffy looks very proud." }
];
function loadDragonKeepsakes() {
  try {
    const saved = JSON.parse(localStorage.getItem(DRAGON_KEEPSAKE_STORAGE_KEY) || "null");
    if (!saved || saved.version !== 1) return { version: 1, deliveries: [], trails: [], chest: [] };
    return {
      version: 1,
      deliveries: Array.isArray(saved.deliveries) ? saved.deliveries.filter(id => DRAGON_DELIVERIES.some(item => item.id === id)) : [],
      trails: Array.isArray(saved.trails) ? saved.trails.filter(id => DRAGON_TRAILS.some(item => item.id === id)) : [],
      chest: Array.isArray(saved.chest) ? saved.chest.filter(item => item && typeof item.id === "string" && typeof item.title === "string" && typeof item.note === "string").slice(0, 12) : []
    };
  } catch (error) {
    console.warn("Could not load dragon keepsakes:", error);
    return { version: 1, deliveries: [], trails: [], chest: [] };
  }
}
const dragonKeepsakeProgress = loadDragonKeepsakes();
function saveDragonKeepsakes() {
  try { localStorage.setItem(DRAGON_KEEPSAKE_STORAGE_KEY, JSON.stringify(dragonKeepsakeProgress)); return true; }
  catch (error) { console.warn("Could not save dragon keepsakes:", error); return false; }
}
function renderDragonKeepsakes(message = "") {
  const list = document.getElementById("dragonKeepsakeItems");
  const count = document.getElementById("dragonKeepsakeCount");
  const status = document.getElementById("dragonKeepsakeMessage");
  const growth = document.getElementById("dragonGrowthNote");
  if (!list || !count || !status) return;
  count.textContent = String(dragonKeepsakeProgress.chest.length);
  list.replaceChildren();
  if (!dragonKeepsakeProgress.chest.length) {
    const empty = document.createElement("p"); empty.className = "dragon-keepsake-empty";
    empty.textContent = "The chest is waiting for its first little treasure."; list.appendChild(empty);
  } else {
    dragonKeepsakeProgress.chest.forEach(item => {
      const card = document.createElement("article"); card.className = "dragon-keepsake-item";
      const title = document.createElement("h5"); title.textContent = item.title;
      const note = document.createElement("p"); note.textContent = item.note;
      card.append(title, note); list.appendChild(card);
    });
  }
  const stage = Math.min(3, Math.floor(dragonKeepsakeProgress.chest.length / 2));
  const character = document.querySelector("#academyDragonPortrait .academy-dragon-character");
  if (character) character.dataset.keepsakeGrowth = String(stage);
  if (growth) growth.textContent = ["Miffy is still a tiny explorer, collecting courage one little adventure at a time.", "Miffy has started carrying a tiny satchel. A few new places feel less mysterious now.", "Miffy moves with a little more confidence. Her keepsake chest is becoming a treasured collection.", "Miffy has become a well-practised little wanderer, with a sparkle of adventure in every step."][stage];
  status.textContent = message || (dragonKeepsakeProgress.chest.length ? "Miffy has been busy. Every object has a little story." : "A tiny pawprint is pressed into the dust beside the chest.");
}
function addDragonKeepsake(item) {
  if (dragonKeepsakeProgress.chest.some(saved => saved.id === item.id)) return false;
  dragonKeepsakeProgress.chest.push(item);
  saveDragonKeepsakes();
  return true;
}
document.getElementById("dragonsDen")?.addEventListener("click", event => {
  const button = event.target instanceof Element ? event.target.closest("[data-dragon-keepsake-action]") : null;
  if (!button) return;
  const action = button.dataset.dragonKeepsakeAction;
  if (action === "delivery") {
    const item = DRAGON_DELIVERIES.find(entry => !dragonKeepsakeProgress.deliveries.includes(entry.id));
    if (!item) { renderDragonKeepsakes("Miffy has already delivered every little parcel she found. She is now investigating the snack cupboard."); return; }
    dragonKeepsakeProgress.deliveries.push(item.id); addDragonKeepsake(item);
    renderDragonKeepsakes("A soft thump at the chest! Miffy has left you " + item.title + ".");
  } else if (action === "trail") {
    const item = DRAGON_TRAILS.find(entry => !dragonKeepsakeProgress.trails.includes(entry.id));
    if (!item) { renderDragonKeepsakes("All three trails have been followed. Miffy is curled up beside the chest, pleased with the adventure."); return; }
    dragonKeepsakeProgress.trails.push(item.id); addDragonKeepsake(item);
    renderDragonKeepsakes(item.note);
  }
});
renderDragonKeepsakes();

/* THE SOMEWHERE BETWEEN — a small persistent exploration, separate from maze progress. */
const BETWEEN_STORAGE_KEY = "herSecretGardenSomewhereBetween_v1";
const BETWEEN_SKIES = [
  { name: "Lavender Hour", line: "The sky is resting in its lavender hour." },
  { name: "The Gold Drift", line: "Gold light slides beneath the floating islands." },
  { name: "Blueglass Night", line: "The clouds turn blueglass; hidden reflections begin to wake." }
];
const BETWEEN_ISLANDS = {
  hush: { title: "A bell from the Hush Isles", note: "A tiny bell that rings only when the world is quiet." },
  stair: { title: "A step from the Unfinished Stair", note: "A smooth stone step, small enough to keep in a pocket." },
  glass: { title: "A leaf from the Glass Orchard", note: "A transparent leaf holding a reflection of a place not yet visited." }
};
function loadBetweenProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(BETWEEN_STORAGE_KEY) || "null");
    return { version: 1, sky: Number.isInteger(saved?.sky) ? ((saved.sky % 3) + 3) % 3 : 0,
      found: Array.isArray(saved?.found) ? [...new Set(saved.found.filter(id => Object.prototype.hasOwnProperty.call(BETWEEN_ISLANDS, id)))] : [] };
  } catch (error) { console.warn("Could not load Somewhere Between progress:", error); return { version: 1, sky: 0, found: [] }; }
}
const betweenProgress = loadBetweenProgress();
function saveBetweenProgress() {
  try { localStorage.setItem(BETWEEN_STORAGE_KEY, JSON.stringify(betweenProgress)); return true; }
  catch (error) { console.warn("Could not save Somewhere Between progress:", error); return false; }
}
function renderSomewhereBetween(message = "") {
  const sky = BETWEEN_SKIES[betweenProgress.sky];
  const betweenScreen = document.getElementById("somewhereBetween");
  if (betweenScreen) betweenScreen.dataset.sky = ["lavender", "gold", "blueglass"][betweenProgress.sky];
  const skyText = document.getElementById("betweenSkyState");
  const progressText = document.getElementById("betweenProgress");
  const keepsakes = document.getElementById("betweenKeepsakes");
  if (skyText) skyText.textContent = sky.line;
  if (progressText) progressText.textContent = message || (betweenProgress.found.length === 3 ? "All three islands have shared their keepsakes with you." : betweenProgress.found.length + " of 3 island keepsakes found. The paths will wait.");
  if (keepsakes) {
    keepsakes.replaceChildren();
    betweenProgress.found.forEach(id => {
      const item = BETWEEN_ISLANDS[id]; const chip = document.createElement("span");
      chip.textContent = "◇ " + item.title; keepsakes.appendChild(chip);
    });
    if (!betweenProgress.found.length) { const empty = document.createElement("span"); empty.textContent = "◇ The little record is still empty."; keepsakes.appendChild(empty); }
  }
  const glassButton = document.querySelector('[data-between-explore="glass"]');
  if (glassButton) glassButton.disabled = betweenProgress.sky < 2 && !betweenProgress.found.includes("glass");
  const glassResult = document.getElementById("betweenResultGlass");
  if (glassResult && !betweenProgress.found.includes("glass")) glassResult.textContent = betweenProgress.sky < 2 ? "The orchard is waiting for Blueglass Night." : "The glass leaves are beginning to shimmer.";
}
document.getElementById("betweenTurnSky")?.addEventListener("click", () => {
  betweenProgress.sky = (betweenProgress.sky + 1) % BETWEEN_SKIES.length; saveBetweenProgress(); renderSomewhereBetween("The islands shift gently as the sky turns to " + BETWEEN_SKIES[betweenProgress.sky].name + ".");
});
document.getElementById("somewhereBetween")?.addEventListener("click", event => {
  const button = event.target instanceof Element ? event.target.closest("[data-between-explore]") : null;
  if (!button) return;
  const id = button.dataset.betweenExplore;
  if (id === "glass" && betweenProgress.sky < 2 && !betweenProgress.found.includes("glass")) {
    renderSomewhereBetween("The Glass Orchard is still reflecting another sky. Turn the sky twice to reach Blueglass Night."); return;
  }
  if (betweenProgress.found.includes(id)) { const visit = document.getElementById("betweenVisit" + id[0].toUpperCase() + id.slice(1)); if (visit) visit.hidden = false; renderSomewhereBetween("You return to a familiar little place. The island seems glad to remember you."); return; }
  betweenProgress.found.push(id); saveBetweenProgress();
  const item = BETWEEN_ISLANDS[id];
  const result = document.getElementById("betweenResult" + id[0].toUpperCase() + id.slice(1));
  if (result) result.textContent = item.note;
  const visit = document.getElementById("betweenVisit" + id[0].toUpperCase() + id.slice(1));
  if (visit) visit.hidden = false;
  renderSomewhereBetween("You found " + item.title.toLowerCase() + ". It has been added to the little record.");
});
document.getElementById("somewhereBetween")?.addEventListener("click", event => {
  const button = event.target instanceof Element ? event.target.closest("[data-between-moment]") : null;
  if (!button) return;
  const action = button.dataset.betweenMoment;
  const messages = {
    hush: "Ding—one soft note drifts over the clouds. The paper bird unfolds its wings and carries the quiet somewhere kind. ♡",
    "stair-up": "You follow the lantern. At the top, the sky opens into a little balcony with room for another beginning.",
    "stair-away": "You take the quieter turn. The steps lead to a sheltered nook where nothing is asking you to hurry.",
    glass: "For one second, the leaf reflects a little garden under a different sky. Maybe a place you will find someday."
  };
  const key = action.startsWith("stair") ? "Stair" : action === "hush" ? "Hush" : "Glass";
  const note = document.getElementById("betweenMoment" + key);
  if (note) note.textContent = messages[action];
  const visit = document.getElementById("betweenVisit" + key);
  if (visit) visit.classList.add("is-awake");
});
const BETWEEN_SECRET_KEY = "herSecretGardenBetweenDiscoveries_v1";
const BETWEEN_SECRET_NOTES = {
  hush: "A firefly has tucked a tiny note beneath the bell: “Even the quietest corners can hold a little wonder.”",
  stair: "A note is folded into the lantern: “You do not have to see the whole staircase. One kind step is enough.”",
  glass: "A message glimmers inside the leaf: “Some beautiful things are still on their way. There is no need to rush them.”"
};
function loadBetweenSecrets() {
  try {
    const saved = JSON.parse(localStorage.getItem(BETWEEN_SECRET_KEY) || "[]");
    return Array.isArray(saved) ? [...new Set(saved.filter(id => Object.prototype.hasOwnProperty.call(BETWEEN_SECRET_NOTES, id)))] : [];
  } catch (error) { console.warn("Could not load Somewhere Between discoveries:", error); return []; }
}
const betweenSecretsFound = loadBetweenSecrets();
function revealBetweenSecret(id) {
  if (!Object.prototype.hasOwnProperty.call(BETWEEN_SECRET_NOTES, id)) return;
  const note = document.getElementById("betweenSecretNote" + id[0].toUpperCase() + id.slice(1));
  const trigger = document.querySelector('[data-between-secret="' + id + '"]');
  if (!note || !trigger) return;
  note.textContent = BETWEEN_SECRET_NOTES[id];
  note.hidden = true;
  let toast = document.getElementById("betweenSecretToast");
  if (!toast) {
    toast = document.createElement("div");
    toast.id = "betweenSecretToast";
    toast.className = "between-secret-toast";
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");

    const message = document.createElement("p");
    message.className = "between-secret-toast-message";
    const close = document.createElement("button");
    close.type = "button";
    close.className = "between-secret-toast-close";
    close.setAttribute("aria-label", "Close hidden discovery");
    close.textContent = "×";
    close.addEventListener("click", () => { toast.hidden = true; });
    toast.append(message, close);
    toast._message = message;
    trigger.insertAdjacentElement("afterend", toast);
  }
  if (toast.parentElement !== trigger.parentElement || toast.previousElementSibling !== trigger) trigger.insertAdjacentElement("afterend", toast);
  const message = toast._message || toast.querySelector(".between-secret-toast-message");
  if (message) message.textContent = BETWEEN_SECRET_NOTES[id];
  toast.hidden = false;
  trigger.classList.add("is-discovered");
  trigger.setAttribute("aria-label", "Hidden note discovered");
  if (!betweenSecretsFound.includes(id)) {
    betweenSecretsFound.push(id);
    try { localStorage.setItem(BETWEEN_SECRET_KEY, JSON.stringify(betweenSecretsFound)); }
    catch (error) { console.warn("Could not save Somewhere Between discoveries:", error); }
  }
}
document.addEventListener("click", event => {
  const target = event.target && event.target.closest ? event.target : event.target && event.target.parentElement;
  const button = target && target.closest ? target.closest("#somewhereBetween [data-between-secret]") : null;
  if (button) {
    event.preventDefault();
    revealBetweenSecret(button.dataset.betweenSecret);
  }
}, true);
betweenSecretsFound.forEach(revealBetweenSecret);
renderSomewhereBetween();

const WELCOME_DESTINATION_GROUPS = [
  {
    id: "gentle-corners",
    title: "The Gentle Corners",
    icon: "🌷",
    description: "For quiet moments, little comforts, and places to simply be.",
    destinations: ["flowerMeadow", "fireflyWishes", "lettersCottage", "soundtrack", "solacewood", "somewhereBetween"]
  },
  {
    id: "adventures-mysteries",
    title: "Adventures & Mysteries",
    icon: "🗝️",
    description: "For curious hearts, hidden clues, and delightfully unexpected paths.",
    destinations: ["fairyMaze", "starlightObservatory", "dragonsDen", "eleventhHour", "bureauOfLostThings"]
  },
  {
    id: "stories-treasures",
    title: "Stories & Little Treasures",
    icon: "📖",
    description: "For memories, surprises, and discoveries worth keeping.",
    destinations: ["livingStorybook", "littleWonders", "birthdaySurprise"]
  },
  {
    id: "creative-quarter",
    title: "The Creative Quarter",
    icon: "🎨",
    description: "A little room for making, writing, and imagining.",
    destinations: ["enchantedArtStudio", "whisperingQuill"]
  }
];

function renderWelcomeDestinationNavigation() {
  if (!welcomeDestinationNavigation) return;

  welcomeDestinationNavigation.replaceChildren();

  const destinationsById = new Map(
    DESTINATION_DISCOVERY_REGISTRY.map((destination) => [destination.id, destination])
  );

  WELCOME_DESTINATION_GROUPS.forEach((category) => {
    const section = document.createElement("section");
    section.className = "welcome-destination-group";
    section.dataset.destinationGroup = category.id;
    section.setAttribute("aria-labelledby", `welcomeGroup-${category.id}`);

    const heading = document.createElement("div");
    heading.className = "welcome-destination-group-heading";

    const symbol = document.createElement("span");
    symbol.className = "welcome-destination-group-icon";
    symbol.setAttribute("aria-hidden", "true");
    symbol.textContent = category.icon;

    const headingCopy = document.createElement("div");
    headingCopy.className = "welcome-destination-group-copy";

    const title = document.createElement("h3");
    title.id = `welcomeGroup-${category.id}`;
    title.textContent = category.title;

    const description = document.createElement("p");
    description.textContent = category.description;

    headingCopy.append(title, description);
    heading.append(symbol, headingCopy);

    const grid = document.createElement("div");
    grid.className = "welcome-destination-grid";

    category.destinations.forEach((destinationId) => {
      const destination = destinationsById.get(destinationId);
      if (!destination) return;

      const button = document.createElement("button");
      button.type = "button";
      button.className = "welcome-destination-button";
      button.dataset.welcomeDestination = destination.id;
      button.setAttribute("aria-label", `Visit ${destination.name}`);

      const icon = document.createElement("span");
      icon.className = "welcome-destination-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = destination.icon;

      const name = document.createElement("span");
      name.className = "welcome-destination-name";
      name.textContent = destination.name;

      const arrow = document.createElement("span");
      arrow.className = "welcome-destination-arrow";
      arrow.setAttribute("aria-hidden", "true");
      arrow.textContent = "↗";

      button.append(icon, name, arrow);
      grid.appendChild(button);
    });

    section.append(heading, grid);
    welcomeDestinationNavigation.appendChild(section);
  });
}

welcomeDestinationNavigation?.addEventListener("click", (event) => {
  const button = event.target instanceof Element
    ? event.target.closest("button[data-welcome-destination]")
    : null;
  if (!button || !welcomeDestinationNavigation.contains(button)) return;

  openDestination(button.dataset.welcomeDestination, button);
});

renderWelcomeDestinationNavigation();

// The Secret Keeper's Letter has its own native modal and content.
const secretKeeperLetterButton = document.getElementById("secretKeeperLetterButton");
const secretKeeperLetterDialog = document.getElementById("secretKeeperLetterDialog");
const closeSecretKeeperLetter = document.getElementById("closeSecretKeeperLetter");

secretKeeperLetterButton?.addEventListener("click", () => {
  if (!secretKeeperLetterDialog || secretKeeperLetterDialog.open) return;
  secretKeeperLetterDialog.showModal();
  secretKeeperLetterDialog.scrollTop = 0;
  document.getElementById("secretKeeperLetterTitle")?.focus({ preventScroll: true });
});

closeSecretKeeperLetter?.addEventListener("click", () => {
  secretKeeperLetterDialog?.close();
});

// Native Escape cancellation closes the dialog and also fires this event.
secretKeeperLetterDialog?.addEventListener("close", () => {
  secretKeeperLetterButton?.focus({ preventScroll: true });
});

refreshEnchantedMap();

recordDestinationDiscovery("dragonsDen");
recordDestinationDiscovery("eleventhHour");

function hideDestinationScreens(onQuillLeaveReady) {
  if (enchantedArtStudio && !enchantedArtStudio.hidden) {
    if (window.HerSecretGardenArtStudio?.requestLeave() === false) return false;
    window.HerSecretGardenArtStudio?.suspend();
  }
  if (whisperingQuill && !whisperingQuill.hidden &&
      window.HerSecretGardenWhisperingQuill?.requestLeave(onQuillLeaveReady) === false) return false;
  if (flowerMeadow) flowerMeadow.hidden = true;
  if (lettersCottage) lettersCottage.hidden = true;
  if (fireflyWishes) fireflyWishes.hidden = true;
  if (soundtrack) soundtrack.hidden = true;
  if (birthdayRoom) birthdayRoom.hidden = true;
  if (solacewoodRoom) solacewoodRoom.hidden = true;
  if (fairyMazeRoom) fairyMazeRoom.hidden = true;
  if (starlightObservatoryRoom) starlightObservatoryRoom.hidden = true;
  if (dragonsDen) dragonsDen.hidden = true;
  if (somewhereBetween) somewhereBetween.hidden = true;
  if (enchantedArtStudio) enchantedArtStudio.hidden = true;
  if (whisperingQuill) whisperingQuill.hidden = true;
  if (eleventhHour) eleventhHour.hidden = true;
  if (bureauOfLostThings) bureauOfLostThings.hidden = true;
  if (livingStorybook) livingStorybook.hidden = true;
  if (littleWonders) littleWonders.hidden = true;
  closeAcademyPotionLaboratory(false);
  return true;
}

littleWondersBack?.addEventListener("click", () => showWelcome());

function showWelcome(scrollBehavior = "smooth") {
  const activeElement = document.activeElement;
  const activeDestination = activeElement instanceof HTMLElement
    ? activeElement.closest(".destination-screen")
    : null;
  const returnDestination = activeDestination?.id || null;
  const returningFromQuill = Boolean(whisperingQuill && !whisperingQuill.hidden);
  if (hideDestinationScreens(showWelcome) === false) return;
  if (gardenLoading) gardenLoading.hidden = true;
  if (entrance) entrance.hidden = true;
  refreshEnchantedMap();
  if (welcome) welcome.hidden = false;
  const returnButton = returningFromQuill
    ? document.querySelector('[data-welcome-destination="whisperingQuill"]')
    : returnDestination
      ? Array.from(document.querySelectorAll("[data-welcome-destination]"))
          .find((item) => item.dataset.welcomeDestination === returnDestination)
      : null;
  returnButton?.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: scrollBehavior === "auto" ? "auto" : "smooth" });
}

// The apology has been resolved; begin directly with the garden welcome.
if (entrance) entrance.hidden = false;
startGardenWelcomeIntro();

/// Start the welcome introduction only after the apology screen.
function startGardenWelcomeIntro() {
  if (entrance && welcomeIntro && gateContent) {
    entrance.classList.remove("intro-finished");
    gateContent.setAttribute("aria-hidden", "true");

    window.setTimeout(() => {
      entrance.classList.add("intro-finished");
      gateContent.setAttribute("aria-hidden", "false");
    }, 3200);
  }
}

if (openButton) {
  openButton.addEventListener("click", () => {
    // Swing the doors open and move the camera forward through the entrance.
    if (entrance) entrance.classList.add("gate-zooming");
    if (gateScene) gateScene.classList.add("zoom-through");
    if (gate) gate.classList.add("open");

    openButton.textContent = "The garden is opening ♡";
    openButton.disabled = true;

    // Wait for the door swing and forward zoom before showing the loading screen.
    window.setTimeout(() => {
      if (entrance) entrance.hidden = true;
      if (gardenLoading) gardenLoading.hidden = false;

      // Preserve the existing loading-to-garden transition.
      window.setTimeout(() => {
        if (gardenLoading) gardenLoading.hidden = true;
        refreshEnchantedMap();
        if (welcome) welcome.hidden = false;
        window.scrollTo({ top: 0, behavior: "smooth" });
      }, 1500);
    }, 2400);
  });
}

function openDestination(destination, trigger = null) {
  const destinationTrigger = trigger instanceof HTMLElement
    ? trigger
    : document.activeElement instanceof HTMLElement ? document.activeElement : null;
  if (!destinationDiscoveryIds.has(destination)) return false;
  if (destination === "enchantedArtStudio" && enchantedArtStudio && !enchantedArtStudio.hidden) return true;

  if (hideDestinationScreens(() => openDestination(destination)) === false) return false;
  if (welcome) welcome.hidden = true;

  if (destination === "flowerMeadow" && flowerMeadow) {
    flowerMeadow.hidden = false;
  } else if (destination === "lettersCottage" && lettersCottage) {
    lettersCottage.hidden = false;
  }
  else if (destination === "fireflyWishes" && fireflyWishes) {
    fireflyWishes.hidden = false;
  }
  else if (destination === "soundtrack" && soundtrack) {
    soundtrack.hidden = false;
  }
  else if (destination === "birthdaySurprise" && birthdayRoom) {
    birthdayRoom.hidden = false;
    checkBirthdayAccess();
    playBirthdayUnlockCelebration();
  }
  else if (destination === "solacewood" && solacewoodRoom) {
    solacewoodRoom.hidden = false;
  }
  else if (destination === "fairyMaze" && fairyMazeRoom) {
    fairyMazeRoom.hidden = false;
  }
  else if (destination === "starlightObservatory" && starlightObservatoryRoom) {
    starlightObservatoryRoom.hidden = false;
  }
  else if (destination === "somewhereBetween" && somewhereBetween) {
    somewhereBetween.hidden = false;
    renderSomewhereBetween();
    document.getElementById("somewhereBetweenTitle")?.focus({ preventScroll: true });
  }
  else if (destination === "dragonsDen" && dragonsDen) {
    dragonsDen.hidden = false;
    renderAcademyIntroduction();
    setAcademyDragonExpression("neutral");
    greetAcademyDragonOnVisit();
    scheduleMiffyRoomAction();
  }
  else if (destination === "whisperingQuill" && whisperingQuill) {
    whisperingQuill.hidden = false;
    document.getElementById("whispering-quill-title")?.focus({ preventScroll: true });
  }
  else if (destination === "eleventhHour" && eleventhHour) {
    eleventhHour.hidden = false;
    renderEleventhHourDragonCameo();
    document.getElementById("eleventh-hour-title")?.focus({ preventScroll: true });
  }
  else if (destination === "bureauOfLostThings" && bureauOfLostThings) {
    bureauOfLostThings.hidden = false;
    window.HerSecretGardenBureau?.open(destinationTrigger);
  }
  else if (destination === "livingStorybook" && livingStorybook) {
    livingStorybook.hidden = false;
    document.getElementById("storybookTitle")?.focus({ preventScroll: true });
  }
  else if (destination === "littleWonders" && littleWonders) {
    littleWonders.hidden = false;
    document.getElementById("littleWondersHeading")?.focus({ preventScroll: true });
  }

  if (destination === "enchantedArtStudio" && enchantedArtStudio) {
    enchantedArtStudio.hidden = false;
    window.HerSecretGardenArtStudio?.resume();
  }

  const openedDestination = document.getElementById(destination);
  if (
    openedDestination &&
    !openedDestination.hidden &&
    (destination !== "birthdaySurprise" || birthdayUnlockedState)
  ) {
    if (destination !== "bureauOfLostThings") recordDestinationDiscovery(destination);
  }
  // If a destination does not manage its own heading focus, move focus into
  // the newly opened room instead of leaving it on a now-hidden navigation button.
  if (openedDestination && !openedDestination.hidden &&
      !openedDestination.contains(document.activeElement)) {
    const destinationHeading = openedDestination.querySelector("h1, h2");
    const focusTarget = destinationHeading || openedDestination;
    if (!focusTarget.hasAttribute("tabindex")) {
      focusTarget.setAttribute("tabindex", "-1");
    }
    focusTarget.focus({ preventScroll: true });
  }

  const bureauPrefersReducedMotion = destination === "bureauOfLostThings" &&
    window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: bureauPrefersReducedMotion ? "auto" : "smooth" });
  return true;
}

const eleventhHourDragonName = document.getElementById("eleventh-hour-dragon-name");
function renderEleventhHourDragonCameo() {
  if (!eleventhHourDragonName) return;
  const name = window.HerSecretGardenDragonName?.getName?.();
  eleventhHourDragonName.textContent = name || "Miffy";
}
window.addEventListener("her-secret-garden:dragon-name-changed", renderEleventhHourDragonCameo);

// ACADEMY OF MAGICAL MISHAPS: MIFFY COMPANION INTRODUCTION
const ACADEMY_PROGRESS_STORAGE_KEY = "herSecretGardenAcademyProgress";
const ACADEMY_PROGRESS_VERSION = 1;
const ACADEMY_CLUE_IDS = ["footprints", "ingredients", "wrappers"];
const HER_SECRET_GARDEN_DRAGON_NAME_CHANGED_EVENT = "her-secret-garden:dragon-name-changed";

function createEmptyAcademyProgress() {
  return {
    version: ACADEMY_PROGRESS_VERSION,
    discoveredClueIds: [],
    introductionSeen: false,
    dragonName: ""
  };
}

function loadAcademyProgress() {
  try {
    const savedProgress = JSON.parse(
      localStorage.getItem(ACADEMY_PROGRESS_STORAGE_KEY) || "null"
    );

    if (!savedProgress || savedProgress.version !== ACADEMY_PROGRESS_VERSION) {
      return createEmptyAcademyProgress();
    }

    const discoveredClueIds = Array.isArray(savedProgress.discoveredClueIds)
      ? [...new Set(savedProgress.discoveredClueIds.filter((id) => ACADEMY_CLUE_IDS.includes(id)))]
      : [];
    const dragonName = typeof savedProgress.dragonName === "string"
      ? [...savedProgress.dragonName.trim()].slice(0, 32).join("")
      : "";

    return {
      ...savedProgress,
      version: ACADEMY_PROGRESS_VERSION,
      discoveredClueIds,
      introductionSeen: savedProgress.introductionSeen === true,
      dragonName
    };
  } catch (error) {
    console.warn("Could not load Academy progress:", error);
    return createEmptyAcademyProgress();
  }
}

const academyProgress = loadAcademyProgress();
// Miffy is her settled name; there is no longer a naming step.
academyProgress.dragonName = "Miffy";

// Birthday data is populated only after the protected Function authorizes access.
let birthdayContentData = null;

function getSavedAcademyDragonName() {
  return typeof academyProgress.dragonName === "string" ? academyProgress.dragonName : "";
}

function getAcademyDragonDisplayName(fallback = "Miffy") {
  return getSavedAcademyDragonName() || fallback;
}

Object.defineProperty(window, "HerSecretGardenDragonName", {
  configurable: false,
  enumerable: false,
  writable: false,
  value: Object.freeze({
    getName: getSavedAcademyDragonName,
    getDisplayName: getAcademyDragonDisplayName,
    getStickerCollectionLabel() {
      const name = getSavedAcademyDragonName();
      return name ? `${name}'s Treasures` : "Miffy's Treasures";
    }
  })
});

function updateBirthdayDragonNameReferences() {
  const references = birthdayContentData?.messages?.dragonReferences;
  if (!references) return;
  const name = getSavedAcademyDragonName();
  const sentenceName = name || "Miffy";
  const lookalikeLine = document.getElementById("birthdayChocolateDragonLookalikeLine");
  const realDragonPostscript = document.getElementById("birthdayChocolateRealDragonPostscript");
  const realDragonWarning = document.getElementById("birthdayChocolateRealDragonWarning");
  const owlPostscript = document.getElementById("birthdayOwlDragonPostscript");
  if (lookalikeLine) lookalikeLine.textContent = name ? references.lookalikeNamed.replace("{name}", name) : references.lookalikeDefault;
  if (realDragonPostscript) realDragonPostscript.textContent = references.postscript.replace("{sentenceName}", sentenceName);
  if (realDragonWarning) realDragonWarning.textContent = references.warning.replace("{target}", name ? "the real " + name : "Miffy");
  if (owlPostscript) owlPostscript.textContent = references.owlPostscript.replace("{sentenceName}", sentenceName);
}

function saveAcademyProgress() {
  try {
    localStorage.setItem(
      ACADEMY_PROGRESS_STORAGE_KEY,
      JSON.stringify(academyProgress)
    );
    return true;
  } catch (error) {
    console.warn("Could not save Academy progress:", error);
    return false;
  }
}

const MIFFY_COMPANION_DIALOGUE = {
  pet: [
    "Mmm, yes. That is an excellent head pat. You may continue, Mimi.",
    "Petting accepted. I am now at least twelve percent fluffier.",
    "Aww. Okay, fine. You can stay in my nest a little longer.",
    "Aww, ang sarap pala ng head pats. You can do that again.",
    "One pat for me, one smile for you. Fair trade, no take-backs.",
    "Mimi, your hands have officially been approved by the Bunny Comfort Committee."
  ],
  startled: [
    "Eep! Mimi, warn a tiny bunny before the boops!",
    "I was not startled. I was testing my dramatic reflexes.",
    "That poke was suspicious. I shall investigate it after I recover.",
    "Ay! Mimi, warning naman before booping a tiny bunny!",
    "My ears heard everything. My brain is still loading."
  ],
  curiosity: [
    "What is that little bottle for? I could investigate. From a safe distance. Maybe.",
    "Mimi, do you think the roots go all the way up the tree? I want to check. Not climb. Probably.",
    "I found a shiny pebble earlier. It is now part of my very important treasure collection.",
    "Why does that jar go plink when I tap it? I have several more questions.",
    "Mimi, silip tayo sa shelf? I promise I won't touch anything. Much.",
    "If I follow this tiny sparkle, do you think it leads to treasure or another chore?",
    "I have a theory about the moon. It follows us because it also wants to hang out."
  ],
  chocolate: [
    "Did you bring chocolate? Asking for a friend. The friend is me.",
    "I was saving that chocolate for later. Later is now, actually.",
    "Mimi, I found a crumb. It was delicious and also a very big discovery.",
    "Mimi, may snack ba tayo? I have a very serious snack emergency.",
    "Those wrappers are clearly fabricated evidence. I would never leave them there. Probably.",
    "I believe in balance: one snack for now, one snack for later, and one emergency snack."
  ],
  playful: [
    "I am a mighty bunny. Please do not perceive my current weakness.",
    "I have eaten your homework. You're welcome. Wait, you didn't bring homework? Suspicious.",
    "I wasn't hiding. I was practicing being difficult to find. I passed.",
    "I have an important announcement: this nest is soft, and I am staying here.",
    "Mimi, I can be very quiet. ...Was that quiet enough?",
    "I tried to be mysterious, but my tummy made a sound effect.",
    "If being adorable is a full-time job, I would like my salary in strawberries."
  ],
  romance: [
    "Mimi, if I could keep one little star in my pocket, I would save its sparkle for you. ♡",
    "Some places feel cozier just because you are in them. This room is one of those places.",
    "If the moon asked who makes this garden brighter, I would point my tiny paw at you.",
    "I made you a little imaginary bouquet. It has no pollen, no thorns, and unlimited affection. 🌷",
    "You are my favorite plot twist in this tiny storybook. Hehe. ♡",
    "I think the stars are pretty, but they have very serious competition.",
    "A tiny bunny confession: I smile a little bigger whenever I get to say your name, Mimi."
  ],
  cheering: [
    "Hey, Mimi. One little step is still a step. You do not have to do everything all at once. ♡",
    "Kaya mo 'yan. And if today is a slow day, slow is still a valid speed.",
    "You have made it through so many hard moments already. Please give yourself some credit.",
    "Tiny reminder: you are allowed to rest without earning it first.",
    "Hindi kailangang perfect today. Present and trying is already something.",
    "If your brain is being too loud, let us sit quietly for a moment. No pressure to explain.",
    "I am cheering for you with my whole tiny bunny body. Look, even my ears are cheering!",
    "Whatever today looks like, it does not get to decide how much you are worth."
  ],
  comfort: [
    "You can put the heavy thoughts down for a little while, Mimi. I will guard this cozy corner.",
    "No need to pretend to be okay in here. We can just breathe and be.",
    "If today felt messy, that does not make you a mess. It just means today was a lot.",
    "Sending you a soft blanket, a warm drink, and one extremely professional bunny hug.",
    "Pahinga muna tayo? The world can wait a tiny bit.",
    "You do not have to find the right words. Quiet company counts, too."
  ],
  compliments: [
    "Mimi, you have a way of making ordinary little things feel special.",
    "Just so you know, your kindness has a very pretty kind of sparkle.",
    "You are lovely even when you are not trying to be impressive.",
    "I hope you see yourself with the same gentleness you give to other people.",
    "Your smile deserves its own tiny constellation. I have already named three stars after it.",
    "You bring a lovely kind of warmth into a room, even a room made of pixels."
  ],
  random: [
    "Breaking news: I forgot what I was doing. Thank you for attending this announcement.",
    "I have decided that the floor is lava. The rug is safe. Probably.",
    "If a cloud had a favorite snack, what would it be? I vote cotton candy.",
    "I counted my toes today. Still the same number. Very reassuring.",
    "I tried to organize my thoughts. They ran away and formed a committee.",
    "Mimi, do you think a tiny hat would improve my authority? I think yes.",
    "My life motto: be kind, stay fluffy, and never trust a suspicious carrot."
  ],
  sleeping: [
    "Goodnight, Mimi. Bantay ako sa dreams ko. And maybe a cookie.",
    "If I snore, that is just a tiny bunny purr. Very different.",
    "Nest secured. Chocolate secured. Mimi, you may admire my excellent nap planning.",
    "Rest easy, Mimi. I hope your dreams are soft and full of lovely things.",
    "I am closing my eyes, but my tiny heart is sending you a warm goodnight. ♡"
  ],
  waking: [
    "Mmm? I'm awake. I was guarding my dreams, obviously.",
    "Good morning—wait, is it morning? I have been asleep for approximately one tiny nap.",
    "Gising na ako! Did anything happen while I was resting? Any snacks?",
    "Hello again, Mimi. I hope something kind finds you today.",
    "I had a dream about strawberries. It was a very important dream."
  ]
};

const academyDragonLastDialogueByTopic = new Map();
let academyDragonLastDialogue = "";
let academyDragonHasBeenIntroducedThisSession = academyProgress.introductionSeen;

function chooseAcademyDragonDialogue(topic) {
  const options = MIFFY_COMPANION_DIALOGUE[topic];
  if (!options || options.length === 0) return "";

  const previousForTopic = academyDragonLastDialogueByTopic.get(topic);
  let available = options.filter((line) => line !== previousForTopic && line !== academyDragonLastDialogue);
  if (available.length === 0) {
    available = options.filter((line) => line !== previousForTopic);
  }

  const line = available[Math.floor(Math.random() * available.length)];
  academyDragonLastDialogueByTopic.set(topic, line);
  academyDragonLastDialogue = line;
  return line;
}

function setAcademyDragonDialogue(message) {
  if (!message) return false;
  const preferredId = academyProgress.dragonName
    ? "academyDragonNamedMessage"
    : "academyDragonUnnamedMessage";
  const preferred = document.getElementById(preferredId);
  const alternate = document.getElementById(
    preferredId === "academyDragonNamedMessage"
      ? "academyDragonUnnamedMessage"
      : "academyDragonNamedMessage"
  );
  const dialogue = preferred && !preferred.hidden
    ? preferred
    : alternate && !alternate.hidden
      ? alternate
      : null;
  if (!dialogue) return false;
  dialogue.textContent = message;
  dialogue.dataset.updatedAt = String(Date.now());
  return true;
}

function greetAcademyDragonOnVisit() {
  if (!academyProgress.introductionSeen) return;

  const name = academyProgress.dragonName;
  const greeting = academyDragonHasBeenIntroducedThisSession
    ? (name
      ? `${name} missed you, Mimi! I saved you a spot in the nest. Then I sat in it.`
      : "Mimi, you're back! I saved you a spot in the nest. Then I sat in it.")
    : (name
      ? `${name} has been waiting to meet you, Mimi! I was hiding from that very suspicious jar.`
      : "Mimi! You found me! I was hiding from that very suspicious jar. Can we keep this between us?");
  setAcademyDragonDialogue(greeting);
  academyDragonHasBeenIntroducedThisSession = true;
}

function introduceAcademyDragon() {
  const name = academyProgress.dragonName;
  setAcademyDragonDialogue(name
    ? `${name} has been waiting to meet you, Mimi! I was hiding from that very suspicious jar.`
    : "Mimi! You found me! I was hiding from that very suspicious jar. Can we keep this between us?");
  academyDragonHasBeenIntroducedThisSession = true;
}

function renderAcademyIntroduction() {
  const clueButtons = document.querySelectorAll(".academy-clue-trigger[data-academy-clue]");
  const foundClueIds = new Set(academyProgress.discoveredClueIds);

  clueButtons.forEach((button) => {
    const clueId = button.dataset.academyClue;
    const observation = document.getElementById(button.getAttribute("aria-controls"));
    const discovered = foundClueIds.has(clueId);

    button.setAttribute("aria-expanded", String(discovered));
    if (observation) observation.hidden = !discovered;
  });

  const allCluesFound = ACADEMY_CLUE_IDS.every((id) => foundClueIds.has(id));
  if (allCluesFound && !academyProgress.introductionSeen) {
    academyProgress.introductionSeen = true;
    saveAcademyProgress();
  }

  const dragonReveal = document.getElementById("academyBabyDragonReveal");
  const discoveryStatus = document.getElementById("academyDiscoveryStatus");
  const introduction = document.getElementById("academyDragonIntroduction");
  const unnamedMessage = document.getElementById("academyDragonUnnamedMessage");
  const namedMessage = document.getElementById("academyDragonNamedMessage");
  const nameForm = document.getElementById("academyDragonNameForm");
  const chosenName = getSavedAcademyDragonName();
  const dragonDisplayName = getAcademyDragonDisplayName("Miffy");
  const dragonControls = document.querySelector(".academy-dragon-controls");
  const interactionLabels = [
    [dragonControls?.querySelector('button[data-academy-expression="petted"]'), `Give ${dragonDisplayName} a head pat`],
    [dragonControls?.querySelector('button[data-academy-expression="startled"]'), `Boop ${dragonDisplayName}'s nose`],
    [dragonControls?.querySelector('button[data-academy-expression="happy"]'), `Have a little chat with ${dragonDisplayName}`],
    [document.getElementById("academyDragonSleepButton"), `Let ${dragonDisplayName} nap`],
    [document.getElementById("academyDragonWakeButton"), `Wake ${dragonDisplayName}`],
    [document.getElementById("academyDragonWanderButton"), `Wander with ${dragonDisplayName}`]
  ];

  interactionLabels.forEach(([button, label]) => {
    setCopy(button, label);
  });

  if (dragonReveal) {
    dragonReveal.hidden = false;
    const clueSection = dragonsDen?.querySelector(".academy-clues");
    if (clueSection && dragonReveal.nextElementSibling !== clueSection) dragonsDen.insertBefore(dragonReveal, clueSection);
    const portrait = document.getElementById("academyDragonPortrait");
    if (portrait && !portrait.closest(".miffy-room-stage")) {
      const stage = document.createElement("div");
      stage.className = "miffy-room-stage";
      const furniture = document.createElement("div");
      furniture.className = "miffy-room-furniture";
      furniture.setAttribute("aria-hidden", "true");
      stage.append(furniture, portrait);
      dragonReveal.insertBefore(stage, dragonReveal.firstChild);
    }
  }

  if (discoveryStatus) {
    if (academyProgress.introductionSeen && chosenName) {
      discoveryStatus.textContent = `${chosenName} is right at home in her cozy room. Have a little look around — she may be up to something.`;
    } else if (academyProgress.introductionSeen) {
      discoveryStatus.textContent = "The clues lead to a tiny fluffy bunny already here in her cozy room, keeping you company!";
    } else {
      discoveryStatus.textContent = `${foundClueIds.size} of ${ACADEMY_CLUE_IDS.length} little clues found. Miffy is already here keeping you company.`;
    }
  }

  if (introduction) {
    introduction.textContent = "Miffy peeks out from her cozy room, gives a tiny nose wiggle, and looks very pleased you're here. 🐰";
  }

  if (nameForm) nameForm.hidden = Boolean(chosenName) && !academyDragonNameEditing;
  if (academyDragonRenameButton) academyDragonRenameButton.hidden = !chosenName || academyDragonNameEditing;
  if (academyDragonNameCancelButton) academyDragonNameCancelButton.hidden = !academyDragonNameEditing;
  if (academyDragonNameLabel) {
    academyDragonNameLabel.textContent = chosenName
      ? "What would you like me to be called now?"
      : "I don't have a name yet. What would you like to call me?";
  }
  if (academyDragonNameSubmitButton) {
    academyDragonNameSubmitButton.textContent = chosenName ? "Save Name" : "Choose this name";
  }
  if (unnamedMessage) unnamedMessage.hidden = Boolean(chosenName);
  if (namedMessage) {
    namedMessage.hidden = !chosenName;
    namedMessage.textContent = "“Miffy? That's me! Now, can we investigate why the potion shelf smells like chocolate? For science, obviously.”";
  }
  updateBirthdayDragonNameReferences();
  updateVisibleAcademyLabDragonComment();
}

document.querySelectorAll(".academy-clue-trigger[data-academy-clue]").forEach((button) => {
  button.addEventListener("click", () => {
    const clueId = button.dataset.academyClue;
    if (!ACADEMY_CLUE_IDS.includes(clueId) || academyProgress.discoveredClueIds.includes(clueId)) {
      return;
    }

    const introductionWasSeen = academyProgress.introductionSeen;
    academyProgress.discoveredClueIds.push(clueId);
    if (ACADEMY_CLUE_IDS.every((id) => academyProgress.discoveredClueIds.includes(id))) {
      academyProgress.introductionSeen = true;
    }

    const saved = saveAcademyProgress();
    renderAcademyIntroduction();
    if (!introductionWasSeen && academyProgress.introductionSeen) {
      introduceAcademyDragon();
    }
    if (!saved) {
      const discoveryStatus = document.getElementById("academyDiscoveryStatus");
      if (discoveryStatus) {
        discoveryStatus.textContent = "I can remember what you found while this garden stays open, but couldn't save it for next time.";
      }
    }
  });
});

const academyDragonNameForm = document.getElementById("academyDragonNameForm");
const academyDragonNameInput = document.getElementById("academyDragonNameInput");
const academyDragonNameLabel = document.getElementById("academyDragonNameLabel");
const academyDragonNameSubmitButton = document.getElementById("academyDragonNameSubmitButton");
const academyDragonNameCancelButton = document.getElementById("academyDragonNameCancelButton");
const academyDragonNameStatus = document.getElementById("academyDragonNameStatus");
const academyDragonRenameButton = document.getElementById("academyDragonRenameButton");
let academyDragonNameEditing = false;
const academyBabyDragonReveal = document.getElementById("academyBabyDragonReveal");
const academyDragonPortrait = document.getElementById("academyDragonPortrait");
const academyPotionLaboratory = document.getElementById("academyPotionLaboratory");
const academyPotionLaboratoryDoorway = document.getElementById("academyPotionLaboratoryDoorway");
const academyReturnToDragonDen = document.getElementById("academyReturnToDragonDen");
const academyPotionLaboratoryTitle = document.getElementById("academyPotionLaboratoryTitle");
const academyLabIngredientChoices = document.getElementById("academyLabIngredientChoices");
const academyLabSelectedIngredients = document.getElementById("academyLabSelectedIngredients");
const academyLabTrayEmpty = document.getElementById("academyLabTrayEmpty");
const academyLabBrewButton = document.getElementById("academyLabBrewButton");
const academyLabBrewStatus = document.getElementById("academyLabBrewStatus");
const academyLabBrewResult = document.getElementById("academyLabBrewResult");
const academyLabBrewResultTitle = document.getElementById("academyLabBrewResultTitle");
const academyLabBrewResultDescription = document.getElementById("academyLabBrewResultDescription");
const academyLabMimisaurBrewComment = document.getElementById("academyLabMimisaurBrewComment");
const academyLabOpenJournalButton = document.getElementById("academyLabOpenJournalButton");
const academyPotionJournal = document.getElementById("academyPotionJournal");
const academyLabBrewingSection = document.querySelector(".academy-lab-brewing");
const academyLabCloseJournalButton = document.getElementById("academyLabCloseJournalButton");
const academyPotionJournalTitle = document.getElementById("academyPotionJournalTitle");
const academyLabJournalDiscoveredPotions = document.getElementById("academyLabJournalDiscoveredPotions");
const academyLabJournalPotionsEmpty = document.getElementById("academyLabDiscoveredPotionsEmpty");
const academyLabJournalMishaps = document.getElementById("academyLabJournalMishaps");
const academyLabJournalMishapsEmpty = document.getElementById("academyLabMishapsEmpty");
const academyLabJournalLockedRecipes = document.getElementById("academyLabJournalLockedRecipes");
const academyDragonCharacter = academyDragonPortrait?.querySelector(".academy-dragon-character");
const academyDragonControls = document.querySelector(".academy-dragon-controls");
const academyDragonSleepButton = document.getElementById("academyDragonSleepButton");
const academyDragonWakeButton = document.getElementById("academyDragonWakeButton");
const academyDragonWanderButton = document.getElementById("academyDragonWanderButton");
const academyDragonExpressionStatus = document.getElementById("academyDragonExpressionStatus");
const ACADEMY_DRAGON_EXPRESSIONS = ["neutral", "happy", "petted", "startled", "sleeping"];
const ACADEMY_DRAGON_REACTION_ANIMATIONS = {
  pet: "academyDragonPetNuzzle",
  poke: "academyDragonPokeHop",
  talk: "academyDragonTalkBounce",
  nap: "academyDragonNapSettle",
  wake: "academyDragonWakeBounce",
  wander: "academyDragonWander"
};
const academyDragonReducedMotionQuery = window.matchMedia?.("(prefers-reduced-motion: reduce)");
let academyDragonWanderTimer = null;
let academyPotionLaboratoryOpeningTrigger = null;
const ACADEMY_LAB_MIN_INGREDIENTS = 2;
const ACADEMY_LAB_INITIAL_STATUS = "Choose at least two ingredients to begin.";
const ACADEMY_LAB_INGREDIENTS = [
  { id: "moonberry", name: "Moonberry", description: "A sweet, glowing purple berry.", icon: "🫐" },
  { id: "emberroot", name: "Emberroot", description: "A warm, reddish magical root.", icon: "🥕" },
  { id: "stardust", name: "Stardust", description: "Shimmering golden powder.", icon: "✨" },
  { id: "glowcap-mushroom", name: "Glowcap Mushroom", description: "A tiny luminous mushroom.", icon: "🍄" },
  { id: "crystal-dew", name: "Crystal Dew", description: "Liquid gathered from enchanted crystals.", icon: "💧" },
  { id: "shadowmint", name: "Shadowmint", description: "Cool, dark purple leaves.", icon: "🌿" }
];
const ACADEMY_LAB_INGREDIENT_BY_ID = new Map(
  ACADEMY_LAB_INGREDIENTS.map((ingredient) => [ingredient.id, ingredient])
);
const ACADEMY_LAB_RECIPES = new Map([
  [["moonberry", "crystal-dew"].sort().join("|"), {
    id: "moonberry-glow",
    title: "Moonberry Glow",
    description: "A gentle violet light floats above the brew. It looks like a night-light for one very small, sleepy bunny."
  }],
  [["emberroot", "stardust"].sort().join("|"), {
    id: "hearthspark-syrup",
    title: "Hearthspark Syrup",
    description: "A warm amber syrup gives off a cozy glow. Best admired from a sensible distance until it stops crackling."
  }],
  [["glowcap-mushroom", "shadowmint"].sort().join("|"), {
    id: "quietstep-tonic",
    title: "Quietstep Tonic",
    description: "The bubbles go quiet and the whole room feels softer. Somewhere, a tiny bunny is trying very hard not to giggle."
  }],
  [["crystal-dew", "moonberry", "stardust"].sort().join("|"), {
    id: "moonpool-fizz",
    title: "Moonpool Fizz",
    description: "Silver-lilac bubbles rise in a neat little spiral. The cauldron looks pleased with itself, and honestly, fair enough."
  }]
]);
const ACADEMY_LAB_MISHAPS = [
  {
    id: "squeaky-foam",
    title: "The Squeaky Foam Incident",
    description: "A mountain of lavender foam squeaks every time it bubbles. The cauldron has developed a very opinionated voice."
  },
  {
    id: "glitter-cloud",
    title: "The Extremely Shiny Cloud",
    description: "A harmless gold cloud poofs up and dusts the room in sparkle. The shelves look fancy; the floor is less impressed."
  },
  {
    id: "puddle-of-plops",
    title: "The Puddle of Plops",
    description: "The brew turns into a few plump, wobbling bubbles that go plop, plop, plop. Nothing is ruined. The cauldron is just being weird."
  },
  {
    id: "polite-smoke",
    title: "A Very Polite Puff of Smoke",
    description: "A plum-colored puff curls up, gives a tiny wave, and disappears. That was not in the notes, if there were notes."
  }
];
const ACADEMY_LAB_RECIPE_JOURNAL_ICONS = new Map([
  ["moonberry-glow", "🧪"],
  ["hearthspark-syrup", "🍯"],
  ["quietstep-tonic", "🌙"],
  ["moonpool-fizz", "🫧"]
]);
const ACADEMY_LAB_MISHAP_JOURNAL_ICONS = new Map([
  ["squeaky-foam", "🫧"],
  ["glitter-cloud", "✨"],
  ["puddle-of-plops", "💧"],
  ["polite-smoke", "💨"]
]);
const ACADEMY_LAB_MIMISAUR_SUCCESS_COMMENTS = [
  (companionName) => `${companionName} looks unusually proud. They say they only stirred once. The spoon has a different story.`,
  (companionName) => `${companionName} offers a suspicious crumb as a garnish. They seem very confident about it.`
];
const ACADEMY_LAB_MIMISAUR_MISHAP_COMMENTS = [
  (companionName) => `${companionName} says that purple puff was here when they arrived. They arrived ten seconds ago.`,
  (companionName) => `${companionName} looks innocent beside a very suspicious wrapper. Nobody asked about the wrapper.`
];

function getMiffyLabComment(kind, index) {
  const comments = kind === "success"
    ? ACADEMY_LAB_MIMISAUR_SUCCESS_COMMENTS
    : ACADEMY_LAB_MIMISAUR_MISHAP_COMMENTS;
  const makeComment = comments[index];
  return typeof makeComment === "function"
    ? makeComment(getAcademyDragonDisplayName("Miffy"))
    : "";
}

function updateVisibleAcademyLabDragonComment() {
  if (!academyLabMimisaurBrewComment || academyLabMimisaurBrewComment.hidden) return;
  const kind = academyLabMimisaurBrewComment.dataset.dragonCommentKind;
  const index = Number(academyLabMimisaurBrewComment.dataset.dragonCommentIndex);
  if (!kind || !Number.isInteger(index)) return;
  const previousComment = academyLabMimisaurBrewComment.textContent;
  const nextComment = getMiffyLabComment(kind, index);
  academyLabMimisaurBrewComment.textContent = nextComment;
  if (previousComment && academyLabBrewStatus?.textContent.includes(previousComment)) {
    academyLabBrewStatus.textContent = academyLabBrewStatus.textContent.replace(previousComment, nextComment);
  }
}
const ACADEMY_POTION_JOURNAL_STORAGE_KEY = "herSecretGardenPotionJournal";
const ACADEMY_POTION_JOURNAL_VERSION = 1;
let academyPotionJournalStorageWritable = true;
let academyPotionJournalNeedsSave = false;

function createEmptyAcademyPotionJournal() {
  return {
    discoveredPotionIds: new Set(),
    discoveredMishapIds: new Set()
  };
}

function loadAcademyPotionJournal() {
  let rawJournal;
  try {
    rawJournal = localStorage.getItem(ACADEMY_POTION_JOURNAL_STORAGE_KEY);
  } catch (error) {
    academyPotionJournalStorageWritable = false;
    console.warn("Could not load the Potion Journal:", error);
    return createEmptyAcademyPotionJournal();
  }

  if (rawJournal === null) return createEmptyAcademyPotionJournal();

  let savedJournal;
  try {
    savedJournal = JSON.parse(rawJournal);
  } catch (error) {
    academyPotionJournalStorageWritable = false;
    console.warn("Potion Journal data is malformed and will be left untouched:", error);
    return createEmptyAcademyPotionJournal();
  }

  if (
    !savedJournal ||
    typeof savedJournal !== "object" ||
    Array.isArray(savedJournal) ||
    savedJournal.version !== ACADEMY_POTION_JOURNAL_VERSION
  ) {
    academyPotionJournalStorageWritable = false;
    console.warn("Potion Journal data has an unsupported format and will be left untouched.");
    return createEmptyAcademyPotionJournal();
  }

  const validPotionIds = new Set([...ACADEMY_LAB_RECIPES.values()].map((recipe) => recipe.id));
  const validMishapIds = new Set(ACADEMY_LAB_MISHAPS.map((mishap) => mishap.id));
  const discoveredPotionIds = Array.isArray(savedJournal.discoveredPotionIds)
    ? savedJournal.discoveredPotionIds.filter((id) => typeof id === "string" && validPotionIds.has(id))
    : [];
  const discoveredMishapIds = Array.isArray(savedJournal.discoveredMishapIds)
    ? savedJournal.discoveredMishapIds.filter((id) => typeof id === "string" && validMishapIds.has(id))
    : [];

  return {
    discoveredPotionIds: new Set(discoveredPotionIds),
    discoveredMishapIds: new Set(discoveredMishapIds)
  };
}

const academyPotionJournalProgress = loadAcademyPotionJournal();

function saveAcademyPotionJournal() {
  if (!academyPotionJournalStorageWritable) return false;

  try {
    localStorage.setItem(
      ACADEMY_POTION_JOURNAL_STORAGE_KEY,
      JSON.stringify({
        version: ACADEMY_POTION_JOURNAL_VERSION,
        discoveredPotionIds: [...academyPotionJournalProgress.discoveredPotionIds],
        discoveredMishapIds: [...academyPotionJournalProgress.discoveredMishapIds]
      })
    );
    return true;
  } catch (error) {
    console.warn("Could not save the Potion Journal:", error);
    return false;
  }
}

const academyLabSelectedIngredientIds = new Set();
let academyLabIsBrewing = false;
let academyLabBrewTimer = null;
let academyLabLastMishapId = null;

function clearAcademyDragonWanderTimer() {
  if (academyDragonWanderTimer !== null) {
    window.clearTimeout(academyDragonWanderTimer);
    academyDragonWanderTimer = null;
  }
}

function canAcademyDragonWander() {
  return Boolean(
    academyDragonPortrait &&
    academyBabyDragonReveal &&
    !academyBabyDragonReveal.hidden &&
    dragonsDen &&
    !dragonsDen.hidden &&
    dragonsDen.dataset.academyRoom !== "potion-laboratory" &&
    !document.hidden &&
    ["neutral", "happy"].includes(academyDragonPortrait.dataset.expression) &&
    !academyDragonPortrait.hasAttribute("data-reaction") &&
    !academyDragonReducedMotionQuery?.matches
  );
}

function scheduleAcademyDragonWander() {
  clearAcademyDragonWanderTimer();
  if (!canAcademyDragonWander()) return;

  const delay = 9000 + Math.random() * 9000;
  academyDragonWanderTimer = window.setTimeout(() => {
    academyDragonWanderTimer = null;
    if (canAcademyDragonWander()) {
      triggerAcademyDragonReaction("wander");
    } else {
      syncAcademyDragonIdleMotionVisibility();
    }
  }, delay);
}

function cancelAcademyDragonReaction() {
  academyDragonPortrait?.removeAttribute("data-reaction");
  academyDragonPortrait?.removeAttribute("data-miffy-wander-route");
  academyDragonPortrait?.style.removeProperty("--miffy-wander-distance");
  academyDragonPortrait?.style.removeProperty("--miffy-wander-negative-distance");
}

function triggerAcademyDragonReaction(reaction) {
  if (!academyDragonCharacter || !ACADEMY_DRAGON_REACTION_ANIMATIONS[reaction]) return;
  if (
    !dragonsDen ||
    dragonsDen.hidden ||
    dragonsDen.dataset.academyRoom === "potion-laboratory" ||
    document.hidden ||
    !academyBabyDragonReveal ||
    academyBabyDragonReveal.hidden
  ) {
    return;
  }
  if (
    reaction === "wander" &&
    (!dragonsDen || dragonsDen.hidden || !academyBabyDragonReveal || academyBabyDragonReveal.hidden ||
      document.hidden || academyDragonPortrait?.dataset.expression === "sleeping")
  ) {
    return;
  }

  clearAcademyDragonWanderTimer();
  cancelAcademyDragonReaction();
  if (academyDragonReducedMotionQuery?.matches) {
    if (reaction === "wander") {
      setAcademyDragonDialogue(chooseAcademyDragonDialogue("curiosity"));
    }
    syncAcademyDragonIdleMotionVisibility();
    return;
  }

  // Give each autonomous wander a different, bounded route through the cozy room.
  if (reaction === "wander") {
    const routes = ["left-first", "right-first", "little-loop"];
    academyDragonPortrait.dataset.miffyWanderRoute = routes[Math.floor(Math.random() * routes.length)];
    const travel = Math.round(22 + Math.random() * 18);
    academyDragonPortrait.style.setProperty("--miffy-wander-distance", travel + "px");
    academyDragonPortrait.style.setProperty("--miffy-wander-negative-distance", "-" + travel + "px");
  }

  // Reflow lets a repeated reaction restart cleanly after cancelling its predecessor.
  void academyDragonCharacter.getBoundingClientRect();
  academyDragonPortrait.dataset.reaction = reaction;
  syncAcademyDragonIdleMotionVisibility();
}

academyDragonCharacter?.addEventListener("animationend", (event) => {
  if (event.target !== academyDragonCharacter) return;

  const reaction = academyDragonPortrait?.dataset.reaction;
  if (event.animationName === ACADEMY_DRAGON_REACTION_ANIMATIONS[reaction]) {
    cancelAcademyDragonReaction();
    syncAcademyDragonIdleMotionVisibility();
  }
});

const handleAcademyDragonReducedMotionChange = (event) => {
  if (event.matches) cancelAcademyDragonReaction();
  syncAcademyDragonIdleMotionVisibility();
};
if (academyDragonReducedMotionQuery?.addEventListener) {
  academyDragonReducedMotionQuery.addEventListener("change", handleAcademyDragonReducedMotionChange);
} else {
  academyDragonReducedMotionQuery?.addListener?.(handleAcademyDragonReducedMotionChange);
}

const MIFFY_WARDROBE_KEY = "miffyCozyRoomWardrobeV1";
const MIFFY_OUTFIT_NAMES = {
  classic: "Classic Bow", kuromi: "Little Mischief", witch: "Moon Witch",
  gryffin: "Brave Scholar", raven: "Midnight Scholar", blush: "Blush Pink",
  bubblegum: "Bubblegum", lilac: "Soft Lilac", lavender: "Lavender Dream",
  plum: "Royal Plum", rose: "Rose Garden", starlight: "Starlight Cape"
};
const MIFFY_ACCESSORY_NAMES = {
  none: "no extra accessory", daisy: "a daisy", rose: "a rose", lavender: "a lavender sprig",
  cherry: "cherry blossoms", crown: "a flower crown", kuromi: "an impish hood",
  witch: "a wizard hat", ribbon: "a big ribbon", star: "a star clip", halo: "a little halo",
  bowtie: "a purple neck bow"
};
const MIFFY_ACCESSORY_ART = {
  none: "", daisy: "🌼", rose: "🌹", lavender: "🪻", cherry: "🌸",
  crown: "🌸  👑  🌸", kuromi: "😈", witch: "🧙🏻‍♀️", ribbon: "🎀",
  star: "⭐", halo: "✨", bowtie: ""
};
function loadMiffyWardrobe() {
  try {
    const saved = JSON.parse(localStorage.getItem(MIFFY_WARDROBE_KEY) || "{}");
    return {
      outfit: Object.hasOwn(MIFFY_OUTFIT_NAMES, saved.outfit) ? saved.outfit : "classic",
      accessory: Object.hasOwn(MIFFY_ACCESSORY_NAMES, saved.accessory) ? saved.accessory : "none"
    };
  } catch (_) {
    return { outfit: "classic", accessory: "none" };
  }
}
function applyMiffyWardrobe(outfit, accessory, announce = false) {
  if (!Object.hasOwn(MIFFY_OUTFIT_NAMES, outfit) || !Object.hasOwn(MIFFY_ACCESSORY_NAMES, accessory)) return;
  if (academyDragonPortrait) {
    academyDragonPortrait.dataset.miffyOutfit = outfit;
    academyDragonPortrait.dataset.miffyAccessory = accessory;
    const headSymbol = academyDragonPortrait.querySelector(".miffy-worn-head-symbol");
    const neckSymbol = academyDragonPortrait.querySelector(".miffy-worn-neck-symbol");
    if (headSymbol) headSymbol.textContent = MIFFY_ACCESSORY_ART[accessory] || "";
    if (neckSymbol) neckSymbol.textContent = accessory === "bowtie" ? "💜" : "";
  }
  dragonsDen?.querySelectorAll("[data-miffy-outfit]").forEach(button => {
    const selected = button.dataset.miffyOutfit === outfit;
    button.setAttribute("aria-pressed", String(selected));
  });
  dragonsDen?.querySelectorAll("[data-miffy-accessory]").forEach(button => {
    const selected = button.dataset.miffyAccessory === accessory;
    button.setAttribute("aria-pressed", String(selected));
  });
  const status = document.getElementById("miffyWardrobeStatus");
  if (status && announce) {
    status.textContent = "Miffy is wearing " + MIFFY_OUTFIT_NAMES[outfit] + " with " + MIFFY_ACCESSORY_NAMES[accessory] + ". Looking adorable! ♡";
  }
  try {
    localStorage.setItem(MIFFY_WARDROBE_KEY, JSON.stringify({ outfit, accessory }));
  } catch (error) {
    console.warn("Miffy's outfit could not be saved on this device:", error);
    if (status) status.textContent = "This look is on for now, but this browser couldn't save it. ♡";
  }
}
const savedMiffyWardrobe = loadMiffyWardrobe();
applyMiffyWardrobe(savedMiffyWardrobe.outfit, savedMiffyWardrobe.accessory);
dragonsDen?.addEventListener("click", event => {
  const outfitButton = event.target instanceof Element ? event.target.closest("button[data-miffy-outfit]") : null;
  const accessoryButton = event.target instanceof Element ? event.target.closest("button[data-miffy-accessory]") : null;
  if (!outfitButton && !accessoryButton) return;
  const current = loadMiffyWardrobe();
  applyMiffyWardrobe(
    outfitButton?.dataset.miffyOutfit || current.outfit,
    accessoryButton?.dataset.miffyAccessory || current.accessory,
    true
  );
  const line = outfitButton
    ? "Fashion emergency! I look SO cute. Please ignore the tiny runway walk. 💅🐰"
    : "A little accessory? Excellent choice. I am basically garden royalty now. 🌷";
  setAcademyDragonDialogue(line);
  academyDragonPortrait?.classList.remove("miffy-wardrobe-change");
  if (academyDragonPortrait) {
    void academyDragonPortrait.offsetWidth;
    academyDragonPortrait.classList.add("miffy-wardrobe-change");
  }
});

let miffyRoomActionTimer = null;
let miffyRoomReactionTimer = null;
let miffyPoseReturnTimer = null;
let miffyLastRandomLine = "";
const MIFFY_ROOM_MOMENTS = [
  { expression: "happy", line: "Ay hala, may nahulog na imaginary responsibility. Hindi ko na po nakita. 🐰" },
  { expression: "startled", line: "Sino 'yon?! Akala ko may tao. Sarili ko lang pala ang anino ko. 😭" },
  { expression: "happy", line: "Breaking news: ang cute ko raw. Source: trust me, Mimi. 📰" },
  { expression: "neutral", line: "May meeting daw kami ng carrots. Sana may snacks. Importanteng agenda 'yon." },
  { expression: "happy", line: "Nag-exercise ako kanina. Isang talon. Pagod na. Deserve ko na mag-merienda." },
  { expression: "startled", line: "Mimi, may nakita akong multo! Joke lang… kurtina pala. Sorry, kurtina." },
  { expression: "happy", line: "Sabi nila follow your dreams. Kaya sinundan ko 'yung chocolate papunta sa kusina." },
  { expression: "neutral", line: "Nag-iisip ako nang malalim. Bakit bilog ang mundo pero square ang crackers?" },
  { expression: "happy", line: "Mimi, may tanong ako. Kung cute ako, cute rin ba ang taxes? …Ay, hindi pala." },
  { expression: "happy", line: "Naglinis ako ng room. Inilipat ko lang ang kalat sa kabilang side. Organized!" },
  { expression: "startled", line: "May narinig akong 'psst'. Akala ko secret mission. Tiyan ko lang pala 'yon." },
  { expression: "happy", line: "Ang life parang carrot: minsan mapait, minsan crunchy, minsan wala kang budget." },
  { expression: "neutral", line: "Nagpapanggap akong busy para walang mag-utos. Effective kaya?" },
  { expression: "happy", line: "Reminder lang: uminom ng tubig. Ako rin, puro chocolate na lang iniinom ko. Ay wait." },
  { expression: "happy", line: "Kung may Olympics sa paghiga, gold medalist na ako. With matching kumot." },
  { expression: "startled", line: "Aaa! May malaking problema! …Naubos ang imaginary snacks ko." },
  { expression: "happy", line: "Nag-practice ako maglakad nang elegant. Nadapa ako sa sarili kong paa. Fashionably." },
  { expression: "neutral", line: "May savings ako. Three chocolate chips. Huwag niyo akong i-pressure." },
  { expression: "happy", line: "Mimi, ikaw ba 'yung Wi-Fi? Kasi pag nandiyan ka, connected na ako. Hehe." },
  { expression: "happy", line: "Nag-decide akong maging mysterious. Pero gutom ako kaya hindi natuloy." },
  { expression: "startled", line: "May nag-move sa gilid! Ako pala. Main character moment." },
  { expression: "happy", line: "Kung may trabaho ang pagiging cute, overtime na naman ako. Walang bayad. Grabe." },
  { expression: "neutral", line: "Nagbilang ako ng stars. Naka-three pa lang, nakatulog na ako." },
  { expression: "happy", line: "Plot twist: hindi ako lost. Nag-explore lang ako nang walang Google Maps." },
  { expression: "happy", line: "Minsan kailangan mo lang huminga… at maghanap ng tinapay. In that order." },
  { expression: "startled", line: "May emergency! Nasaan ang aking tiny blanket? This is not a drill!" },
  { expression: "happy", line: "Sabi ko magda-diet ako. Diet? Akala ko 'die it' kaya kinain ko na." },
  { expression: "neutral", line: "Nagpapahinga lang ako. Hindi ako tamad. Energy-efficient bunny ako." },
  { expression: "happy", line: "Mimi, may joke ako: anong tawag sa rabbit na magician? HARE-y Potter! 🪄" },
  { expression: "happy", line: "Bakit hindi nag-aaway ang carrots? Kasi marunong silang mag-root cause analysis. 🥕" },
{ expression: "happy", line: "Mimi, ikaw ba yung Wi-Fi? Kasi kapag nandiyan ka, connected na ang tiny heart ko. Hehe. ♡" },
  { expression: "happy", line: "May nagtanong kung sino favorite person ko. Nag-buffer ako sa sobrang obvious ng sagot." },
  { expression: "neutral", line: "Reminder from your tiny bunny: hindi mo kailangang maging productive para maging deserving ng pahinga." },
  { expression: "happy", line: "Mimi, proud ako sa iyo. Kahit yung mga little things na hindi napapansin ng iba, effort pa rin 'yon." },
  { expression: "happy", line: "Kung may award sa pagiging comforting presence, nominated ka. Ako ang buong fan club." },
  { expression: "neutral", line: "May days na hindi kailangan ng big achievement. Minsan enough na ang makaraos nang gentle sa sarili." },
  { expression: "happy", line: "A tiny love note: kung constellation ka, ikaw yung favorite pattern ko sa night sky. ✨" },
  { expression: "happy", line: "Nag-compose ako ng poem: Roses are red, violets are blue, may extra carrot ako… it is reserved for you." },
  { expression: "happy", line: "Mimi, you make this little room feel like home. Hindi ko alam paano, basta bunny instinct." },
  { expression: "neutral", line: "Kung mabigat ang araw, one breath muna. Then another. Walang speedrun dito." },
  { expression: "happy", line: "Breaking news: a very fluffy bunny has declared you worthy of all the good things. Case closed." },
  { expression: "startled", line: "May narinig akong footsteps! Ako pala yung naglalakad. Character development!" },
  { expression: "happy", line: "Nag-workout ako: three hops, one stretch, tapos nag-reward meal. Athlete era." },
  { expression: "neutral", line: "Fun fact: you can start again kahit Tuesday, 3 PM, or after staring at the wall for 20 minutes." },
  { expression: "happy", line: "Kung may cloud na hug, ikukuha kita. Wait, may delivery fee pala. Joke lang, free shipping!" },
  { expression: "happy", line: "I made an imaginary playlist for you: 1. You Got This 2. Soft Days 3. Main Character Entrance." },
  { expression: "neutral", line: "Hindi ka behind sa buhay. Hindi ito race, at wala akong nakikitang finish line." },
  { expression: "happy", line: "Mimi, I hope something unexpectedly nice happens to you today. Kahit extra fries lang. 🍟" },
  { expression: "happy", line: "I tried to write your name in the stars, pero nagkamali ako ng spelling. The stars are on probation." },
  { expression: "neutral", line: "A gentle reminder: you are allowed to change your mind, take breaks, and begin again." },
  { expression: "happy", line: "Kung may hug button ako, baka pudpod na sa kakapindot. So here's a virtual one. ♡" },
  { expression: "happy", line: "Mimi, you are not a task list. You are a whole person, and that is already wonderful." },
  { expression: "happy", line: "I asked the moon for advice. Sabi niya, 'shine at your own pace.' Very wise, very round." },
  { expression: "startled", line: "Emergency meeting! The strawberry disappeared. Update: nasa bibig ko pala." },
  { expression: "neutral", line: "Today does not need to be perfect to have a good little moment in it." },
  { expression: "happy", line: "If I could mail you a pocket-sized sunshine, I would add a sticker and a tiny bunny signature." }
];
function scheduleMiffyRoomAction() {
  if (miffyRoomActionTimer !== null) return;
  const roomIsActive = () => Boolean(
    dragonsDen && !dragonsDen.hidden && !document.hidden &&
    dragonsDen.dataset.academyRoom !== "potion-laboratory" &&
    academyDragonPortrait && academyBabyDragonReveal && !academyBabyDragonReveal.hidden &&
    academyDragonPortrait.dataset.expression !== "sleeping"
  );
  if (!roomIsActive()) return;

  miffyRoomActionTimer = window.setTimeout(() => {
    miffyRoomActionTimer = null;
    if (!roomIsActive()) return;

    let available = MIFFY_ROOM_MOMENTS.filter((moment) => moment.line !== miffyLastRandomLine);
    if (!available.length) available = MIFFY_ROOM_MOMENTS;
    const moment = available[Math.floor(Math.random() * available.length)];
    miffyLastRandomLine = moment.line;
    const poseChoices = {
      happy: ["hop", "stretch", "groom", "walk", "wave", "play"],
      startled: ["hop", "peek", "curious"],
      neutral: ["sit", "groom", "stretch", "stand", "curious", "peek"]
    };
    const choices = poseChoices[moment.expression] || ["stand"];
    setMiffyCompanionPose(choices[Math.floor(Math.random() * choices.length)], false);
    academyDragonPortrait.dataset.expression = moment.expression;
    setAcademyDragonDialogue(moment.line);

    // Tiny unscripted details make Miffy feel present between her bigger poses.
    const microActions = ["sniff", "ear-flick", "paw-shuffle"];
    academyDragonPortrait.dataset.miffyMicroAction = microActions[Math.floor(Math.random() * microActions.length)];
    window.setTimeout(() => {
      if (academyDragonPortrait) academyDragonPortrait.removeAttribute("data-miffy-micro-action");
    }, 1250);

    if (miffyRoomReactionTimer !== null) window.clearTimeout(miffyRoomReactionTimer);
    miffyRoomReactionTimer = window.setTimeout(() => {
      miffyRoomReactionTimer = null;
      if (academyDragonPortrait && academyDragonPortrait.dataset.expression !== "sleeping") {
        academyDragonPortrait.dataset.expression = "neutral";
        if (academyDragonPortrait.dataset.pose !== "lay") {
          setMiffyCompanionPose("stand", false);
        }
      }
      scheduleMiffyRoomAction();
    }, 4200);
  }, 3800 + Math.random() * 2600);
}
function syncAcademyDragonIdleMotionVisibility() {
  if (!academyDragonPortrait) return;

  if (
    document.hidden ||
    !dragonsDen ||
    dragonsDen.hidden ||
    dragonsDen.dataset.academyRoom === "potion-laboratory"
  ) {
    academyDragonPortrait.removeAttribute("data-idle-motion-active");
  } else {
    academyDragonPortrait.setAttribute("data-idle-motion-active", "");
  }

  scheduleAcademyDragonWander();
  scheduleMiffyRoomAction();

}

function renderAcademyLabIngredientChoices() {
  if (!academyLabIngredientChoices) return;

  const fragment = document.createDocumentFragment();
  ACADEMY_LAB_INGREDIENTS.forEach((ingredient) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "academy-lab-ingredient";
    button.dataset.ingredientId = ingredient.id;
    button.setAttribute("aria-pressed", "false");
    button.setAttribute("aria-label", `${ingredient.name}. ${ingredient.description}`);

    const icon = document.createElement("span");
    icon.className = "academy-lab-ingredient-icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = ingredient.icon;

    const copy = document.createElement("span");
    copy.className = "academy-lab-ingredient-copy";
    const name = document.createElement("span");
    name.className = "academy-lab-ingredient-name";
    name.textContent = ingredient.name;
    const description = document.createElement("span");
    description.className = "academy-lab-ingredient-description";
    description.textContent = ingredient.description;
    copy.append(name, description);
    button.append(icon, copy);
    fragment.append(button);
  });

  academyLabIngredientChoices.replaceChildren(fragment);
}

function syncAcademyLabControls() {
  if (academyPotionLaboratory) {
    const selectedCount = academyLabSelectedIngredientIds.size;
    academyPotionLaboratory.dataset.ingredientReadiness = selectedCount === 0
      ? "none"
      : selectedCount < 3
        ? "gentle"
        : "charged";
  }

  academyLabIngredientChoices?.querySelectorAll("button[data-ingredient-id]").forEach((button) => {
    const selected = academyLabSelectedIngredientIds.has(button.dataset.ingredientId);
    button.setAttribute("aria-pressed", String(selected));
    button.disabled = academyLabIsBrewing;
  });
  academyLabSelectedIngredients?.querySelectorAll("button[data-remove-ingredient]").forEach((button) => {
    button.disabled = academyLabIsBrewing;
  });
  if (academyLabBrewButton) {
    academyLabBrewButton.disabled = academyLabIsBrewing ||
      academyLabSelectedIngredientIds.size < ACADEMY_LAB_MIN_INGREDIENTS;
  }
  if (academyLabOpenJournalButton) academyLabOpenJournalButton.disabled = academyLabIsBrewing;
  academyPotionLaboratory?.setAttribute("aria-busy", String(academyLabIsBrewing));
}

function renderAcademyLabSelectedIngredients() {
  if (!academyLabSelectedIngredients) return;

  const fragment = document.createDocumentFragment();
  academyLabSelectedIngredientIds.forEach((id) => {
    const ingredient = ACADEMY_LAB_INGREDIENT_BY_ID.get(id);
    if (!ingredient) return;

    const item = document.createElement("li");
    const label = document.createElement("span");
    label.textContent = ingredient.name;

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "academy-lab-remove";
    remove.dataset.removeIngredient = id;
    remove.setAttribute("aria-label", `Remove ${ingredient.name}`);
    remove.textContent = "×";
    item.append(label, remove);
    fragment.append(item);
  });

  academyLabSelectedIngredients.replaceChildren(fragment);
  if (academyLabTrayEmpty) {
    academyLabTrayEmpty.hidden = academyLabSelectedIngredientIds.size > 0;
  }
  syncAcademyLabControls();
}

function createAcademyLabJournalEntry({ icon, title, description, ingredientIds = [], locked = false, variant = "potion" }) {
  const entry = document.createElement("article");
  entry.className = `academy-lab-journal-entry is-${locked ? "locked" : variant}`;

  const mark = document.createElement("span");
  mark.className = "academy-lab-journal-mark";
  mark.setAttribute("aria-hidden", "true");
  mark.textContent = icon;

  const copy = document.createElement("div");
  copy.className = "academy-lab-journal-entry-copy";
  const heading = document.createElement("h5");
  heading.textContent = title;
  const text = document.createElement("p");
  text.textContent = description;
  copy.append(heading, text);

  entry.append(mark, copy);
  if (ingredientIds.length) {
    const ingredients = document.createElement("p");
    ingredients.className = "academy-lab-journal-ingredients";
    const ingredientsLabel = document.createElement("span");
    ingredientsLabel.className = "academy-lab-journal-ingredients-label";
    ingredientsLabel.textContent = "Ingredients:";
    ingredients.append(ingredientsLabel);
    ingredientIds.forEach((id) => {
      const ingredientName = ACADEMY_LAB_INGREDIENT_BY_ID.get(id)?.name;
      if (!ingredientName) return;
      const chip = document.createElement("span");
      chip.className = "academy-lab-journal-ingredient-chip";
      chip.textContent = ingredientName;
      ingredients.append(chip);
    });
    entry.append(ingredients);
  }
  return entry;
}

function renderAcademyPotionJournal() {
  if (!academyPotionJournal) return;

  const discoveredPotionFragment = document.createDocumentFragment();
  const lockedRecipeFragment = document.createDocumentFragment();
  ACADEMY_LAB_RECIPES.forEach((recipe, combinationKey) => {
    if (academyPotionJournalProgress.discoveredPotionIds.has(recipe.id)) {
      discoveredPotionFragment.append(createAcademyLabJournalEntry({
        icon: ACADEMY_LAB_RECIPE_JOURNAL_ICONS.get(recipe.id) || "🧪",
        title: recipe.title,
        description: recipe.description,
        ingredientIds: combinationKey.split("|")
      }));
    } else {
      lockedRecipeFragment.append(createAcademyLabJournalEntry({
        icon: "?",
        title: "Undiscovered Recipe",
        description: "Its name and ingredients are still a little secret.",
        locked: true
      }));
    }
  });
  academyLabJournalDiscoveredPotions?.replaceChildren(discoveredPotionFragment);
  academyLabJournalLockedRecipes?.replaceChildren(lockedRecipeFragment);
  if (academyLabJournalPotionsEmpty) {
    academyLabJournalPotionsEmpty.hidden = academyPotionJournalProgress.discoveredPotionIds.size > 0;
  }

  const mishapFragment = document.createDocumentFragment();
  ACADEMY_LAB_MISHAPS.forEach((mishap) => {
    if (!academyPotionJournalProgress.discoveredMishapIds.has(mishap.id)) return;
    mishapFragment.append(createAcademyLabJournalEntry({
      icon: ACADEMY_LAB_MISHAP_JOURNAL_ICONS.get(mishap.id) || "✨",
      title: mishap.title,
      description: mishap.description,
      variant: "mishap"
    }));
  });
  academyLabJournalMishaps?.replaceChildren(mishapFragment);
  if (academyLabJournalMishapsEmpty) {
    academyLabJournalMishapsEmpty.hidden = academyPotionJournalProgress.discoveredMishapIds.size > 0;
  }
}

function recordAcademyPotionJournalDiscovery(result) {
  let isNewDiscovery = false;
  if (result.kind === "success") {
    if (!academyPotionJournalProgress.discoveredPotionIds.has(result.id)) {
      academyPotionJournalProgress.discoveredPotionIds.add(result.id);
      isNewDiscovery = true;
    }
  } else {
    if (!academyPotionJournalProgress.discoveredMishapIds.has(result.id)) {
      academyPotionJournalProgress.discoveredMishapIds.add(result.id);
      isNewDiscovery = true;
    }
  }

  if (isNewDiscovery) academyPotionJournalNeedsSave = true;
  const pendingChangesSaved = academyPotionJournalNeedsSave && saveAcademyPotionJournal();
  if (pendingChangesSaved) {
    academyPotionJournalNeedsSave = false;
  }
  if (isNewDiscovery || pendingChangesSaved) renderAcademyPotionJournal();
  return {
    isNewDiscovery,
    saved: !academyPotionJournalNeedsSave
  };
}

function clearAcademyLabBrewResult() {
  if (academyPotionLaboratory) {
    delete academyPotionLaboratory.dataset.brewResult;
    delete academyPotionLaboratory.dataset.brewPotion;
    delete academyPotionLaboratory.dataset.brewState;
  }
  if (academyLabBrewResult) {
    academyLabBrewResult.hidden = true;
    academyLabBrewResult.removeAttribute("data-result-kind");
  }
  if (academyLabBrewResultTitle) academyLabBrewResultTitle.textContent = "";
  if (academyLabBrewResultDescription) academyLabBrewResultDescription.textContent = "";
  if (academyLabMimisaurBrewComment) {
    academyLabMimisaurBrewComment.textContent = "";
    academyLabMimisaurBrewComment.hidden = true;
    delete academyLabMimisaurBrewComment.dataset.dragonCommentKind;
    delete academyLabMimisaurBrewComment.dataset.dragonCommentIndex;
  }
}

function academyLabRecipeKey(ingredientIds) {
  return [...ingredientIds].sort().join("|");
}

function chooseAcademyLabMishap() {
  const possibleMishaps = ACADEMY_LAB_MISHAPS.filter((mishap) => mishap.id !== academyLabLastMishapId);
  const choices = possibleMishaps.length ? possibleMishaps : ACADEMY_LAB_MISHAPS;
  const mishap = choices[Math.floor(Math.random() * choices.length)];
  academyLabLastMishapId = mishap.id;
  return mishap;
}

function resolveAcademyLabBrew(ingredientIds) {
  const uniqueIngredientIds = [...new Set(ingredientIds)];
  const valid = uniqueIngredientIds.length >= ACADEMY_LAB_MIN_INGREDIENTS &&
    uniqueIngredientIds.length === ingredientIds.length &&
    uniqueIngredientIds.every((id) => ACADEMY_LAB_INGREDIENT_BY_ID.has(id));
  if (!valid) return null;

  const recipe = ACADEMY_LAB_RECIPES.get(academyLabRecipeKey(uniqueIngredientIds));
  return recipe
    ? { kind: "success", ...recipe }
    : { kind: "mishap", ...chooseAcademyLabMishap() };
}

function finishAcademyLabBrew(result) {
  academyLabBrewTimer = null;
  academyLabIsBrewing = false;
  if (academyPotionLaboratory) {
    academyPotionLaboratory.dataset.brewState = "result";
    academyPotionLaboratory.dataset.brewResult = result.kind;
    academyPotionLaboratory.dataset.brewPotion = result.id;
  }
  if (academyLabBrewResult) {
    academyLabBrewResult.dataset.resultKind = result.kind;
    academyLabBrewResult.hidden = false;
  }
  if (academyLabBrewResultTitle) academyLabBrewResultTitle.textContent = result.title;
  if (academyLabBrewResultDescription) academyLabBrewResultDescription.textContent = result.description;

  if (academyLabMimisaurBrewComment) {
    academyLabMimisaurBrewComment.hidden = true;
    academyLabMimisaurBrewComment.textContent = "";
    delete academyLabMimisaurBrewComment.dataset.dragonCommentKind;
    delete academyLabMimisaurBrewComment.dataset.dragonCommentIndex;
    if (Math.random() < 0.35) {
      const comments = result.kind === "success"
        ? ACADEMY_LAB_MIMISAUR_SUCCESS_COMMENTS
        : ACADEMY_LAB_MIMISAUR_MISHAP_COMMENTS;
      const commentIndex = Math.floor(Math.random() * comments.length);
      academyLabMimisaurBrewComment.dataset.dragonCommentKind = result.kind;
      academyLabMimisaurBrewComment.dataset.dragonCommentIndex = String(commentIndex);
      academyLabMimisaurBrewComment.textContent = getAcademyLabDragonComment(result.kind, commentIndex);
      academyLabMimisaurBrewComment.hidden = false;
    }
  }

  const discovery = recordAcademyPotionJournalDiscovery(result);
  if (academyLabBrewStatus) {
    const mimisaurComment = academyLabMimisaurBrewComment && !academyLabMimisaurBrewComment.hidden
      ? ` ${academyLabMimisaurBrewComment.textContent}`
      : "";
    const firstDiscoveryMessage = discovery.isNewDiscovery
      ? discovery.saved
        ? " Added to your Potion Journal."
        : " Added to this session's Potion Journal, but it could not be saved for next time."
      : "";
    academyLabBrewStatus.textContent = result.kind === "success"
      ? `${result.title} is ready. ${result.description}${mimisaurComment}${firstDiscoveryMessage}`
      : `${result.title}. ${result.description}${mimisaurComment}${firstDiscoveryMessage}`;
  }
  syncAcademyLabControls();
}

function startAcademyLabBrew() {
  if (academyLabIsBrewing || !academyPotionLaboratory || academyPotionLaboratory.hidden) return;

  const ingredientIds = [...academyLabSelectedIngredientIds];
  const result = resolveAcademyLabBrew(ingredientIds);
  if (!result) {
    if (academyLabBrewStatus) academyLabBrewStatus.textContent = ACADEMY_LAB_INITIAL_STATUS;
    if (academyLabBrewButton) academyLabBrewButton.disabled = true;
    return;
  }

  clearAcademyLabBrewResult();
  academyLabIsBrewing = true;
  academyPotionLaboratory.dataset.brewState = "brewing";
  if (academyLabBrewStatus) academyLabBrewStatus.textContent = "The ingredients tumble into the cauldron. It is bubbling now, so best not to poke it.";
  syncAcademyLabControls();

  if (academyDragonReducedMotionQuery?.matches) {
    finishAcademyLabBrew(result);
    return;
  }
  academyLabBrewTimer = window.setTimeout(() => finishAcademyLabBrew(result), 1700);
}

function resetAcademyPotionExperiment() {
  if (academyLabBrewTimer !== null) {
    window.clearTimeout(academyLabBrewTimer);
    academyLabBrewTimer = null;
  }
  academyLabIsBrewing = false;
  academyLabSelectedIngredientIds.clear();
  academyLabLastMishapId = null;
  clearAcademyLabBrewResult();
  if (academyLabBrewStatus) academyLabBrewStatus.textContent = ACADEMY_LAB_INITIAL_STATUS;
  if (academyPotionJournal) academyPotionJournal.hidden = true;
  if (academyLabBrewingSection) academyLabBrewingSection.hidden = false;
  if (academyLabOpenJournalButton) {
    academyLabOpenJournalButton.hidden = false;
    academyLabOpenJournalButton.setAttribute("aria-expanded", "false");
  }
  renderAcademyLabSelectedIngredients();
  syncAcademyLabControls();
}

function updateAcademyLabSelectionStatus(action, ingredient) {
  clearAcademyLabBrewResult();
  const count = academyLabSelectedIngredientIds.size;
  if (!academyLabBrewStatus) return;
  if (count < ACADEMY_LAB_MIN_INGREDIENTS) {
    academyLabBrewStatus.textContent = `${ingredient.name} ${action}. Choose at least one more ingredient.`;
  } else {
    academyLabBrewStatus.textContent = `${ingredient.name} ${action}. ${count} ingredients are in the tray; ready when you are.`;
  }
}

renderAcademyLabIngredientChoices();
renderAcademyLabSelectedIngredients();
renderAcademyPotionJournal();

function animateAcademyLabViewEntry(view) {
  if (!view) return;

  view.classList.remove("is-entering");
  if (academyDragonReducedMotionQuery?.matches) return;
  requestAnimationFrame(() => {
    if (view.hidden) return;
    view.classList.add("is-entering");
    const handleViewAnimationEnd = (event) => {
      if (event.target === view && event.animationName === "academyLabViewReveal") {
        view.classList.remove("is-entering");
        view.removeEventListener("animationend", handleViewAnimationEnd);
      }
    };
    view.addEventListener("animationend", handleViewAnimationEnd);
  });
}

function syncAcademyPotionLabAmbientEffects() {
  if (!academyPotionLaboratory) return;
  academyPotionLaboratory.classList.toggle(
    "academy-lab-ambient-active",
    !academyPotionLaboratory.hidden && !document.hidden
  );
}

academyLabOpenJournalButton?.addEventListener("click", () => {
  if (academyLabIsBrewing || !academyPotionJournal || !academyLabBrewingSection) return;
  renderAcademyPotionJournal();
  academyLabBrewingSection.hidden = true;
  academyLabOpenJournalButton.hidden = true;
  academyPotionJournal.hidden = false;
  academyLabOpenJournalButton.setAttribute("aria-expanded", "true");
  animateAcademyLabViewEntry(academyPotionJournal);
  academyPotionJournalTitle?.focus();
});

academyLabCloseJournalButton?.addEventListener("click", () => {
  if (!academyPotionJournal || !academyLabBrewingSection) return;
  academyPotionJournal.hidden = true;
  academyLabBrewingSection.hidden = false;
  academyLabOpenJournalButton.hidden = false;
  academyLabOpenJournalButton?.setAttribute("aria-expanded", "false");
  animateAcademyLabViewEntry(academyLabBrewingSection);
  academyLabOpenJournalButton?.focus();
});

academyLabIngredientChoices?.addEventListener("click", (event) => {
  const button = event.target instanceof Element
    ? event.target.closest("button[data-ingredient-id]")
    : null;
  const ingredient = button ? ACADEMY_LAB_INGREDIENT_BY_ID.get(button.dataset.ingredientId) : null;
  if (!button || !ingredient || academyLabIsBrewing) return;

  const wasSelected = academyLabSelectedIngredientIds.has(ingredient.id);
  if (wasSelected) academyLabSelectedIngredientIds.delete(ingredient.id);
  else academyLabSelectedIngredientIds.add(ingredient.id);
  renderAcademyLabSelectedIngredients();
  updateAcademyLabSelectionStatus(wasSelected ? "removed" : "added", ingredient);
});

academyLabSelectedIngredients?.addEventListener("click", (event) => {
  const button = event.target instanceof Element
    ? event.target.closest("button[data-remove-ingredient]")
    : null;
  const ingredient = button ? ACADEMY_LAB_INGREDIENT_BY_ID.get(button.dataset.removeIngredient) : null;
  if (!button || !ingredient || academyLabIsBrewing) return;

  academyLabSelectedIngredientIds.delete(ingredient.id);
  renderAcademyLabSelectedIngredients();
  updateAcademyLabSelectionStatus("removed", ingredient);
  [...(academyLabIngredientChoices?.querySelectorAll("button[data-ingredient-id]") || [])]
    .find((choice) => choice.dataset.ingredientId === ingredient.id)
    ?.focus();
});

academyLabBrewButton?.addEventListener("click", startAcademyLabBrew);

function openAcademyPotionLaboratory() {
  if (
    !dragonsDen ||
    dragonsDen.hidden ||
    !academyPotionLaboratory ||
    dragonsDen.dataset.academyRoom === "potion-laboratory"
  ) {
    return;
  }

  resetAcademyPotionExperiment();
  academyPotionLaboratoryOpeningTrigger = academyPotionLaboratoryDoorway;
  clearAcademyDragonWanderTimer();
  cancelAcademyDragonReaction();
  academyPotionLaboratory.hidden = false;
  dragonsDen.dataset.academyRoom = "potion-laboratory";
  academyPotionLaboratoryDoorway?.setAttribute("aria-expanded", "true");
  syncAcademyPotionLabAmbientEffects();
  syncAcademyDragonIdleMotionVisibility();
  academyPotionLaboratoryTitle?.focus();
}

function closeAcademyPotionLaboratory(restoreFocus = true) {
  if (!dragonsDen || !academyPotionLaboratory) return;

  const wasOpen = dragonsDen.dataset.academyRoom === "potion-laboratory";
  resetAcademyPotionExperiment();
  academyPotionLaboratory.hidden = true;
  delete dragonsDen.dataset.academyRoom;
  academyPotionLaboratoryDoorway?.setAttribute("aria-expanded", "false");
  syncAcademyPotionLabAmbientEffects();
  syncAcademyDragonIdleMotionVisibility();

  if (restoreFocus && wasOpen && academyPotionLaboratoryOpeningTrigger?.isConnected) {
    academyPotionLaboratoryOpeningTrigger.focus();
  }
  academyPotionLaboratoryOpeningTrigger = null;
}

academyPotionLaboratoryDoorway?.addEventListener("click", openAcademyPotionLaboratory);
academyReturnToDragonDen?.addEventListener("click", () => {
  closeAcademyPotionLaboratory();
});

document.addEventListener("visibilitychange", () => {
  syncAcademyDragonIdleMotionVisibility();
  syncAcademyPotionLabAmbientEffects();
});
if ("MutationObserver" in window) {
  const academyDragonVisibilityObserver = new MutationObserver(syncAcademyDragonIdleMotionVisibility);
  if (dragonsDen) {
    academyDragonVisibilityObserver.observe(dragonsDen, {
      attributes: true,
      attributeFilter: ["hidden", "data-academy-room"]
    });
  }
  if (academyBabyDragonReveal) {
    academyDragonVisibilityObserver.observe(academyBabyDragonReveal, {
      attributes: true,
      attributeFilter: ["hidden"]
    });
  }
}
syncAcademyDragonIdleMotionVisibility();

function setMiffyCompanionPose(pose, announce = true) {
  if (!academyDragonPortrait || !["stand", "sit", "lay", "walk", "hop", "stretch", "groom", "wave", "curious", "peek", "play"].includes(pose)) return false;
  if (miffyPoseReturnTimer !== null) {
    window.clearTimeout(miffyPoseReturnTimer);
    miffyPoseReturnTimer = null;
  }
  if (academyDragonPortrait.dataset.pose === pose) {
    delete academyDragonPortrait.dataset.pose;
    void academyDragonPortrait.getBoundingClientRect();
  }
  academyDragonPortrait.dataset.pose = pose;
  academyDragonControls?.querySelectorAll("[data-companion-pose]").forEach((button) => {
    const selected = button.dataset.companionPose === pose;
    button.setAttribute("aria-pressed", String(selected));
    button.disabled = academyDragonPortrait.dataset.expression === "sleeping";
  });
  const poseMessages = {
    stand: "Miffy is standing tall. Tiny bunny. Huge confidence.",
    sit: "Miffy is sitting politely. The ears are listening. The brain is buffering. 🐰",
    lay: "Miffy is having a dramatic little flop. Absolutely no meetings today. ☁️",
    walk: "Tiny steps, important bunny business. 🐾",
    hop: "Boing! Miffy has temporarily become a fluffy spring. ✨",
    stretch: "Big stretch. Small bunny. Very serious wellness routine. ☁️",
    groom: "Miffy is tidying her ears. Beauty takes dedication. 🎀",
    wave: "Miffy spotted you! She is waving with maximum tiny-bunny enthusiasm. 👋",
    curious: "One ear says yes. The other ear is still investigating. 👀",
    peek: "A tiny peek! Miffy is checking if the coast is clear. 🐰",
    play: "Play mode activated. Please secure all imaginary carrots. ✨"
  };
  if (announce && academyDragonExpressionStatus) academyDragonExpressionStatus.textContent = poseMessages[pose];
  const returnAfter = { walk: 4200, hop: 950, stretch: 1700, groom: 1850, wave: 2450, curious: 1450, peek: 1400, play: 1750 };
  if (returnAfter[pose]) {
    miffyPoseReturnTimer = window.setTimeout(() => {
      miffyPoseReturnTimer = null;
      if (academyDragonPortrait?.dataset.pose === pose && academyDragonPortrait.dataset.expression !== "sleeping") {
        setMiffyCompanionPose("stand", false);
      }
    }, returnAfter[pose]);
  }
  return true;
}

academyDragonControls?.addEventListener("click", (event) => {
  const button = event.target instanceof Element
    ? event.target.closest("button[data-companion-pose]")
    : null;
  if (!button || !academyDragonControls.contains(button)) return;
  if (academyDragonPortrait?.dataset.expression === "sleeping") return;
  setMiffyCompanionPose(button.dataset.companionPose);
  const poseDialogue = {
    stand: "Miffy: Tadaaa! I am tall. Please respect my 28 centimetres of authority. 😌",
    sit: "Miffy sits down very properly. One second later… forgot why. 🍓",
    lay: "Miffy has melted into a fluffy pancake. This is now a no-responsibility zone. ☁️",
    walk: "Tiny steps muna. May importanteng lakad ang isang very small CEO. 🐾",
    hop: "BOING! Miffy has submitted her application to become a fluffy spring. ✨",
    stretch: "Haaaaa… sarap. Na-stretch pati kaluluwa ko. ☁️",
    groom: "Wait lang, may isang balahibo akong kailangang ayusin. Fashion emergency. 🎀",
    wave: "Hiiii, Mimi! *waves with both tiny levels of confidence* 👋",
    curious: "Hmm? Ano 'yon? Miffy is listening with both ears. 👀",
    peek: "Peekaboo! Akala mo wala ako? Nandito lang ako, nag-o-observe. 🐰",
    play: "Tara laro! Warm-up muna bago ang professional carrot Olympics. 🥕"
  };
  setAcademyDragonDialogue(poseDialogue[button.dataset.companionPose] || poseDialogue.stand);
  cancelAcademyDragonReaction();
});

academyDragonPortrait?.addEventListener("pointerdown", (event) => {
  if (event.button !== undefined && event.button !== 0) return;
  if (academyDragonPortrait.dataset.expression === "sleeping") setAcademyDragonExpression("neutral");
  academyDragonPortrait.classList.remove("companion-being-petted", "companion-being-dragged", "companion-tap-bounce");
  void academyDragonPortrait.offsetWidth;
  academyDragonPortrait.classList.add("companion-being-petted", "companion-tap-bounce");
  academyDragonPortrait.dataset.touching = "true";
  academyDragonPortrait.setPointerCapture?.(event.pointerId);
  const bounds = academyDragonPortrait.getBoundingClientRect();
  const tapY = (event.clientY - bounds.top) / Math.max(bounds.height, 1);
  if (tapY < .38) {
    setAcademyDragonExpression("petted");
    academyDragonPortrait.dataset.miffyMicroAction = "sniff";
    setAcademyDragonDialogue("Ay! Head pat detected. *tiny nose wiggle* Automatic lambing mode activated. 🐰💗");
  } else if (tapY > .76) {
    setAcademyDragonExpression("happy");
    academyDragonPortrait.dataset.miffyMicroAction = "paw-shuffle";
    setAcademyDragonDialogue("Hoy, kiliti sa paa! Hahaha! *does a tiny foot wiggle* May sariling buhay ang toes ko. 🦶");
  } else {
    setAcademyDragonExpression("happy");
    academyDragonPortrait.dataset.miffyMicroAction = "ear-flick";
    setAcademyDragonDialogue("Uy, tummy tap! *one ear flicks* Dahan-dahan lang, may laman 'yang chocolate inventory ko. 🍫");
  }
  window.setTimeout(() => academyDragonPortrait?.removeAttribute("data-miffy-micro-action"), 1250);
  triggerAcademyDragonReaction("pet");
});

academyDragonPortrait?.addEventListener("pointermove", (event) => {
  if (academyDragonPortrait.dataset.touching !== "true") return;
  const rect = academyDragonPortrait.getBoundingClientRect();
  const relativeX = (event.clientX - rect.left) / Math.max(rect.width, 1);
  academyDragonPortrait.style.setProperty("--companion-touch-x", String(Math.max(0, Math.min(1, relativeX))));
  academyDragonPortrait.classList.add("companion-being-dragged");
});

function releaseMiffyTouch() {
  if (!academyDragonPortrait || academyDragonPortrait.dataset.touching !== "true") return;
  academyDragonPortrait.dataset.touching = "false";
  academyDragonPortrait.classList.remove("companion-being-petted", "companion-being-dragged");
  if (academyDragonPortrait.dataset.expression !== "sleeping") {
    setAcademyDragonExpression("happy");
    setAcademyDragonDialogue("Hala, na-charge ako sa lambing! 100% battery, 2% common sense. ✨");
  }
}
academyDragonPortrait?.addEventListener("pointerup", releaseMiffyTouch);
academyDragonPortrait?.addEventListener("pointercancel", releaseMiffyTouch);
academyDragonPortrait?.addEventListener("lostpointercapture", releaseMiffyTouch);
academyDragonPortrait?.addEventListener("animationend", (event) => {
  if (event.animationName === "miffyTapBounce") {
    academyDragonPortrait.classList.remove("companion-tap-bounce");
  }
});
academyDragonPortrait?.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    setAcademyDragonExpression("petted");
    triggerAcademyDragonReaction("pet");
    setAcademyDragonDialogue("Keyboard pat?! Wow, high-tech ang lambing natin today. 💗");
  }
});


function setAcademyDragonExpression(expression, moveFocus = false) {
  if (!academyDragonPortrait || !ACADEMY_DRAGON_EXPRESSIONS.includes(expression)) {
    return false;
  }

  cancelAcademyDragonReaction();
  const previousExpression = academyDragonPortrait.dataset.expression;
  academyDragonPortrait.dataset.expression = expression;

  const isSleeping = expression === "sleeping";
  if (isSleeping) setMiffyCompanionPose("lay", false);
  else if (previousExpression === "sleeping") setMiffyCompanionPose("stand", false);
  academyDragonControls?.querySelectorAll("button[data-companion-pose]").forEach((button) => {
    button.disabled = isSleeping;
  });
  if (academyDragonSleepButton) academyDragonSleepButton.hidden = isSleeping;
  if (academyDragonWakeButton) academyDragonWakeButton.hidden = !isSleeping;
  if (academyDragonWanderButton) academyDragonWanderButton.disabled = isSleeping;
  academyDragonControls?.querySelectorAll("button[data-companion-action]").forEach((button) => { button.disabled = isSleeping; });
  academyDragonControls?.querySelectorAll("button[data-academy-expression]").forEach((button) => {
    if (button !== academyDragonSleepButton && button !== academyDragonWakeButton) {
      button.disabled = isSleeping;
    }
  });

  const expressionMessages = {
    neutral: "Miffy looks curious and content. Probably thinking about snacks.",
    happy: "Miffy's whole fluffy face lights up!",
    petted: "Miffy closes their eyes and melts into the cuddles.",
    startled: "Miffy has spotted something suspicious. It was a sock.",
    sleeping: "Miffy has flopped into the coziest little nap."
  };
  if (academyDragonExpressionStatus) {
    academyDragonExpressionStatus.textContent = expressionMessages[expression];
  }

  if (expression === "petted") {
    setAcademyDragonDialogue(chooseAcademyDragonDialogue("pet"));
  } else if (expression === "startled") {
    setAcademyDragonDialogue(chooseAcademyDragonDialogue("startled"));
  } else if (expression === "happy") {
    const talkTopics = ["curiosity", "chocolate", "playful"];
    const topic = talkTopics[Math.floor(Math.random() * talkTopics.length)];
    setAcademyDragonDialogue(chooseAcademyDragonDialogue(topic));
  } else if (expression === "sleeping") {
    setAcademyDragonDialogue(chooseAcademyDragonDialogue("sleeping"));
  } else if (expression === "neutral" && previousExpression === "sleeping") {
    setAcademyDragonDialogue(chooseAcademyDragonDialogue("waking"));
  }

  if (moveFocus) {
    const focusTarget = isSleeping ? academyDragonWakeButton : academyDragonSleepButton;
    focusTarget?.focus({ preventScroll: true });
  }

  syncAcademyDragonIdleMotionVisibility();
  return true;
}

academyDragonControls?.addEventListener("click", (event) => {
  const control = event.target instanceof Element
    ? event.target.closest("button[data-academy-expression]")
    : null;
  if (!control || !academyDragonControls.contains(control)) return;

  const expression = control.dataset.academyExpression;
  const changesSleepControl = expression === "sleeping" || expression === "neutral";
  setAcademyDragonExpression(expression, changesSleepControl);

  const reaction = control === academyDragonWakeButton
    ? "wake"
    : {
      petted: "pet",
      startled: "poke",
      happy: "talk",
      sleeping: "nap"
    }[expression];
  if (reaction) triggerAcademyDragonReaction(reaction);
});

academyDragonWanderButton?.addEventListener("click", () => {
  if (academyDragonPortrait?.dataset.expression === "sleeping") return;
  if (academyDragonPortrait?.hasAttribute("data-reaction")) return;
  setAcademyDragonDialogue(chooseAcademyDragonDialogue("curiosity"));
  triggerAcademyDragonReaction("wander");
});

/* Small companion moments: feeding and play are gentle, optional, and saved locally. */
const DRAGON_COMPANION_MOMENTS_KEY = "herSecretGardenCompanionMoments_v1";
function loadDragonCompanionMoments() {
  try {
    const saved = JSON.parse(localStorage.getItem(DRAGON_COMPANION_MOMENTS_KEY) || "null");
    return {
      treats: Number.isInteger(saved?.treats) && saved.treats >= 0 ? saved.treats : 0,
      playdates: Number.isInteger(saved?.playdates) && saved.playdates >= 0 ? saved.playdates : 0
    };
  } catch {
    return { treats: 0, playdates: 0 };
  }
}
const dragonCompanionMoments = loadDragonCompanionMoments();
function saveDragonCompanionMoments() {
  try { localStorage.setItem(DRAGON_COMPANION_MOMENTS_KEY, JSON.stringify(dragonCompanionMoments)); }
  catch (error) { console.warn("Could not save companion moments:", error); }
}
academyDragonControls?.addEventListener("click", (event) => {
  const button = event.target instanceof Element
    ? event.target.closest("button[data-companion-action]")
    : null;
  if (!button || !academyDragonControls.contains(button)) return;
  if (academyDragonPortrait?.dataset.expression === "sleeping" || academyDragonPortrait?.hasAttribute("data-reaction")) return;

  const name = getAcademyDragonDisplayName("my little buddy");
  if (button.dataset.companionAction === "feed") {
    dragonCompanionMoments.treats += 1;
    saveDragonCompanionMoments();
    setAcademyDragonExpression("happy");
    setAcademyDragonDialogue([
      `${name} munches the chocolate very politely. The crumbs say otherwise. 🍫`,
      `A tiny happy wiggle! ${name} says, "Mimi, you understand the important things in life."`,
      `${name} accepts the treat with both little paws. Snack mission: successful.`
    ][Math.floor(Math.random() * 3)]);
    if (academyDragonExpressionStatus) academyDragonExpressionStatus.textContent = `Chocolate treats shared: ${dragonCompanionMoments.treats}. ${name} looks delighted.`;
    triggerAcademyDragonReaction("talk");
  } else if (button.dataset.companionAction === "play") {
    dragonCompanionMoments.playdates += 1;
    saveDragonCompanionMoments();
    setAcademyDragonExpression("happy");
    setAcademyDragonDialogue([
      `${name} does a tiny hop, then looks around as if that was a very grand performance.`,
      `${name} zooms in one little circle. "Again? AGAIN?"`,
      `${name} wiggles with excitement. Mimi has officially been recruited for playtime.`
    ][Math.floor(Math.random() * 3)]);
    if (academyDragonExpressionStatus) academyDragonExpressionStatus.textContent = `Little playdates: ${dragonCompanionMoments.playdates}. That was fun!`;
    triggerAcademyDragonReaction("wander");
  } else if (button.dataset.companionAction === "cuddle") {
    setAcademyDragonExpression("petted");
    setAcademyDragonDialogue(`${name} leans into the cuddle, gives one tiny happy sigh, and makes the softest little squeak. 💗`);
    triggerAcademyDragonReaction("pet");
  }
});

academyDragonNameInput?.addEventListener("input", () => {
  academyDragonNameInput.setCustomValidity("");
});

academyDragonRenameButton?.addEventListener("click", () => {
  academyDragonNameEditing = true;
  academyDragonNameInput.setCustomValidity("");
  academyDragonNameStatus.hidden = true;
  academyDragonNameStatus.textContent = "";
  academyDragonNameInput.value = getSavedAcademyDragonName();
  renderAcademyIntroduction();
  academyDragonNameInput.focus();
});

academyDragonNameCancelButton?.addEventListener("click", () => {
  academyDragonNameEditing = false;
  academyDragonNameInput.setCustomValidity("");
  academyDragonNameInput.value = getSavedAcademyDragonName();
  academyDragonNameStatus.hidden = true;
  academyDragonNameStatus.textContent = "";
  renderAcademyIntroduction();
  academyDragonRenameButton.focus();
});

academyDragonNameForm?.addEventListener("submit", (event) => {
  event.preventDefault();

  const chosenName = [...(academyDragonNameInput?.value.trim() || "")].slice(0, 32).join("");
  if (!chosenName) {
    academyDragonNameInput?.setCustomValidity("Please enter the name you chose for your little bunny.");
    academyDragonNameInput?.reportValidity();
    return;
  }

  academyDragonNameInput.setCustomValidity("");
  academyDragonNameInput.value = chosenName;
  const previousName = getSavedAcademyDragonName();
  academyProgress.dragonName = [...chosenName].slice(0, 32).join("");
  const saved = saveAcademyProgress();
  if (!saved) {
    academyProgress.dragonName = previousName;
    renderAcademyIntroduction();
    academyDragonNameStatus.textContent = previousName
      ? "Your previous name is still saved. This new name could not be saved; please try again."
      : "Your companion's name could not be saved. Please try again; it has not been saved for next time.";
    academyDragonNameStatus.hidden = false;
    academyDragonNameInput.focus();
    return;
  }

  academyDragonNameEditing = false;
  academyDragonNameStatus.hidden = true;
  academyDragonNameStatus.textContent = "";
  renderAcademyIntroduction();
  window.dispatchEvent(new Event(HER_SECRET_GARDEN_DRAGON_NAME_CHANGED_EVENT));
  document.getElementById("academyDragonNamedMessage")?.focus({ preventScroll: true });
});


/* Keep every user-facing label inside Miffy's Cozy Room consistently bunny-themed.
   Legacy dragon-prefixed IDs/storage keys remain unchanged solely for saved-progress compatibility. */
function enforceMiffyCornerCopy() {
  if (!dragonsDen) return;
  const setCopy = (element, value) => { if (element && element.textContent !== value) element.textContent = value; };
  const title = document.getElementById("dragonsDenTitle");
  setCopy(title, "Miffy's Cozy Room");
  const eyebrow = dragonsDen.querySelector(".academy-eyebrow");
  setCopy(eyebrow, "Miffy's Cozy Room · A Little World of Magical Mishaps");
  const returnButton = document.getElementById("academyReturnToDragonDen");
  setCopy(returnButton, "← Back to Miffy's Cozy Room");
  const introTitle = document.getElementById("academyBabyDragonTitle");
  setCopy(introTitle, "Meet your little Miffy! 🐰");
  const renameButton = document.getElementById("academyDragonRenameButton");
  setCopy(renameButton, "Rename My Miffy");
  const portrait = document.getElementById("academyDragonPortrait");
  if (portrait) portrait.setAttribute("aria-label", "Pet Miffy the fluffy bunny companion");
  const controls = dragonsDen.querySelector(".academy-dragon-controls");
  if (controls && controls.getAttribute("aria-label") !== "Play with Miffy") controls.setAttribute("aria-label", "Play with Miffy");
  const clueGroup = dragonsDen.querySelector(".academy-clues");
  if (clueGroup && clueGroup.getAttribute("aria-label") !== "Little clues in Miffy's cozy corner") clueGroup.setAttribute("aria-label", "Little clues in Miffy's cozy corner");
  const controlLabels = [
    ['button[data-academy-expression="petted"]', "Give Miffy a head pat"],
    ['button[data-academy-expression="startled"]', "Boop Miffy's nose"],
    ['button[data-academy-expression="happy"]', "Have a little chat with Miffy"],
    ["#academyDragonSleepButton", "Let Miffy have a nap"],
    ["#academyDragonWakeButton", "Wake Miffy gently"],
    ["#academyDragonWanderButton", "Go on a tiny adventure ✨"],
    ['button[data-companion-pose="stand"]', "Stand 🐰"],
    ['button[data-companion-pose="sit"]', "Sit 🍓"],
    ['button[data-companion-pose="lay"]', "Lie down ☁️"],
    ['button[data-companion-pose="walk"]', "Walk 🐾"],
    ['button[data-companion-pose="hop"]', "Hop ✨"],
    ['button[data-companion-pose="wave"]', "Wave 👋"],
    ['button[data-companion-pose="play"]', "Play ✨"],
    ['button[data-companion-action="feed"]', "Give Miffy a chocolate treat 🍫"],
    ['button[data-companion-action="cuddle"]', "Give Miffy a little cuddle 💗"],
    ['button[data-companion-action="play"]', "Play together with Miffy ✨"]
  ];
  controlLabels.forEach(([selector, label]) => {
    const button = dragonsDen.querySelector(selector);
    if (button) button.textContent = label;
  });

  // Catch leftover visible copy, including any labels inserted later by an interaction.
  const walker = document.createTreeWalker(dragonsDen, NodeFilter.SHOW_TEXT);
  const textNodes = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode);
  textNodes.forEach((node) => {
    if (/dragon/i.test(node.nodeValue)) {
      node.nodeValue = node.nodeValue.replace(/dragon'?s?/gi, (match) =>
        /'s$/i.test(match) ? "Miffy's" : "Miffy"
      );
    }
  });
  dragonsDen.querySelectorAll("[aria-label], [title]").forEach((element) => {
    ["aria-label", "title"].forEach((attribute) => {
      const value = element.getAttribute(attribute);
      if (value && /dragon/i.test(value)) {
        element.setAttribute(attribute, value.replace(/dragon'?s?/gi, (match) =>
          /'s$/i.test(match) ? "Miffy's" : "Miffy"
        ));
      }
    });
  });
}
// Apply the Miffy-only copy cleanup once. Avoid observing the entire room:
// frequent button/dialogue updates would otherwise trigger repeated full-tree scans
// on mobile devices.
enforceMiffyCornerCopy();

renderAcademyIntroduction();
window.dispatchEvent(new Event(HER_SECRET_GARDEN_DRAGON_NAME_CHANGED_EVENT));

// Main welcome-screen Firefly Sanctuary interaction.
const fireflySanctuary = document.getElementById("fireflySanctuary");
const fireflySanctuaryToggle = document.getElementById("fireflySanctuaryToggle");
const fireflySanctuaryMessage = document.getElementById("fireflySanctuaryMessage");

if (fireflySanctuary && fireflySanctuaryToggle && fireflySanctuaryMessage) {
  fireflySanctuaryToggle.addEventListener("click", () => {
    const waking = fireflySanctuaryToggle.getAttribute("aria-pressed") !== "true";

    fireflySanctuaryToggle.setAttribute("aria-pressed", String(waking));
    fireflySanctuaryToggle.textContent = waking
      ? "Let the Fireflies Rest"
      : "Wake the Fireflies";
    fireflySanctuary.classList.toggle("is-awake", waking);
    fireflySanctuary.classList.toggle("is-settled", !waking);
    fireflySanctuaryMessage.textContent = waking
      ? "Oh? You found their little hideaway! 👀 Go on, wake them gently. They're friendly... mostly. HAHAHA. 🐉"
      : "There they go, settling back among the leaves. Little lights need their rest too. ♡";
  });
}


// Back buttons return to the welcome screen without reopening the gate.
function returnToGardenScreen() {
  // A navigation button must never be trapped behind a destination's leave guard.
  window.HerSecretGardenArtStudio?.suspend?.();
  closeAcademyPotionLaboratory(false);
  document.querySelectorAll(".destination-screen").forEach((screen) => {
    screen.hidden = true;
  });
  if (gardenOutro) gardenOutro.hidden = true;
  if (gardenGoodnight) gardenGoodnight.hidden = true;
  if (gardenLoading) gardenLoading.hidden = true;
  if (entrance) entrance.hidden = true;
  if (welcome) welcome.hidden = false;
  refreshEnchantedMap();
  window.scrollTo({ top: 0, behavior: "auto" });
}

// Use delegated handling so every Back to Garden button remains wired,
// including buttons inside destinations mounted or revealed later.
document.addEventListener("click", (event) => {
  const button = event.target instanceof Element
    ? event.target.closest(".back-to-garden")
    : null;
  if (!button) return;
  event.preventDefault();
  event.stopPropagation();
  returnToGardenScreen();
});

/* OPTIONAL INTERACTIVE MAP */

const placeDetails = document.getElementById("placeDetails");

document.querySelectorAll(".map-place").forEach((place) => {
  place.addEventListener("click", () => {
    const title = place.dataset.title || place.dataset.place || place.textContent.trim();
    const description = place.dataset.description;

    if (placeDetails && description) {
      placeDetails.textContent = `${title}\n${description}`;
    }

    playMagicChime("map");
  });
});

/* FLOWER MEADOW INTERACTIONS */

const flowerMessages = {
  rose: {
    icon: "🌹",
    title: "A Rose for You",
    message: "Some things are beautiful without even trying.\nAnd sometimes, someone makes an ordinary day feel a little more special just by being part of it."
  },

  tulip: {
    icon: "🌷",
    title: "A Little Reminder",
    message: "You don't have to have everything figured out.\nYou can take your time, make mistakes, rest when you need to, and begin again whenever you're ready."
  },

  sunflower: {
    icon: "🌻",
    title: "A Little Sunshine",
    message: "May the world be a little kinder to you today.\nAnd if today feels a little heavy, I hope something small finds its way to make you smile."
  },

  lavender: {
    icon: "🪻",
    title: "For a Quiet Day",
    message: "You deserve moments when nothing is expected of you.\nNo pressure to explain, no need to pretend, just a little peace and room to breathe."
  },

  cherry: {
    icon: "🌸",
    title: "A Tiny Secret",
    message: "Some little things are worth keeping close.\nSo here's one for you: I hope you never forget that your existence can make someone's world brighter in ways you might not even notice."
  },

   forgetme: {
    icon: "💠",
    title: "Forget-Me-Not",
    message: "Some connections don't need constant reminders to remain meaningful.\nEven in the quiet moments, even when life gets busy, some people leave little pieces of themselves in our days.\n\nThis flower is a tiny reminder that being remembered is its own kind of magic. And no matter how many days pass, I hope you never forget that you are someone worth remembering."
  }

};

const LITTLE_COLLECTION_BOOK_KEY = "herSecretGardenLittleCollectionBook";

function loadLittleCollectionDiscoveryIds() {
  try {
    const savedIds = JSON.parse(
      localStorage.getItem(LITTLE_COLLECTION_BOOK_KEY) || "[]"
    );

    return new Set(Array.isArray(savedIds) ? savedIds : []);
  } catch (error) {
    console.warn("Could not load Little Collection Book discoveries:", error);
    return new Set();
  }
}

const littleCollectionDiscoveryIds = loadLittleCollectionDiscoveryIds();

function recordLittleCollectionDiscovery(id) {
  if (littleCollectionDiscoveryIds.has(id)) return;

  littleCollectionDiscoveryIds.add(id);

  try {
    localStorage.setItem(
      LITTLE_COLLECTION_BOOK_KEY,
      JSON.stringify([...littleCollectionDiscoveryIds])
    );
  } catch (error) {
    console.warn("Could not save Little Collection Book discovery:", error);
  }
}

function renderLittleCollectionFlowers() {
  const items = document.getElementById("littleCollectionFlowersItems");
  if (!items) return;

  items.replaceChildren();
  let hasDiscoveredFlowers = false;

  Object.entries(flowerMessages).forEach(([flowerName, message]) => {
    if (!littleCollectionDiscoveryIds.has(`flower:${flowerName}`)) return;

    hasDiscoveredFlowers = true;

    const card = document.createElement("article");
    card.className = "little-collection-card";

    const illustration = document.createElement("span");
    illustration.className = "little-collection-card-illustration";
    illustration.textContent = message.icon;

    const title = document.createElement("span");
    title.className = "little-collection-card-title";
    title.textContent = message.title;

    const note = document.createElement("span");
    note.className = "little-collection-card-note";
    note.textContent = message.message;

    card.append(illustration, title, note);
    items.appendChild(card);
  });

  if (!hasDiscoveredFlowers) {
    const emptyMessage = document.createElement("div");
    emptyMessage.className = "little-collection-card-note";
    emptyMessage.textContent =
      "No little blooms collected just yet. The garden is waiting for you to discover them ♡";
    items.appendChild(emptyMessage);
  }
}

renderLittleCollectionFlowers();

const flowerMessage = document.getElementById("flowerMessage");
const flowerMessageIcon = document.getElementById("flowerMessageIcon");
const flowerMessageTitle = document.getElementById("flowerMessageTitle");
const flowerMessageText = document.getElementById("flowerMessageText");
const closeFlowerMessage = document.getElementById("closeFlowerMessage");

document.querySelectorAll(".flower").forEach((flower) => {
  flower.addEventListener("click", () => {
    const message = flowerMessages[flower.dataset.flower];

    if (!message) return;

    flowerMessageIcon.textContent = message.icon;
    flowerMessageTitle.textContent = message.title;
    flowerMessageText.textContent = message.message;

    flowerMessage.hidden = false;
    playMagicChime("flower");

    flowerMessage.scrollIntoView({
      behavior: "smooth",
      block: "nearest"
    });

    recordLittleCollectionDiscovery(`flower:${flower.dataset.flower}`);
    renderLittleCollectionFlowers();
  });
});

if (closeFlowerMessage) {
  closeFlowerMessage.addEventListener("click", () => {
    if (flowerMessage) flowerMessage.hidden = true;
    playMagicChime("close");
  });
}

// THE MEMORY KEEPER - FIRST NOTE AND JOURNAL
const MEMORY_KEEPER_NOTES_KEY = "herSecretGardenMemoryKeeperNotes";
const MEMORY_KEEPER_FIRST_NOTE = {
  id: "memory-keeper:first-note",
  title: "A Note from the Memory Keeper",
  message:
    "Every garden has its own little stories. Some are hidden among flowers, some beneath the stars, and some are found in the most unexpected places.\n\nI wonder what we'll discover here? ✨"
};
const MEMORY_KEEPER_SOLACEWOOD_NOTE = {
  id: "memory-keeper:solacewood:first-encounter",
  title: "A Little Secret from the Memory Keeper",
  message:
    "Psst... Mimi! 👀\n\nYou know, people leave all sorts of things in places like this. Wishes, little hopes, things they don't always say out loud.\n\nI sometimes collect the ones that glow a little brighter. Not because they're mine to keep, ha! I just think some things deserve a safe little place.\n\nAnyway, don't tell anyone I'm being sentimental. I have a reputation to maintain. HAHAHA. 🐉"
};
const MEMORY_KEEPER_MAZE_NOTE = {
  id: "memory-keeper:maze:first-encounter",
  title: "A Little Note from the Maze",
  message:
    "Psst... Mimi! 👀\n\nYou made it through all those twists and turns! I was totally not worried. Okay, maybe a little. HAHAHA.\n\nSometimes the path gets confusing, and you might have to try a different way. That's alright. You don't have to figure everything out on the first try.\n\nAnyway, I may or may not have borrowed a little fairy dust to leave this note here. Don't tell the fairies. We have a reputation to protect. 🐉"
};
const MEMORY_KEEPER_OBSERVATORY_NOTE = {
  id: "memory-keeper:observatory:first-encounter",
  title: "A Secret Among the Stars",
  message:
    "Psst... Mimi! 👀\n\nI've been watching the stars from up here. They're quite pretty, aren't they? Although, between you and me, I think the sky could use a tiny bunny or two.\n\nYou know, stars don't all shine the same way. Some are bright, some are a little shy, and some take their time before you even notice them.\n\nI suppose that's what makes looking up so interesting. You never really know what little wonder you'll find next.\n\nAnyway, I should get back to stargazing. Very important dragon business, you see. HAHAHA. 🐉"
};
const MEMORY_KEEPER_NOTES = [
  MEMORY_KEEPER_FIRST_NOTE,
  MEMORY_KEEPER_SOLACEWOOD_NOTE,
  MEMORY_KEEPER_MAZE_NOTE,
  MEMORY_KEEPER_OBSERVATORY_NOTE
];

function loadMemoryKeeperNoteIds() {
  try {
    const savedNoteIds = JSON.parse(
      localStorage.getItem(MEMORY_KEEPER_NOTES_KEY) || "[]"
    );

    return new Set(
      Array.isArray(savedNoteIds)
        ? savedNoteIds.filter((id) => typeof id === "string")
        : []
    );
  } catch (error) {
    console.warn("Could not load Memory Keeper discoveries:", error);
    return new Set();
  }
}

const memoryKeeperNoteIds = loadMemoryKeeperNoteIds();

function recordMemoryKeeperNote(id) {
  if (memoryKeeperNoteIds.has(id)) return;

  memoryKeeperNoteIds.add(id);

  try {
    localStorage.setItem(
      MEMORY_KEEPER_NOTES_KEY,
      JSON.stringify([...memoryKeeperNoteIds])
    );
  } catch (error) {
    console.warn("Could not save Memory Keeper discovery:", error);
  }
}

function updateMemoryKeeperNoteDisplay() {
  const noteButton = document.getElementById("memoryKeeperNoteReveal");
  const notePanel = document.getElementById("memoryKeeperFirstNote");
  const noteMessage = document.getElementById("memoryKeeperFirstNoteMessage");
  const discoveryCount = document.getElementById("memoryKeeperDiscoveryCount");
  const hasDiscoveredNote = memoryKeeperNoteIds.has(MEMORY_KEEPER_FIRST_NOTE.id);

  if (discoveryCount) {
    discoveryCount.textContent = `Little Discoveries: ${hasDiscoveredNote ? 1 : 0}/1`;
  }

  if (noteButton) {
    noteButton.textContent = hasDiscoveredNote
      ? "Read the note again"
      : "Open the sealed note";
    noteButton.setAttribute("aria-expanded", String(hasDiscoveredNote));
  }

  if (notePanel) {
    notePanel.hidden = !hasDiscoveredNote;
  }

  if (noteMessage) {
    noteMessage.textContent = MEMORY_KEEPER_FIRST_NOTE.message;
  }
}

function renderMemoryKeeperJournal() {
  const items = document.getElementById("memoryKeeperJournalItems");
  if (!items) return;

  items.replaceChildren();

  const discoveredNotes = MEMORY_KEEPER_NOTES.filter((note) =>
    memoryKeeperNoteIds.has(note.id)
  );

  if (discoveredNotes.length === 0) {
    const emptyState = document.createElement("p");
    emptyState.className = "memory-keeper-journal-empty";
    emptyState.textContent =
      "Wala pang notes dito, Mimi. Open the sealed note above para may ma-save tayong first little memory. ♡";
    items.appendChild(emptyState);
    return;
  }

  discoveredNotes.forEach((note) => {
    const entry = document.createElement("article");
    entry.className = "memory-keeper-journal-entry";

    const title = document.createElement("h4");
    title.textContent = note.title;

    const message = document.createElement("p");
    message.textContent = note.message;

    entry.append(title, message);
    items.appendChild(entry);
  });
}

const memoryKeeperNoteReveal = document.getElementById("memoryKeeperNoteReveal");
if (memoryKeeperNoteReveal) {
  memoryKeeperNoteReveal.addEventListener("click", () => {
    recordMemoryKeeperNote(MEMORY_KEEPER_FIRST_NOTE.id);
    updateMemoryKeeperNoteDisplay();
    renderMemoryKeeperJournal();
  });
}

const memoryKeeperJournalToggle = document.getElementById("memoryKeeperJournalToggle");
const memoryKeeperJournalPanel = document.getElementById("memoryKeeperJournalPanel");

if (memoryKeeperJournalToggle && memoryKeeperJournalPanel) {
  memoryKeeperJournalToggle.addEventListener("click", () => {
    const isOpening = memoryKeeperJournalPanel.hidden;
    memoryKeeperJournalPanel.hidden = !isOpening;
    memoryKeeperJournalToggle.setAttribute("aria-expanded", String(isOpening));
    memoryKeeperJournalToggle.textContent = isOpening
      ? "Close the Memory Journal"
      : "Open the Memory Journal";

    if (isOpening) renderMemoryKeeperJournal();
  });
}

const memoryKeeperDiscoveriesContent = document.getElementById("memoryKeeperDiscoveriesContent");
const memoryKeeperDiscoveriesToggle = document.getElementById("memoryKeeperDiscoveriesToggle");

if (memoryKeeperDiscoveriesContent && memoryKeeperDiscoveriesToggle) {
  const updateMemoryKeeperDiscoveriesToggle = (isOpen) => {
    memoryKeeperDiscoveriesContent.hidden = !isOpen;
    memoryKeeperDiscoveriesToggle.setAttribute("aria-expanded", String(isOpen));
    memoryKeeperDiscoveriesToggle.textContent = isOpen
      ? "Close Little Discoveries"
      : "Open Little Discoveries";
  };

  memoryKeeperDiscoveriesToggle.addEventListener("click", () => {
    updateMemoryKeeperDiscoveriesToggle(memoryKeeperDiscoveriesContent.hidden);
  });

  updateMemoryKeeperDiscoveriesToggle(!memoryKeeperDiscoveriesContent.hidden);
}

const solacewoodMemoryKeeperTrigger = document.getElementById("solacewoodMemoryKeeperTrigger");
const solacewoodMemoryKeeperNote = document.getElementById("solacewoodMemoryKeeperNote");
const closeSolacewoodMemoryKeeperNote = document.getElementById("closeSolacewoodMemoryKeeperNote");

if (solacewoodMemoryKeeperTrigger && solacewoodMemoryKeeperNote) {
  solacewoodMemoryKeeperTrigger.addEventListener("click", () => {
    solacewoodMemoryKeeperNote.hidden = false;
    solacewoodMemoryKeeperTrigger.setAttribute("aria-expanded", "true");

    if (!memoryKeeperNoteIds.has(MEMORY_KEEPER_SOLACEWOOD_NOTE.id)) {
      recordMemoryKeeperNote(MEMORY_KEEPER_SOLACEWOOD_NOTE.id);

      if (memoryKeeperJournalPanel && !memoryKeeperJournalPanel.hidden) {
        renderMemoryKeeperJournal();
      }
    }
  });

  closeSolacewoodMemoryKeeperNote?.addEventListener("click", () => {
    solacewoodMemoryKeeperNote.hidden = true;
    solacewoodMemoryKeeperTrigger.setAttribute("aria-expanded", "false");
    solacewoodMemoryKeeperTrigger.focus();
  });
}

const mazeMemoryKeeperTrigger = document.getElementById("mazeMemoryKeeperTrigger");
const mazeMemoryKeeperNote = document.getElementById("mazeMemoryKeeperNote");
const closeMazeMemoryKeeperNote = document.getElementById("closeMazeMemoryKeeperNote");

if (mazeMemoryKeeperTrigger && mazeMemoryKeeperNote) {
  mazeMemoryKeeperTrigger.addEventListener("click", () => {
    mazeMemoryKeeperNote.hidden = false;
    mazeMemoryKeeperTrigger.setAttribute("aria-expanded", "true");

    if (!memoryKeeperNoteIds.has(MEMORY_KEEPER_MAZE_NOTE.id)) {
      recordMemoryKeeperNote(MEMORY_KEEPER_MAZE_NOTE.id);

      if (memoryKeeperJournalPanel && !memoryKeeperJournalPanel.hidden) {
        renderMemoryKeeperJournal();
      }
    }
  });

  closeMazeMemoryKeeperNote?.addEventListener("click", () => {
    mazeMemoryKeeperNote.hidden = true;
    mazeMemoryKeeperTrigger.setAttribute("aria-expanded", "false");
    mazeMemoryKeeperTrigger.focus();
  });
}

const observatoryMemoryKeeperTrigger = document.getElementById("observatoryMemoryKeeperTrigger");
const observatoryMemoryKeeperNote = document.getElementById("observatoryMemoryKeeperNote");
const closeObservatoryMemoryKeeperNote = document.getElementById("closeObservatoryMemoryKeeperNote");

if (observatoryMemoryKeeperTrigger && observatoryMemoryKeeperNote) {
  observatoryMemoryKeeperTrigger.addEventListener("click", () => {
    observatoryMemoryKeeperNote.hidden = false;
    observatoryMemoryKeeperNote.classList.remove("is-closing");
    observatoryMemoryKeeperNote.classList.add("is-open");
    observatoryMemoryKeeperTrigger.classList.add("dragon-awake");
    observatoryMemoryKeeperTrigger.setAttribute("aria-expanded", "true");

    if (!memoryKeeperNoteIds.has(MEMORY_KEEPER_OBSERVATORY_NOTE.id)) {
      recordMemoryKeeperNote(MEMORY_KEEPER_OBSERVATORY_NOTE.id);

      if (memoryKeeperJournalPanel && !memoryKeeperJournalPanel.hidden) {
        renderMemoryKeeperJournal();
      }
    }
  });

  closeObservatoryMemoryKeeperNote?.addEventListener("click", () => {
    observatoryMemoryKeeperNote.hidden = true;
    observatoryMemoryKeeperNote.classList.remove("is-open", "is-closing");
    observatoryMemoryKeeperTrigger.classList.remove("dragon-awake");
    observatoryMemoryKeeperTrigger.setAttribute("aria-expanded", "false");
    observatoryMemoryKeeperTrigger.focus();
  });
}

updateMemoryKeeperNoteDisplay();
renderMemoryKeeperJournal();

/* THE LETTERS COTTAGE INTERACTIONS */

const letters = {
  comfort: {
    greeting: "For you, on a difficult day,",
    heading: "When You Need Comfort",
    body: `Hey, you.

If today feels heavier than usual, I hope you remember that you don't have to figure everything out all at once.

You are allowed to pause. You're allowed to rest. You're allowed to have days when all you can do is get through the day, and that is enough.

You don't have to turn every difficult moment into a lesson or pretend that everything is okay. Sometimes, it's enough to take a breath and give yourself a little kindness.

I hope this tiny letter reminds you to be as gentle with yourself as you can be. You deserve that, too.`,
    signoff: "Take your time, okay? ♡"
  },

  special: {
    greeting: "A little something to remember,",
    heading: "You Are Special",
    body: `I wonder if you know how much there is to appreciate about you.

Not just the things you do for other people, or the moments when you're at your best, but the little things that make you who you are.

You don't have to be perfect to be appreciated. You don't have to accomplish something extraordinary to deserve kindness.

I hope you never measure your worth only by what you can give, how much you can handle, or how useful you can be to others.

You matter simply because you're you. And I hope you get to see yourself with a little more kindness, too.`,
    signoff: "A little reminder, just for you. ♡"
  },

  secret: {
    greeting: "Psst... this one's just between us,",
    heading: "A Secret Letter",
    body: `There's something quite lovely about getting to know someone little by little.

The small stories, the random thoughts, the unexpected conversations, and even the silly things that somehow become memorable.

Sometimes, I find myself appreciating those little moments more than I know how to explain.

So here's my little secret: I'm glad our paths crossed. I'm glad I got to know a little more of you, and I'm glad there are memories that can make an ordinary day feel a bit different.

I don't think every meaningful thing needs a grand explanation. Sometimes, it's enough to appreciate it for what it is.`,
    signoff: "And that's my little secret. ♡"
  },

  happy: {
    greeting: "For one of your brighter days,",
    heading: "Keep This Happiness",
    body: `Hey, happy girl!

If something wonderful happened today, I hope you let yourself enjoy every little bit of it.

Celebrate the small wins. Laugh as much as you want. Tell someone about the thing that made your day. Take pictures, make memories, and let yourself be excited about the things you love.

You don't have to save all your happiness for a special occasion. Sometimes the smallest things deserve to be celebrated, too.

And if you ever read this on a day when everything is going right, I hope this letter gives you one more reason to smile.`,
    signoff: "May there be more days like this. 🌷"
  },

  tired: {
    greeting: "For when the world feels a little too loud,",
    heading: "You Can Rest Here",
    body: `You can put things down for a little while.

The unfinished tasks, the expectations, the things you haven't figured out yet. They can wait while you take a breath.

You don't owe the world a version of yourself that is always strong, always available, and always doing something productive.

It's okay to be tired. It's okay to need quiet. And it's okay if all you manage today is taking care of yourself in small ways.

Imagine this little cottage as a place where you can sit by the window, listen to the rain, and let the world slow down for a moment.

Nothing to prove. Nothing to rush. Just a little room to breathe.`,
    signoff: "Rest a little. The world can wait. ☾"
  },

  wizard: {
    greeting: "By owl post, from a rather unusual place,",
    heading: "An Unexpected Letter",
    body: `Dear Keeper of This Little Garden,

We are pleased to inform you that a little magic has found its way into your ordinary world.

It may not arrive in a letter delivered by an owl, nor appear as sparks from a wand. Sometimes, magic hides in the books that make you forget the time, the people who make you laugh unexpectedly, and the tiny moments that become treasured memories.

Remember that courage does not mean never being afraid. Wisdom does not mean knowing every answer. And even the most remarkable witches and wizards need a little rest now and then.

Your next adventure does not have to be grand. It can begin with one small step, one curious question, or one new thing you decide to try.

Until the next chapter, may you always find a little wonder in the world.`,
    signoff: "Mischief managed. ✨"
  }
};

const letterPaper = document.getElementById("letterPaper");
const letterGreeting = document.getElementById("letterGreeting");
const letterHeading = document.getElementById("letterHeading");
const letterBody = document.getElementById("letterBody");
const letterSignoff = document.getElementById("letterSignoff");
const closeLetter = document.getElementById("closeLetter");

let selectedLetterEnvelope = null;

document.querySelectorAll(".letter-envelope").forEach((envelope) => {
  envelope.addEventListener("click", () => {
    const letter = letters[envelope.dataset.letter];

    if (!letter) return;

    document.querySelectorAll(".letter-envelope").forEach((item) => {
      item.classList.remove("letter-selected");
      item.setAttribute("aria-pressed", "false");
    });
    selectedLetterEnvelope = envelope;
    envelope.classList.add("letter-selected");
    envelope.setAttribute("aria-pressed", "true");

    letterGreeting.textContent = letter.greeting;
    letterHeading.textContent = letter.heading;
    letterBody.textContent = letter.body;
    letterSignoff.textContent = letter.signoff;

    letterPaper.hidden = false;
    playMagicChime("letter");

    // Restart the opening animation each time
    letterPaper.classList.remove("letter-opening");
    void letterPaper.offsetWidth;
    letterPaper.classList.add("letter-opening");

    // Keep the reveal gentle and avoid leaving static sparkles for reduced-motion visitors.
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!reduceMotion) {
      const sparkleSymbols = ["✧", "✦", "⋆", "✧", "♡"];

      for (let i = 0; i < 9; i++) {
        const sparkle = document.createElement("span");

        sparkle.className = "magic-sparkle";
        sparkle.textContent =
          sparkleSymbols[Math.floor(Math.random() * sparkleSymbols.length)];

        sparkle.style.left = `${8 + Math.random() * 84}%`;
        sparkle.style.top = `${15 + Math.random() * 70}%`;
        sparkle.style.animationDelay = `${Math.random() * 0.35}s`;

        letterPaper.appendChild(sparkle);

        sparkle.addEventListener("animationend", () => {
          sparkle.remove();
        }, { once: true });
      }
    }

    letterPaper.scrollIntoView({
      behavior: reduceMotion ? "auto" : "smooth",
      block: "nearest"
    });
  });
});

function foldLetterAway() {
    if (letterPaper) {
      letterPaper.hidden = true;
      letterPaper.classList.remove("letter-opening");

      if (selectedLetterEnvelope) {
        selectedLetterEnvelope.classList.remove("letter-selected");
        selectedLetterEnvelope.setAttribute("aria-pressed", "false");
        selectedLetterEnvelope.focus();
        selectedLetterEnvelope = null;
      }

      // Remove any sparkles left behind
      letterPaper.querySelectorAll(".magic-sparkle").forEach((sparkle) => {
        sparkle.remove();
      });
    }

    playMagicChime("close");
}

if (closeLetter) closeLetter.addEventListener("click", foldLetterAway);

/* HER SECRET GARDEN: MAGICAL SOUND ENGINE */

const soundToggles = document.querySelectorAll(".sound-toggle");

let magicSoundsEnabled = false;
let magicAudioContext = null;

// Create the audio engine only when the visitor enables sound
function getMagicAudio() {
  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    return null;
  }

  if (!magicAudioContext) {
    magicAudioContext = new AudioContextClass();
  }

  return magicAudioContext;
}

// Play a gentle, original chime using the browser's audio engine
function playMagicChime(kind = "letter") {
  if (!magicSoundsEnabled) return;

  const audio = getMagicAudio();
  if (!audio) return;

  if (audio.state === "suspended") {
    audio.resume();
  }

  const sounds = {
    letter: [523.25, 659.25, 783.99],
    flower: [659.25, 783.99],
    map: [392.00, 523.25, 659.25],
    close: [659.25, 523.25]
  };

  const notes = sounds[kind] || sounds.letter;
  const startTime = audio.currentTime;

  notes.forEach((frequency, index) => {
    const oscillator = audio.createOscillator();
    const volume = audio.createGain();

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(
      frequency,
      startTime + index * 0.13
    );

    volume.gain.setValueAtTime(0.0001, startTime + index * 0.13);
    volume.gain.exponentialRampToValueAtTime(
      0.08,
      startTime + index * 0.13 + 0.025
    );
    volume.gain.exponentialRampToValueAtTime(
      0.0001,
      startTime + index * 0.13 + 0.65
    );

    oscillator.connect(volume);
    volume.connect(audio.destination);

    oscillator.start(startTime + index * 0.13);
    oscillator.stop(startTime + index * 0.13 + 0.7);
  });
}

function updateSoundButton() {
  soundToggles.forEach((toggle) => {
    const soundIcon = toggle.querySelector(".sound-icon");
    const soundLabel = toggle.querySelector(".sound-label");

    if (soundIcon) {
      soundIcon.textContent = magicSoundsEnabled ? "🔔" : "🔇";
    }

    if (soundLabel) {
      soundLabel.textContent = magicSoundsEnabled
        ? "Magic Sounds: ON"
        : "Magic Sounds: OFF";
    }

    toggle.setAttribute("aria-pressed", String(magicSoundsEnabled));
  });
}

soundToggles.forEach((toggle) => {
  toggle.addEventListener("click", async () => {
    magicSoundsEnabled = !magicSoundsEnabled;

    if (magicSoundsEnabled) {
      const audio = getMagicAudio();

      if (!audio) {
        magicSoundsEnabled = false;
        updateSoundButton();
        alert("Sorry, this browser does not support the magical sounds.");
        return;
      }

      try {
        await audio.resume();
        updateSoundButton();
        playMagicChime("letter");
      } catch (error) {
        magicSoundsEnabled = false;
        updateSoundButton();
        alert("The sound could not start. Please try again.");
      }
    } else {
      updateSoundButton();
    }
  });
});

updateSoundButton();
/* THE FIREFLY WISHES */


const fireflyWishesMessages = [
  {
    title: "A Wish for Happiness",
    message: "I hope life gives you more reasons to smile, even on the most ordinary days. May you find happiness in little things and never feel guilty for enjoying them. ♡"
  },
  {
    title: "A Wish for Courage",
    message: "May you always find the courage to choose yourself, speak your mind, and take the chances that make your heart feel alive. You are allowed to be brave and uncertain at the same time."
  },
  {
    title: "A Wish for Peace",
    message: "I hope you find a quiet corner of the world whenever everything becomes too loud. Somewhere you can breathe, collect your thoughts, and simply exist without having to explain yourself."
  },
  {
    title: "A Wish for Adventure",
    message: "May you never run out of things to discover, places to explore, stories to collect, and little adventures that remind you how wonderful it is to be alive."
  },
  {
    title: "A Little Wish from Me",
    message: "And for my own little wish... I hope the world is gentle with you. I hope you receive the same kindness you give, and that even when days get difficult, you never forget how much you deserve good things. ♡"
  },

  {
    title: "A Wish for Softer Days",
    message: "Sana naman the coming days are a little kinder to you. Hindi naman kailangang laging exciting or productive. Sometimes, having a day that doesn't ask too much from you is already a blessing."
  },
  {
    title: "A Gentle Reminder",
    message: "You don't have to figure everything out today, okay? One thing at a time lang. Hindi naman karera ang buhay, and you're not falling behind just because you're taking your time."
  },
  {
    title: "A Wish for Rest",
    message: "I hope you allow yourself to rest without feeling like you have to earn it first. Puwede kang mapagod. Puwede kang huminto. The world can wait a little while."
  },
  {
    title: "A Wish for Self-Kindness",
    message: "Sana you learn to speak to yourself with the same patience you sometimes give to other people. You deserve that kind of understanding too, especially from yourself."
  },
  {
    title: "A Wish for Little Victories",
    message: "I hope you celebrate even the smallest wins. Nakabangon ka, natapos mo yung kailangan mong gawin, or simply made it through another day. Count those too. They matter."
  },
  {
    title: "A Wish for Better Tomorrows",
    message: "Whatever feels heavy right now, I hope it becomes easier to carry eventually. Hindi man agad-agad, I hope one day you'll look back and realize how far you've come."
  },
  {
    title: "A Wish for Being Understood",
    message: "Sana you find people who don't always need a lengthy explanation to understand you. People who are willing to listen, learn, and meet you halfway."
  },
  {
    title: "A Wish for Your Own Pace",
    message: "You can take your time, okay? Hindi mo kailangang sabayan ang timeline ng ibang tao. Your life is yours to experience, not a checklist you need to finish."
  },
  {
    title: "A Wish for Brighter Mornings",
    message: "May you wake up one day feeling a little lighter, with fewer things weighing on your mind and something small to look forward to. Sana marami pang ganung mornings."
  },
  {
    title: "A Wish for Acceptance",
    message: "I hope you never feel like you have to shrink yourself just to be easier for others to understand. You can be a work in progress and still be worthy of love, patience, and respect."
  },
  {
    title: "A Tiny Reminder",
    message: "Hindi lahat ng bagay kailangan mong i-overthink hanggang madaling-araw, ha? HAHAHA. Sometimes, you can just let things be and give your brain a much-needed vacation."
  },
  {
    title: "A Wish for Laughter",
    message: "I hope life keeps surprising you with the kind of laughter that makes your stomach hurt and your cheeks ache. Yung tipong kahit saglit, nakakalimutan mo lahat ng iniisip mo."
  },
  {
    title: "A Wish for Boundaries",
    message: "You are allowed to say no without writing an entire thesis to explain why. Protecting your peace doesn't make you unkind. Sometimes, it's simply necessary."
  },
  {
    title: "A Wish for Confidence",
    message: "Sana makita mo rin sa sarili mo yung good things na madaling mapansin ng ibang tao. Don't be too quick to dismiss your own worth. Give yourself some credit, please."
  },
  {
    title: "A Wish for Unexpected Joy",
    message: "May random little things find their way to you: a favorite song playing at the right moment, a good meal, a pretty sky, or a message that makes you smile for no particular reason."
  },
  {
    title: "A Wish for Patience",
    message: "Not everything will make sense right away, and that's okay. Hindi mo kailangang pilitin magkaroon ng sagot sa lahat ngayon. Some things become clearer with time."
  },
  {
    title: "A Wish for Your Dreams",
    message: "I hope you never lose sight of the things that make you excited about the future. Kahit gaano pa kaliit yung steps mo, I hope you keep moving toward the life you want."
  },
  {
    title: "A Little Pang-aasar",
    message: "Reminder lang na hindi mo kailangang makipag-compete sa sarili mong thoughts every single day. Give that brain of yours a break naman. HAHAHA. You deserve some peace too."
  },
  {
    title: "A Wish for Warmth",
    message: "I hope you encounter people who make kindness feel natural, not something you have to beg for. Yung presence pa lang nila, you can breathe a little easier."
  },
  {
    title: "A Wish for New Beginnings",
    message: "Whatever didn't work out before doesn't mean the story ends there. Marami pang chapters na hindi mo pa nababasa. I hope some of them turn out more beautiful than you imagined."
  },
  {
    title: "One More Little Wish",
    message: "And if there's one thing I hope you remember, it's this: you don't have to be at your best every day to deserve good things. Kahit ikaw lang muna, exactly as you are, that's enough. ♡"
  },
  {
    title: "A Tiny Dragon Has Opinions",
    message: "May a tiny dragon appear whenever life gets dramatic, sit on your shoulder, and whisper, “Babi, respectfully… what if we simply ate a snack?” 🐉"
  },
  {
    title: "A Wish for Excellent Nonsense",
    message: "I hope your days contain at least one completely unnecessary laugh. Yung mapapatawa ka dahil may naalala kang kalokohan from three business days ago. HAHAHA."
  },
  {
    title: "The Department of Silly Miracles",
    message: "May the universe approve your very important requests: extra fries, perfect timing, a comfy pillow with the cold side available, and absolutely no suspicious plot twists today."
  },
  {
    title: "A Pocketful of Stardust",
    message: "May little bits of wonder follow you around: a sky that looks painted just for you, a song that arrives at the perfect moment, and stars that seem to wink hello. ✨"
  },
  {
    title: "A Wish Against Monday Energy",
    message: "If the day starts acting like a badly written villain, may your snacks be plentiful, your patience magically regenerate, and your responsibilities briefly forget your address."
  },
  {
    title: "A Very Official Fairy Decree",
    message: "By order of the tiny moon court: you are hereby allowed to be soft, weird, brilliant, sleepy, dramatic about your favorite food, and wonderfully yourself. Decree sealed. 🧚"
  },
  {
    title: "May Your Luck Be a Little Unreasonable",
    message: "I hope you find the exact thing you thought you lost, get the best seat without even trying, and somehow always choose the checkout line that moves fastest. Sorcery? Perhaps."
  },
  {
    title: "Emergency Button: Sprinkle Glitter",
    message: "For unexpected chaos, press this imaginary button. *boop* A tiny cloud releases glitter, three frogs cheer for you, and the problem is now legally required to calm down. 🐸"
  },
  {
    title: "A Wish for Secret Doorways",
    message: "May ordinary days hide extraordinary little doors: a new favorite place, a story that sweeps you away, or a moment that feels like stepping into a kinder kind of magic."
  },
  {
    title: "The Universe Owes You a Nap",
    message: "Official cosmic announcement: you have been doing enough. Please collect one (1) blanket, one (1) drink, and one (1) guilt-free rest. No paperwork. No side quests."
  }
];
// FIREFLY WISHES - SAVED STAR COLLECTION

const FIREFLY_WISHES_STORAGE_KEY = "herSecretGardenCollectedWishes";

let collectedFireflyWishes = [];

try {
  collectedFireflyWishes = JSON.parse(
    localStorage.getItem(FIREFLY_WISHES_STORAGE_KEY) || "[]"
  );

  if (!Array.isArray(collectedFireflyWishes)) {
    collectedFireflyWishes = [];
  }
} catch (error) {
  console.warn("Could not load collected Firefly Wishes:", error);
  collectedFireflyWishes = [];
}
// RENDER FIREFLY WISH STARS

function renderCollectedWishStars() {
  const insideJar = document.getElementById("collectedWishStars");
  const outsideJar = document.getElementById("undiscoveredWishStars");

  if (!insideJar || !outsideJar) return;

  insideJar.innerHTML = "";
  outsideJar.innerHTML = "";

  // Positions for collected stars inside the jar.
  const collectedPositions = [
    [12, 15], [42, 28], [76, 12], [25, 48], [62, 55],
    [88, 38], [8, 72], [48, 78], [72, 85], [30, 22],
    [55, 10], [18, 88], [84, 68], [38, 62], [65, 35],
    [5, 42], [93, 18], [52, 45], [22, 65], [78, 50],
    [35, 8], [68, 72], [14, 32], [90, 88], [45, 92],
    [92, 50], [18, 22], [52, 18], [82, 25], [28, 72],
    [58, 82], [88, 58], [12, 58], [42, 38], [72, 48], [50, 65]
  ];

  // Positions for undiscovered stars around the left and right sides.
  const outsidePositions = [
  [4, 18], [24, 30], [12, 48], [32, 65],
  [6, 78], [27, 88], [17, 12], [35, 43],
  [68, 18], [91, 30], [78, 48], [96, 65],
  [72, 80], [88, 90], [65, 38], [83, 12],
  [3, 55], [30, 78], [70, 58], [97, 43],
  [20, 95], [80, 95], [10, 30], [93, 20],
  [35, 18], [66, 88], [14, 8], [48, 8], [58, 30], [42, 88],
  [8, 92], [92, 8], [54, 72], [22, 56], [76, 68], [88, 78]
];
const isMobile = window.matchMedia("(max-width: 600px)").matches;

const mobileOutsidePositions = [
  [5, 15], [95, 18],
  [22, 25], [78, 28],
  [8, 38], [92, 40],
  [25, 48], [75, 50],
  [4, 58], [96, 60],
  [20, 68], [80, 70],
  [7, 78], [93, 80],
  [25, 88], [75, 90],
  [12, 32], [68, 35],
  [5, 48], [95, 52],
  [18, 58], [82, 62],
  [10, 85], [55, 94],
  [28, 18], [72, 20],
  [48, 12], [52, 26], [48, 40], [52, 54], [48, 68],
  [52, 82], [32, 34], [68, 44], [32, 62], [68, 76]
];

  fireflyWishesMessages.forEach((wish, index) => {
    const isCollected = collectedFireflyWishes.includes(index);
    const star = document.createElement(isCollected ? "span" : "button");

    star.className = isCollected
      ? "collected-wish-star"
      : "firefly";

    star.textContent = "✦";

    if (isCollected) {
      const position = collectedPositions[
        collectedFireflyWishes.indexOf(index)
      ];

      if (!position) return;

      star.style.left = `${position[0]}%`;
      star.style.top = `${position[1]}%`;
      insideJar.appendChild(star);
    } else {
      star.type = "button";
      star.dataset.wish = index;
      star.setAttribute("aria-label", `Open ${wish.title}`);
      star.title = wish.title;

      const position = isMobile
        ? mobileOutsidePositions[index]
        : outsidePositions[index];

      if (!position) return;

      // Keep the full touch target inside the visible Firefly Wishes area.
      const safeLeft = Math.min(93, Math.max(7, position[0]));
      const safeTop = Math.min(93, Math.max(7, position[1]));
      star.style.left = `${safeLeft}%`;
      star.style.top = `${safeTop}%`;
      outsideJar.appendChild(star);
    }

    star.style.animationDelay = `${(index % 6) * 0.25}s`;
  });
}

// Restore previously collected stars
renderCollectedWishStars();

function renderLittleCollectionFireflyWishes() {
  const items = document.getElementById("littleCollectionFireflyWishesItems");
  if (!items) return;

  items.replaceChildren();
  let hasCollectedWishes = false;

  [...new Set(collectedFireflyWishes)].forEach((wishIndex) => {
    const wish = fireflyWishesMessages[wishIndex];
    if (!wish) return;

    hasCollectedWishes = true;

    const card = document.createElement("article");
    card.className = "little-collection-card";

    const illustration = document.createElement("span");
    illustration.className = "little-collection-card-illustration";
    illustration.textContent = "✦";

    const title = document.createElement("span");
    title.className = "little-collection-card-title";
    title.textContent = wish.title;

    const note = document.createElement("span");
    note.className = "little-collection-card-note";
    note.textContent = wish.message;

    card.append(illustration, title, note);
    items.appendChild(card);
  });

  if (!hasCollectedWishes) {
    const emptyMessage = document.createElement("div");
    emptyMessage.className = "little-collection-card-note";
    emptyMessage.textContent =
      "No firefly wishes collected yet. Catch a little light when you’re ready ♡";
    items.appendChild(emptyMessage);
  }
}

const solacewoodFireflyMessage = document.getElementById("solacewoodFireflyMessage");
const fireflyMessage = document.getElementById("fireflyMessage");
const fireflyMessageIcon = document.getElementById("fireflyMessageIcon");
const fireflyMessageTitle = document.getElementById("fireflyMessageTitle");
const fireflyMessageText = document.getElementById("fireflyMessageText");
const closeFireflyMessage = document.getElementById("closeFireflyMessage");

// CLICKABLE FIREFLY WISH STARS

document.getElementById("undiscoveredWishStars")?.addEventListener("click", (event) => {
  const firefly = event.target.closest(".firefly");
  if (!firefly) return;

  const wishIndex = Number(firefly.dataset.wish);
  const wish = fireflyWishesMessages[wishIndex];

  if (!wish) return;

  // Collect the selected wish
  if (!collectedFireflyWishes.includes(wishIndex)) {
    collectedFireflyWishes.push(wishIndex);

    try {
      localStorage.setItem(
        FIREFLY_WISHES_STORAGE_KEY,
        JSON.stringify(collectedFireflyWishes)
      );
    } catch (error) {
      console.warn("Could not save collected Firefly Wish:", error);
    }

    renderCollectedWishStars();
  }

  if (fireflyMessageIcon) {
    fireflyMessageIcon.textContent = "✨";
  }

  if (fireflyMessageTitle) {
    fireflyMessageTitle.textContent = wish.title;
  }

  if (fireflyMessageText) {
    fireflyMessageText.textContent = wish.message;
  }

  if (fireflyMessage) {
    fireflyMessage.hidden = false;
    fireflyMessage.classList.remove("letter-opening");
    void fireflyMessage.offsetWidth;
    fireflyMessage.classList.add("letter-opening");
  }

  playMagicChime("flower");
});

if (closeFireflyMessage) {
  closeFireflyMessage.addEventListener("click", () => {
    if (fireflyMessage) {
      fireflyMessage.hidden = true;
    }

    playMagicChime("close");
  });
}

/* =================================
   HER SECRET GARDEN - OUTRO ACTIONS
   ================================= */

const leaveGardenButton = document.getElementById("leaveGarden");
const gardenOutro = document.getElementById("gardenOutro");
const gardenGoodnight = document.getElementById("gardenGoodnight");
const stayInGardenButton = document.getElementById("stayInGarden");
const closeGardenButton = document.getElementById("closeGarden");

// Open the final goodbye scene
if (leaveGardenButton) {
  leaveGardenButton.addEventListener("click", (event) => {
    event.preventDefault();
    // Leaving is always available; close every destination without a stale
    // editor/room guard swallowing the click.
    document.querySelectorAll(".destination-screen").forEach((screen) => {
      screen.hidden = true;
    });
    if (welcome) welcome.hidden = true;
    if (gardenLoading) gardenLoading.hidden = true;
    if (entrance) entrance.hidden = true;
    if (gardenOutro) gardenOutro.hidden = false;
    window.scrollTo({ top: 0, behavior: "auto" });
    playMagicChime("close");
  });
}

// Return to the garden map
if (stayInGardenButton) {
  stayInGardenButton.addEventListener("click", () => {
    if (gardenOutro) gardenOutro.hidden = true;
    if (gardenGoodnight) gardenGoodnight.hidden = true;

    showWelcome();
  });
}

// End with a final glowing star
if (closeGardenButton) {
  closeGardenButton.addEventListener("click", () => {
    if (gardenOutro) gardenOutro.hidden = true;
    if (gardenGoodnight) gardenGoodnight.hidden = false;

    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}
/* =================================
   MIMI'S BIRTHDAY SURPRISE
   Server approval is required before post-unlock content is mounted.
   ================================= */
const birthdayLocked = document.getElementById("birthdayLocked");
const birthdayDays = document.getElementById("birthdayDays");
const birthdayHours = document.getElementById("birthdayHours");
const birthdayMinutes = document.getElementById("birthdayMinutes");
const birthdaySeconds = document.getElementById("birthdaySeconds");
const birthdayContentStatus = document.getElementById("birthdayContentStatus");
const birthdayContentMount = document.getElementById("birthdayContentMount");
let birthdayUnlockedState = false;
let birthdayContentPromise = null;
let birthdayLastDeniedAt = 0;
let birthdayUnlockCelebrationPlayed = false;
let birthdayInteractionsInitialized = false;

const birthdayTestTimeParam = new URLSearchParams(window.location.search).get("birthdayTestTime");
const isLocalBirthdayTestHost = ["localhost", "127.0.0.1"].includes(window.location.hostname);
const parsedBirthdayTestTime =
  isLocalBirthdayTestHost && birthdayTestTimeParam !== null
    ? Date.parse(birthdayTestTimeParam)
    : NaN;

let birthdayTestClock = Number.isFinite(parsedBirthdayTestTime)
  ? { timestamp: parsedBirthdayTestTime, startedAt: performance.now() }
  : null;

if (birthdayTestClock) {
  window.setBirthdayTestTime = (timestamp) => {
    const parsedTimestamp = Date.parse(timestamp);

    if (!Number.isFinite(parsedTimestamp)) {
      console.error("Use a valid birthday test timestamp, such as 2026-11-21T16:01:00Z.");
      return false;
    }

    birthdayTestClock = {
      timestamp: parsedTimestamp,
      startedAt: performance.now()
    };
    console.info("Birthday test time set to", new Date(parsedTimestamp).toISOString());
    return true;
  };
}

function getPhilippineTime() {
  const birthdayClockDate = birthdayTestClock
    ? new Date(birthdayTestClock.timestamp + performance.now() - birthdayTestClock.startedAt)
    : new Date();

  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23"
  }).formatToParts(birthdayClockDate);

  const values = {};
  parts.forEach((part) => {
    if (part.type !== "literal") values[part.type] = Number(part.value);
  });

  return Date.UTC(
    values.year,
    values.month - 1,
    values.day,
    values.hour - 8,
    values.minute,
    values.second
  );
}


function createBirthdayConfetti() {
  const birthdayConfetti = document.getElementById("birthdayConfetti");
  if (!birthdayConfetti) return;
  birthdayConfetti.replaceChildren();
  for (let i = 0; i < 65; i++) {
    const piece = document.createElement("span");
    piece.className = "confetti-piece";
    piece.style.left = (Math.random() * 100) + "%";
    piece.style.animationDelay = (Math.random() * 2.5) + "s";
    piece.style.animationDuration = (3 + Math.random() * 3) + "s";
    birthdayConfetti.appendChild(piece);
  }
}

function playBirthdayUnlockCelebration() {
  if (birthdayUnlockCelebrationPlayed || !birthdayUnlockedState || !birthdayRoom || birthdayRoom.hidden) return;
  birthdayUnlockCelebrationPlayed = true;
  createBirthdayConfetti();
  playMagicChime("letter");
}

function setBirthdayAccessStatus(message) {
  if (!birthdayContentStatus) return;
  birthdayContentStatus.textContent = message;
  birthdayContentStatus.hidden = !message;
}

async function checkBirthdayAccess({ force = false } = {}) {
  if (birthdayContentData) {
    birthdayUnlockedState = true;
    if (birthdayLocked) birthdayLocked.hidden = true;
    if (birthdayContentMount) birthdayContentMount.hidden = false;
    setBirthdayAccessStatus("");
    playBirthdayUnlockCelebration();
    return true;
  }
  if (birthdayContentPromise) return birthdayContentPromise;
  if (!force && performance.now() < birthdayLastDeniedAt) return false;

  birthdayContentPromise = (async () => {
    setBirthdayAccessStatus("Checking birthday room access...");
    try {
      const response = await fetch("/api/birthday-content", {
        method: "GET",
        credentials: "same-origin",
        headers: { Accept: "application/json" },
        cache: "no-store"
      });
      const contentType = response.headers.get("Content-Type") || "";
      if (response.status === 403) {
        setBirthdayAccessStatus("The birthday room is still waiting for its day.");
        birthdayLastDeniedAt = performance.now() + 10000;
        return false;
      }
      if (response.status === 503) {
        setBirthdayAccessStatus("The birthday room is unavailable right now. Please try again later.");
        birthdayLastDeniedAt = performance.now() + 10000;
        return false;
      }
      if (!response.ok || !contentType.toLowerCase().includes("application/json")) {
        setBirthdayAccessStatus("The birthday room could not be opened. Please try again later.");
        birthdayLastDeniedAt = performance.now() + 10000;
        return false;
      }

      const payload = await response.json();
      if (!payload || payload.ok !== true || typeof payload.html !== "string" ||
          !payload.messages || !payload.messages.candles || !Array.isArray(payload.messages.wishes) ||
          !payload.messages.timeCapsules || typeof payload.messages.gift !== "string" ||
          !payload.messages.archerBirthday || !payload.messages.dragonReferences ||
          !Array.isArray(payload.messages.musicNotes) || !payload.ui) {
        setBirthdayAccessStatus("The birthday room could not be opened. Please try again later.");
        birthdayLastDeniedAt = performance.now() + 10000;
        return false;
      }

      const template = document.createElement("template");
      // This is application-owned HTML returned only by the protected Function.
      template.innerHTML = payload.html;
      const unlocked = template.content.querySelector("#birthdayUnlocked");
      if (!unlocked || template.content.querySelector("script")) {
        setBirthdayAccessStatus("The birthday room could not be opened. Please try again later.");
        birthdayLastDeniedAt = performance.now() + 10000;
        return false;
      }

      unlocked.hidden = false;
      birthdayContentMount.replaceChildren(template.content);
      initializeBirthdayInteractions(payload);
      birthdayContentData = payload;
      updateBirthdayDragonNameReferences();
      archerStarMessages.birthday = payload.messages.archerBirthday;
      renderLittleCollectionArcherStars();
      birthdayUnlockedState = true;
      if (birthdayLocked) birthdayLocked.hidden = true;
      birthdayContentMount.hidden = false;
      setBirthdayAccessStatus("");
      playBirthdayUnlockCelebration();
      return true;
    } catch (error) {
      setBirthdayAccessStatus("The birthday room could not be reached. Please try again.");
      birthdayLastDeniedAt = performance.now() + 10000;
      return false;
    }
  })();
  try { return await birthdayContentPromise; }
  finally { birthdayContentPromise = null; }
}

function updateBirthdayCountdown() {
  const difference = birthdayTarget.getTime() - getPhilippineTime();
  if (difference <= 0) {
    if (birthdayDays) birthdayDays.textContent = "00";
    if (birthdayHours) birthdayHours.textContent = "00";
    if (birthdayMinutes) birthdayMinutes.textContent = "00";
    if (birthdaySeconds) birthdaySeconds.textContent = "00";
    void checkBirthdayAccess();
    return;
  }
  const days = Math.floor(difference / 86400000);
  const hours = Math.floor((difference % 86400000) / 3600000);
  const minutes = Math.floor((difference % 3600000) / 60000);
  const seconds = Math.floor((difference % 60000) / 1000);
  if (birthdayDays) birthdayDays.textContent = String(days).padStart(2, "0");
  if (birthdayHours) birthdayHours.textContent = String(hours).padStart(2, "0");
  if (birthdayMinutes) birthdayMinutes.textContent = String(minutes).padStart(2, "0");
  if (birthdaySeconds) birthdaySeconds.textContent = String(seconds).padStart(2, "0");
}

function unlockBirthdayRoom() { return checkBirthdayAccess({ force: true }); }
function checkBirthdayAccessPublic() { return checkBirthdayAccess({ force: true }); }
const birthdayMapCard = document.getElementById("birthdayMapCard");
birthdayMapCard?.addEventListener("click", () => { void checkBirthdayAccessPublic(); });

function initializeBirthdayInteractions(content) {
  if (birthdayInteractionsInitialized) return;
  let birthdayMusicPlaying = false;
  let birthdayAudioContext = null;
  let birthdaySongTimeouts = [];
  let birthdaySongOscillators = [];
  let birthdaySongPlaybackId = 0;

const birthdayLocked = document.getElementById("birthdayLocked");
const birthdayUnlocked = document.getElementById("birthdayUnlocked");
const birthdayDays = document.getElementById("birthdayDays");
const birthdayHours = document.getElementById("birthdayHours");
const birthdayMinutes = document.getElementById("birthdayMinutes");
const birthdaySeconds = document.getElementById("birthdaySeconds");

const blowCandlesButton = document.getElementById("blowCandlesButton");
const cakeCandles = document.getElementById("cakeCandles");
const birthdayLetter = document.getElementById("birthdayLetter");
const closeBirthdayLetter = document.querySelector(
  '[data-close-target="birthdayLetter"]'
);

if (closeBirthdayLetter && birthdayLetter) {
  closeBirthdayLetter.addEventListener("click", () => {
    birthdayLetter.hidden = true;
  });
}
const birthdayFinalMessage = document.getElementById("birthdayFinalMessage");
const birthdayCakeHint = document.getElementById("birthdayCakeHint");
const birthdayConfetti = document.getElementById("birthdayConfetti");
// INTERACTIVE BIRTHDAY CANDLES

const birthdayCandleMessage = document.getElementById("birthdayCandleMessage");
const closeBirthdayCandleMessage = document.getElementById("closeBirthdayCandleMessage");

if (closeBirthdayCandleMessage && birthdayCandleMessage) {
  closeBirthdayCandleMessage.addEventListener("click", () => {
    birthdayCandleMessage.hidden = true;
  });
}
const birthdayCandleMessageText = document.getElementById("birthdayCandleMessageText");

const birthdayCandleMessages = content.messages.candles;

document.querySelectorAll("[data-birthday-candle]").forEach((candle) => {
  candle.addEventListener("click", () => {
    const candleNumber = candle.dataset.birthdayCandle;
    const message = birthdayCandleMessages[candleNumber];

    if (!message || !birthdayCandleMessage || !birthdayCandleMessageText) return;

    birthdayCandleMessageText.textContent = message;
    birthdayCandleMessage.hidden = false;

    playMagicChime("flower");

    birthdayCandleMessage.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  });
});

const birthdayMusicButton = document.getElementById("birthdayMusicButton");
if (blowCandlesButton) {
  blowCandlesButton.addEventListener("click", () => {
    if (cakeCandles) cakeCandles.classList.add("blown-out");

    if (birthdayCakeHint) {
      birthdayCakeHint.textContent = content.ui.cakeHintAfterBlow;
    }

    blowCandlesButton.disabled = true;
    blowCandlesButton.textContent = content.ui.candleButtonAfterBlow;

    if (birthdayLetter) birthdayLetter.hidden = false;
    if (birthdayFinalMessage) birthdayFinalMessage.hidden = false;

    createBirthdayConfetti();
    playMagicChime("flower");

    birthdayLetter?.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  });
}
// BIRTHDAY WISH JAR
const openWishJar = document.getElementById("openWishJar");
const birthdayWishNote = document.getElementById("birthdayWishNote");
const birthdayWishText = document.getElementById("birthdayWishText");
const closeWishNote = document.querySelector(
  '[data-close-target="birthdayWishNote"]'
);

if (closeWishNote && birthdayWishNote) {
  closeWishNote.addEventListener("click", () => {
    birthdayWishNote.hidden = true;
  });
}

const birthdayWishes = content.messages.wishes;

let lastBirthdayWishIndex = -1;

if (openWishJar && birthdayWishNote && birthdayWishText) {
  openWishJar.addEventListener("click", () => {
    let nextWishIndex;

    do {
      nextWishIndex = Math.floor(Math.random() * birthdayWishes.length);
    } while (
      birthdayWishes.length > 1 &&
      nextWishIndex === lastBirthdayWishIndex
    );

    lastBirthdayWishIndex = nextWishIndex;

    birthdayWishText.textContent = birthdayWishes[nextWishIndex];
    birthdayWishNote.hidden = false;

    playMagicChime("flower");

    birthdayWishNote.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  });
}
// PERSONAL BIRTHDAY CONSTELLATION
const birthdayConstellation = document.getElementById("birthdayConstellation");
const constellationMessage = document.getElementById("constellationMessage");
const constellationMessageText = document.getElementById("constellationMessageText");
const closeConstellationMessage = document.querySelector(
  '[data-close-target="constellationMessage"]'
);

if (closeConstellationMessage && constellationMessage) {
  closeConstellationMessage.addEventListener("click", () => {
    constellationMessage.hidden = true;
  });
}

if (birthdayConstellation && constellationMessage && constellationMessageText) {
  const constellationStars = birthdayConstellation.querySelectorAll(".constellation-star");

  constellationStars.forEach((star) => {
    star.addEventListener("click", () => {
      constellationMessageText.textContent = star.dataset.message;
      constellationMessage.hidden = false;

      playMagicChime("flower");

      constellationMessage.scrollIntoView({
        behavior: "smooth",
        block: "center"
      });
    });
  });
}
// MYSTERY BIRTHDAY GIFT
const openMysteryGift = document.getElementById("openMysteryGift");
const mysteryGiftMessage = document.getElementById("mysteryGiftMessage");
const mysteryGiftMessageText = document.getElementById("mysteryGiftMessageText");
const closeMysteryGift = document.querySelector(
  '[data-close-target="mysteryGiftMessage"]'
);

const birthdayChocolateDragonArt = document.querySelector(".birthday-chocolate-dragon-art");
let birthdayChocolateDragonFrame = 0;
let birthdayChocolateDragonOpening = 0;

function cancelBirthdayChocolateDragonHop() {
  birthdayChocolateDragonOpening += 1;
  window.cancelAnimationFrame(birthdayChocolateDragonFrame);
  birthdayChocolateDragonFrame = 0;
  birthdayChocolateDragonArt?.contentDocument?.getElementById("birthdayChocolateMimisaurCharacter")
    ?.classList.remove("birthday-chocolate-dragon-hopping");
}

function revealBirthdayChocolateDragonHop() {
  cancelBirthdayChocolateDragonHop();
  const opening = birthdayChocolateDragonOpening;
  const art = birthdayChocolateDragonArt;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const character = art?.contentDocument?.getElementById("birthdayChocolateMimisaurCharacter");
  if (!art || !character || reducedMotion.matches) return;
  if (opening !== birthdayChocolateDragonOpening || mysteryGiftMessage.hidden || birthdayRoom.hidden) return;
  art.scrollIntoView({ behavior: reducedMotion.matches ? "auto" : "smooth", block: "center" });
  let previousTop = null;
  let previousScroll = null;
  let settledFrames = 0;
  function waitForSettledView() {
    birthdayChocolateDragonFrame = 0;
    if (opening !== birthdayChocolateDragonOpening || mysteryGiftMessage.hidden || birthdayRoom.hidden || reducedMotion.matches) return;
    const rect = art.getBoundingClientRect();
    const stable = previousTop !== null && Math.abs(rect.top - previousTop) < 0.5 &&
      Math.abs(window.scrollY - previousScroll) < 0.5;
    settledFrames = stable ? settledFrames + 1 : 0;
    previousTop = rect.top;
    previousScroll = window.scrollY;
    if (settledFrames >= 8) {
      // A single class starts one hop only after scrolling/reveal motion settles.
      if (rect.bottom > 0 && rect.top < window.innerHeight) character.classList.add("birthday-chocolate-dragon-hopping");
      return;
    }
    birthdayChocolateDragonFrame = window.requestAnimationFrame(waitForSettledView);
  }
  birthdayChocolateDragonFrame = window.requestAnimationFrame(waitForSettledView);
}

// A single load listener handles first opening before the same-origin SVG is ready.
birthdayChocolateDragonArt?.addEventListener("load", () => {
  if (birthdayUnlockedState && birthdayRoom && !birthdayRoom.hidden && birthdayUnlocked && !birthdayUnlocked.hidden && mysteryGiftMessage && !mysteryGiftMessage.hidden) {
    revealBirthdayChocolateDragonHop();
  }
});

if (closeMysteryGift && mysteryGiftMessage) {
  closeMysteryGift.addEventListener("click", () => {
    cancelBirthdayChocolateDragonHop();
    mysteryGiftMessage.hidden = true;
    openMysteryGift?.setAttribute("aria-expanded", "false");
    openMysteryGift?.classList.remove("is-open");
    openMysteryGift?.focus({ preventScroll: true });
  });
}

if (openMysteryGift && mysteryGiftMessage && mysteryGiftMessageText) {
  openMysteryGift.addEventListener("click", () => {
    if (!birthdayUnlockedState || !birthdayRoom || birthdayRoom.hidden || !birthdayUnlocked || birthdayUnlocked.hidden || !mysteryGiftMessage.hidden) return;
    const giftMessage = content.messages.gift;

    mysteryGiftMessageText.textContent = giftMessage;
    mysteryGiftMessage.hidden = false;
    openMysteryGift.classList.add("is-open");
    openMysteryGift.setAttribute("aria-expanded", "true");

    playMagicChime("flower");

    if (!birthdayChocolateDragonArt || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      mysteryGiftMessage.scrollIntoView({ behavior: "auto", block: "start" });
    }
    revealBirthdayChocolateDragonHop();
  });
}

// BIRTHDAY BOUQUET KEEPSAKE — independent of access checks and saved progress.
const birthdayBouquetOpen = document.getElementById("birthday-bouquet-open");
const birthdayBouquetClose = document.getElementById("birthday-bouquet-close");
const birthdayBouquetReveal = document.getElementById("birthday-bouquet-reveal");

birthdayBouquetOpen?.addEventListener("click", () => {
  if (!birthdayUnlockedState || birthdayRoom?.hidden || birthdayUnlocked?.hidden || !birthdayBouquetReveal) return;
  const opening = birthdayBouquetReveal.hidden;
  birthdayBouquetReveal.hidden = !opening;
  birthdayBouquetOpen.setAttribute("aria-expanded", String(opening));
});

birthdayBouquetClose?.addEventListener("click", () => {
  if (!birthdayBouquetReveal) return;
  birthdayBouquetReveal.hidden = true;
  birthdayBouquetOpen?.setAttribute("aria-expanded", "false");
  birthdayBouquetOpen?.focus({ preventScroll: true });
});

// BIRTHDAY OWL POST — local disclosure state only; existing access rules apply.
const birthdayOwlPostOpen = document.getElementById("birthday-owl-post-open");
const birthdayOwlPostClose = document.getElementById("birthday-owl-post-close");
const birthdayOwlPostLetter = document.getElementById("birthday-owl-post-letter");

birthdayOwlPostOpen?.addEventListener("click", () => {
  if (!birthdayUnlockedState || !birthdayRoom || birthdayRoom.hidden || !birthdayUnlocked || birthdayUnlocked.hidden || !birthdayOwlPostLetter) return;
  const opening = birthdayOwlPostLetter.hidden;
  birthdayOwlPostLetter.hidden = !opening;
  birthdayOwlPostOpen.setAttribute("aria-expanded", String(opening));
});

birthdayOwlPostClose?.addEventListener("click", () => {
  if (!birthdayOwlPostLetter) return;
  birthdayOwlPostLetter.hidden = true;
  birthdayOwlPostOpen?.setAttribute("aria-expanded", "false");
  birthdayOwlPostOpen?.focus({ preventScroll: true });
});

// MEMORY IN A BOTTLE — isolated plain-text wish storage and disclosure.
const BIRTHDAY_MEMORY_BOTTLE_KEY = "herSecretGardenBirthdayMemoryBottle2026";
const birthdayMemoryBottle = Object.fromEntries(
  ["open", "close", "reveal", "saved", "text", "edit", "form", "input", "counter", "cancel", "status"]
    .map((name) => [name, document.getElementById(`birthday-memory-bottle-${name}`)])
);
let birthdayMemoryBottleBaseline = null;
let birthdayMemoryBottleWish = "";
let birthdayMemoryBottleLoaded = false;
let birthdayMemoryBottleEditing = false;

function birthdayMemoryBottleAccessible() {
  return birthdayUnlockedState && birthdayRoom && !birthdayRoom.hidden && birthdayUnlocked && !birthdayUnlocked.hidden;
}

function birthdayMemoryBottleRead() {
  const raw = localStorage.getItem(BIRTHDAY_MEMORY_BOTTLE_KEY);
  if (raw === null) return { raw, wish: "" };
  const record = JSON.parse(raw);
  if (!record || record.version !== 1 || typeof record.wish !== "string" ||
      !record.wish.trim() || record.wish.length > 1000 ||
      typeof record.updatedAt !== "string" ||
      !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(record.updatedAt) ||
      !Number.isFinite(Date.parse(record.updatedAt))) {
    throw new Error("Invalid saved wish");
  }
  return { raw, wish: record.wish };
}

function birthdayMemoryBottleDirty() {
  const draft = birthdayMemoryBottle.input?.value || "";
  return birthdayMemoryBottleEditing && draft !== birthdayMemoryBottleWish &&
    Boolean(draft.trim() || birthdayMemoryBottleWish);
}

function birthdayMemoryBottleBeforeUnload(event) {
  if (!birthdayMemoryBottleDirty()) return;
  event.preventDefault();
  event.returnValue = "";
}

function birthdayMemoryBottleRefresh() {
  const ui = birthdayMemoryBottle;
  ui.form.hidden = !birthdayMemoryBottleEditing;
  ui.saved.hidden = !birthdayMemoryBottleWish;
  ui.edit.hidden = birthdayMemoryBottleEditing;
  ui.text.textContent = birthdayMemoryBottleWish;
  ui.counter.textContent = `${ui.input.value.length} / 1,000 characters`;
  window.removeEventListener("beforeunload", birthdayMemoryBottleBeforeUnload);
  if (birthdayMemoryBottleDirty()) window.addEventListener("beforeunload", birthdayMemoryBottleBeforeUnload);
}

function birthdayMemoryBottleLoad() {
  try {
    const saved = birthdayMemoryBottleRead();
    birthdayMemoryBottleBaseline = saved.raw;
    birthdayMemoryBottleWish = saved.wish;
    birthdayMemoryBottle.input.value = saved.wish;
    birthdayMemoryBottleEditing = !saved.wish;
    birthdayMemoryBottleLoaded = true;
    birthdayMemoryBottle.input.removeAttribute("aria-invalid");
    birthdayMemoryBottle.status.textContent = "";
    birthdayMemoryBottleRefresh();
    return true;
  } catch {
    birthdayMemoryBottle.status.textContent = "Your saved wish could not be read. Nothing was replaced. Check browser storage and reopen to retry.";
    return false;
  }
}

if (Object.values(birthdayMemoryBottle).every(Boolean)) {
  const ui = birthdayMemoryBottle;
  ui.open.addEventListener("click", () => {
    if (!birthdayMemoryBottleAccessible()) return;
    const opening = ui.reveal.hidden;
    ui.reveal.hidden = !opening;
    ui.open.setAttribute("aria-expanded", String(opening));
    if (opening && !birthdayMemoryBottleLoaded) birthdayMemoryBottleLoad();
  });
  ui.close.addEventListener("click", () => {
    ui.reveal.hidden = true;
    ui.open.setAttribute("aria-expanded", "false");
    ui.open.focus({ preventScroll: true });
  });
  ui.edit.addEventListener("click", () => {
    if (!birthdayMemoryBottleAccessible() || !birthdayMemoryBottleLoaded) return;
    // Load the latest version only when explicitly starting a fresh edit.
    if (!birthdayMemoryBottleEditing && !birthdayMemoryBottleLoad()) return;
    birthdayMemoryBottleEditing = true;
    birthdayMemoryBottleRefresh();
    ui.input.focus();
  });
  ui.input.addEventListener("input", () => {
    ui.input.removeAttribute("aria-invalid");
    ui.status.textContent = "";
    birthdayMemoryBottleRefresh();
  });
  ui.cancel.addEventListener("click", () => {
    if (!birthdayMemoryBottleAccessible()) return;
    if (birthdayMemoryBottleDirty() && !window.confirm("Discard your unsaved changes and return to the saved wish?")) return;
    // A failed read leaves the draft intact; conflicts can be resolved by cancelling.
    if (birthdayMemoryBottleLoad()) {
      ui.status.textContent = "Editing cancelled. Your saved wish is unchanged.";
      if (birthdayMemoryBottleWish) ui.edit.focus();
      else ui.input.focus();
    }
  });
  ui.form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!birthdayMemoryBottleAccessible() || !birthdayMemoryBottleLoaded || !birthdayMemoryBottleEditing) return;
    const wish = ui.input.value;
    if (!wish.trim() || wish.length > 1000) {
      ui.input.setAttribute("aria-invalid", "true");
      ui.status.textContent = "Write a wish of 1–1,000 characters before sealing it. Your saved wish has not changed.";
      ui.input.focus();
      return;
    }
    try {
      if (localStorage.getItem(BIRTHDAY_MEMORY_BOTTLE_KEY) !== birthdayMemoryBottleBaseline) {
        ui.status.textContent = "This wish changed in another tab. Your draft is still here. Copy it somewhere safe, then use Cancel Editing to load the latest saved wish.";
        return;
      }
      const raw = JSON.stringify({ version: 1, wish, updatedAt: new Date().toISOString() });
      localStorage.setItem(BIRTHDAY_MEMORY_BOTTLE_KEY, raw);
      birthdayMemoryBottleBaseline = raw;
      birthdayMemoryBottleWish = wish;
      birthdayMemoryBottleEditing = false;
      birthdayMemoryBottleRefresh();
      ui.status.textContent = "Your wish is sealed in this browser. ♡";
      ui.edit.focus();
    } catch {
      ui.status.textContent = "Your wish could not be saved. Your draft is still here; please try again. Nothing was submitted.";
    }
  });
}


/* Miffy's visitor is handled by the isolated miffy-garden-visitor.js module. */;

/* A little original synthesized birthday melody */

function stopBirthdayMelody(invalidatePendingPlayback = true) {
  if (invalidatePendingPlayback) birthdaySongPlaybackId += 1;

  birthdaySongTimeouts.forEach((timeoutId) => window.clearTimeout(timeoutId));
  birthdaySongTimeouts = [];

  birthdaySongOscillators.forEach(({ oscillator, gain }) => {
    try {
      oscillator.stop();
    } catch (error) {
      // The oscillator may have already finished or stopped.
    }

    try {
      oscillator.disconnect();
    } catch (error) {
      // The oscillator may already be disconnected.
    }

    try {
      gain.disconnect();
    } catch (error) {
      // The gain node may already be disconnected.
    }
  });

  birthdaySongOscillators = [];
}

async function playBirthdayMelody() {
  const playbackId = ++birthdaySongPlaybackId;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) {
    alert("Sorry, this browser does not support the birthday melody.");
    return false;
  }

  try {
    if (!birthdayAudioContext) {
      birthdayAudioContext = new AudioContextClass();
    }

    await birthdayAudioContext.resume();
  } catch (error) {
    console.warn("Could not start the birthday melody:", error);
    return false;
  }

  if (playbackId !== birthdaySongPlaybackId || !birthdayMusicPlaying) {
    return false;
  }

  const notes = content.messages.musicNotes;

  const start = birthdayAudioContext.currentTime + 0.1;

  try {
    notes.forEach(([frequency, offset]) => {
      const oscillator = birthdayAudioContext.createOscillator();
      const gain = birthdayAudioContext.createGain();

      oscillator.type = "sine";
      oscillator.frequency.value = frequency;

      gain.gain.setValueAtTime(0.0001, start + offset);
      gain.gain.exponentialRampToValueAtTime(0.12, start + offset + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + offset + 0.45);

      oscillator.connect(gain);
      gain.connect(birthdayAudioContext.destination);

      const oscillatorRecord = { oscillator, gain };
      birthdaySongOscillators.push(oscillatorRecord);
      oscillator.addEventListener("ended", () => {
        try {
          oscillator.disconnect();
        } catch (error) {
          // The oscillator may already be disconnected.
        }

        try {
          gain.disconnect();
        } catch (error) {
          // The gain node may already be disconnected.
        }

        birthdaySongOscillators = birthdaySongOscillators.filter(
          (record) => record !== oscillatorRecord
        );
      }, { once: true });

      oscillator.start(start + offset);
      oscillator.stop(start + offset + 0.5);
    });
  } catch (error) {
    console.warn("Could not schedule the birthday melody:", error);
    stopBirthdayMelody(false);
    return false;
  }

  return true;
}

if (birthdayMusicButton) {
  birthdayMusicButton.addEventListener("click", async () => {
    if (birthdayMusicPlaying) {
      birthdayMusicPlaying = false;
      stopBirthdayMelody();
      birthdayMusicButton.textContent = content.ui.musicPlay;
      birthdayMusicButton.setAttribute("aria-pressed", "false");
      return;
    }

    stopBirthdayMelody();
    birthdayMusicPlaying = true;
    birthdayMusicButton.textContent = content.ui.musicPlayed;
    birthdayMusicButton.setAttribute("aria-pressed", "true");

    const melodyPromise = playBirthdayMelody();
    const playbackId = birthdaySongPlaybackId;
    const melodyStarted = await melodyPromise;

    if (!melodyStarted) {
      if (birthdaySongPlaybackId === playbackId && birthdayMusicPlaying) {
        birthdayMusicPlaying = false;
        birthdayMusicButton.textContent = content.ui.musicAgain;
        birthdayMusicButton.setAttribute("aria-pressed", "false");
      }
      return;
    }

    if (birthdaySongPlaybackId !== playbackId || !birthdayMusicPlaying) return;

    const resetTimeout = window.setTimeout(() => {
      if (
        !birthdayMusicPlaying ||
        birthdaySongPlaybackId !== playbackId
      ) {
        return;
      }

      birthdayMusicPlaying = false;
      stopBirthdayMelody();
      birthdayMusicButton.textContent = content.ui.musicAgain;
      birthdayMusicButton.setAttribute("aria-pressed", "false");
    }, 11000);
    birthdaySongTimeouts.push(resetTimeout);
  });
}


// BIRTHDAY TIME CAPSULE

const timeCapsuleMessage = document.getElementById("timeCapsuleMessage");
const timeCapsuleSymbol = document.getElementById("timeCapsuleSymbol");
const timeCapsuleTitle = document.getElementById("timeCapsuleTitle");
const timeCapsuleText = document.getElementById("timeCapsuleText");
const closeTimeCapsuleMessage = document.getElementById("closeTimeCapsuleMessage");

const timeCapsuleMessages = content.messages.timeCapsules;

// AUTOMATIC TIME-BASED CAPSULE LOCKS

const capsuleUnlockDates = {
  1: new Date("2026-12-21T16:00:00Z"),
  2: new Date("2027-11-21T16:00:00Z"),
  3: null
};

function updateCapsuleLocks() {
  const now = new Date();

  document.querySelectorAll("[data-capsule]").forEach((capsule) => {
    const capsuleNumber = Number(capsule.dataset.capsule);
    const unlockDate = capsuleUnlockDates[capsuleNumber];
    const isUnlocked = !unlockDate || now >= unlockDate;

    const lockLabel = capsule.querySelector(".capsule-lock");
    const countdown = document.querySelector(
      `[data-capsule-countdown="${capsuleNumber}"]`
    );

    capsule.disabled = !isUnlocked;

    if (lockLabel) {
      lockLabel.textContent = isUnlocked ? content.ui.capsuleAvailable : content.ui.capsuleLocked;
    }

    if (countdown) {
      if (isUnlocked) {
        countdown.textContent = capsuleNumber === 3
          ? content.ui.capsuleAlwaysOpen
          : content.ui.capsuleReady;
      } else {
        const remaining = unlockDate.getTime() - now.getTime();

        const days = Math.floor(remaining / 86400000);
        const hours = Math.floor((remaining % 86400000) / 3600000);
        const minutes = Math.floor((remaining % 3600000) / 60000);
        const seconds = Math.floor((remaining % 60000) / 1000);

        countdown.textContent =
          `${days}d ${hours}h ${minutes}m ${seconds}s remaining`;
      }
    }
  });
}

updateCapsuleLocks();
setInterval(updateCapsuleLocks, 1000);

// OPEN CAPSULE MESSAGES

document.querySelectorAll("[data-capsule]").forEach((capsule) => {
  capsule.addEventListener("click", () => {
    const capsuleNumber = Number(capsule.dataset.capsule);
    const message = timeCapsuleMessages[capsuleNumber];

    if (!message || capsule.disabled) return;

    timeCapsuleSymbol.textContent = message.symbol;
    timeCapsuleTitle.textContent = message.title;
    timeCapsuleText.textContent = message.text;
    timeCapsuleMessage.hidden = false;

    playMagicChime("letter");

    timeCapsuleMessage.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  });
});

// CLOSE CAPSULE MESSAGE

if (closeTimeCapsuleMessage && timeCapsuleMessage) {
  closeTimeCapsuleMessage.addEventListener("click", () => {
    timeCapsuleMessage.hidden = true;
  });
}

birthdayInteractionsInitialized = true;

}

updateBirthdayCountdown();
window.setInterval(updateBirthdayCountdown, 1000);
// THE SOLACEWOOD - MAGICAL AMBIENT SOUND

const solacewoodSoundToggle = document.getElementById("solacewoodSoundToggle");

let solacewoodAudioContext = null;
let solacewoodMasterGain = null;
let solacewoodOscillators = [];
let solacewoodChimeInterval = null;
let solacewoodSoundOn = false;

function playSolacewoodChime() {
  if (!solacewoodAudioContext || !solacewoodMasterGain) return;

  const frequencies = [659.25, 783.99, 987.77, 1174.66];
  const frequency = frequencies[
    Math.floor(Math.random() * frequencies.length)
  ];

  const chime = solacewoodAudioContext.createOscillator();
  const chimeGain = solacewoodAudioContext.createGain();

  chime.type = "sine";
  chime.frequency.value = frequency;

  const now = solacewoodAudioContext.currentTime;

  chimeGain.gain.setValueAtTime(0, now);
  chimeGain.gain.linearRampToValueAtTime(0.035, now + 0.15);
  chimeGain.gain.exponentialRampToValueAtTime(0.001, now + 3);

  chime.connect(chimeGain);
  chimeGain.connect(solacewoodMasterGain);

  chime.start(now);
  chime.stop(now + 3.1);
}

async function startSolacewoodSound() {
  const AudioContextClass =
    window.AudioContext || window.webkitAudioContext;

  if (!AudioContextClass) return;

  if (!solacewoodAudioContext) {
    solacewoodAudioContext = new AudioContextClass();

    solacewoodMasterGain = solacewoodAudioContext.createGain();
    solacewoodMasterGain.gain.value = 0.045;
    solacewoodMasterGain.connect(solacewoodAudioContext.destination);

    const ambientNotes = [130.81, 164.81, 196.00];

    ambientNotes.forEach((frequency, index) => {
      const oscillator = solacewoodAudioContext.createOscillator();
      const gain = solacewoodAudioContext.createGain();

      oscillator.type = index === 0 ? "sine" : "triangle";
      oscillator.frequency.value = frequency;

      gain.gain.value = index === 0 ? 0.35 : 0.12;

      oscillator.connect(gain);
      gain.connect(solacewoodMasterGain);

      oscillator.start();
      solacewoodOscillators.push(oscillator);
    });
  }

  await solacewoodAudioContext.resume();

  playSolacewoodChime();

  solacewoodChimeInterval = setInterval(() => {
    if (solacewoodSoundOn) {
      playSolacewoodChime();
    }
  }, 8500);

  solacewoodSoundOn = true;

  if (solacewoodSoundToggle) {
    solacewoodSoundToggle.textContent = "♫ Sound On";
    solacewoodSoundToggle.setAttribute("aria-pressed", "true");
  }
}

function stopSolacewoodSound() {
  if (solacewoodChimeInterval) {
    clearInterval(solacewoodChimeInterval);
    solacewoodChimeInterval = null;
  }

  solacewoodSoundOn = false;

  if (solacewoodAudioContext && solacewoodMasterGain) {
    solacewoodMasterGain.gain.setTargetAtTime(
      0,
      solacewoodAudioContext.currentTime,
      0.3
    );

    setTimeout(() => {
      if (!solacewoodSoundOn && solacewoodAudioContext) {
        solacewoodAudioContext.suspend();
      }
    }, 1200);
  }

  if (solacewoodSoundToggle) {
    solacewoodSoundToggle.textContent = "♫ Sound Off";
    solacewoodSoundToggle.setAttribute("aria-pressed", "false");
  }
}

if (solacewoodSoundToggle) {
  solacewoodSoundToggle.addEventListener("click", async () => {
    if (solacewoodSoundOn) {
      stopSolacewoodSound();
    } else {
      if (solacewoodMasterGain && solacewoodAudioContext) {
        solacewoodMasterGain.gain.setTargetAtTime(
          0.045,
          solacewoodAudioContext.currentTime,
          0.5
        );
      }

      await startSolacewoodSound();
    }
  });
}
  // SOLACEWOOD - DISCOVER FIREFLIES

const discoverFireflies = document.getElementById("discoverFireflies");
const changeSky = document.getElementById("changeSky");
// SOLACEWOOD - CHANGE THE SKY

const solacewoodWorld = document.querySelector(".solacewood-world");

const skyThemes = ["moonlit", "twilight", "enchanted"];
let currentSkyIndex = 0;

if (changeSky && solacewoodWorld) {
  changeSky.addEventListener("click", () => {
    currentSkyIndex = (currentSkyIndex + 1) % skyThemes.length;

    solacewoodWorld.classList.remove(
      "sky-twilight",
      "sky-enchanted"
    );

    if (skyThemes[currentSkyIndex] !== "moonlit") {
      solacewoodWorld.classList.add(
        `sky-${skyThemes[currentSkyIndex]}`
      );
    }

    if (typeof playMagicChime === "function") {
      playMagicChime("flower");
    }
  });
}
const fireflyDiscovery = document.getElementById("fireflyDiscovery");
const closeFirefly = document.getElementById("closeFirefly");


const solacewoodMessages = [
  "You don't have to have everything figured out. It's okay to take your time. ♡",
  "Even the smallest light can make the darkest night feel a little less lonely.",
  "You deserve days that feel gentle, peaceful, and kind.",
  "Rest is not something you have to earn. You are allowed to pause.",
  "May you never lose the little things that make you wonderfully yourself.",
  "Not every day needs to be extraordinary. Sometimes simply being here is enough.",
  "Wherever life takes you, I hope you always find your way back to yourself. ♡",
  "A little reminder from your resident garden nuisance: you're doing just fine. HAHAHA."
];

let fireflyMessageIndex = -1;

if (discoverFireflies && fireflyDiscovery && solacewoodFireflyMessage) {
  discoverFireflies.addEventListener("click", () => {
    fireflyMessageIndex =
  (fireflyMessageIndex + 1) % solacewoodMessages.length;

  const nextIndex = fireflyMessageIndex;

solacewoodFireflyMessage.replaceChildren(
  document.createTextNode(solacewoodMessages[nextIndex])
);

fireflyDiscovery.hidden = true;

requestAnimationFrame(() => {
  fireflyDiscovery.hidden = false;
});
    if (typeof playMagicChime === "function") {
      playMagicChime("flower");
    }
  });
}

if (closeFirefly && fireflyDiscovery) {
  closeFirefly.addEventListener("click", () => {
    fireflyDiscovery.hidden = true;
  });
}
// SOLACEWOOD - RELEASE A WISH PANEL

const releaseWishButton = document.getElementById("releaseWish");
const solacewoodWishPanel = document.getElementById("solacewoodWishPanel");
const closeWishPanel = document.getElementById("closeWishPanel");

if (releaseWishButton && solacewoodWishPanel) {
  releaseWishButton.addEventListener("click", () => {
    solacewoodWishPanel.hidden = false;
  });
}

if (closeWishPanel && solacewoodWishPanel) {
  closeWishPanel.addEventListener("click", () => {
    solacewoodWishPanel.hidden = true;
  });
}
// SOLACEWOOD - RELEASE THE WISH
// SOLACEWOOD - SAVE WISH STARS

const SOLACEWOOD_WISH_STARS_KEY = "solacewoodWishStars";

function addSolacewoodWishStar(left, top, wish = "") {
  const wishStars = document.getElementById("solacewoodWishStars");
  if (!wishStars) return;

  const star = document.createElement("button");
  star.type = "button";
  star.className = "solacewood-wish-star";
  star.textContent = "✦";
  star.style.left = `${left}%`;
  star.style.top = `${top}%`;
  star.setAttribute("aria-label", "Open a saved wish");

  star.addEventListener("click", () => {
    const savedWish = document.getElementById("solacewoodSavedWish");
    const savedWishText = document.getElementById("solacewoodSavedWishText");

    if (savedWish && savedWishText) {
      savedWishText.textContent = wish || "A wish once released into the night. ♡";
      savedWish.hidden = false;
    }

    if (typeof playMagicChime === "function") {
      playMagicChime("flower");
    }
  });

  wishStars.appendChild(star);
}
function restoreSolacewoodWishStars() {
  const wishStars = document.getElementById("solacewoodWishStars");
  if (!wishStars) return;

  try {
    const savedStars = JSON.parse(
      localStorage.getItem(SOLACEWOOD_WISH_STARS_KEY) || "[]"
    );

    savedStars.forEach((star) => {
      addSolacewoodWishStar(star.left, star.top, star.wish || "");
    });
  } catch (error) {
    console.warn("Could not restore Solacewood wish stars:", error);
  }
}

restoreSolacewoodWishStars();

function renderLittleCollectionYourWishes() {
  const items = document.getElementById("littleCollectionYourWishesItems");
  if (!items) return;

  let savedWishes = [];

  try {
    const storedWishes = JSON.parse(
      localStorage.getItem(SOLACEWOOD_WISH_STARS_KEY) || "[]"
    );

    if (Array.isArray(storedWishes)) {
      savedWishes = storedWishes;
    }
  } catch (error) {
    console.warn("Could not load Solacewood wishes for the collection book:", error);
  }

  items.replaceChildren();
  let renderedWishCount = 0;

  savedWishes.forEach((savedWish) => {
    if (
      !savedWish ||
      typeof savedWish.wish !== "string" ||
      !savedWish.wish.trim()
    ) {
      return;
    }

    const card = document.createElement("article");
    card.className = "little-collection-your-wish-card";
    card.textContent = savedWish.wish;

    items.appendChild(card);
    renderedWishCount++;
  });

  if (renderedWishCount === 0) {
    const emptyMessage = document.createElement("div");
    emptyMessage.className = "little-collection-card-note";
    emptyMessage.textContent =
      "No wishes written in the stars just yet. Whenever you're ready, the sky will listen ♡";
    items.appendChild(emptyMessage);
  }
}

// SOLACEWOOD - CLOSE SAVED WISH

const closeSavedWish = document.getElementById("closeSavedWish");
const savedWishPanel = document.getElementById("solacewoodSavedWish");

if (closeSavedWish && savedWishPanel) {
  closeSavedWish.addEventListener("click", () => {
    savedWishPanel.hidden = true;
  });
}
const releaseWishSubmit = document.getElementById("releaseWishSubmit");
const solacewoodWishInput = document.getElementById("solacewoodWishInput");
const releasedWish = document.getElementById("releasedWish");
const releasedWishText = document.getElementById("releasedWishText");

if (
  releaseWishSubmit &&
  solacewoodWishInput &&
  releasedWish &&
  releasedWishText
) {
  releaseWishSubmit.addEventListener("click", () => {
    const wish = solacewoodWishInput.value.trim();

    if (!wish) {
      solacewoodWishInput.focus();
      solacewoodWishInput.placeholder = "Write a little wish first, dear ♡";
      return;
    }

    releasedWishText.textContent = wish;
    releasedWish.hidden = false;
    solacewoodWishPanel.hidden = true;
    const solacewoodReleasedLantern = document.getElementById("solacewoodReleasedLantern");

if (solacewoodReleasedLantern) {
  solacewoodReleasedLantern.hidden = false;
  solacewoodReleasedLantern.classList.remove("lantern-takeoff");

  void solacewoodReleasedLantern.offsetWidth;

  solacewoodReleasedLantern.classList.add("lantern-takeoff");

  solacewoodReleasedLantern.onanimationend = () => {
   const isMobile = window.matchMedia("(max-width: 700px)").matches;

const left = isMobile
  ? 8 + Math.random() * 84
  : 15 + Math.random() * 70;

const top = isMobile
  ? 28 + Math.random() * 28
  : 12 + Math.random() * 55;
const wish = solacewoodWishInput.value.trim();

addSolacewoodWishStar(left, top, wish);

try {
  const savedStars = JSON.parse(
    localStorage.getItem(SOLACEWOOD_WISH_STARS_KEY) || "[]"
  );

  savedStars.push({ left, top, wish });

  localStorage.setItem(
    SOLACEWOOD_WISH_STARS_KEY,
    JSON.stringify(savedStars)
  );
} catch (error) {
  console.warn("Could not save Solacewood wish:", error);
}
    };
  }

    solacewoodWishInput.hidden = true;
    releaseWishSubmit.hidden = true;

    playMagicChime("flower");

    releasedWish.scrollIntoView({
      behavior: "smooth",
      block: "center"
    });
  });
}
// ENCHANTED GARDEN GUIDE INTERACTION

const openGardenGuide = document.getElementById("openGardenGuide");
const closeGardenGuide = document.getElementById("closeGardenGuide");
const gardenGuidePages = document.getElementById("gardenGuidePages");

openGardenGuide?.addEventListener("click", () => {
  if (gardenGuidePages) {
    gardenGuidePages.hidden = false;
  }

  openGardenGuide.hidden = true;
  openGardenGuide.setAttribute("aria-expanded", "true");
  gardenGuidePages?.focus({ preventScroll: true });
});

closeGardenGuide?.addEventListener("click", () => {
  if (gardenGuidePages) {
    gardenGuidePages.hidden = true;
  }

  if (openGardenGuide) {
    openGardenGuide.hidden = false;
    openGardenGuide.setAttribute("aria-expanded", "false");
    openGardenGuide.focus();
  }
});
gardenGuidePages?.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && !gardenGuidePages.hidden) {
    event.preventDefault();
    closeGardenGuide?.click();
  }
});
// ENCHANTED BOOK PAGE TURNING

const guideBookSpread = document.getElementById("guideBookSpread");
const previousGuidePage = document.getElementById("previousGuidePage");
const nextGuidePage = document.getElementById("nextGuidePage");
const guidePageCounter = document.getElementById("guidePageCounter");

let currentGuideSpread = 0;

const guidePages = guideBookSpread
  ? Array.from(guideBookSpread.querySelectorAll(".guide-page"))
  : [];

const totalGuideSpreads = Math.ceil(guidePages.length / 2);

function showGuideSpread() {
  const focusedControl = document.activeElement;
  guidePages.forEach((page, index) => {
    page.hidden = index < currentGuideSpread * 2 ||
                  index >= currentGuideSpread * 2 + 2;
  });

  if (guidePageCounter) {
    guidePageCounter.textContent =
      `${currentGuideSpread + 1} / ${totalGuideSpreads}`;
  }

  if (previousGuidePage) {
    previousGuidePage.disabled = currentGuideSpread === 0;
  }

  if (nextGuidePage) {
    nextGuidePage.disabled =
      currentGuideSpread === totalGuideSpreads - 1;
  }
  if ((focusedControl === previousGuidePage && previousGuidePage?.disabled) ||
      (focusedControl === nextGuidePage && nextGuidePage?.disabled)) {
    gardenGuidePages?.focus({ preventScroll: true });
  }
}

nextGuidePage?.addEventListener("click", () => {
  if (currentGuideSpread < totalGuideSpreads - 1) {
    currentGuideSpread++;
    showGuideSpread();
  }
});

previousGuidePage?.addEventListener("click", () => {
  if (currentGuideSpread > 0) {
    currentGuideSpread--;
    showGuideSpread();
  }
});

// Always reopen the book at the beginning.
openGardenGuide?.addEventListener("click", () => {
  currentGuideSpread = 0;
  showGuideSpread();
});

// =================================
// THE LOST FAIRY'S MAZE - GAME LOGIC
// =================================
const fairyMazeLevels = [
  {
    name: "The Whispering Garden",
    treasure: {
      id: "maze:level-1:enchanted-flower",
      title: "Enchanted Flower",
      icon: "🌸"
    },
    map: [
      "###############",
      "#S#...........#",
      "#.###.#######.#",
      "#...#.......#.#",
      "###.#.#######.#",
      "#.#.#.#..*#...#",
      "#.#.###.#.#.#.#",
      "#.#.....#...#.#",
      "#.###########.#",
      "#...........#.#",
      "#.#########.#.#",
      "#.#...#.....#.#",
      "#.###.#.#####.#",
      "#.....#......E#",
      "###############"
    ]
  },
  {
    name: "The Forgotten Woods",
    treasure: {
      id: "maze:level-2:glowing-mushroom",
      title: "Glowing Mushroom",
      icon: "🍄"
    },
    map: [
      "###############",
      "#S#...........#",
      "#.#.#.#########",
      "#.#.#.........#",
      "#.###########.#",
      "#...#.......#.#",
      "###.#.#####.#.#",
      "#.#...#....*#.#",
      "#.#####.#####.#",
      "#.....#.#.....#",
      "#####.#.#.###.#",
      "#.....#...#.#.#",
      "#.#########.#.#",
      "#............E#",
      "###############"
    ]
  },
  {
    name: "The Lost Sanctuary",
    treasure: {
      id: "maze:level-3:sanctuary-key",
      title: "Sanctuary Key",
      icon: "🔑"
    },
    map: [
      "###############",
      "#S..#...#.....#",
      "###.#.#.#####.#",
      "#.#...#.......#",
      "#.###########.#",
      "#.....#.....#.#",
      "#.#####.#.#.#.#",
      "#.#....*#.#.#.#",
      "#.#.#####.###.#",
      "#.#.....#.....#",
      "#.#####.#######",
      "#.......#.....#",
      "#.#########.#.#",
      "#...........#E#",
      "###############"
    ]
  }
];

const fairyMazeDiscoveries = [
  [
    { id: "whispering-petal", row: 3, col: 2, icon: "🦋", title: "A Fluttering Visitor", text: "A tiny butterfly rests on the hedge. Its wings shimmer like the first light of morning. It leaves behind one quiet reminder: little beginnings can still be beautiful." },
    { id: "garden-bell", row: 7, col: 5, icon: "🔔", title: "The Bell Beneath the Leaves", text: "A little silver bell is tucked between two leaves. It rings without being touched, as if the garden itself is saying hello." }
  ],
  [
    { id: "woodland-feather", row: 3, col: 1, icon: "🪶", title: "A Moon-soft Feather", text: "A pale feather has settled on the forest path. Perhaps a tiny night bird passed this way and left a little piece of the moonlight behind." },
    { id: "woodland-lantern", row: 5, col: 7, icon: "🏮", title: "The Firefly Lantern", text: "Inside this little lantern, a firefly glows like a warm thought. It seems perfectly happy to keep you company for a moment." }
  ],
  [
    { id: "sanctuary-crystal", row: 1, col: 2, icon: "💎", title: "A Crystal of Quiet Light", text: "A tiny crystal catches the sanctuary's hidden light. It doesn't grant wishes or ask for anything. It simply glows, just because it can." },
    { id: "sanctuary-bloom", row: 3, col: 9, icon: "🌼", title: "The Last Little Bloom", text: "A small golden flower has found a home between the old stones. Even here, something lovely has decided to bloom." }
  ]
];
const fairyMazeFoundDiscoveries = new Set();

function renderLittleCollectionMazeTreasures() {
  const items = document.getElementById("littleCollectionMazeTreasuresItems");
  if (!items) return;

  items.replaceChildren();
  let hasDiscoveredTreasures = false;

  fairyMazeLevels.forEach((level) => {
    if (!littleCollectionDiscoveryIds.has(level.treasure.id)) return;

    hasDiscoveredTreasures = true;

    const card = document.createElement("article");
    card.className = "little-collection-card";

    const illustration = document.createElement("span");
    illustration.className = "little-collection-card-illustration";
    illustration.textContent = level.treasure.icon;

    const title = document.createElement("span");
    title.className = "little-collection-card-title";
    title.textContent = level.treasure.title;

    const note = document.createElement("span");
    note.className = "little-collection-card-note";
    note.textContent = `Found in ${level.name}`;

    card.append(illustration, title, note);
    items.appendChild(card);
  });

  if (!hasDiscoveredTreasures) {
    const emptyMessage = document.createElement("div");
    emptyMessage.className = "little-collection-card-note";
    emptyMessage.textContent =
      "No maze treasures found just yet. There are still little wonders waiting beyond the paths ♡";
    items.appendChild(emptyMessage);
  }
}

const fairyMazeBoard = document.getElementById("fairyMazeBoard");
const fairyMazeLevelLabel = document.getElementById("fairyMazeLevel");
const fairyMazeProgress = document.getElementById("fairyMazeProgress");
const fairyMazeMessage = document.getElementById("fairyMazeMessage");
const fairyMazeMessageTitle = document.getElementById("fairyMazeMessageTitle");
const fairyMazeMessageText = document.getElementById("fairyMazeMessageText");
const fairyMazeContinue = document.getElementById("fairyMazeContinue");

let currentFairyMazeLevel = 0;
let fairyMazeMap = [];
let fairyMazePlayer = { row: 0, col: 0 };
let fairyMazeCollected = false;
let fairyMazeMoveCount = 0;
let fairyMazeHintCell = null;

const fairyMazeMovesLabel = document.getElementById("fairyMazeMoves");
const fairyMazeHintButton = document.getElementById("fairyMazeHint");
const fairyMazeRestartButton = document.getElementById("fairyMazeRestart");
const fairyMazeHintText = document.getElementById("fairyMazeHintText");
const fairyMazeDiscoveryPanel = document.createElement("section");
fairyMazeDiscoveryPanel.className = "fairy-maze-discovery";
fairyMazeDiscoveryPanel.hidden = true;
fairyMazeDiscoveryPanel.setAttribute("aria-live", "polite");
fairyMazeDiscoveryPanel.setAttribute("aria-atomic", "true");
const fairyMazeDiscoveryIcon = document.createElement("span");
fairyMazeDiscoveryIcon.className = "fairy-maze-discovery-icon";
const fairyMazeDiscoveryCopy = document.createElement("div");
fairyMazeDiscoveryCopy.className = "fairy-maze-discovery-copy";
const fairyMazeDiscoveryTitle = document.createElement("h3");
const fairyMazeDiscoveryText = document.createElement("p");
fairyMazeDiscoveryCopy.append(fairyMazeDiscoveryTitle, fairyMazeDiscoveryText);
fairyMazeDiscoveryPanel.append(fairyMazeDiscoveryIcon, fairyMazeDiscoveryCopy);
if (fairyMazeBoard?.parentNode) {
  fairyMazeBoard.parentNode.insertBefore(fairyMazeDiscoveryPanel, fairyMazeBoard.nextSibling);
}

function revealFairyMazeDiscovery(discovery) {
  if (!discovery || !fairyMazeDiscoveryPanel) return;
  fairyMazeDiscoveryIcon.textContent = discovery.icon;
  fairyMazeDiscoveryTitle.textContent = discovery.title;
  fairyMazeDiscoveryText.textContent = discovery.text;
  fairyMazeDiscoveryPanel.hidden = false;
  fairyMazeDiscoveryPanel.classList.remove("is-revealing");
  void fairyMazeDiscoveryPanel.offsetWidth;
  fairyMazeDiscoveryPanel.classList.add("is-revealing");
}


function findFairyMazePath(target) {
  const queue = [{ ...fairyMazePlayer }];
  const previous = new Map();
  const keyFor = (point) => `${point.row},${point.col}`;
  previous.set(keyFor(fairyMazePlayer), null);

  while (queue.length) {
    const point = queue.shift();
    if (point.row === target.row && point.col === target.col) {
      const path = [];
      let key = keyFor(point);
      while (key) {
        const [row, col] = key.split(",").map(Number);
        path.unshift({ row, col });
        key = previous.get(key);
      }
      return path;
    }

    for (const [rowChange, colChange] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      const next = { row: point.row + rowChange, col: point.col + colChange };
      const nextKey = keyFor(next);
      if (previous.has(nextKey)) continue;
      if (fairyMazeMap[next.row]?.[next.col] === undefined ||
          fairyMazeMap[next.row][next.col] === "#") continue;
      previous.set(nextKey, keyFor(point));
      queue.push(next);
    }
  }
  return [];
}

function showFairyMazeHint() {
  if (!fairyMazeMap.length || (fairyMazeMessage && !fairyMazeMessage.hidden)) return;
  const targetMarker = fairyMazeCollected ? "E" : "*";
  let target = null;

  fairyMazeMap.forEach((row, rowIndex) => {
    const colIndex = row.indexOf(targetMarker);
    if (colIndex !== -1) target = { row: rowIndex, col: colIndex };
  });

  if (!target) return;
  const path = findFairyMazePath(target);
  if (path.length < 2) {
    if (fairyMazeHintText) fairyMazeHintText.textContent = "You're already at the next little destination. ✨";
    return;
  }

  fairyMazeHintCell = path[1];
  renderFairyMaze();
  if (fairyMazeHintText) {
    fairyMazeHintText.textContent = fairyMazeCollected
      ? "Follow the little sparkle toward the cottage. 🏡"
      : "A little sparkle is pointing toward your treasure. 🌟";
  }
}

function renderFairyMaze() {
  if (!fairyMazeBoard) return;

  fairyMazeBoard.replaceChildren();
  fairyMazeBoard.dataset.level = currentFairyMazeLevel + 1;

  const map = fairyMazeMap;

  fairyMazeBoard.style.setProperty(
    "--maze-columns",
    map[0].length
  );

  map.forEach((row, rowIndex) => {
    [...row].forEach((cell, colIndex) => {
      const tile = document.createElement("div");
      tile.classList.add("maze-cell");

      if (cell === "#") {
        tile.classList.add("maze-wall");
      } else {
        tile.classList.add("maze-path");
      }

      tile.setAttribute("role", "gridcell");
      tile.setAttribute("aria-label", cell === "#" ? "Hedge wall" : "Garden path");

      if (
        rowIndex === fairyMazePlayer.row &&
        colIndex === fairyMazePlayer.col
      ) {
        tile.classList.add("maze-player");
        tile.textContent = "🧚";
        tile.setAttribute("aria-label", "Your fairy");
      } else if (cell === "E") {
        tile.classList.add("maze-exit");
        tile.textContent = "🏡";
        tile.setAttribute("aria-label", "Cottage exit");
      } else if (cell === "*" && !fairyMazeCollected) {
        tile.classList.add("maze-collectible");
        tile.textContent = fairyMazeLevels[currentFairyMazeLevel].treasure.icon;
        tile.setAttribute("aria-label", fairyMazeLevels[currentFairyMazeLevel].treasure.title);
      } else {
        const discovery = fairyMazeDiscoveries[currentFairyMazeLevel]?.find(item =>
          item.row === rowIndex && item.col === colIndex &&
          !fairyMazeFoundDiscoveries.has(item.id)
        );
        if (discovery) {
          tile.classList.add("maze-secret");
          tile.textContent = discovery.icon;
          tile.setAttribute("aria-label", "A hidden discovery: " + discovery.title);
        }
      }

      if (fairyMazeHintCell &&
          rowIndex === fairyMazeHintCell.row &&
          colIndex === fairyMazeHintCell.col) {
        tile.classList.add("maze-hint");
        if (!tile.textContent) tile.textContent = "✧";
        tile.setAttribute("aria-label", "Hint: try this next step");
      }

      fairyMazeBoard.appendChild(tile);
    });
  });
}
function moveFairyMaze(direction) {
  if (!fairyMazeMap.length || !fairyMazeBoard) return;
  if (fairyMazeMessage && !fairyMazeMessage.hidden) return;

  const moves = {
    up: [-1, 0],
    down: [1, 0],
    left: [0, -1],
    right: [0, 1]
  };

  const [rowChange, colChange] = moves[direction] || [0, 0];

  const nextRow = fairyMazePlayer.row + rowChange;
  const nextCol = fairyMazePlayer.col + colChange;

  const nextCell = fairyMazeMap[nextRow]?.[nextCol];

  if (!nextCell || nextCell === "#") return;

  fairyMazePlayer.row = nextRow;
  fairyMazePlayer.col = nextCol;
  fairyMazeMoveCount += 1;
  fairyMazeHintCell = null;
  if (fairyMazeMovesLabel) fairyMazeMovesLabel.textContent = String(fairyMazeMoveCount);
  if (fairyMazeHintText) {
    fairyMazeHintText.textContent = "The sparkle can point you one step in the right direction. No penalties, promise. ♡";
  }

  if (nextCell === "*") {
    fairyMazeCollected = true;
    recordLittleCollectionDiscovery(
      fairyMazeLevels[currentFairyMazeLevel].treasure.id
    );
  }

  const foundDiscovery = fairyMazeDiscoveries[currentFairyMazeLevel]?.find(item =>
    item.row === nextRow && item.col === nextCol &&
    !fairyMazeFoundDiscoveries.has(item.id)
  );
  if (foundDiscovery) fairyMazeFoundDiscoveries.add(foundDiscovery.id);

 renderFairyMaze();
 if (foundDiscovery) revealFairyMazeDiscovery(foundDiscovery);

if (nextCell === "*") {
  const fairyTile = fairyMazeBoard.querySelector(".maze-player");

  if (fairyTile) {
    fairyTile.classList.add("maze-collecting");
  }
}

checkFairyMazeCompletion();

  if (fairyMazeProgress) {
  const collectibleNames = ["Enchanted flower", "Glowing mushroom", "Sanctuary key"];

  fairyMazeProgress.textContent = fairyMazeCollected
    ? `${collectibleNames[currentFairyMazeLevel]} collected! ♡`
    : `Find the ${collectibleNames[currentFairyMazeLevel].toLowerCase()} ✧`;
}
}
function loadFairyMazeLevel(levelIndex) {
  const level = fairyMazeLevels[levelIndex];
  if (!level || !fairyMazeBoard) return;

  currentFairyMazeLevel = levelIndex;
  fairyMazeMap = level.map.map(row => [...row]);
  fairyMazeCollected = false;
  fairyMazeMoveCount = 0;
  fairyMazeHintCell = null;
  if (fairyMazeMovesLabel) fairyMazeMovesLabel.textContent = "0";
  if (fairyMazeHintText) {
    fairyMazeHintText.textContent = "The sparkle can point you one step in the right direction. No penalties, promise. ♡";
  }

  const startRow = fairyMazeMap.findIndex(row => row.includes("S"));
  const startCol = fairyMazeMap[startRow].indexOf("S");

  fairyMazePlayer = {
    row: startRow,
    col: startCol
  };

  fairyMazeMap[startRow][startCol] = ".";

  if (fairyMazeLevelLabel) {
    fairyMazeLevelLabel.textContent =
      `Level ${levelIndex + 1}: ${level.name}`;
  }

  if (fairyMazeProgress) {
    fairyMazeProgress.textContent = "Find the way home ✧";
  }

  if (fairyMazeMessage) {
    fairyMazeMessage.hidden = true;
  }

  renderFairyMaze();
  fairyMazeBoard.classList.remove("maze-level-arrival");

void fairyMazeBoard.offsetWidth;

fairyMazeBoard.classList.add("maze-level-arrival");
}
function checkFairyMazeCompletion() {
  const currentCell = fairyMazeMap[fairyMazePlayer.row]?.[fairyMazePlayer.col];

  if (currentCell !== "E") return;

  if (!fairyMazeCollected) {
    if (fairyMazeProgress) {
      fairyMazeProgress.textContent = "Find the magical star first! ✨";
    }
    return;
  }

  if (fairyMazeMessage) {
    fairyMazeMessage.hidden = false;
  }

  const completionMessages = [
  {
    title: "A Blooming Beginning 🌸",
    text: "The little fairy found the enchanted flower and made it through the Whispering Garden. But her journey isn't over yet. ♡"
  },
  {
    title: "Through the Forgotten Woods 🍄",
    text: "With the glowing mushroom lighting her way, the little fairy made it through the woods. Her home is closer now. ✨"
  },
  {
    title: "The Lost Sanctuary ♡",
    text: "The little fairy found the sanctuary key and finally reached her hidden home. A little message has been waiting just for you."
  }
];

const completedLevel = completionMessages[currentFairyMazeLevel];

if (fairyMazeMessageTitle && fairyMazeMessageText) {
  fairyMazeMessageTitle.textContent = completedLevel.title;
  fairyMazeMessageText.textContent = completedLevel.text;
}

  if (fairyMazeContinue) {
    fairyMazeContinue.textContent =
      currentFairyMazeLevel === 2
        ? "Discover your message ♡"
        : "Next adventure →";
  }
}
const fairyMazeControls = {
  mazeUp: "up",
  mazeDown: "down",
  mazeLeft: "left",
  mazeRight: "right"
};

fairyMazeHintButton?.addEventListener("click", showFairyMazeHint);
fairyMazeRestartButton?.addEventListener("click", () => loadFairyMazeLevel(currentFairyMazeLevel));

Object.entries(fairyMazeControls).forEach(([buttonId, direction]) => {
  const button = document.getElementById(buttonId);

  if (button) {
    button.addEventListener("click", () => {
      moveFairyMaze(direction);
    });
  }
});

document.addEventListener("keydown", (event) => {
  if (!fairyMazeRoom || fairyMazeRoom.hidden) return;
  if (event.target?.closest?.("#mazeMemoryKeeperEncounter")) return;

  const keyDirections = {
    ArrowUp: "up",
    ArrowDown: "down",
    ArrowLeft: "left",
    ArrowRight: "right"
  };

  const direction = keyDirections[event.key];

  if (direction) {
    event.preventDefault();
    moveFairyMaze(direction);
  }
});
if (fairyMazeContinue) {
  fairyMazeContinue.addEventListener("click", () => {
    if (currentFairyMazeLevel < fairyMazeLevels.length - 1) {
      loadFairyMazeLevel(currentFairyMazeLevel + 1);
    } else {
      if (fairyMazeMessage) {
  fairyMazeMessage.hidden = true;
}

if (fairyMazeLetter) {
  fairyMazeLetter.hidden = false;
}
    }
  });
}
// START THE LOST FAIRY'S MAZE
loadFairyMazeLevel(0);
// OPEN THE LOST FAIRY'S SECRET LETTER

const openFairyMazeLetter = document.getElementById("openFairyMazeLetter");
const fairyMazeLetter = document.getElementById("fairyMazeLetter");
const fairyMazeLetterContent = document.getElementById("fairyMazeLetterContent");

if (openFairyMazeLetter && fairyMazeLetterContent) {
  openFairyMazeLetter.addEventListener("click", () => {
    const isClosed = fairyMazeLetterContent.hidden;

    fairyMazeLetterContent.hidden = !isClosed;
    if (fairyMazeLetter) {
  fairyMazeLetter.classList.toggle("is-open", isClosed);
}

    openFairyMazeLetter.textContent = isClosed
      ? "Close your letter ✧"
      : "Open your letter 💌";
  });
}
// THE STARLIGHT OBSERVATORY - CONSTELLATION MESSAGES

const constellationMessages = {
  moon: {
    symbol: "☾",
    title: "The Moon",
    text: "Even on the quietest nights, you deserve warmth, comfort, and a place where you can simply be yourself. ♡"
  },
  star: {
    symbol: "✧",
    title: "The Guiding Star",
    text: "You don't have to have everything figured out. Take your time, follow your own light, and trust your little steps."
  },
   heart: {
    symbol: "♡",
    title: "The Heart",
    text: "Some feelings are difficult to put into words, but that doesn't make them any less real. You are appreciated more than you know. ♡"
  },
  sagittarius: {
    symbol: "♐",
    title: "The Archer's Star",
    text: "Born beneath the sign of the Archer, may you always have the courage to explore, the freedom to choose your own path, and the hope to follow every dream written among the stars. ♡"
  }
};

document.querySelectorAll(".constellation-card").forEach((card) => {
  card.addEventListener("click", () => {
    const constellation = constellationMessages[card.dataset.constellation];

    if (!constellation) return;

    document.getElementById("observatorySymbol").textContent = constellation.symbol;
document.getElementById("observatoryTitle").textContent = constellation.title;
document.getElementById("observatoryText").textContent = constellation.text;

document.getElementById("observatoryMessage").hidden = false;
  });
});
// CLOSE OBSERVATORY CONSTELLATION POPUP

const closeObservatoryMessage = document.getElementById("closeObservatoryMessage");
const observatoryMessage = document.getElementById("observatoryMessage");

if (closeObservatoryMessage && observatoryMessage) {
  closeObservatoryMessage.addEventListener("click", () => {
    observatoryMessage.hidden = true;
  });
}
// SAGITTARIUS ARCHER'S STAR BLESSINGS

const archerStarMessages = {
  adventure: {
    title: "Adventure",
    text: "May you never lose that part of yourself na curious sa mundo. There's still so much waiting for you to explore, and I hope you get to experience all the little and big adventures you've been dreaming of. ♡"
  },
  freedom: {
    title: "Freedom",
    text: "Always remember na you are allowed to choose your own path, take your time, and live life at your own pace. You don't have to fit into anyone else's expectations. ♡"
  },
  courage: {
    title: "Courage",
    text: "I hope you always find the courage to face whatever comes your way, even on days when things feel a little too heavy. And don't forget, you don't always have to be strong. ♡"
  },
  hope: {
    title: "Hope",
    text: "No matter how uncertain tomorrow may seem, I hope you never run out of reasons to look forward to something good. Better days and beautiful little surprises are still waiting for you. ♡"
  },
};

function renderLittleCollectionArcherStars() {
  const items = document.getElementById("littleCollectionArcherStarsItems");
  if (!items) return;

  items.replaceChildren();
  let hasDiscoveredStars = false;

  Object.entries(archerStarMessages).forEach(([starName, blessing]) => {
    if (!littleCollectionDiscoveryIds.has(`archer:${starName}`)) return;

    hasDiscoveredStars = true;

    const card = document.createElement("article");
    card.className = "little-collection-card";

    const illustration = document.createElement("span");
    illustration.className = "little-collection-card-illustration";
    const sourceStar = document.querySelector(
      `.archer-star[data-star="${starName}"]`
    );
    illustration.textContent = sourceStar
      ? sourceStar.textContent.trim()
      : "✦";

    const title = document.createElement("span");
    title.className = "little-collection-card-title";
    title.textContent = blessing.title;

    const note = document.createElement("span");
    note.className = "little-collection-card-note";
    note.textContent = blessing.text;

    card.append(illustration, title, note);
    items.appendChild(card);
  });

  if (!hasDiscoveredStars) {
    const emptyMessage = document.createElement("div");
    emptyMessage.className = "little-collection-card-note";
    emptyMessage.textContent =
      "No stars discovered just yet. Archer's sky is waiting for you ♡";
    items.appendChild(emptyMessage);
  }
}

// TRACK DISCOVERED STARS

const discoveredArcherStars = new Set();
let archerBirthdayStarRequestPending = false;

function showArcherBirthdayStarUnavailable() {
  const title = document.getElementById("archerStarTitle");
  const text = document.getElementById("archerStarText");
  const message = document.getElementById("archerStarMessage");
  if (title) title.textContent = "A Little Longer";
  if (text) text.textContent = "This star is still waiting for its special night. ✨";
  if (message) message.hidden = false;
}

const starConnections = [
  ["adventure", "freedom"],
  ["freedom", "courage"],
  ["courage", "hope"],
  ["hope", "birthday"]
];

function renderArcherConstellationPortrait() {
  const portrait = document.getElementById("archerConstellationPortrait");
  const canvas = document.getElementById("archerPortraitStars");
  if (!portrait || !canvas) return;
  const discovered = [...discoveredArcherStars];
  if (discovered.length < 3) {
    portrait.hidden = true;
    return;
  }
  const symbols = { adventure: "✦", freedom: "✧", courage: "✦", hope: "✧", birthday: "✦" };
  canvas.replaceChildren();
  discovered.forEach((name, index) => {
    const star = document.createElement("span");
    star.className = "portrait-star";
    star.textContent = symbols[name] || "✦";
    star.style.setProperty("--star-index", String(index));
    canvas.appendChild(star);
  });
  portrait.hidden = false;
}

document.querySelectorAll(".archer-star").forEach((star) => {
  star.addEventListener("click", () => {
    if (star.dataset.star === "birthday" && !archerStarMessages.birthday) {
      if (archerBirthdayStarRequestPending) return;
      archerBirthdayStarRequestPending = true;
      void checkBirthdayAccess().then((approved) => {
        if (approved) star.click();
        else showArcherBirthdayStarUnavailable();
      }).finally(() => {
        archerBirthdayStarRequestPending = false;
      });
      return;
    }
    const blessing = archerStarMessages[star.dataset.star];

    if (!blessing) return;

    recordLittleCollectionDiscovery(`archer:${star.dataset.star}`);
    discoveredArcherStars.add(star.dataset.star);
    syncArcherStarMap();

    document.getElementById("archerStarTitle").textContent = blessing.title;
    document.getElementById("archerStarText").textContent = blessing.text;
    document.getElementById("archerStarMessage").hidden = false;

    document.getElementById("archerStarProgress").textContent =
      `Stars discovered: ${discoveredArcherStars.size} / 5 ✦`;

    star.classList.add("discovered");
    renderArcherConstellationPortrait();

    // REVEAL LINES WHEN BOTH CONNECTING STARS ARE DISCOVERED

    starConnections.forEach((connection, index) => {
      const bothDiscovered = connection.every((name) =>
        discoveredArcherStars.has(name)
      );

      if (bothDiscovered) {
        document.querySelectorAll(".archer-line")[index]
          .classList.add("revealed");
      }
    });

    // REVEAL COMPLETION MESSAGE

    if (discoveredArcherStars.size === 5) {
      document.getElementById("archerStarCompletion").hidden = false;
    }
  });
});

function syncArcherStarMap() {
  document.querySelectorAll(".archer-star").forEach((star) => {
    const found = discoveredArcherStars.has(star.dataset.star);
    star.classList.toggle("discovered", found);
    star.setAttribute("aria-pressed", String(found));
  });

  document.querySelectorAll(".archer-line").forEach((line, index) => {
    const connection = starConnections[index] || [];
    line.classList.toggle(
      "revealed",
      connection.length === 2 && connection.every((name) => discoveredArcherStars.has(name))
    );
  });

  const progress = document.getElementById("archerStarProgress");
  if (progress) progress.textContent = `Stars discovered: ${discoveredArcherStars.size} / 5 ✦`;
  const completion = document.getElementById("archerStarCompletion");
  if (completion) completion.hidden = discoveredArcherStars.size < 5;
  renderArcherConstellationPortrait();
}

// Restore discoveries from the existing Little Collection Book.
// No new storage key is created, and previously found stars stay found after refresh.
Object.keys(archerStarMessages).forEach((name) => {
  if (littleCollectionDiscoveryIds.has(`archer:${name}`)) discoveredArcherStars.add(name);
});
syncArcherStarMap();

// END STAR DISCOVERY TRACKER

// END SAGITTARIUS ARCHER'S STAR BLESSINGS
showGuideSpread();

// THE LITTLE COLLECTION BOOK - OPEN AND CLOSE
const littleCollectionBookToggle = document.getElementById("littleCollectionBookToggle");
const littleCollectionBookPanel = document.getElementById("littleCollectionBookPanel");
const closeLittleCollectionBook = document.getElementById("closeLittleCollectionBook");

if (littleCollectionBookToggle && littleCollectionBookPanel) {
  littleCollectionBookToggle.addEventListener("click", () => {
    littleCollectionBookPanel.hidden = false;
    renderLittleCollectionFlowers();
    renderLittleCollectionFireflyWishes();
    renderLittleCollectionMazeTreasures();
    renderLittleCollectionArcherStars();
    renderLittleCollectionYourWishes();
    littleCollectionBookToggle.setAttribute("aria-expanded", "true");
    littleCollectionBookPanel.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  });
}

if (closeLittleCollectionBook && littleCollectionBookPanel) {
  closeLittleCollectionBook.addEventListener("click", () => {
    littleCollectionBookPanel.hidden = true;

    if (littleCollectionBookToggle) {
      littleCollectionBookToggle.setAttribute("aria-expanded", "false");
      littleCollectionBookToggle.focus();
    }
  });
}


/* SECRET GARDEN RADIO: LITTLE DJ NOTES + MEMORY BROADCAST */
(() => {
  const tuneButton = document.getElementById("radioTuneButton");
  const djNote = document.getElementById("radioDjNote");
  const memoryText = document.getElementById("radioMemoryText");
  const stardustButton = document.getElementById("radioStardustButton");
  const surpriseMessage = document.getElementById("radioSurpriseMessage");
  const surpriseText = document.getElementById("radioSurpriseText");
  const frequencyButton = document.getElementById("radioFrequencyButton");
  const secretFrequency = document.getElementById("radioSecretFrequency");
  const signalStatus = document.getElementById("radioSignalStatus");
  const radioStation = document.querySelector(".garden-radio");
  if (!tuneButton || !djNote || !memoryText) return;

  function setBroadcastState(state, statusText) {
    if (radioStation) {
      radioStation.classList.remove("is-unexpected", "is-rare", "is-secret");
      if (state) radioStation.classList.add("is-" + state);
    }
    if (signalStatus) signalStatus.textContent = statusText;
  }

  let onAirTimer = null;
  function activateOnAir() {
    if (!radioStation) return;
    radioStation.classList.add("is-on-air");
    if (onAirTimer) clearTimeout(onAirTimer);
    onAirTimer = setTimeout(() => {
      radioStation.classList.remove("is-on-air");
      onAirTimer = null;
    }, 2200);
  }

  function replayReveal(element) {
    if (!element) return;
    element.classList.remove("radio-reveal-again");
    void element.offsetWidth;
    element.classList.add("radio-reveal-again");
  }

  function dismissOtherReveal(except) {
    if (except !== "surprise" && surpriseMessage) {
      surpriseMessage.hidden = true;
      surpriseMessage.classList.remove("is-rare");
    }
    if (except !== "secret" && secretFrequency) {
      secretFrequency.hidden = true;
      if (frequencyButton) {
        frequencyButton.setAttribute("aria-expanded", "false");
        frequencyButton.textContent = "FM  ✧  11:11";
      }
    }
  }

  function resetSurpriseButton() {
    if (stardustButton) stardustButton.textContent = "✦ Open a little surprise";
  }

  const djNotes = [
    "“Breaking news: a tiny dragon has been appointed your personal hype creature. Salary: one biscuit and unlimited compliments.”",
    "“Today's forecast: 80% chance of unexpected magic, 20% chance of needing a snack. Please prepare accordingly.”",
    "“Reminder from your garden DJ: you don't have to be productive to be precious. Existing is already a whole thing.”",
    "“If life gets too loud, lower the volume, find a soft corner, and let the universe wait a minute.”",
    "“This song is sponsored by the Department of Little Joys. Their official advice: romanticize your merienda.”",
    "“To the listener wandering through the garden: may something kind surprise you today. No plot twist required.”"
  ];
  let noteIndex = 0;

  function readKeepsakeCount() {
    const keys = [
      "herSecretGardenLittleCollectionBook",
      "herSecretGardenDragonKeepsakes_v1",
      "herSecretGardenMemoryKeeperNotes",
      "herSecretGardenSomewhereBetween_v1",
      "herSecretGardenCollectedWishes"
    ];
    let total = 0;
    for (const key of keys) {
      try {
        const value = JSON.parse(localStorage.getItem(key) || "null");
        if (Array.isArray(value)) total += value.length;
        else if (value && typeof value === "object") total += Object.keys(value).length;
      } catch (_) {}
    }
    return total;
  }

  function refreshMemoryBroadcast() {
    const count = readKeepsakeCount();
    memoryText.textContent = count
      ? `The garden is holding at least ${count} little keepsake entries from discoveries, wishes, and saved moments. Every one has its own tiny story. ♡`
      : "Some memories are still waiting to be gathered. No hurry; the garden keeps the lights on. ♡";
  }

  const littleGifts = [
    "A pocket-sized blessing: may your next ordinary day contain one ridiculously lovely little surprise. ♡",
    "Official garden announcement: you are someone's favourite plot twist. Please accept this imaginary crown. 👑",
    "A tiny poem, delivered by moon-mail: “Soft heart, bright spark / little star in the dark / wherever you roam / may kindness feel like home.”",
    "Your personal dragon has filed a report: you are 100% precious, 0% available for nonsense (unless it's funny). 🐉",
    "A wish just for you: may your worries grow smaller, your snacks grow bigger, and your happy moments arrive unannounced.",
    "A secret compliment from the flowers: the world is a little more colourful because you are in it. 🌷",
    "You have been awarded one imaginary unlimited hug, three sparkles, and a lifetime supply of main-character lighting. ✨",
    "A little reminder: you don't have to earn rest, kindness, or a soft place to land. They're yours, too."
  ];
  const rareGifts = [
    "✧ RARE BROADCAST ✧ The stars have briefly rearranged themselves to spell: “You are loved in all your wonderfully ordinary and extraordinary ways.”",
    "✧ MOONLIT POSTCARD ✧ Somewhere, a tiny lantern is glowing just for you. It asks for nothing. It simply wants you to know that you matter. ♡"
  ];
  const surpriseBroadcasts = [
    "The garden weather report: scattered sparkles, warm moonlight, and a 99% chance of being an absolute delight.",
    "Attention, lovely listener! The Department of Tiny Miracles has approved an unscheduled dose of happiness. No paperwork required.",
    "A tiny fairy just tripped over a star and accidentally delivered this message: you deserve good things. That is all. Carry on. 🧚",
    "This is your reminder from the midnight frequency: take a breath, unclench your shoulders, and be gentle with yourself."
  ];

  // Original radio-only sound effects. The shared Garden sound toggle controls these.
  function playRadioEffect(kind) {
    if (typeof magicSoundsEnabled === "undefined" || !magicSoundsEnabled) return;
    const audio = getMagicAudio();
    if (!audio) return;
    if (audio.state === "suspended") audio.resume();

    const now = audio.currentTime;
    const notes = {
      tune: [523.25, 659.25, 783.99],
      sparkle: [783.99, 987.77, 1174.66],
      rare: [523.25, 659.25, 783.99, 1046.5, 1318.51],
      secret: [659.25, 880, 1174.66]
    };
    const sequence = notes[kind] || notes.sparkle;

    if (kind === "tune") {
      const length = Math.floor(audio.sampleRate * 0.22);
      const buffer = audio.createBuffer(1, length, audio.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / length);
      const staticSound = audio.createBufferSource();
      const filter = audio.createBiquadFilter();
      const staticGain = audio.createGain();
      staticSound.buffer = buffer;
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(1700, now);
      filter.frequency.exponentialRampToValueAtTime(420, now + 0.22);
      filter.Q.value = 0.7;
      staticGain.gain.setValueAtTime(0.0001, now);
      staticGain.gain.exponentialRampToValueAtTime(0.035, now + 0.035);
      staticGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.23);
      staticSound.connect(filter);
      filter.connect(staticGain);
      staticGain.connect(audio.destination);
      staticSound.start(now);
      staticSound.stop(now + 0.24);
    }

    sequence.forEach((frequency, index) => {
      const start = now + (kind === "rare" ? index * 0.105 : index * 0.085) + (kind === "tune" ? 0.18 : 0);
      const oscillator = audio.createOscillator();
      const gain = audio.createGain();
      oscillator.type = kind === "rare" ? "sine" : "triangle";
      oscillator.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(kind === "rare" ? 0.045 : 0.035, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + (kind === "rare" ? 0.72 : 0.48));
      oscillator.connect(gain);
      gain.connect(audio.destination);
      oscillator.start(start);
      oscillator.stop(start + (kind === "rare" ? 0.75 : 0.5));
    });
  }

  tuneButton.addEventListener("click", () => {
    activateOnAir();
    dismissOtherReveal(null);
    resetSurpriseButton();
    setBroadcastState(null, "● SIGNAL CLEAR · LITTLE NOTES AHEAD");
    playRadioEffect("tune");
    djNote.textContent = djNotes[noteIndex];
    noteIndex = (noteIndex + 1) % djNotes.length;

    if (Math.random() < 0.24) {
      const message = surpriseBroadcasts[Math.floor(Math.random() * surpriseBroadcasts.length)];
      djNote.textContent = "✧ UNEXPECTED BROADCAST ✧ " + message;
      if (surpriseMessage && surpriseText) {
        playRadioEffect("sparkle");
        surpriseText.textContent = message;
        surpriseMessage.hidden = false;
        surpriseMessage.classList.remove("is-rare");
        dismissOtherReveal("surprise");
        replayReveal(surpriseMessage);
      }
      setBroadcastState("unexpected", "✧ UNSCHEDULED BROADCAST · YOU FOUND IT");
    }
    refreshMemoryBroadcast();
  });

  if (stardustButton && surpriseMessage && surpriseText) {
    stardustButton.addEventListener("click", () => {
      activateOnAir();
      dismissOtherReveal("surprise");
      const isRare = Math.random() < 0.12;
      const gifts = isRare ? rareGifts : littleGifts;
      surpriseText.textContent = gifts[Math.floor(Math.random() * gifts.length)];
      playRadioEffect(isRare ? "rare" : "sparkle");
      surpriseMessage.hidden = false;
      surpriseMessage.classList.toggle("is-rare", isRare);
      stardustButton.textContent = isRare ? "✧ A rare little wonder! ✧" : "✦ Another little surprise";
      setBroadcastState(isRare ? "rare" : null, isRare ? "✦ RARE STARDUST FOUND · GOLDEN FREQUENCY" : "✧ LITTLE GIFT DELIVERED · MORE STARDUST?");
      replayReveal(surpriseMessage);
    });
  }

  if (frequencyButton && secretFrequency) {
    frequencyButton.addEventListener("click", () => {
      const opening = secretFrequency.hidden;
      if (opening) {
        activateOnAir();
        dismissOtherReveal("secret");
        resetSurpriseButton();
        playRadioEffect("secret");
        secretFrequency.hidden = false;
        setBroadcastState("secret", "☾ 11:11 SIGNAL LOCKED · A SECRET FOUND");
        replayReveal(secretFrequency);
      } else {
        secretFrequency.hidden = true;
        setBroadcastState(null, "● SIGNAL CLEAR · LITTLE NOTES AHEAD");
      }
      frequencyButton.setAttribute("aria-expanded", String(opening));
      frequencyButton.textContent = opening ? "FM  ✧  SECRET FOUND" : "FM  ✧  11:11";
    });
  }

  refreshMemoryBroadcast();
})();


/* SITE-WIDE WANDERERS — firefly, message bottle, and tiny garden dragon */
(() => {
  if (window.__hsgWanderersInstalled) return;
  window.__hsgWanderersInstalled = true;
  const STORAGE_KEY = "herSecretGardenWanderers_v1";
  const notes = [
    "A tiny reminder from the garden: you are allowed to take the scenic route. ♡",
    "A firefly told me a secret. It says your laugh would make an excellent constellation.",
    "Official dragon report: the snacks are missing. The dragon is not answering questions. 🐉",
    "Somewhere, a little flower is having its very first bloom. It wanted you to know.",
    "Tiny quest: stretch your shoulders, take a sip of water, and accept this imaginary cookie. 🍪",
    "The moon asked me to tell you that even the quiet days belong in a lovely story.",
    "A very small dragon has decided that you look like someone who deserves extra sparkles.",
    "Psst. The garden has no deadlines. You can wander, pause, or leave a little wonder for later."
  ];
  const bottleMessages = [
    "A note from Somewhere: You don't have to turn every little moment into something productive. Some moments can simply be yours. ♡",
    "Dragon Department memo: chocolate crumbs are not evidence. They are a lifestyle.",
    "If today feels a little tangled, you can leave the knot here for a while. No rush.",
    "A tiny forecast: a 73% chance of finding something cute, and a 100% chance that the garden is happy you wandered in.",
    "Somewhere between the stars, a little light is cheering for you. Very quietly. It has tiny manners.",
    "Reminder from the firefly post office: being a work in progress is still being wonderful."
  ];
  const dragonReactions = [
    "Mrrp! The dragon accepts your affection and offers one (1) imaginary cookie.",
    "The tiny dragon rolls over. This is apparently a very serious sign of trust.",
    "A happy sneeze! Three little stars and one suspicious chocolate crumb appear.",
    "The dragon has chosen your lap as its official cloud. Please do not disturb the cloud.",
    "It gives your finger a gentle boop, then pretends that was not affectionate."
  ];
  function readState() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return { found: Array.isArray(value.found) ? value.found.slice(-40) : [], dragonPats: Number.isFinite(value.dragonPats) ? value.dragonPats : 0 };
    } catch (_) { return { found: [], dragonPats: 0 }; }
  }
  let state = readState();
  function saveState() { try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (_) {} }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function remember(kind, message) {
    state.found.push({ kind, message, at: Date.now() });
    state.found = state.found.slice(-40);
    saveState();
  }
  const host = document.createElement("aside");
  host.className = "hsg-wanderers";
  host.setAttribute("aria-label", "Little garden visitors");
  host.innerHTML = [
    '<button class="hsg-wanderer-peek" type="button" aria-label="A little garden visitor has appeared" aria-expanded="false">',
    '<span class="hsg-wanderer-sparkles" aria-hidden="true">✧</span><span class="hsg-wanderer-face" aria-hidden="true">✨</span><span class="hsg-wanderer-ping" aria-hidden="true"></span></button>',
    '<section class="hsg-wanderer-card" hidden aria-label="A little garden surprise">',
    '<button class="hsg-wanderer-close" type="button" aria-label="Close surprise">×</button>',
    '<p class="hsg-wanderer-kicker">A LITTLE VISITOR</p><h3 class="hsg-wanderer-title">A tiny hello!</h3><p class="hsg-wanderer-copy"></p>',
    '<div class="hsg-wanderer-actions"><button class="hsg-wanderer-action" type="button">Say hello</button><button class="hsg-wanderer-collection" type="button">Little keepsakes ♡</button></div>',
    '<div class="hsg-wanderer-archive" hidden></div></section>'
  ].join("");
  document.body.appendChild(host);
  const peek = host.querySelector(".hsg-wanderer-peek");
  peek.hidden = true;
  const face = host.querySelector(".hsg-wanderer-face");
  const card = host.querySelector(".hsg-wanderer-card");
  const title = host.querySelector(".hsg-wanderer-title");
  const copy = host.querySelector(".hsg-wanderer-copy");
  const action = host.querySelector(".hsg-wanderer-action");
  const close = host.querySelector(".hsg-wanderer-close");
  const collection = host.querySelector(".hsg-wanderer-collection");
  const archive = host.querySelector(".hsg-wanderer-archive");
  const visitors = [
    { id: "firefly", icon: "✨", title: "The Wandering Firefly", teaser: "Psst... a little light found you.", action: "Follow the glow" },
    { id: "bottle", icon: "💌", title: "A Message from Somewhere", teaser: "A tiny message floated all the way here.", action: "Open the little letter" },
    { id: "dragon", icon: "🐲", title: "The Sleepy Garden Dragon", teaser: "A tiny dragon has wandered over. It looks very boopable.", action: "Give a gentle boop" }
  ];
  let current = null, stage = "hello", activeMessage = "", scheduleHandle = null, active = false;
  function gardenIsOpen() {
    const entrance = document.getElementById("entrance"), loading = document.getElementById("gardenLoading");
    if (entrance && !entrance.hidden) return false;
    if (loading && !loading.hidden) return false;
    return true;
  }
  function closeCard() {
    card.hidden = true; archive.hidden = true;
    peek.setAttribute("aria-expanded", "false"); host.classList.remove("is-open");
  }
  function scheduleNext(delay) {
    window.clearTimeout(scheduleHandle);
    scheduleHandle = window.setTimeout(() => {
      if (card.hidden) showVisitor(); else scheduleNext(22000);
    }, delay || (52000 + Math.floor(Math.random() * 52000)));
  }
  function showVisitor() {
    if (!gardenIsOpen() || document.visibilityState === "hidden") { scheduleNext(18000); return; }
    current = pick(visitors); stage = "hello"; activeMessage = "";
    host.dataset.visitor = current.id; face.textContent = current.icon;
    title.textContent = current.title; copy.textContent = current.teaser;
    action.textContent = current.action; action.disabled = false;
    archive.hidden = true; card.hidden = true; peek.hidden = false;
    peek.setAttribute("aria-label", current.title + " has appeared. Tap to interact.");
    host.classList.add("is-arriving");
    window.setTimeout(() => host.classList.remove("is-arriving"), 850);
  }
  function openCard() {
    card.hidden = false; peek.setAttribute("aria-expanded", "true"); host.classList.add("is-open");
  }
  function start() { if (!active) { active = true; scheduleNext(13000); } }
  peek.addEventListener("click", openCard);
  close.addEventListener("click", () => {
    closeCard(); peek.hidden = true;
    scheduleNext(36000 + Math.floor(Math.random() * 36000));
  });
  action.addEventListener("click", () => {
    if (!current) return;
    if (current.id === "dragon") {
      state.dragonPats += 1; saveState();
      title.textContent = state.dragonPats % 4 === 0 ? "The dragon's favourite human!" : "Boop received!";
      copy.textContent = pick(dragonReactions) + " (Boops: " + state.dragonPats + ")";
      action.textContent = "Give another gentle boop";
      return;
    }
    if (stage === "hello") {
      activeMessage = current.id === "firefly" ? pick(notes) : pick(bottleMessages);
      title.textContent = current.id === "firefly" ? "You caught a little glow!" : "A letter just for this moment";
      copy.textContent = current.id === "firefly" ? "The firefly does a tiny loop-de-loop and leaves a note: " + activeMessage : activeMessage;
      action.textContent = current.id === "firefly" ? "Keep this tiny note" : "Keep this message";
      stage = "keep";
      return;
    }
    if (stage === "keep") {
      remember(current.id === "firefly" ? "Firefly" : "Message", activeMessage);
      copy.textContent = "Tucked safely into your little keepsakes. Come back whenever you like. ♡";
      action.textContent = "Kept with care ♡"; action.disabled = true; stage = "saved";
    }
  });
  collection.addEventListener("click", () => {
    archive.replaceChildren();
    const heading = document.createElement("p");
    heading.className = "hsg-wanderer-archive-heading";
    heading.textContent = "Little things the garden saved ♡";
    archive.appendChild(heading);
    if (!state.found.length && !state.dragonPats) {
      const empty = document.createElement("p");
      empty.textContent = "Your keepsake pouch is waiting for its first little wonder.";
      archive.appendChild(empty);
    }
    state.found.slice().reverse().forEach(item => {
      const entry = document.createElement("p");
      entry.className = "hsg-wanderer-archive-entry";
      entry.textContent = (item.kind === "Firefly" ? "✨ " : "💌 ") + item.message;
      archive.appendChild(entry);
    });
    if (state.dragonPats) {
      const dragon = document.createElement("p");
      dragon.className = "hsg-wanderer-archive-entry";
      dragon.textContent = "🐲 The little dragon has received " + state.dragonPats + " gentle boops.";
      archive.appendChild(dragon);
    }
    archive.hidden = false;
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible" && !current && active) scheduleNext(18000);
  });
  start();
})();
