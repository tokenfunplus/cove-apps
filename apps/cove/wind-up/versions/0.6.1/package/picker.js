let serial = 0;
let dismiss;

// Keep the original select as the source for each form's value and change handler.
export function enhancePickers(root) {
  dismiss?.();
  for (const source of root.querySelectorAll('select:not(.picker-source)')) {
    const label = source.closest('label');
    const id = 'picker-' + ++serial;
    const field = document.createElement('span');
    const control = document.createElement('span');
    const trigger = document.createElement('button');
    const list = document.createElement('span');
    field.className = 'picker';
    control.className = 'picker-control';
    trigger.type = 'button';
    trigger.id = id;
    trigger.className = 'picker-trigger';
    trigger.setAttribute('role', 'combobox');
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-controls', id + '-list');
    trigger.setAttribute('aria-expanded', 'false');
    list.id = id + '-list';
    list.className = 'picker-list';
    list.setAttribute('role', 'listbox');
    list.tabIndex = -1;
    list.hidden = true;

    // The visible label must activate only the replacement control.
    (label || source).replaceWith(field);
    if (label) {
      label.id ||= id + '-label';
      label.htmlFor = id;
      trigger.setAttribute('aria-labelledby', label.id);
      list.setAttribute('aria-labelledby', label.id);
      field.append(label);
    } else if (source.hasAttribute('aria-label')) {
      trigger.setAttribute('aria-label', source.getAttribute('aria-label'));
      list.setAttribute('aria-label', source.getAttribute('aria-label'));
    }
    source.classList.add('picker-source');
    source.tabIndex = -1;
    source.setAttribute('aria-hidden', 'true');
    source.addEventListener('focus', () => trigger.focus());
    source.addEventListener('click', event => event.preventDefault());
    control.append(source, trigger, list);
    field.append(control);

    const options = Array.from(source.options, (option, index) => {
      const row = document.createElement('span');
      row.className = 'picker-option';
      row.id = id + '-' + index;
      row.setAttribute('role', 'option');
      if (option.disabled) row.setAttribute('aria-disabled', 'true');
      row.textContent = option.label;
      row.onclick = () => choose(index);
      row.onpointermove = event => {
        if (event.pointerType === 'mouse' && !option.disabled) highlight(index, false);
      };
      list.append(row);
      return row;
    });
    let active, events, resize;
    function sync() {
      trigger.textContent = source.selectedOptions[0]?.label || '';
      trigger.disabled = source.disabled || !options.length;
      options.forEach((row, index) => row.setAttribute('aria-selected', String(index === source.selectedIndex)));
    }
    function reveal() {
      const row = options[active];
      if (!row) return;
      const top = row.offsetTop - 4;
      const bottom = row.offsetTop + row.offsetHeight + 4;
      if (top < list.scrollTop) list.scrollTop = top;
      else if (bottom > list.scrollTop + list.clientHeight) list.scrollTop = bottom - list.clientHeight;
    }
    function highlight(index, scroll = true) {
      options[active]?.classList.remove('is-active');
      active = index;
      options[index].classList.add('is-active');
      trigger.setAttribute('aria-activedescendant', options[index].id);
      if (scroll) reveal();
    }
    function place() {
      if (list.hidden) return;
      const frame = root.getBoundingClientRect();
      const anchor = trigger.getBoundingClientRect();
      const top = Math.max(0, frame.top);
      const bottom = Math.min(innerHeight, frame.bottom);
      const above = anchor.top - top - 15;
      const below = bottom - anchor.bottom - 15;
      const width = Math.min(Math.max(anchor.width, 180), root.clientWidth - 24);
      const left = Math.max(12, Math.min(anchor.left - frame.left, root.clientWidth - width - 12));
      list.style.width = width + 'px';
      list.style.left = (frame.left + left - anchor.left) + 'px';
      list.classList.toggle('opens-up', below < list.scrollHeight + 4 && above > below);
      list.style.maxHeight = Math.max(52, above, below) + 'px';
      reveal();
    }
    function close(restore = false) {
      if (list.hidden) return;
      events.abort();
      resize.disconnect();
      dismiss = null;
      list.hidden = true;
      trigger.setAttribute('aria-expanded', 'false');
      trigger.removeAttribute('aria-activedescendant');
      if (restore && trigger.isConnected && root.open) trigger.focus({preventScroll:true});
    }
    function choose(index) {
      if (source.disabled || !options[index] || source.options[index].disabled) return;
      close(true);
      if (source.selectedIndex === index) return;
      source.selectedIndex = index;
      source.dispatchEvent(new Event('input', {bubbles:true}));
      source.dispatchEvent(new Event('change', {bubbles:true}));
    }
    function open() {
      if (!list.hidden || trigger.disabled) return;
      dismiss?.();
      dismiss = close;
      events = new AbortController();
      const {signal} = events;
      const outside = event => { if (!field.contains(event.target)) close(); };
      document.addEventListener('pointerdown', outside, {capture:true, signal});
      document.addEventListener('focusin', outside, {capture:true, signal});
      root.addEventListener('close', () => close(), {signal});
      root.addEventListener('cancel', event => { event.preventDefault(); close(true); }, {signal});
      root.addEventListener('scroll', place, {passive:true, signal});
      resize = new ResizeObserver(() => {
        const anchor = trigger.getBoundingClientRect();
        const frame = root.getBoundingClientRect();
        if (anchor.bottom > frame.bottom || anchor.top < frame.top)
          root.scrollTop += anchor.top - frame.top - (frame.height - anchor.height) / 2;
        place();
      });
      resize.observe(root);
      resize.observe(trigger);
      trigger.focus({preventScroll:true});
      trigger.setAttribute('aria-expanded', 'true');
      list.hidden = false;
      highlight(Math.max(0, source.selectedIndex));
      place();
    }
    function move(from, step) {
      for (let i = from; i >= 0 && i < options.length; i += step) {
        if (!source.options[i].disabled) return highlight(i);
      }
    }
    trigger.onclick = () => list.hidden ? open() : close(true);
    trigger.onkeydown = event => {
      const key = event.key;
      if (event.isComposing) return;
      if (key === 'Tab') return close();
      if (key === 'Escape' && list.hidden) return;
      if (!['Escape','Enter',' ','ArrowDown','ArrowUp','Home','End'].includes(key)) return;
      event.preventDefault();
      event.stopPropagation();
      if (key === 'Escape') return close(true);
      if (key === 'Enter' || key === ' ') return list.hidden ? open() : choose(active);
      if (list.hidden) open();
      if (key === 'Home') move(0, 1);
      if (key === 'End') move(options.length - 1, -1);
      if (key === 'ArrowDown') move(active + 1, 1);
      if (key === 'ArrowUp') move(active - 1, -1);
    };
    list.onmousedown = event => event.preventDefault();
    source.addEventListener('change', () => { close(); sync(); });
    sync();
  }
}
