// Model weights are disjoint. Recognition, decoding and synthesis never need
// to wait for the audio device, or to send a transcript over the network.
export function pipeline(){
 const lanes={},sizes={},ready=new Set()
 let current=-1,closed=false
 const send=data=>api.onmessage?.({data})
 const api={
  postMessage(d,transfer){
   if(d.boot){
    for(const k of ['tts','asr','llm']){
     const lane=lanes[k]=new Worker('engine.js?v=1220talk',{name:'voice-'+k})
     lane.onerror=e=>{if(!closed)api.onerror?.(e)}
     lane.onmessage=({data:r})=>{
      if(closed)return
      if(r.progress){sizes[k]=r.progress;send({progress:Object.values(sizes).reduce((a,b)=>a+b,0)});return}
      if(r.ready){ready.add(k);if(ready.size===3)send({ready:true});return}
      if(r.failed==='load'){send(r);return}
      if(r.id!==current)return
      if(r.part){
       send(r)
       const {text,index,total}=r.part
       if(r.id===current&&!closed)lanes.tts.postMessage({say:text,id:r.id,index,total,name:r.name})
      }else send(r)
     }
     lane.postMessage({boot:k})
    }
    return
   }
   current=d.id
   if(d.say)send({part:{text:d.say,index:0,total:1},id:d.id})
   lanes[d.say?'tts':d.samples?'asr':'llm'].postMessage({...d,index:0,total:1},transfer)
  },
  cancel(){current=-1},
  terminate(){closed=true;Object.values(lanes).forEach(w=>w.terminate())}
 }
 return api
}
export function join(ctx,list){
 if(list.length===1)return list[0]
 const rate=list[0].sampleRate,pause=Math.round(rate*.16)
 const buffer=ctx.createBuffer(1,list.reduce((n,s)=>n+s.length+pause,-pause),rate)
 let offset=0
 for(const piece of list){buffer.copyToChannel(piece.getChannelData(0),0,offset);offset+=piece.length+pause}
 return buffer
}
