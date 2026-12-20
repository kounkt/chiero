// Let Safari follow a real, user-activated link at the top level, including in the home dialog.
export function compose(link,field,recipient,subject,stop){
 const get=id=>document.getElementById(id)
 const help=get('mail-help'),addr=get('mail-to'),notice=get('mail-notice')
 const update=()=>{
  const to=recipient()
  addr.value=to
  const body=field.value.replace(/\r?\n/g,'\r\n')
  link.href='mailto:'+to+'?subject='+encodeURIComponent(subject().toWellFormed?.()??subject())+'&body='+encodeURIComponent(body.toWellFormed?.()??Array.from(body,c=>c.length===1&&/[\ud800-\udfff]/.test(c)?'�':c).join(''))
 }
 const reset=()=>{help.hidden=true;notice.textContent='';update()}
 field.addEventListener('input',update)
 link.addEventListener('click',event=>{
  stop()
  update()
  help.hidden=false;notice.textContent=''
  if(!field.value.trim()){
   event.preventDefault();get('edit').open=true;field.focus()
   notice.textContent='相談内容を入力してから、もう一度お試しください。'
  }else if(link.href.length>7800){
   event.preventDefault()
   notice.textContent='長い下書きです。宛先と本文をコピーしてお使いください。'
  }
  requestAnimationFrame(()=>{if(!help.hidden)help.scrollIntoView({block:'nearest'})})
 })
 for(const [name,input,label] of [['mail-address-copy',addr,'宛先'],['mail-text-copy',field,'本文']]){
  get(name).onclick=async()=>{
   if(input===field)get('edit').open=true
   try{
    if(!input.value.trim())return
    await navigator.clipboard.writeText(input.value)
    notice.textContent=label+'をコピーしました。'
   }catch{
    input.focus();input.select();input.setSelectionRange(0,input.value.length)
    notice.textContent=label+'を選択しました。長押ししてコピーしてください。'
   }
  }
 }
 reset()
 return reset
}
