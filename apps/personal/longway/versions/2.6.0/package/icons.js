const icon = (key, size = 21) => {
  const glyphs = {
    flower:
      'M12 15v7m0-1q5 0 6-4-4 0-6 4zm0-1q-5 0-6-4 4 0 6 4zM12 5c-4-8-10 2-5 3-7 4 2 10 5 4 3 6 12 0 5-4 5-3-1-11-5-3zM13 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
    paws: 'M8 12q4-5 8 0c2 2 6 6 3 8s-4-1-7-1-4 3-7 1 1-6 3-8z M10 5a1.6 2.4 0 1 0-3 0 1.6 2.4 0 1 0 3 0 M17 5a1.6 2.4 0 1 0-3 0 1.6 2.4 0 1 0 3 0 M5 10a1.4 2 0 1 0-2.8 0 1.4 2 0 1 0 2.8 0 M22 10a1.4 2 0 1 0-2.8 0 1.4 2 0 1 0 2.8 0',
    wagon:
      'M2 17h20M5 17V9m14 8V9M2 8l3-5h14l3 5q-2 4-5 1-2 3-5 0-3 3-5 0-3 3-5-1zM6 21a2 2 0 1 0 0-4 2 2 0 1 0 0 4M18 21a2 2 0 1 0 0-4 2 2 0 1 0 0 4',
    chat: 'M4 16q-5-12 8-12t8 12q-3 4-11 3l-5 2z M8 11h.1M12 11h.1M16 11h.1',
    mic: 'M9 5a3 3 0 1 1 6 0v7a3 3 0 1 1-6 0z M5 10v2a7 7 0 0 0 14 0v-2M12 19v3m-3 0h6',
    sound: 'M3 9h4l5-4v14l-5-4H3z M16 8q4 4 0 8 M19 5q6 7 0 14',
    mute: 'M3 9h4l5-4v14l-5-4H3z M16 10l5 5m0-5-5 5',
    camera:
      'M2 9q0-2 2-2h3l2-3h6l2 3h3q2 0 2 2v9q0 2-2 2H4q-2 0-2-2z M16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M19 10h.1',
    settings:
      'M3 6h3m4 0h11M3 12h11m4 0h3M3 18h5m4 0h9M10 6a2 2 0 1 0-4 0 2 2 0 1 0 4 0M18 12a2 2 0 1 0-4 0 2 2 0 1 0 4 0M12 18a2 2 0 1 0-4 0 2 2 0 1 0 4 0',
    map: 'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zm7-3v15m6-12v15',
    pack: 'M9 5a3 3 0 0 1 6 0 M5 20V11q0-6 7-6t7 6v9q0 1-1 1H6q-1 0-1-1 M8 21v-7h8v7M9 10h6M3 14v4m18-4v4',
    book: 'M5 5q0-2 2-2h12v18H7a2 2 0 0 1-2-2z M5 19q0-2 2-2h12 M9 3v14 M12 7h4',
    camp: 'M2 20h20L10 3m4 0L2 20m6 0 4-7 4 7M4 4v4m-2-2h4m13-2v4m-2-2h4',
    play: 'M7 4l12 8-12 8z',
    pause: 'M7 5h2v14H7zM15 5h2v14h-2z',
    close: 'M6 6l12 12M6 18 18 6',
    next: 'M9 5l7 7-7 7',
    back: 'M14 5l-7 7 7 7',
    mail: 'M2 5h20v14H2z M2 5l10 8 10-8',
    feather: 'M3 21 15 9M7 17l1-8 5-5q7-5 8 3l-1 4-4 1 2 1-5 4z',
    sun: 'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0 M12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
    moon: 'M19 16a9 9 0 0 1-10-13A9.5 9.5 0 1 0 19 16Z M18 3v6m-3-3h6',
    rain: 'M5 15A5 5 0 1 1 8 5a6 6 0 0 1 10 3q7 3 1 7M9 14l-2 5m7-5-3 8m7-5-2 4',
    check: 'M4 12l5 5L20 6',
    flag: 'M5 22V3q4-2 8 0t7 0v10q-3 2-7 0t-8 0',
    spark: 'M12 2q1 9 10 10-9 1-10 10-1-9-10-10Q11 11 12 2Z',
    share: 'M5 9H3v12h18V9h-2M12 15V2M7 7l5-5 5 5',
    download: 'M3 16v5h18v-5M12 15V2m-5 8 5 5 5-5',
    left: 'M3 12h18M10 5l-7 7 7 7',
    trail: 'M1 19 9 6l7 13zm12-5 3-4 7 9h-7 M6 11l3 2 2-3 M19 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
    focus: 'M3 9V3h6M15 3h6v6M3 15v6h6M15 21h6v-6 M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0',
  }
  return (
    '<svg width="' +
    size +
    '" height="' +
    size +
    '" viewBox="0 0 24 24" fill="' +
    (key === 'pause' || key === 'play' ? 'currentColor' : 'none') +
    '" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
    glyphs[key] +
    '"/></svg>'
  )
}
