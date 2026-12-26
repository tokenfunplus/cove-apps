import { test } from 'node:test';
import assert from 'node:assert/strict';
import '../apps/signal-arcade/roarcast/versions/0.6.1/package/engine.js';
import '../apps/signal-arcade/roarcast/versions/0.6.1/package/playbyplay.js';
import '../apps/signal-arcade/roarcast/versions/0.6.1/package/calls.js';

test('the challenge calls both hits, each takeover, the recovery and the finish in order', () => {
  const history = [];
  let board = Roar.doubleKO();
  for (const [round,pair] of [[0,1],[2,0],[4,3]].entries()) {
    const moves=[pair,Roar.choose(board,1),Roar.choose(board,2)];
    const opener=Roar.preview(board,moves);
    const result=Roar.play(board,moves,{cut:round===0?3:undefined});
    for (const [n,b] of [opener,result.beats[1]].entries()) {
      const {key,crowd}=PlayByPlay.beat(b,n?opener.state:board,history);
      history.push({cue:key,crowd});
    }
    board=result.state;
  }
  assert.deepEqual(history.map(x=>x.cue),['air','sweep','steal1','steal','three','double']);
  assert.deepEqual(history.map(x=>x.crowd),['take','close','take','take',null,'double']);
  assert.equal(PlayByPlay.verdict(board.result),'win');
});

test('every arena call has Mandarin text, a voice direction and an offline MP3', () => {
  for(const clip of Object.values(Ringside)){
    assert.match(clip.text,/\p{Script=Han}/u);
    assert.ok(clip.ms>950 && clip.ms<3100);
    assert.ok(['rush','host','climax','final'].includes(clip.style));
    assert.match(clip.data,/^data:audio\/mpeg;base64,/);
    const mp3=Buffer.from(clip.data.split(',')[1],'base64');
    assert.equal(mp3.subarray(0,3).toString(),'ID3');
    assert.ok(Math.abs(mp3.length-clip.ms*16)<1800);
  }
  for(const reason of ['time','split','draw','down']) assert.ok(Ringside[PlayByPlay.verdict({winner:null,reason})]);
});

test('arena cues across regular games agree with the resolved board',()=>{
  for(let seed=0;seed<100;seed++){
    let board=Roar.start(seed);
    const history=[];
    while(!board.result){
      const result=Roar.play(board,[0,1,2].map(i=>Roar.choose(board,i)));
      for(const b of result.beats){
        const {key}=PlayByPlay.beat(b,board,history);
        history.push({cue:key});
        assert.ok(Ringside[key]);
        if(key==='double'){
          assert.equal(b.state.result.winner,0);
          for(const i of [1,2])assert.ok(board.players[i].hp>0 && !b.state.players[i].hp);
        }
        if(key==='thin')assert.equal(b.state.players[0].hp,1);
        if(key==='three')assert.equal(b.healed[0],3);
        if(key==='sweep')assert.ok(b.cards[0]==='blast' && b.damage[1] && b.damage[2]);
        if(key==='last')assert.ok(b.state.players.some(p=>p.hp && p.stars===11));
        board=b.state;
      }
      board=result.state;
    }
    assert.ok(Ringside[PlayByPlay.verdict(board.result)]);
  }
});
