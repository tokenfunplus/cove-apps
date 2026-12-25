'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],lim=(v,a,b)=>Math.max(a,Math.min(v,b)),pick=a=>a[Math.floor(Math.random()*a.length)];
let lang=/^zh/.test(navigator.language)?1:/^ja/.test(navigator.language)?2:0,tt;
const T=(...a)=>a[lang]||a[0],L=()=>['EN','简中','日本語'][lang],esc=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),button=(a,t,c='',hint='')=>'<button type="button" class="'+c+'" data-a="'+a+'"'+(hint?' aria-label="'+esc(hint)+'" title="'+esc(hint)+'"':'')+'>'+t+'</button>';
const closeBox=()=>$('#box').close(),box=(title,content)=>{let d=$('#box');document.body.append($('#toast'));d.innerHTML=button('close','×','x',T('Close','关闭','閉じる'))+'<h2>'+title+'</h2>'+content;if(!d.open)d.showModal();d.scrollTop=0};
function toast(text){const e=$('#toast');($('#box').open?$('#box'):document.body).append(e);e.textContent=text;clearTimeout(tt);tt=setTimeout(()=>{document.body.append(e);e.textContent=''},2900)}
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
function listen(fn){document.addEventListener('click',e=>{const a=e.target.closest('[data-a]')?.dataset.a;if(!a)return;if(a==='close'){closeBox();return}if(a==='language'){lang=(lang+1)%3;document.documentElement.lang=['en','zh-CN','ja'][lang]}fn(a,e)})}
const db=(()=>{let head=0,ok=false,failed=false,queued=null,busy=false;
const schema=[[{sql:"CREATE TABLE pages(id INTEGER PRIMARY KEY, body TEXT NOT NULL)"}]];
const err=()=>toast(T('Save unavailable. Reopen to check this copy.','未能保存，请重新打开核对。','保存できません。開き直して確認してください。'));
async function open(def){try{let state=def;if(window.cove){await cove.ready;await cove.sql.migrate(schema);const [r]=await cove.sql.query('SELECT body FROM pages WHERE id=0');if(r){let s='';let meta=JSON.parse(r.body);head=meta.tag;for(let i=1;i<=meta.count;i++)s+=(await cove.sql.query('SELECT body FROM pages WHERE id=?',[i]))[0].body;state=JSON.parse(s)}}else{try{state=JSON.parse(localStorage.getItem(document.title))||def}catch{}}
ok=true;lang=state.lang??lang;document.documentElement.lang=['en','zh-CN','ja'][lang];return state}catch{failed=true;err();return def}}
async function save(data){if(!ok||failed){err();return false}
queued=JSON.stringify({...data,lang});if(busy)return;busy=true;
try{while(queued){const raw=queued;queued=null;
if(!window.cove){localStorage.setItem(document.title,raw);continue}
const chunks=raw.match(/[\s\S]{1,48000}/gu)||[],next=JSON.stringify({tag:Math.random().toString(36).slice(2)+Date.now(),count:chunks.length});
if(chunks.length>60)throw Error('Too large');
const [prior]=await cove.sql.query('SELECT body FROM pages WHERE id=0');
if((prior?JSON.parse(prior.body).tag:0)!==head){failed=true;throw Error('Stale view')}
const statements=[{sql:'INSERT INTO pages(id,body) VALUES(0,?) ON CONFLICT(id) DO UPDATE SET body=excluded.body WHERE body=?',params:[next,prior?.body||'']},{sql:'DELETE FROM pages WHERE id>0 AND EXISTS(SELECT 1 FROM pages WHERE id=0 AND body=?)',params:[next]}];
chunks.forEach((v,i)=>statements.push({sql:'INSERT INTO pages(id,body) SELECT ?,? WHERE EXISTS(SELECT 1 FROM pages WHERE id=0 AND body=?)',params:[i+1,v,next]}));
await cove.sql.transaction(statements);if((await cove.sql.query('SELECT body FROM pages WHERE id=0'))[0]?.body!==next){failed=true;throw Error('Write conflict')}head=JSON.parse(next).tag}
return true}catch{err();return false}finally{busy=false}}
return {open,save}})();
document.addEventListener('close',e=>{if(e.target.id==='box'&&$('#toast'))document.body.append($('#toast'))},true);
