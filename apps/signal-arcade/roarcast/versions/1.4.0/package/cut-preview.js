// Compare the player's two possible closers before the rival cards are revealed.
const CutPreview = (() => {
  'use strict';
  const words = {
    en: ['Keep', 'Swap', 'Heal', 'Before blocks'],
    zh: ['\u4fdd\u7559', '\u6362\u724c', '\u6062\u590d', '\u683c\u6321\u524d'],
    ja: ['\u7dad\u6301', '\u4ea4\u63db', '\u56de\u5fa9', '\u9632\u5fa1\u524d'],
    ko: ['\uc720\uc9c0', '\uad50\uccb4', '\ud68c\ubcf5', '\ubc29\uc5b4 \uc804']
  };
  const css = `
    #tip .cut-compare { display:flex; align-items:center; gap:.75em; font-variant-numeric:tabular-nums;
      letter-spacing:normal; font-weight:760; line-height:1.18; white-space:nowrap }
    #tip .cut-compare .cut-side { display:flex; gap:.44em; align-items:center; color:#ddd9ef }
    #tip .cut-compare .cut-side:last-child { color:white }
    #tip .cut-compare .cut-type { color:#c0b7e4; font-weight:900; font-size:.92em; text-transform:uppercase }
    #tip .cut-compare .cut-side:last-child .cut-type, #tip .cut-compare .cut-arrow { color:#6df7ff }
    #tip .cut-compare .cut-up { color:#ffdf51; font-size:.9em; font-weight:900 }
    #tip .cut-compare .cut-name { display:none }
    @media(min-width:1080px) {
      #tip .cut-compare .cut-name { display:inline; color:inherit; padding-right:.44em; border-right:1px solid #8a84ad }
    }
    @media(max-width:640px) and (orientation:portrait) {
      #tip .cut-compare { display:grid; gap:1px; font-size:clamp(9px,2.65vw,12px) }
      #tip .cut-compare .cut-type { min-width:3.1em }
      #tip .cut-compare .cut-arrow { display:none }
    }
    @media(max-height:480px) and (orientation:landscape) {
      #tip .cut-compare { font-size:clamp(8px,1.52vw,11px); gap:.45em }
    }`;

  function show(hand, firstId, originalId, replacementId, board) {
    const tip = document.getElementById('tip');
    if (!tip || !replacementId || !Array.isArray(hand)) return;
    const ids = [firstId, originalId, replacementId];
    if (new Set(ids).size !== 3 || !ids.every(id=>hand.includes(id) && Object.hasOwn(Roar.cards,id))) return;
    if (!document.getElementById('cut-preview-style')) {
      const style = document.createElement('style');
      style.id = 'cut-preview-style';
      style.textContent = css;
      document.head.append(style);
    }
    const copy = words[L10n.lang] || words.en;
    const {t} = L10n;
    // Healing is capped before simultaneous attacks. Don't count a camera star
    // or infer damage from the opponents' unrevealed moves.
    const hp = board?.players?.[0]?.hp;
    const missing = Number.isFinite(hp) ? Math.max(0,12-hp-Number(!!board?.circuit&&board.event===0&&board.air===0)) : Infinity;
    function describe(id, index) {
      const card = Roar.cards[id];
      const combo = Roar.combo(firstId,id);
      const adjusted=board?.circuit?Circuit.effect(board,0,id,combo,1):null;
      const amount = stat => adjusted?adjusted[stat]:card[stat] + (combo && stat===card.stat ? 1 : 0);
      const effects = [];
      if (card.hit) effects.push(t('ATK')+' '+amount('hit'));
      if (card.block) effects.push(t('Block')+' '+amount('block'));
      if (amount('heal')) effects.push(copy[2]+' '+Math.min(missing,amount('heal')));
      if (card.stars) effects.push('+'+amount('stars')+' \u2605');
      const wave=board?.doom&&Apocalypse.eruption(board,amount('block'));
      if(wave?.reflected)effects.push('↩ '+wave.reflected);
      const side = document.createElement('span');
      side.className = 'cut-side';
      function part(name, content) {
        const label = document.createElement('span');
        label.className = name;
        label.textContent = content;
        side.append(label);
      }
      part('cut-type',copy[index]);
      part('cut-name',t(card.name));
      part('cut-stats',effects.join(' \u00b7 '));
      if (combo) part('cut-up','\u03df '+t('Combo'));
      side.title = t(card.name)+' \u00b7 '+copy[3];
      return side;
    }
    const comparison = document.createElement('span');
    comparison.className = 'cut-compare';
    comparison.setAttribute('role','status');
    const arrow = document.createElement('span');
    arrow.className = 'cut-arrow';
    arrow.setAttribute('aria-hidden','true');
    arrow.textContent = '\u2192';
    comparison.append(describe(originalId,0),arrow,describe(replacementId,1));
    tip.replaceChildren(comparison);
  }
  return Object.freeze({show});
})();
