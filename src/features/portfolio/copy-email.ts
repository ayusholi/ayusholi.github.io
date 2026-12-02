// The "Copy" button next to an email address: #copy-email (data-copy holds the
// address), its .copy__label, and a #copy-status live region. Shared by the
// archive and the homepage.
export function initCopyEmail() {
  const copyBtn = document.getElementById("copy-email") as HTMLElement | null;
  if (copyBtn) {
    const label = copyBtn.querySelector(".copy__label") as HTMLElement;
    const status = document.getElementById("copy-status") as HTMLElement;
    let resetTimer = 0;
    copyBtn.addEventListener("click", async () => {
      const email = copyBtn.dataset.copy as string;
      let ok = false;
      try { await navigator.clipboard.writeText(email); ok = true; } catch {
        // older browsers / blocked Clipboard API: copy through a temporary field
        const field = Object.assign(document.createElement("textarea"), { value: email });
        field.setAttribute("readonly", "");
        field.style.cssText = "position:fixed;opacity:0";
        document.body.appendChild(field);
        field.select();
        try { ok = document.execCommand("copy"); } catch {}
        field.remove();
      }
      label.textContent = ok ? "Copied ✓" : "Copy failed";
      status.textContent = ok ? "Email address copied" : `Couldn't copy. The address is ${email}`;
      copyBtn.classList.toggle("is-copied", ok);
      clearTimeout(resetTimer);
      resetTimer = window.setTimeout(() => {
        label.textContent = "Copy";
        status.textContent = "";
        copyBtn.classList.remove("is-copied");
      }, 2000);
    });
  }
}
