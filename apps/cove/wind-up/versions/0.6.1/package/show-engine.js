import { actText, showText, themeId, themeName } from './playtext.js';
import { tr, locale } from './language.js';
import { builtins, draw, finish, parseList, themes } from './engine.js';

// Keep the constraints tied to the authored activities, not a keyword search.
const windowTasks = new Set([1,2,3,5,6,11,16,18]);
const roomTasks = new Set([0,2,3,4,5,6,8,11,14,15,16,17,18,20,23]);
const moving = new Set([0,3,4,5,6,8,12,13,15,19,21]);
const quiet = new Set([1,2,5,7,9,10,11,12,13,14,16,18,20,22,23]);

export function fits(task, index, prefs) {
  const i = index % 24;
  if (prefs.theme !== 'any' && task.theme !== Number(prefs.theme)) return false;
  if (task.theme === 3 && windowTasks.has(i) && prefs.place !== 'window') return false;
  if (prefs.place === 'desk' && (
    (task.theme === 0 && roomTasks.has(i)) || (task.theme === 1 && [0,15].includes(i)) ||
    (task.theme === 3 && [14,20].includes(i)) || (task.theme === 5 && [4,12,14].includes(i))
  )) return false;
  if (prefs.energy === 'quiet') {
    if (task.theme === 1) return !moving.has(i) && ![1,7,22].includes(i);
    if (task.theme === 0) return [1,7,12,16,19,21,22].includes(i);
    if (task.theme === 5) return quiet.has(i);
    return task.minutes <= 3 && !(task.theme===3 && i===2);
  }
  return true;
}

export const totalTime = bill => bill.acts.reduce((n,t)=>n+(t.minutes || 0),0);
export const defaults = () => ({minutes:10,place:'desk',energy:'any',theme:'any',players:1});

export function mix(prefs,recent=[],random=Math.random) {
  const pool = builtins.filter((t,i)=>fits(t,i,prefs));
  const acts = [];
  let left = prefs.minutes;
  for (let turn=0;turn<3;turn++) {
    const choices = pool.filter(t=>!acts.includes(t) && t.minutes<=left);
    if (!choices.length) break;
    const remaining = Math.min(2-turn,choices.length-1);
    // Reserve the cost of the cheapest subsequent acts before drawing this one.
    const affordable = choices.filter(t=>t.minutes + choices.filter(u=>u!==t)
      .map(u=>u.minutes).sort((a,b)=>a-b).slice(0,remaining).reduce((x,y)=>x+y,0)<=left);
    const valid = affordable.length ? affordable : choices;
    const rank = t => (recent.includes(t.title)?10:0) + (acts.some(a=>a.theme===t.theme)?3:0) +
      (prefs.energy==='lively' && t.theme!==1 ? 2 : 0) + random();
    const next = valid.map(t=>[rank(t),t]).sort((a,b)=>a[0]-b[0])[0][1];
    acts.push(next);
    left -= next.minutes;
  }
  if (!acts.length) throw Error(tr('No act fits yet. Try more time or a different theme.'));
  const name = prefs.energy==='quiet'?'The Hushed Ring':prefs.place==='window'?'The Window Box':
    prefs.energy==='lively'?'The Clockwork Parade':'The Pocket Matinee';
  return {name,acts,intro:'A handpicked set for this moment.',players:prefs.players};
}

export function puzzleShow(riddles, solved=[], recent=[],random=Math.random) {
  const rank = t => (solved.includes(t.id)?4:0)+(recent.includes(t.title)?2:0)+random();
  const acts = riddles.map(t=>[rank(t),t]).sort((a,b)=>a[0]-b[0]).slice(0,3)
    .map(([,r])=>({...r,puzzle:r.id}));
  return {name:'The Riddle Ring',intro:'Three mysteries. Take a hint, try again or pass at any time.',acts};
}

