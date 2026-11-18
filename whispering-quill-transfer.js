/* Local writing backup/restore UI. No fetch, remote uploads, or storage resets. */
(() => {
  "use strict";
  const storage = window.HerSecretGardenWhisperingQuillStorage;
  const quill = window.HerSecretGardenWhisperingQuill;
  const root = document.getElementById("whisperingQuill");
  const download = document.getElementById("quill-backup-download");
  const restore = document.getElementById("quill-backup-restore");
  const input = document.getElementById("quill-backup-file");
  const notice = document.getElementById("quill-backup-status");
  const dialog = document.getElementById("quill-restore-dialog");
  if (!storage || !quill || !root || !download || !restore || !input || !notice || !dialog) return;
  const summary = document.getElementById("quill-restore-summary");
  const result = document.getElementById("quill-restore-status");
  const confirm = document.getElementById("quill-restore-confirm");
  const cancel = document.getElementById("quill-restore-cancel");
  const choices = [...dialog.querySelectorAll('input[name="quill-restore-drafts"]')];
  let busy = false, pendingText = null, preview = null;
  const allowed = () => {
    if (busy) return false;
    if (!quill.canTransferWriting()) {
      notice.textContent = "Close the writing editor first. Resolve its Save or unsaved-change prompt, then try again. Your text stays here.";
      return false;
    }
    return true;
  };
  const setBusy = value => {
    busy = value;
    [download, restore, confirm, cancel, ...choices].forEach(control => { control.disabled = value; });
  };
  const updateChoice = () => {
    const choice = choices.find(control => control.checked)?.value || "skip";
    const count = preview ? preview.pages.length + (choice === "library" ? preview.drafts.length : 0) : 0;
    confirm.textContent = `Add ${count} new Library page${count === 1 ? "" : "s"}`;
    confirm.disabled = busy || !count;
  };
  choices.forEach(control => control.addEventListener("change", updateChoice));
  download.addEventListener("click", async () => {
    if (!allowed()) return;
    setBusy(true); notice.textContent = "Gathering a consistent copy of saved writing on this device…";
    try {
      const text = await storage.exportBackup();
      const url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
      const link = document.createElement("a"), now = new Date();
      const date = `${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`;
      link.href = url; link.download = `whispering-quill-${date}.quill-backup.json`;
      link.hidden = true; document.body.append(link);
      try { link.click(); } finally { link.remove(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
      notice.textContent = "Backup download requested. It contains saved writing only, is private, and is not encrypted. Your device's writing was not changed.";
    } catch (error) { notice.textContent = error?.message || "The complete backup could not be read. Nothing was changed or downloaded."; }
    finally { setBusy(false); }
  });
  restore.addEventListener("click", () => { if (allowed()) { input.value = ""; input.click(); } });
  input.addEventListener("change", async () => {
    if (!allowed()) { input.value = ""; return; }
    const file = input.files?.[0]; pendingText = null; preview = null;
    if (!file) return;
    setBusy(true);
    try {
      if (!/\.quill-backup\.json$/i.test(file.name) || !["", "application/json", "text/plain"].includes(file.type) || file.size > storage.backupMaxBytes || !file.size) {
        throw new Error("Choose a .quill-backup.json file no larger than 16 MiB. Nothing was imported.");
      }
      const text = await file.text(), data = storage.validateBackup(text);
      if (!quill.canTransferWriting()) throw new Error("The editor opened while reading the file. Close it before restoring. Nothing was imported.");
      pendingText = text; preview = data;
      choices.forEach(control => { control.checked = control.value === "skip"; });
      summary.textContent = `${data.pages.length} saved Library page(s) and ${data.drafts.length} draft(s) found. All incoming Library pages will be added as separate new pages. Incoming drafts are skipped unless you choose to add them as new Library pages. Nothing will replace existing writing.`;
      result.textContent = "Review your choice, then confirm. No data has been written.";
      setBusy(false); updateChoice();
      dialog.showModal(); cancel.focus({ preventScroll: true });
    } catch (error) { pendingText = null; preview = null; notice.textContent = error?.message || "This backup could not be read. Nothing was imported."; }
    finally { input.value = ""; setBusy(false); updateChoice(); }
  });
  confirm.addEventListener("click", async () => {
    if (!allowed() || !pendingText || !preview || !dialog.open) return;
    const choice = choices.find(control => control.checked)?.value || "skip";
    setBusy(true); result.textContent = "Adding new pages in one protected transaction. Please wait…";
    try {
      const imported = await storage.restoreBackup(pendingText, choice);
      notice.textContent = `Added ${imported.added} new Library page(s); skipped ${imported.skippedDrafts} incoming draft(s). Existing pages and drafts were not replaced.`;
      dialog.close(); pendingText = null; preview = null;
      root.dispatchEvent(new CustomEvent("whispering-quill-restored"));
      restore.focus({ preventScroll: true });
    } catch (error) { result.textContent = `Restore did not complete. No pages were imported. ${error?.message || "Check available device storage and retry."}`; }
    finally { setBusy(false); updateChoice(); }
  });
  const dismiss = () => {
    if (busy) return;
    pendingText = null; preview = null; input.value = ""; dialog.close(); restore.focus({ preventScroll: true });
  };
  cancel.addEventListener("click", dismiss);
  dialog.addEventListener("cancel", event => { event.preventDefault(); dismiss(); });
})();
