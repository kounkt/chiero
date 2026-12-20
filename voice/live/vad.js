export function detector(){
 let noise=.003,buf=[],spoken=0,pause=0;
 return x=>{
 let n=0;for(let i=0;i<x.length;i++)n+=x[i]*x[i];
 const level=Math.sqrt(n/x.length)/32768;
 if(level>Math.max(.009,noise*3)){spoken++;pause=0}
 else {pause++;if(!spoken)noise=.94*noise+.06*Math.min(level,.016)}
 buf.push(x);
 if(spoken<5&&pause>6){spoken=0;buf=buf.slice(-9)}
 if(spoken>=5&&(pause>=24||buf.length>=500)){
 const a=new Int16Array(buf.length*480);buf.forEach((e,i)=>a.set(e,i*480));return {level,samples:a}
 }
 return {level}
 }
}
