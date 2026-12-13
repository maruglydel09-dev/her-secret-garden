/* Miffy's little note-button cameo. Kept separate from the main garden script. */
(() => {
  const init = () => {
    const visitor = document.getElementById("miffyGardenVisitor");
    const message = document.getElementById("miffyGardenVisitorMessage");
    const bunny = document.getElementById("miffyGardenVisitorButton");
    const anchor = document.getElementById("secretKeeperLetterButton");
    if (!visitor || !message || !bunny || !anchor || visitor.dataset.noteAnchorReady === "yes") return;
    visitor.dataset.noteAnchorReady = "yes";
    const notes = [
      "Hi, Mimi. Tiny reminder: you deserve gentle days and little happy surprises. ♡",
      "Breaking news: a very cute human is doing her best. The bunny committee approves. 🐰",
      "If today feels heavy, let's carry just the next little thing. The rest can wait. ☁️",
      "You are not behind in life. This is not a group project with a deadline. 😭",
      "I hope something unexpectedly nice finds you today. Like snacks. Or me. Mostly snacks.",
      "Rest is productive too. Signed, your tiny fluffy productivity consultant.",
      "A cheesy line: are you a star? Because you make this little garden brighter. ✨",
      "If your brain has 37 tabs open, close three and drink water. Love, IT Bunny. 💻",
      "You don't have to be cheerful every second. You can just be, and that's enough. ♡",
      "I asked the flowers what they think of you. They said blooming lovely. 🌷",
      "Sending one pocket-sized hug. No reply required. Just a soft little hug. 🫂",
      "Today's mission: notice one nice thing. Mine is that you exist. Also, cake.",
      "Even GPS says recalculating sometimes. It's okay to find your way slowly. 🗺️",
      "You deserve kindness on ordinary days, not only on days you accomplish things. 💜",
      "If life gets confusing, take a breath. Even bunnies pause to wiggle their noses."
    ];
    const extra = [
      "I brought no solutions, only ears, moral support, and a questionable joke. 🐰",
      "If overthinking burned calories, we'd both be professional athletes. 😭",
      "Tiny reminder: unclench your jaw, drop your shoulders, and let the world wait.",
      "You can change your mind, take a break, and start again gently. ♡",
      "I have two moods: tiny adventure and tiny nap. Both are excellent choices."
    ];
    const today = new Date();
    const key = [today.getFullYear(), String(today.getMonth()+1).padStart(2,"0"), String(today.getDate()).padStart(2,"0")].join("-");
    let index = Math.floor(new Date(today.getFullYear(),today.getMonth(),today.getDate()).getTime()/86400000) % notes.length;
    try {
      const saved = JSON.parse(localStorage.getItem("miffyGardenDailyNoteV1") || "null");
      if (saved && saved.date === key && Number.isInteger(saved.index)) index = saved.index % notes.length;
      else localStorage.setItem("miffyGardenDailyNoteV1", JSON.stringify({date:key,index}));
    } catch (_) {}
    message.textContent = notes[index];
    const portrait = document.getElementById("academyDragonPortrait");
    const art = portrait && (portrait.matches("svg") ? portrait : portrait.querySelector("svg"));
    if (art && !bunny.querySelector("svg")) {
      const copy = art.cloneNode(true);
      copy.removeAttribute("aria-labelledby");
      copy.setAttribute("aria-hidden","true");
      copy.querySelectorAll("title,desc").forEach(el => el.remove());
      bunny.appendChild(copy);
    }
    if (!bunny.querySelector("svg")) bunny.textContent = "🐰";

    const visible = el => !!el && !el.hidden && getComputedStyle(el).display !== "none";
    const allowed = () => visible(document.getElementById("welcome")) &&
      !visible(document.getElementById("entrance")) &&
      !visible(document.getElementById("gardenLoading")) &&
      !visible(document.getElementById("gardenOutro")) &&
      !visible(document.getElementById("gardenGoodnight"));
    const position = () => {
      if (!allowed() || document.hidden) {
        visitor.hidden = true;
        visitor.setAttribute("aria-hidden","true");
        return;
      }
      const r = anchor.getBoundingClientRect();
      if (!r.width || !r.height) {
        visitor.hidden = true;
        return;
      }
      visitor.style.left = (r.left + r.width / 2) + "px";
      visitor.style.top = Math.max(8, r.top - 148) + "px";
      visitor.hidden = false;
      visitor.setAttribute("aria-hidden","false");
      visitor.classList.add("is-note-button");
    };
    bunny.addEventListener("click", () => {
      index = (index + 1) % extra.length;
      message.textContent = extra[index];
    });
    window.addEventListener("resize",position,{passive:true});
    window.addEventListener("scroll",position,{passive:true,capture:true});
    document.addEventListener("visibilitychange",position);
    const observer = new MutationObserver(position);
    [document.getElementById("welcome"),document.getElementById("entrance"),document.getElementById("gardenLoading"),
      document.getElementById("gardenOutro"),document.getElementById("gardenGoodnight")]
      .filter(Boolean).forEach(el => observer.observe(el,{attributes:true,attributeFilter:["hidden","style","class"]}));
    position();
    window.setInterval(position,700);
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();