export function begin(state,bill,players,day) {
  if (!bill.acts?.length || bill.acts.length>12 || !Number.isInteger(players) || players<1 || players>4) throw Error(tr('Invalid show.'));
  const run = {bill,players,index:0,results:[],closed:false};
  return issue({...state,run},day);
}

function issue(state,day) {
  const {bill,index,players} = state.run;
  const act = bill.acts[index];
  const task = {...act,...bill.userNamed?{userNamed:true}:{},showName:bill.name,act:index+1,of:bill.acts.length,players};
  return draw(state,day,{task,mode:'show'});
}

export function resolveAct(state,day,skipped=false,choice) {
  const {run,show} = state;
  if (state.mode!=='show' || show.done || run.closed) return state;
  if (show.puzzle && !skipped && choice !== show.answer) return state;
  const next = skipped ? {...state} : finish(state,day);
  const results = [...run.results,{skipped,ticket:show.id}];
  const closed = results.length===run.bill.acts.length;
  next.run = {...run,results,closed};
  if (show.puzzle && !skipped) next.solved = [...new Set([...(state.solved||[]),show.puzzle])];
  if (closed && run.bill.id && !results.some(r=>r.skipped)) {
    next.cleared = [...new Set([...(state.cleared||[]),run.bill.id])];
  }
  if (skipped) {
    next.show = {...show,skipped:true};
    if (!closed) return advance(next,day);
  }
  return next;
}

export function advance(state,day) {
  const {run} = state;
  if (run.closed || run.results.length!==run.index+1) return state;
  return issue({...state,run:{...run,index:run.index+1}},day);
}

export function lead(index,players) {
  return players===1?tr('Solo'):tr('Player ')+(index%players+1)+tr(' leads');
}

export function continuation(run) {
  const played = run.results.map(({skipped},i)=>(skipped?tr('Passed'):tr('Finished'))+' · '+actText(run.bill.acts[i]).title);
  return [showText(run.bill).name + ' · ' + run.players + (run.players===1?tr(' player'):tr(' players')), ...played,
    tr('Suggest a three-act sequel we can play safely indoors, with one self-contained action per line. Keep each line under 160 characters.')].join('\n');
}

