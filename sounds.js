/* Playback for authorized local audio clips. No synthetic sounds. */
(function(){
"use strict";
const AC=window.AudioContext||window.webkitAudioContext;
let context=null,active=null,generation=0;const cache=new Map();
function available(){return !!AC}
function eligible(q){return !!q&&q.audioAuthorized===true&&typeof q.audioFile==="string"&&/^assets\/audio\/[a-zA-Z0-9_-]+\.(?:mp3|ogg|wav|m4a|opus)$/i.test(q.audioFile)}
function stop(){generation++;if(active){const n=active;active=null;try{n.stop()}catch{}}}
function gainFor(buffer){
 let sum=0,count=0,peak=0;const threshold=Math.pow(10,-45/20);
 for(let c=0;c<buffer.numberOfChannels;c++){const x=buffer.getChannelData(c);for(let i=0;i<x.length;i++){const v=Math.abs(x[i]);if(v>peak)peak=v;if(v>=threshold){sum+=v*v;count++}}}
 if(!count||!peak)throw Error("Àudio buit");
 const rms=Math.sqrt(sum/count),target=Math.pow(10,-22/20),ceiling=Math.pow(10,-3/20);
 return Math.min(target/rms,ceiling/peak,4);
}
async function play(file,done=()=>{},limit=null){
 if(!available()||!eligible({audioAuthorized:true,audioFile:file}))throw Error("Fitxer no admès");
 stop();const token=generation;context=context||new AC();await context.resume();if(token!==generation)return;
 let buffer=cache.get(file);
 if(!buffer){const response=await fetch(file,{credentials:"same-origin"});if(!response.ok)throw Error("Àudio no disponible");const bytes=await response.arrayBuffer();if(bytes.byteLength>8000000)throw Error("Fitxer massa gran");buffer=await context.decodeAudioData(bytes);if(buffer.duration>30)throw Error("Fragment massa llarg");cache.set(file,buffer);}
 if(token!==generation)return;
 if(limit!==null&&buffer.duration<limit-.02)throw Error("Fragment incomplet");
 const node=context.createBufferSource(),gain=context.createGain(),limiter=context.createDynamicsCompressor();
 node.buffer=buffer;gain.gain.value=gainFor(buffer);limiter.threshold.value=-12;limiter.knee.value=6;limiter.ratio.value=8;limiter.attack.value=.003;limiter.release.value=.15;
 node.connect(gain);gain.connect(limiter);limiter.connect(context.destination);active=node;node.onended=()=>{if(active===node){active=null;done()}};if(limit===null)node.start();else node.start(0,0,Math.min(limit,buffer.duration));
}
window.WhiteRoomSounds={available,eligible,play,stop,gainFor};
})();