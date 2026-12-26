import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/engine.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/circuit.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/evolution.js';
import '../apps/signal-arcade/roarcast/versions/1.4.0/package/apocalypse.js';

function preview(board,ids){
  const piece=()=>({children:[],setAttribute(){},append(...parts){this.children.push(...parts)}});
  const tip={replaceChildren(panel){this.panel=panel}};
  const document={getElementById:()=>tip,createElement:piece};
  const code=readFileSync(new URL('../apps/signal-arcade/roarcast/versions/1.4.0/package/cut-preview.js',import.meta.url),'utf8');
  const api=runInNewContext(code+'\nCutPreview',{document,Roar,Circuit,Apocalypse,L10n:{lang:'en',t:x=>x}});
  api.show(ids,...ids,board);
  return tip.panel.children.filter(e=>e.className==='cut-side').map(e=>e.children.find(el=>el.className==='cut-stats').textContent).join(' / ');
}

test('Echo Park previews the extra heal on a combo even for an attack without healing',()=>{
  const board=Apocalypse.create(0,0,{choice:1});
  board.players[0].hp=10;
  assert.match(preview(board,['shield','slam','snack']),/ATK 4 .* Heal 1 .* Heal 2/);
});

test('Crater City only previews reflection on erupting closers and caps it at two',()=>{
  const board=Apocalypse.create(0,0,{stop:2});
  const cards=['slam','shield','snack'];
  assert.doesNotMatch(preview(board,cards),/↩/);
  board.bossPhase=2;
  assert.match(preview(board,cards),/Block 4 .* ↩ 2/);
});

test('High Tide only spends healing capacity for the camera holder',()=>{
  const board=Circuit.create(0,0,{stop:0,event:0});
  const cards=['slam','snack','shield'];
  board.players[0].hp=10;
  assert.match(preview(board,cards),/Heal 2/);
  board.air=0;
  assert.match(preview(board,cards),/Heal 1/);
});
