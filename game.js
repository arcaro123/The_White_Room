
"use strict";
const BANK=window.WHITE_ROOM_BANK;
const $=id=>document.getElementById(id);
const LEVELS={easy:{name:"Fàcil",count:6,min:4,gain:60,loss:20,mix:[5,1,0]},normal:{name:"Normal",count:8,min:6,gain:120,loss:40,mix:[1,5,2]},expert:{name:"Difícil",count:10,min:8,gain:200,loss:70,mix:[0,5,5]}};
const LEVEL_NAMES={1:"Fàcil",2:"Normal",3:"Difícil"};
const KEY="white-room-quiz-v1";
function load(){try{return JSON.parse(localStorage.getItem(KEY)||"{}")}catch{return {}}}
const initial=load();
let profile={points:Math.max(0,Number(initial.points)||0),wins:Number(initial.wins)||0,played:Number(initial.played)||0,correct:Number(initial.correct)||0,answered:Number(initial.answered)||0,results:initial.results||{},history:Array.isArray(initial.history)?initial.history:[],seen:initial.seen||{},mastery:initial.mastery||{},dailyRuns:initial.dailyRuns||{},active:initial.active?.parts?initial.active:null};
function persist(){try{localStorage.setItem(KEY,JSON.stringify(profile))}catch{}}
function dateKey(d=new Date()){const parts=new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Madrid",year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(d);return ["year","month","day"].map(k=>parts.find(p=>p.type===k).value).join("-")}
function dayNumber(key){return Math.floor(Date.parse(key+"T00:00:00Z")/86400000)}
function dailySelection(key,bank=BANK){const offset=((dayNumber(key)*7)%bank.length+bank.length)%bank.length;return Array.from({length:Math.min(5,bank.length)},(_,i)=>bank[(offset+i)%bank.length])}
function shuffle(items,random=Math.random){const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function drawQuestions(anime,level,seen,random=Math.random){
 const chosen=[],used=new Set(seen||[]);let people=0,context=0;
 LEVELS[level].mix.forEach((count,i)=>{
 const pool=anime.questions.filter(q=>q.level===i+1),ranked=[...shuffle(pool.filter(q=>!used.has(q.id)),random),...shuffle(pool.filter(q=>used.has(q.id)),random)];
 for(let j=0;j<count&&ranked.length;j++){
 const want=people>=context?"context":"personatge";
 const prefer=ranked.findIndex(q=>want==="personatge"?q.type==="personatge":q.type!=="personatge");
 const q=ranked.splice(prefer<0?0:prefer,1)[0];chosen.push(q);if(q.type==="personatge")people++;else context++;
 }
 });return shuffle(chosen,random).map(q=>({...q,options:shuffle([q.answer,...q.wrong],random)}))
}
function element(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}

function validRun(r){return !!r&&Array.isArray(r.parts)&&r.parts.length===2&&new Set(r.parts.map(p=>p.animeId)).size===2&&Number.isInteger(r.partIndex)&&r.partIndex>=0&&r.partIndex<2&&r.parts.every(p=>BANK.some(a=>a.id===p.animeId)&&LEVELS[p.level]&&Array.isArray(p.questions)&&p.questions.length===LEVELS[p.level].count&&Array.isArray(p.answers)&&p.answers.length<=p.questions.length&&Number.isInteger(p.index)&&p.index>=0&&p.index<p.questions.length)}
function playableText(q){return !!q&&typeof q.q==="string"&&!!q.q.trim()&&!q.audio&&!q.sound&&!q.audioFile&&!/escolta|aquest so|aquest efecte|aquest àudio|aquesta pista sonora/i.test(q.q)&&typeof q.answer==="string"&&Array.isArray(q.wrong)&&q.wrong.length===3&&new Set([q.answer,...q.wrong]).size===4}
function migrateLegacySound(){
 if(!validRun(profile.active))return;let changed=false;
 for(const p of profile.active.parts){
 const a=BANK.find(x=>x.id===p.animeId),used=new Set(p.questions.map(q=>q.id));
 p.questions=p.questions.map((q,i)=>{
 if(playableText(q))return q;
 if(p.answers[i])return q;
 const updated=a.questions.find(x=>x.id===q.id&&playableText(x));
 const next=updated||a.questions.find(x=>x.level===q.level&&playableText(x)&&!used.has(x.id))||a.questions.find(x=>playableText(x)&&!used.has(x.id));
 if(!next)return q;used.add(next.id);changed=true;return {...next,options:shuffle([next.answer,...next.wrong])};
 });
 }if(changed)persist();
}
migrateLegacySound();
let currentDay=dateKey(),selection=[],run=null,lastRun=null;
function changeView(id){const profileView=id==="stats";const view=profileView?"home":id;for(const v of document.querySelectorAll(".view"))v.classList.toggle("hidden",v.id!==view);$("navHome").classList.toggle("active",!profileView);$("navStats").classList.toggle("active",profileView);if(profileView){$("stats").hidden=false;$("stats").scrollIntoView({behavior:"smooth",block:"start"})}else window.scrollTo({top:0,behavior:"instant"})}
function accuracy(){return profile.answered?Math.round(profile.correct/profile.answered*100)+"%":"—"}
function updateHeader(){$("headerPoints").textContent=profile.points.toLocaleString("ca");$("homePoints").textContent=profile.points.toLocaleString("ca");$("homeWins").textContent=profile.wins;$("homeAccuracy").textContent=accuracy();$("homeDaily").textContent=profile.dailyRuns[currentDay]?"2/2":validRun(profile.active)&&profile.active.day===currentDay?profile.active.partIndex+"/2":"0/2"}
const COVERS={"one-piece":["https://image.tmdb.org/t/p/w500/y7IozUi2dwICMl8aGvLxjTmJDYZ.jpg","TMDB"],"naruto":["https://static.wikia.nocookie.net/dubbing9585/images/e/eb/Naruto_%28logo_2%29.png/revision/latest?cb=20220828192533","Dubbing Wiki"],"mha":["https://image.tmdb.org/t/p/original/1u4HqgEKOmjXM8ENGtlrF4yXIwp.jpg","TMDB"],"classroom":["https://image.tmdb.org/t/p/w1280/4g8ffrVcIwMRjIDQscq9bQKGRX5.jpg","TMDB"],"pokemon":["https://m.media-amazon.com/images/S/pv-target-images/267e7596674dc1ddd65c4d83e193568afed3e9f1cfb2dd3502113f2809ea9bcc.jpg","Prime Video · imatge"],"dbsuper":["https://fr.dragon-ball-official.com/assets/img/about/img_anime_05.jpg","Dragon Ball Official"],"drstone":["https://images.justwatch.com/poster/279109212/s718/season-1.jpg","JustWatch"],"mob":["https://animeanime.jp/imgs/ogp_f/81765.jpg","Anime! Anime!"],"frieren":["https://ogre.natalie.mu/media/news/comic/2023/0823/frieren_kv0823.jpg?impolicy=pp","Comic Natalie"],"shippuden":["https://www.awn.com/sites/default/files/styles/original/public/image/attached/1026310-narutoshippuden-anime-keyvisual-withlogoandcopy-sm.jpg?itok=WDQI0bhM","Animation World Network"],"hxh":["https://bilder.fernsehserien.de/epg/39b/39b19cabca7dba49711776b3b7d1c3f5be82668e_b.jpg","Fernsehserien"],"black-clover":["https://image.tmdb.org/t/p/original/xoqmJpO3jGxEldDCItXuGj2MVTV.jpg","TMDB"],"sao":["https://m.media-amazon.com/images/M/MV5BZTJkYzY5NmYtZTdjNy00NTc1LTgwNGQtNTJlMmRjNWRlNTBlXkEyXkFqcGc%40._V1_.jpg","IMDb · imatge"]};
const SCENES={"investigation":{"url":"https://m.media-amazon.com/images/M/MV5BMmRiYTRiNmYtNjRhMC00ZGIxLWIyYTYtNmM2ZGJjZjY5MWFjXkEyXkFqcGc%40._V1_.jpg","source":"IMDb · fotograma"},"water7":{"url":"https://genk.mediacdn.vn/2017/20984f3e2cc2f08d7f96bce46737a6d7c8bc6f20hq-1510905419226.jpg","source":"GameK · fotograma"},"konoha":{"url":"https://miro.medium.com/v2/1%2AfZB1StLcJD7yA2hI7pLP8w.jpeg","source":"Medium · fotograma"},"ishigami":{"url":"https://vignette.wikia.nocookie.net/dr-stone/images/f/f5/Wioska_Ishigami_Anime.png/revision/latest?cb=20190815095841&path-prefix=pl","source":"Dr. Stone Wiki · fotograma"}};
const catalogImages=new Map(),imageChecks=new Map(),aniImages=new Map();let aniRequest=null;
function anilistArt(){if(!aniRequest)aniRequest=(async()=>{try{const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),6500);try{const r=await fetch("https://graphql.anilist.co",{method:"POST",headers:{"Content-Type":"application/json","Accept":"application/json"},body:JSON.stringify({query:"query($ids:[Int]){Page(page:1,perPage:50){media(idMal_in:$ids,type:ANIME,isAdult:false){idMal bannerImage coverImage{extraLarge large}}}}",variables:{ids:BANK.map(a=>a.mal).filter(Number.isInteger)}}),signal:ctrl.signal});if(!r.ok)return;const data=await r.json();for(const x of data.data?.Page?.media||[]){const valid=u=>typeof u==="string"&&u.startsWith("https://s4.anilist.co/");const cover=x.coverImage?.extraLarge||x.coverImage?.large;aniImages.set(x.idMal,{cover:valid(cover)?{url:cover,source:"AniList · portada"}:null,banner:valid(x.bannerImage)?{url:x.bannerImage,source:"AniList · panoràmica"}:null})}}finally{clearTimeout(timer)}}catch{}})();return aniRequest}
function contextualScene(a,q){
 if(!q)return null;
 const curated=window.WHITE_ROOM_QUESTION_IMAGES?.[q.id];
 if(curated?.source&&curated?.url&&/^(https:\/\/|assets\/images\/questions\/)/.test(curated.url))return curated;
 if(a.id==="death-note"&&q.id==="death-note-8")return SCENES.investigation;
 return null;
}
const characterCache=new Map();
function nameKey(s){return String(s||"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().replace(/[^a-z0-9]+/g," ").trim()}
async function characterArt(a,q){
 if(!q?.subject||!Number.isInteger(a.mal))return null;
 const name=nameKey(q.subject);
 if(!name||[q.answer,...(q.wrong||[])].some(x=>nameKey(x)===name))return null;
 if(!characterCache.has(a.mal)){
 const task=(async()=>{try{const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),6000);try{const r=await fetch("https://api.jikan.moe/v4/anime/"+a.mal+"/characters",{signal:ctrl.signal});if(!r.ok)return [];const json=await r.json();return Array.isArray(json.data)?json.data:[]}finally{clearTimeout(timer)}}catch{return []}})();
 characterCache.set(a.mal,task);task.then(x=>{if(!x.length)characterCache.delete(a.mal)});
 }
 const rows=await characterCache.get(a.mal);
 const matches=rows.filter(x=>{const n=nameKey(x.character?.name),parts=n.split(" ");return n===name||parts.slice().sort().join(" ")===name.split(" ").sort().join(" ")||(name.split(" ").length===1&&parts.includes(name))});
 if(matches.length!==1)return null;
 const i=matches[0].character?.images,url=i?.webp?.image_url||i?.jpg?.image_url;
 return typeof url==="string"&&url.startsWith("https://cdn.myanimelist.net/")&&!/questionmark|no[_-]?image|placeholder/i.test(url)?{url,source:"MyAnimeList / Jikan · personatge"}:null;
}
function directArt(a){const c=COVERS[a.id];return c?{url:c[0],source:c[1]}:null}
function looksLikePlaceholder(img){
 try{const c=document.createElement("canvas");c.width=c.height=32;const ctx=c.getContext("2d",{willReadFrequently:true});ctx.drawImage(img,0,0,32,32);const a=ctx.getImageData(0,0,32,32).data;let count=0,gray=0,light=0,dark=0,sum=0,sq=0;
 for(let i=0;i<a.length;i+=4){if(a[i+3]<32)continue;const r=a[i],g=a[i+1],b=a[i+2],v=(r+g+b)/3;count++;if(Math.max(r,g,b)-Math.min(r,g,b)<9)gray++;if(v>180)light++;if(v<100)dark++;sum+=v;sq+=v*v}
 return !count||sq/count-(sum/count)**2<20||gray/count>.97&&light/count>.83&&dark/count<.015;
 }catch{return false}
}
function loadImage(url){
 if(!url||/placeholder|questionmark|no[_-]?image|image-not-found|default-image/i.test(url))return Promise.resolve(false);if(imageChecks.has(url))return imageChecks.get(url);
 const p=new Promise(resolve=>{
 const img=new Image();let done=false;const finish=ok=>{if(done)return;done=true;clearTimeout(timer);img.onload=img.onerror=null;resolve(ok)};
 const timer=setTimeout(()=>finish(false),4500);img.referrerPolicy="no-referrer";img.onload=()=>finish(img.naturalWidth>80&&img.naturalHeight>80&&!looksLikePlaceholder(img));img.onerror=()=>finish(false);img.src=url;
 });imageChecks.set(url,p);p.then(ok=>{if(!ok)imageChecks.delete(url)});return p;
}
async function catalogArt(a){
 if(catalogImages.has(a.id))return catalogImages.get(a.id);
 const task=(async()=>{try{const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),5000);
 try{const r=await fetch("https://api.jikan.moe/v4/anime/"+a.mal,{signal:ctrl.signal});if(!r.ok)return null;const {data}=await r.json();if(data?.mal_id!==a.mal)return null;const url=data.images?.webp?.large_image_url||data.images?.jpg?.large_image_url;return typeof url==="string"&&url.startsWith("https://cdn.myanimelist.net/")?{url,source:"Jikan / MyAnimeList"}:null}finally{clearTimeout(timer)}}catch{return null}})();
 catalogImages.set(a.id,task);task.then(x=>{if(!x)catalogImages.delete(a.id)});return task;
}
async function resolveImage(a,q){
 const contextual=contextualScene(a,q),cover=directArt(a);
 if(contextual&&await loadImage(contextual.url))return contextual;
 if(q){const specific=await characterArt(a,q);return specific&&await loadImage(specific.url)?specific:null}
 await anilistArt();const ani=aniImages.get(a.mal);for(const candidate of (q?[ani?.banner,ani?.cover,cover]:[ani?.cover,cover,ani?.banner]))if(candidate&&await loadImage(candidate.url))return candidate;
 const data=await catalogArt(a);return data&&await loadImage(data.url)?data:null;
}
function artwork(a,cls="anime-art",q=null){
 const host=element("div",cls),img=element("img","anime-image");host.style.setProperty("--art-color",a.color);img.alt="";img.referrerPolicy="no-referrer";img.decoding="async";img.hidden=true;host.append(img);
 if(q)host.hidden=true;else{const label=element("div","art-title",a.title);host.append(label);img.onload=()=>{img.hidden=false;label.hidden=true;host.classList.add("has-art")}}
 resolveImage(a,q).then(data=>{if(!data)return;img.onerror=()=>{img.hidden=true;if(q)host.hidden=true};if(q)img.onload=()=>{img.hidden=false;host.hidden=false;host.classList.add("has-art")};img.src=data.url}).catch(()=>{});
 return host;
}
let visualToken=0;
function questionArtwork(a,q){
 const token=++visualToken,host=$("questionImage").parentElement,img=$("questionImage"),back=$("questionBackdrop"),fallback=$("questionArtFallback"),caption=$("imageCaption");
 host.hidden=true;host.style.backgroundImage="none";img.hidden=true;back.hidden=true;fallback.hidden=true;
 resolveImage(a,q).then(data=>{if(token!==visualToken||!data)return;
 const show=()=>{if(token!==visualToken)return;host.hidden=false;img.hidden=false;caption.textContent=a.title+" · "+data.source;back.src=data.url;back.hidden=false};
 img.onload=show;img.onerror=()=>{if(token===visualToken)host.hidden=true};img.src=data.url;if(img.complete&&img.naturalWidth)show();
 }).catch(()=>{});
}
function renderHeroArt(){
 const root=$("heroCollage");root.replaceChildren();
 for(const a of dailySelection(currentDay)){const tile=artwork(a,"hero-tile");root.append(tile)}
 $("heroProgress").textContent=$("homeDaily").textContent.replace("/"," / ");
}
function makeCard(a,i){const card=element("div","anime-card");card.style.setProperty("--tile",a.color);const art=artwork(a);art.append(element("span","anime-index","0"+(i+1)+" / ARENA"));const info=element("div","anime-info");info.append(element("span","tag",a.genre+" · "+a.year),element("h3","",a.title),element("p","",a.questions.length+" preguntes · 3 nivells"));card.append(art,info);return {card,info}}
function renderHome(){currentDay=dateKey();updateHeader();renderHeroArt();const d=new Date(currentDay+"T12:00:00Z");$("dailyDate").textContent=new Intl.DateTimeFormat("ca-ES",{dateStyle:"medium",timeZone:"Europe/Madrid"}).format(d);$("dateText").textContent=" / "+currentDay;const root=$("animeCards");root.replaceChildren();dailySelection(currentDay).forEach((a,i)=>{const {card}=makeCard(a,i);root.append(card)});const finished=!!profile.dailyRuns[currentDay],active=validRun(profile.active)&&!profile.dailyRuns[profile.active.day];$("playDaily").disabled=finished&&!active;$("playDaily").textContent=active?"Continua el qüestionari →":finished?"Repte completat":"Jugar al qüestionari →";$("dailyStatus").textContent=active?"Tens una partida desada. Continua els mateixos dos qüestionaris.":finished?"✓ Repte diari completat. La pròxima selecció estarà disponible demà a les 00:00.":"Una partida diària: selecciona 2 dels 5 animes."}
function renderSetup(){const root=$("setupCards");root.replaceChildren();dailySelection(currentDay).forEach((a,i)=>{const {card,info}=makeCard(a,i),entry=selection.find(x=>x.animeId===a.id);card.classList.toggle("chosen",!!entry);const choose=element("button","button "+(entry?"primary":"secondary"),entry?"✓ Seleccionat":"Selecciona");choose.type="button";choose.disabled=!entry&&selection.length===2;choose.onclick=()=>{if(entry)selection=selection.filter(x=>x.animeId!==a.id);else if(selection.length<2)selection.push({animeId:a.id,level:"normal"});renderSetup()};info.append(choose);if(entry){const label=element("label","level-label","Dificultat");const select=element("select","level-select");for(const [id,l] of Object.entries(LEVELS)){const opt=element("option","",l.name+" · "+l.count+" preguntes");opt.value=id;select.append(opt)}select.value=entry.level;select.onchange=()=>{entry.level=select.value;updateSetup()};label.append(select);info.append(label)}root.append(card)});updateSetup()}
function updateSetup(){const slots=$("selectionSlots");slots.replaceChildren();for(let i=0;i<2;i++){const s=selection[i],slot=element("div","selection-slot");slot.append(element("span","slot-number","0"+(i+1)));if(s){const a=BANK.find(x=>x.id===s.animeId);slot.append(artwork(a,"slot-art"));const label=element("div","slot-copy");label.append(element("strong","",a.title),element("small","",LEVELS[s.level].name+" · "+LEVELS[s.level].count+" preguntes"));slot.append(label)}else slot.append(element("strong","muted","Escull un anime"));slots.append(slot)}$("selectionCount").textContent=selection.length+"/2 seleccionats";$("setupSummary").textContent=selection.map(s=>BANK.find(a=>a.id===s.animeId).title+" · "+LEVELS[s.level].name).join(" / ");$("startDaily").disabled=selection.length!==2}
function openSetup(){migrateLegacySound();currentDay=dateKey();if(validRun(profile.active)&&!profile.dailyRuns[profile.active.day]){run=profile.active;changeView("quiz");renderQuestion();return}if(profile.dailyRuns[currentDay]){renderHome();return}selection=[];renderSetup();changeView("setup")}
function drawDaily(a,level){const seen=profile.seen[a.id]||[];return drawQuestions({...a,questions:a.questions.filter(playableText)},level,seen)}
function startDaily(){const today=dateKey();if(today!==currentDay){renderHome();changeView("home");return}if(profile.dailyRuns[today]||validRun(profile.active)||selection.length!==2||new Set(selection.map(s=>s.animeId)).size!==2)return;const allowed=new Set(dailySelection(today).map(a=>a.id));if(selection.some(x=>!allowed.has(x.animeId)||!LEVELS[x.level]))return;run={day:today,partIndex:0,parts:selection.map(s=>{const a=BANK.find(a=>a.id===s.animeId);return {...s,index:0,answers:[],questions:drawDaily(a,s.level)}})};profile.active=run;persist();changeView("quiz");renderQuestion()}
function currentPart(){return run?.parts[run.partIndex]}
function stopAudio(){window.WhiteRoomSounds?.stop();const player=$("audioPlayer");if(player){player.pause();player.removeAttribute("src");player.load()}}
function renderQuestion(){const p=currentPart();if(!p)return;stopAudio();const a=BANK.find(x=>x.id===p.animeId),l=LEVELS[p.level],q=p.questions[p.index],answer=p.answers[p.index];const total=run.parts.reduce((n,x)=>n+x.questions.length,0),answered=run.parts.reduce((n,x)=>n+x.answers.length,0);
$("quizAnime").textContent=a.title;$("quizMode").textContent="QÜESTIONARI "+(run.partIndex+1)+"/2 · "+l.name;$("questionNumber").textContent="PREGUNTA "+String(p.index+1).padStart(2,"0")+" / "+String(l.count).padStart(2,"0");$("liveCorrect").textContent=answered+"/"+total+" respostes registrades";$("progressBar").style.width=(answered/total*100)+"%";$("questionLevel").textContent=q.audioFile?"REPTE SONOR":LEVEL_NAMES[q.level];$("questionText").textContent=q.q;$("targetText").textContent=l.min+" de "+l.count+" encerts";questionArtwork(a,q);$("audioPanel").classList.toggle("hidden",!(q.audioFile));$("audioTranscript").textContent=q.soundDescription||"Pista sonora sense transcripció.";$("audioTranscript").classList.add("hidden");$("playAudio").disabled=!(q.audioFile&&window.WhiteRoomSounds?.available());$("playAudio").textContent="▶ Escoltar el so";$("audioStatus").textContent="";$("showTranscript").textContent="Pista alternativa";
const reward=$("quizReward");reward.replaceChildren();for(const [label,value] of [["Si superes el qüestionari","+"+l.gain+" PTS"],["Si no el superes","−"+l.loss+" PTS"]]){const r=element("div","reward-row");r.append(element("span","muted",label),element("strong","",value));reward.append(r)}
const root=$("answerOptions");root.replaceChildren();q.options.forEach((text,i)=>{const btn=element("button","answer");btn.type="button";btn.append(element("span","answer-letter","ABCD"[i]),element("span","",text));btn.disabled=false;btn.setAttribute("aria-pressed",String(answer?.choice===text));if(answer&&answer.choice===text)btn.classList.add("selected-answer");btn.onclick=()=>chooseAnswer(text);root.append(btn)});
$("feedback").className="muted";$("feedback").textContent=answer?"Resposta desada. El resultat es mostrarà al final.":"";$("previousQuestion").disabled=run.partIndex===0&&p.index===0;$("nextQuestion").disabled=!answer;$("nextQuestion").textContent=p.index===l.count-1?(run.partIndex===0?"Segon qüestionari →":"Entregar i veure resultats →"):"Següent →";$("questionHint").textContent=answer?"Pots modificar la resposta abans d’entregar.":"Selecciona una resposta.";$("questionDots").replaceChildren();for(let i=0;i<l.count;i++)$("questionDots").append(element("span","q-dot "+(p.answers[i]?"answered":i===p.index?"current":""),p.answers[i]?"•":String(i+1)))}
function chooseAnswer(choice){const p=currentPart();if(!p)return;const q=p.questions[p.index];if(!q.options.includes(choice))return;p.answers[p.index]={choice};const old=profile.seen[p.animeId]||[];profile.seen[p.animeId]=[...old.filter(x=>x!==q.id),q.id];const a=BANK.find(x=>x.id===p.animeId);if(profile.seen[p.animeId].length>=a.questions.length)profile.seen[p.animeId]=[q.id];profile.active=run;persist();renderQuestion()}
function finishRun(){if(!validRun(run)||run.parts.some(p=>p.answers.length!==p.questions.length)||profile.dailyRuns[run.day])return;const before=profile.points,parts=run.parts.map(p=>{const l=LEVELS[p.level],correct=p.answers.reduce((n,x,i)=>n+Number(x.choice===p.questions[i].answer),0),won=correct>=l.min;return {p,correct,won,total:l.count,delta:won?l.gain:-l.loss}});let delta=0;for(const x of parts){delta+=x.delta;profile.played++;profile.wins+=Number(x.won);profile.correct+=x.correct;profile.answered+=x.total;const m=profile.mastery[x.p.animeId]||{played:0,correct:0,total:0,wins:0};m.played++;m.correct+=x.correct;m.total+=x.total;m.wins+=Number(x.won);profile.mastery[x.p.animeId]=m;profile.history.unshift({animeId:x.p.animeId,level:x.p.level,day:run.day,correct:x.correct,total:x.total,won:x.won,delta:x.delta})}profile.points=Math.max(0,before+delta);profile.history=profile.history.slice(0,100);profile.dailyRuns[run.day]={parts:parts.map(x=>({animeId:x.p.animeId,level:x.p.level,correct:x.correct,total:x.total,won:x.won,delta:x.delta})),delta:profile.points-before};lastRun={run,parts,before,after:profile.points};profile.active=null;run=null;persist();renderHome();renderResult(lastRun)}
function renderResult(result){const {run:r,parts,before,after}=result;const won=parts.filter(x=>x.won).length,correct=parts.reduce((n,x)=>n+x.correct,0),total=parts.reduce((n,x)=>n+x.total,0),delta=after-before;$("resultMark").textContent=won===2?"◇":"○";$("resultTitle").textContent=won===2?"Repte diari superat":won===1?"Un qüestionari superat":"Repte completat";$("resultSubtitle").textContent=won+"/2 qüestionaris superats · "+(total-correct)+" errors";$("resultScore").textContent=correct+"/"+total;$("resultPoints").textContent=(delta>0?"+":"")+delta;$("resultPoints").className=delta>0?"correct-text":delta<0?"wrong-text":"";$("resultTotal").textContent=after;$("resultLock").textContent="REPTE DIARI COMPLETAT · "+r.day;
const summary=$("quizBreakdown"),review=$("reviewList");summary.replaceChildren();review.replaceChildren();for(const x of parts){const a=BANK.find(z=>z.id===x.p.animeId),card=element("article","panel breakdown-card");card.append(element("h3","",a.title),element("p","muted",LEVELS[x.p.level].name+" · "+x.correct+"/"+x.total+" encerts"),element("strong",x.won?"correct-text":"wrong-text",(x.delta>0?"+":"")+x.delta+" PTS · "+(x.won?"Superat":"No superat")));summary.append(card);review.append(element("h3","review-anime",a.title));x.p.questions.forEach((q,i)=>{const answer=x.p.answers[i],ok=answer.choice===q.answer,box=element("article","review-item");box.append(element("strong",ok?"correct-text":"wrong-text",(ok?"✓ ":"× ")+(i+1)+". "+q.q));if(q.arc)box.append(element("p","","Saga / arc: "+q.arc));if(q.soundDescription)box.append(element("p","","So: "+q.soundDescription));box.append(element("p","","La teva resposta: "+answer.choice),element("p","","Resposta correcta: "+q.answer),element("p","explanation","Explicació: "+q.explanation));review.append(box)})}changeView("result")}
function goHome(){stopAudio();if(run){profile.active=run;persist();run=null}renderHome();changeView("home")}
function renderStats(){const metrics=$("profileMetrics");metrics.replaceChildren();for(const [k,v,sub] of [["PUNTS",profile.points,"total"],["SUPERATS",profile.wins,"reptes puntuables"],["PARTIDES",profile.played,"reptes puntuables"],["PRECISIÓ",accuracy(),"encerts"]]){const d=element("div");d.append(element("small","",k),element("strong","",String(v)),element("span","",sub));metrics.append(d)}const ranks=[{min:0,name:"Aprenent"},{min:250,name:"Explorador"},{min:700,name:"Especialista"},{min:1500,name:"Mestre"},{min:3000,name:"Arxiver"}];let idx=0;for(let i=0;i<ranks.length;i++)if(profile.points>=ranks[i].min)idx=i;const rank=ranks[idx],next=ranks[idx+1];$("rankTitle").textContent=rank.name;$("rankBar").style.width=(next?Math.max(0,Math.min(100,(profile.points-rank.min)/(next.min-rank.min)*100)):100)+"%";$("rankNext").textContent=next?(next.min-profile.points)+" punts fins a "+next.name:"Rang màxim assolit";const mastery=$("masteryList");mastery.replaceChildren();for(const [id,m] of Object.entries(profile.mastery).sort((a,b)=>b[1].wins-a[1].wins)){const a=BANK.find(x=>x.id===id);if(!a)continue;const row=element("div","mastery-item"),t=element("div");t.append(element("strong","",a.title),element("small","",m.played+" reptes · "+m.wins+" superats"));row.append(t,element("strong","",Math.round(m.correct/Math.max(1,m.total)*100)+"%"));mastery.append(row)}if(!mastery.children.length)mastery.append(element("p","muted","Encara no has completat cap repte puntuable."));const history=$("historyList");history.replaceChildren();for(const x of profile.history.slice(0,12)){const a=BANK.find(z=>z.id===x.animeId);if(!a||!LEVELS[x.level])continue;const row=element("div","history-item"),t=element("div");t.append(element("strong","",a.title),element("small","",x.day+" · "+LEVELS[x.level].name+" · "+x.correct+"/"+x.total));row.append(t,element("strong",x.delta>0?"correct-text":x.delta<0?"wrong-text":"",(x.delta>0?"+":"")+x.delta+" PTS"));history.append(row)}if(!history.children.length)history.append(element("p","muted","Sense historial encara."));changeView("stats")}
function showRules(){const r=$("rulesTable");r.replaceChildren();for(const l of Object.values(LEVELS)){const row=element("div");row.append(element("strong","",l.name),element("span","",l.min+"/"+l.count+" · +"+l.gain+" / −"+l.loss));r.append(row)}$("rulesDialog").showModal()}

