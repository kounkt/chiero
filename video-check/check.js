'use strict';
const $=id=>document.getElementById(id),player=$('player');
const stamp=t=>[Math.floor(t/3600000), Math.floor(t/60000)%60,Math.floor(t/1000)%60].map(x=>String(x).padStart(2,'0')).join(':')+'.'+String(t%1000).padStart(3,'0');
function millis(s){
 const parts=s.replace(',','.').split(':').reverse();
 if(!/^\d{2}\.\d{3}$/.test(parts[0])||Number(parts[0])>=60||!/^\d{2}$/.test(parts[1])||Number(parts[1])>=60||parts.length>3||parts.length===3&&!/^\d{1,5}$/.test(parts[2]))return NaN;
 return Math.round(Number(parts[0])*1000)+Number(parts[1])*60000+Number(parts[2]||0)*3600000;
}
function parse(raw,end){
 let n=0,lastEnd=-1,lastNum=0,problems=[],start=-1;
 const blocks=raw.trim().replace(/\r\n?/g,'\n').split(/\n[ \t]*\n+/);
 let webvtt=/^WEBVTT(?:\s|$)/.test(raw.trim());
 if(blocks.length>25000)throw Error('字幕が多いため、ファイルを分けて確認してください。');
 for(const block of blocks){
  const lines=block.trim().split('\n');
  if(webvtt && /^(WEBVTT|NOTE|STYLE|REGION)(?:\s|$)/.test(lines[0]) && !block.includes('-->'))continue;
  n++;
  const i=lines.findIndex(l=>l.includes('-->'));
  const parts=lines[i]?.trim().match(/^(\S+)\s*-->\s*(\S+)(?:\s+.*)?$/);
  const a=parts?millis(parts[1]):NaN,b=parts?millis(parts[2]):NaN;
  if(!Number.isFinite(a+b)||i>1||lines.slice(i+1).some(l=>l.includes('-->'))){
   problems.push([null,'字幕'+n+'の時刻か区切りを読み取れません。']);continue;
  }
  if(!lines.slice(i+1).join('').trim())problems.push([a,'字幕'+n+'に本文がありません。']);
  if(b<=a){problems.push([a,'字幕'+n+'の終了時刻を開始時刻より後にしてください。']);continue}
  if(a<start)problems.push([a,'字幕'+n+'の開始時刻が前の字幕より早くなっています。']);
  else if(a<lastEnd)problems.push([a,'字幕'+n+'が字幕'+lastNum+'と'+((Math.min(lastEnd,b)-a)/1000).toFixed(3)+'秒重なっています。']);
  if(end!=null&&b>end)problems.push([a,'字幕'+n+'が動画の終了時刻を'+((b-end)/1000).toFixed(3)+'秒過ぎています。']);
  if(b>lastEnd){lastEnd=b;lastNum=n}
  start=a;
 }
 if(!n||lastEnd===-1&&problems.every(x=>x[0]===null))throw Error('字幕の時刻が見つかりません。SRTかWebVTTのファイルを選んでください。');
 return {n,problems};
}
let url,revision=0,notes=[],label='';
const selected=new Set();
function clear(erase){
 revision++;
 player.pause();player.removeAttribute('src');player.load();
 if(url)URL.revokeObjectURL(url);url=null;
 $('result').hidden=true;$('issues').replaceChildren();$('message').textContent=$('saved').textContent='';notes=[];label='';
 if(erase){selected.clear();$('movie').value=$('sub').value=$('memo').value=''}
 $('run').disabled=false;
}
function show(info,raw,end,example=false){
 const {n,problems}=raw==null?{n:0,problems:[]}:parse(raw,end);
 const video=!!url;
 $('monitor').hidden=$('stamp').hidden=!video;
 $('report').textContent=example?'確認結果の例':'確認結果';
 label=info+(n?'字幕 '+n+'件。要確認 '+problems.length+'件。':'字幕ファイルは未選択です。');
 $('summary').textContent=label;
 notes=problems.map(([t,s])=>(t==null?'':stamp(t)+'　')+s);
 $('issues').replaceChildren();
 if(!video&&!example)$('issues').append('字幕のみのため、動画の終了時刻とは比較していません。');
 problems.slice(0,100).forEach(([t,s])=>{
  const p=document.createElement('p');
  if(t!=null&&video&&t<end){
   const b=document.createElement('button');b.textContent=stamp(t);b.onclick=()=>{player.pause();player.currentTime=t/1000;player.focus()};p.append(b);
  }else if(t!=null)p.append(stamp(t)+'　');
  p.append(s);$('issues').append(p);
 });
 if(notes.length>100)$('issues').append('最初の100件を表示しています。保存すると全件を確認できます。');
 $('result').hidden=false;$('report').focus();$('result').scrollIntoView();
}
async function inspect(){
 clear(false);const id=revision;
 const v=$('movie').files[0],sub=$('sub').files[0];
 if(!v&&!sub){$('message').textContent='動画か字幕のファイルを選んでください。';return}
 $('run').disabled=true;$('message').textContent='ファイルを確認しています。';
 try{
  if(sub&&sub.size>2000000)throw Error('字幕は2MB以下にしてください。');
  let raw=null;
  if(sub){
   try{raw=new TextDecoder('utf-8',{fatal:true}).decode(await sub.arrayBuffer())}
   catch{throw Error('字幕ファイルをUTF-8で保存し直してください。')}
   if(id!==revision)return;
  }
  let end=null,info='';
  if(v){
   url=URL.createObjectURL(v);
   await new Promise((resolve,reject)=>{
    const fail=()=>finish(false),ok=()=>finish(true);
    const timer=setTimeout(fail,15000);
    function finish(valid){
     clearTimeout(timer);player.removeEventListener('loadedmetadata',ok);player.removeEventListener('error',fail);
     if(valid)resolve();else reject(Error('動画を開けません。動画の形式を変えるか、字幕だけでお試しください。'));
    }
    player.addEventListener('loadedmetadata',ok);player.addEventListener('error',fail);player.src=url;
   });
   if(id!==revision)return;
   if(!player.videoWidth||!Number.isFinite(player.duration)||!player.duration)throw Error('動画の長さと画面サイズを確認できません。');
   end=Math.round(player.duration*1000);
   info=stamp(end)+'　'+player.videoWidth+' × '+player.videoHeight+' px　';
  }
  $('message').textContent='';show(info,raw,end);
 }catch(e){if(id===revision){clear(false);$('message').textContent=e.message}}
 finally{if(id===revision)$('run').disabled=false}
}
$('demo').onclick=()=>{clear(true);show('例　動画 6秒。','1\n00:00:01,000 --> 00:00:04,000\nA\n\n2\n00:00:03,500 --> 00:00:06,000\nB',6000,true)};
$('reset').onclick=()=>clear(true);
$('movie').onchange=$('sub').onchange=event=>{
 const input=event.currentTarget;
 // Only keep notes when adding a companion file to the same review.
 if(selected.has(input.id)||$('report').textContent==='確認結果の例'){
  $('memo').value='';
  const companion=input.id==='movie'?'sub':'movie';
  if(input.id==='movie'){
   $(companion).value='';
   selected.delete(companion);
  }
 }
 if(input.files.length)selected.add(input.id);else selected.delete(input.id);
 clear(false);
};
$('run').onclick=inspect;
$('stamp').onclick=()=>{
 const box=$('memo');box.value+=(box.value?'\n':'')+stamp(Math.round(player.currentTime*1000))+'　';box.focus();box.setSelectionRange(box.value.length,box.value.length);
};
$('save').onclick=()=>{
 const text=[$('report').textContent,label,...notes,'', '編集者へのメモ',$('memo').value].join('\n');
 const href=URL.createObjectURL(new Blob(['\ufeff'+text],{type:'text/plain;charset=utf-8'}));
 const a=document.createElement('a');a.href=href;a.download='CHIERO-video-check.txt';a.click();
 setTimeout(()=>URL.revokeObjectURL(href),30000);$('saved').textContent='保存先はブラウザのダウンロード欄でご確認ください。';
};
$('tools').hidden=false;
