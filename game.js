
"use strict";
const BANK=window.WHITE_ROOM_BANK;
const $=id=>document.getElementById(id);
const LEVELS={easy:{name:"Fàcil",count:6,min:4,gain:60,loss:20,mix:[4,2,0]},normal:{name:"Normal",count:8,min:6,gain:120,loss:40,mix:[3,3,2]},expert:{name:"Expert",count:10,min:8,gain:200,loss:70,mix:[2,3,5]}};
const LEVEL_NAMES={1:"Fàcil",2:"Normal",3:"Expert"};
const KEY="white-room-quiz-v1";
function load(){try{return JSON.parse(localStorage.getItem(KEY)||"{}")}catch{return {}}}
const initial=load();
let profile={points:Math.max(0,Number(initial.points)||0),wins:Number(initial.wins)||0,played:Number(initial.played)||0,correct:Number(initial.correct)||0,answered:Number(initial.answered)||0,results:initial.results||{},history:Array.isArray(initial.history)?initial.history:[],seen:initial.seen||{},mastery:initial.mastery||{},dailyRuns:initial.dailyRuns||{},active:initial.active?.parts?initial.active:null};
function persist(){try{localStorage.setItem(KEY,JSON.stringify(profile))}catch{}}
function dateKey(d=new Date()){const parts=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Madrid",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(d);return ["year","month","day"].map(k=>parts.find(p=>p.type===k).value).join("-")}
function dayNumber(key){return Math.floor(Date.parse(key+"T00:00:00Z")/86400000)}
function dailySelection(key,bank=BANK){const offset=((dayNumber(key)*7)%bank.length+bank.length)%bank.length;return Array.from({length:Math.min(5,bank.length)},(_,i)=>bank[(offset+i)%bank.length])}
function shuffle(items,random=Math.random){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function drawQuestions(anime,level,seen,random=Math.random){const chosen=[];const used=new Set(seen||[]);LEVELS[level].mix.forEach((count,i)=>{const pool=anime.questions.filter(q=>q.level===i+1);const unseen=shuffle(pool.filter(q=>!used.has(q.id)),random);const old=shuffle(pool.filter(q=>used.has(q.id)),random);chosen.push(...[...unseen,...old].slice(0,count))});return shuffle(chosen,random).map(q=>({...q,options:shuffle([q.answer,...q.wrong],random)}))}
function element(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}

function validRun(r){return !!r&&Array.isArray(r.parts)&&r.parts.length===2&&new Set(r.parts.map(p=>p.animeId)).size===2&&Number.isInteger(r.partIndex)&&r.partIndex>=0&&r.partIndex<2&&r.parts.every(p=>BANK.some(a=>a.id===p.animeId)&&LEVELS[p.level]&&Array.isArray(p.questions)&&p.questions.length===LEVELS[p.level].count&&Array.isArray(p.answers)&&p.answers.length<=p.questions.length&&Number.isInteger(p.index)&&p.index>=0&&p.index<p.questions.length)}
function migrateLegacySound(){
  if(!validRun(profile.active))return;
  let changed=false;
  for(const p of profile.active.parts){
    const a=BANK.find(x=>x.id===p.animeId);
    p.questions=p.questions.map((q,i)=>{
      if(!q.audio)return q;
      changed=true;
      if(p.answers[i]){const {audio,...rest}=q;return {...rest,q:audio}}
      const next=a.questions.find(x=>x.id===q.id&&x.sound);
      if(next)return {...next,options:shuffle([next.answer,...next.wrong])};
      const {audio,...rest}=q;return {...rest,q:audio};
    });
  }
  if(changed)persist();
}
migrateLegacySound();
let currentDay=dateKey(),selection=[],run=null,lastRun=null;
function changeView(id){for(const v of document.querySelectorAll(".view"))v.classList.toggle("hidden",v.id!==id);$("navHome").classList.toggle("active",id!=="stats");$("navStats").classList.toggle("active",id==="stats");window.scrollTo({top:0,behavior:"instant"})}
function accuracy(){return profile.answered?Math.round(profile.correct/profile.answered*100)+"%":"—"}
function updateHeader(){$("headerPoints").textContent=profile.points.toLocaleString("ca");$("homePoints").textContent=profile.points.toLocaleString("ca");$("homeWins").textContent=profile.wins;$("homeAccuracy").textContent=accuracy();$("homeDaily").textContent=profile.dailyRuns[currentDay]?"2/2":validRun(profile.active)&&profile.active.day===currentDay?profile.active.partIndex+"/2":"0/2"}
const artCache=new Map(),artPending=new Map();
let artBatch=null;
function imageURL(url){try{const u=new URL(url);return u.protocol==="https:"&&["s4.anilist.co","cdn.myanimelist.net","myanimelist.net"].includes(u.hostname)?u.href:""}catch{return ""}}
async function jsonArt(url,options={},timeout=8000){
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),timeout);
  try{const r=await fetch(url,{...options,signal:ctrl.signal,credentials:"omit"});if(!r.ok)throw Error("HTTP "+r.status);return await r.json()}finally{clearTimeout(timer)}
}
function preloadArt(){
  if(!artBatch)artBatch=(async()=>{
    try{
      const data=await jsonArt("https://graphql.anilist.co",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({query:"query($ids:[Int]){Page(page:1,perPage:50){media(idMal_in:$ids,type:ANIME,isAdult:false){idMal bannerImage coverImage{extraLarge large}}}}",variables:{ids:BANK.map(x=>x.mal)}})});
      for(const row of data.data?.Page?.media||[]){const anime=BANK.find(a=>a.mal===row.idMal);if(!anime)continue;const banner=imageURL(row.bannerImage),cover=imageURL(row.coverImage?.extraLarge||row.coverImage?.large);if(banner||cover)artCache.set(anime.id,{banner,cover,source:"AniList"})}
    }catch{}
  })();
  return artBatch;
}
async function resolveArt(a){
  if(artCache.has(a.id))return artCache.get(a.id);
  if(artPending.has(a.id))return artPending.get(a.id);
  const task=(async()=>{
    await preloadArt();if(artCache.has(a.id))return artCache.get(a.id);
    try{const r=await jsonArt("https://api.jikan.moe/v4/anime/"+a.mal);const row=r.data;if(row?.mal_id!==a.mal)return null;const cover=imageURL(row.images?.webp?.large_image_url||row.images?.jpg?.large_image_url);if(cover){const result={cover,source:"Jikan / MyAnimeList"};artCache.set(a.id,result);return result}}catch{}
    return null;
  })();
  artPending.set(a.id,task);task.finally(()=>artPending.delete(a.id));return task;
}
function artFallback(host,a){
  host.classList.add("art-placeholder");host.style.setProperty("--art-color",a.color);
  const placeholder=element("div","art-title",a.title);host.append(placeholder);return placeholder;
}
function artwork(a,cls="anime-art"){
  const host=element("div",cls),placeholder=artFallback(host,a);
  const img=element("img","anime-image");img.alt="";img.loading="lazy";img.referrerPolicy="no-referrer";img.hidden=true;host.append(img);
  resolveArt(a).then(data=>{
    if(!data)return;
    const url=data.cover||data.banner;
    img.onload=()=>{img.hidden=false;placeholder.hidden=true;host.classList.remove("art-placeholder")};
    img.onerror=()=>{img.hidden=true;placeholder.hidden=false;host.classList.add("art-placeholder")};
    img.src=url;
  });
  return host;
}
let visualToken=0;
function questionArtwork(a){
  const token=++visualToken,host=$("questionImage").parentElement,img=$("questionImage"),back=$("questionBackdrop"),fallback=$("questionArtFallback"),caption=$("imageCaption");
  img.hidden=true;back.hidden=true;fallback.hidden=false;fallback.textContent=a.title;host.style.setProperty("--art-color",a.color);host.classList.remove("panoramic");caption.textContent=a.title+" · IMATGE DE LA SÈRIE";
  resolveArt(a).then(data=>{
    if(token!==visualToken||!data)return;
    const url=data.banner||data.cover;if(!url)return;
    const apply=()=>{
      if(token!==visualToken)return;
      img.hidden=false;fallback.hidden=true;host.classList.toggle("panoramic",!!data.banner);
      caption.textContent=a.title+" · "+data.source;
      if(data.cover){back.src=data.cover;back.hidden=false}
    };
    img.onload=apply;
    img.onerror=()=>{
      if(token!==visualToken)return;
      if(data.banner&&data.cover&&img.src!==data.cover){img.onload=()=>{if(token!==visualToken)return;img.hidden=false;fallback.hidden=true;host.classList.remove("panoramic");back.src=data.cover;back.hidden=false;caption.textContent=a.title+" · "+data.source};img.src=data.cover;return}
      img.hidden=true;fallback.hidden=false;back.hidden=true;
    };
    img.src=url;if(img.complete&&img.naturalWidth)apply();
  });
}
function makeCard(a,i){const card=element("div","anime-card");card.style.setProperty("--tile",a.color);const art=artwork(a);art.append(element("span","anime-index","0"+(i+1)+" / DAILY"));const info=element("div","anime-info");info.append(element("span","tag",a.genre+" · "+a.year),element("h3","",a.title),element("p","",a.questions.length+" preguntes al banc"));card.append(art,info);return {card,info}}
function renderHome(){currentDay=dateKey();updateHeader();const d=new Date(currentDay+"T12:00:00Z");$("dailyDate").textContent=new Intl.DateTimeFormat("ca-ES",{dateStyle:"medium",timeZone:"Europe/Madrid"}).format(d);$("dateText").textContent=" / "+currentDay;const root=$("animeCards");root.replaceChildren();dailySelection(currentDay).forEach((a,i)=>{const {card}=makeCard(a,i);root.append(card)});const finished=!!profile.dailyRuns[currentDay],active=validRun(profile.active)&&!profile.dailyRuns[profile.active.day];$("playDaily").disabled=finished&&!active;$("playDaily").textContent=active?"Continua el qüestionari →":finished?"Repte completat":"Jugar al qüestionari →";$("dailyStatus").textContent=active?"Tens una partida desada. Continua els mateixos dos qüestionaris.":finished?"✓ Repte diari completat. La pròxima selecció estarà disponible demà a les 00:00.":"Una partida diària: selecciona 2 dels 5 animes."}
function renderSetup(){const root=$("setupCards");root.replaceChildren();dailySelection(currentDay).forEach((a,i)=>{const {card,info}=makeCard(a,i),entry=selection.find(x=>x.animeId===a.id);card.classList.toggle("chosen",!!entry);const choose=element("button","button "+(entry?"primary":"secondary"),entry?"✓ Seleccionat":"Selecciona");choose.type="button";choose.disabled=!entry&&selection.length===2;choose.onclick=()=>{if(entry)selection=selection.filter(x=>x.animeId!==a.id);else if(selection.length<2)selection.push({animeId:a.id,level:"normal"});renderSetup()};info.append(choose);if(entry){const label=element("label","level-label","Dificultat");const select=element("select","level-select");for(const [id,l] of Object.entries(LEVELS)){const opt=element("option","",l.name+" · "+l.count+" preguntes");opt.value=id;select.append(opt)}select.value=entry.level;select.onchange=()=>{entry.level=select.value;updateSetup()};label.append(select);info.append(label)}root.append(card)});updateSetup()}
function updateSetup(){$("selectionCount").textContent=selection.length+"/2 seleccionats";$("setupSummary").textContent=selection.map(s=>BANK.find(a=>a.id===s.animeId).title+" · "+LEVELS[s.level].name).join(" / ");$("startDaily").disabled=selection.length!==2}
function openSetup(){currentDay=dateKey();if(validRun(profile.active)&&!profile.dailyRuns[profile.active.day]){run=profile.active;changeView("quiz");renderQuestion();return}if(profile.dailyRuns[currentDay]){renderHome();return}selection=[];renderSetup();changeView("setup")}
function drawDaily(a,level){const seen=profile.seen[a.id]||[];const qs=drawQuestions(a,level,seen);const candidates=a.questions.filter(q=>q.sound||q.audioFile);if(candidates.length&&!qs.some(q=>q.sound||q.audioFile)){const q=shuffle(candidates)[0],idx=qs.findIndex(x=>x.level===q.level);if(idx>=0)qs[idx]={...q,options:shuffle([q.answer,...q.wrong])}}return shuffle(qs)}
function startDaily(){const today=dateKey();if(today!==currentDay){renderHome();changeView("home");return}if(profile.dailyRuns[today]||validRun(profile.active)||selection.length!==2||new Set(selection.map(s=>s.animeId)).size!==2)return;const allowed=new Set(dailySelection(today).map(a=>a.id));if(selection.some(x=>!allowed.has(x.animeId)||!LEVELS[x.level]))return;run={day:today,partIndex:0,parts:selection.map(s=>{const a=BANK.find(a=>a.id===s.animeId);return {...s,index:0,answers:[],questions:drawDaily(a,s.level)}})};profile.active=run;persist();changeView("quiz");renderQuestion()}
function currentPart(){return run?.parts[run.partIndex]}
function stopAudio(){window.WhiteRoomSounds?.stop();const player=$("audioPlayer");if(player){player.pause();player.removeAttribute("src");player.load()}}
function renderQuestion(){const p=currentPart();if(!p)return;stopAudio();const a=BANK.find(x=>x.id===p.animeId),l=LEVELS[p.level],q=p.questions[p.index],answer=p.answers[p.index];const total=run.parts.reduce((n,x)=>n+x.questions.length,0),answered=run.parts.reduce((n,x)=>n+x.answers.length,0);
$("quizAnime").textContent=a.title;$("quizMode").textContent="QÜESTIONARI "+(run.partIndex+1)+"/2 · "+l.name;$("questionNumber").textContent="PREGUNTA "+String(p.index+1).padStart(2,"0")+" / "+String(l.count).padStart(2,"0");$("liveCorrect").textContent=answered+"/"+total+" respostes registrades";$("progressBar").style.width=(answered/total*100)+"%";$("questionLevel").textContent=q.sound||q.audioFile?"REPTE SONOR":LEVEL_NAMES[q.level];$("questionText").textContent=q.q;$("targetText").textContent=l.min+" de "+l.count+" encerts";questionArtwork(a);$("audioPanel").classList.toggle("hidden",!(q.sound||q.audioFile));$("audioTranscript").textContent=q.soundDescription||"Pista sonora sense transcripció.";$("audioTranscript").classList.add("hidden");$("playAudio").disabled=!(q.audioFile||window.WhiteRoomSounds?.available());$("playAudio").textContent="▶ Escoltar el so";$("audioStatus").textContent="";$("showTranscript").textContent="Pista alternativa";
const reward=$("quizReward");reward.replaceChildren();for(const [label,value] of [["Si superes el qüestionari","+"+l.gain+" PTS"],["Si no el superes","−"+l.loss+" PTS"]]){const r=element("div","reward-row");r.append(element("span","muted",label),element("strong","",value));reward.append(r)}
const root=$("answerOptions");root.replaceChildren();q.options.forEach((text,i)=>{const btn=element("button","answer");btn.type="button";btn.append(element("span","answer-letter","ABCD"[i]),element("span","",text));btn.disabled=!!answer;if(answer&&answer.choice===text)btn.classList.add("selected-answer");btn.onclick=()=>chooseAnswer(text);root.append(btn)});
$("feedback").className="muted";$("feedback").textContent=answer?"Resposta desada. El resultat es mostrarà al final.":"";$("nextQuestion").disabled=!answer;$("nextQuestion").textContent=p.index===l.count-1?(run.partIndex===0?"Segon qüestionari →":"Veure resultats →"):"Següent →";$("questionHint").textContent=answer?"Resposta confirmada.":"Selecciona una resposta.";$("questionDots").replaceChildren();for(let i=0;i<l.count;i++)$("questionDots").append(element("span","q-dot "+(p.answers[i]?"answered":i===p.index?"current":""),p.answers[i]?"•":String(i+1)))}
function chooseAnswer(choice){const p=currentPart();if(!p||p.answers[p.index])return;const q=p.questions[p.index];if(!q.options.includes(choice))return;p.answers[p.index]={choice};const old=profile.seen[p.animeId]||[];profile.seen[p.animeId]=[...old.filter(x=>x!==q.id),q.id];const a=BANK.find(x=>x.id===p.animeId);if(profile.seen[p.animeId].length>=a.questions.length)profile.seen[p.animeId]=[q.id];profile.active=run;persist();renderQuestion()}
function finishRun(){if(!validRun(run)||run.parts.some(p=>p.answers.length!==p.questions.length)||profile.dailyRuns[run.day])return;const before=profile.points,parts=run.parts.map(p=>{const l=LEVELS[p.level],correct=p.answers.reduce((n,x,i)=>n+Number(x.choice===p.questions[i].answer),0),won=correct>=l.min;return {p,correct,won,total:l.count,delta:won?l.gain:-l.loss}});let delta=0;for(const x of parts){delta+=x.delta;profile.played++;profile.wins+=Number(x.won);profile.correct+=x.correct;profile.answered+=x.total;const m=profile.mastery[x.p.animeId]||{played:0,correct:0,total:0,wins:0};m.played++;m.correct+=x.correct;m.total+=x.total;m.wins+=Number(x.won);profile.mastery[x.p.animeId]=m;profile.history.unshift({animeId:x.p.animeId,level:x.p.level,day:run.day,correct:x.correct,total:x.total,won:x.won,delta:x.delta})}profile.points=Math.max(0,before+delta);profile.history=profile.history.slice(0,100);profile.dailyRuns[run.day]={parts:parts.map(x=>({animeId:x.p.animeId,level:x.p.level,correct:x.correct,total:x.total,won:x.won,delta:x.delta})),delta:profile.points-before};lastRun={run,parts,before,after:profile.points};profile.active=null;run=null;persist();renderHome();renderResult(lastRun)}
function renderResult(result){const {run:r,parts,before,after}=result;const won=parts.filter(x=>x.won).length,correct=parts.reduce((n,x)=>n+x.correct,0),total=parts.reduce((n,x)=>n+x.total,0),delta=after-before;$("resultMark").textContent=won===2?"◇":"○";$("resultTitle").textContent=won===2?"Repte diari superat":won===1?"Un qüestionari superat":"Repte completat";$("resultSubtitle").textContent=won+"/2 qüestionaris superats · "+(total-correct)+" errors";$("resultScore").textContent=correct+"/"+total;$("resultPoints").textContent=(delta>0?"+":"")+delta;$("resultPoints").className=delta>0?"correct-text":delta<0?"wrong-text":"";$("resultTotal").textContent=after;$("resultLock").textContent="REPTE DIARI COMPLETAT · "+r.day;
const summary=$("quizBreakdown"),review=$("reviewList");summary.replaceChildren();review.replaceChildren();for(const x of parts){const a=BANK.find(z=>z.id===x.p.animeId),card=element("article","panel breakdown-card");card.append(element("h3","",a.title),element("p","muted",LEVELS[x.p.level].name+" · "+x.correct+"/"+x.total+" encerts"),element("strong",x.won?"correct-text":"wrong-text",(x.delta>0?"+":"")+x.delta+" PTS · "+(x.won?"Superat":"No superat")));summary.append(card);review.append(element("h3","review-anime",a.title));x.p.questions.forEach((q,i)=>{const answer=x.p.answers[i],ok=answer.choice===q.answer,box=element("article","review-item");box.append(element("strong",ok?"correct-text":"wrong-text",(ok?"✓ ":"× ")+(i+1)+". "+q.q));if(q.soundDescription)box.append(element("p","","So: "+q.soundDescription));box.append(element("p","","La teva resposta: "+answer.choice),element("p","","Resposta correcta: "+q.answer),element("p","explanation","Explicació: "+q.explanation));review.append(box)})}changeView("result")}
function goHome(){stopAudio();if(run){profile.active=run;persist();run=null}renderHome();changeView("home")}
function renderStats(){const metrics=$("profileMetrics");metrics.replaceChildren();for(const [k,v,sub] of [["PUNTS",profile.points,"total"],["SUPERATS",profile.wins,"reptes puntuables"],["PARTIDES",profile.played,"reptes puntuables"],["PRECISIÓ",accuracy(),"encerts"]]){const d=element("div");d.append(element("small","",k),element("strong","",String(v)),element("span","",sub));metrics.append(d)}const ranks=[{min:0,name:"Aprenent"},{min:250,name:"Explorador"},{min:700,name:"Especialista"},{min:1500,name:"Mestre"},{min:3000,name:"Arxiver"}];let idx=0;for(let i=0;i<ranks.length;i++)if(profile.points>=ranks[i].min)idx=i;const rank=ranks[idx],next=ranks[idx+1];$("rankTitle").textContent=rank.name;$("rankBar").style.width=(next?Math.max(0,Math.min(100,(profile.points-rank.min)/(next.min-rank.min)*100)):100)+"%";$("rankNext").textContent=next?(next.min-profile.points)+" punts fins a "+next.name:"Rang màxim assolit";const mastery=$("masteryList");mastery.replaceChildren();for(const [id,m] of Object.entries(profile.mastery).sort((a,b)=>b[1].wins-a[1].wins)){const a=BANK.find(x=>x.id===id);if(!a)continue;const row=element("div","mastery-item"),t=element("div");t.append(element("strong","",a.title),element("small","",m.played+" reptes · "+m.wins+" superats"));row.append(t,element("strong","",Math.round(m.correct/Math.max(1,m.total)*100)+"%"));mastery.append(row)}if(!mastery.children.length)mastery.append(element("p","muted","Encara no has completat cap repte puntuable."));const history=$("historyList");history.replaceChildren();for(const x of profile.history.slice(0,12)){const a=BANK.find(z=>z.id===x.animeId);if(!a||!LEVELS[x.level])continue;const row=element("div","history-item"),t=element("div");t.append(element("strong","",a.title),element("small","",x.day+" · "+LEVELS[x.level].name+" · "+x.correct+"/"+x.total));row.append(t,element("strong",x.delta>0?"correct-text":x.delta<0?"wrong-text":"",(x.delta>0?"+":"")+x.delta+" PTS"));history.append(row)}if(!history.children.length)history.append(element("p","muted","Sense historial encara."));changeView("stats")}
function showRules(){const r=$("rulesTable");r.replaceChildren();for(const l of Object.values(LEVELS)){const row=element("div");row.append(element("strong","",l.name),element("span","",l.min+"/"+l.count+" · +"+l.gain+" / −"+l.loss));r.append(row)}$("rulesDialog").showModal()}

