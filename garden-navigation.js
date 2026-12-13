/* Reliable garden navigation fallback.
   Capture-phase delegation keeps navigation available even if a destination
   module has its own click handler or leave guard. */
(() => {
  "use strict";

  function hide(node) {
    if (!node) return;
    node.hidden = true;
    node.style.removeProperty("display");
  }

  function show(node, display = "") {
    if (!node) return;
    node.hidden = false;
    node.style.display = display;
  }

  function closeAllScreens() {
    document.querySelectorAll(".destination-screen").forEach(hide);
    hide(document.getElementById("gardenLoading"));
    hide(document.getElementById("entrance"));
  }

  function returnToGarden() {
    try { window.HerSecretGardenArtStudio?.suspend?.(); } catch (_) {}
    closeAllScreens();
    hide(document.getElementById("gardenOutro"));
    hide(document.getElementById("gardenGoodnight"));
    show(document.getElementById("welcome"));
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function leaveGarden() {
    closeAllScreens();
    hide(document.getElementById("welcome"));
    hide(document.getElementById("gardenGoodnight"));
    show(document.getElementById("gardenOutro"), "flex");
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function stayInGarden() {
    hide(document.getElementById("gardenOutro"));
    hide(document.getElementById("gardenGoodnight"));
    closeAllScreens();
    show(document.getElementById("welcome"));
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  function sayGoodnight() {
    hide(document.getElementById("gardenOutro"));
    show(document.getElementById("gardenGoodnight"), "flex");
    window.scrollTo({ top: 0, behavior: "auto" });
  }

  document.addEventListener("click", (event) => {
    const target = event.target instanceof Element ? event.target : null;
    const button = target?.closest(
      ".back-to-garden, #leaveGarden, #stayInGarden, #closeGarden"
    );
    if (!button) return;

    event.preventDefault();
    event.stopImmediatePropagation();

    if (button.matches(".back-to-garden")) returnToGarden();
    else if (button.id === "leaveGarden") leaveGarden();
    else if (button.id === "stayInGarden") stayInGarden();
    else if (button.id === "closeGarden") sayGoodnight();
  }, true);
})();
