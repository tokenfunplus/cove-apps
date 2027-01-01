(() => {
  function show(select) {
    const panel = document.createElement('div');
    panel.className = 'cv-choice';
    panel.popover = 'auto';
    panel.setAttribute('role', 'listbox');
    panel.setAttribute('aria-label', select.getAttribute('aria-label'));
    const rows = Array.from(select.options, (option) => {
      const row = document.createElement('button');
      row.type = 'button';
      row.lang = option.lang;
      row.textContent = option.label;
      row.setAttribute('role', 'option');
      row.setAttribute('aria-selected', String(option.selected));
      row.tabIndex = option.selected ? 0 : -1;
      row.onclick = () => {
        panel.hidePopover();
        select.focus({ preventScroll: true });
        if (option.selected) return;
        select.value = option.value;
        select.dispatchEvent(new Event('change', { bubbles: true }));
      };
      panel.append(row);
      return row;
    });
    panel.onkeydown = (e) => {
      e.stopPropagation();
      if (e.key === 'Escape') {
        e.preventDefault();
        panel.hidePopover();
        select.focus({ preventScroll: true });
        return;
      }
      const i = rows.indexOf(e.target);
      const next = { ArrowDown: i + 1, ArrowUp: i - 1, Home: 0, End: rows.length - 1 }[e.key];
      if (e.key === 'Tab') panel.hidePopover();
      if (!Number.isInteger(next)) return;
      e.preventDefault();
      const row = rows[(next + rows.length) % rows.length];
      e.target.tabIndex = -1;
      row.tabIndex = 0;
      row.focus();
    };
    panel.addEventListener('toggle', (e) => {
      if (e.newState === 'closed') panel.remove();
    });
    select.after(panel);
    panel.showPopover();
    const box = select.getBoundingClientRect();
    panel.style.minWidth = box.width + 'px';
    panel.style.left =
      Math.max(4, Math.min(innerWidth - panel.offsetWidth - 4, box.right - panel.offsetWidth)) + 'px';
    panel.style.top =
      (box.bottom + panel.offsetHeight + 4 < innerHeight
        ? box.bottom + 3
        : Math.max(4, box.top - panel.offsetHeight - 3)) + 'px';
    rows[select.selectedIndex].focus({ preventScroll: true });
  }

  function open(e) {
    if (!e.target.matches?.('#language') || e.button > 0 || e.defaultPrevented) return;
    if (e.type === 'keydown' && !['Enter', ' ', 'F4', 'ArrowDown', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    e.target.focus({ preventScroll: true });
    if (e.type !== 'mousedown') show(e.target);
  }
  if (HTMLElement.prototype.showPopover) {
    for (const event of ['mousedown', 'click', 'keydown']) document.addEventListener(event, open);
  }
})();
