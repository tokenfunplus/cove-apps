(() => {
  const paths = {
    calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-12 5 2 2 4-4"/>',
    video: '<rect x="2" y="5" width="14" height="14" rx="3"/><path d="m16 10 6-3v10l-6-3"/>',
    audio: '<path d="M3 10v4M8 6v12M13 3v18M18 7v10M23 11v2"/>',
    brush: '<path d="M8 14 19 3q4-2 2 2L11 17M9 14C3 11 5 19 2 20q11 2 9-4z"/>',
    search: '<circle cx="10" cy="10" r="7.4"/><path d="m16 16 5 5"/>',
    pen: '<path d="M3 21l1-6L16 3q1.5-1.5 3 0l2 2q1.5 1.5 0 3L9 20zM14 5l5 5M4 15l5 5"/>',
    duo: '<circle cx="8" cy="8" r="4"/><path d="M1 20v-1c0-7 14-7 14 0v1m0-16a4 4 0 0 1 0 8m3 3q5 1 5 5"/>',
    sound: '<path d="M3 9h4l5-5v16l-5-5H3zm13-1q3 4 0 8m3-11q6 7 0 14"/>',
    mute: '<path d="M3 9h4l5-5v16l-5-5H3zm13 1 5 5m0-5-5 5"/>',
    book: '<rect x="5" y="3" width="16" height="18" rx="3"/><path d="M3 8h4m-4 4h4m-4 4h4m4-7h6m-6 4h4"/>',
    help: '<path stroke-width="3.2" d="M7.5 8C7 1.5 17 1 17 7q0 3-3.3 4.3Q12 12 12 14"/><circle cx="12" cy="19.5" r=".9"/>',
    replay: '<path d="M3 4v6h6M3 10a9 9 0 1 1 .8 7"/>',
    next: '<path d="M3 12h17m-7-7 7 7-7 7"/>',
    enter: '<path d="m3 11 17-8-4 18-5.5-7zM11 14l5-6"/>',
    skip: '<path d="M5 5v14l10-7zM19 5v14" fill="currentColor"/>',
    hint: '<path d="M9 17c0-3-4-3-4-8a7 7 0 0 1 14 0c0 5-4 5-4 8zM10 21h4"/><path d="M9 9q0-2 2-2"/>',
    timer: '<circle cx="12" cy="13.5" r="8.3"/><path d="M10 2h4m-2 0v3m6 2 2-2m-8 5v4l2 1"/>',
    close: '<path d="m5 5 14 14M19 5 5 19"/>',
    undo: '<path d="m8 4-6 6 6 6M3 10h11q7 0 7 6v2"/>',
    redo: '<path d="m16 4 6 6-6 6m5-6H10q-7 0-7 6v2"/>',
    erase: '<path d="M3 12 13 2l9 9-10 10H8l-5-5q-2-2 0-4zm4-4 9 9m-5 4h10"/>',
    mirror: '<path d="M12 2v3m0 4v6m0 4v3M2 17 8 6v12H2zm20 0L16 6v12h6z"/>',
    clear: '<path d="M3 6h18M9 5V3h6v2M5 6l1 15h12l1-15m-9 4v7m4-7v7"/>',
    check: '<path d="m4 12 5 6L20 6"/>',
    save: '<path d="M4 4q0-1 2-1h12q2 0 2 1v17l-8-5-8 5z"/>',
    download: '<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
    chat: '<path d="M3 19V8q0-5 5-5h8q5 0 5 5v5q0 5-5 5H9l-6 3zM8 9h8m-8 4h5"/>',
    bolt: '<path fill="#ffdb40" d="M14 2 4 14h7l-1 8 10-13h-7z"/>',
    magic: '<path d="M3 17 14 6l4 4L7 21H3zM11 9l4 4M6 2v5M3.5 4.5h5M19 15v5m-2.5-2.5h5M20 2v2"/>',
    tag: '<path d="M3 3h9l10 10-9 9L3 12z"/><circle cx="8.5" cy="8.5" r="1"/>',
    phone: '<rect x="5" y="2" width="14" height="20" rx="3"/><path d="M11 18h2"/>',
    mac: '<rect x="3" y="4" width="18" height="14" rx="2"/><path d="M1 20h22"/>',
    star: '<path fill="#ffd541" d="M11 2q1-2 2 0l3 5 6 1q2 .3.5 2l-4.4 4.6.9 6q.2 2-2 1L12 19l-5.5 2.6q-1.8.8-1.5-1l.9-6L1.5 10Q0 8 2 8l6-1z"/><path d="M9 11v1m6-1v1m-4 2q1 1.6 2 0"/>',
    fire: '<path fill="#ff7656" d="M10 1q8 4 7 12 3-1 3-4c5 10-3 14-8 14S0 19 4 10q1 2 3 2C5 7 13 7 10 1Z"/><path stroke="none" fill="#ffe158" d="M12 22c-6 0-4-6-1-7l1 2q2-1 2-4c4 6 2 9-2 9Z"/>',
  };
  globalThis.icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" stroke="currentColor" stroke-width="${['star','fire'].includes(name)?1.55:2.4}" stroke-linejoin="round" stroke-linecap="round" fill="none">${paths[name]}</svg>`;
  document.querySelectorAll('[data-icon]').forEach(el => el.outerHTML = icon(el.dataset.icon));
  document.querySelector('#sky').innerHTML = `
    <svg class="cloud a" viewBox="0 0 206 95"><path d="M5 84q-11-41 36-42c7-53 76-51 91-4q22-14 37 13c42-4 42 33 27 33z"/></svg>
    <svg class="cloud b" viewBox="0 0 226 84"><path d="M6 78q-6-37 45-30c5-22 30-23 40-14C111-16 196-4 191 46q33-6 31 32Z"/></svg>
    <svg class="plane" viewBox="0 0 255 218" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path stroke="currentColor" opacity=".5" stroke-width="3" stroke-dasharray="7 10" d="M-4 187c145 62 177-72 91-49-52 13 19 88 89-55"/>
      <g stroke="#252345" stroke-width="3.5"><path fill="#fff" d="M125 56 230 16l-22 93-32-29-18 13 6-23Z"/>
      <path fill="#acc3ef" d="m230 16-66 54-6 23 18-13-6-7Z"/><path d="m170 73-12 20"/></g>
    </svg>
    <svg class="spark" viewBox="0 0 80 103" fill="#ffdb50" stroke="#252345" stroke-width="4" stroke-linejoin="round">
      <path d="M47 4Q50 33 73 39Q48 45 42 72Q37 46 16 37Q40 33 47 4Z"/><path fill="white" d="M18 68Q19 80 31 84Q19 86 15 99Q14 87 4 82Q14 80 18 68Z"/>
    </svg>
    <svg class="curl" viewBox="0 0 158 122" fill="none" stroke="#695af5" stroke-width="7" stroke-linecap="round">
      <path d="M5 104C65 30 119 51 86 87C51 129 47 29 143 14"/>
    </svg>
    <svg class="burst" viewBox="0 0 101 101" fill="none" stroke-width="7" stroke-linecap="round"><path stroke="#ff806c" d="M5 53l41 12M27 12l36 36M82 10l1 29"/></svg>`;
})();