$("nextQuestion").onclick=()=>{const p=currentPart();if(!p||!p.answers[p.index])return;if(p.index<p.questions.length-1){p.index++;profile.active=run;persist();renderQuestion()}else if(run.partIndex===0){run.partIndex=1;profile.active=run;persist();renderQuestion()}else finishRun()};
$("playAudio").onclick=async()=>{
  const p=currentPart(),q=p?.questions[p.index];
  if(!q||!(q.sound||q.audioFile))return;
  stopAudio();
  $("audioStatus").textContent="Reproduint el so…";
  try{
    if(q.audioFile){const player=$("audioPlayer");player.src=q.audioFile;await player.play();player.onended=()=>{$("audioStatus").textContent="Pots tornar a escoltar-lo."};}
    else await window.WhiteRoomSounds.play(q.sound,()=>{$("audioStatus").textContent="Pots tornar a escoltar-lo."});
  }catch{$("audioStatus").textContent="No s’ha pogut reproduir el so. Pots utilitzar la pista alternativa."}
};
$("showTranscript").onclick=()=>{$("audioTranscript").classList.toggle("hidden");$("showTranscript").textContent=$("audioTranscript").classList.contains("hidden")?"Pista alternativa":"Amaga la pista"};
$("playDaily").onclick=openSetup;$("startDaily").onclick=startDaily;$("cancelSetup").onclick=goHome;$("leaveQuiz").onclick=goHome;$("navHome").onclick=goHome;$("brand").onclick=e=>{e.preventDefault();goHome()};$("navStats").onclick=()=>{if(run){profile.active=run;persist();run=null}stopAudio();renderStats()};$("statsHome").onclick=goHome;$("resultHome").onclick=goHome;$("rulesBtn").onclick=showRules;$("footerRules").onclick=showRules;
renderHome();setInterval(()=>{if(dateKey()!==currentDay){renderHome();if(!$("setup").classList.contains("hidden")){selection=[];renderSetup()}}},30000);
