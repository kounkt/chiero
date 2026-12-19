// Only original catalogue works run here. The editable lab keeps its local renderer.
const version = self.location.search;
importScripts('kami.js'+version, 'works.js'+version, 'koe.js'+version);
self.onmessage = ({data:{slug,pick,options}}) => {
  const work = WORKS.find(x => x.slug === slug);
  const selection = {...work,n:pick.count,f:(i,t)=>work.f(pick.indices ? pick.indices[i] : i,t)};
  const sound = koe(selection,options);
  while (!sound.step(24)) postMessage({progress:Math.round(sound.progress*50)});
  while (!sound.mix(16)) postMessage({progress:Math.round(50+sound.mixed*50)});
  const {L,R} = sound.finish();
  postMessage({L,R},[L.buffer,R.buffer]);
};
