export const provisionStyles = `
#provisions {
  box-sizing:border-box; width:min(478px,100%); max-height:100%; margin:0; color:#fbf6e5;
  background:linear-gradient(155deg,#234950f7,#132d37fc 64%); box-shadow:0 20px 90px #03192488;
  border:1px solid #deead454; border-radius:21px; overflow:auto; scrollbar-width:thin;
  touch-action:pan-y; overscroll-behavior:contain; font-size:14px; font-variant-numeric:tabular-nums;
  --muted:#c2d8d9; --bright:#ffdc93;
}
#provisions * {box-sizing:border-box}
#provisions header {
  display:flex; gap:11px; position:relative; padding:22px 21px; overflow:hidden; isolation:isolate;
  background:linear-gradient(127deg,#375e5e,#79544a);border-bottom:1px solid #e1dbbb52
}
#provisions[data-mode=shop] header {background:linear-gradient(127deg,#2b5254,#427573)}
#provisions[data-mode=inn] header {background:linear-gradient(127deg,#283f5c,#455877)}
#provisions .goodsRidge {position:absolute;width:100%;height:100%;inset:0;stroke:none;z-index:-1;opacity:.54}
#provisions header>div {margin-right:auto}
#provisions header small {display:block;font:600 11px/1.3 system-ui;letter-spacing:1.15px;color:#ffd69a}
#provisions h2 {font:normal 25px/1.18 Georgia,serif;color:#fff9de;margin:4px 0 0;text-wrap:balance;text-shadow:0 2px 8px #08242688}
#provisions header .close {display:grid;place-items:center; width:32px;height:32px;font-size:23px;
  font-weight:400;line-height:1;padding:0 0 3px;color:#fff3d4;background:#1327307d;
  border-radius:50%;border:1px solid #f1ebc95e}
#provisions header .close:hover {background:#203641}
#provisions .goodsCoins {display:flex;align-items:center;justify-content:center;gap:6px;
  padding:5px 10px 5px 7px;min-width:55px; border:1px solid #ffdb844a;color:#ffdda4;
  border-radius:20px;font-size:15px;font-weight:600; background:#121f29a6}
#provisions .payCoin, #mealStatus .payCoin {width:17px;height:17px;stroke:none;flex-shrink:0}
#provisions .goodsList {padding:6px 21px}
#provisions article {
  display:grid;grid-template-columns:60px minmax(0,1fr) max-content;align-items:center;gap:13px;
  padding:14px 0;line-height:1.4
}
#provisions article+article {border-top:1px solid #e9ecdf23}
#provisions .goodsArt {display:block;width:100%;height:auto;border-radius:50%;
  background:radial-gradient(circle at 50% 20%,#faecb022,#b3dece0a);box-shadow:0 0 0 1px #feebb924 inset}
#provisions article strong {display:block;font:600 16px/1.25 system-ui;color:#fff4d8;letter-spacing:-.15px}
#provisions article p {font-size:13px;line-height:1.45;margin:4px 0 0;color:var(--muted);text-wrap:pretty}
#provisions article small {letter-spacing:0;display:block;font:500 12px/1.4 system-ui;margin-top:5px;color:#94e1c3;text-wrap:balance}
#provisions article small i {font-style:normal;color:#f6ba9d}
#provisions article button {
  display:flex;align-items:center;justify-content:center;gap:4px;min-width:86px;min-height:38px;
  padding:8px 12px;border:1px solid #ffe8a4c9;border-radius:24px;line-height:1.1;
  font-size:14px;font-weight:600;letter-spacing:-.2px;background:linear-gradient(#ffdfa4,#f4c274);
  color:#393126;box-shadow:0 2px 6px #0c232955
}
#provisions article button:disabled {cursor:default;color:#cad7d4b5;background:#aebabe14;box-shadow:none;border:1px solid #c0d8cc26}
#provisions article button:hover:enabled {background:#fff0bf;transform:translateY(-1px)}
#provisions article button:active:enabled {transform:translateY(1px)}
#provisions article button .payCoin {margin-left:2px;width:15px;height:15px}
#provisions footer {font-size:12px;line-height:1.48;color:var(--muted);padding:12px 20px 15px;
  border-top:1px solid #e8e8c923;text-align:center;text-wrap:balance;background:#0719213d}
#provisions footer b {display:block;color:var(--bright);font-size:13px;font-weight:500}
#provisions footer b:not(:empty) {margin-bottom:5px}
#provisions .goodQty {color:var(--bright);white-space:nowrap;font-size:13px}
#bagCount:has(#packedFood) {display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:4px 8px}
#packedFood,#packedFood>span {display:inline-flex;align-items:center;line-height:1.15;gap:8px}
#packedFood>span {gap:2px;color:#f5ecd3;font-size:12px;font-variant-numeric:tabular-nums}
#packedFood .payCoin {width:15px;height:15px;stroke:none}
#packedFood .goodsArt {width:23px;height:23px}
#mealStatus {display:flex;align-items:center;gap:4px;white-space:nowrap;color:#ffdf95;
  padding:0 0 0 6px;border-left:1px solid #eedfbe73;font-size:11px;font-weight:600;font-variant-numeric:tabular-nums}
#weatherBtn #mealStatus svg {width:14px;height:14px;color:inherit}
@media(max-width:475px) {
  #provisions {border-radius:16px}
  #provisions header{padding:17px 12px;gap:8px}
  #provisions h2{font-size:clamp(17px,5.4vw,23px)}
  #provisions header small{font-size:10px}
  #provisions .goodsList{padding:4px 12px}
  #provisions article {grid-template-columns:clamp(36px,11.2vw,52px) minmax(0,1fr) max-content;gap:9px;padding:12px 0}
  #provisions article strong{font-size:14px}
  #provisions article p {font-size:12px}
  #provisions article small {font-size:11px}
  #provisions article button{min-width:65px;min-height:36px;gap:3px;font-size:12px;padding:6px 8px}
  #provisions article button .payCoin {width:13px;height:13px}
  #provisions footer {padding:10px 13px 13px;font-size:11px}
}
@media(max-height:535px) and (orientation:landscape) {
  #provisions {width:min(700px,100%);border-radius:14px}
  #provisions header{padding:10px 15px;gap:9px}
  #provisions h2{font-size:19px}
  #provisions header small{font-size:9px}
  #provisions .goodsList{display:grid;grid-template-columns:1fr 1fr;column-gap:22px;padding:4px 16px}
  #provisions article:nth-child(2){border:none}
  #provisions article{grid-template-columns:40px minmax(0,1fr) max-content;gap:8px;padding:10px 0}
  #provisions article strong{font-size:14px}
  #provisions article p,#provisions article small{font-size:11.5px;line-height:1.36}
  #provisions article button{min-width:64px;font-size:12px;padding:6px 8px}
  #provisions footer {padding:8px 13px 10px;font-size:11px}
}
`;
