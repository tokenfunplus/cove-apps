// Chirp Deck's formant technique gives the same letter groups a different voice in each role.
const sampleRate = 22050;
const voices = {
  archer: [183, 1, .28],
  infantry: [143, .91, .22],
  cavalry: [124, .85, .31],
  priest: [164, 1.07, .14],
  mage: [224, 1.2, .25],
};
const vowels = [[780,1240],[460,2010],[310,2250],[500,950],[335,810]];
const contour = [0,3,2,5,-1,2,0];
const graphemes = new Intl.Segmenter(undefined,{granularity:"grapheme"});

export function chirpScore(line) {
  const units = Array.from(graphemes.segment(line));
  const cues = [], reveal = [];
  let duration = 0, syllable = 0;
  for (let index = 0; index < units.length; index++) {
    const first = units[index];
    let group = first.segment;
    if (/^[a-z]$/i.test(group)) {
      while (!/[aeiouy]/i.test(group) && group.length < 3 && /^[a-z]$/i.test(units[index+1]?.segment ?? "")) {
        group += units[++index].segment;
      }
    }
    const voiced = /[\p{L}\p{N}]/u.test(group);
    const terminal = /[.!?。！？]/u.test(group);
    const seed = Array.from(group).reduce((sum,ch)=>(sum*31+ch.codePointAt(0))>>>0,0);
    const vowel = "aeiou".indexOf((group.match(/[aeiou]/i)?.[0] ?? "?").toLowerCase());
    const length = voiced ? .074 + seed%4*.006 : terminal ? .22 : /[,;:，；：、]/u.test(group) ? .11 : .035;
    const end = first.index + group.length;
    reveal.push({at:duration,end});
    if (voiced) cues.push({at:duration,length,seed,vowel:vowel<0?seed%vowels.length:vowel,step:syllable++});
    if (terminal) syllable = 0;
    duration += length;
  }
  return { cues, reveal, duration };
}

export function renderChirp(score, speaker) {
  const [root,throat,bite] = voices[speaker] ?? voices.archer;
  const samples = new Float32Array(Math.max(1,Math.ceil(score.duration*sampleRate)));
  for (const cue of score.cues) {
    const from = Math.round(cue.at*sampleRate), frames = Math.floor(cue.length*.86*sampleRate);
    const pitch = root*2**((contour[cue.step%contour.length]+cue.seed%3-1)/12);
    const radius = .976;
    const [low,high] = vowels[cue.vowel].map(hz=>2*radius*Math.cos(2*Math.PI*hz*throat/sampleRate));
    let phase=0,low1=0,low2=0,high1=0,high2=0;
    for (let frame=0;frame<frames;frame++) {
      phase += pitch*(1.08-.16*frame/frames)/sampleRate;
      const pulse = phase>=1 ? 1 : 0;
      phase %= 1;
      const l=pulse+low*low1-radius*radius*low2, h=pulse+high*high1-radius*radius*high2;
      low2=low1;low1=l;high2=high1;high1=h;
      const envelope=Math.min(1,frame/90,(frames-frame)/175);
      const buzz=bite*(phase<.28?.72:-.28);
      samples[from+frame]=Math.tanh((l*.28+h*.30+buzz)*1.6)*envelope*.85;
    }
  }
  return { samples, sampleRate };
}
