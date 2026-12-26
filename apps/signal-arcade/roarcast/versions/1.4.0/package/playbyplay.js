// One call and at most one terrace reaction per simultaneous reveal.
// Only resolved cards and public board information reach the announcer.
globalThis.PlayByPlay = (() => {
  'use strict';
  function beat(b, before, history = []) {
    const {air, players, result} = b.state;
    const [me] = players;
    const fallen = players.filter((p,i)=>!p.hp && before.players[i].hp).length;
    const close = !result && !before.challenge && players.some((p,i)=>p.hp && p.stars===11 && before.players[i].stars<11);
    const moved = before.air!==air && players[air].hp;
    const last = history.at(-1)?.cue;
    const alternate = (a,b) => last===a || (last!==b && history.filter(row=>row.cue===a||row.cue===b).length%2) ? b : a;
    const double = fallen===2 && result?.winner===0;
    const shot = b.damage.some(Boolean);
    const sweep = before.air===0 && b.damage[1] && b.damage[2];
    const danger = me.hp===1 && before.players[0].hp>1;
    function choose() {
      if (double) return 'double';
      if (fallen && !me.hp && before.players[0].hp) return 'down';
      if (fallen) return result?.reason==='knockout'?'finalHit':'ko';
      if (danger) return 'thin';
      if (me.hp && b.healed[0] && b.damage[0]>=before.players[0].hp) return 'save';
      if (close) return 'last';
      if (moved) {
        if (air===0) return alternate('air','retake');
        if (air===1) return alternate('steal1','steal1b');
        return alternate('steal','steal2b');
      }
      if (sweep) return b.cards[0]==='blast' ? 'sweep' : alternate('impact','sweepB');
      if (b.blocked[0] && !b.damage[0]) return alternate('block','blockB');
      if (me.hp && b.healed[0]===3 && !b.damage[0]) return 'three';
      if (me.hp && b.healed[0] && !b.damage[0]) return 'heal';
      if (b.combo[0] && b.cards[0] && Roar.cards[b.cards[0]].hit &&
          (before.air===0 ? b.damage[1]||b.damage[2] : b.damage[before.air])) return alternate('combo','comboB');
      if (Math.max(...b.damage)>=4) return 'big';
      if (b.damage[before.air] && b.damage.some((d,i)=>d && i!==before.air)) return 'trade';
      if (shot) return b.cards.includes('slam')?'slam':'hit';
      if (b.blocked.some(Boolean)) return 'guard';
      return alternate('hype','hypeB');
    }
    const key = choose();
    const crowd = double?'double':fallen||danger||close||sweep||key==='save'?'close':moved?'take':null;
    return {key,crowd};
  }

  function verdict({winner,reason}) {
    if (winner!==null) return ['win','win1','win2'][winner];
    return ['time','split','draw'].includes(reason)?reason:'wrap';
  }
  return Object.freeze({beat,verdict});
})();
