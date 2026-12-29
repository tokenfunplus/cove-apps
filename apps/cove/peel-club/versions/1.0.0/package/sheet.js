(() => {
  'use strict';

  const words = {
    title: ['Print shop','贴纸印坊','プリント工房','스티커 인쇄소'],
    close: ['Close without saving changes','关闭并放弃未保存的修改','変更を保存せず閉じる','변경 사항을 저장하지 않고 닫기'],
    save: ['Save layout','保存排版','配置を保存','배치 저장'],
    saved: ['Layout saved','排版已保存','配置を保存しました','배치를 저장했어요'],
    fail: ['Couldn’t save. Check your editing access and available space.','保存失败，请检查编辑权限和剩余空间。','保存できません。編集権限と空き容量をご確認ください。','저장하지 못했어요. 편집 권한과 남은 공간을 확인하세요.'],
    pdf: ['Export PDF','导出 PDF','PDF を書き出す','PDF 내보내기'],
    ready: ['File saved.','文件已保存。','ファイルを保存しました。','파일을 저장했어요.'],
    started: ['Download started.','下载已开始。','ダウンロードが始まりました。','다운로드를 시작했어요.'],
    cancelled: ['Export canceled. Your work is still here.','已取消导出，作品仍在这里。','書き出しをキャンセルしました。作品はそのままです。','내보내기를 취소했어요. 작업 내용은 그대로예요.'],
    access: ['Check downloads and allow file saving in Cove app settings before retrying.','请先检查下载记录，再到 Cove 应用设置中允许保存文件后重试。','ダウンロードを確認し、Cove のアプリ設定でファイルの保存を許可してから再試行してください。','다운로드를 확인하고 Cove 앱 설정에서 파일 저장을 허용한 후 다시 시도하세요.'],
    mac: ['Open the installed app on your Mac to export files.','请在 Mac 上打开已安装的应用导出文件。','Mac でインストール済みのアプリを開いて書き出してください。','Mac에 설치된 앱에서 파일을 내보내세요.'],
    large: ['Over 32 MB. Try a smaller sheet or fewer stickers.','文件超过 32 MB，请缩小纸型或减少贴纸。','32 MB を超えています。用紙を小さくするか枚数を減らしてください。','32 MB를 초과했어요. 용지나 스티커 수를 줄여 보세요.'],
    processing: ['Preparing the press…','正在准备印刷…','プリントの準備中…','인쇄 준비 중…'],
    loading: ['Unpacking stickers…','正在拆贴纸包…','シールを取り出しています…','스티커를 꺼내고 있어요…'],
    working: ['Saving layout…','正在保存排版…','配置を保存中…','배치 저장 중…'],
    missing: ['Some stickers couldn’t be loaded. Add another or reopen to retry.','部分贴纸加载失败，请换一张或重新打开。','一部のシールを読み込めません。他のシールを追加するか、開き直してください。','일부 스티커를 불러오지 못했어요. 다른 스티커를 추가하거나 다시 열어 보세요.'],
    choose: ['Add a sticker','添加贴纸','シールを追加','스티커 추가'],
    paper: ['Paper size','纸张大小','用紙サイズ','용지 크기'],
    snap: ['Snap','吸附','吸着','스냅'],
    shuffle: ['Arrange','自动排版','整列','자동 정렬'],
    repeat: ['Fill sheet','重复铺满','敷きつめる','반복 채우기'],
    print: ['Print at 100%. The bottom line should measure 20 mm. Foil is screen-only.','按 100% 打印，底部标尺应为 20 mm。闪膜仅供屏幕预览。','倍率 100% で印刷し、下の線が 20 mm かご確認ください。ホロは画面専用です。','100% 크기로 인쇄하세요. 아래 선의 길이는 20 mm예요. 홀로그램은 화면에서만 보여요.'],
    undo: ['Undo','撤销','元に戻す','실행 취소'],
    redo: ['Redo','重做','やり直す','다시 실행'],
    selected: ['On paper','纸上贴纸','選択中','선택한 스티커'],
    w: ['Width','宽度','幅','너비'],
    angle: ['Angle','角度','角度','회전'],
    rotate: ['Turn 90°','旋转 90°','90° 回転','90° 회전'],
    x: ['Center horizontally','水平居中','左右中央に配置','가로 가운데 정렬'],
    y: ['Center vertically','垂直居中','上下中央に配置','세로 가운데 정렬'],
    copy: ['Duplicate','复制','複製','복제'],
    remove: ['Remove','移除','削除','삭제'],
    clear: ['Clear sheet','清空整页','すべて外す','모두 지우기'],
    cuts: ['Cut lines','裁切线','カット線','자르기 선'],
    empty: ['Tap a sticker to place it here','轻点贴纸放到这里','シールをタップして配置','스티커를 눌러 여기에 놓으세요'],
    hint: ['Drag or use arrow keys to move. Shift moves 5 mm.','拖动或按方向键移动。按住 Shift 每次移动 5 mm。','ドラッグか矢印キーで移動。Shift を押すと 5 mm 刻み。','드래그하거나 방향키로 이동하세요. Shift를 누르면 5 mm씩 이동해요.'],
    noRoom: ['No space left. Make the stickers smaller or choose larger paper.','空间不足，请缩小贴纸或换大一号的纸张。','空きが足りません。シールを縮小するか用紙を大きくしてください。','공간이 부족해요. 스티커 크기를 줄이거나 더 큰 용지를 선택하세요.'],
    overlap: ['Stickers overlap. Move them apart or tap Arrange.','贴纸有重叠，请移开或自动排版。','シールが重なっています。離すか「整列」を押してください。','스티커가 겹쳐요. 간격을 벌리거나 자동 정렬을 누르세요.'],
    small: ['Size adjusted to fit the printable area.','已调整尺寸以适合可打印区域。','印刷範囲に合わせてサイズを調整しました。','인쇄 영역에 맞게 크기를 조정했어요.'],
    low: ['Low resolution. Try a smaller width.','分辨率偏低，可试着减小宽度。','解像度が低いため、幅を小さくしてみてください。','해상도가 낮아요. 너비를 줄여 보세요.'],
    pick: ['Select a sticker on the sheet','请选择纸上的贴纸','用紙のシールを選択','용지에서 스티커를 선택하세요'],
    prev: ['Previous sticker','上一张','前のシール','이전 스티커'],
    next: ['Next sticker','下一张','次のシール','다음 스티커'],
    count: ['stickers','张贴纸','枚','장'],
    failedPDF: ['Couldn’t prepare the PDF. Try a smaller page and check available memory.','PDF 生成失败，请尝试较小的纸张并检查可用内存。','PDF を作成できません。用紙を小さくし、空きメモリをご確認ください。','PDF를 만들 수 없어요. 더 작은 용지를 선택하고 메모리를 확인하세요.'],
  };
  const translate = lang => key => words[key][['en','zh','ja','ko'].indexOf(lang)] || words[key][0];
  const pages = {A4:[210,297], A5:[148,210], Letter:[215.9,279.4], '4x6':[101.6,152.4]};
  const trim = 8, foot = 14, gap = 3, limit = 96;
  const clamp = (v,lo,hi) => Math.max(lo, Math.min(hi,v));
  const radians = degrees => degrees * Math.PI / 180;
  const angle = degrees => ((Math.round(degrees) + 540) % 360) - 180;
  const decimal = n => Math.round(n * 10) / 10;
  const frame = () => new Promise(resolve => requestAnimationFrame(resolve));
  const icons = {
    undo:'M9 4 3 10l6 6M3 10h10a7 7 0 0 1 7 7v3',
    redo:'M15 4l6 6-6 6m6-6H11a7 7 0 0 0-7 7v3',
    close:'M6 6l12 12M6 18 18 6',
    pdf:'M12 2v13m-5-5 5 5 5-5M4 15v5h16v-5',
    save:'M5 3h12l4 4v14H3V3h2Zm2 0v7h10V3M7 21v-7h10v7',
    copy:'M8 8h13v13H8zM3 16V3h13M14.5 11v7M11 14.5h7',
    remove:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
    rotate:'M5 9a8 8 0 1 1 1 10M5 3v6h6',
    shuffle:'M3 3h18M5 7h5v14H5zm9 0h5v9h-5z',
    repeat:'M3 3h7v7H3zm11 0h7v7h-7zM3 14h7v7H3zm11 3.5h7M17.5 14v7',
    x:'M12 2v20M3 6h18v4H3zm3 8h12v4H6z',
    y:'M2 12h20M6 3v18h4V3zm8 3v12h4V6z',
    prev:'M15 5l-7 7 7 7',next:'M9 5l7 7-7 7',
  };
  const icon = key => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="2"><path d="'+icons[key]+'"/></svg>';

  let exporting = false;
  async function sendFile(dataUrl, name, t) {
    const result = (key, downloaded = false) => ({downloaded, message:t(key),status:key});
    if (exporting) return result('processing');
    if (!window.cove?.supports('media.export')) return result('mac');
    if (dataUrl.length - dataUrl.indexOf(',') - 1 > 4 * Math.ceil(32 * 1024 * 1024 / 3)) return result('large');
    exporting = true;
    try {
      const {downloaded} = await cove.media.export({name, dataUrl});
      if (!downloaded) return result('cancelled');
      return result(cove.ui.getContext().nativeFileDialogs ? 'ready' : 'started', true);
    } catch {
      return result('access');
    } finally {
      exporting = false;
    }
  }
  window.savePNG = (dataUrl, lang) => sendFile(dataUrl, 'Peel-Club.png', translate(lang));

  function canvas(width,height) {
    const node = document.createElement('canvas');
    node.width = width;
    node.height = height;
    return node;
  }

  // Simplify the pixel-boundary path without rounding away the useful detail at cat ears.
  function simplify(points) {
    const keep = new Uint8Array(points.length), stack = [[0,points.length-1]];
    keep[0] = keep[points.length-1] = 1;
    while (stack.length) {
      const [i,j] = stack.pop();
      const [x,y] = points[i], dx = points[j][0]-x, dy = points[j][1]-y;
      let far = 0.8*0.8, k = i;
      for (let z=i+1; z<j; z++) {
        const a = points[z][0]-x, b = points[z][1]-y;
        const u = clamp((a*dx+b*dy)/(dx*dx+dy*dy||1),0,1);
        const d = (a-u*dx)**2 + (b-u*dy)**2;
        if (d > far) { far = d; k = z; }
      }
      if (k !== i) {
        keep[k] = 1;
        stack.push([i,k],[k,j]);
      }
    }
    return points.filter((_,i) => keep[i]);
  }

  async function artwork(src) {
    const source = typeof src === 'function' ? await src() : src;
    const image = typeof source === 'string' ? new Image() : source;
    if (typeof source === 'string') {
      image.crossOrigin = 'anonymous';
      image.src = source;
      await image.decode();
    }
    const iw = image.naturalWidth || image.width, ih = image.naturalHeight || image.height;
    const surface = canvas(iw,ih), ctx = surface.getContext('2d');
    ctx.drawImage(image,0,0);
    const pixels = ctx.getImageData(0,0,iw,ih).data;
    const inside = (x,y) => x>=0 && x<iw && y>=0 && y<ih && pixels[4*(y*iw+x)+3] >= 128;
    let left = iw, top = ih, right = -1, bottom = -1;
    const edges = new Map(), stride = iw+1;
    function edge(from,to) {
      if (edges.has(from)) edges.get(from).push(to);
      else edges.set(from,[to]);
    }
    // Clockwise edges trace opaque islands. Counter-clockwise holes stay intact.
    for (let y=0; y<ih; y++) {
      for (let x=0; x<iw; x++) {
        if (!inside(x,y)) continue;
        left = Math.min(left,x);
        right = Math.max(right,x);
        top = Math.min(top,y);
        bottom = Math.max(bottom,y);
        const p = y*stride+x;
        if (!inside(x,y-1)) edge(p,p+1);
        if (!inside(x+1,y)) edge(p+1,p+1+stride);
        if (!inside(x,y+1)) edge(p+1+stride,p+stride);
        if (!inside(x-1,y)) edge(p+stride,p);
      }
    }
    if (right < left) throw new Error('Empty image');
    const width = right-left+1, height = bottom-top+1;
    const lines = [], path = new Path2D();
    for (const start of edges.keys()) {
      const points = [];
      let p = start, area = 0;
      do {
        const next = edges.get(p);
        const q = next.pop();
        if (!next.length) edges.delete(p);
        const x = p%stride, y = Math.floor(p/stride);
        points.push([x-left,y-top]);
        area += x*Math.floor(q/stride)-y*(q%stride);
        p = q;
      } while (p !== start);
      if (area < 8) continue;
      points.push(points[0]);
      const line = simplify(points);
      if (line.length < 4) continue;
      lines.push(line);
      path.moveTo(...line[0]);
      for (let i=1; i<line.length; i++) path.lineTo(...line[i]);
      path.closePath();
    }
    if (!lines.length) { path.rect(0,0,width,height); lines.push([[0,0],[width,0],[width,height],[0,height]]); }
    const cropped = canvas(width,height);
    cropped.getContext('2d').drawImage(surface,-left,-top);
    surface.width = surface.height = 0;
    return {image:cropped, width, height, ratio:height/width, lines, path};
  }

  // Canvas and PDF share one physical coordinate system, millimeters from top left.
  function drawItem(ctx, item, art, showCuts, preview = false) {
    ctx.save();
    ctx.translate(item.x,item.y);
    ctx.rotate(radians(item.a));
    const scale = item.w/art.width;
    ctx.scale(scale,scale);
    ctx.translate(-art.width/2,-art.height/2);
    ctx.drawImage(art.image,0,0);
    if (showCuts) {
      ctx.lineWidth = (preview ? 0.30 : 0.18)/scale;
      ctx.lineJoin = 'round';
      ctx.strokeStyle = preview ? '#756581' : '#897a88';
      ctx.stroke(art.path);
    }
    ctx.restore();
  }

  function gauge(ctx, width, height) {
    ctx.strokeStyle = '#5f5864';
    ctx.lineWidth = 0.22;
    ctx.beginPath();
    const x = width/2-10, y = height-9;
    ctx.moveTo(x,y); ctx.lineTo(x+20,y);
    for (let i=0; i<=20; i+=5) {
      const r = i%10 ? 0.6 : 1;
      ctx.moveTo(x+i,y-r); ctx.lineTo(x+i,y+r);
    }
    ctx.stroke();
  }

  function dataURL(blob) {
    return new Promise((resolve,reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  // Flatten the printed colors at 300 ppi, then draw the fine contour in vector ink.
  // Deflate is lossless. A MediaBox in points preserves physical size across printers.
  async function sheetPDF(layout, arts) {
    const [w,h] = pages[layout.paper];
    const px = Math.round(w*300/25.4), py = Math.round(h*300/25.4);
    const surface = canvas(px,py), ctx = surface.getContext('2d',{alpha:false});
    ctx.fillStyle = '#fff';
    ctx.fillRect(0,0,px,py);
    ctx.scale(px/w,py/h);
    ctx.imageSmoothingQuality = 'high';
    for (const item of layout.items) drawItem(ctx,item,arts.get(item.id),false);
    gauge(ctx,w,h);
    const rgb = new Uint8Array(px*py*3);
    for (let y=0; y<py; y+=256) {
      const strip = ctx.getImageData(0,y,px,Math.min(py-y,256)).data;
      for (let j=0, k=y*px*3; j<strip.length; j+=4) {
        rgb[k++] = strip[j]; rgb[k++] = strip[j+1]; rgb[k++] = strip[j+2];
      }
    }
    surface.width = surface.height = 0;
    const compress = typeof CompressionStream === 'function';
    async function zip(blob) {
      return compress ? new Response(blob.stream().pipeThrough(new CompressionStream('deflate'))).blob() : blob;
    }
    const image = await zip(new Blob([rgb]));
    const mm = 72/25.4;
    const wp = (w*mm).toFixed(5), hp = (h*mm).toFixed(5);
    const commands = ['q '+wp+' 0 0 '+hp+' 0 0 cm /Sheet Do Q\n'];
    if (layout.cuts) {
      commands.push('q '+mm+' 0 0 -'+mm+' 0 '+hp+' cm 0.54 0.48 0.53 RG 1 j\n');
      for (const item of layout.items) {
        const art = arts.get(item.id), scale = item.w/art.width;
        const a = radians(item.a), cos = Math.cos(a), sin = Math.sin(a);
        const c = cos.toFixed(8), s = sin.toFixed(8);
        commands.push('q '+[c,s,(-sin).toFixed(8),c,item.x.toFixed(5),item.y.toFixed(5)].join(' ')+' cm 0.18 w\n');
        for (const line of art.lines) {
          for (let i=0; i<line.length; i++) {
            const [x,y] = line[i];
            commands.push(((x-art.width/2)*scale).toFixed(3)+' '+((y-art.height/2)*scale).toFixed(3)+(i?' l\n':' m\n'));
          }
          commands.push('h S\n');
        }
        commands.push('Q\n');
      }
      commands.push('Q\n');
    }
    const drawing = await zip(new Blob([commands.join('')]));
    const offsets = [0], chunks = [];
    let at = 0;
    function push(...entries) {
      for (const entry of entries) { chunks.push(entry); at += entry.size ?? entry.length; }
    }
    const filter = compress ? '/Filter /FlateDecode ' : '';
    function object(id,...body) {
      offsets[id] = at;
      push(id+' 0 obj\n', ...body, '\nendobj\n');
    }
    push('%PDF-1.6\n',new Uint8Array([37,226,227,207,211,10]));
    object(1,'<< /Type /Catalog /Pages 2 0 R /ViewerPreferences << /PrintScaling /None >> >>');
    object(2,'<< /Type /Pages /Count 1 /Kids [3 0 R] >>');
    object(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+wp+' '+hp+'] /Resources << /XObject << /Sheet 4 0 R >> >> /Contents 5 0 R >>');
    object(4,'<< /Type /XObject /Subtype /Image /Width '+px+' /Height '+py+' /ColorSpace /DeviceRGB /BitsPerComponent 8 '+filter+'/Length '+image.size+' >>\nstream\n',image,'\nendstream');
    object(5,'<< '+filter+'/Length '+drawing.size+' >>\nstream\n',drawing,'\nendstream');
    const xref = at;
    push('xref\n0 6\n0000000000 65535 f \n');
    for (const offset of offsets.slice(1)) push(String(offset).padStart(10,'0')+' 00000 n \n');
    push('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');
    return dataURL(new Blob(chunks,{type:'application/pdf'}));
  }

  window.openSheet = function({stickers,lang,initial,save,cancel}) {
    if (document.querySelector('.pc-sheet[open]')) return;
    const t = translate(lang);
    const previousFocus = document.activeElement;
    const dialog = document.createElement('dialog');
    dialog.className = 'pc-sheet';
    dialog.setAttribute('aria-labelledby','pc-sheet-title');
    const button = (key,full=false,extra='') => '<button type="button" data-k="'+key+'" title="'+t(key)+'" aria-label="'+t(key)+'" '+extra+'>'+ (icons[key] ? icon(key) : '')+(full ? '<span>'+t(key)+'</span>' : '')+'</button>';
    const sizeRow = (key,unit,min,max) =>
      '<div class="ps-field" role="group" aria-label="'+t(key)+'"><span>'+t(key)+'</span><input data-range="'+key+'" type="range" min="'+min+'" max="'+max+'" step="1" aria-label="'+t(key)+'"><span class="ps-value"><input type="number" min="'+min+'" max="'+max+'" step="'+(key==='w'?0.1:1)+'" data-field="'+key+'" aria-label="'+t(key)+' ('+unit+')" inputmode="decimal"><span>'+unit+'</span></span></div>';
    dialog.innerHTML = `
      <div class="ps-header">
        <div class="ps-pet"><img src="art/printer.webp" alt=""></div>
        <h2 id="pc-sheet-title">${t('title')}</h2>
        ${button('undo')}${button('redo')}${button('close')}
      </div>
      <div class="ps-body">
        <div class="ps-stage">
          <div class="ps-pages" role="group" aria-label="${t('paper')}">
            ${Object.keys(pages).map(k => '<button type="button" data-paper="'+k+'"><i aria-hidden="true"></i>'+(k==='4x6'?'4 × 6″':k)+'</button>').join('')}
          </div>
          <div class="ps-board">
            <div class="ps-paper">
              <canvas tabindex="0" aria-label="${t('hint')}" role="application"></canvas>
              <span class="ps-empty">${t('empty')}</span>
            </div>
          </div>
          <div class="ps-stage-foot">
            <span class="ps-dim"></span>
            <div class="ps-checks">${button('cuts',true)}${button('snap',true)}</div>
          </div>
        </div>
        <div class="ps-tools">
          <div class="ps-line"><strong>${t('choose')}</strong><div class="ps-count"></div></div>
          <div class="ps-rack"></div>
          <div class="ps-line ps-auto">${button('shuffle',true)}${button('repeat',true)}</div>
          <div class="ps-strip"></div>
          <div class="ps-line ps-select">
            <strong>${t('selected')}</strong>
            ${button('prev')}<b class="ps-index"></b>${button('next')}
          </div>
          <div class="ps-name"></div>
          ${sizeRow('w','mm',8,194)}
          ${sizeRow('angle','°',-180,180)}
          <div class="ps-line ps-row">
            ${button('rotate')}${button('x')}${button('y')}${button('copy')}${button('remove')}
          </div>
          <div class="ps-line ps-legend"><span>${t('hint')}</span>${button('clear',true)}</div>
          <div class="ps-guide">
            <div class="ps-ruler"></div>
            ${t('print')}
          </div>
        </div>
      </div>
      <div class="ps-footer">
        <div class="ps-report">
          <div class="ps-feedback" role="status" aria-live="polite"></div>
          <span class="ps-meter"></span>
        </div>
        ${button('save',true)}${button('pdf',true,'class="primary"')}
      </div>`;
    const $ = selector => dialog.querySelector(selector);
    const $$ = selector => [...dialog.querySelectorAll(selector)];
    const key = k => $('[data-k="'+k+'"]');
    const input = k => $('[data-field="'+k+'"]');
    const range = k => $('[data-range="'+k+'"]');
    const plate = $('canvas'), paper = $('.ps-paper'), board = $('.ps-board'), rack = $('.ps-rack');
    const items = new Map(stickers.map(s => [s.id,s]));
    const arts = new Map(), pending = new Map();
    const history = [], future = [];
    let state = {paper: Object.hasOwn(pages,initial?.paper) ? initial.paper : 'A4', cuts:initial?.cuts !== false, items:[]};
    let selected = -1, snap = initial?.snap !== false;
    let busy = '', drag = null, adjusting = null, overlap = false, messageTimer, resizeFrame;
    const size = () => pages[state.paper];
    const current = () => state.items[selected];
    const snapshot = () => ({state:structuredClone(state), selected});
    const restore = copy => {
      state = copy.state;
      selected = copy.selected;
      feedback('');
      update();
    };
    function remember(before) {
      if (JSON.stringify(before.state) === JSON.stringify(state)) return;
      history.push(before);
      if (history.length > 75) history.shift();
      future.length = 0;
    }
    function edit(action) {
      const before = snapshot();
      feedback('');
      action();
      remember(before);
      update();
    }
    function feedback(message, persist = false) {
      clearTimeout(messageTimer);
      const el = $('.ps-feedback');
      el.textContent = message;
      if (message && !persist) messageTimer = setTimeout(() => {
        el.textContent = overlap ? t('overlap') : '';
      }, 3600);
    }
    function lock(k) {
      busy = k;
      feedback(k ? t(k) : '', !!k);
      dialog.setAttribute('aria-busy',String(!!k));
      $('.ps-body').inert = !!k;
      $('.ps-footer').inert = !!k;
      key('close').disabled = ['processing','working'].includes(k);
      key('undo').disabled = !!k || !history.length;
      key('redo').disabled = !!k || !future.length;
    }
    async function getArt(id) {
      if (arts.has(id)) return arts.get(id);
      if (pending.has(id)) return pending.get(id);
      if (!items.has(id)) throw new Error('No sticker');
      const task = artwork(items.get(id).src).then(a => {
        arts.set(id,a);
        return a;
      }).finally(() => pending.delete(id));
      pending.set(id,task);
      return task;
    }

    // Use rotated bounds for placement so an automatic layout always has a trim gap.
    function bounds(item) {
      const co = Math.abs(Math.cos(radians(item.a))), si = Math.abs(Math.sin(radians(item.a)));
      const h = item.w * arts.get(item.id).ratio;
      return {w:co*item.w+si*h, h:co*h+si*item.w};
    }
    function maxWidth(item) {
      const [w,h] = size(), b = bounds({...item,w:1});
      return Math.floor(Math.min((w-trim*2)/b.w,(h-trim-foot)/b.h)*10+1e-7)/10;
    }
    function fit(item) {
      const [w,h] = size();
      const max = maxWidth(item);
      const width = clamp(item.w,Math.min(max,8),max);
      const changed = width !== item.w;
      item.w = width;
      const b = bounds(item);
      item.x = clamp(item.x,trim+b.w/2,w-trim-b.w/2);
      item.y = clamp(item.y,trim+b.h/2,h-foot-b.h/2);
      return changed;
    }
    function box(item) {
      const {w,h} = bounds(item);
      return {x:item.x-w/2, y:item.y-h/2, w, h};
    }
    function canPlace(item, used) {
      const [w,h] = size(), b = bounds(item);
      const boxes = used.map(box);
      const xs = [trim,...boxes.map(r=>r.x+r.w+gap)].sort((a,b)=>a-b);
      const ys = [trim,...boxes.map(r=>r.y+r.h+gap)].sort((a,b)=>a-b);
      for (const y of new Set(ys)) {
        if (y+b.h > h-foot+1e-6) break;
        for (const x of new Set(xs)) {
          if (x+b.w > w-trim+1e-6) break;
          if (boxes.some(r => x+b.w+gap>r.x+1e-6 && r.x+r.w+gap>x+1e-6 && y+b.h+gap>r.y+1e-6 && r.y+r.h+gap>y+1e-6)) continue;
          item.x = x+b.w/2;
          item.y = y+b.h/2;
          return true;
        }
      }
      return false;
    }
    function append(item) {
      fit(item);
      if (state.items.length >= limit || !canPlace(item,state.items)) return false;
      state.items.push(item);
      selected = state.items.length-1;
      return true;
    }
    function arrange(fill) {
      const pool = structuredClone(state.items);
      const placed = [];
      for (const item of pool) {
        if (!canPlace(item,placed)) {feedback(t('noRoom')); return;}
        placed.push(item);
      }
      if (fill && pool.length) {
        let i = 0, skipped = 0;
        while (placed.length < limit && skipped < pool.length) {
          const item = {...pool[i++ % pool.length]};
          if (!canPlace(item,placed)) {skipped++; continue;}
          placed.push(item);
          skipped = 0;
        }
        if (placed.length === pool.length) feedback(t('noRoom'));
      }
      if (placed.length) {
        const boxes = placed.map(box);
        const right = Math.max(...boxes.map(b=>b.x+b.w));
        const bottom = Math.max(...boxes.map(b=>b.y+b.h));
        const dx = (size()[0]-trim-right)/2, dy = (size()[1]-foot-bottom)/2;
        for (const item of placed) {item.x+=dx; item.y+=dy;}
      }
      state.items = placed;
    }
    // Test silhouette contact instead of treating every transparent corner as a collision.
    function collision() {
      const boxes = state.items.map(box);
      const test = canvas(1,1);
      for (let i=1; i<boxes.length; i++) {
        const a = boxes[i];
        for (let j=0; j<i; j++) {
          const b = boxes[j];
          const x = Math.max(a.x,b.x), y = Math.max(a.y,b.y);
          const w = Math.min(a.x+a.w,b.x+b.w)-x, h = Math.min(a.y+a.h,b.y+b.h)-y;
          if (w<=0 || h<=0) continue;
          test.width = Math.ceil(w*5); test.height = Math.ceil(h*5);
          const ctx = test.getContext('2d',{willReadFrequently:true});
          ctx.scale(5,5); ctx.translate(-x,-y);
          drawItem(ctx,state.items[i],arts.get(state.items[i].id),false);
          ctx.globalCompositeOperation = 'source-in';
          drawItem(ctx,state.items[j],arts.get(state.items[j].id),false);
          const d = ctx.getImageData(0,0,test.width,test.height).data;
          for (let k=3; k<d.length; k+=4) if (d[k]>96) return true;
        }
      }
      return false;
    }

    function handles(item,scale) {
      const w = item.w, h = w * arts.get(item.id).ratio;
      if (Math.min(w,h)*scale < 30) return [];
      const angle = radians(item.a), co = Math.cos(angle), si = Math.sin(angle);
      return [-1,1].map(sign => ({
        x:item.x+(w*co-sign*h*si)/2, y:item.y+(w*si+sign*h*co)/2,
        mode:sign<0 ? 'rotate' : 'resize'
      }));
    }
    function handleAt(p) {
      const item = current(), scale = plate.getBoundingClientRect().width/size()[0];
      return item && handles(item,scale).find(h => Math.hypot(h.x-p.x,h.y-p.y)*scale < 12);
    }
    function draw() {
      if (!dialog.open) return;
      const [w,h] = size();
      const scale = Math.min(board.clientWidth/w, board.clientHeight/h);
      if (scale <= 0) return;
      paper.style.width = (w*scale)+'px';
      paper.style.height = (h*scale)+'px';
      const resolution = Math.min(4,Math.max(2,window.devicePixelRatio));
      const width = Math.ceil(w*scale*resolution), height = Math.ceil(h*scale*resolution);
      if (plate.width !== width || plate.height !== height) {plate.width = width; plate.height = height;}
      const ctx = plate.getContext('2d');
      ctx.setTransform(width/w,0,0,height/h,0,0);
      ctx.clearRect(0,0,w,h);
      ctx.imageSmoothingQuality = 'high';
      ctx.save();
      ctx.strokeStyle = '#cec5d7'; ctx.setLineDash([2,2]); ctx.lineWidth = 0.8/scale;
      ctx.strokeRect(trim,trim,w-2*trim,h-foot-trim);
      ctx.restore();
      for (const item of state.items) drawItem(ctx,item,arts.get(item.id),state.cuts,true);
      gauge(ctx,w,h);
      const item = current();
      if (item) {
        const color = '#de2570';
        ctx.save();
        const wi = item.w, hi = wi * arts.get(item.id).ratio;
        ctx.translate(item.x,item.y); ctx.rotate(radians(item.a));
        ctx.strokeStyle = color;
        ctx.lineWidth = 1.2/scale;
        ctx.setLineDash([4/scale,2.5/scale]);
        ctx.strokeRect(-wi/2,-hi/2,wi,hi);
        ctx.restore();
        for (const handle of handles(item,scale)) {
          ctx.save();
          ctx.translate(handle.x,handle.y);
          ctx.scale(1/scale,1/scale);
          ctx.fillStyle = '#fff'; ctx.strokeStyle = color; ctx.lineWidth = 1.5;
          ctx.beginPath(); ctx.arc(0,0,8,0,Math.PI*2); ctx.fill(); ctx.stroke();
          ctx.lineJoin = 'round'; ctx.lineCap = 'round';
          ctx.beginPath();
          if (handle.mode==='rotate') {
            ctx.arc(0,0,3.7,-Math.PI*.67,Math.PI*.95);
            ctx.moveTo(-4,-4); ctx.lineTo(-1,-3.5); ctx.lineTo(-2,-.5);
          } else {
            ctx.rotate(radians(item.a));
            ctx.moveTo(-3,-3); ctx.lineTo(3,3);
            ctx.moveTo(-3,0); ctx.lineTo(-3,-3); ctx.lineTo(0,-3);
            ctx.moveTo(0,3); ctx.lineTo(3,3); ctx.lineTo(3,0);
          }
          ctx.stroke(); ctx.restore();
        }
      }
      if (drag) {
        ctx.strokeStyle = '#2281bd'; ctx.lineWidth = 0.9/scale; ctx.beginPath();
        if (drag.guideX != null) { ctx.moveTo(drag.guideX,0); ctx.lineTo(drag.guideX,h); }
        if (drag.guideY != null) { ctx.moveTo(0,drag.guideY); ctx.lineTo(w,drag.guideY); }
        ctx.stroke();
      }
    }
    function update(check = true) {
      if (!dialog.open) return;
      const item = current(), n = state.items.length;
      const art = item && arts.get(item.id);
      if (check) overlap = collision();
      const ppi = item && Math.round(art.width*25.4/item.w);
      const height = item && decimal(item.w*art.ratio);
      $('.ps-dim').textContent = size().join(' × ')+' mm';
      $('.ps-count').textContent = n+' '+(n===1 && lang==='en' ? 'sticker' : t('count'));
      $('.ps-index').textContent = item ? (selected+1)+' / '+n : '—';
      $('.ps-name').textContent = item ? items.get(item.id).name : t('pick');
      $('.ps-name').title = $('.ps-name').textContent;
      $('.ps-empty').hidden = n > 0;
      const meter = $('.ps-meter');
      meter.textContent = item ? item.w+' × '+height+' mm · '+ppi+' ppi' : '';
      meter.classList.toggle('ps-warn',!!item && ppi<200);
      meter.title = item && ppi<200 ? t('low') : '';
      if (overlap) feedback(t('overlap'),true);
      else if ($('.ps-feedback').textContent === t('overlap')) feedback('');
      for (const k of ['rotate','copy','remove','x','y']) key(k).disabled = !item;
      for (const k of ['prev','next']) key(k).disabled = n<2;
      for (const k of ['clear','shuffle','repeat']) key(k).disabled = !n;
      key('pdf').disabled = !n || overlap;
      key('undo').disabled = !!busy || !history.length;
      key('redo').disabled = !!busy || !future.length;
      key('snap').setAttribute('aria-pressed',String(snap));
      key('cuts').setAttribute('aria-pressed',String(state.cuts));
      $$('[data-paper]').forEach(el => el.setAttribute('aria-pressed',String(el.dataset.paper===state.paper)));
      for (const k of ['w','angle']) {
        const val = item ? (k==='w'?item.w:item.a) : '';
        const mx = item ? maxWidth(item) : 194;
        for (const el of [input(k),range(k)]) {
          el.disabled = !item;
          if (k==='w') {el.max = mx; el.min = Math.min(8,mx);}
          if (el !== adjusting?.target) el.value = val;
        }
      }
      draw();
    }

    function close() {
      if (busy==='processing' || busy==='working') return;
      observer.disconnect();
      resize.disconnect();
      cancelAnimationFrame(resizeFrame);
      clearTimeout(messageTimer);
      dialog.close();
      dialog.remove();
      previousFocus?.focus({preventScroll:true});
      cancel?.();
    }
    async function add(id) {
      if (busy) return;
      const target = document.activeElement;
      lock('loading');
      try {
        const art = await getArt(id);
        if (!dialog.open) return;
        lock('');
        edit(() => {
          const width = decimal(Math.min(52, 63/art.ratio));
          if (!append({id,w:width,a:0,x:0,y:0})) feedback(t('noRoom'));
        });
      } catch {
        lock('');
        feedback(t('missing'));
      } finally {
        if (dialog.open && target?.isConnected && dialog.contains(target)) target.focus({preventScroll:true});
      }
    }
    async function act(k) {
      if (k==='close') {close(); return;}
      if (busy || drag || adjusting) return;
      const item = current(), n = state.items.length;
      if (k==='pdf') {
        if (!n || overlap) return;
        lock('processing');
        await frame();
        try {
          const pdf = await sheetPDF(state,arts);
          const result = await sendFile(pdf,'Peel-Club-'+state.paper+'.pdf',t);
          lock('');
          feedback(result.message);
        } catch {
          lock('');
          feedback(t('failedPDF'));
        }
        key(k).focus({preventScroll:true});
        return;
      }
      if (k==='save') {
        lock('working');
        try {
          await save({...structuredClone(state),snap});
          lock('');
          feedback(t('saved'));
        } catch {
          lock('');
          feedback(t('fail'));
        }
        key(k).focus({preventScroll:true});
        return;
      }
      if (k==='snap') {snap = !snap; update(false); return;}
      if (k==='undo' || k==='redo') {
        const stack = k==='undo' ? history : future;
        if (!stack.length) return;
        (k==='undo' ? future : history).push(snapshot());
        restore(stack.pop());
        return;
      }
      if (k==='prev' || k==='next') {
        selected = (selected+(k==='prev'?-1:1)+n)%n;
        update(false);
        return;
      }
      edit(() => {
        if (k==='cuts') state.cuts = !state.cuts;
        if (k==='shuffle' || k==='repeat') arrange(k==='repeat');
        if (k==='clear') {state.items=[]; selected=-1;}
        if (!item) return;
        if (k==='copy' && !append({...item})) feedback(t('noRoom'));
        if (k==='remove') {
          state.items.splice(selected,1);
          selected = Math.min(selected,state.items.length-1);
        }
        if (k==='x') item.x = size()[0]/2;
        if (k==='y') item.y = size()[1]/2;
        if (k==='rotate') {item.a=angle(item.a+90); if (fit(item)) feedback(t('small'));}
      });
    }
    dialog.addEventListener('click',e => {
      const target = e.target.closest('button');
      if (!target || target.disabled) return;
      if (target.dataset.k) act(target.dataset.k);
      if (busy || drag || adjusting) return;
      if (target.dataset.paper) edit(() => {
        state.paper = target.dataset.paper;
        let fitted = false;
        for (const item of state.items) if (fit(item)) fitted = true;
        if (collision()) arrange(false);
        if (fitted) feedback(t('small'));
      });
      if (target.dataset.index != null) add(stickers[+target.dataset.index].id);
    });
    dialog.addEventListener('cancel',e => {e.preventDefault(); close();});
    for (const k of ['w','angle']) {
      const field = input(k), slider = range(k);
      function apply(el) {
        const item = current();
        if (!item || !Number.isFinite(el.valueAsNumber)) return;
        if (k==='w') item.w = decimal(el.valueAsNumber);
        else item.a = clamp(Math.round(el.valueAsNumber),-180,180);
        if (fit(item)) feedback(t('small'));
        else if ($('.ps-feedback').textContent===t('small')) feedback('');
      }
      field.addEventListener('change',() => edit(() => apply(field)));
      field.addEventListener('keydown',e => {
        if (e.key==='Enter') {e.preventDefault(); field.blur();}
      });
      slider.addEventListener('input',() => {
        if (!adjusting) adjusting = {target:slider,before:snapshot()};
        const item = current();
        Object.assign(item,adjusting.before.state.items[selected]);
        apply(slider);
        update(false);
      });
      slider.addEventListener('change',() => {
        if (adjusting) remember(adjusting.before);
        adjusting = null;
        update();
      });
    }
    function point(e) {
      const r = plate.getBoundingClientRect(), [w,h] = size();
      return {x:(e.clientX-r.left)*w/r.width,y:(e.clientY-r.top)*h/r.height};
    }
    function hit(item,p) {
      const dx = p.x-item.x, dy = p.y-item.y, a = radians(item.a);
      const u = (dx*Math.cos(a)+dy*Math.sin(a))/item.w+0.5;
      const v = (-dx*Math.sin(a)+dy*Math.cos(a))/(item.w*arts.get(item.id).ratio)+0.5;
      return u>=0 && v>=0 && u<=1 && v<=1;
    }
    function align(item,axis,edge) {
      const w = size()[axis==='x' ? 0:1];
      const guide = [w/2,trim, w-(axis==='x'?trim:foot)];
      for (const other of state.items) {
        if (other === item) continue;
        const d = bounds(other)[edge]/2;
        guide.push(other[axis],other[axis]-d,other[axis]+d);
      }
      const half = bounds(item)[edge]/2;
      let best = 0, nearest = 1.55, match = null;
      for (const g of guide) {
        for (const side of [0,half,-half]) {
          const delta = g-(item[axis]+side);
          if (Math.abs(delta)<nearest) {nearest=Math.abs(delta); best=delta; match=g;}
        }
      }
      item[axis] += best;
      return match;
    }
    plate.addEventListener('pointerdown',e => {
      if (busy || drag || adjusting || e.button!==0) return;
      const p = point(e), handle = handleAt(p);
      const index = handle ? selected : state.items.findLastIndex(item => hit(item,p));
      if (index<0) return;
      selected = index;
      plate.setPointerCapture(e.pointerId);
      plate.focus({preventScroll:true});
      const item = current();
      drag = {id:e.pointerId, mode:handle?.mode, ox:p.x-item.x, oy:p.y-item.y, start:p, before:snapshot()};
      update(false);
    });
    plate.addEventListener('pointermove',e => {
      const p = point(e), item = current();
      if (!drag) {
        const handle = handleAt(p);
        plate.style.cursor = handle ? (handle.mode==='rotate'?'crosshair':'nwse-resize') : '';
        return;
      }
      if (e.pointerId!==drag.id) return;
      if (!drag.moved && Math.hypot(p.x-drag.start.x,p.y-drag.start.y)<0.45) return;
      drag.moved = true;
      if (drag.mode) {
        const start = drag.before.state.items[selected];
        const dx = p.x-start.x, dy = p.y-start.y;
        Object.assign(item,start);
        if (drag.mode==='rotate') {
          const delta = Math.atan2(dy,dx)-Math.atan2(drag.oy,drag.ox);
          item.a = angle(start.a + delta*180/Math.PI);
          if (e.shiftKey) item.a = Math.round(item.a/15)*15;
        } else {
          item.w = decimal(start.w * Math.hypot(dx,dy)/Math.hypot(drag.ox,drag.oy));
        }
        fit(item);
        update(false);
        return;
      }
      item.x = decimal(p.x-drag.ox); item.y = decimal(p.y-drag.oy);
      drag.guideX = snap && !e.altKey ? align(item,'x','w') : null;
      drag.guideY = snap && !e.altKey ? align(item,'y','h') : null;
      fit(item);
      draw();
    });
    function finish(e) {
      if (!drag || e.pointerId!==drag.id) return;
      const before = drag.before;
      drag = null;
      if (e.type==='pointercancel') restore(before);
      else {remember(before); update();}
    }
    plate.addEventListener('pointerup',finish);
    plate.addEventListener('pointercancel',finish);
    plate.addEventListener('lostpointercapture',finish);
    dialog.addEventListener('keydown',e => {
      e.stopPropagation();
      if (e.key==='Tab') {
        const focusable = $$('button:enabled,input:enabled,[tabindex="0"]').filter(el=>el.tabIndex>=0 && !el.closest('[inert]'));
        const first = focusable[0], last = focusable.at(-1);
        if (e.shiftKey && document.activeElement===first) {e.preventDefault(); last?.focus();}
        else if (!e.shiftKey && document.activeElement===last) {e.preventDefault(); first?.focus();}
      }
      if (e.key==='Escape' && drag) {
        e.preventDefault();
        const before = drag.before;
        drag = null;
        restore(before);
        return;
      }
      if (busy || drag || adjusting || e.target.matches('input[type=number]')) return;
      if (e.target.matches('[data-index],[data-paper]') && e.key.startsWith('Arrow')) {
        e.preventDefault();
        const row = e.target.parentElement;
        const choices = [...row.querySelectorAll('button')];
        const x = choices.indexOf(e.target);
        const cols = row===rack ? getComputedStyle(rack).gridTemplateColumns.split(' ').length : 1;
        const step = {ArrowRight:1, ArrowLeft:-1, ArrowDown:cols, ArrowUp:-cols}[e.key];
        const next = choices[clamp(x+step,0,choices.length-1)];
        if (row===rack) {e.target.tabIndex=-1; next.tabIndex=0;}
        next.focus();
        return;
      }
      const cmd = e.ctrlKey || e.metaKey, k = e.key.toLowerCase();
      if (cmd && (k==='z'||k==='y')) {e.preventDefault(); act(k==='y'||e.shiftKey?'redo':'undo'); return;}
      const item = current();
      if (!item) return;
      if (cmd && k==='d') {e.preventDefault(); act('copy'); return;}
      if (k==='backspace' || k==='delete') {e.preventDefault(); act('remove'); return;}
      if (!e.target.matches('canvas')) return;
      const step = e.shiftKey ? 5 : 1;
      if (k.startsWith('arrow')) {
        e.preventDefault();
        edit(() => {
          item.x += (Number(k==='arrowright')-Number(k==='arrowleft'))*step;
          item.y += (Number(k==='arrowdown')-Number(k==='arrowup'))*step;
          fit(item);
        });
      }
    });

    // Browse thumbnail strips without decoding the entire collection up front.
    let queue = Promise.resolve();
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        observer.unobserve(entry.target);
        const btn = entry.target, sticker = stickers[+btn.dataset.index];
        queue = queue.then(async () => {
          if (!dialog.open) return;
          let source = sticker.thumb || sticker.thumbnail;
          if (!source) {
            const art = arts.get(sticker.id);
            if (art) source = art.image;
            else source = typeof sticker.src==='function' ? await sticker.src() : sticker.src;
          }
          if (typeof source==='string') {
            const pic = new Image();
            pic.crossOrigin = 'anonymous';
            pic.src = source;
            await pic.decode();
            source = pic;
          }
          const thumb = canvas(168,168), ctx = thumb.getContext('2d');
          const scale = Math.min(168/source.width,168/source.height);
          ctx.imageSmoothingQuality = 'high';
          ctx.drawImage(source,(168-source.width*scale)/2,(168-source.height*scale)/2,source.width*scale,source.height*scale);
          thumb.setAttribute('aria-hidden','true');
          btn.replaceChildren(thumb);
        }).catch(() => {btn.textContent = '↻';});
      }
    },{root:rack,rootMargin:'75px'});
    stickers.forEach((s,i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.index = i;
      btn.tabIndex = i===0 ? 0 : -1;
      btn.title = s.name;
      btn.textContent = '✦';
      btn.setAttribute('aria-label',t('choose')+' · '+s.name);
      rack.append(btn);
      observer.observe(btn);
    });
    rack.addEventListener('focusin',e => {
      if (e.target.matches('button')) {
        const old = rack.querySelector('button[tabindex="0"]');
        if (old) old.tabIndex = -1;
        e.target.tabIndex = 0;
      }
    });
    const resize = new ResizeObserver(() => {
      cancelAnimationFrame(resizeFrame);
      resizeFrame = requestAnimationFrame(draw);
    });
    resize.observe(board);
    document.body.append(dialog);
    dialog.showModal();
    key('close').focus({preventScroll:true});
    lock('loading');
    update(false);
    (async () => {
      let missing = false;
      const restored = Array.isArray(initial?.items);
      if (restored) {
        for (const s of initial.items.slice(0,limit)) {
          if (!dialog.open) return;
          if (!items.has(s.id) || ![s.x,s.y,s.w,s.a].every(Number.isFinite)) {missing=true; continue;}
          try {
            await getArt(s.id);
            const item = {id:s.id,x:s.x,y:s.y,w:s.w,a:clamp(Math.round(s.a),-180,180)};
            fit(item);
            state.items.push(item);
          } catch {missing = true;}
        }
      }
      if (!restored && stickers.length) {
        try {
          const id = stickers[0].id, art = await getArt(id);
          append({id,x:0,y:0,w:decimal(Math.min(52,63/art.ratio)),a:0});
        } catch {missing = true;}
      }
      if (!dialog.open) return;
      selected = state.items.length ? 0 : -1;
      lock('');
      update();
      if (missing) feedback(t('missing'));
    })();
  };
})();
