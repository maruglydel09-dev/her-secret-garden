(function () {
  "use strict";

  const root = document.getElementById("whisperingQuill");
  const editor = document.getElementById("whispering-quill-editor");
  const toggle = document.getElementById("quill-sticker-box-toggle");
  const panel = document.getElementById("quill-sticker-box-panel");
  const close = document.getElementById("quill-sticker-box-close");
  const tabsHost = document.getElementById("quill-sticker-collection-tabs");
  const previewHost = document.getElementById("quill-sticker-preview-panel");
  const manifest = window.HerSecretGardenWhisperingQuillStickerManifest;

  if (!root || !editor || !toggle || !panel || !close || !tabsHost || !previewHost || !manifest) return;

  let activeIndex = 0;
  let tabs = [];
  let boxDrag = null;
  let dragPreview = null;
  let suppressClick = null;
  let autoScrollFrame = 0;

  // Explicit development opt-in only. No writing, stored records, or persistent logs.
  let debugLog = () => {};
  function initializeDebug() {
    if (new URLSearchParams(window.location.search).get("quillStickerDebug") !== "1") return;
    const safe = (callback) => (...args) => { try { return callback(...args); } catch (_) { /* Diagnostics must never interrupt the app. */ } };
    const lines = [];
    const consolePanel = document.createElement("section");
    consolePanel.id = "quill-sticker-debug";
    consolePanel.setAttribute("aria-label", "Sticker development diagnostics");
    consolePanel.style.cssText = "position:fixed;bottom:12px;right:12px;z-index:2147483647;width:auto;max-width:calc(100vw - 24px);background:#15121e;color:#fff;padding:6px;font:12px/1.4 monospace;box-sizing:border-box;border:1px solid #dac197;border-radius:8px";
    const heading = document.createElement("button");
    heading.type = "button";
    heading.id = "quill-sticker-debug-toggle";
    heading.textContent = "Sticker Debug";
    heading.style.cssText = "display:block;min-height:44px;padding:8px 12px;color:#fff;background:#352644;border:1px solid #dac197;border-radius:6px;font:14px sans-serif;touch-action:manipulation";
    heading.setAttribute("aria-expanded", "false");
    heading.setAttribute("aria-controls", "quill-sticker-debug-log");
    const output = document.createElement("pre");
    output.id = "quill-sticker-debug-log";
    output.hidden = true;
    output.style.cssText = "white-space:pre-wrap;overflow-wrap:anywhere;user-select:text;-webkit-user-select:text;margin:6px 0;max-height:35vh;overflow:auto;width:min(520px, calc(100vw - 50px));font:12px/1.4 monospace;color:#fff;background:#15121e;touch-action:pan-y";
    heading.addEventListener("click", safe(() => {
      output.hidden = !output.hidden;
      heading.setAttribute("aria-expanded", String(!output.hidden));
    }));
    consolePanel.append(heading, output);
    document.body.append(consolePanel);
    const rectData = (element) => {
      if (!element) return null;
      const r = element.getBoundingClientRect();
      return { x: r.x, y: r.y, width: r.width, height: r.height };
    };
    debugLog = safe((stage, detail = {}) => {
      lines.push(JSON.stringify({ ms: Math.round(performance.now()), stage, ...detail }));
      if (lines.length > 100) lines.shift();
      output.textContent = lines.join("\n");
    });
    debugLog("environment", { build: "quill-debug-20261110-b", readyState: document.readyState,
      quillVisible: !root.hidden, userAgent: navigator.userAgent, secureContext: window.isSecureContext,
      randomUUID: typeof window.crypto?.randomUUID, viewport: { width: innerWidth, height: innerHeight } });
    for (const type of ["touchstart", "touchend", "touchcancel", "pointerup", "pointercancel", "gotpointercapture", "lostpointercapture"]) {
      document.addEventListener(type, safe((event) => {
        if (!boxDrag && !root.contains(event.target)) return;
        debugLog(type, { active: boxDrag?.active, kind: boxDrag?.kind, pointerType: event.pointerType,
          pointerId: event.pointerId, cancelable: event.cancelable, target: event.target?.id || event.target?.tagName,
          touches: Array.from(event.changedTouches || []).map(t => ({ id: t.identifier, x: t.clientX, y: t.clientY })) });
      }), { capture: true, passive: true });
    }
    // Arbitrary error messages can contain user text: record only type/location
    // and the specific API hypothesis, never the original message or URL query.
    window.addEventListener("error", safe(event => debugLog("error", {
      name: event.error?.name || "Error", mentionsRandomUUID: /randomUUID/.test(event.message || ""),
      file: event.filename?.split("?")[0].split("/").pop(), line: event.lineno })));
    window.addEventListener("unhandledrejection", safe(event => debugLog("rejection", {
      name: event.reason?.name || "Unknown", mentionsRandomUUID: /randomUUID/.test(String(event.reason?.message || "")) })));
    root.addEventListener("whispering-quill-sticker-dropped", safe(() => {
      const snapshot = safe((stage) => {
        const items = [...root.querySelectorAll("[data-sticker-item]")];
        const last = items[items.length - 1];
        const image = last?.querySelector("img");
        debugLog(stage, { count: items.length, status: document.getElementById("quill-sticker-status")?.textContent,
          paper: rectData(document.getElementById("quill-writing-surface")), item: rectData(last),
          imageLoaded: image ? image.complete && image.naturalWidth > 0 : null,
          display: last ? getComputedStyle(last).display : null });
      });
      snapshot("after-placement-handler");
      requestAnimationFrame(() => snapshot("after-layout"));
      setTimeout(() => snapshot("after-500ms"), 500);
    }));
  }

  function stickerCard(target) {
    return target instanceof Element ? target.closest("button[data-sticker-id]") : null;
  }

  function setPreviewPosition(clientX, clientY) {
    if (!dragPreview) return;
    dragPreview.style.left = `${clientX}px`;
    dragPreview.style.top = `${clientY}px`;
  }

  function scrollContainerFor(element) {
    let parent = element.parentElement;
    while (parent && parent !== document.body && parent !== document.documentElement) {
      const overflow = getComputedStyle(parent).overflowY;
      if (/(auto|scroll)/.test(overflow) && parent.scrollHeight > parent.clientHeight + 1) return parent;
      parent = parent.parentElement;
    }
    return document.scrollingElement || document.documentElement;
  }

  function autoScrollWhileDragging() {
    if (!boxDrag?.active) return;
    const container = boxDrag.scrollContainer;
    const viewport = container === document.scrollingElement || container === document.documentElement;
    const bounds = viewport ? { top: 0, bottom: window.innerHeight } : container.getBoundingClientRect();
    const edge = Math.min(72, (bounds.bottom - bounds.top) / 5);
    if (boxDrag.clientY < bounds.top + edge) container.scrollTop -= 12;
    else if (boxDrag.clientY > bounds.bottom - edge) container.scrollTop += 12;
    autoScrollFrame = requestAnimationFrame(autoScrollWhileDragging);
  }

  function activateDrag(state, clientX, clientY) {
    if (!state || state.active || panel.hidden || editor.hidden) return;
    state.active = true;
    debugLog("activate", { kind: state.kind, x: clientX, y: clientY });
    state.clientX = clientX;
    state.clientY = clientY;
    state.scrollContainer = scrollContainerFor(document.getElementById("quill-writing-surface"));
    dragPreview = document.createElement("div");
    dragPreview.className = "whispering-quill-sticker-drag-preview";
    dragPreview.setAttribute("aria-hidden", "true");
    const image = document.createElement("img");
    image.src = state.sticker.src;
    image.alt = "";
    image.draggable = false;
    dragPreview.append(image);
    document.body.append(dragPreview);
    setPreviewPosition(clientX, clientY);
    const surface = document.getElementById("quill-writing-surface");
    surface.classList.add("is-sticker-drop-target");
    // Keep a touch's original target alive until touchend; scrolling the paper into
    // view moves the open chest above the viewport without cancelling that gesture.
    if (state.kind !== "touch") closeBox(false);
    surface.scrollIntoView({ block: "center", inline: "nearest", behavior: "auto" });
    autoScrollFrame = requestAnimationFrame(autoScrollWhileDragging);
  }

  function clearDragVisuals() {
    if (autoScrollFrame) cancelAnimationFrame(autoScrollFrame);
    autoScrollFrame = 0;
    dragPreview?.remove();
    dragPreview = null;
    document.getElementById("quill-writing-surface")?.classList.remove("is-sticker-drop-target");
  }

  function finishDrag(clientX, clientY, cancelled = false) {
    const state = boxDrag;
    if (!state) return;
    clearTimeout(state.timer);
    boxDrag = null;
    if (!state.active) return;
    suppressClick = { assetId: state.sticker.id, until: Date.now() + 700 };
    clearDragVisuals();
    const surface = document.getElementById("quill-writing-surface");
    const rect = surface.getBoundingClientRect();
    const inside = clientX >= rect.left && clientX <= rect.right && clientY >= rect.top && clientY <= rect.bottom;
    debugLog("finish-hit-test", { cancelled, inside, x: clientX, y: clientY,
      paper: { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
      kind: state.kind });
    if (!cancelled && inside) {
      root.dispatchEvent(new CustomEvent("whispering-quill-sticker-dropped", {
        bubbles: true,
        detail: { assetId: state.sticker.id, clientX, clientY, pointerType: state.pointerType }
      }));
      if (state.kind === "touch") closeBox(false);
      return;
    }
    root.dispatchEvent(new CustomEvent("whispering-quill-sticker-drag-cancelled", { bubbles: true }));
    toggle.focus({ preventScroll: true });
  }

  function updateDragPosition(clientX, clientY) {
    if (!boxDrag?.active) return;
    boxDrag.clientX = clientX;
    boxDrag.clientY = clientY;
    setPreviewPosition(clientX, clientY);
  }

  previewHost.addEventListener("pointerdown", (event) => {
    const card = stickerCard(event.target);
    if (!card || event.pointerType === "touch" || event.button !== 0 || event.isPrimary === false) return;
    suppressClick = null;
    const sticker = manifest.collections.flatMap((collection) => collection.stickers).find((item) => item.id === card.dataset.stickerId);
    if (!sticker) return;
    // Keep the pointer stream on the stable Quill root when activation hides the chest.
    // Some browsers cancel a pen/mouse sequence if its original card becomes display:none.
    try { root.setPointerCapture(event.pointerId); } catch (_) { /* Synthetic events and older browsers may not support capture. */ }
    boxDrag = { kind: "pointer", pointerId: event.pointerId, pointerType: event.pointerType || "mouse", sticker, card,
      startX: event.clientX, startY: event.clientY, clientX: event.clientX, clientY: event.clientY, active: false };
  });

  document.addEventListener("pointermove", (event) => {
    const state = boxDrag;
    if (!state || state.kind !== "pointer" || state.pointerId !== event.pointerId) return;
    if (!state.active) {
      if (Math.hypot(event.clientX - state.startX, event.clientY - state.startY) < 7) return;
      activateDrag(state, event.clientX, event.clientY);
    }
    if (state.active) {
      event.preventDefault();
      updateDragPosition(event.clientX, event.clientY);
    }
  });

  document.addEventListener("pointerup", (event) => {
    if (!boxDrag || boxDrag.kind !== "pointer" || boxDrag.pointerId !== event.pointerId) return;
    if (!boxDrag.active) { boxDrag = null; return; }
    event.preventDefault();
    finishDrag(event.clientX, event.clientY);
  });

  document.addEventListener("pointercancel", (event) => {
    if (!boxDrag || boxDrag.kind !== "pointer" || boxDrag.pointerId !== event.pointerId) return;
    finishDrag(boxDrag.clientX, boxDrag.clientY, true);
  });

  previewHost.addEventListener("touchstart", (event) => {
    const card = stickerCard(event.target);
    if (!card || event.touches.length !== 1 || boxDrag) return;
    suppressClick = null;
    const sticker = manifest.collections.flatMap((collection) => collection.stickers).find((item) => item.id === card.dataset.stickerId);
    if (!sticker) return;
    const touch = event.touches[0];
    const state = boxDrag = { kind: "touch", pointerType: "touch", touchId: touch.identifier, sticker, card,
      startX: touch.clientX, startY: touch.clientY, clientX: touch.clientX, clientY: touch.clientY, active: false, timer: 0 };
    state.timer = setTimeout(() => activateDrag(state, state.clientX, state.clientY), 380);
  }, { passive: true });

  document.addEventListener("touchmove", (event) => {
    const state = boxDrag;
    if (!state || state.kind !== "touch") return;
    if (event.touches.length > 1) {
      if (state.active) finishDrag(state.clientX, state.clientY, true);
      else { clearTimeout(state.timer); boxDrag = null; }
      return;
    }
    const touch = [...event.touches].find((item) => item.identifier === state.touchId) || event.touches[0] || event.changedTouches[0];
    if (!touch) return;
    state.clientX = touch.clientX;
    state.clientY = touch.clientY;
    if (!state.active) {
      if (Math.hypot(touch.clientX - state.startX, touch.clientY - state.startY) > 10) {
        clearTimeout(state.timer);
        boxDrag = null;
      }
      return;
    }
    event.preventDefault();
    updateDragPosition(touch.clientX, touch.clientY);
  }, { passive: false });

  document.addEventListener("touchend", (event) => {
    if (!boxDrag || boxDrag.kind !== "touch") return;
    const state = boxDrag;
    const touch = [...event.changedTouches].find((item) => item.identifier === state.touchId);
    if (!touch) return;
    if (!state.active) { clearTimeout(state.timer); boxDrag = null; return; }
    event.preventDefault();
    finishDrag(touch?.clientX ?? state.clientX, touch?.clientY ?? state.clientY);
  }, { passive: false });

  document.addEventListener("touchcancel", () => {
    if (boxDrag?.kind === "touch") finishDrag(boxDrag.clientX, boxDrag.clientY, true);
  }, { passive: true });

  window.addEventListener("blur", () => {
    if (boxDrag?.active) finishDrag(boxDrag.clientX, boxDrag.clientY, true);
    else if (boxDrag) { clearTimeout(boxDrag.timer); boxDrag = null; }
  });

  function getCollectionName(collection) {
    if (collection.id === "mimisaur-dragons") {
      return window.HerSecretGardenDragonName?.getStickerCollectionLabel?.() || "My Little Dragon";
    }
    return collection.name;
  }

  function showCollection(index, moveFocus) {
    const collection = manifest.collections[index];
    if (!collection) return;
    activeIndex = index;
    tabs.forEach((tab, tabIndex) => {
      const selected = tabIndex === index;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });

    previewHost.replaceChildren();
    const grid = document.createElement("div");
    grid.className = "whispering-quill-sticker-grid";
    collection.stickers.forEach((sticker) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "whispering-quill-sticker-card";
      card.tabIndex = 0;
      card.dataset.stickerId = sticker.id;
      card.setAttribute("aria-label", "Tap to add " + sticker.label + " to the current page, or hold and drag it onto the paper");
      card.setAttribute("aria-pressed", "false");
      const image = document.createElement("img");
      image.src = sticker.src;
      image.alt = "";
      image.width = 112;
      image.height = 112;
      image.loading = "lazy";
      image.draggable = false;
      const caption = document.createElement("span");
      caption.className = "whispering-quill-sticker-caption";
      caption.textContent = sticker.label;
      card.append(image, caption);
      card.addEventListener("dragstart", (event) => event.preventDefault());
      card.addEventListener("click", (event) => {
        if (event.detail > 0 && suppressClick?.assetId === sticker.id && Date.now() < suppressClick.until) {
          suppressClick = null;
          return;
        }
        previewHost.querySelectorAll("button[data-sticker-id]").forEach((item) => item.setAttribute("aria-pressed", String(item === card)));
        const status = document.getElementById("quill-sticker-box-status");
        if (status) status.textContent = "Adding " + sticker.label + " where the paper is visible.";
        root.dispatchEvent(new CustomEvent("whispering-quill-sticker-selected", {
          bubbles: true,
          detail: { assetId: sticker.id, label: sticker.label, source: "tap" }
        }));
      });
      grid.append(card);
    });
    previewHost.setAttribute("aria-label", getCollectionName(collection) + " sticker previews");
    previewHost.setAttribute("aria-labelledby", tabs[index].id);
    previewHost.append(grid);
    if (moveFocus) tabs[index].focus();
  }

  manifest.collections.forEach((collection, index) => {
    const tab = document.createElement("button");
    tab.type = "button";
    tab.className = "whispering-quill-sticker-tab";
    tab.id = "quill-sticker-tab-" + collection.id;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", "quill-sticker-preview-panel");
    tab.textContent = getCollectionName(collection);
    tab.addEventListener("click", () => showCollection(index, false));
    tab.addEventListener("keydown", (event) => {
      let next = null;
      if (event.key === "ArrowRight" || event.key === "ArrowDown") next = (index + 1) % tabs.length;
      if (event.key === "ArrowLeft" || event.key === "ArrowUp") next = (index + tabs.length - 1) % tabs.length;
      if (event.key === "Home") next = 0;
      if (event.key === "End") next = tabs.length - 1;
      if (next !== null) {
        event.preventDefault();
        showCollection(next, true);
      }
    });
    tabsHost.append(tab);
    tabs.push(tab);
  });

  window.addEventListener("her-secret-garden:dragon-name-changed", () => {
    manifest.collections.forEach((collection, index) => {
      tabs[index].textContent = getCollectionName(collection);
    });
    showCollection(activeIndex, false);
  });

  function closeBox(returnFocus) {
    panel.hidden = true;
    toggle.setAttribute("aria-expanded", "false");
    if (returnFocus && !editor.hidden) toggle.focus();
  }

  toggle.addEventListener("click", () => {
    const opening = panel.hidden;
    panel.hidden = !opening;
    toggle.setAttribute("aria-expanded", String(opening));
    if (opening) {
      showCollection(activeIndex, false);
      tabs[activeIndex].focus();
    }
  });
  close.addEventListener("click", () => closeBox(true));
  panel.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      event.preventDefault();
      closeBox(true);
    }
  });

  new MutationObserver(() => {
    if (editor.hidden && !panel.hidden) closeBox(false);
  }).observe(editor, { attributes: true, attributeFilter: ["hidden"] });

  showCollection(0, false);
  // Start after core box setup and the current script stack. Guard the parser,
  // DOM insertion, API probes, and every later diagnostic callback independently.
  setTimeout(() => {
    try { initializeDebug(); } catch (_) { debugLog = () => {}; }
  }, 0);
})();