$("previousQuestion").onclick=()=>{const p=currentPart();if(!p)return;if(p.index>0)p.index--;else if(run.partIndex>0){run.partIndex--;const prev=currentPart();prev.index=prev.questions.length-1}else return;profile.active=run;persist();renderQuestion()};
$("nextQuestion").onclick=()=>{const p=currentPart();if(!p||!p.answers[p.index])return;if(p.index<p.questions.length-1){p.index++;profile.active=run;persist();renderQuestion()}else if(run.partIndex===0){run.partIndex=1;currentPart().index=0;profile.active=run;persist();renderQuestion()}else if(run.parts.every(x=>x.questions.every((_,i)=>x.answers[i])) )askSubmit("Entregar els dos qüestionaris?",()=>{if(run&&run.parts.every(x=>x.questions.every((_,i)=>x.answers[i])))finishRun()})};
$("playAudio").onclick=async()=>{
  const p=currentPart(),q=p?.questions[p.index];
  if(!q||!(q.audioFile))return;
  stopAudio();
  $("audioStatus").textContent="Reproduint el so…";
  try{
    await window.WhiteRoomSounds.play(q.audioFile,()=>{$("audioStatus").textContent="Pots tornar a escoltar-lo."});
  }catch{$("audioStatus").textContent="No s’ha pogut reproduir el so. Pots utilitzar la pista alternativa."}
};
$("showTranscript").onclick=()=>{$("audioTranscript").classList.toggle("hidden");$("showTranscript").textContent=$("audioTranscript").classList.contains("hidden")?"Pista alternativa":"Amaga la pista"};
$("playDaily").onclick=openSetup;$("startDaily").onclick=startDaily;$("cancelSetup").onclick=goHome;$("leaveQuiz").onclick=goHome;$("navHome").onclick=goHome;$("brand").onclick=e=>{e.preventDefault();goHome()};$("navStats").onclick=()=>{if(run){profile.active=run;persist();run=null}stopAudio();renderStats()};$("statsHome").onclick=()=>{$("stats").hidden=true;$("navStats").classList.remove("active");$("navHome").classList.add("active")};$("resultHome").onclick=goHome;$("rulesBtn").onclick=showRules;$("footerRules").onclick=showRules;
renderHome();setInterval(()=>{if(dateKey()!==currentDay){renderHome();if(!$("setup").classList.contains("hidden")){selection=[];renderSetup()}}},30000);

function askSubmit(title,action){const dialog=$("submitDialog");$("submitTitle").textContent=title;$("submitAccept").onclick=()=>{dialog.close();action()};$("submitCancel").onclick=()=>dialog.close();dialog.showModal()}
