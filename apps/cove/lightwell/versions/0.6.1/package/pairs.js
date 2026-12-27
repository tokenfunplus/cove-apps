import {local,t} from './locale.js';
import {moods,moodOf,fullDay} from './calendar.js';
import {syncPickers} from './pickers.js';

// Row = earlier color. Column = later color. No inference about unrecorded days.
const questions=[
  [
    ['Which small pleasure would you make room for a third time?','哪一件小小的乐事，你愿意再为它留一次时间？','もう一度、三度目の時間を作りたい小さな楽しみは？','세 번째로 시간을 내어 즐기고 싶은 작은 기쁨은 무엇인가요?'],
    ['Who would you have liked beside you for that bright moment?','那个明亮的时刻，你最想让谁在身边？','あの明るい瞬間、誰に隣にいてほしかったですか？','그 환한 순간에 누가 곁에 있었으면 했나요?'],
    ['How would you spend the last few minutes of a lovely day?','美好的一天临近尾声时，你想怎么度过最后几分钟？','すてきな一日の最後の数分をどう過ごしたいですか？','멋진 하루의 마지막 몇 분을 어떻게 보내고 싶나요?'],
    ['Is there one detail from the brighter day you want to keep close?','那段明亮时光里，有哪个细节是你想留在身边的？','明るい日のどんなひとこまを心に留めておきたいですか？','더 환했던 날의 어떤 장면을 마음 가까이 두고 싶나요?'],
    ['Which sound from the brighter day can you still hear?','回想起明亮的那一天，你还能听见什么声音？','明るかった日を思うと、今もどんな音が聞こえますか？','더 환했던 날의 어떤 소리가 아직도 들리나요?']
  ],[
    ['Which small gesture would you like to pass on?','有哪个小小的善意，你想传递给别人？','誰かに手渡したい小さな親切は何ですか？','다른 사람에게도 건네고 싶은 작은 배려는 무엇인가요?'],
    ['Did the same person, place or memory come to mind both times?','两天里想起的是同一个人、地方或片段吗？','どちらの日にも、同じ人や場所、思い出が浮かびましたか？','두 날 모두 같은 사람이나 장소, 추억이 떠올랐나요?'],
    ['Where could you sit quietly with someone you care about?','你愿意和牵挂的人在哪里安静地坐一会儿？','大切な人とどこで静かに座っていたいですか？','소중한 사람과 어디에 조용히 앉아 있고 싶나요?'],
    ['What kind sentence would you offer yourself on the harder day?','在沉重的那一天，你愿意对自己说一句什么温柔的话？','つらかった日の自分に、どんなやさしい言葉をかけたいですか？','힘들었던 날의 나에게 어떤 다정한 말을 건네고 싶나요?'],
    ['What would you write on a postcard you never had to send?','如果明信片不必寄出，你会写下什么？','出さなくてもいい絵はがきに何を書きますか？','부치지 않아도 되는 엽서라면 무슨 말을 쓸까요?']
  ],[
    ['What caught your eye when there was time to look around?','当你有时间看看四周，是什么吸引了你的目光？','辺りを見渡す余裕があったとき、何に目が留まりましたか？','주위를 둘러볼 틈이 생겼을 때 무엇이 눈에 들어왔나요?'],
    ['Who makes it easy to leave a silence unfilled?','和谁在一起时，你可以自在地保持沉默？','誰となら、無理に話さずにいられますか？','누구와 함께라면 말없이 있어도 편안한가요?'],
    ['Which familiar corner felt different on the second visit?','哪个熟悉的角落，第二次去时感觉不一样了？','二度目には違って感じた、なじみの場所はどこですか？','익숙한 곳인데 두 번째 찾았을 때 다르게 느껴진 곳은 어디인가요?'],
    ['What could have waited on the more demanding day?','在需要多费力的那天，哪件事本可以等一等？','忙しかった日、後回しにしてもよかったことは何ですか？','벅찼던 날, 무엇은 뒤로 미뤄도 괜찮았을까요?'],
    ['Where did you lose track of time on either day?','这两天里，有没有一处地方让你忘了时间？','どちらかの日に、時を忘れた場所はありましたか？','두 날 중 하루라도 시간 가는 줄 몰랐던 곳이 있나요?']
  ],[
    ['What do you want to remember from each day, side by side?','把两天放在一起看，你想各自记住什么？','二日を並べてみると、それぞれ何を覚えていたいですか？','두 날을 나란히 놓고 보니 각각 무엇을 기억하고 싶나요?'],
    ['What would you ask a friend to sit with you through?','你希望有朋友陪你一起度过哪一段时间？','友人に隣にいてほしかったのは、どんなひとときですか？','어느 순간에 친구가 곁에 있어 주면 좋겠다고 느꼈나요?'],
    ['Was there a pause, however short, that you want to remember?','有没有一个值得记住的停顿，哪怕只有片刻？','ほんの少しでも、覚えておきたいひと息はありましたか？','아주 잠깐이라도 기억하고 싶은 쉼표 같은 순간이 있었나요?'],
    ['What took effort on each day that only you could see?','这两天里，哪些努力只有你自己看得见？','それぞれの日に、自分だけが知るどんな頑張りがありましたか？','두 날 각각 나만 아는 어떤 노력을 했나요?'],
    ['Which thought could stay unfinished for tonight?','今晚，哪个念头可以先不想完？','今夜はどんな考えを、途中のまま置いておけそうですか？','오늘 밤엔 어떤 생각을 끝맺지 않고 두어도 될까요?']
  ],[
    ['What tiny thing might have been easy to overlook on the brighter day?','在明亮的那天，哪个小细节很容易被忽略？','明るい日には見落としがちだった小さなことは何ですか？','더 환했던 날, 지나치기 쉬웠던 사소한 것은 무엇인가요?'],
    ['Who or what did you find yourself missing?','你发现自己在想念谁，或是想念什么？','ふと恋しくなった人やものはありましたか？','문득 그리워진 사람이나 무언가가 있었나요?'],
    ['How was the light different where you spent those two days?','你度过这两天的地方，光线有什么不同？','二日を過ごした場所で、光はどう違っていましたか？','두 날을 보낸 곳의 빛은 어떻게 달랐나요?'],
    ['What could you say in one line if no explanation were needed?','如果不需要解释，你想用一句话说什么？','説明がいらないなら、ひと言で何を伝えたいですか？','설명이 필요 없다면 한 줄로 무슨 말을 하고 싶나요?'],
    ['What would you call these two days if they were chapters in a book?','如果这两天是书里的两个章节，你会怎样给它们起名？','二日が本の二つの章なら、どんな題をつけますか？','두 날이 책의 두 장이라면 어떤 제목을 붙일까요?']
  ]
];
const other=[
  ['What changed in your surroundings, and what stayed familiar?','身边的环境有什么变化，又有什么依然熟悉？','周りの何が変わり、何がいつも通りでしたか？','주변에서 무엇이 바뀌고 무엇이 익숙한 그대로였나요?'],
  ['What would you tell yourself on the earlier date?','你会对较早那天的自己说什么？','先の日の自分にどんな言葉をかけたいですか？','앞선 날의 나에게 무슨 말을 해 주고 싶나요?'],
  ['If you could save one photograph from each day, what would be in it?','如果每天只能留一张照片，两张照片里各有什么？','一日に一枚ずつ写真を残すなら、何が写っていますか？','하루에 한 장씩 사진을 남긴다면 무엇이 담길까요?'],
  ['What was the first thing you did after waking on each day?','这两天醒来做的第一件事分别是什么？','それぞれの日、目覚めて最初にしたことは何ですか？','두 날 각각 눈을 뜨고 제일 먼저 한 일은 무엇이었나요?']
];
export function pairQuestion(first,last,offset=0){
  const i=moods.indexOf(moodOf(first)),j=moods.indexOf(moodOf(last));
  return local(...[questions[i][j],...other][offset%(other.length+1)]);
}
export function mountPairs({store,show,review,calendar,state,reflect,message}) {
  const get=id=>document.getElementById(id);
  const left=get('firstPane'),right=get('secondPane');
  let dates=[],offset=0,request=0;
  const pair=()=>[left,right].map(el=>dates.find(row=>row.day===el.value)).sort((a,b)=>a.day.localeCompare(b.day));
  const cue=()=>pairQuestion(...pair().map(row=>row.mood),offset);
  function paint() {
    for(const [el,opposite,id] of [[left,right,'firstJewel'],[right,left,'secondJewel']]) {
      const mood=dates.find(row=>row.day===el.value).mood;
      get(id).src='art/'+moodOf(mood).stone+'.png';
      get(id).alt=t(mood);
      for(const option of el.options)option.disabled=option.value===opposite.value;
    }
    syncPickers();
    get('pairedQuestion').textContent=cue();
  }
  function open() {
    show('pairing',t('Two days'),review);
    get('pairEmpty').hidden=dates.length>=2;
    get('pairedDates').hidden=dates.length<2;
    if(dates.length>=2)paint();
  }
  get('twoDays').onclick=async()=>{
    const token=++request;
    try {
      const next=await store.colors();
      if(token!==request||state().view!=='month')return;
      dates=next;
      if(dates.length>1){
        const selected=dates.find(row=>row.day===state().day)||dates[0];
        const previous=dates.find(row=>row.day<selected.day&&row.day.slice(0,7)!==selected.day.slice(0,7))||
          dates.find(row=>row.day<selected.day)||dates[0];
        for(const el of [left,right])el.replaceChildren(...dates.map(row=>new Option(fullDay(row.day)+' · '+t(row.mood),row.day)));
        left.value=previous.day;right.value=selected.day;
        offset=0;
      }
      open();
    }catch{message(t('Could not load this year. Reconnect and try again.'));}
  };
  left.onchange=right.onchange=()=>{offset=0;paint();};
  get('pickSecond').onclick=()=>calendar(open);
  get('nextPairQuestion').onclick=()=>{offset++;paint();};
  get('draftPair').onclick=()=>reflect(pair(),cue(),open);
}
