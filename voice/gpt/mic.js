// The device clock can be 44.1 or 48 kHz. Average into 40 ms, 24 kHz mono frames.
class Microphone extends AudioWorkletProcessor{
 constructor(){super();this.frame=new Int16Array(960);this.pos=this.phase=this.total=this.n=0}
 process(inputs){
  const input=inputs[0][0]
  if(!input)return true
  for(let x of input){
   this.total+=x;this.n++;this.phase+=24000
   if(this.phase>=sampleRate){
    this.frame[this.pos++]=Math.max(-32768,Math.min(32767,this.total*32768/this.n))
    this.phase-=sampleRate;this.n=this.total=0
    if(this.pos===960){this.port.postMessage(this.frame.buffer);this.pos=0}
   }
  }
  return true
 }
}
registerProcessor('voice-mic',Microphone)
