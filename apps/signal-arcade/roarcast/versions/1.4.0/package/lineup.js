// Cove owns all model bindings. This session only remembers which IDs fill the three seats.
const Lineup = (() => {
  'use strict';
  const choices = new WeakMap();
  const valid = /^[a-z][a-z0-9-]{0,63}$/;
  const copy = {
    swap: ["Swap rival roles","\u4e92\u6362\u5bf9\u624b\u89d2\u8272","\u30e9\u30a4\u30d0\u30eb\u306e\u5f79\u5272\u3092\u4ea4\u63db","\uc0c1\ub300 \uc5ed\ud560 \ub9de\ubc14\uafb8\uae30"],
    builtIn: ["Game calls","\u5185\u7f6e\u89e3\u8bf4","\u30b2\u30fc\u30e0\u306e\u5b9f\u6cc1","\uae30\ubcf8 \ud574\uc124"],
    writer: ["Commentary writer","\u89e3\u8bf4\u6587\u6848","\u5b9f\u6cc1\u306e\u53f0\u672c","\ud574\uc124 \uc791\uc131"],
    vacant: ["Choose a role","\u9009\u62e9\u89d2\u8272","\u5f79\u5272\u3092\u9078\u3076","\uc5ed\ud560 \uc120\ud0dd"],
    ready: ["Assign two different rival roles.","\u4e3a\u4e24\u4f4d\u5bf9\u624b\u9009\u62e9\u4e0d\u540c\u7684\u89d2\u8272\u3002","\u5bfe\u6226\u76f8\u624b\u306b\u5225\u3005\u306e\u5f79\u5272\u3092\u9078\u3093\u3067\u304f\u3060\u3055\u3044\u3002","\ub450 \uc0c1\ub300\uc5d0\uac8c \uc11c\ub85c \ub2e4\ub978 \uc5ed\ud560\uc744 \uc9c0\uc815\ud558\uc138\uc694."],
    short: ["Add two rival roles in Cove. Reserve announcer for commentary.","\u8bf7\u5728 Cove \u6dfb\u52a0\u4e24\u540d\u5bf9\u624b\u89d2\u8272\uff0cannouncer \u7559\u7ed9\u89e3\u8bf4\u3002","Cove \u3067\u5bfe\u6226\u76f8\u624b\u306e\u5f79\u5272\u3092 2 \u3064\u8ffd\u52a0\u3057\u307e\u3059\u3002announcer \u306f\u5b9f\u6cc1\u7528\u3067\u3059\u3002","Cove\uc5d0\uc11c \uc0c1\ub300 \uc5ed\ud560 \ub450 \uac1c\ub97c \ucd94\uac00\ud558\uc138\uc694. announcer\ub294 \ud574\uc124 \uc804\uc6a9\uc785\ub2c8\ub2e4."],
    cloud: ["Cloud models can receive match data with your approval.","\u9009\u62e9\u4e91\u7aef\u6a21\u578b\u65f6\uff0cCove \u4f1a\u5728\u53d1\u9001\u5bf9\u5c40\u4fe1\u606f\u524d\u5f81\u6c42\u540c\u610f\u3002","\u30af\u30e9\u30a6\u30c9\u30e2\u30c7\u30eb\u306b\u306f\u627f\u8a8d\u5f8c\u306b\u5bfe\u6226\u60c5\u5831\u304c\u9001\u3089\u308c\u307e\u3059\u3002","\ud074\ub77c\uc6b0\ub4dc \ubaa8\ub378\uc5d0\ub294 \uc2b9\uc778 \ud6c4 \ub300\uc804 \uc815\ubcf4\uac00 \uc804\uc1a1\ub429\ub2c8\ub2e4."],
    guide: ["Set up model roles in Cove","\u5728 Cove \u4e2d\u914d\u7f6e\u6a21\u578b\u89d2\u8272","Cove \u3067\u30e2\u30c7\u30eb\u306e\u5f79\u5272\u3092\u8a2d\u5b9a","Cove\uc5d0\uc11c \ubaa8\ub378 \uc5ed\ud560 \uc124\uc815"],
    open: ["Open Roarcast.coveapp in Cove and allow text generation.","\u7528 Cove \u6253\u5f00 Roarcast.coveapp\uff0c\u5141\u8bb8\u751f\u6210\u6587\u672c\u3002","Cove \u3067 Roarcast.coveapp \u3092\u958b\u304d\u3001\u30c6\u30ad\u30b9\u30c8\u751f\u6210\u3092\u8a31\u53ef\u3057\u307e\u3059\u3002","Cove\uc5d0\uc11c Roarcast.coveapp\uc744 \uc5f4\uace0 \ud14d\uc2a4\ud2b8 \uc0dd\uc131\uc744 \ud5c8\uc6a9\ud558\uc138\uc694."],
    roles: ["In App settings \u2192 Model roles, use Add role to create lion and octo. Both can use the same model.","\u8fdb\u5165\u5e94\u7528\u8bbe\u7f6e \u2192 \u6a21\u578b\u89d2\u8272\uff0c\u70b9\u51fb\u300c\u6dfb\u52a0\u89d2\u8272\u300d\uff0c\u5206\u522b\u521b\u5efa lion \u548c octo\u3002\u4e24\u8005\u53ef\u5171\u7528\u6a21\u578b\u3002","\u30a2\u30d7\u30ea\u8a2d\u5b9a \u2192 \u30e2\u30c7\u30eb\u306e\u5f79\u5272\u3067\u300c\u5f79\u5272\u3092\u8ffd\u52a0\u300d\u3092\u9078\u3073\u3001lion \u3068 octo \u3092\u4f5c\u6210\u3057\u307e\u3059\u3002\u540c\u3058\u30e2\u30c7\u30eb\u3082\u4f7f\u3048\u307e\u3059\u3002","\uc571 \uc124\uc815 \u2192 \ubaa8\ub378 \uc5ed\ud560\uc5d0\uc11c \uc5ed\ud560 \ucd94\uac00\ub97c \ub20c\ub7ec lion\uacfc octo\ub97c \ub9cc\ub4dc\uc138\uc694. \uac19\uc740 \ubaa8\ub378\uc744 \uc368\ub3c4 \ub429\ub2c8\ub2e4."],
    model: ["Choose an on-device provider and language model for each role to play locally. Save, then reopen the game.","\u79bb\u7ebf\u5bf9\u6218\u65f6\uff0c\u4e3a\u6bcf\u4e2a\u89d2\u8272\u9009\u62e9\u672c\u673a\u63d0\u4f9b\u65b9\u548c\u8bed\u8a00\u6a21\u578b\u3002\u4fdd\u5b58\u540e\u91cd\u65b0\u6253\u5f00\u6e38\u620f\u3002","\u30ed\u30fc\u30ab\u30eb\u3067\u904a\u3076\u306b\u306f\u5404\u5f79\u5272\u306b\u7aef\u672b\u5185\u306e\u30d7\u30ed\u30d0\u30a4\u30c0\u30fc\u3068\u8a00\u8a9e\u30e2\u30c7\u30eb\u3092\u6307\u5b9a\u3057\u3001\u4fdd\u5b58\u3057\u3066\u30b2\u30fc\u30e0\u3092\u958b\u304d\u76f4\u3057\u307e\u3059\u3002","\ub85c\uceec\ub85c \ud50c\ub808\uc774\ud558\ub824\uba74 \uc5ed\ud560\ub9c8\ub2e4 \uae30\uae30 \ub0b4 \uc81c\uacf5\uc5c5\uccb4\uc640 \uc5b8\uc5b4 \ubaa8\ub378\uc744 \uc9c0\uc815\ud558\uace0 \uc800\uc7a5\ud55c \ud6c4 \uac8c\uc784\uc744 \ub2e4\uc2dc \uc5ec\uc138\uc694."],
    optional: ["For custom commentary, add a third role such as announcer and assign a language model. Voice settings are separate.","\u60f3\u8ba9\u6a21\u578b\u64b0\u5199\u89e3\u8bf4\uff0c\u53ef\u53e6\u52a0 announcer \u5e76\u6307\u5b9a\u8bed\u8a00\u6a21\u578b\u3002\u58f0\u97f3\u5728\u8bed\u97f3\u8bbe\u7f6e\u4e2d\u5355\u72ec\u9009\u62e9\u3002","\u5b9f\u6cc1\u306e\u53f0\u672c\u3082\u751f\u6210\u3059\u308b\u5834\u5408\u306f\u3001announcer \u306a\u3069\u306e\u8ffd\u52a0\u306e\u5f79\u5272\u306b\u8a00\u8a9e\u30e2\u30c7\u30eb\u3092\u6307\u5b9a\u3057\u307e\u3059\u3002\u97f3\u58f0\u306f\u5225\u306b\u8a2d\u5b9a\u3057\u307e\u3059\u3002","\ud574\uc124\ub3c4 \uc0dd\uc131\ud558\ub824\uba74 announcer \uac19\uc740 \uc138 \ubc88\uc9f8 \uc5ed\ud560\uc5d0 \uc5b8\uc5b4 \ubaa8\ub378\uc744 \uc9c0\uc815\ud558\uc138\uc694. \uc74c\uc131\uc740 \ubcc4\ub3c4\ub85c \uc124\uc815\ud569\ub2c8\ub2e4."]
  };
  const text = key => copy[key][['en','zh','ja','ko'].indexOf(L10n.lang)] ?? copy[key][0];
  let unwatch;

  function available(host) {
    try {
      if (!host?.supports?.('ai.generate') || typeof host.ai?.generate !== 'function') return [];
      const roles = host.ui.getContext()?.modelRoles;
      return Array.isArray(roles)
        ? [...new Set(roles.filter(id => typeof id==='string' && valid.test(id)))] : [];
    } catch {
      return [];
    }
  }

  function seats(host, roles) {
    const saved = choices.get(host);
    if (saved) {
      // Don't silently route a revoked role to a newly configured provider.
      const current = saved.map(id => roles.includes(id) ? id : '');
      if (current.some((id,n)=>id!==saved[n])) choices.set(host,current);
      return current;
    }
    const rivals = roles.filter(id => id!=='announcer');
    const current = ['lion','octo'].map(id => rivals.includes(id) ? id : '');
    for (let n=0; n<2; n++) {
      if (!current[n]) current[n] = rivals.find(id => !current.includes(id)) || '';
    }
    current.push('');
    if (current[0] && current[1]) choices.set(host,current);
    return current;
  }

  function ids(host) {
    const current = seats(host,available(host));
    return current[0] && current[1] ? current.slice() : null;
  }

  const css = `
    .rolePanel { margin:10px 0 12px; font:650 13px/1.4 system-ui,sans-serif }
    .rolePanel .roster { display:grid; grid-template-columns:minmax(0,1fr) 36px minmax(0,1fr); gap:8px; align-items:end;
      padding:10px 11px 12px; background:linear-gradient(106deg,#2f182d,#19152f 48%,#321749);
      box-shadow:inset 0 0 0 1px #ffefd337,0 3px 0 #070418; border-radius:7px }
    .rolePanel label { display:grid; gap:6px; min-width:0 }
    .rolePanel label:last-child { grid-column:1/-1; grid-template-columns:minmax(0,1fr) minmax(0,49%); align-items:center;
      padding-top:8px; border-top:1px dashed #a087b671 }
    .rolePanel label > span { display:flex; align-items:center; gap:5px; line-height:1.16; font-weight:850; color:var(--tint) }
    .rolePanel svg { width:18px; height:18px; flex:none; fill:currentColor }
    .rolePanel select, #lineup .rolePanel button.cv-choice { width:100%; min-width:0; min-height:36px; padding:6px 4px; color:#fff; font-size:13px;
      background:#171329; border-color:var(--tint); text-overflow:ellipsis; box-shadow:0 2px 0 #090518 }
    .rolePanel #swapRoles { display:grid; place-items:center; align-self:end; height:36px; background:#ffda3a; color:#190a24;
      box-shadow:0 3px #ab542a; border:2px solid #080618; border-radius:7px; transform:skew(-5deg) }
    .rolePanel #swapRoles:enabled:hover { background:#fff2a0 }
    .rolePanel :disabled { opacity:.63; cursor:default }
    .rolePanel p { margin:7px 0; font-size:12.5px; line-height:1.42 }
    .rolePanel [role=status] { color:#ffd779 }
    .rolePanel .roleGuide { cursor:pointer; color:#84eaff; padding:4px 0; font-weight:800 }
    .rolePanel ol { margin:3px 0 6px; padding-left:21px; color:#e0e6f9 }
    .rolePanel li+li { margin-top:5px }
    @media(max-width:365px) {
      .rolePanel .roster { gap:5px; padding-inline:7px; grid-template-columns:minmax(0,1fr) 31px minmax(0,1fr) }
      .rolePanel label span { font-size:12px; gap:3px }
    }`;
  const glyph = d => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
  const marks = [
    'M13 1Q17 6 15 10L20 7Q25 19 14 23Q18 18 12 13Q7 18 10 23Q0 20 4 8L8 12Q7 5 13 1Z',
    'M12 1L15 8L23 9L17 15L19 23L12 19L5 23L7 15L1 9L9 8Z',
    'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0ZM4 10h2a6 6 0 0 0 12 0h2q0 7-7 8v2h4v2H7v-2h4v-2q-7-1-7-8Z',
    'M14 1L23 7L14 12V9H2V5H14ZM10 23L1 17L10 12V15H22V19H10Z'
  ];

  function mount(container,host,locked,onChange) {
    unwatch?.();
    unwatch = null;
    const panel = document.createElement('div');
    panel.className = 'rolePanel';
    const style = document.createElement('style');
    style.textContent = css;
    container.replaceChildren(style,panel);
    const connected = typeof host?.ui?.getContext === 'function';
    const steps = [!connected && 'open','roles','model','optional',!connected && 'cloud'].filter(Boolean);
    const guide = document.createElement('div');
    guide.innerHTML = `<button class="roleGuide" type="button" aria-expanded="false" aria-controls="roleSteps">${text('guide')}</button><ol id="roleSteps" hidden>${steps.map(key =>
      `<li>${text(key)}</li>`).join('')}</ol>`;
    const opener=guide.querySelector('.roleGuide'), instructions=guide.querySelector('ol');
    opener.onclick=()=>{
      instructions.hidden=!instructions.hidden;
      opener.setAttribute('aria-expanded',String(!instructions.hidden));
    };
    panel.append(guide);
    if (!connected) return;
    const roster = document.createElement('div');
    roster.className = 'roster';
    const notice = document.createElement('p');
    notice.setAttribute('role','status');
    const privacy = document.createElement('p');
    privacy.textContent = text('cloud');
    guide.before(roster,notice,privacy);
    const labels = [L10n.name(1), L10n.name(2), text('writer')];
    const inputs = labels.map((label,n) => {
      const row = document.createElement('label');
      row.style.setProperty('--tint',['#ffb457','#f29cff','#75edff'][n]);
      row.innerHTML = `<span>${glyph(marks[n])}${label}</span>`;
      const select = document.createElement('select');
      select.id = ['roleLion','roleOcto','roleCommentator'][n];
      row.append(select);
      roster.append(row);
      return select;
    });
    const swap = document.createElement('button');
    swap.type = 'button';
    swap.id = 'swapRoles';
    swap.dataset.tip = text('swap');
    swap.setAttribute('aria-label',text('swap'));
    swap.innerHTML = glyph(marks[3]);
    inputs[0].parentNode.after(swap);
    let roles = available(host);
    let current = seats(host,roles);

    function render() {
      const rivals = roles.filter(id=>id!=='announcer');
      const ready = !!(current[0] && current[1]);
      notice.hidden = ready;
      notice.textContent = ready ? '' : text(rivals.length<2?'short':'ready');
      swap.disabled = locked || !ready;
      inputs.forEach((select,n) => {
        select.replaceChildren();
        if (n===2 || !current[n]) {
          const empty = new Option(text(n===2?'builtIn':'vacant'),'');
          empty.disabled = n<2;
          select.append(empty);
        }
        for (const id of n===2 ? roles : rivals) {
          const option = new Option(id,id);
          option.disabled = current.includes(id) && id!==current[n];
          select.append(option);
        }
        select.value = current[n];
        select.disabled = locked || (n===2 ? !current[2] && (!ready || roles.length<3) : rivals.length<2);
      });
    }
    function commit(next) {
      const live = available(host);
      const unique = next.filter(Boolean);
      if (locked || next.slice(0,2).some((id,n)=>id==='announcer' || (!id && current[n])) ||
          new Set(unique).size!==unique.length || !unique.every(id=>live.includes(id))) {
        refresh();
        render();
        return;
      }
      choices.set(host,next);
      current = next;
      roles = live;
      render();
      onChange?.(ids(host));
    }
    function refresh() {
      const live = available(host);
      if (roles.join(',')===live.join(',')) return;
      roles = live;
      current = seats(host,roles);
      render();
      onChange?.(ids(host));
    }
    swap.onclick = () => commit([current[1],current[0],current[2]]);
    inputs.forEach((select,n) => {
      select.onchange = () => {
        if (select.disabled || select.selectedIndex<0) return render();
        const next = current.slice();
        next[n] = select.value;
        commit(next);
      };
    });
    render();
    const off = host.ui.onContextChange?.(() => {
      if (!panel.isConnected) return;
      refresh();
    });
    if (typeof off === 'function') unwatch = off;
  }
  return Object.freeze({ ids, mount });
})();
