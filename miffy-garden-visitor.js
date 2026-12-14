/* Miffy's little note-button cameo. Kept separate from the main garden script. */
(() => {
  const init = () => {
    const visitor = document.getElementById("miffyGardenVisitor");
    const message = document.getElementById("miffyGardenVisitorMessage");
    const bunny = document.getElementById("miffyGardenVisitorButton");
    if (!visitor || !message || !bunny || visitor.dataset.noteAnchorReady === "yes") return;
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
    const today = new Date();
    const key = [today.getFullYear(), String(today.getMonth()+1).padStart(2,"0"), String(today.getDate()).padStart(2,"0")].join("-");
    let index = Math.floor(new Date(today.getFullYear(),today.getMonth(),today.getDate()).getTime()/86400000) % notes.length;
    try {
      const saved = JSON.parse(localStorage.getItem("miffyGardenDailyNoteV1") || "null");
      if (saved && saved.date === key && Number.isInteger(saved.index)) index = saved.index % notes.length;
      else localStorage.setItem("miffyGardenDailyNoteV1", JSON.stringify({date:key,index}));
    } catch (_) {}
    message.textContent = notes[index];
    bunny.setAttribute("aria-label","Miffy is here with today's little note");
    bunny.innerHTML = `
      <svg class="miffy-note-sticker" viewBox="0 0 160 180" aria-hidden="true" focusable="false">
        <ellipse cx="80" cy="165" rx="43" ry="7" fill="#8d6da2" opacity=".16"/>
        <path d="M54 76 C43 49 43 12 56 8 C69 4 75 43 75 72Z" fill="#fff" stroke="#d8cbdc" stroke-width="2.5"/>
        <path d="M57 62 C51 39 52 19 57 16 C63 17 66 43 67 63Z" fill="#f4bfd6"/>
        <path d="M87 72 C87 43 91 7 105 8 C119 10 116 49 105 77Z" fill="#fff" stroke="#d8cbdc" stroke-width="2.5"/>
        <path d="M96 63 C98 39 102 18 107 16 C112 21 109 46 103 65Z" fill="#f4bfd6"/>
        <ellipse cx="80" cy="126" rx="43" ry="42" fill="#fff" stroke="#d8cbdc" stroke-width="2.5"/>
        <ellipse cx="80" cy="143" rx="24" ry="22" fill="#fff7fb"/>
        <ellipse cx="64" cy="121" rx="3.2" ry="4.2" fill="#403448"/>
        <ellipse cx="96" cy="121" rx="3.2" ry="4.2" fill="#403448"/>
        <path d="M80 129 l-4 4 4 4 4-4Z" fill="#e99ab9"/>
        <path d="M80 137 l-5 5 m5-5 5 5" fill="none" stroke="#554253" stroke-width="2.4" stroke-linecap="round"/>
        <ellipse cx="53" cy="134" rx="7" ry="4.5" fill="#f5b7cf" opacity=".75"/>
        <ellipse cx="107" cy="134" rx="7" ry="4.5" fill="#f5b7cf" opacity=".75"/>
        <path d="M43 151 C30 148 27 159 35 164 C43 168 53 162 56 155 M117 151 C130 148 133 159 125 164 C117 168 107 162 104 155" fill="#fff" stroke="#d8cbdc" stroke-width="2.5" stroke-linecap="round"/>
        <path d="M75 88 C61 77 54 91 66 99 L80 106 L94 99 C106 91 99 77 85 88 L80 93Z" fill="#f4a9c8" stroke="#d77fa8" stroke-width="2"/>
        <circle cx="80" cy="96" r="4" fill="#ffe7f1" stroke="#d77fa8" stroke-width="1.5"/>
        <path d="M57 159 Q80 170 103 159" fill="none" stroke="#eadfea" stroke-width="2"/>
      </svg>`;


    const visible = el => {
      if (!el || el.hidden || getComputedStyle(el).display === "none") return false;
      const rect = el.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0;
    };
    const destinationScreens = () => [...document.querySelectorAll(".destination-screen")].filter(visible);
    const activeScene = () => {
      const welcome = document.getElementById("welcome");
      if (visible(welcome)) return welcome;
      return destinationScreens().slice(-1)[0] || null;
    };
    const hash = value => [...String(value)].reduce((n,ch) => ((n * 31) + ch.charCodeAt(0)) >>> 0, 7);
    const position = () => {
      const scene = activeScene();
      if (!scene || document.hidden || visible(document.getElementById("entrance")) ||
          visible(document.getElementById("gardenLoading")) || visible(document.getElementById("gardenOutro")) ||
          visible(document.getElementById("gardenGoodnight"))) {
        visitor.hidden = true;
        visitor.setAttribute("aria-hidden","true");
        return;
      }
      const sceneId = scene.id || "garden";
      const slot = (hash(sceneId) + index) % 4;
      visitor.classList.add("is-note-button");
      visitor.classList.remove("miffy-spot-top-left","miffy-spot-top-right","miffy-spot-bottom-left","miffy-spot-bottom-right");
      visitor.classList.add(["miffy-spot-top-left","miffy-spot-top-right","miffy-spot-bottom-left","miffy-spot-bottom-right"][slot]);
      visitor.style.left = slot % 2 === 0 ? "10px" : "auto";
      visitor.style.right = slot % 2 === 0 ? "auto" : "10px";
      visitor.style.top = slot < 2 ? "max(82px, calc(env(safe-area-inset-top) + 72px))" : "auto";
      visitor.style.bottom = slot < 2 ? "auto" : "max(16px, calc(env(safe-area-inset-bottom) + 12px))";
      visitor.hidden = false;
      visitor.setAttribute("aria-hidden","false");
    };
    // Reposition only when the layout can actually change. Avoid constant polling
    // and scroll-time layout reads, which are costly on mobile browsers.
    let positionFrame = 0;
    const schedulePosition = () => {
      if (positionFrame) return;
      positionFrame = window.requestAnimationFrame(() => {
        positionFrame = 0;
        position();
      });
    };
    window.addEventListener("resize",schedulePosition,{passive:true});
    document.addEventListener("visibilitychange",schedulePosition);
    const observer = new MutationObserver(schedulePosition);
    [...document.querySelectorAll(".destination-screen"),document.getElementById("welcome"),
      document.getElementById("entrance"),document.getElementById("gardenLoading"),
      document.getElementById("gardenOutro"),document.getElementById("gardenGoodnight")]
      .filter(Boolean).forEach(el => observer.observe(el,{attributes:true,attributeFilter:["hidden","style","class"]}));
    position();
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded",init,{once:true});
  else init();
})();
