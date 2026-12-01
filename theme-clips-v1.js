/* Only locally hosted, explicitly authorized clips. No YouTube extraction. */
(function(){
"use strict";
let active=null,serial=0;
function eligible(q){return !!q&&q.clipAuthorized===true&&typeof q.clipFile==="string"&&/^assets\/video\/(openings|endings)\/[A-Za-z0-9_-]+\.(mp4|webm)$/i.test(q.clipFile)}
function validDuration(n){return Number.isFinite(n)&&n>=4.95&&n<=5.05}
function stop(){serial++;if(active){const v=active;active=null;try{v.pause();v.removeAttribute("src");v.load()}catch{}v.remove()}}
function prepare(q){
 if(!eligible(q))return Promise.reject(Error("Clip no admès"));
 return new Promise((resolve,reject)=>{
 const v=document.createElement("video");let done=false;const timer=setTimeout(()=>end(false),8000);
 function end(ok){if(done)return;done=true;clearTimeout(timer);v.onloadedmetadata=v.onerror=null;v.removeAttribute("src");v.load();ok?resolve(true):reject(Error("Cal un vídeo vàlid de cinc segons"))}
 v.preload="metadata";v.onloadedmetadata=()=>end(validDuration(v.duration)&&v.videoWidth>0);v.onerror=()=>end(false);v.src=q.clipFile;
 })
}
async function play(q,host,onDone){
 if(!eligible(q))throw Error("Clip no admès");stop();const token=serial;
 const v=document.createElement("video");active=v;v.className="local-theme-clip";v.controls=false;v.playsInline=true;v.disablePictureInPicture=true;v.disableRemotePlayback=true;v.preload="auto";v.hidden=true;v.volume=.7;v.setAttribute("aria-label","Fragment de cinc segons");v.setAttribute("controlsList","nodownload nofullscreen noremoteplayback");v.addEventListener("contextmenu",e=>e.preventDefault());host.append(v);
 return new Promise((resolve,reject)=>{
 let finished=false;let watchdog=setTimeout(()=>fail(),12000),cutoff=null;let started=false;
 function cleanup(){clearTimeout(watchdog);if(cutoff!==null)clearTimeout(cutoff)}
 function fail(){if(finished)return;finished=true;cleanup();if(token===serial)stop();reject(Error("Error de reproducció"))}
 function complete(){if(finished)return;finished=true;cleanup();if(token!==serial){resolve();return}stop();onDone();resolve()}
 v.onloadedmetadata=()=>{if(!validDuration(v.duration)||v.videoWidth<=0)fail()};
 v.onplaying=()=>{if(token!==serial){finished=true;cleanup();resolve();return}v.hidden=false;if(!started){started=true;clearTimeout(watchdog);cutoff=setTimeout(()=>{if(token!==serial){finished=true;cleanup();resolve();return}if(v.currentTime>=4.9)complete();else fail()},7500)}};
 v.ontimeupdate=()=>{if(v.currentTime>=5)complete()};
 v.onended=()=>{if(started&&v.currentTime>=4.9)complete();else fail()};
 v.onerror=fail;v.src=q.clipFile;v.play().catch(fail)
 })
}
window.WhiteRoomClips={eligible,validDuration,prepare,play,stop};
})();