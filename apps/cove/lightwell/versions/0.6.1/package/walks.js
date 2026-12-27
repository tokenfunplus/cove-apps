import {t,local} from './locale.js';
import {designs} from './tracery.js';
import {fullDay} from './calendar.js';

// Each exercise stands alone and can be revisited without a schedule.
export const walks = {
  window: {
    title:'Small wonders',
    tasks:[
      ['A color hunt','Find three things that share a color. Which one would you paint first?'],
      ['A minute of sound','Listen for a minute. List one sound nearby, one far away and one you almost missed.'],
      ['Below eye level','Look down on a familiar path. Describe one detail you would usually walk past.'],
      ['Borrowed light','Find a reflection in glass, metal or water. What does it leave out?'],
      ['A moving shadow','Watch a shadow for a little while. Write a sentence about where it seems to be going.'],
      ['A tiny museum','Choose one ordinary object within reach. Give it a title and a one-line museum label.'],
      ['A postcard home','Write two lines to someone who has never seen your street. Start with the light.']
    ]
  },
  lotus: {
    title:'Ripples',
    tasks:[
      ['First ripple','Remember a kindness that took less than a minute. What happened next?'],
      ['Two chairs','Picture a conversation from the other chair. What could you see from there?'],
      ['A shared dish','Name a meal you associate with a person. Write down a detail you can still taste.'],
      ['Unsent thanks','Write a thank-you in exactly ten words. You can keep it here.'],
      ['A familiar phrase','Whose words have become part of your vocabulary? Write a sentence in that voice.'],
      ['Room for two','Think of a time you enjoyed being quiet with someone. Where were you both looking?'],
      ['Pass it on','Choose a small kindness you might offer in your own way. What would make it easy?']
    ]
  },
  fox: {
    title:'A place to rest',
    tasks:[
      ['A soft landing','Find a comfortable spot. Describe one small thing that makes it yours.'],
      ['A shorter list','Choose one task that can safely wait. What would you do with ten unplanned minutes?'],
      ['The warmest thing','Notice something warm, a mug, a sleeve or a patch of sunlight. Describe it without using the word warm.'],
      ['A closing ritual','Invent an end to your workday that takes under a minute. Write its first step.'],
      ['A slower version','Pick an everyday activity. What would you notice if you took twice as long?'],
      ['Enough for today','Write down one small thing you finished. Give yourself credit for a detail no one saw.'],
      ['A winter den','Design a hideaway in three objects. Which one could you bring into your evening?']
    ]
  },
  owl: {
    title:'After dark',
    tasks:[
      ['Night colors','Look at a familiar room after the light changes. Which color disappears first?'],
      ['Little constellation','Pick three moments from today and connect them with a single word.'],
      ['A line of dialogue','Recall a line you heard today. What might the next line be in a story?'],
      ['The last train','Imagine leaving one thought at a station for tonight. What would you write on its luggage tag?'],
      ['A different ending','Write an alternate last scene for an ordinary moment from your day.'],
      ['A letter to morning','Leave tomorrow morning a kind sentence and one very small invitation.'],
      ['Credits roll','If today were a film, what would the closing shot show? Give the film a title.']
    ]
  }
};
export function taskOf(id) {
  if(typeof id!=='string' || !/^(window|lotus|fox|owl)-[0-6]$/.test(id)) return null;
  const [key,index]=id.split('-');
  const [title,question]=walks[key].tasks[index];
  return {key,title:t(title),question:t(question)};
}
const $=id=>document.getElementById(id);
function element(tag,text) {
  const el=document.createElement(tag);
  if(text) el.textContent=t(text);
  return el;
}
export function mountWalks({store,show,edit,note,state,goTo,message,collection}) {
  let progress, backTo, request=0;
  async function open(from) {
    backTo=from;
    show('walks','Window walks',backTo);
    const token=++request;
    $('walkList').replaceChildren();
    try {
      const rows=await store.walks();
      if(state().view!=='walks'||token!==request)return;
      progress = new Map(rows.map(r=>[r.walk,r.day]));
      const current=state().glass.key;
      const sorted=[...designs].sort((a,b)=>Number(b.key===current)-Number(a.key===current));
      for (const {key} of sorted) {
        const count=walks[key].tasks.filter((_,n)=>progress.has(key+'-'+n)).length;
        const button=element('button');
        button.type='button';
        button.dataset.walk=key;
        const picture=element('img');
        picture.src='art/'+key+'.webp';
        picture.alt='';
        const heading=element('span',walks[key].title);
        const line=element('small',count===7?'All seven collected':local(count+' of 7 collected','已收集 '+count+' / 7','達成 '+count+' / 7',count+' / 7 완료'));
        heading.append(line);
        button.append(picture,heading,element('b','›'));
        button.onclick=()=>pick(key);
        $('walkList').append(button);
      }
    } catch {message(t('Could not read saved exercises. Reconnect and try again.'));}
  }
  function pick(key) {
    show('trail',walks[key].title,()=>open(backTo));
    $('tasks').replaceChildren();
    const date=fullDay(state().day);
    $('walkDate').textContent=local('Pick one for '+date+'. Saving your entry marks it complete.',
      '为'+date+'挑一项。保存日记即可完成练习。',date+'のお題を一つ選びましょう。日記を保存すると完了です。',
      date+' 활동을 하나 고르세요. 일기를 저장하면 완료돼요.');
    walks[key].tasks.forEach(([title,question],i)=>{
      const id=key+'-'+i;
      const saved=progress.get(id);
      const item=element('article');
      const start=element('button');
      start.type='button';
      start.dataset.task=id;
      start.append(element('b',saved?'✓':String(i+1)),element('span',title),element('b','›'));
      start.disabled=!state().writable;
      start.onclick=()=>{if(state().writable){edit({walk:id});note();}};
      item.append(start,element('p',question));
      if(saved) {
        const view=element('button',local('Revisit '+fullDay(saved),'重温 '+fullDay(saved),fullDay(saved)+'を振り返る',fullDay(saved)+' 돌아보기'));
        view.className='link';
        view.type='button';
        view.onclick=async()=>{await goTo(saved);if(state().day===saved)note();};
        item.append(view);
      }
      $('tasks').append(item);
    });
  }
  $('journalWalks').onclick=()=>open(note);
  $('windowWalks').onclick=()=>open(collection.windows);
  $('removeWalk').onclick=()=>{if(state().writable){edit({walk:''});note();}};
}
