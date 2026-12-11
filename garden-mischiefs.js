/* THE GARDEN'S LITTLE MISCHIEFS
   Small, optional encounters inside the existing welcome garden.
   This module never changes destination progress or existing keepsakes. */
(() => {
  const welcome = document.getElementById("welcome");
  if (!welcome || welcome.dataset.mischiefsReady === "true") return;
  welcome.dataset.mischiefsReady = "true";

  const STORAGE_KEY = "herSecretGardenMischiefs_v1";
  const events = [
    { id:"intruder", icon:"🐾", title:"A Tiny Intruder!", intro:"Psst. Something very small has been using the garden as its personal playground.", action:"Investigate the pawprints", reveal:"A tiny dragon-mouse has been stealing flower petals to make itself a blanket. It has left one petal behind as rent. Very fair. 🐾" },
    { id:"door", icon:"🚪", title:"The Door That Wasn't There", intro:"There is a little door tucked between two leaves. It definitely wasn't there a moment ago.", action:"Knock three times", reveal:"Knock, knock, knock. A tiny voice answers: “Sorry, this room is currently occupied by one sleepy moonbeam. Please come back after its nap.” The door leaves a warm little star on the doorstep. ✨" },
    { id:"mirror", icon:"🪞", title:"The Mischievous Mirror", intro:"The mirror fogs up, even though the garden air is perfectly clear.", action:"Ask the mirror", reveal:"The mirror says: “I checked the official records. You are legally allowed to be a little dramatic today. In fact, I encourage it.” It then draws a tiny crown in the mist. 👑" },
    { id:"mail", icon:"💌", title:"Special Delivery", intro:"A very tiny envelope has arrived. The handwriting looks suspiciously like a bird's.", action:"Open the envelope", reveal:"“URGENT NOTICE: The garden has voted unanimously to give you one (1) extra imaginary cookie. No paperwork required. Signed, The Extremely Serious Pigeon Committee.” 🕊️" },
    { id:"flower", icon:"🌷", title:"The Gossiping Flower", intro:"One flower keeps leaning toward you. It looks like it has something to say.", action:"Listen closely", reveal:"“Between you and me, the daisy next door has been practicing its royal wave in the pond reflection. It thinks nobody knows. We all know.” 🌼" },
    { id:"firefly", icon:"✨", title:"Follow the Firefly", intro:"A little firefly darts away, pauses, then looks back as if inviting you to follow.", action:"Follow its tiny trail", reveal:"You followed three little lights and found a note tucked beneath a leaf: “Some of the loveliest things are tiny, unexpected, and yours to enjoy.” The firefly does a proud little loop. ✨" }
  ];

  function readState() {
    try {
      const value = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return value && typeof value === "object" ? value : {};
    } catch { return {}; }
  }
  function writeSeen(id) {
    const state = readState();
    const seen = Array.isArray(state.seen) ? state.seen : [];
    if (!seen.includes(id)) seen.push(id);
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({ seen, encounters: seen.length })); } catch {}
  }

  let active = null;
  let timer = null;
  let lastId = "";
  function close() {
    active?.remove();
    active = null;
  }
  function show(eventData) {
    close();
    lastId = eventData.id;
    const root = document.createElement("aside");
    root.className = "garden-mischief";
    root.setAttribute("aria-label", "A little garden surprise");
    root.innerHTML = `
      <button class="garden-mischief-peek" type="button" aria-expanded="true" aria-label="Open garden surprise">
        <span aria-hidden="true">${eventData.icon}</span><i aria-hidden="true">✦</i>
      </button>
      <section class="garden-mischief-note" aria-live="polite">
        <button class="garden-mischief-close" type="button" aria-label="Close surprise">×</button>
        <p class="garden-mischief-kicker">✧ A LITTLE GARDEN MYSTERY ✧</p>
        <h3></h3><p class="garden-mischief-copy"></p>
        <div class="garden-mischief-actions">
          <button class="garden-mischief-reveal" type="button"></button>
        </div>
        <p class="garden-mischief-foot">No task, no timer. Just a tiny surprise. ♡</p>
      </section>`;
    const title = root.querySelector("h3");
    const copy = root.querySelector(".garden-mischief-copy");
    const reveal = root.querySelector(".garden-mischief-reveal");
    title.textContent = eventData.title;
    copy.textContent = eventData.intro;
    reveal.textContent = eventData.action;
    reveal.addEventListener("click", () => {
      copy.textContent = eventData.reveal;
      reveal.textContent = "Keep this little moment ♡";
      reveal.disabled = true;
      root.classList.add("is-revealed");
      writeSeen(eventData.id);
    });
    root.querySelector(".garden-mischief-close").addEventListener("click", close);
    root.querySelector(".garden-mischief-peek").addEventListener("click", () => {
      const note = root.querySelector(".garden-mischief-note");
      const open = note.hidden;
      note.hidden = !open;
      root.querySelector(".garden-mischief-peek").setAttribute("aria-expanded", String(open));
    });
    const note = root.querySelector(".garden-mischief-note");
    note.hidden = false;
    welcome.appendChild(root);
    active = root;
  }

  function maybeSpawn() {
    if (welcome.hidden || document.hidden) return;
    close();
    if (timer) clearTimeout(timer);
    // Not every visit needs a surprise; it should feel stumbled upon, not scheduled.
    if (Math.random() > 0.62) return;
    const state = readState();
    const seen = Array.isArray(state.seen) ? state.seen : [];
    const unseen = events.filter(item => !seen.includes(item.id));
    const pool = unseen.length ? unseen : events;
    const choices = pool.filter(item => item.id !== lastId);
    const selected = (choices.length ? choices : pool)[Math.floor(Math.random() * (choices.length ? choices.length : pool.length))];
    timer = window.setTimeout(() => {
      if (!welcome.hidden) show(selected);
    }, 1600 + Math.floor(Math.random() * 1800));
  }

  const observer = new MutationObserver(() => {
    if (!welcome.hidden) maybeSpawn();
    else close();
  });
  observer.observe(welcome, { attributes:true, attributeFilter:["hidden"] });
  if (!welcome.hidden) maybeSpawn();
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) close();
  });
})();
