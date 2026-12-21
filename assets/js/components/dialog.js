// Dialogs use the native <dialog> element (focus trap, Escape and inert page for free).
// Open: <button data-dialog-open="id">. Close: <button data-dialog-close> inside it.
// Clicking the backdrop closes it. Focus returns to the opening button.

export function initDialogs(root = document) {
  for (const opener of root.querySelectorAll('[data-dialog-open]')) {
    const dialog = document.getElementById(opener.dataset.dialogOpen);
    if (!dialog || typeof dialog.showModal !== 'function') {
      opener.hidden = true; // very old browsers: hide rather than break
      continue;
    }
    opener.setAttribute('aria-haspopup', 'dialog');
    opener.addEventListener('click', () => dialog.showModal());
    dialog.addEventListener('close', () => opener.focus());
  }
  for (const dialog of root.querySelectorAll('dialog.dialog')) {
    dialog.addEventListener('click', (e) => {
      if (e.target === dialog) dialog.close();
    });
    for (const b of dialog.querySelectorAll('[data-dialog-close]'))
      b.addEventListener('click', () => dialog.close());
  }
}
