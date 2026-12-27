import {words} from "./words.js";
import {east} from "./east.js";

export const languages={en:"English","zh-CN":"简体中文",ja:"日本語",ko:"한국어"};
let language="en";
export const currentLanguage=()=>language;
export const local=(en,zh,ja,ko)=>({en,"zh-CN":zh,ja,ko})[language];
export function locale(code){
  language=Object.hasOwn(languages,code)?code:"en";
  document.documentElement.lang=language;
  for(const node of document.querySelectorAll("[data-i18n]"))node.textContent=t(node.dataset.i18n);
  for(const attr of ["aria-label","title"]){
    for(const node of document.querySelectorAll("[data-i18n-"+attr+"]"))node.setAttribute(attr,t(node.getAttribute("data-i18n-"+attr)));
  }
  for(const b of document.querySelectorAll("[data-action=toggle-language]")){
    const title=local("Language","语言","言語","언어");
    b.textContent=languages[language];
    b.lang=language;
    b.title=title;
    b.setAttribute("aria-haspopup","dialog");
    b.setAttribute("aria-label",title+" · "+languages[language]);
  }
}
export function captureLabels(){
  for(const node of document.querySelectorAll("button,nav,section,h1,b,span,select,#loading,#note,title")){
    if(!node.children.length&&Object.hasOwn(words,node.textContent))node.dataset.i18n=node.textContent;
    for(const attr of ["aria-label","title"])if(node.hasAttribute(attr))node.setAttribute("data-i18n-"+attr,node.getAttribute(attr));
  }
}

