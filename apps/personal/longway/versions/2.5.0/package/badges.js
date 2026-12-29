// Painted enamel buttons use the same palette as the trail models.
window.badgeArt = (key) => {
  const marks = {
    pack: `<path d="M15 27q0-12 9-15h16q10 3 10 15l3 23q-7 10-37 5z" fill="#743c26"/>
   <path fill="#b86935" d="M14 31q-1-12 9-12h18q7 2 7 10v22q-15 6-32 1Z"/>
   <path d="M18 19c-10-1-11-12-1-12h28c9 1 8 13 0 13Z" fill="#58a09a"/>
   <path d="M18 8c5 2 5 10-1 11-5-1-6-9 0-8 3 1 2 4 0 4m7-8v13m17-13v13" fill="none"/>
   <path d="M11 38v10q0 4 6 4l-1-17q-5-1-5 3ZM48 34l1 16h4q3-7 0-15z" fill="#a0502e"/>
   <path fill="#db9650" d="M14 23q17-5 34 0v8l-16 7-17-5Z"/>
   <path fill="#82412b" d="m21 37 1 13 21-1-1-13z"/><path fill="#d5853e" d="m21 37 21-1v5l-10 3-11-2z"/>
   <path fill="#82412b" d="M23 20h5v12h-5zm15 0h5v12h-5z"/><path fill="#ffcc66" d="M22 28h7v5h-7zm15 0h7v5h-7zm-7 13h5v6h-5z"/>`,
    map: `<path fill="#ca9c5a" d="M5 17 23 9l17 7 15-6 4 35-18 10-18-6-16 6Z"/><path fill="#ffedb5" d="m5 15 18-6 17 6 15-6 3 32-17 10-18-6-16 7Z"/>
   <path fill="#d3ba79" stroke="none" d="m23 10 17 6v34l-17-6z"/><path fill="#62a8ae" stroke="none" d="M7 25q9 14 23 4t25-11l1 12Q44 25 34 35T8 33"/>
   <path d="m9 24 6-8 6 8zm18 2 6-9 5 11z" fill="#558359"/><path fill="none" stroke="#9b5331" stroke-dasharray="2 4" d="M14 42q13-13 17-3t17-6"/>
   <path fill="#cf5934" d="M39 21a9 9 0 0 1 18 0q0 6-9 14-9-9-9-14"/><circle cx="48" cy="21" r="3" stroke="none" fill="#ffefbb"/>`,
    book: `<path fill="#803a23" d="M14 14 43 7q5-1 6 4l7 39-34 8q-6 0-7-8L9 20q0-5 5-6Z"/>
   <path fill="#f7dca8" d="m50 41 4 8-32 7q-8-2-3-8z"/><path fill="#437663" d="M13 13 43 6q4-1 5 3l6 33-35 8-4 3-6-35q0-4 4-5Z"/>
   <path d="m15 13 6 36" fill="none" stroke="#ffc468" stroke-width="3"/>
   <path d="m28 23 6-9 10 6-3 12-10 2z" fill="#f5ce7b"/><path d="m30 27 4-6 6 4-5 4z" fill="#a35430"/>
   <path d="m35 47 2 12 4-4 4 2-2-12z" fill="#dd6a39"/><path fill="#93442a" d="m45 25 10-2 2 9-11 2q-4-3-1-9"/><circle fill="#ffe092" cx="48" cy="29" r="2"/>`,
    camp: `<path fill="#934425" d="m9 49 46-7 1 7-45 8Zm3-8 42 11-1 6L9 48Z"/><path fill="#ef7434" d="M19 42q-8-12 5-26 1 10 5 9L35 5q8 5 7 23l7-9q8 14-6 24-12 7-24-1Z"/><path fill="#ffdc66" stroke="none" d="M25 43q-5-5 3-15l2 6 6-14q2 11 1 15l5-3q2 14-17 11"/>`,
    mail: `<path fill="#bd733d" d="m7 21 23-13 27 14v27H7Z"/><path fill="#fef0bc" d="M12 12h38v29H12z"/><path d="M19 19h25M19 25h20" stroke="#b88f53"/><path fill="#ebbb70" d="m6 21 26 16 25-15v28H6z"/><path fill="#ffde95" d="m7 50 24-19 25 19z"/><circle fill="#b94927" cx="32" cy="36" r="7"/>`,
  }
  return (
    '<svg viewBox="0 0 64 64" aria-hidden="true" stroke-width="2.2" stroke="#493021" stroke-linecap="round" stroke-linejoin="round">' +
    marks[key] +
    '</svg>'
  )
}
window.dialArt =
  '<svg class="dial" viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="37" fill="#193c36" stroke="#fce29d" stroke-width="2"/><circle cx="40" cy="40" r="32" stroke="#d4aa67" fill="none"/><circle cx="40" cy="40" r="29" fill="none" stroke="#ffdf93" stroke-width="3" stroke-dasharray="1 6.59"/><path fill="#d6a35c" d="M40 17 44 36 63 40 44 44 40 63 36 44 17 40 36 36Z"/><path fill="#ffe1a1" d="M23 23 40 35 57 23 45 40 57 57 40 45 23 57 35 40Z"/><g class="needle"><path d="M40 10 47 40 40 70 33 40Z" fill="#fff3cc" stroke="#392d21"/><path fill="#da5826" d="M40 10 47 40H33Z"/><path fill="#502917" opacity=".26" d="M40 10V70L47 40Z"/></g><circle cx="40" cy="40" r="4" stroke="#936328" fill="#fff09e"/></svg>'
