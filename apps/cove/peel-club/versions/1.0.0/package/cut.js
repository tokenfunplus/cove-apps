// The edge editor keeps changes in a temporary alpha channel until the user accepts.
(() => {
  "use strict";
  const copy = {
    import: ["Add a photo", "添加照片", "写真を追加", "사진 추가"],
    studio: ["Cutout studio", "抠图工作台", "切り抜き工房", "오려내기 공방"],
    drop: ["Drop or paste a photo", "拖入或粘贴一张照片", "写真をドロップまたはペースト", "사진을 놓거나 붙여넣으세요"],
    choose: ["Choose photo", "选择照片", "写真を選ぶ", "사진 선택"],
    camera: ["Camera", "拍照", "カメラ", "카메라"],
    auto: ["Auto cut a file in Cove", "用 Cove 自动抠图", "Cove でファイルを自動切り抜き", "Cove에서 파일 자동 오리기"],
    example: ["Try the puppy", "小狗练习", "子犬で試す", "강아지 연습"],
    cat: ["Try the cat", "橘猫练习", "子猫で試す", "고양이 연습"],
    newHint: ["Choose a photo to keep the full frame for touch-ups. Auto cut shares just the cutout.", "选择照片可保留完整画面供修边。自动抠图仅返回抠出的部分。", "写真を選ぶと元の画像も使えます。自動切り抜きでは切り抜いた部分のみ届きます。", "사진을 선택하면 원본을 보면서 다듬을 수 있어요. 자동 오리기는 잘라낸 부분만 가져와요."],
    badFile: ["Choose a JPEG, PNG or WebP up to 32 MB and 64 MP.", "请选择不超过 32 MB、6400 万像素的 JPEG、PNG 或 WebP。", "32 MB・6400 万画素以内の JPEG、PNG、WebP を選んでください。", "32MB 및 6400만 화소 이하의 JPEG, PNG 또는 WebP를 선택하세요."],
    noImage: ["That photo didn’t open. Try a different file.", "无法打开照片，请换一张。", "写真を開けません。別のファイルをお試しください。", "사진을 열 수 없어요. 다른 파일을 선택해 주세요."],
    phoneAccess: ["Enable photo editing on the Mac or keep editing there.", "请在 Mac 上开启照片编辑权限或回到 Mac 继续。", "Mac で写真の編集を許可するか、Mac で作業を続けてください。", "Mac에서 사진 편집을 허용하거나 Mac에서 계속하세요."],
    denied: ["Check access in Cove App settings, or try the offline tools.", "请在 Cove 应用设置中检查权限，或用离线工具。", "Cove のアプリ設定で権限を確認するか、オフラインツールをお試しください。", "Cove 앱 설정에서 권한을 확인하거나 오프라인 도구를 사용해 보세요."],
    model: ["Check the local model in Cove. You can also try Quick trim or Lasso on a photo.", "请检查 Cove 本地模型，也可选择照片用快剪或套索。", "Cove のローカルモデルを確認してください。写真を選び、簡単カットや投げ縄も使えます。", "Cove 로컬 모델을 확인하세요. 사진을 선택해 빠른 자르기나 올가미도 쓸 수 있어요."],
    cameraIssue: ["Check the camera grant, system access and pairing. You can also choose a photo.", "请检查拍照授权、系统相机权限及配对状态，也可直接选择照片。", "カメラの権限とペアリングを確認してください。写真からも作れます。", "카메라 권한과 페어링 상태를 확인하세요. 사진 파일도 사용할 수 있어요."],
    canceled: ["Nothing changed.", "已取消，未更改。", "変更せずに戻りました。", "변경한 내용이 없어요."],
    waiting: ["Waiting for Cove…", "等待 Cove…", "Cove の応答待ち…", "Cove 응답 대기 중…"],
    preparing: ["Preparing photo…", "正在准备照片…", "写真を準備中…", "사진 준비 중…"],
    cancel: ["Cancel", "取消", "キャンセル", "취소"],
    close: ["Cancel and close", "取消并关闭", "キャンセルして閉じる", "취소하고 닫기"],
    done: ["Use cutout", "使用抠图", "切り抜きを使う", "오린 사진 사용"],
    saveMac: ["Save to Mac", "存到 Mac", "Mac に保存", "Mac에 저장"],
    store: ["Keep the original in this copy for future edits", "在此副本保留原图以便再次修边", "次の編集のためにこのコピーに元画像を残す", "다음 편집을 위해 이 사본에 원본 보관"],
    saving: ["Preparing cutout…", "正在处理抠图…", "切り抜きを準備中…", "오린 사진 준비 중…"],
    saveFail: ["Couldn’t apply the cutout. Check storage and try again.", "未能应用抠图，请检查存储空间后重试。", "切り抜きを反映できません。空き容量を確認してください。", "적용할 수 없어요. 저장 공간을 확인하고 다시 시도하세요."],
    empty: ["The whole photo is hidden. Undo or paint with Restore.", "整张照片都隐藏了，请撤销或用恢复笔涂回。", "写真がすべて隠れています。取り消すか復元ブラシで戻してください。", "사진이 모두 가려졌어요. 실행 취소하거나 복원 브러시를 사용하세요."],
    undo: ["Undo", "撤销", "取り消す", "실행 취소"],
    redo: ["Redo", "重做", "やり直す", "다시 실행"],
    reset: ["Restore all", "恢复全图", "すべて復元", "모두 복원"],
    guide: ["Show removed areas faintly", "淡显抹去的部分", "消した部分を薄く表示", "지운 부분 흐리게 표시"],
    zoomOut: ["Zoom out", "缩小", "縮小", "축소"],
    zoomIn: ["Zoom in", "放大", "拡大", "확대"],
    fit: ["Fit to window", "适应窗口", "全体を表示", "화면에 맞추기"],
    surface: ["Change preview background", "切换预览底色", "確認用の背景を切り替え", "미리 보기 배경 변경"],
    canvas: ["Move with arrows, Shift for bigger steps, Enter to use tool. Pinch or scroll to zoom.", "方向键移动，按住 Shift 加大步长，回车使用工具。双指或滚轮缩放。", "矢印で移動、Shift で大きく移動、Enter で適用。ピンチかスクロールで拡大。", "화살표로 이동, Shift로 크게 이동, Enter로 도구 적용. 두 손가락이나 스크롤로 확대하세요."],
    tools: ["Edge tools", "修边工具", "ふちの調整", "가장자리 도구"],
    subject: ["Select subject in Cove", "在 Cove 中选取主体", "Cove で被写体を選択", "Cove에서 피사체 선택"],
    quick: ["Quick trim", "背景快剪", "簡単カット", "빠른 자르기"],
    quickHint: ["Quick trim clears plain backdrops. For busy ones, trace with Lasso.", "快剪可去掉纯色背景。复杂背景请用套索描边。", "簡単カットで単色の背景を消せます。複雑な背景は投げ縄で。", "단색 배경은 빠른 자르기로, 복잡한 배경은 올가미로 제거하세요."],
    wand: ["Wand", "魔棒", "魔法の杖", "마법봉"],
    wandHint: ["Tap a background color to clear matching pixels that touch.", "点一下背景，抹去相连的相近颜色。", "背景をタップすると、同じ色が続く部分を消します。", "배경색을 누르면 이어진 비슷한 색이 사라져요."],
    lasso: ["Lasso", "套索", "投げ縄", "올가미"],
    lassoHint: ["Draw a loop around the part to keep. Lift to close.", "圈住想保留的部分，松开即可闭合。", "残したい部分を囲み、指を離して閉じます。", "남길 부분을 둘러 그린 뒤 손을 떼세요."],
    erase: ["Erase", "擦除", "消しゴム", "지우기"],
    eraseHint: ["Brush over stray edges. Zoom in for a single whisker.", "涂掉多余边缘，放大后可精修每一根胡须。", "不要なふちをなぞって消します。拡大すればひげ一本まで。", "필요 없는 가장자리를 지워요. 확대하면 수염 한 가닥까지 다듬을 수 있어요."],
    keep: ["Restore", "恢复", "復元", "복원"],
    keepHint: ["Brush back missing detail from the original. The eye shows a guide.", "涂回原图细节。点眼睛可淡显原图参考。", "なぞって元の細部を復元。目のボタンでガイド表示。", "원본에서 사라진 부분을 칠해 되살려요. 눈 버튼으로 가이드를 켜세요."],
    pan: ["Move", "平移", "移動", "이동"],
    panHint: ["Zoom in, then drag to inspect the edges. Shift-drag also works in other tools.", "放大后拖动检查边缘。用其他工具时也可按住 Shift 拖动。", "拡大してドラッグで確認。ほかのツールでも Shift とドラッグで移動できます。", "확대한 뒤 끌어서 가장자리를 살펴보세요. 다른 도구에서도 Shift를 누르고 끌 수 있어요."],
    brush: ["Brush size", "笔刷大小", "ブラシサイズ", "브러시 크기"],
    softness: ["Softness", "柔边", "ぼかし", "부드러움"],
    tolerance: ["Color range", "颜色容差", "色の範囲", "색상 범위"],
    refined: ["Trimmed. Restore fine details with the brush.", "已去底，可用恢复笔补回细节。", "背景を消しました。細部は復元ブラシで。", "잘랐어요. 브러시로 세부를 복원하세요."],
    noTrim: ["No clear backdrop found. Try Wand or Lasso.", "没找到清晰的背景，请试试魔棒或套索。", "背景を判別できません。魔法の杖か投げ縄をお試しください。", "배경을 구분하기 어려워요. 마법봉이나 올가미를 써 보세요."],
    busyDrop: ["Finish this cutout or cancel before adding another photo.", "请先完成本次抠图或取消，再添加其他照片。", "次の写真は切り抜きを完了するかキャンセルしてから追加してください。", "다른 사진을 추가하려면 먼저 작업을 완료하거나 취소해 주세요."]
  };

  const glyphs = {
    choose: 'M3 6h18v14H3z M3 16l5-5 5 5 3-3 5 5 M16 9h.1',
    camera: 'M3 7h4l2-3h6l2 3h4v13H3z M16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0',
    auto: 'M10 3Q11 12 20 13Q11 14 10 22Q9 14 2 13Q9 12 10 3 M18 2v6 M15 5h6',
    close: 'M6 6l12 12 M18 6L6 18',
    undo: 'M4 10h11a5 5 0 0 1 0 10h-3 M9 5l-5 5 5 5',
    redo: 'M20 10H9a5 5 0 0 0 0 10h3 M15 5l5 5-5 5',
    reset: 'M4 11a8 8 0 1 1 1 5 M4 5v6h6',
    guide: 'M2 12Q12-3 22 12Q12 27 2 12 M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
    zoomOut: 'M5 12h14',
    zoomIn: 'M5 12h14 M12 5v14',
    quick: 'M7 5a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M7 19a3 3 0 1 1-6 0 3 3 0 1 1 6 0 M6 7l14 13 M6 17L20 4 M19 10v4 M17 12h4',
    wand: 'M3 18L15 6l3 3L6 21z M12 9l3 3 M6 3v5 M3.5 5.5h5 M17 16v5 M14.5 18.5h5 M19 2h3 M20.5.5v3',
    lasso: 'M11 17c12 2 15-13 1-13S0 15 6 16 M11 16a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0 M8 18q0 5-5 2',
    erase: 'M3 13l11-11 8 8-11 11H9l-6-6z M7 9l8 8 M11 21h10',
    keep: 'M4 21l1-4 11-13q4-4 5 1L9 19z M13 8l4 4 M6 3v6 M3 6h6',
    pan: 'M6 13V5a1.5 1.5 0 0 1 3 0v5-7a1.5 1.5 0 0 1 3 0v7-5a1.5 1.5 0 0 1 3 0v6-4a1.5 1.5 0 0 1 3 0v7q0 7-6 7-3 0-5-2l-5-6q0-3 4 0z',
    done: 'M4 12l5 5L20 6'
  };
  const icon = key => `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${glyphs[key]}"/></svg>`;
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));

  async function loadImage(src) {
    if (src instanceof Blob) {
      if (src.size > 32 * 1024 ** 2) throw new Error('badFile');
      const head = new DataView(await src.slice(0, 16).arrayBuffer());
      if (head.byteLength < 16 || !(head.getUint16(0) === 0xffd8 ||
          head.getUint32(0) === 0x89504e47 ||
          head.getUint32(0) === 0x52494646 && head.getUint32(8) === 0x57454250))
        throw new Error('badFile');
      return createImageBitmap(src, {imageOrientation: 'from-image'});
    }
    if (!(typeof src === "string" && (/^data:image\/(?:jpeg|png|webp);base64,/i.test(src) ||
          /^(?:\.\/)?art\/[a-z0-9_.-]+\.(?:webp|png|jpe?g)$/i.test(src)))) throw new Error("badFile");
    const image = new Image();
    if (location.protocol !== 'file:' && !src.startsWith('data:')) image.crossOrigin = 'anonymous';
    image.src = src;
    await image.decode();
    return image;
  }

  function png(canvas) {
    return new Promise((resolve,reject)=>{
      canvas.toBlob(blob=>{
        if (!blob) return reject(new Error("PNG encoding failed"));
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(reader.error);
        reader.readAsDataURL(blob);
      },"image/png");
    });
  }

  function layer(width, height) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    return canvas.getContext("2d", {willReadFrequently:true});
  }

  // Match connected pixels only. A soft band just inside the threshold keeps
  // the fringe on hair and whiskers partially transparent at full resolution.
  function clearConnected(doc, tolerance, point) {
    const {w, h, pixels, alpha} = doc;
    const data = pixels.data;
    const palette = [];
    const todo = new Int32Array(w * h);
    const visited = new Uint8Array(w * h);
    const distance = (i, c) => {
      const dr = data[4*i]-c.r, dg = data[4*i+1]-c.g, db = data[4*i+2]-c.b;
      return dr*dr + dg*dg + db*db;
    };
    const range = (tolerance*2.5 + 1) ** 2;
    let tail = 0, cleared = 0;
    // A single backdrop can span sunlit and shaded regions. Estimate its hue
    // in the plane perpendicular to the grey axis, using edge samples only.
    let hueX=0, hueY=0, saturated=0, useHue=false;
    const angle = .95 - tolerance*.009;
    function measure(i) {
      if (!alpha[i]) return;
      const r=data[i*4], g=data[i*4+1], b=data[i*4+2];
      const x=r-(g+b)/2, y=.8660254*(g-b);
      const chroma=Math.sqrt(x*x+y*y);
      if (chroma < Math.max(12,.055*(r+g+b))) return;
      hueX += x/chroma;
      hueY += y/chroma;
      saturated++;
    }
    function hueDistance(i) {
      const r=data[i*4], g=data[i*4+1], b=data[i*4+2];
      const x=r-(g+b)/2, y=.8660254*(g-b);
      const chroma=Math.sqrt(x*x+y*y);
      const dot=x*hueX+y*hueY;
      if (dot<=0 || dot < (angle-.19)*chroma) return Infinity;
      const saturation=dot/Math.max(36,r+g+b);
      const amount=Math.min((dot/chroma-angle)/.19+1, saturation*21);
      return (1-Math.max(0,amount)*.43)*range;
    }
    function sample(i) {
      if (!alpha[i]) return;
      for (const c of palette) {
        if (distance(i,c) < range * .34) {
          c.n++;
          c.r += (data[4*i] - c.r)/c.n;
          c.g += (data[4*i+1] - c.g)/c.n;
          c.b += (data[4*i+2] - c.b)/c.n;
          return;
        }
      }
      palette.push({r:data[4*i], g:data[4*i+1], b:data[4*i+2], n:1});
    }
    function visit(i) {
      if (visited[i]) return;
      visited[i] = 1;
      if (!alpha[i]) return;
      let d = useHue ? hueDistance(i) : Infinity;
      for (const c of palette) d = Math.min(d, distance(i,c));
      if (d > range) return;
      const value = Math.round(alpha[i] * Math.max(0, (d/range - .57) / .43));
      if (!value) todo[tail++] = i;
      if (value < alpha[i]) cleared++;
      alpha[i] = value;
    }
    if (point) {
      const i = Math.floor(point.y)*w + Math.floor(point.x);
      sample(i);
      visit(i);
    } else {
      const border = fn => {
        for (let x=0; x<w; x++) { fn(x); fn((h-1)*w+x); }
        for (let y=0; y<h; y++) { fn(y*w); fn(y*w+w-1); }
      };
      border(measure);
      const magnitude = Math.hypot(hueX,hueY);
      if (saturated > 1.45*(w+h) && magnitude > .938*saturated) {
        hueX /= magnitude;
        hueY /= magnitude;
        useHue = true;
      }
      border(sample);
      palette.sort((a,b) => b.n-a.n);
      if (!useHue && (!palette.length || palette[0].n < (w+h)*.18)) return false;
      while (palette.length>3 || palette.at(-1)?.n < (w+h)*.14) palette.pop();
      border(visit);
    }
    for (let head=0; head<tail; head++) {
      const i = todo[head];
      if (i%w) visit(i-1);
      if ((i+1)%w) visit(i+1);
      if (i>=w) visit(i-w);
      if (i+w<alpha.length) visit(i+w);
    }
    return cleared > 0 && (point || cleared < .996 * alpha.length);
  }

  // Evaluate distance to the whole segment, not a chain of click locations.
  // Min/max compositing makes softness independent of input sampling frequency.
  function brush(doc, from, to, size, soft, keep) {
    const {w, h, alpha, base} = doc;
    if (size===1) {
      from = {x:Math.floor(from.x)+.5,y:Math.floor(from.y)+.5};
      to = {x:Math.floor(to.x)+.5,y:Math.floor(to.y)+.5};
    }
    const r = size/2 + .5;
    const left = Math.max(0, Math.floor(Math.min(from.x,to.x) - r));
    const top = Math.max(0, Math.floor(Math.min(from.y,to.y) - r));
    const right = Math.min(w, Math.ceil(Math.max(from.x,to.x) + r));
    const bottom = Math.min(h, Math.ceil(Math.max(from.y,to.y) + r));
    const dx = to.x-from.x, dy = to.y-from.y;
    const length2 = dx*dx + dy*dy || 1;
    for (let y=top; y<bottom; y++) {
      for (let x=left; x<right; x++) {
        const ux = x+.5-from.x, uy = y+.5-from.y;
        const p = clamp((ux*dx+uy*dy)/length2,0,1);
        const distance = Math.sqrt((ux-p*dx)**2+(uy-p*dy)**2);
        const strength = clamp((r-distance)/(1+(r-1)*soft),0,1);
        const i = y*w+x;
        alpha[i] = keep ? Math.max(alpha[i], Math.round(strength*base[i]))
                        : Math.min(alpha[i], Math.round((1-strength)*base[i]));
      }
    }
    if (right>left && bottom>top) patch(doc,left,top,right,bottom);
  }

  function patch(doc, l=0, t=0, r=doc.w, b=doc.h) {
    const {w, alpha, pixels, work} = doc;
    for (let y=t; y<b; y++) {
      for (let i=y*w+l, end=y*w+r; i<end; i++) pixels.data[4*i+3]=alpha[i];
    }
    work.putImageData(pixels,0,0,l,t,r-l,b-t);
  }

  function applyLasso(doc, points) {
    if (points.length < 3) return;
    const {work,w,h,alpha} = doc;
    const path = new Path2D();
    for (const p of points) path.lineTo(p.x,p.y);
    work.save();
    work.globalCompositeOperation = "destination-in";
    work.fill(path,"evenodd");
    work.restore();
    const mask = work.getImageData(0,0,w,h).data;
    for (let i=0; i<alpha.length; i++) alpha[i] = Math.min(alpha[i],mask[4*i+3]);
  }

  async function newDocument(src, original, demo) {
    const image = await loadImage(original || src);
    try {
      if (!image.width || !image.height || image.width * image.height > 64e6) throw new Error("badFile");
      const scale = Math.min(1, 2048/Math.max(image.width,image.height));
      const w = demo ? 1280 : Math.max(1,Math.round(image.width*scale));
      const h = demo ? 1080 : Math.max(1,Math.round(image.height*scale));
      const photo = layer(w,h), work = layer(w,h);
      photo.imageSmoothingQuality = "high";
      if (demo) {
        const backdrop = photo.createLinearGradient(0,0,w,h);
        backdrop.addColorStop(0,"#90e4ef");
        backdrop.addColorStop(1,"#a1d6f8");
        photo.fillStyle = backdrop;
        photo.fillRect(0,0,w,h);
        const ratio = .86*Math.min(w/image.width,h/image.height);
        const width = image.width*ratio, height = image.height*ratio;
        photo.drawImage(image,(w-width)/2,(h-height)/2,width,height);
      } else photo.drawImage(image,0,0,w,h);

      const pixels = photo.getImageData(0,0,w,h);
      const base = new Uint8Array(w*h);
      for (let i=0;i<base.length;i++) base[i] = pixels.data[4*i+3];
      const doc = {photo,work,w,h,base,pixels,alpha:base.slice()};
      if (original && original !== src) {
        await restoreMask(doc,src);
      }
      patch(doc);
      return doc;
    } finally { image.close?.(); }
  }

  async function restoreMask(doc,src) {
    const image = await loadImage(src);
    const {w,h,work,base,alpha} = doc;
    work.clearRect(0,0,w,h);
    work.drawImage(image,0,0,w,h);
    const result = work.getImageData(0,0,w,h).data;
    for (let i=0;i<base.length;i++) alpha[i] = Math.min(base[i],result[4*i+3]);
  }

  window.openCut = function openCut({source,original,mode,lang="en",done,cancel}) {
    if (document.querySelector("#peel-cut")) return;
    const host = window.cove;
    const can = key => !!host?.supports?.(key);
    const context = () => host?.ui?.getContext?.() || {};
    const langId = ["en","zh","ja","ko"].indexOf(lang);
    const t = key => copy[key][langId] || copy[key][0];
    const dialog = document.createElement("dialog");
    dialog.id = "peel-cut";
    dialog.setAttribute("aria-labelledby","pc-title");
    const $ = id => dialog.querySelector("#pc-"+id);
    const button = (id,glyph=id,kind="",title=id) =>
      `<button type="button" id="pc-${id}" class="${kind}" aria-label="${t(title)}" title="${t(title)}">${glyph ? icon(glyph) : ""}${kind==="pc-icon"?"":t(title)}</button>`;
    const range = (id,min,max,value,unit) =>
      `<label for="pc-${id}"><span>${t(id)}</span><input type="range" id="pc-${id}" min="${min}" max="${max}" value="${value}"><output id="pc-${id}-out" for="pc-${id}">${value}${unit}</output></label>`;
    const tools = ["quick","wand","lasso","erase","keep","pan"];
    const bg = ["grid","night","pink","white"];
    dialog.innerHTML = `
      <div class="pc-head">
        <img src="art/shears.webp" alt="">
        <div><h2 id="pc-title">${t("import")}</h2><span id="pc-pixels" hidden></span></div>
        <div id="pc-history" hidden>${button("undo","undo","pc-icon")}${button("redo","redo","pc-icon")}</div>
        ${button("close","close","pc-icon")}
      </div>
      <div id="pc-drop">
        <div class="pc-tape" aria-hidden="true">
          <div><img src="art/cat.webp" alt=""></div>
          <img class="pc-gem" src="art/charms2.webp" alt="">
          <img class="pc-heart" src="art/instant.webp" alt="">
        </div>
        <strong>${t("drop")}</strong>
        <span>JPEG · PNG · WebP</span>
        <input type="file" id="pc-file" hidden accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp">
        <div>${button("choose","choose","primary")}${can("camera.capture") ? button("camera") : ""}</div>
        ${can("images.removeBackground") ? button("auto")+`<small>${t("newHint")}</small>` : ""}
        <div class="pc-samples">${button("example","","pc-link")}${button("cat","","pc-link")}</div>
      </div>
      <div id="pc-work" hidden>
        <div class="pc-frame">
          <div id="pc-mat" data-bg="grid">
            <canvas id="pc-view" tabindex="0" aria-label="${t("canvas")}" aria-describedby="pc-hint"></canvas>
            <span id="pc-ring" hidden></span>
          </div>
          <div class="pc-view-tools">
            <button type="button" id="pc-surface" class="pc-icon" aria-label="${t("surface")}" title="${t("surface")}"><i data-bg="night"></i></button>
            ${button("guide","guide","pc-icon")}
            ${button("zoomOut","zoomOut","pc-icon")}
            ${button("fit","","pc-icon")}
            ${button("zoomIn","zoomIn","pc-icon")}
          </div>
        </div>
        <div class="pc-tools" role="group" aria-label="${t("tools")}">
          ${can("local.cutout") ? button("subject","auto") : ""}
          <div class="pc-kit">${tools.map(id=>button(id)).join("")}</div>
          <div class="pc-knobs">
            ${range("tolerance",1,100,23,"%")}
            ${range("brush",1,300,44,"px")}
            ${range("softness",0,100,10,"%")}
          </div>
          <div id="pc-hint" aria-live="polite"></div>
          ${button("reset","reset","pc-link")}
        </div>
      </div>
      <div id="pc-status" role="status" hidden></div>
      <div id="pc-foot" hidden>
        <label><input id="pc-store" type="checkbox" role="switch" checked><span>${t("store")}</span></label>
        ${button("cancel","")}
        ${button("done","done","primary",context().phone?"saveMac":"done")}
      </div>`;
    const view = $("view"), mat = $("mat"), ring = $("ring"), output = view.getContext("2d");
    const stopper = new AbortController();
    const focusBack = document.activeElement;
    const history = [], redo = [], pointers = new Map();
    let doc, busy = false, saving = false, stroke, pinch, guide = false;
    let tool = "wand", keyboard, zoom = 1, scale = 1, panX = 0, panY = 0;
    let vw=0, vh=0, frame, statusTimer;
    function status(key, lasting=false) {
      clearTimeout(statusTimer);
      $("status").hidden = !key;
      if (doc) $("hint").hidden = !!key;
      $("status").textContent = key ? t(key) : "";
      if (key && !lasting) statusTimer = setTimeout(()=>status(""),4800);
    }
    function finish(accepted=false) {
      if (!dialog.open || saving && !accepted) return;
      stopper.abort();
      observer.disconnect();
      clearTimeout(statusTimer);
      cancelAnimationFrame(frame);
      dialog.close();
      dialog.remove();
      if (focusBack?.isConnected) focusBack.focus({preventScroll:true});
      if (!accepted) cancel?.();
      document.dispatchEvent(new Event("peel-cut-closed"));
    }
    function controls() {
      // Move focus before disabling the last undo/redo or zoom button.
      // Otherwise the shortcut following a button click can miss the dialog.
      const active = document.activeElement;
      if (active===$("undo") && !history.length || active===$("redo") && !redo.length ||
          active===$("zoomOut") && zoom<=1 || active===$("zoomIn") && zoom>=64) {
        view.focus({preventScroll:true});
      }
      $("undo").disabled = !history.length;
      $("redo").disabled = !redo.length;
      $("zoomOut").disabled = zoom<=1;
      $("zoomIn").disabled = zoom>=64;
      $("fit").textContent = +zoom.toFixed(1) + "×";
      $("guide").setAttribute("aria-pressed",guide);
    }
    function setBusy(on,key) {
      busy = on;
      dialog.setAttribute("aria-busy",on);
      for (const id of ["history","work","drop","foot"]) $(id).inert = on;
      $("close").disabled = saving;
      status(key,on);
    }
    async function task(name,fn) {
      if (busy || stroke || !dialog.open) return;
      const trigger = document.activeElement;
      setBusy(true,name);
      try {
        const message = await fn();
        if (!dialog.open) return;
        setBusy(false,message);
      } catch (error) {
        if (!dialog.open) return;
        saving = false;
        const reason = [error?.name,error?.code,error?.message].join(" ");
        const key = error?.message === "badFile" ? "badFile"
          : name === "saving" ? "saveFail"
          : name !== "waiting" ? "noImage"
          : /permission|denied|grant|not.?allowed|disabled/i.test(reason) ? "denied"
          : /camera/i.test(reason) ? "cameraIssue" : "model";
        setBusy(false,key);
      }
      if (trigger?.isConnected && trigger.offsetWidth && !trigger.inert) trigger.focus({preventScroll:true});
      else (doc ? view : $("choose")).focus({preventScroll:true});
    }
    function display(docIn) {
      if (!dialog.open) return;
      doc = docIn;
      $("hint").after($("status"));
      $("drop").hidden = true;
      $("history").hidden = $("work").hidden = $("foot").hidden = $("pixels").hidden = false;
      $("title").textContent = t("studio");
      $("pixels").textContent = doc.w+" × "+doc.h+" px";
      dialog.classList.add("pc-editing");
      dialog.scrollTop = 0;
      const side = Math.max(doc.w,doc.h);
      $("brush").max = Math.max(1,Math.round(side*.26));
      $("brush").value = Math.max(1,Math.round(side*.044));
      $("brush").oninput();
      selectTool(doc.alpha.includes(0) ? "erase" : "wand");
      controls();
      layout();
    }
    function fromFile(file) {
      if (!file) return;
      if (doc) return status("busyDrop");
      task("preparing", async () => display(await newDocument(file)));
    }
    function fromHost(operation) {
      task("waiting",async () => {
        if (operation==="camera") {
          if (!can("camera.capture")) return "cameraIssue";
          let capture;
          try { capture = await host.camera.capture({count:1}); }
          catch { return "cameraIssue"; }
          if (!capture) return "canceled";
          display(await newDocument(capture.photos[0].dataUrl));
        } else if (operation==="auto") {
          const result = await host.images.removeBackground();
          if (!result) return "canceled";
          display(await newDocument(result.dataUrl));
        } else {
          const result = await host.local.cutout({
            image:doc.photo.canvas.toDataURL("image/png"),
            points:[{x:.5,y:.5}]
          });
          if (!dialog.open || !result) return "canceled";
          const before = doc.alpha.slice();
          await restoreMask(doc,result.dataUrl);
          commit(before);
          selectTool("keep");
          return "refined";
        }
      });
    }

    function accept() {
      if (!doc || busy || stroke) return;
      if (!doc.alpha.some(a=>a>22)) return status("empty");
      const ctx = context();
      if (ctx.phone && (!ctx.phoneCanEdit || !can("media.put"))) return status("phoneAccess");
      saving = true;
      task("saving",async () => {
        const source = await png(doc.work.canvas);
        const keepBoth = $("store").checked && doc.alpha.some((a,i)=>a!==doc.base[i]);
        const original = keepBoth ? await png(doc.photo.canvas) : source;
        if (await done({source,original}) === false)
          throw new Error("saveFail");
        finish(true);
      });
    }

    // Store alpha only, and bound history independently of image dimensions.
    function commit(before) {
      if (doc.alpha.every((a,i)=>before[i]===a)) return;
      history.push(before);
      while (history.length>60 || history.length * before.byteLength > 48*1024**2) history.shift();
      redo.length=0;
      patch(doc);
      controls();
      redraw();
    }
    function travel(back) {
      if (!doc || busy || stroke) return;
      const from = back ? history : redo;
      if (!from.length) return;
      (back ? redo : history).push(doc.alpha);
      doc.alpha = from.pop();
      patch(doc);
      controls();
      redraw();
      status("");
    }
    function trim(point) {
      const before = doc.alpha.slice();
      if (!clearConnected(doc, +$("tolerance").value, point)) {
        doc.alpha = before;
        status("noTrim");
        return;
      }
      commit(before);
      if (!point) {
        selectTool("keep");
        status("refined");
      }
    }
    function selectTool(id) {
      if (stroke) return;
      status("");
      if (id==="quick") return trim();
      tool = id;
      for (const key of tools.slice(1)) $(key).setAttribute("aria-pressed",key===id);
      for (const key of ["brush","softness","tolerance"]) {
        $(key).parentElement.hidden = key==="tolerance" ? tool!=="wand" : !isBrush();
      }
      $("hint").dataset.tool = id;
      $("hint").textContent = (id==="wand" ? t("quickHint")+" " : "") + t(id+"Hint");
      view.dataset.tool = id;
      ring.hidden = true;
      keyboard = null;
      redraw();
    }
    function isBrush() { return tool==="keep" || tool==="erase"; }
    function layout() {
      if (!doc || !dialog.open) return;
      const ratio = Math.min(devicePixelRatio,3);
      const last = scale;
      vw = mat.clientWidth;
      vh = mat.clientHeight;
      view.width = Math.round(vw*ratio);
      view.height = Math.round(vh*ratio);
      output.setTransform(ratio,0,0,ratio,0,0);
      scale = fitScale()*zoom;
      panX *= scale/last;
      panY *= scale/last;
      pan(0,0);
    }
    function fitScale() {
      return Math.max(.001, Math.min((vw-24)/doc.w,(vh-24)/doc.h));
    }
    function pan(dx,dy) {
      const x = Math.max(0,(doc.w*scale-vw)/2+12);
      const y = Math.max(0,(doc.h*scale-vh)/2+12);
      panX = clamp(panX+dx,-x,x);
      panY = clamp(panY+dy,-y,y);
      redraw();
    }
    function magnify(next,x=vw/2,y=vh/2) {
      if (stroke) return;
      const previous = zoom;
      zoom = clamp(next,1,64);
      scale = fitScale()*zoom;
      const factor = zoom/previous;
      ring.hidden = true;
      pan((x-vw/2-panX)*(1-factor),(y-vh/2-panY)*(1-factor));
      controls();
    }
    const originX = () => (vw-doc.w*scale)/2+panX;
    const originY = () => (vh-doc.h*scale)/2+panY;
    const point = p => ({x:(p.x-originX())/scale, y:(p.y-originY())/scale});
    const screen = p => ({x:originX()+p.x*scale,y:originY()+p.y*scale});
    const inside = p => p.x>=0 && p.x<doc.w && p.y>=0 && p.y<doc.h;
    function local(event) {
      const bounds = view.getBoundingClientRect();
      return {x:event.clientX-bounds.left,y:event.clientY-bounds.top};
    }
    function redraw() {
      if (!frame) frame = requestAnimationFrame(draw);
    }
    function draw() {
      frame = 0;
      if (!doc || !dialog.open) return;
      const x = originX(), y = originY(), w = doc.w*scale, h = doc.h*scale;
      output.clearRect(0,0,vw,vh);
      output.imageSmoothingEnabled = scale < 4;
      if (guide) {
        output.globalAlpha = .23;
        output.drawImage(doc.photo.canvas,x,y,w,h);
        output.globalAlpha = 1;
      }
      output.drawImage(doc.work.canvas,x,y,w,h);
      if (stroke?.points) {
        output.save();
        output.beginPath();
        for (const p of stroke.points) output.lineTo(x+p.x*scale,y+p.y*scale);
        output.closePath();
        output.fillStyle = "#ff72aa36";
        output.fill();
        output.lineWidth = 3;
        output.strokeStyle = "#fff";
        output.stroke();
        output.lineWidth = 1.5;
        output.strokeStyle = "#ae1250";
        output.setLineDash([5,4]);
        output.stroke();
        output.restore();
      }
      if (stroke?.before && pointers.size===1) loupe(stroke.last);
      if (keyboard && view===document.activeElement) showRing(screen(keyboard));
    }
    // An offset loupe keeps the exact edge visible under a finger or a stylus.
    function loupe(at) {
      const radius = Math.min(61,vh*.2,vw*.16);
      const p = screen(at);
      const x = p.x < vw*.5 ? vw-radius-12 : radius+12;
      const y = radius+12;
      const mag = Math.min(Math.max(scale*2.6,1.25),radius*1.18/+$("brush").value);
      output.save();
      output.beginPath();
      output.arc(x,y,radius,0,Math.PI*2);
      output.shadowColor = "#341c4280";
      output.shadowBlur = 8;
      output.shadowOffsetY = 3;
      output.fillStyle = "#392847";
      output.fill();
      output.shadowColor = "transparent";
      output.strokeStyle = "#fff";
      output.lineWidth = 5;
      output.stroke();
      output.clip();
      output.imageSmoothingEnabled = mag<4;
      output.globalAlpha = .22;
      output.drawImage(doc.photo.canvas,x-at.x*mag,y-at.y*mag,doc.w*mag,doc.h*mag);
      output.globalAlpha = 1;
      output.drawImage(doc.work.canvas,x-at.x*mag,y-at.y*mag,doc.w*mag,doc.h*mag);
      output.beginPath();
      output.arc(x,y,Math.min(+$("brush").value*mag/2,radius-3),0,Math.PI*2);
      output.moveTo(x-4,y);
      output.lineTo(x+4,y);
      output.moveTo(x,y-4);
      output.lineTo(x,y+4);
      output.lineWidth = 2.5;
      output.strokeStyle = "#321c45";
      output.stroke();
      output.lineWidth = 1.25;
      output.strokeStyle = "#fff";
      output.stroke();
      output.restore();
    }
    function showRing(p) {
      ring.hidden = tool==="pan" || !!pinch || busy;
      const size = isBrush() ? +$("brush").value*scale : 11;
      ring.style.cssText = `left:${p.x}px;top:${p.y}px;width:${size}px;height:${size}px`;
    }

    function begin(p,move) {
      if (move || tool==="pan") {
        stroke = {last:p};
        return;
      }
      const at = point(p);
      if (tool==="lasso") stroke = {points:[at]};
      else if (isBrush()) {
        stroke = {before:doc.alpha.slice(),last:at};
        drag(p);
      } else if (inside(at)) stroke = {seed:at};
    }
    function drag(p) {
      if (!stroke || stroke.seed) return;
      const at = point(p);
      if (stroke.points) {
        stroke.points.push(at);
      } else if (stroke.before) {
        brush(doc,stroke.last,at,+$("brush").value,+$("softness").value/100,tool==="keep");
        stroke.last = at;
      } else {
        pan(p.x-stroke.last.x,p.y-stroke.last.y);
        stroke.last = p;
      }
      redraw();
    }
    function end(abort=false) {
      if (!stroke) return;
      const {points,before,seed} = stroke;
      stroke = null;
      if (before) {
        if (abort) {
          doc.alpha = before;
          patch(doc);
        } else commit(before);
      } else if (points && !abort) {
        const old = doc.alpha.slice();
        applyLasso(doc,points);
        if (!doc.alpha.some(a=>a>22)) {
          doc.alpha = old;
          patch(doc);
          status("lassoHint");
        } else commit(old);
      } else if (seed && !abort) trim(seed);
      redraw();
    }
    function twoFingers() {
      const [a,b] = pointers.values();
      return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,d:Math.max(1,Math.hypot(a.x-b.x,a.y-b.y))};
    }
    view.onpointerdown = e => {
      if (busy || e.button!==0 || pointers.size>=2) return;
      e.preventDefault();
      view.focus({preventScroll:true});
      status("");
      keyboard = null;
      view.setPointerCapture(e.pointerId);
      const p = local(e);
      pointers.set(e.pointerId,p);
      if (pointers.size===2) {
        end(true);
        pinch = twoFingers();
        ring.hidden = true;
      } else {
        end(true);
        begin(p,e.shiftKey);
        showRing(p);
      }
    };
    view.onpointermove = e => {
      if (busy || !doc) return;
      const p = local(e);
      if (pointers.has(e.pointerId)) {
        pointers.set(e.pointerId,p);
        if (pointers.size===2) {
          const current = twoFingers();
          magnify(zoom*current.d/pinch.d,pinch.x,pinch.y);
          pan(current.x-pinch.x,current.y-pinch.y);
          pinch = current;
          return;
        }
        drag(p);
      }
      if (e.pointerType!=="touch" || pointers.size) showRing(p);
    };
    view.onpointerleave = () => { ring.hidden = true; };
    view.onpointerup = view.onpointercancel = view.onlostpointercapture = e => {
      if (!pointers.delete(e.pointerId)) return;
      if (e.pointerType==="touch") ring.hidden = true;
      if (!pointers.size) {
        if (e.type==="pointerup" && !pinch) drag(local(e));
        end(e.type!=="pointerup" || !!pinch);
        pinch = null;
      }
    };
    view.onwheel = e => {
      e.preventDefault();
      const p = local(e);
      magnify(zoom*Math.exp(-e.deltaY*.003),p.x,p.y);
    };
    view.onfocus = () => {
      if (doc && view.matches(":focus-visible")) {
        keyboard = point({x:vw/2,y:vh/2});
        redraw();
      }
    };
    view.onblur = () => {
      if (keyboard) end(true);
      keyboard = null;
      ring.hidden = true;
    };
    view.onkeydown = e => {
      if (!doc || busy || pointers.size) return;
      const arrows = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]};
      if (!arrows[e.key] && !["Enter"," "].includes(e.key)) return;
      e.preventDefault();
      if (!keyboard) keyboard = point({x:vw/2,y:vh/2});
      if (arrows[e.key]) {
        const [dx,dy] = arrows[e.key];
        if (tool==="pan") return pan(-dx*30,-dy*30);
        const step = e.shiftKey ? 16 : 1;
        keyboard.x = clamp(Math.floor(keyboard.x)+.5+dx*step,.5,doc.w-.5);
        keyboard.y = clamp(Math.floor(keyboard.y)+.5+dy*step,.5,doc.h-.5);
        const p = screen(keyboard);
        pan(clamp(p.x,12,vw-12)-p.x,clamp(p.y,12,vh-12)-p.y);
        if (stroke) drag(screen(keyboard));
      } else {
        if (!stroke) {
          begin(screen(keyboard),false);
          if (tool!=="lasso") end();
        } else end();
      }
      redraw();
    };
    dialog.onkeydown = e => {
      e.stopPropagation();
      if (e.key==="Tab") {
        const active = [...dialog.querySelectorAll("button,input,canvas[tabindex]")]
          .filter(node=>!node.disabled && node.offsetWidth && !node.closest("[inert]"));
        const index = active.indexOf(document.activeElement);
        if (index<0 || (e.shiftKey ? index===0 : index===active.length-1)) {
          e.preventDefault();
          active.at(e.shiftKey ? -1 : 0)?.focus();
        }
        return;
      }
      if (e.key==="Escape" && stroke) {
        e.preventDefault();
        end(true);
      }
      if (!doc || busy || stroke || e.altKey) return;
      const key = e.key.toLowerCase();
      if ((e.metaKey || e.ctrlKey) && ["z","y"].includes(key)) {
        e.preventDefault();
        travel(key==="z" && !e.shiftKey);
      } else if (!e.metaKey && !e.ctrlKey) {
        const id = {e:"erase",r:"keep",w:"wand",l:"lasso",h:"pan"}[key];
        if (id) selectTool(id);
        if (key==="+" || key==="=") magnify(zoom*1.5);
        if (key==="-") magnify(zoom/1.5);
        if (key==="0") magnify(1);
      }
    };
    dialog.oncancel = e => { e.preventDefault(); finish(); };
    $("close").onclick = $("cancel").onclick = () => finish();
    $("done").onclick = accept;
    $("choose").onclick = () => $("file").click();
    $("drop").onclick = e => {
      if (!busy && !e.target.closest("button,input")) $("file").click();
    };
    $("file").onchange = () => {
      fromFile($("file").files[0]);
      $("file").value = "";
    };
    if ($("camera")) $("camera").onclick = () => fromHost("camera");
    if ($("auto")) $("auto").onclick = () => fromHost("auto");
    if ($("subject")) $("subject").onclick = () => fromHost("subject");
    $("example").onclick = () => task("preparing", async () => display(await newDocument("art/sofa.jpg")));
    $("cat").onclick = () => task("preparing", async () => display(await newDocument("art/cat.webp",null,true)));
    for (const id of tools) $(id).onclick = () => selectTool(id);
    for (const id of ["tolerance","brush","softness"]) {
      $(id).oninput = () => {
        $(id+"-out").textContent = $(id).value + (id==="brush" ? "px":"%");
        redraw();
      };
    }
    $("reset").onclick = () => {
      if (stroke) return;
      const before = doc.alpha;
      doc.alpha = doc.base.slice();
      commit(before);
      status("");
    };
    $("undo").onclick = () => travel(true);
    $("redo").onclick = () => travel(false);
    $("zoomIn").onclick = () => magnify(zoom*1.65);
    $("zoomOut").onclick = () => magnify(zoom/1.65);
    $("fit").onclick = () => magnify(1);
    $("guide").onclick = () => { guide=!guide; controls(); redraw(); };
    $("surface").onclick = () => {
      const i = bg.indexOf(mat.dataset.bg);
      mat.dataset.bg = bg[(i+1)%bg.length];
      $("surface").firstElementChild.dataset.bg = bg[(i+2)%bg.length];
    };
    dialog.onclick = e => e.stopPropagation();
    dialog.ondragover = e => {
      e.preventDefault();
      e.stopPropagation();
      if (!doc) dialog.classList.add("pc-drag");
    };
    dialog.ondragleave = e => {
      if (!dialog.contains(e.relatedTarget)) dialog.classList.remove("pc-drag");
    };
    dialog.ondrop = e => {
      e.preventDefault();
      e.stopPropagation();
      dialog.classList.remove("pc-drag");
      fromFile(e.dataTransfer.files[0]);
    };
    document.addEventListener("paste",e=>{
      if (e.clipboardData?.files.length) {
        e.preventDefault();
        e.stopPropagation();
        fromFile(e.clipboardData.files[0]);
      }
    },{capture:true,signal:stopper.signal});
    document.body.append(dialog);
    const observer = new ResizeObserver(layout);
    observer.observe(mat);
    dialog.showModal();
    if (mode==="camera") fromHost("camera");
    else if (mode instanceof Blob) fromFile(mode);
    else if (source) task("preparing",async ()=>display(await newDocument(source,original)));
    else $("choose").focus({preventScroll:true});
  };
})();
