// Preserve native labels, arrow keys and form values, including when the bench is redrawn.
(() => {
  function openChoice(select) {
    if (!select.options.length || select.disabled || document.querySelector(".cv-choice[open]")) return;
    const picker = document.createElement("dialog");
    picker.className = "cv-choice";
    picker.innerHTML = '<header class="cv-caption"><b id="choice-title"></b><button type="button" class="sq">×</button></header><div role="listbox"></div>';
    const heading = picker.querySelector("b");
    heading.textContent = select.getAttribute("aria-label") || select.labels[0]?.firstChild?.textContent || select.id;
    picker.setAttribute("aria-labelledby", heading.id);
    const close = picker.querySelector("button");
    close.setAttribute("aria-label", Words.t("cancel"));
    close.onclick = () => picker.close();
    const list = picker.querySelector("[role=listbox]");
    list.setAttribute("aria-labelledby", heading.id);
    const rows = [];
    for (const option of select.options) {
      if (option.hidden) continue;
      const row = document.createElement("button");
      row.type = "button";
      row.setAttribute("role", "option");
      row.textContent = option.label;
      row.setAttribute("aria-selected", String(option.selected));
      if (option.selected) row.className = "green";
      row.tabIndex = option.selected ? 0 : -1;
      row.disabled = option.disabled;
      row.onclick = () => {
        picker.close();
        if (!select.isConnected || select.selectedIndex === option.index) return;
        select.selectedIndex = option.index;
        for (const type of ["input","change"]) select.dispatchEvent(new Event(type,{bubbles:true}));
      };
      list.append(row);
      if (!row.disabled) rows.push(row);
    }
    if (!rows.length) return;
    let prefix = "", last = 0;
    list.onkeydown = (e) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const i = rows.indexOf(e.target);
      let target = {ArrowDown:i+1,ArrowUp:i-1,Home:0,End:rows.length-1}[e.key];
      if (e.key.length === 1 && e.key !== " ") {
        prefix = (e.timeStamp - last < 650 ? prefix : "") + e.key.toLocaleLowerCase();
        last = e.timeStamp;
        target = rows.findIndex(row => row.textContent.toLocaleLowerCase().startsWith(prefix));
        if (target < 0) return;
      }
      if (!Number.isInteger(target)) return;
      e.preventDefault();
      if (i >= 0) rows[i].tabIndex = -1;
      const row = rows[(target + rows.length) % rows.length];
      row.tabIndex = 0;
      row.focus();
    };
    picker.onclick = e => {
      if (e.target !== picker) return;
      const {left,top,right,bottom} = picker.getBoundingClientRect();
      if (e.clientX < left || e.clientX > right || e.clientY < top || e.clientY > bottom) picker.close();
    };
    picker.onclose = () => {
      picker.remove();
      if (select.isConnected) select.focus({preventScroll:true});
    };
    document.body.append(picker);
    picker.showModal();
    const current = rows.find(row => row.tabIndex === 0) || rows[0];
    current.tabIndex = 0;
    current.focus();
    current.scrollIntoView({block:"nearest"});
  }
  function trigger(event) {
    if (!(event.target instanceof HTMLSelectElement) || event.target.multiple || event.defaultPrevented) return;
    if (event.type === "keydown" && !["Enter"," ","F4"].includes(event.key) &&
        !(event.key === "ArrowDown" && event.altKey)) return;
    if (event.button > 0 || typeof HTMLDialogElement === "undefined") return;
    event.preventDefault();
    if (event.type === "mousedown") event.target.focus();
    else openChoice(event.target);
  }
  for (const type of ["mousedown","click","keydown"]) document.addEventListener(type,trigger);
})();
