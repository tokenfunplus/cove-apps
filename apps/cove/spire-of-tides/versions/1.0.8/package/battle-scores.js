// Short opening figures identify the encounter before the first counter lands.
export const battleScores = {
  skirmish: {
    title: ['Breakwater Blades', '破浪短兵'], bpm: 154, lead: 'pulse', harmony: 'triangle',
    chords: ['E3 G3 B3','C3 E3 G3','D3 F#3 A3','B2 D#3 F#3',
      'E3 G3 B3','G2 B2 D3','A2 C3 E3','B2 D#3 F#3'],
    melody: [
      'E5 . B4 E5 G5 - F#5 E5','D5 C5 . G4 C5 E5 - .','F#5 A5 . F#5 E5 D5 . A4','B4 . F#5 D#5 - C5 B4 .',
      'E5 B4 E5 . G5 B5 A5 .','G5 F#5 D5 . B4 G4 B4 .','C5 E5 A5 . G5 E5 C5 .','B4 D#5 F#5 . B5 - A5 F#5'
    ], answer: [
      'G5 - E5 B4 E5 . F#5 G5','A5 G5 E5 . G4 C5 E5 .','D5 F#5 A5 . D6 - A5 F#5','D#5 . B4 D#5 F#5 - . .'
    ], bass: '1.131.31', arp: '.2.3..23', drums: 'k.s.kts.', pressure: '.t.t.t.s'
  },
  broadside: {
    title: ['The Brass Undertow', '铜鳍沉浪'], bpm: 104, lead: 'reed', harmony: 'pulse',
    chords: ['D2 F2 A2','D2 G2 A2','Bb2 D3 F3','A2 C#3 E3','F2 A2 C3','C3 E3 G3','G2 Bb2 D3','A2 C#3 E3'],
    melody: [
      'D3 - - A3 - D4','F4 - E4 D4 - .','Bb3 - F4 D4 - Bb3','A3 - - C#4 E4 .',
      'F3 - - C4 - F4','G4 - E4 C4 - .','D4 Bb3 G3 D4 - F4','E4 - C#4 A3 - .'
    ], answer: ['D4 - A3 F3 - D3','G3 - D4 A3 G3 .','F4 D4 Bb3 F3 - .','E3 - A3 C#4 - .'],
    bass: '1..31.', arp: '...2.3', drums: 'k..k.m', pressure: '..s..s'
  },
  crucible: {
    title: ['Furnace Teeth', '窑火咬金'], bpm: 142, lead: 'pulse', harmony: 'glass',
    chords: ['F2 Ab2 C3','Gb2 Bb2 Db3','F2 Ab2 C3','E2 G2 B2','Ab2 C3 Eb3','Db3 F3 Ab3','Gb2 Bb2 Db3','C3 E3 G3'],
    melody: [
      'F4 . C5 F4 .','Gb4 Db5 . Bb4 .','C5 F5 Eb5 C5 .','B4 . G4 E4 .',
      'Ab4 C5 . Eb5 Ab5','F5 . Db5 Ab4 .','Gb4 Db5 Gb5 . F5','E5 C5 . G4 .'
    ], answer: ['F5 C5 F4 . C5','Db5 . Gb4 Bb4 .','Ab4 C5 F5 . Eb5','B4 . G4 . E4'],
    bass: '1.31.', arp: '.3.2.', drums: 'km.kt', pressure: '.sm.s'
  },
  marginal: {
    title: ['The Unwritten Counterpoint', '无字追声'], bpm: 120, lead: 'glass', harmony: 'reed',
    chords: ['A2 C3 E3','E3 G3 B3','F3 A3 C4','E3 G#3 B3','D3 F3 A3','A2 C3 E3','B2 D3 F3','E3 G#3 B3'],
    melody: [
      'E5 F5 E5 . A4 -','B4 C5 B4 . E4 -','C5 E5 A5 . G5 F5','G#5 - E5 B4 . .',
      'F5 E5 D5 . A4 -','E5 C5 A4 E4 . .','F5 D5 B4 . D5 F5','E5 - B4 G#4 - .'
    ], answer: ['A4 E5 F5 E5 C5 .','G4 B4 C5 B4 E5 .','A4 C5 E5 A5 . F5','G#5 F5 E5 B4 - .'],
    bass: '1..3.2', arp: '.232.3', drums: 'k...t.', pressure: '.t.s.t'
  },
  transit: {
    title: ['Eccentric Orbit', '双环偏食'], bpm: 148, lead: 'triangle', harmony: 'pulse',
    chords: ['B2 D3 F#3','F#2 A2 C#3','G2 B2 D3','C#3 E3 G3','D3 F#3 A3','A2 C#3 E3','G2 B2 D3','F#2 A#2 C#3'],
    melody: [
      'B5 . F#5 D5 . B4 F#5','A5 . C#5 F#5 . E5 C#5','G5 . D5 B4 . D5 G5','G5 E5 C#5 . G4 C#5 .',
      'A5 . F#5 D5 A4 . F#5','E5 C#5 . A4 C#5 E5 .','B5 A5 . G5 D5 . B4','A#4 C#5 F#5 . C#5 F#5 .'
    ], answer: ['D5 . B4 F#5 . B5 A5','F#5 C#5 . A4 . C#5 E5','D5 G5 B5 A5 . G5 D5','G5 E5 . C#5 G4 . .'],
    bass: '1..31.3', arp: '.2.32.3', drums: 'k.tsk.t', pressure: '.t..s.t'
  }
};
