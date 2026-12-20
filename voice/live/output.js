// Keep a single, user-started media element for WebKit. The microphone is
// released before switching routes; no recorded input ever reaches this player.
export const useMedia=/iP(ad|hone|od)/.test(navigator.userAgent)||
 (navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)||
 (/AppleWebKit/.test(navigator.userAgent)&&!/Chrome|Chromium|Android|Edg\//.test(navigator.userAgent))

export function route(type){
 if(!useMedia)return
 try{if(navigator.audioSession&&navigator.audioSession.type!==type)navigator.audioSession.type=type}catch{}
}
export function replyFile(buffer){
 // A short lead-in protects the initial syllable when iOS changes its output.
 const rate=buffer.sampleRate,lead=Math.round(rate*.22),samples=buffer.getChannelData(0)
 const bytes=(samples.length+lead)*2,raw=new ArrayBuffer(bytes+44),v=new DataView(raw)
 const text=(i,s)=>{for(let j=0;j<s.length;j++)v.setUint8(i+j,s.charCodeAt(j))}
 const u16=(i,n)=>v.setUint16(i,n,true),u32=(i,n)=>v.setUint32(i,n,true)
 text(0,'RIFF');u32(4,bytes+36);text(8,'WAVEfmt ');u32(16,16)
 u16(20,1);u16(22,1);u32(24,rate);u32(28,rate*2);u16(32,2);u16(34,16)
 text(36,'data');u32(40,bytes)
 for(let i=0;i<samples.length;i++)v.setInt16(44+2*(lead+i),Math.round(Math.max(-1,Math.min(1,samples[i]))*32767),true)
 return new Blob([raw],{type:'audio/wav'})
}
export function mediaOutput(el){
 let cancel=null
 function stop(){if(cancel)cancel()}
 function play(source,{started,ended,failed}){
  stop()
  route('playback')
  const file=typeof source!=='string',url=file?URL.createObjectURL(replyFile(source)):source
  let done=false,heard=false,last=0,stamp=performance.now(),timer
  const finish=fn=>{
   if(done)return
   done=true;clearInterval(timer);cancel=null
   el.onended=el.onerror=el.ontimeupdate=null
   el.pause();el.removeAttribute('src');el.load()
   if(file)URL.revokeObjectURL(url)
   fn?.()
  }
  cancel=()=>finish()
  const check=()=>{
   if(done)return
   if(!el.paused&&!el.muted&&el.currentTime>last+.01){
    last=el.currentTime;stamp=performance.now()
    if(!heard&&last>(file ? .23 : .12)){heard=true;started()}
   }
   if(performance.now()-stamp>(file?2600:9000))finish(failed)
  }
  el.onerror=()=>finish(failed)
  el.onended=()=>finish(heard?ended:failed)
  el.ontimeupdate=check
  timer=setInterval(check,100)
  try{
   el.src=url
   const p=el.play()
   if(p)p.catch(()=>finish(failed))
  }catch{finish(failed)}
 }
 return {play,stop}
}
