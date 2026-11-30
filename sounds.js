
/* Original, synthesized foley. No dialogue, samples, or melodies from anime. */
(function(){
"use strict";
let context=null,active=null,generation=0;
const AC=window.AudioContext||window.webkitAudioContext;
function available(){return !!AC}
function stop(){generation++;if(active){const node=active;active=null;try{node.stop()}catch{}}}
function tone(out,t,d,f,amp,type="sine",end=f){
 const osc=context.createOscillator(),gain=context.createGain();
 osc.type=type;osc.frequency.setValueAtTime(f,t);osc.frequency.exponentialRampToValueAtTime(Math.max(20,end),t+d);
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(Math.max(.0002,amp),t+Math.min(.035,d*.2));gain.gain.exponentialRampToValueAtTime(.0001,t+d);
 osc.connect(gain);gain.connect(out);osc.start(t);osc.stop(t+d+.02);
}
function noise(out,t,d,amp,f=1000,type="bandpass",q=1){
 const len=Math.max(1,Math.floor(context.sampleRate*d)),buffer=context.createBuffer(1,len,context.sampleRate),data=buffer.getChannelData(0);
 for(let i=0;i<len;i++)data[i]=Math.random()*2-1;
 const src=context.createBufferSource(),filter=context.createBiquadFilter(),gain=context.createGain();src.buffer=buffer;filter.type=type;filter.frequency.value=f;filter.Q.value=q;
 gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(Math.max(.0002,amp),t+Math.min(.07,d*.25));gain.gain.exponentialRampToValueAtTime(.0001,t+d);
 src.connect(filter);filter.connect(gain);gain.connect(out);src.start(t);src.stop(t+d+.02)
}
function clink(out,t,f,amp=.13){[1,2.13,3.54,4.27].forEach((ratio,i)=>tone(out,t,.55/(i*.5+1),f*ratio,amp/(i+1),"sine"));noise(out,t,.045,.055,2600)}
function build(name,out,t){
 switch(name){
 case "violin":
  [392,440,523.25,493.88,392].forEach((f,i)=>{const s=t+i*.45;[1,2,3,4,5].forEach((n,j)=>tone(out,s,.43,f*n,.075/(j+1),"sine",f*n*1.006));noise(out,s,.42,.015,1700)});
  return 2.45;
 case "frogs":
  for(let i=0;i<5;i++){const s=t+[0,.22,.78,1.08,1.64][i];tone(out,s,.18,155+i*9,.11,"triangle",76);noise(out,s,.15,.035,280,"bandpass",3)}
  return 2;
 case "electric":
  for(let i=0;i<8;i++){const s=t+i*.22;noise(out,s,.11,.14,2200+i*140,"bandpass",.8);tone(out,s,.12,105+i*14,.04,"sawtooth",45)}
  return 1.95;
 case "basketball":
  [0,.49,.93,1.31,1.62,1.86,2.05].forEach((offset,i)=>{tone(out,t+offset,.115,115-i*5,.20/(1+i*.12),"sine",47);noise(out,t+offset,.10,.055,900,"lowpass")});
  return 2.35;
 case "bubbles":
  for(let i=0;i<12;i++){const s=t+i*.17;const f=250+((i*137)%600);tone(out,s,.13,f,.065,"sine",f*1.7);noise(out,s,.13,.025,700,"bandpass",1.3)}
  return 2.3;
 case "clock":
  for(let i=0;i<8;i++){tone(out,t+i*.32,.045,i%2?1400:900,.09,"triangle",650);noise(out,t+i*.32,.05,.035,2400)}
  return 2.6;
 case "sonar":
  for(let i=0;i<3;i++){const s=t+i*.85;tone(out,s,.22,1120,.15,"sine",1040);tone(out,s+.23,.18,1050,.04,"sine",1030);tone(out,s+.43,.13,1030,.018,"sine")}
  return 2.4;
 case "telephone":
  for(let i=0;i<2;i++)for(let j=0;j<4;j++){const s=t+i*1.2+j*.13;tone(out,s,.105,440,.065,"sine");tone(out,s,.105,480,.065,"sine")}
  return 2;
 case "bell":
  [0,.9].forEach((off)=>[1,2.01,2.76,3.58,4.15].forEach((r,i)=>tone(out,t+off,1.6/(1+.2*i),196*r,.13/(1+i),"sine")));
  return 2.7;
 case "sand":
  [0,.6,1.2].forEach((off,i)=>{noise(out,t+off,.8,.095,950+i*180,"bandpass",.7);noise(out,t+off,.7,.045,320,"lowpass")});
  return 2.15;
 case "horse":
  for(let i=0;i<5;i++)for(const off of [0,.115,.23]){const s=t+i*.46+off;tone(out,s,.075,95,.12,"triangle",42);noise(out,s,.055,.05,1100,"lowpass")}
  return 2.4;
 case "wind":
  noise(out,t,2.45,.12,460,"lowpass");noise(out,t+.2,2.0,.07,780,"bandpass",.6);tone(out,t+.35,1.7,210,.025,"sine",175);
  return 2.6;
 case "apple":
  for(let i=0;i<3;i++){const s=t+i*.71;for(let j=0;j<5;j++)noise(out,s+j*.041,.052,.11,1900+j*300,"bandpass",.8);noise(out,s+.24,.28,.045,500,"lowpass")}
  return 2.2;
 case "anvil":
  [0,.48,1.05,1.48].forEach((off,i)=>clink(out,t+off,550+(i%2)*35,.11));
  return 2.2;
 default:throw Error("Efecte sonor desconegut");
 }
}
async function play(name,done=()=>{}){
 if(!AC)throw Error("Àudio no disponible");
 stop();const token=generation;context=context||new AC();await context.resume();if(token!==generation)return;
 // Render into a separate offline buffer so stopping cancels every layer at once.
 const live=context,Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
 if(!Offline)throw Error("Àudio no disponible");
 const rate=22050,offline=new Offline(1,rate*4,rate);
 context=offline;try{const output=offline.createGain();output.gain.value=.6;output.connect(offline.destination);build(name,output,.05)}finally{context=live}
 const buffer=await offline.startRendering();if(token!==generation)return;
 const node=live.createBufferSource(),volume=live.createGain();node.buffer=buffer;volume.gain.value=.75;node.connect(volume);volume.connect(live.destination);active=node;
 node.onended=()=>{if(active===node){active=null;done()}};
 node.start();
}
window.WhiteRoomSounds={available,play,stop};
})();