const patterns=[
  [/^(\d+) pieces$/,"$1 件","$1点","$1개"],
  [/^(\d+) selected$/,"已选 $1 件","$1点選択","$1개 선택"],
  [/^(\d+) items updated$/,"已更新 $1 项","$1品目を更新","항목 $1개 수정"],
  [/^Moved (\d+) pieces$/,"已移动 $1 件","$1点移しました","$1개 옮겼어요"],
  [/^(\d+) of (\d+) packed$/,"已装 $1 / $2 件","準備済み $1 / $2点","챙긴 짐 $1 / $2개"],
  [/^(\d+) of (\d+) packed\. Quick pack$/,"已装 $1 / $2 件。快速打包","準備済み $1 / $2点。まとめて準備","$2개 중 $1개 완료. 한 번에 싸기"],
  [/^(\d+) of (\d+) items · (.*) checks$/,"已装 $1 / $2 件 · 核对 $3 项","準備済み $1 / $2点 · 確認 $3項目","$2개 중 $1개 완료 · $3개 확인"],
  [/^(\d+) still to pack\. Your return list will only include the (\d+) already packed\.$/,"还差 $1 件。返程清单只会包含已装好的 $2 件。","未準備は$1点。帰りのリストには準備済みの$2点だけが入ります。","아직 $1개 남았어요. 귀가 목록에는 지금까지 챙긴 $2개만 들어가요."],
  [/^(.*) packed · (\d+) left$/,"已装 $1 件 · 还缺 $2 件","準備済み $1点 · 残り$2点","$1개 완료 · $2개 남음"],
  [/^(\d+) packed$/,"已装 $1 件","$1点準備済み","$1개 완료"],
  [/^(\d+) selected · (.*) slots$/,"已选 $1 项 · 占 $2 格","$1点選択 · $2枠使用","$1개 선택 · $2칸 사용"],
  [/^(.*) recovered$/,"已找回 $1 件","$1点回収","$1개 챙김"],
  [/^(.*) found$/,"已找到 $1 件","$1点発見","$1개 찾음"],
  [/^Review late additions · (.*)$/,"核对补带物品 · $1","追加分を確認 · $1","나중에 챙긴 짐 확인 · $1"],
  [/^Review (\+?\d+)$/,"核对 $1 件","$1点確認","$1개 확인"],
  [/^Undo (.*)$/,"撤销至 $1","$1に戻す","$1로 복원"],
  [/^Pack for (\d+) days? between washes\.(.*)$/,(s,n,more)=>"按 "+n+" 天的换洗周期打包。"+(more?"袜子和内衣各多备一件。":""),(s,n,more)=>n+"日分の着替えを用意します。"+(more?"靴下と下着は予備を1つずつ。":""),(s,n,more)=>n+"일치 옷을 챙겨요."+(more?" 양말과 속옷은 하나씩 더 챙기세요.":"")],
  [/^(\d+) days \+ 1 spare$/,"$1 天，另备一件","$1日分＋予備1つ","$1일분과 여분 1개"],
  [/^(\d+) days?$/,"$1 天","$1日間","$1일"],
  [/^(?:Wash|laundry) every (\d+) days$/,"每 $1 天洗衣","$1日ごとに洗濯","$1일마다 세탁"],
  [/^(\d+) travelers?$/,"$1 人","$1人","$1명"],
  [/^Traveler (\d+)$/,"同行人 $1","メンバー$1","여행자 $1"],
  [/^Increase from (\d+)$/,"从 $1 增加","$1から増量","기존 $1개에서 늘림"],
  [/^Increase (.*)$/,(_,key)=>"增加"+t(key),(_,key)=>t(key)+"を増やす",(_,key)=>t(key)+" 늘리기"],
  [/^Decrease (.*)$/,(_,key)=>"减少"+t(key),(_,key)=>t(key)+"を減らす",(_,key)=>t(key)+" 줄이기"],
  [/^Include (.*)$/,"加入 $1","$1を追加","$1 포함"],
  [/^One more (.*)$/,"再装一件 $1","$1をもう1つ入れる","$1 하나 더 넣기"],
  [/^One fewer (.*)$/,"取出一件 $1","$1を1つ取り出す","$1 하나 꺼내기"],
  [/^Clear count for (.*)$/,"清空 $1 的数量","$1の準備数をリセット","$1 수량 초기화"],
  [/^Mark all (.*)$/,"全部装入 $1","$1を全部入れる","$1 모두 넣기"],
  [/^Restore (.*) to (.*)$/,"将 $1 恢复为 $2","$1を$2に戻す","$1 수량 $2로 복원"],
  [/^Pack (.*)$/,"装入 $1","$1を入れる","$1 넣기"],
  [/^Unpack (.*)$/,"取出 $1","$1を出す","$1 꺼내기"],
  [/^Trips · (.*)$/,"行程 · $1","旅行 · $1","여행 · $1"],
  [/^All packed for (.*)!$/,"$1 所需物品已装齐！","$1の準備完了！","$1 준비 끝!"],
  [/^Added to (.*)$/,"已加入 $1","$1に追加しました","$1에 추가했어요"],
  [/^Add to (.*)$/,"加入 $1","$1に追加","$1에 추가"],
  [/^(.*) removed$/,"已移除 $1","$1を削除しました","$1 삭제 완료"],
  [/^(.*) will be removed from this kit\.$/,"将从清单中移除「$1」。","「$1」をリストから削除します。","목록에서 ‘$1’ 항목을 삭제해요."],
  [/^(.*) and its packing list will be deleted\.$/,"将删除「$1」和对应的打包清单。","「$1」とその持ち物リストを削除します。","‘$1’ 여행과 준비물 목록을 삭제해요."],
  [/^Apply these packed quantities to (.*)\? Your names, bags and planned totals stay the same\.$/,"将已装数量应用到「$1」吗？名称、包和计划数量保持不变。","「$1」に準備済みの数量を反映しますか？品名・バッグ・予定数は変わりません。","‘$1’에 챙긴 수량을 반영할까요? 이름, 가방, 예정 수량은 그대로 유지돼요."],
  [/^KIT CAROUSEL\s+\/\s+(\d+)$/,"行李转盘 / $1","ターンテーブル / $1","수하물 벨트 / $1"],
  [/^CASE (\d+)\s+\/\s+(.*)$/,(_,n,k)=>"行李箱 "+n+" / "+t(upper.get(k)),(_,n,k)=>"ケース "+n+" / "+t(upper.get(k)),(_,n,k)=>"가방 "+n+" / "+t(upper.get(k))],
  [/^ROOM CHALLENGE\s+\/\s+(\d+)$/,"寻物挑战 / $1","謎解き / $1","객실 미션 / $1"],
  [/^(\d+) \/ 24 sets$/,"$1 / 24 套","$1 / 24セット","$1 / 24세트"],
  [/^(\d+) \/ 36 stars$/,"$1 / 36 星","星 $1 / 36","별 $1 / 36"],
  [/^(\d+) misses · (\d+) hints · Best (.*)$/,"失误 $1 次 · 提示 $2 次 · 最佳 $3","ミス$1回 · お助け$2回 · 最高 $3","실수 $1회 · 힌트 $2회 · 최고 $3"],
  [/^(\d+) misses$/,"失误 $1 次","ミス$1回","실수 $1회"],
  [/^Clue (\d+)$/,"线索 $1","手がかり$1","단서 $1"],
  [/^(\d+) more waiting$/,"还有 $1 件","ほかに$1点","$1개 더 남음"],
  [/^Tap (.*) or any item you have found\.$/,"点一下「$1」，也可以先点其他找到的物品。","「$1」か、見つけた物をタップしよう。","‘$1’ 또는 눈에 띈 물건을 누르세요."],
  [/^(\d+) packed later · review below$/,"另有 $1 件补带物品，请在下方核对","追加分$1点 · 下で確認","나중에 $1개 추가 · 아래에서 확인"],
  [/^Resume (.*) · (.*)$/,(_,s,n)=>"继续"+t(s)+" · "+n,(_,s,n)=>t(s)+"を再開 · "+n,(_,s,n)=>t(s)+" 이어서 · "+n],
  [/^Play (.*)$/,(_,s)=>"挑战"+t(s),(_,s)=>t(s)+"に挑戦",(_,s)=>t(s)+" 도전"],
  [/^(Carousel|Spread) (\d+)$/,(_,k,n)=>t(k)+" "+n],
  [/^([0-9]{2}  |[✓+] |[★☆]+  )(.+)$/,(_,a,b)=>a+t(b)],
  [/^(\d+) left$/,"还缺 $1 件","残り$1点","$1개 남음"],
  [/^(\d+) packed later$/,"补带 $1 件","追加分$1点","나중에 $1개 추가"],
  [/^(\d+) missing$/,"还缺 $1 件","未準備$1点","빠진 짐 $1개"],
  [/^(\d+) in this bag$/,"本包 $1 件","このバッグに$1点","이 가방에 $1개"]
];
const upper=new Map(Object.keys(words).map(k=>[k.toUpperCase(),k]));
export const raw=value=>({literal:String(value)});
export function t(key){
  if(typeof key==="object"&&key!==null&&Object.hasOwn(key,"literal"))return key.literal;
  if(language==="en"||typeof key!=="string"||!key)return key;
  if(Object.hasOwn(words,key))return language==="zh-CN"?words[key]:east[key][language==="ja"?0:1];
  for(const [test,zh,ja,ko] of patterns)if(test.test(key))return key.replace(test,local(key,zh,ja??zh,ko??zh));
  return key;
}
export function summary(text){
  return language!=="en"?text.split(" · ").map(s=>s.includes(" + 1 spare")?t(s):s.split(" + ").map(t).join(" + ")).join(" · "):text;
}
export function guest(name){return name==="Me"||/^Traveler \d+$/.test(name)?t(name):name}
export function display(item){
  if(language==="en"||item.custom||item.souvenir)return item.name;
  const n=item.name.lastIndexOf(" · ");
  const suffix=item.name.slice(n+3);
  return n<0?t(item.name):guest(item.name.slice(0,n))+" · "+t(suffix);
}
export function caption(item,people){
  const owner=item.person===-1?t("Shared"):guest(people[item.person??0]||"Me");
  return (people.length>1 ? owner+" · ":"")+display(item);
}
export function missing(kit){
  const items=kit.items.filter(i=>i.done<i.qty);
  if(!items.length)return "";
  return [local("Still to pack for ","尚未装好 · ","未準備の持ち物 · ","아직 안 챙긴 짐 · ")+kit.name,...items.map(i=>"- "+i.name+" × "+(i.qty-i.done))].join("\n");
}

const translatedGear=new Map();
for(const key of Object.keys(words))for(const s of [words[key],...east[key]])translatedGear.set(s,key);
export const canonical=name=>translatedGear.get(name)||name;
export function snapshotLanguage(detail=""){
  if(typeof detail!=="string")return "en";
  if(detail.startsWith("已装"))return "zh-CN";
  if(detail.startsWith("準備済み"))return "ja";
  if(detail.startsWith("챙긴 짐"))return "ko";
  return "en";
}