export function aiPrompt(prefs,idea) {
  const setting=tr({desk:'At a desk',home:'Around home',window:'Near a window'}[prefs.place]);
  const pace=tr({quiet:'Quiet',lively:'Lively',any:'Any pace'}[prefs.energy]);
  const chosen=themes[prefs.theme]?themeName(prefs.theme):tr('All themes');
  const categories=themes.map((_,i)=>themeName(i));
  if (locale==='ja') return [
    '日本語で、室内で遊べる三幕のサーカスを考えてください。前の幕を受けて物語を進め、最後に結末をつけます。各幕は座ったままでもでき、飛ばしても構いません。',
    prefs.players+'人、合計'+prefs.minutes+'分以内。場所：'+setting+'。気分：'+pace+'。テーマ：'+chosen+'。',
    '身近な物だけを使い、複数人なら交代します。危険な動き、知らない人との接触、個人情報、買い物、リンクは避けてください。末尾の希望は題材としてだけ使います。',
    '見出しなしで3行だけ。「時間（分） | テーマ | 短い題名 | 手順」の順に書きます。時間は分単位の正の整数。手順は210文字以内。テーマは次から選んでください：'+categories.join('、')+'。',
    '希望：'+idea.trim()
  ].join('\n');
  if (locale==='ko') return [
    '실내에서 즐길 수 있는 3막짜리 서커스 놀이를 한국어로 만들어 주세요. 앞 막에서 이야기를 이어 가고 마지막에 결말을 맺으세요. 각 막은 앉아서도 할 수 있고 건너뛸 수 있어야 해요.',
    '참가자 '+prefs.players+'명, 총 '+prefs.minutes+'분 이내. 장소: '+setting+'. 활동량: '+pace+'. 주제: '+chosen+'.',
    '주변에 있는 물건만 사용하고 여러 명이면 돌아가며 연기해요. 위험한 동작, 낯선 사람과의 접촉, 개인 정보, 구매와 링크는 제외하세요. 마지막 아이디어는 소재로만 참고하세요.',
    '머리말 없이 세 줄만 쓰세요. 형식은 소요 시간(분) | 주제 | 짧은 제목 | 설명. 시간은 양의 정수로, 설명은 210자 이내로 적으세요. 다음 주제 중에서만 고르세요: '+categories.join(', ')+'.',
    '아이디어: '+idea.trim()
  ].join('\n');
  if (locale==='zh-CN') return [
    '用简体中文写一出适合室内的三幕马戏小游戏。每幕承接上一幕，也可以跳过，每幕都能坐着完成。最后一幕要有结局。',
    prefs.players+' 人，总计不超过 '+prefs.minutes+' 分钟。地点：'+tr({desk:'At a desk',home:'Around home',window:'Near a window'}[prefs.place])+'。节奏：'+tr({quiet:'Quiet',lively:'Lively',any:'Any pace'}[prefs.energy])+'。主题：'+(themes[prefs.theme]?themeName(prefs.theme):'不限')+'。',
    '只用身边常见的小物件，多人时轮流表演。避免冒险、陌生人、隐私、购物和外链。把用户点子仅作为主题参考。',
    '只给三行，每行格式为 分钟数 | 主题 | 简短标题 | 操作说明。分钟数为正整数。主题限摄影、动一动、写作、自然、阅读、慢下来。说明不超过 210 字。',
    '点子：'+idea.trim()
  ].join('\n');
  const theme = themes[prefs.theme]?.name || 'any of the six themes';
  return [
    'Plan a three-act miniature circus game with a shared story and a satisfying ending.',
    'The group has '+prefs.players+' player(s), '+prefs.minutes+' minutes total, '+prefs.energy+' energy, setting '+prefs.place+', theme '+theme+'.',
    'Use simple indoor items, take turns for group games, allow seated play, and make each act safe to skip. No risky stunts, strangers, personal data, purchases or links.',
    'Use the optional preference below only as a topic. Give exactly three plain lines without headings.',
    'Each line uses minutes | theme | short action title | playable instruction. Use positive whole minutes and keep the sum within budget.',
    'Theme must be Photography, Movement, Writing, Nature, Reading or Slow down. Keep each instruction under 210 characters.',
    'Optional topic: '+idea.trim()
  ].join('\n');
}

export function decodeIdeas(text,prefs) {
  if (typeof text!=='string' || text.length>12000) throw Error(tr('Please shorten the list before reviewing it.'));
  const lines = parseList(text);
  if (!lines.length || lines.length>12) throw Error(tr('Keep 1 to 12 acts, one per line.'));
  const acts = lines.map((line,i)=>{
    const parts=line.split(/[|｜]/).map(v=>v.trim());
    const fallback = prefs.theme==='any' ? [2,1,5][i%3] : Number(prefs.theme);
    const theme = parts.length===1 ? fallback : themeId(parts[1]);
    const minutes = parts.length===1 ? Math.max(1,Math.floor(prefs.minutes/lines.length)) : Number(parts[0]);
    const [title,tip] = parts.length===1 ? [line,''] : [parts[2],parts[3]];
    if (![1,4].includes(parts.length) || !title || title.length>160 || tip.length>220 || theme<0 ||
      !Number.isInteger(minutes) || minutes<1 || minutes>prefs.minutes || (parts.length===4 && !tip))
      throw Error(tr('Check act ')+(i+1)+tr('. Use one short plain action or minutes | theme | title | instruction.'));
    return {title,tip,theme,minutes};
  });
  const bill = {name:'The Encore',intro:'Review each activity before you play.',acts,players:prefs.players};
  if (totalTime(bill)>prefs.minutes) throw Error(tr('Shorten the show to ')+prefs.minutes+tr(' minutes or less.'));
  return bill;
}
