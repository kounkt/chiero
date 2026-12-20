const [mode,token]=location.hash.slice(1).split('/'),button=document.getElementById('go'),report=document.getElementById('report')
history.replaceState(null,'',location.pathname)
if(['yes','stop'].includes(mode)&&/^[a-f0-9-]{36}$/.test(token)){
 const stop=mode==='stop'
 button.hidden=false;button.textContent=stop?'配信を停止する':'案内を受け取る'
 report.textContent=stop?'チエロのAI受付からのご案内を停止します。':'株式会社CHIEROから、AIの活用事例やサービスの案内をメールで受け取ります。いつでも停止できます。'
 button.onclick=async()=>{
  button.disabled=true
  try{
   const r=await fetch('https://chiero-voice-guides.nkt1214.workers.dev/manage',{method:'POST',body:JSON.stringify({mode,token}),headers:{'Content-Type':'application/json'},credentials:'omit',redirect:'error',signal:AbortSignal.timeout(15000)})
   if(!r.ok)throw Error()
   button.hidden=true;report.textContent=stop?'配信を停止しました。':'メールのご案内を受け付けました。'
  }catch{report.textContent='設定を確認できませんでした。リンクの期限切れや、以前の配信停止の可能性があります。下記までご連絡ください。'}
 }
}
