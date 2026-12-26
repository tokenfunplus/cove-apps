// Remember only the UI locale. Sandboxed hosts can restrict web storage.
(() => {
  const selector = document.getElementById('language');
  const langs = {
    zh:['zh-CN','\u8bed\u8a00','\u602a\u517d\u5927\u4e71\u6597','\u53cc\u6740\u6311\u6218'],
    ja:['ja-JP','\u8a00\u8a9e','\u602a\u7363\u30d0\u30c8\u30eb','\u30c0\u30d6\u30ebKO'],
    ko:['ko-KR','\uc5b8\uc5b4','\uad34\uc218 \ub300\uacb0','\ub354\ube14 KO'],
    en:['en-US','Language','Monster Card Battle','Double K.O.']
  };
  const key = 'roarcast.locale';
  const supported = code => Object.hasOwn(langs,code);
  let saved;
  try { saved = localStorage.getItem(key); } catch {}
  const override = new URLSearchParams(location.search).get('lang');
  function sync() {
    const code=L10n.lang;
    const [locale,label,standard,challenge]=langs[code];
    document.documentElement.lang=locale;
    selector.value=code;
    selector.setAttribute('aria-label',label);
    selector.title=label;
    document.title='Roarcast • '+(document.getElementById('game').hasAttribute('data-challenge')?challenge:standard);
  }
  window.addEventListener('roarlanguage', sync);
  new MutationObserver(sync).observe(document.getElementById('game'),{attributes:true,attributeFilter:['data-challenge']});
  selector.onchange=()=>{
    const next=selector.value;
    if(!supported(next))return;
    try {localStorage.setItem(key,next);} catch {}
    Booth.stop();
    L10n.set(next);
    sync();
    selector.blur();
    Booth.play('flip');
  };
  L10n.set(supported(override)?override:supported(saved)?saved:'zh');
  sync();
})();
