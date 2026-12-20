class DeskVoiceInput extends AudioWorkletProcessor{
 constructor(){super();this.active=false;this.port.onmessage=e=>{this.active=e.data;this.pos=0;this.cursor=0;this.arr=new Int16Array(480)}}
 process(inputs){
 const x=inputs[0]?.[0];if(!x||!this.active)return true;
 for(let i=0;i<x.length;i++){
 this.cursor+=16000;if(this.cursor<sampleRate)continue;
 this.cursor-=sampleRate;this.arr[this.pos++]=Math.max(-32768,Math.min(32767,Math.round(x[i]*32767)));
 if(this.pos===480){this.port.postMessage(this.arr,[this.arr.buffer]);this.arr=new Int16Array(480);this.pos=0}
 }
 return true
 }
}
registerProcessor('voice-input',DeskVoiceInput);
