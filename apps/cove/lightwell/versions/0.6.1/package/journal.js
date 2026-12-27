import {t,local} from './locale.js';
// The five stones stay the same. Finer shades and circumstances are private.
export const shades = {
  Bright: ['Hopeful','Playful','Proud','Excited','Grateful','Curious'],
  Tender: ['Loved','Moved','Vulnerable','Nostalgic','Connected','Longing'],
  Calm: ['At ease','Grounded','Relieved','Content','Safe','Focused'],
  Heavy: ['Sad','Tired','Worried','Frustrated','Lonely','Overwhelmed'],
  Quiet: ['Still','Reflective','Sleepy','Distant','Unsure','Restful']
};
export const energy = ['Very low','Low','Steady','High','Very high'];
export const subjects = ['Friends','Family','Love','Alone time','Work','Learning','Home','Outdoors','Travel','Movement','Rest','Food','Music','Making','Weather','Change'];
export const questions = {
  Bright: [
    'Which ordinary thing felt like a small celebration?',
    'What do you wish you could bottle about this afternoon?',
    'When did you last lose track of time?',
    'What did you do today that a younger you would love?',
    'Who might smile if they heard about this moment?',
    'What surprised you in a good way?',
    'Which small decision are you glad you made?',
    'What was the funniest sound you heard today?',
    'Which invitation would you say yes to again?',
    'If this day were a photograph, what would be in the foreground?',
    'What brought a little color to a familiar place?',
    'What is something you are looking forward to now?'
  ],
  Tender: [
    'Which words are still ringing in your ears?',
    'What did somebody notice about you today?',
    'What familiar place came to mind unexpectedly?',
    'Which small kindness would you like to pass on?',
    'What felt delicate enough to handle with both hands?',
    'Whose voice would you recognize in a crowded room?',
    'What did you want to say but leave unspoken?',
    'If you could send one sentence back in time, what would it say?',
    'Which goodbye or hello lingered a little longer?',
    'What did you take care of today?',
    'What reminded you of someone far away?',
    'What would you like someone to know about this moment?'
  ],
  Calm: [
    'What could you hear in the quietest part of your day?',
    'Which part of your routine felt just right?',
    'What did you give yourself permission to leave until later?',
    'Where were you when the pace slowed?',
    'What color was the light in that room?',
    'What did you finish without rushing?',
    'Which stretch of today would you happily live twice?',
    'What did you notice when you put your phone away?',
    'Which familiar scent or taste brought you back to the moment?',
    'Where did you find a little space for yourself?',
    'What felt simpler than you expected?',
    'Who could you be quiet with today?'
  ],
  Heavy: [
    'What would you like to set down for the evening?',
    'What took more effort than someone else could see?',
    'Which part of the day would you like to describe in your own words?',
    'What could wait until another day?',
    'Was there a moment when things felt a little less hard?',
    'What wish kept returning today?',
    'What do you want to remember about how you got through the day?',
    'Which expectation felt a little too big?',
    'What would make the next hour feel gentler?',
    'What would you ask for if the words came easily?',
    'Which small thing did you manage to do for yourself?',
    'What would you tell a friend who had a day like this?'
  ],
  Quiet: [
    'What detail would have been easy to miss?',
    'What was the first sound you heard this morning?',
    'What thought kept you company on a familiar route?',
    'Where did your eyes rest when you looked up?',
    'What was different about the sky today?',
    'Which object tells a story about this day?',
    'If this day had a texture, what would it feel like?',
    'What did you find yourself waiting for?',
    'What were you doing just before the light changed?',
    'Which conversation are you still turning over?',
    'What question can stay open a while longer?',
    'How would you title this day in three words?'
  ]
};
export function dailyPrompt(day, mood, index) {
  const deck = questions[mood];
  const position = index ?? (Date.parse(day + 'T00:00Z') / 86400000 % deck.length + deck.length) % deck.length;
  return {position, text:t(deck[position])};
}
export function details(mood, data = {}) {
  const {shade, level, tags, star, question} = data || {};
  return {
    shade:shades[mood]?.includes(shade) ? shade : '',
    level:Number.isInteger(level) && energy[level-1] ? level : 0,
    tags:subjects.filter(item => Array.isArray(tags) && tags.includes(item)).slice(0,3),
    star:star === true,
    question:Number.isInteger(question) && questions[mood]?.[question] ? question : null
  };
}
export function decode(row) {
  let data;
  try { data = JSON.parse(row.detail); } catch { data = {}; }
  return {day:row.day, mood:row.mood, note:row.note, walk:row.walk || '', revision:row.revision, ...details(row.mood,data)};
}
export const sameDetails = (a, b) => JSON.stringify(details(a.mood,a)) === JSON.stringify(details(b.mood,b));
export const energyLabel = label=>local(label+' energy','精力'+label,'気力・'+label,'기운 '+label);
export const detailLine = row => [
  row.star ? '★' : '', t(row.shade), row.level ? energyLabel(t(energy[row.level-1])) : '', ...(row.tags || []).map(t)
].filter(Boolean).join(' · ');
export function highlights(rows) {
  const counts = subjects.map(name => ({name,count:rows.filter(r=>r.tags?.includes(name)).length}));
  const popular = counts.filter(t=>t.count).sort((a,b)=>b.count-a.count).slice(0,3);
  const levels = energy.map((label,index)=>({label,count:rows.filter(r=>r.level === index + 1).length}));
  return {popular, levels, notes:rows.filter(row=>row.hasNote || row.note).length, stars:rows.filter(row=>row.star).length};
}
