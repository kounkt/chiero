// Draw a still from the same equation and point selection as the receiving page.
// Nothing leaves the browser until a visitor chooses a destination.
window.TOKOYO_SHARE = (() => {
  const en = document.documentElement.lang === 'en';
  const tr = (ja,english) => en ? english : ja;
  const base = new URL('.',document.currentScript.src);
  const root = 'https://chiero.jp/tokoyo/' + (en?'en/':'');
  const icon = '<svg width="18" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 15V2m-5 5 5-5 5 5M6 10H3v11h18V10h-3"/></svg>';
  const points = n => n.toLocaleString('en-US') + tr('点',n===1?' point':' points');
  const question = tr('何に見える？','What do you see?');
  function bind(button,w,name,get,compare,compact=false) {
    button.type='button';
    button.classList.add('tokoyo-send');
    button.innerHTML = icon;
    if (!compact) button.append(tr('シェア','Share'));
    button.title = tr(name+'のこの瞬間をシェア','Share this moment · '+name);
    button.setAttribute('aria-label',button.title);
    button.setAttribute('aria-haspopup','dialog');
    button.onclick = () => {
      const k=get(), n=k.shown(), at=Number((k.now()%(w.loop*TAU)).toFixed(7));
      open(w,name,n,at,n<w.n && compare?.getAttribute('aria-pressed')==='true');
    };
  }

  function render(w,n,at,overlay) {
    const k=kami({...STYLE,...w,mount:document.createElement('div'),size:540,dpr:2,
      step:TAU/300,formulaBand:false,seal:false,deferFirstFrame:true});
    k.hold(); k.setCount(n,true,false); k.seek(at);
    if (overlay) k.compare(true);
    const img=k.canvas.getContext('2d').getImageData(0,0,1080,k.artH);
    k.destroy();
    // Remove the paper so the still has no rectangular edge over the water.
    const d=img.data;
    for (let i=0;i<d.length;i+=4) {
      d[i+3]=Math.min(255,(d[i]-11)*(n<1000?2.2:1.35));
      d[i]=d[i+1]=d[i+2]=255;
    }
    const layer=document.createElement('canvas');
    layer.width=1080; layer.height=img.height;
    // Match the tracking camera in the entrance. The selection remains unchanged.
    let dx=0,dy=0;
    if(w.slug==='001_kurage') {
      dx=-2.72*(46*Math.sin(at)+22*Math.sin(2*at));
      dy=-2.72*(50*Math.cos(at)+16*Math.sin(3*at));
    }
    layer.getContext('2d').putImageData(img,dx,dy);
    return layer;
  }

  function postcard(cv,bg,art,n,title,story) {
    cv.width=1080; cv.height=story?1920:1080;
    const g=cv.getContext('2d'), h=cv.height;
    g.fillStyle='#05090d';g.fillRect(0,0,1080,h);
    if (bg.naturalWidth) {
      const scale=Math.max(1080/bg.naturalWidth,h/bg.naturalHeight);
      const width=bg.naturalWidth*scale, height=bg.naturalHeight*scale;
      g.globalAlpha=n<1000 ? .32 : .83;
      g.drawImage(bg,(1080-width)/2,h*.63-height*.634,width,height);
      g.globalAlpha=1;
    }
    const side=story?1060:768;
    g.drawImage(art,(1080-side)/2,(story?800:431)-side*art.height/art.width/2,side,side*art.height/art.width);
    g.textAlign='center';
    function type(s,y,px,wide=false) {
      g.font=px+'px "Hiragino Mincho ProN","Yu Mincho","Times New Roman",serif';
      if ('letterSpacing' in g) g.letterSpacing=(wide?6:2)+'px';
      g.fillStyle='#f6f7f6';g.fillText(s,540,y,960);
    }
    type('常 世',story?290:87,story?62:48,true);
    g.fillStyle='#de251c';g.fillRect(story?633:618,story?278:77,13,13);
    const shade=g.createLinearGradient(0,h*.64,0,h*.82);
    shade.addColorStop(0,'#03070b00');shade.addColorStop(1,'#03070bac');
    g.fillStyle=shade;g.fillRect(0,h*.64,1080,h*.36);
    type(points(n),story?1410:813,story?44:38);
    type(title,story?1524:910,story?78:68);
    type('TOKOYO   /   CHIERO',story?1640:1010,28,true);
  }

  function open(w,name,n,at,overlay) {
    const dialog=document.createElement('dialog');
    dialog.className='tokoyo-sheet';
    dialog.setAttribute('aria-labelledby','send-label');
    dialog.innerHTML=`
      <div class="send-inner">
        <header><h2 id="send-label">${tr('この瞬間をシェア','Share this moment')}</h2>
        <button class="dismiss" aria-label="${tr('閉じる','Close')}" autofocus>×</button></header>
        <div class="send-grid">
          <div class="send-preview"><canvas></canvas></div>
          <div class="send-choices">
            <div class="send-pair" role="group" aria-label="${tr('投稿の内容','Caption')}">
              <button id="ask">${question}</button><button id="named">${tr('題名を添える','Show title')}</button>
            </div>
            <p id="send-help"></p>
            <div class="send-pair" role="group" aria-label="${tr('画像の形','Format')}">
              <button id="tall">${tr('縦長','Story')} 9:16</button><button id="square">${tr('正方形','Square')} 1:1</button>
            </div>
            <button class="send-device" ${navigator.share?'':'hidden'}>${icon}${tr('アプリでシェア','Share via apps')}</button>
            <div class="send-networks">
              <a id="send-x">X</a><a id="send-threads">Threads</a><a id="send-line">LINE</a>
            </div>
            <div class="send-actions"><button id="send-url">${tr('リンクをコピー','Copy link')}</button>
              <button id="send-text">${tr('投稿文をコピー','Copy post')}</button></div>
            <a class="save-art">${tr('画像を保存','Save image')} ↓</a>
            <p class="send-tip">${tr('Instagramのストーリーズには、縦長の画像を保存して、リンクスタンプにURLを貼れます。','For Instagram Stories, save the vertical image and add the URL with a link sticker.')}</p>
            <textarea readonly hidden aria-label="${tr('コピー用','Copy manually')}"></textarea>
            <div class="send-status" role="status"></div>
          </div>
        </div>
      </div>`;
    document.body.append(dialog);
    const find=s=>dialog.querySelector(s), cv=find('canvas'), status=find('.send-status');
    const bg=new Image(), no=w.slug.slice(0,3);
    let ask=!overlay, tall=true, file, blobURL, version=0, url, text, art, previous;
    function clean() {
      if (blobURL) URL.revokeObjectURL(blobURL);
      blobURL=file=null;
    }
    dialog.onclose=()=>{version++;clean();dialog.remove();};
    dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
    find('.dismiss').onclick=()=>dialog.close();
    const save=find('.save-art');
    const device=find('.send-device');
    device.disabled=true;
    function draw() {
      if(!dialog.open) return;
      const id=++version;
      clean();device.disabled=true;save.removeAttribute('href');
      save.setAttribute('aria-disabled','true');
      const showOverlay=overlay&&!ask;
      if(!art||previous!==showOverlay) art=render(w,n,at,showOverlay);
      previous=showOverlay;
      const title=ask?question:name;
      postcard(cv,bg,art,n,title,tall);
      cv.setAttribute('aria-label',title+' · '+points(n));
      cv.toBlob(blob=>{
        if(id!==version || !dialog.open) return;
        device.disabled=false;
        if(!blob){ status.textContent=tr('画像を保存できません。リンクをお使いください。','Image unavailable. Please use the link.');return; }
        const filename='tokoyo-'+(ask?'see':no)+'-'+n+(tall?'-story':'')+'.png';
        file=new File([blob],filename,{type:'image/png'});
        blobURL=URL.createObjectURL(blob);
        save.download=filename;save.href=blobURL;
        save.removeAttribute('aria-disabled');
      },'image/png');
    }
    function update() {
      find('textarea').hidden=true;status.textContent='';
      for(const [key,on] of Object.entries({ask,named:!ask,tall,square:!tall}))
        find('#'+key).setAttribute('aria-pressed',String(on));
      const query=new URLSearchParams({points:n,at,paused:1});
      if(ask) query.set('w',no);
      else if(overlay) query.set('overlay',1);
      url=root+(ask?'see/':no+'/')+'?'+query;
      text=ask?tr(points(n)+'。あなたには何に見える？',points(n)+'. What do you see?')+'\n'+tr('常世','TOKOYO')+' / CHIERO':
        tr('常世「'+name+'」','TOKOYO · '+name)+' / CHIERO\n'+points(n)+(overlay?tr('と元の姿',' with the original'):'');
      find('#send-help').textContent=ask
        ? tr('題名を伏せて送ります。相手は'+points(n)+'を見たあと、題名と元の姿を確かめられます。','Hide the title. Friends see '+points(n)+' before revealing the title and original.')
        : tr('「'+name+'」の'+points(n)+'を、この瞬間で止めて送ります。','Share '+name+' paused at this instant with '+points(n)+'.');
      const payload=encodeURIComponent(text+'\n'+url);
      for(const [key,endpoint] of Object.entries({x:'https://twitter.com/intent/tweet?text=',threads:'https://www.threads.net/intent/post?text=',line:'https://line.me/R/share?text='})){
        const link=find('#send-'+key);link.href=endpoint+payload;link.target='_blank';link.rel='noopener noreferrer';
      }
      if (bg.complete) draw();
    }
    for(const [selector,action] of Object.entries({ask:()=>ask=true,named:()=>ask=false,tall:()=>tall=true,square:()=>tall=false}))
      find('#'+selector).onclick=()=>{action();update();};
    async function copy(value) {
      try {
        await navigator.clipboard.writeText(value);
        status.textContent=tr('コピーしました','Copied');
      } catch {
        const field=find('textarea');field.value=value;field.hidden=false;field.focus();field.select();
        status.textContent=tr('選択した内容をコピーしてください','Copy the selected text');
      }
    }
    find('#send-url').onclick=()=>copy(url);
    find('#send-text').onclick=()=>copy(text+'\n'+url);
    find('.send-device').onclick=async()=>{
      const data={text,url};
      try {
        if(file && navigator.canShare?.({...data,files:[file]})) data.files=[file];
        await navigator.share(data);
      } catch(e) {
        if(e.name!=='AbortError') status.textContent=tr('画像を保存し、リンクをコピーして共有できます。','Save the image and copy the link to share.');
      }
    };
    dialog.showModal();
    bg.onload=bg.onerror=()=>{if (!version) draw();};
    bg.src=new URL('assets/higan-phone.webp',base);
    update();
  }
  return {bind,points,render};
})();
