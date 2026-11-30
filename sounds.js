/* Playback for authorized local audio clips. No synthetic sounds. */
(function(){
"use strict";
const AC=window.AudioContext||window.webkitAudioContext;
let context=null,active=null,generation=0;const cache=new Map();
function available(){return !!AC}
function eligible(q){return !!q&&q.audioAuthorized===true&&typeof q.audioFile==="string"&&/^assets\/audio\/(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.(?:mp3|ogg|wav|m4a|opus)$/i.test(q.audioFile)}
function stop(){generation++;if(active){const n=active;active=null;try{n.stop()}catch{}}}
function gainFor(buffer){
 let sum=0,count=0,peak=0;const threshold=Math.pow(10,-45/20);
 for(let c=0;c<buffer.numberOfChannels;c++){const x=buffer.getChannelData(c);for(let i=0;i<x.length;i++){const v=Math.abs(x[i]);if(v>peak)peak=v;if(v>=threshold){sum+=v*v;count++}}}
 if(!count||!peak)throw Error("Àudio buit");
 const rms=Math.sqrt(sum/count),target=Math.pow(10,-22/20),ceiling=Math.pow(10,-3/20);
 return Math.min(target/rms,ceiling/peak,4);
}
async function prepare(file,limit=null){
 if(!available()||!eligible({audioAuthorized:true,audioFile:file}))throw Error("Fitxer no admès");
 context=context||new AC();let buffer=cache.get(file);
 if(!buffer){const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8000);
 try{const response=await fetch(file,{credentials:"same-origin",signal:controller.signal});if(!response.ok)throw Error("Àudio no disponible");const bytes=await response.arrayBuffer();if(bytes.byteLength>8000000)throw Error("Fitxer massa gran");buffer=await context.decodeAudioData(bytes);if(buffer.duration>30||buffer.duration<=0)throw Error("Durada no admesa");gainFor(buffer);if(cache.size>=40)cache.delete(cache.keys().next().value);cache.set(file,buffer)}finally{clearTimeout(timer)}}
 if(limit!==null&&buffer.duration<limit-.02)throw Error("Fragment incomplet");return buffer;
}
async function play(file,done=()=>{},limit=null){
 if(!available())throw Error("Àudio no disponible");stop();const token=generation;context=context||new AC();await context.resume();if(token!==generation)return;
 const buffer=await prepare(file,limit);if(token!==generation)return;
 const node=context.createBufferSource(),gain=context.createGain(),limiter=context.createDynamicsCompressor();
 node.buffer=buffer;gain.gain.value=gainFor(buffer);limiter.threshold.value=-12;limiter.knee.value=6;limiter.ratio.value=8;limiter.attack.value=.003;limiter.release.value=.15;
 node.connect(gain);gain.connect(limiter);limiter.connect(context.destination);active=node;node.onended=()=>{if(active===node){active=null;done()}};if(limit===null)node.start();else node.start(0,0,Math.min(limit,buffer.duration));
}
window.WhiteRoomSounds={available,eligible,prepare,play,stop,gainFor};
})();