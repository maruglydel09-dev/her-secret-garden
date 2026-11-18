/* Enchanted Art Studio: editable layers, bounded history and explicit local saving. */
(() => {
  "use strict";
  const el = (id) => document.getElementById(`art-studio-${id}`);
  const room = document.getElementById("enchantedArtStudio"), canvas = el("canvas"), status = el("status");
  if (!room || !canvas || !status) return;
  const colorInput = el("color"), sizeInput = el("size"), sizeValue = el("size-value");
  const tools = [...document.querySelectorAll("[data-art-studio-tool]")];
  const viewport = el("viewport");
  const backgrounds = [...room.querySelectorAll("[data-art-studio-background]")];
  const SIZE = 1024, HISTORY_BYTES = 64 * 1024 * 1024;
  function surface() {
    const c = document.createElement("canvas"); c.width = c.height = SIZE;
    if (!c.getContext("2d", { willReadFrequently: true })) throw new Error("Canvas unavailable");
    return c;
  }
  let layers, strokeCanvas, previewCanvas, view, ink;
  try {
    view = canvas.getContext("2d"); if (!view) throw new Error("Canvas unavailable");
    strokeCanvas = surface(); previewCanvas = surface(); ink = strokeCanvas.getContext("2d");
    layers = [{ id: 1, name: "Layer 1", visible: true, opacity: 100, canvas: surface() }];
  } catch {
    status.textContent = "Drawing isn't available in this browser.";
    room.querySelectorAll(".art-studio-tools button, .art-studio-tools input, .art-studio-panels button, .art-studio-panels input, .art-studio-view-controls button, .art-studio-save-controls button, .art-studio-transfer button").forEach((c) => { c.disabled = true; });
    return;
  }
  let activeId = 1, nextId = 2, selectedTool = "pencil", stroke = null, frame = 0;
  let revision = 0, nextRevision = 1, warningAttached = false, undo = [], redo = [];
  let background = "parchment", zoom = 1, panX = 0, panY = 0, pan = null;
  const storage = window.HerSecretGardenArtStorage;
  const transfer = window.HerSecretGardenArtTransfer;
  let transferBusy = false;
  let projectId = null, storedRevision = null, cleanRevision = 0;
  let title = el("project-title")?.value || "A Little Daydream", cleanTitle = title;
  let storageReady = false, persistenceBusy = false, galleryURLs = [], galleryGeneration = 0;
  let remoteChanged = false;
  const isDirty = () => remoteChanged || revision !== cleanRevision || title !== cleanTitle;
  const zoomSteps = [.25, .5, .75, 1, 1.25, 1.5, 2, 3, 4];
  const labels = { pencil: "Pencil", brush: "Brush", marker: "Marker", eraser: "Eraser", hand: "Hand / Pan" };
  const active = () => layers.find((l) => l.id === activeId);
  const metadata = (items) => items.map(({ id, name, visible, opacity }) => ({ id, name, visible, opacity }));
  const pixels = (c) => new Uint32Array(c.getContext("2d").getImageData(0, 0, SIZE, SIZE).data.buffer);
  function clone(items, pixelIds) {
    return items.map((l) => {
      if (!pixelIds.includes(l.id)) return { ...l };
      const c = surface(); c.getContext("2d").drawImage(l.canvas, 0, 0);
      return { ...l, canvas: c };
    });
  }
  function beforeUnload(event) {
    if (!isDirty() && !stroke) return;
    event.preventDefault(); event.returnValue = "";
  }
  function updateWarning() {
    updateSaveNotice();
    const needed = Boolean(isDirty() || stroke);
    if (needed === warningAttached) return;
    warningAttached = needed;
    window[needed ? "addEventListener" : "removeEventListener"]("beforeunload", beforeUnload);
  }
  function failure() { status.textContent = "That change could not be completed. Your artwork and history have been kept. Please try again."; }
  // XOR is its own inverse. Sparse index/value pairs or dense buffers, whichever
  // costs less. No retained canvas snapshots and no reads during pointer moves.
  function differences(before, after) {
    const patches = [];
    for (const id of new Set([...before, ...after].map((l) => l.id))) {
      const a = before.find((l) => l.id === id), b = after.find((l) => l.id === id);
      if (a && b && a.canvas === b.canvas) continue;
      const old = a ? pixels(a.canvas) : null, now = b ? pixels(b.canvas) : null;
      let count = 0;
      for (let i = 0; i < SIZE * SIZE; i++) if (((old?.[i] || 0) ^ (now?.[i] || 0)) !== 0) count++;
      if (!count) continue;
      const sparse = count * 2 < SIZE * SIZE;
      const data = new Uint32Array(sparse ? count * 2 : SIZE * SIZE);
      let n = 0;
      for (let i = 0; i < SIZE * SIZE; i++) {
        const xor = (old?.[i] || 0) ^ (now?.[i] || 0);
        if (sparse) { if (xor) { data[n++] = i; data[n++] = xor; } } else data[i] = xor;
      }
      patches.push({ id, sparse, data });
    }
    return patches;
  }
  function edit(label, change, pixelIds = [], nextBackground = background) {
    try {
      const candidate = clone(layers, pixelIds), selected = change(candidate) ?? activeId;
      const before = metadata(layers), after = metadata(candidate), patches = differences(layers, candidate);
      if (!patches.length && JSON.stringify(before) === JSON.stringify(after) && nextBackground === background) { refresh(); return false; }
      const action = { label, before, after, patches, from: revision, to: nextRevision,
        beforeBackground: background, afterBackground: nextBackground,
        beforeActive: activeId, afterActive: selected,
        bytes: patches.reduce((sum, p) => sum + p.data.byteLength, 0) + 4096 };
      const history = [...undo, action];
      let bytes = history.reduce((sum, a) => sum + a.bytes, 0);
      while (history.length > 50 || bytes > HISTORY_BYTES) bytes -= history.shift().bytes;
      layers = candidate; activeId = selected; undo = history; redo = []; revision = nextRevision++;
      background = nextBackground;
      status.textContent = `${label}.`; refresh(); invalidate(); updateWarning();
      return true;
    } catch { failure(); return false; }
  }
  function travel(forward) {
    finish(false);
    const source = forward ? redo : undo, destination = forward ? undo : redo, action = source[source.length - 1];
    if (!action) return;
    try {
      const target = forward ? action.after : action.before;
      const candidate = target.map((m) => {
        const existing = layers.find((l) => l.id === m.id);
        const patch = action.patches.find((p) => p.id === m.id);
        if (existing && !patch) return { ...m, canvas: existing.canvas };
        const c = surface(), context = c.getContext("2d");
        if (existing) context.drawImage(existing.canvas, 0, 0);
        if (patch) {
          const image = context.getImageData(0, 0, SIZE, SIZE), data = new Uint32Array(image.data.buffer);
          if (patch.sparse) for (let i = 0; i < patch.data.length; i += 2) data[patch.data[i]] ^= patch.data[i + 1];
          else for (let i = 0; i < data.length; i++) data[i] ^= patch.data[i];
          context.putImageData(image, 0, 0);
        }
        return { ...m, canvas: c };
      });
      const remaining = source.slice(0, -1), moved = [...destination, action];
      layers = candidate;
      if (forward) { redo = remaining; undo = moved; } else { undo = remaining; redo = moved; }
      const selected = forward ? action.afterActive : action.beforeActive;
      activeId = selected;
      revision = forward ? action.to : action.from;
      background = forward ? action.afterBackground : action.beforeBackground;
      status.textContent = `${forward ? "Redid" : "Undid"}: ${action.label}.`;
      refresh(); invalidate(); updateWarning();
    } catch { failure(); }
  }
  function refresh() {
    updateSaveNotice();
    backgrounds.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.artStudioBackground === background)));
    canvas.dataset.transparent = String(background === "transparent");
    el("undo").disabled = !undo.length; el("redo").disabled = !redo.length;
    el("add-layer").disabled = layers.length >= 6; el("delete-layer").disabled = layers.length === 1;
    const index = layers.findIndex((l) => l.id === activeId), l = active();
    el("layer-up").disabled = index === layers.length - 1; el("layer-down").disabled = index === 0;
    el("layer-name").value = l.name; el("layer-opacity").value = l.opacity;
    el("layer-opacity-value").textContent = `${l.opacity}%`; el("layer-limit").textContent = `${layers.length} / 6 layers`;
    const list = el("layer-list"), focused = document.activeElement;
    const focusId = focused?.dataset.layerId, focusAction = focused?.dataset.layerAction;
    list.replaceChildren();
    for (const item of [...layers].reverse()) {
      const row = document.createElement("li"), select = document.createElement("button"), toggle = document.createElement("button");
      select.type = toggle.type = "button"; select.className = toggle.className = "art-studio-tool";
      select.textContent = `${item.name} · ${item.opacity}%`;
      select.setAttribute("aria-pressed", String(item.id === activeId));
      select.setAttribute("aria-label", `Select ${item.name}, ${item.visible ? "visible" : "hidden"}, ${item.opacity}% opacity`);
      select.dataset.layerId = toggle.dataset.layerId = item.id;
      select.dataset.layerAction = "select"; toggle.dataset.layerAction = "visibility";
      select.addEventListener("click", () => {
        finish(false); activeId = item.id; refresh();
        status.textContent = `${item.name} selected.${!item.visible || !item.opacity ? " Show this layer and raise its opacity to draw." : ""}`;
      });
      toggle.textContent = item.visible ? "Hide" : "Show";
      toggle.setAttribute("aria-label", `${item.visible ? "Hide" : "Show"} ${item.name}`);
      toggle.addEventListener("click", () => { finish(false); edit("Layer visibility changed", (items) => { const l = items.find((l) => l.id === item.id); l.visible = !l.visible; }); });
      row.append(select, toggle); list.append(row);
      if (focusId === String(item.id)) (focusAction === "select" ? select : toggle).focus({ preventScroll: true });
    }
  }
  function point(event) {
    const rect = canvas.getBoundingClientRect(); if (rect.width <= 0 || rect.height <= 0) return null;
    return { x: Math.max(0, Math.min(SIZE, (event.clientX - rect.left) * SIZE / rect.width)),
      y: Math.max(0, Math.min(SIZE, (event.clientY - rect.top) * SIZE / rect.height)) };
  }
  function renderStroke() {
    ink.clearRect(0, 0, SIZE, SIZE);
    if (!stroke) return;
    const points = stroke.points;
    ink.save();
    ink.strokeStyle = ink.fillStyle = stroke.color;
    ink.lineWidth = stroke.size;
    ink.lineCap = ink.lineJoin = "round";
    // The entire opaque mask is recomposed at one opacity, including Marker.
    // Self-overlaps within one stroke cannot repeatedly darken the layer.
    if (stroke.tool === "brush") {
      ink.shadowColor = stroke.color;
      ink.shadowBlur = stroke.size * 0.22;
    }
    ink.beginPath();
    if (points.length === 1) {
      ink.arc(points[0].x, points[0].y, stroke.size / 2, 0, Math.PI * 2);
      ink.fill();
    } else {
      ink.moveTo(points[0].x, points[0].y);
      for (let i = 1; i < points.length - 1; i += 1) {
        const next = points[i + 1];
        ink.quadraticCurveTo(points[i].x, points[i].y, (points[i].x + next.x) / 2, (points[i].y + next.y) / 2);
      }
      const last = points[points.length - 1];
      ink.lineTo(last.x, last.y);
      ink.stroke();
    }
    ink.restore();
  }

  function compositeStroke(context) {
    context.save();
    context.globalCompositeOperation = stroke.tool === "eraser" ? "destination-out" : "source-over";
    context.globalAlpha = stroke.tool === "marker" ? 0.3 : 1;
    context.drawImage(strokeCanvas, 0, 0);
    context.restore();
  }
  // Small original Canvas scenes in artwork coordinates, beneath every layer.
  // Transparent leaves the actual composite empty; its checkerboard is CSS only.
  function renderBackground(context, backgroundId) {
    if (backgroundId === "transparent") return;
    const palettes = {
      parchment: ["#fffbed", "#edddbd"], lavender: ["#eee4f6", "#b7a6cb"],
      midnight: ["#24203e", "#514168"], cottage: ["#48364e", "#725565"],
      meadow: ["#e5e8dd", "#a8bca0"]
    };
    const colors = palettes[backgroundId];
    const wash = context.createLinearGradient(0, 0, SIZE, SIZE);
    wash.addColorStop(0, colors[0]); wash.addColorStop(1, colors[1]);
    context.fillStyle = wash; context.fillRect(0, 0, SIZE, SIZE);
    const ellipse = (x, y, rx, ry, color) => {
      context.fillStyle = color; context.beginPath(); context.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); context.fill();
    };
    if (backgroundId === "lavender") {
      for (let i = 0; i < 7; i++) ellipse(i * 180, 550 + i % 3 * 120, 260, 65, "#f9f3ff18");
    }
    if (backgroundId === "midnight" || backgroundId === "cottage") {
      if (backgroundId === "cottage") {
        context.fillStyle = "#a78671"; context.fillRect(205, 135, 614, 710);
        context.fillStyle = "#292b4b"; context.fillRect(229, 159, 566, 662);
      }
      for (let i = 0; i < 46; i++) {
        const x = backgroundId === "cottage" ? 248 + (i * 137 % 522) : 30 + (i * 137 % 960);
        const y = backgroundId === "cottage" ? 180 + (i * 73 % 430) : 30 + (i * 73 % 870);
        ellipse(x, y, i % 4 === 0 ? 2.5 : 1.5, i % 4 === 0 ? 2.5 : 1.5, "#efdfb8bb");
      }
      ellipse(677, 290, 52, 52, "#f2e2b9");
      if (backgroundId === "cottage") {
        ellipse(512, 798, 280, 80, "#677380");
        context.fillStyle = "#a78671"; context.fillRect(500, 150, 24, 680); context.fillRect(215, 502, 594, 22);
        context.fillStyle = "#bb987c"; context.fillRect(180, 838, 664, 28);
      }
    }
    if (backgroundId === "meadow") {
      ellipse(280, 1030, 700, 220, "#91ab8b55"); ellipse(860, 1080, 650, 240, "#789b7b44");
      for (let i = 0; i < 24; i++) {
        const x = 24 + (i * 173 % 978), y = 840 + (i * 67 % 165);
        context.strokeStyle = "#739474"; context.lineWidth = 2; context.beginPath(); context.moveTo(x, y); context.lineTo(x - 5, y + 25); context.stroke();
        for (let p = 0; p < 5; p++) ellipse(x + Math.cos(p * Math.PI * .4) * 5, y + Math.sin(p * Math.PI * .4) * 5, 4, 4, i % 2 ? "#ecdee8" : "#f6eedb");
        ellipse(x, y, 2.5, 2.5, "#c5ae6b");
      }
    }
  }
  // One logical-pixel compositor for the easel, full-size exports and thumbnails.
  // It never reads CSS, zoom/pan, checkerboard decoration or other Studio UI.
  function compose(context, artwork, includeStroke = false) {
    context.save(); context.setTransform(1, 0, 0, 1, 0, 0);
    context.globalAlpha = 1; context.globalCompositeOperation = "source-over";
    context.clearRect(0, 0, SIZE, SIZE); renderBackground(context, artwork.background);
    if (includeStroke && stroke) renderStroke();
    for (const l of artwork.layers) {
      if (!l.visible || !l.opacity) continue;
      let source = l.canvas;
      if (includeStroke && stroke && l.id === stroke.layerId) {
        const preview = previewCanvas.getContext("2d");
        preview.clearRect(0, 0, SIZE, SIZE); preview.drawImage(l.canvas, 0, 0);
        compositeStroke(preview); source = previewCanvas;
      }
      context.globalAlpha = l.opacity / 100; context.drawImage(source, 0, 0);
    }
    context.restore();
  }
  function render() { frame = 0; compose(view, { layers, background }, true); }
  function invalidate() { if (!frame && !room.hidden) frame = window.requestAnimationFrame(render); }
  // Pan offsets are fractions of the easel size, so resizing retains a useful
  // relative view. At <=100% the whole sheet stays centered; above it, edges
  // cannot be dragged inside the viewport and leave the artwork lost.
  function applyView() {
    const limit = Math.max(0, (zoom - 1) / 2);
    panX = Math.max(-limit, Math.min(limit, panX)); panY = Math.max(-limit, Math.min(limit, panY));
    canvas.style.transform = `translate(${panX * 100}%, ${panY * 100}%) scale(${zoom})`;
    el("zoom-value").textContent = `${Math.round(zoom * 100)}%`;
    el("zoom-out").disabled = zoom <= zoomSteps[0]; el("zoom-in").disabled = zoom >= zoomSteps[zoomSteps.length - 1];
  }
  function setZoom(value) {
    finish(false);
    const next = Math.max(.25, Math.min(4, value));
    panX *= next / zoom; panY *= next / zoom; zoom = next; applyView();
  }
  function stepZoom(direction) {
    const steps = direction > 0 ? zoomSteps : [...zoomSteps].reverse();
    setZoom(steps.find((step) => direction > 0 ? step > zoom + .001 : step < zoom - .001) ?? zoom);
  }
  function finishPan() {
    if (!pan) return;
    const id = pan.pointerId; pan = null; viewport.dataset.panning = "false";
    if (viewport.hasPointerCapture(id)) viewport.releasePointerCapture(id);
  }
  function finish(commit) {
    finishPan();
    if (!stroke) return;
    const finished = stroke;
    if (commit) {
      try { renderStroke(); edit(`${labels[stroke.tool]} stroke`, (items) => { compositeStroke(items.find((l) => l.id === stroke.layerId).canvas.getContext("2d")); }, [stroke.layerId]); }
      catch { failure(); }
    }
    stroke = null;
    if (canvas.hasPointerCapture(finished.pointerId)) canvas.releasePointerCapture(finished.pointerId);
    updateWarning(); invalidate();
  }
  canvas.addEventListener("pointerdown", (event) => {
    if (room.hidden || selectedTool === "hand" || stroke || event.isPrimary === false || event.button !== 0) return;
    if (!active().visible || !active().opacity) { status.textContent = "Show the selected layer and raise its opacity above 0% before drawing."; return; }
    const p = point(event); if (!p) return;
    event.preventDefault(); canvas.focus({ preventScroll: true });
    const size = Math.max(1, Math.min(80, Number(sizeInput.value) || 6));
    stroke = { pointerId: event.pointerId, layerId: activeId, tool: selectedTool, color: colorInput.value,
      size: selectedTool === "pencil" ? Math.max(1, size * 0.4) : size, points: [p] };
    try { canvas.setPointerCapture(event.pointerId); } catch { stroke = null; return; }
    updateWarning(); invalidate();
  });
  function appendPoint(event) {
    const p = point(event); if (!p) return;
    const previous = stroke.points[stroke.points.length - 1];
    if (Math.hypot(p.x - previous.x, p.y - previous.y) >= 0.5) stroke.points.push(p);
  }
  canvas.addEventListener("pointermove", (event) => {
    if (!stroke || event.pointerId !== stroke.pointerId) return;
    if (room.hidden) { finish(false); return; }
    event.preventDefault(); appendPoint(event); invalidate();
  });
  canvas.addEventListener("pointerup", (event) => {
    if (!stroke || event.pointerId !== stroke.pointerId) return;
    appendPoint(event); finish(!room.hidden);
  });
  for (const type of ["pointercancel", "lostpointercapture"]) canvas.addEventListener(type, (event) => {
    if (stroke && event.pointerId === stroke.pointerId) finish(false);
  });
  window.addEventListener("blur", () => finish(false));
  viewport.addEventListener("pointerdown", (event) => {
    if (room.hidden || selectedTool !== "hand" || pan || event.isPrimary === false || event.button !== 0) return;
    event.preventDefault(); canvas.focus({ preventScroll: true });
    const rect = viewport.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    pan = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, startX: panX, startY: panY, width: rect.width, height: rect.height };
    try { viewport.setPointerCapture(event.pointerId); } catch { pan = null; return; }
    viewport.dataset.panning = "true";
  });
  viewport.addEventListener("pointermove", (event) => {
    if (!pan || event.pointerId !== pan.pointerId) return;
    if (room.hidden) { finishPan(); return; }
    event.preventDefault();
    panX = pan.startX + (event.clientX - pan.x) / pan.width;
    panY = pan.startY + (event.clientY - pan.y) / pan.height; applyView();
  });
  for (const type of ["pointerup", "pointercancel", "lostpointercapture"]) viewport.addEventListener(type, (event) => {
    if (pan && event.pointerId === pan.pointerId) finishPan();
  });
  viewport.addEventListener("wheel", (event) => {
    if (room.hidden || (!event.ctrlKey && !event.metaKey) || !event.deltaY) return;
    event.preventDefault(); stepZoom(event.deltaY < 0 ? 1 : -1);
  }, { passive: false });
  canvas.addEventListener("keydown", (event) => {
    if (room.hidden || selectedTool !== "hand" || !["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
    event.preventDefault(); finish(false);
    panX += event.key === "ArrowLeft" ? -.1 : event.key === "ArrowRight" ? .1 : 0;
    panY += event.key === "ArrowUp" ? -.1 : event.key === "ArrowDown" ? .1 : 0; applyView();
  });
  if (typeof ResizeObserver === "function") new ResizeObserver(() => { finish(false); applyView(); }).observe(viewport);
  else window.addEventListener("resize", () => { finish(false); applyView(); });
  tools.forEach((button) => button.addEventListener("click", () => {
    if (room.hidden) return;
    finish(false); selectedTool = button.dataset.artStudioTool;
    viewport.dataset.hand = String(selectedTool === "hand");
    tools.forEach((tool) => tool.setAttribute("aria-pressed", String(tool === button)));
    status.textContent = `${labels[selectedTool]} selected. Your artwork stays on the paper.`;
  }));
  sizeInput.addEventListener("input", () => { sizeValue.textContent = `${sizeInput.value} px`; });
  const operation = (id, callback) => el(id).addEventListener("click", () => { if (!room.hidden) { finish(false); callback(); } });
  operation("zoom-in", () => stepZoom(1)); operation("zoom-out", () => stepZoom(-1));
  for (const id of ["reset-view", "fit-view"]) operation(id, () => { zoom = 1; panX = panY = 0; applyView(); });
  backgrounds.forEach((button) => button.addEventListener("click", () => {
    if (room.hidden) return;
    finish(false);
    edit(`Background: ${button.textContent.trim()}`, () => {}, [], button.dataset.artStudioBackground);
  }));
  operation("undo", () => travel(false)); operation("redo", () => travel(true));
  operation("add-layer", () => {
    if (layers.length >= 6) return;
    edit("Layer added", (items) => { const id = nextId++; items.push({ id, name: `Layer ${id}`, visible: true, opacity: 100, canvas: surface() }); return id; });
  });
  operation("delete-layer", () => {
    if (layers.length === 1) return;
    edit("Layer deleted", (items) => { const i = items.findIndex((l) => l.id === activeId); items.splice(i, 1); return items[Math.min(i, items.length - 1)].id; });
  });
  operation("rename-layer", () => {
    const name = el("layer-name").value.trim().slice(0, 40);
    if (!name) { status.textContent = "Give your layer a name first."; return; }
    edit("Layer renamed", (items) => { items.find((l) => l.id === activeId).name = name; });
  });
  el("layer-name").addEventListener("keydown", (event) => { if (event.key === "Enter") { event.preventDefault(); el("rename-layer").click(); } });
  el("layer-opacity").addEventListener("input", () => { el("layer-opacity-value").textContent = `${el("layer-opacity").value}%`; });
  el("layer-opacity").addEventListener("change", () => {
    if (room.hidden) return;
    finish(false);
    const value = Math.max(0, Math.min(100, Number(el("layer-opacity").value)));
    edit("Layer opacity changed", (items) => { items.find((l) => l.id === activeId).opacity = value; });
  });
  for (const [id, direction] of [["layer-up", 1], ["layer-down", -1]]) operation(id, () => {
    edit("Layers reordered", (items) => {
      const i = items.findIndex((l) => l.id === activeId), j = i + direction;
      if (j >= 0 && j < items.length) [items[i], items[j]] = [items[j], items[i]];
    });
  });
  operation("clear", () => {
    try {
      const hasPixels = layers.some((l) => pixels(l.canvas).some((p) => (p >>> 24) !== 0));
      if (!hasPixels || !window.confirm("Clear your temporary artwork on all layers? You can Undo this change.")) return;
      edit("Canvas cleared", (items) => { items.forEach((l) => l.canvas.getContext("2d").clearRect(0, 0, SIZE, SIZE)); }, layers.map((l) => l.id));
    } catch { failure(); }
  });

  function updateSaveNotice() {
    if (!el("temporary")) return;
    const state = remoteChanged ? "This project's saved version changed or was removed elsewhere. Your open drawing is still here; use Save As New to keep this version separately." : projectId ? (isDirty() ? "Your latest changes have not been saved. The gallery keeps your last saved version." : "This artwork is saved locally in this browser.") : "This drawing has not been saved. Reloading or closing the page will lose it.";
    el("temporary").textContent = state + (!storageReady ? " Local saving is currently unavailable; drawing still works temporarily. Use Refresh Gallery to retry." : " Saved artwork stays on this browser/device only; browser data clearing or private browsing may remove it. Storage is not guaranteed.");
    const busy = persistenceBusy || transferBusy;
    if (el("save")) el("save").disabled = !storageReady || busy;
    if (el("save-as")) el("save-as").disabled = !storageReady || busy;
    room.querySelectorAll("[data-gallery-action]").forEach((button) => { button.disabled = busy; });
    if (el("gallery-refresh")) el("gallery-refresh").disabled = busy;
    room.querySelectorAll("[data-art-studio-transfer]").forEach((button) => { button.disabled = !transfer || busy; });
    if (el("import-file")) el("import-file").disabled = !transfer || busy;
  }
  function storageProblem(error) {
    if (error?.name === "StudioStorageError") return error.message;
    if (error?.name === "QuotaExceededError") return "This browser has no more space for artwork. Your drawing is still here and has not been saved. Free some browser storage, then try again.";
    if (error?.name === "SecurityError" || error?.name === "InvalidStateError") return "Local storage is unavailable or blocked. Your drawing is still here. Check browser settings and try Refresh Gallery.";
    return "The local gallery could not complete that operation. Your current drawing is still here. Nothing was marked as saved; please try again.";
  }
  async function refreshGallery() {
    const generation = ++galleryGeneration;
    try {
      if (!storage) throw new Error("Storage module unavailable");
      const result = await storage.list();
      if (generation !== galleryGeneration) return;
      storageReady = true;
      if (projectId && result.projects.find((p) => p.id === projectId)?.revision !== storedRevision) remoteChanged = true;
      const list = el("gallery-list");
      if (!list) return;
      const cards = document.createDocumentFragment(), urls = [];
      for (const p of result.projects) {
        const card = document.createElement("article"); card.className = "art-studio-gallery-card";
        const image = document.createElement("img"); image.width = image.height = 192; image.alt = `Preview of ${p.title}`;
        const url = URL.createObjectURL(p.thumbnail); urls.push(url); image.src = url;
        image.addEventListener("error", () => { image.alt = "Preview unavailable; the saved record has been kept."; });
        const heading = document.createElement("h4"); heading.textContent = p.title;
        const date = document.createElement("time"); date.dateTime = new Date(p.updatedAt).toISOString();
        date.textContent = `Updated ${new Date(p.updatedAt).toLocaleString()}`;
        const actions = document.createElement("div"); actions.className = "art-studio-gallery-actions";
        for (const [action, label] of [["open", "Open"], ["rename", "Rename"], ["duplicate", "Duplicate"], ["delete", "Delete"]]) {
          const button = document.createElement("button"); button.type = "button"; button.className = "art-studio-tool";
          button.textContent = label; button.setAttribute("aria-label", `${label} ${p.title}`);
          button.dataset.galleryAction = action; button.dataset.projectId = p.id;
          button.addEventListener("click", () => runPersistence(() => galleryAction(action, p)));
          actions.append(button);
        }
        card.append(image, heading, date, actions); cards.append(card);
      }
      list.replaceChildren(cards);
      galleryURLs.forEach((url) => URL.revokeObjectURL(url)); galleryURLs = urls;
      el("gallery-status").textContent = result.unreadable ? `${result.unreadable} damaged gallery record(s) could not be displayed. They have been kept unchanged.` : result.projects.length ? `${result.projects.length} saved artwork${result.projects.length === 1 ? "" : "s"}, local to this browser.` : "Your gallery is waiting for its first little wonder. Choose Save to frame your artwork here.";
    } catch (error) {
      if (generation !== galleryGeneration) return;
      storageReady = false;
      if (el("gallery-status")) el("gallery-status").textContent = storageProblem(error);
    } finally { updateWarning(); }
  }
  async function runPersistence(task) {
    if (persistenceBusy || transferBusy) return;
    const trigger = document.activeElement;
    const focusProject = trigger?.dataset.projectId, focusAction = trigger?.dataset.galleryAction;
    finish(true); persistenceBusy = true; updateSaveNotice();
    try { await task(); }
    catch (error) { status.textContent = storageProblem(error); }
    finally {
      persistenceBusy = false; updateWarning();
      // Rebuilt gallery cards should not strand keyboard users at the document.
      // Do not take focus away from drawing or typing begun during an async save.
      if (document.activeElement === document.body || document.activeElement === trigger) {
        const replacement = focusAction ? [...room.querySelectorAll("[data-gallery-action]")].find((b) => b.dataset.projectId === focusProject && b.dataset.galleryAction === focusAction) || el("gallery-refresh") : trigger;
        if (replacement?.isConnected && !replacement.disabled) replacement.focus({ preventScroll: true });
      }
    }
  }
  function captureArtwork() {
    if (stroke) throw new Error("Finish your current stroke before exporting. Your drawing is unchanged.");
    return { title: title.trim() ? title : "A Little Daydream", background, activeId, layers: layers.map((l) => ({ ...l })) };
  }
  async function makePNG() {
    const snapshot = captureArtwork(), output = surface();
    compose(output.getContext("2d"), snapshot);
    const blob = await storage.encode(output);
    return { blob, filename: transfer.filename(snapshot.title, "png") };
  }
  async function makeBackup() {
    const snapshot = captureArtwork();
    return { blob: await transfer.writeBackup(snapshot), filename: transfer.filename(snapshot.title, "hsgart") };
  }
  async function importBackup(file) {
    const candidate = await transfer.readBackup(file);
    if (!window.confirm(`Import “${candidate.title}” with ${candidate.layers.length} layer${candidate.layers.length === 1 ? "" : "s"}? This creates a new saved project. Your open drawing will stay here unless you choose to open the import afterward.`)) {
      status.textContent = "Import canceled. Your drawing and gallery are unchanged."; return null;
    }
    if (!storage) throw new Error("Local saving is unavailable. Nothing was imported; your drawing is unchanged.");
    // Build a fresh thumbnail with the same compositor as PNG export. The file
    // never supplies gallery IDs, revisions, thumbnails or database instructions.
    const output = surface(); compose(output.getContext("2d"), candidate);
    const thumbnail = document.createElement("canvas"); thumbnail.width = thumbnail.height = 192;
    const context = thumbnail.getContext("2d"); if (!context) throw new Error("The import thumbnail could not be created. Nothing was imported.");
    context.drawImage(output, 0, 0, 192, 192);
    const snapshot = { title: candidate.title, background: candidate.background, activeId: candidate.activeId,
      layers: candidate.layers.map(({ id, name, visible, opacity, blob }) => ({ id, name, visible, opacity, blob })), thumbnail: await storage.encode(thumbnail) };
    const saved = await storage.save(snapshot); // Always allocate a new ID/revision.
    await refreshGallery();
    status.textContent = `Imported ${saved.title} as a new saved project. Your open drawing has been kept.`;
    if (window.confirm(`“${saved.title}” was saved as a new project. Open it now? Cancel keeps your current drawing open.`)) {
      try { await openProject(saved.id); }
      catch (error) { status.textContent = `The imported project was saved in your gallery, but could not be opened. Your current drawing is still here. ${storageProblem(error)}`; }
    }
    return saved;
  }
  async function runTransfer(task) {
    if (room.hidden || persistenceBusy || transferBusy) return;
    const trigger = document.activeElement;
    transferBusy = true; updateSaveNotice();
    try { return await task(); }
    catch (error) {
      if (error?.name === "StudioTransferError" || error?.name === "StudioStorageError" || error?.message?.startsWith("Finish your current stroke")) status.textContent = error.message;
      else if (["QuotaExceededError", "SecurityError", "InvalidStateError"].includes(error?.name)) status.textContent = storageProblem(error);
      else status.textContent = "The file operation could not be completed. Your drawing and existing saved projects are unchanged. Please try again.";
    } finally {
      transferBusy = false; updateWarning();
      if ((document.activeElement === document.body || document.activeElement === trigger) && trigger?.isConnected && !trigger.disabled) trigger.focus({ preventScroll: true });
    }
  }
  async function saveProject(asNew) {
    if (!storage) throw new Error("Storage module unavailable");
    const capturedRevision = revision;
    const capturedTitle = title.trim() || "A Little Daydream";
    title = capturedTitle; el("project-title").value = title; updateWarning();
    const snapshot = { title: capturedTitle, background, activeId, layers: layers.map((l) => ({ ...l })) };
    // Capture a composed thumbnail synchronously before any async encoding. Layer
    // canvases are immutable between edits, so later edits cannot change this save.
    render(); const thumb = document.createElement("canvas"); thumb.width = thumb.height = 192;
    const context = thumb.getContext("2d"); if (!context) throw new Error("Thumbnail unavailable");
    context.drawImage(canvas, 0, 0, 192, 192);
    status.textContent = "Saving your artwork locally… You can keep drawing.";
    snapshot.thumbnail = await storage.encode(thumb);
    for (const l of snapshot.layers) { l.blob = await storage.encode(l.canvas); delete l.canvas; }
    const saved = await storage.save(snapshot, asNew ? null : projectId, asNew ? null : storedRevision);
    projectId = saved.id; storedRevision = saved.revision; cleanRevision = capturedRevision; cleanTitle = capturedTitle;
    remoteChanged = false;
    status.textContent = isDirty() ? "Your captured artwork was saved locally. Changes made while saving are still unsaved." : "Your artwork is saved in this browser's Little Art Gallery.";
    updateWarning(); await refreshGallery();
  }
  async function openProject(id) {
    if (isDirty() && !window.confirm("Open this saved project? Your unsaved changes will be replaced. Choose Cancel to keep them and Save or Save As New first.")) return;
    const startRevision = revision, startTitle = title;
    const bundle = await storage.load(id), p = bundle.project;
    const candidate = [];
    for (const l of p.layers) {
      const image = await storage.decode(bundle.images.find((i) => i.layerId === l.id).blob, SIZE, SIZE);
      const c = surface(); c.getContext("2d").drawImage(image, 0, 0);
      candidate.push({ ...l, canvas: c });
    }
    // Drawing and title edits can continue during load. Never replace changes
    // made after the initial confirmation without another explicit decision.
    finish(true);
    if ((revision !== startRevision || title !== startTitle) && isDirty() && !window.confirm("You changed the drawing while this project was opening. Replace those unsaved changes? Cancel keeps your current drawing.")) return;
    layers = candidate; background = p.background;
    activeId = candidate.some((l) => l.id === p.activeId) ? p.activeId : candidate[0].id;
    nextId = Math.max(...candidate.map((l) => l.id)) + 1;
    projectId = p.id; storedRevision = p.revision; title = cleanTitle = p.title;
    remoteChanged = false;
    el("project-title").value = title;
    undo = []; redo = []; revision = 0; cleanRevision = 0; nextRevision = 1;
    zoom = 1; panX = panY = 0; applyView(); refresh(); invalidate(); updateWarning();
    status.textContent = `Opened ${p.title}. Your saved artwork is ready to edit.`;
  }
  async function galleryAction(action, p) {
    if (action === "open") { await openProject(p.id); return; }
    if (action === "rename") {
      const answer = window.prompt("Give this saved artwork a title (up to 80 characters):", p.title);
      if (answer === null) return;
      const name = answer.trim();
      if (!name || name.length > 80) { status.textContent = "Please choose a title between 1 and 80 characters."; return; }
      const renamed = await storage.rename(p.id, p.revision, name);
      if (projectId === p.id && storedRevision === p.revision) {
        if (title === cleanTitle) { title = name; el("project-title").value = name; }
        cleanTitle = name; storedRevision = renamed.revision;
      }
      status.textContent = "The saved artwork has been renamed.";
    } else if (action === "duplicate") {
      await storage.duplicate(p.id, p.revision);
      status.textContent = "An independent copy is waiting in your gallery. Your current drawing has not changed.";
    } else if (action === "delete") {
      const current = projectId === p.id;
      const explanation = current ? " Your open drawing and any unsaved changes will stay here, but will no longer have a saved project. Use Save to keep it again." : " Your current drawing will stay here.";
      if (!window.confirm(`Delete “${p.title}” from this browser's gallery? This cannot be undone.${explanation}`)) return;
      await storage.remove(p.id, p.revision);
      if (current) { projectId = null; storedRevision = null; cleanRevision = null; remoteChanged = false; }
      status.textContent = current ? "The saved project was deleted. Your open drawing is still here and is now unsaved. Choose Save to keep it as a new project." : "The saved project was deleted. Your current drawing has been kept.";
    }
    updateWarning(); await refreshGallery();
  }
  el("project-title")?.addEventListener("input", () => { title = el("project-title").value; updateWarning(); });
  el("save")?.addEventListener("click", () => runPersistence(() => saveProject(false)));
  el("save-as")?.addEventListener("click", () => runPersistence(() => saveProject(true)));
  el("gallery-refresh")?.addEventListener("click", () => runPersistence(refreshGallery));
  el("download-png")?.addEventListener("click", () => runTransfer(async () => {
    const result = await makePNG(); transfer.download(result.blob, result.filename);
    status.textContent = "PNG download requested. Check your browser's downloads. Your gallery and unsaved state have not changed.";
  }));
  el("export-backup")?.addEventListener("click", () => runTransfer(async () => {
    const result = await makeBackup(); transfer.download(result.blob, result.filename);
    status.textContent = "Editable backup download requested. Check your browser's downloads. This does not Save unsaved changes to the gallery.";
  }));
  el("import-backup")?.addEventListener("click", () => {
    if (!room.hidden && !persistenceBusy && !transferBusy) {
      try { el("import-file").click(); }
      catch { status.textContent = "The file picker could not be opened. Your drawing is unchanged. Please try again."; }
    }
  });
  el("import-file")?.addEventListener("change", () => {
    const file = el("import-file").files?.[0];
    if (file) void runTransfer(async () => { try { await importBackup(file); } finally { el("import-file").value = ""; } });
  });
  window.HerSecretGardenArtStudio = Object.freeze({
    requestLeave() {
      finish(true);
      return !isDirty() || window.confirm("Leave the studio for now? Your unsaved artwork will stay here while you explore, but reloading or closing this page will lose unsaved changes. Use Save to keep them in this browser.");
    },
    suspend() {
      finish(true); window.cancelAnimationFrame(frame); frame = 0;
      window.requestAnimationFrame(() => {
        const welcome = document.getElementById("welcome");
        const focused = document.activeElement;
        if (room.hidden && welcome && !welcome.hidden && (focused === document.body || room.contains(focused))) document.querySelector('[data-welcome-destination="enchantedArtStudio"]')?.focus({ preventScroll: true });
      });
    },
    resume() {
      applyView(); invalidate(); el("title")?.focus({ preventScroll: true });
      if (!persistenceBusy && !transferBusy) void refreshGallery();
    }
  });
  void refreshGallery();
  applyView();
  refresh();
})();
