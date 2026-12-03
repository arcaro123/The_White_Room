
"use strict";
(function(){
const F=window.WHITE_ROOM_PIRATES;
const FLAG_FILES={"Barret de Palla":"Straw Hat Pirates' Jolly Roger.png","Pirates de Barbablanca":"Whitebeard Pirates' Jolly Roger.png","Pirates de Barbanegra":"Blackbeard Pirates' Jolly Roger.png","Pirates de Buggy":"Buggy Pirates' Jolly Roger.png","Pirates de Shanks":"Red Hair Pirates' Original Jolly Roger.png","Pirates del Cor":"Heart Pirates' Jolly Roger.png","Pirates Donquixote":"Donquixote Pirates' Jolly Roger.png","Pirates de Big Mom":"Big Mom Pirates' Jolly Roger.png","Pirates d'Alvida":"Alvida Pirates' Jolly Roger.png","Pirates de Kid":"Kid Pirates another Jolly Roger.png","Pirates del Gat Negre":"Black Cat Pirates' Jolly Roger.png","Barto Club":"Barto Club Jolly Roger.png","Pirates de Foxy":"Foxy Pirates' Former Jolly Roger.png","Pirates del Sol":"Sun Pirates' Jolly Roger.png","Pirates de Krieg":"Krieg Pirates' Jolly Roger.png"};
const FLAG_DIRECT={"Pirates d'Alvida":"https://opwiki.org/images/Alvida-Flagge.png"};
const flagCache=new Map();
async function flagSources(answer){
 const file=FLAG_FILES[answer];if(!file)return [];
 const urls=[];
 try{const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),4500);try{
 const query=new URLSearchParams({action:"query",titles:"File:"+file,prop:"imageinfo",iiprop:"url|mime",format:"json",origin:"*"});
 const r=await fetch("https://onepiece.fandom.com/api.php?"+query,{signal:ctrl.signal});if(r.ok){const j=await r.json();const item=Object.values(j.query?.pages||{}).find(p=>!p.missing)?.imageinfo?.[0];if(item?.mime?.startsWith("image/")&&typeof item.url==="string"&&item.url.startsWith("https://static.wikia.nocookie.net/"))urls.push(item.url)}
 }finally{clearTimeout(timer)}}catch{}
 if(FLAG_DIRECT[answer])urls.push(FLAG_DIRECT[answer]);
 urls.push("https://onepiece.fandom.com/wiki/Special:FilePath/"+encodeURIComponent(file.replaceAll(" ","_")));
 return [...new Set(urls)];
}
function validateFlag(url){
 return new Promise(resolve=>{const img=new Image();let done=false;const finish=ok=>{if(done)return;done=true;clearTimeout(timer);img.onload=img.onerror=null;resolve(ok?url:null)};const timer=setTimeout(()=>finish(false),4500);
 img.crossOrigin="anonymous";img.referrerPolicy="no-referrer";
 img.onload=()=>{try{const canvas=document.createElement("canvas");canvas.width=canvas.height=32;const ctx=canvas.getContext("2d");ctx.drawImage(img,0,0,32,32);ctx.getImageData(0,0,1,1);finish(img.naturalWidth>=60&&img.naturalHeight>=60&&!looksLikePlaceholder(img))}catch{finish(false)}};img.onerror=()=>finish(false);img.src=url;
 });
}
async function resolveFlag(answer){
 if(flagCache.has(answer))return flagCache.get(answer);
 const task=(async()=>{for(const url of await flagSources(answer)){const ok=await validateFlag(url);if(ok)return ok}return null})();
 flagCache.set(answer,task);task.then(x=>{if(!x)flagCache.delete(answer)});return task
}
function flagVisual(q){
 const panel=element("div","flag-visual"),status=element("p","muted","Carregant i comprovant la bandera…"),img=element("img","flag-image");img.alt="Bandera del repte";img.hidden=true;img.crossOrigin="anonymous";img.referrerPolicy="no-referrer";panel.append(img,status);
 function fallback(){img.hidden=true;status.hidden=false;status.textContent="Pista alternativa: "+q.clue;}
 resolveFlag(q.answer).then(url=>{if(!url){fallback();return}img.onload=()=>{if(looksLikePlaceholder(img)){fallback();return}img.hidden=false;status.hidden=true};img.onerror=fallback;img.src=url}).catch(fallback);return panel
}
const AUDIO=window.WHITE_ROOM_ARCADE_AUDIO||{};
const CLIPS=window.WHITE_ROOM_THEME_CLIPS||[];
const VIDEO={"themes":[["opening","C0BG3B7aksU","Frieren","lulu.","TOHO animation",2],["opening","YEKboKtPx-w","My Hero Academia","Tagatame","TOHO animation",2],["opening","Bw-5Lka7gPE","Mob Psycho 100","99","Crunchyroll",1],["opening","sC0fttPh-As","Pokémon","Pokémon Theme (multilingüe)","The Official Pokémon YouTube channel",1],["opening","umqzznKblJ0","Mob Psycho 100","1","Crunchyroll",3],["opening","5ALFVv_tdYw","My Hero Academia","THE REVO","TOHO animation",3],["ending","FY4Bx2qtkRM","Frieren","The Story of Us","TOHO animation",3],["ending","K0v0lTbZnvM","My Hero Academia","I","TOHO animation",2],["ending","HSUljcXSdvI","Mob Psycho 100","Refrain Boy","Crunchyroll",2],["ending","7pmd0kt3FOs","Frieren","Anytime Anywhere","TOHO animation",1],["ending","4p_OmTMlZXw","Mob Psycho 100","Memosepia","Crunchyroll",3],["ending","1yRn2N9BwRY","One Piece","Dear Sunrise","ONE PIECE Official YouTube Channel",1],["opening","iqsnJJK8GA4","Frieren","Haru","TOHO animation",3],["opening","4evV8Fr5A8U","Black Clover","Opening 10","Crunchyroll FR",2]],"sound":[{"videoId":"HdnQVKlmX1c","source":"Toei Animation","variants":[["Quin instrument toca el músic del fragment?","Violí","Piano","Flauta","Trompeta","Brook toca el violí en aquesta escena."],["Quin membre dels Barret de Palla interpreta música en aquesta escena?","Brook","Franky","Jinbe","Usopp","Brook és el músic de la tripulació."],["Quin animal és destinatari de la música de l’escena?","Laboon","Karoo","Chouchou","Hattori","La música està vinculada a la balena Laboon."]]},{"videoId":"Pq1zfIXvlLs","source":"PokemonOficialES","variants":[["Quin instrument musical caracteritza el rival de l’escena?","Guitarra","Violí","Piano","Flauta","Jimmy és un guitarrista de rock."],["Quina companya d’Ash es fa passar per ell en aquesta escena?","Serena","Dawn","Misty","Iris","Serena es disfressa d’Ash quan ell està malalt."],["Com es diu el guitarrista que apareix en aquest clip?","Jimmy","Gary","Brock","Clemont","Jimmy és el guitarrista que es presenta al repte."]]}],"scene":[{"videoId":"0o3bpziP6Po","source":"Crunchyroll","variants":[["Quin personatge prepara el menjar de l’escena?","Sanji","Zoro","Nami","Usopp","El menjar l’ha preparat Sanji."],["Qui espera el menjar de Sanji?","Luffy","Brook","Chopper","Franky","Luffy espera que Sanji li prepari menjar."],["A quin arc correspon aquesta escena de l’episodi 825?","Whole Cake Island","Dressrosa","Water 7","Wano","L’episodi 825 forma part de Whole Cake Island."]]},{"videoId":"HdnQVKlmX1c","source":"Toei Animation","variants":[["Quin personatge és el músic protagonista?","Brook","Luffy","Sanji","Franky","Brook protagonitza aquest record musical."],["Quin animal està associat al record musical?","Laboon","Karoo","Chouchou","Zunesha","Laboon és la balena vinculada a Brook."],["A quin arc pertany l’episodi 379?","Thriller Bark","Alabasta","Egghead","Dressrosa","L’episodi 379 correspon a Thriller Bark."]]},{"videoId":"jLivdpRo5tM","source":"Crunchyroll Dubs","variants":[["Quin pirata és protagonista del moment de la rialla?","Gol D. Roger","Shanks","Rayleigh","Buggy","El clip mostra un moment de Roger i la seva tripulació."],["Quin nom rep l’illa final en aquesta escena?","Laugh Tale","Zou","Jaya","Skypiea","Roger anomena l’illa final Laugh Tale."],["A quin arc de televisió pertany l’episodi 968?","Wano","East Blue","Water 7","Dressrosa","L’episodi 968 forma part dels records de l’arc de Wano."]]}],"laugh":[{"videoId":"jLivdpRo5tM","source":"Crunchyroll Dubs","variants":[["De quin personatge és la rialla protagonista del fragment?","Gol D. Roger","Luffy","Sanji","Chopper","La rialla és de Gol D. Roger a l’episodi 968."],["Qui riu en aquest moment?","Gol D. Roger","Silvers Rayleigh","Kozuki Oden","Shanks","És el record de Roger arribant a l’illa final."],["Identifica el pirata que protagonitza la rialla.","Gol D. Roger","Edward Newgate","Scopper Gaban","Silvers Rayleigh","La rialla de Roger és el centre d’aquest fragment de l’episodi 968."]]}]};
const L={easy:{name:"Fàcil",count:4,pairs:4,target:3},normal:{name:"Normal",count:5,pairs:6,target:4},expert:{name:"Difícil",count:6,pairs:8,target:5}};
const M={
memory:{name:"Memory Match",description:"Troba les parelles d’anime: 8, 12 o 16 cartes.",icon:"▦",image:"naruto",color:"#a2e8b3"},
opening:{name:"Themes Challenge",description:"Escolta openings i endings, practica amb vídeos oficials o respon trivia musical.",icon:"♫",image:"mha",color:"#79d9ff",audio:true},
sound:{name:"Sound Lab",description:"Identifica sons originals dels animes.",icon:"♪",image:"drstone",color:"#c8a9ff",audio:true},
fruits:{name:"Devil Fruit Master",description:"Relaciona fruites del diable i els seus usuaris.",icon:"◉",image:"one-piece",color:"#f6c171",daily:true},
flags:{name:"Jolly Roger",description:"Identifica la tripulació observant la seva bandera.",icon:"⚑",image:"one-piece",color:"#f6c171",daily:true},
ships:{name:"Fleet Master",description:"Relaciona els vaixells i les tripulacions.",icon:"⚓",image:"one-piece",color:"#78d6f5",daily:true},
places:{name:"Grand Line Explorer",description:"Identifica illes, regnes i escenaris de l’anime.",icon:"◇",image:"one-piece",color:"#a2e8b3",daily:true},
laugh:{name:"Pirate Laugh",description:"Reconeix el personatge per la seva rialla original.",icon:"♫",image:"one-piece",color:"#c8a9ff",daily:true,audio:true},
scene:{name:"Scene Echo",description:"Identifica l’escena a partir del seu àudio original.",icon:"♪",image:"one-piece",color:"#79d9ff",daily:true,audio:true}
};
const STORE="white-room-arcade-v2";
let db={records:{},days:{}};try{const s=JSON.parse(localStorage.getItem(STORE)||"null");if(s&&s.records&&s.days)db=s}catch{}
function save(){try{localStorage.setItem(STORE,JSON.stringify(db))}catch{}}
let round=null,mem=null,mode=null,level="normal",epoch=0,theme="mixed",launching=false,themeFormat="trivia";
const THEMES={mixed:"Openings + endings",opening:"Només openings",ending:"Només endings"};
function triviaPool(l,t=theme){
 return videoPool("opening",l,t).map(q=>({...q,song:q.explanation.split(" és un tema de ")[0]})).filter(q=>q.song&&!q.song.toLocaleLowerCase().includes(q.answer.toLocaleLowerCase())).map(q=>({...q,themeTrivia:true,q:"A quin anime pertany el tema musical «"+q.song+"»?",reviewVideoId:q.videoId,videoId:null}));
}
function themeTrivia(m,l,t=theme){
 const pool=shuffle(triviaPool(l,t)),n=Math.min(pool.length,L[l].count);
 if(t==="mixed"&&n>=2){const o=pool.find(q=>q.kind==="opening"),e=pool.find(q=>q.kind==="ending");if(o&&e)return shuffle([o,e,...pool.filter(q=>q!==o&&q!==e).slice(0,n-2)])}
 return pool.slice(0,n)
}
function needsSound(q,m){return m.audio&&!q.themeTrivia}
const day=()=>dateKey();
function recordKey(m,l,t=theme){return m+"|"+l+(m==="opening"?"|"+t:"") }
function dailyKey(m,d=day()){return d+"|"+m}
function current(m){return db.days[dailyKey(m)]}
function audioPool(m,l,t=theme){
 const tier={easy:1,normal:2,expert:3}[l];
 const items=m==="opening"?[...(AUDIO.opening||[]).map(q=>({...q,kind:"opening"})),...(AUDIO.ending||[]).map(q=>({...q,kind:"ending"}))]:(AUDIO[m]||[]);
 const seen=new Set();
 return items.filter(q=>{
 if(q.level!==tier||q.audioAuthorized!==true||typeof q.source!=="string"||!q.source.trim()||typeof q.license!=="string"||!q.license.trim()||!window.WhiteRoomSounds?.eligible(q)||!Array.isArray(q.wrong)||q.wrong.length!==3||new Set([q.answer,...q.wrong]).size!==4||typeof q.q!=="string"||!q.q.trim()||typeof q.explanation!=="string"||!q.explanation.trim()||!q.answer||q.wrong.some(x=>typeof x!=="string"||!x.trim())||seen.has(q.audioFile))return false;
 if(m==="opening"&&((t!=="mixed"&&q.kind!==t)||!BANK.some(a=>a.title===q.answer)||!q.wrong.every(x=>BANK.some(a=>a.title===x))))return false;
 seen.add(q.audioFile);return true;
 });
}
function localReady(m,l,t=theme){return !!window.WhiteRoomSounds?.available()&&audioPool(m,l,t).length>=L[l].count}
function videoPool(m,l,t=theme){
 const tier={easy:0,normal:1,expert:2}[l];
 if(m==="opening"){
 const candidates=(VIDEO.themes||[]).filter(x=>Array.isArray(x)&&/^[A-Za-z0-9_-]{11}$/.test(x[1])&&(t==="mixed"||x[0]===t)&&x[5]===tier+1&&BANK.some(a=>a.title===x[2]));
 const groups={"Frieren":["Black Clover","Fullmetal Alchemist","Mushoku Tensei","Sword Art Online"],"My Hero Academia":["Black Clover","Naruto Shippuden","Hunter × Hunter","Mob Psycho 100"],"Mob Psycho 100":["My Hero Academia","Charlotte","Dr. STONE","Black Clover"],"Pokémon":["One Piece","Dragon Ball","Naruto","Hunter × Hunter"],"One Piece":["Hunter × Hunter","Dragon Ball","Naruto","Black Clover"],"Black Clover":["Naruto Shippuden","My Hero Academia","Fullmetal Alchemist","Hunter × Hunter"]};
 const broad=["One Piece","Naruto","Pokémon","Dragon Ball","Dr. STONE","Frieren","Mob Psycho 100","My Hero Academia","Black Clover","Charlotte","Fullmetal Alchemist","Hunter × Hunter"];
 return candidates.map(([kind,videoId,answer,title,source])=>{
 const names=broad.filter(x=>x!==answer&&BANK.some(a=>a.title===x));
 const close=(groups[answer]||[]).filter(x=>x!==answer&&BANK.some(a=>a.title===x));
 const preferred=tier===0?names:tier===1?[...new Set([...close,...names.filter(x=>!close.includes(x)).slice(0,3)])]:close;const wrong=[...shuffle(preferred),...shuffle(names.filter(x=>!preferred.includes(x)))].slice(0,3);
 return {kind,videoId,source,q:"A quin anime pertany aquest tema?",answer,wrong,options:shuffle([answer,...wrong]),explanation:title+" és un tema de "+answer+".",level:tier+1};
 });
 }
 return (VIDEO[m]||[]).filter(x=>/^[A-Za-z0-9_-]{11}$/.test(x.videoId)&&Array.isArray(x.variants?.[tier])&&x.variants[tier].length===6).map(x=>{
 const [q,answer,...rest]=x.variants[tier],wrong=rest.slice(0,3);
 return {videoId:x.videoId,source:x.source,q,answer,wrong,options:shuffle([answer,...wrong]),explanation:rest[3],level:tier+1};
 });
}
function clipPool(l,t=theme){
 const tier={easy:1,normal:2,expert:3}[l],seen=new Set();
 return CLIPS.filter(q=>{
 if(q.level!==tier||!["opening","ending"].includes(q.kind)||(t!=="mixed"&&q.kind!==t)||!window.WhiteRoomClips?.eligible(q)||!q.source?.trim()||!q.license?.trim()||!q.explanation?.trim()||!BANK.some(a=>a.title===q.answer)||!Array.isArray(q.wrong)||q.wrong.length!==3||!q.wrong.every(x=>BANK.some(a=>a.title===x))||new Set([q.answer,...q.wrong]).size!==4||seen.has(q.clipFile))return false;
 seen.add(q.clipFile);return true;
 });
}
function clipReady(l,t=theme){return clipPool(l,t).length>=L[l].count}
function ready(m,l,t=theme){return !M[m].audio||localReady(m,l,t)||videoPool(m,l,t).length>0||(m==="opening"&&clipReady(l,t))}
function videoRound(m,l,t=theme){
 const pool=shuffle(videoPool(m,l,t)),n=Math.min(pool.length,L[l].count);
 if(m==="opening"&&t==="mixed"&&n>=2){const o=pool.find(q=>q.kind==="opening"),e=pool.find(q=>q.kind==="ending");if(o&&e)return shuffle([o,e,...pool.filter(q=>q!==o&&q!==e).slice(0,n-2)])}
 return pool.slice(0,n);
}
function targetFor(n){return Math.ceil(n*.75)}
function videoAttempt(){return !!round?.questions?.some(q=>q.videoId||q.themeTrivia)}
function actualCount(m,l){return M[m].audio&&!localReady(m,l)?Math.min(L[l].count,videoPool(m,l).length):L[l].count}

function modeReady(m){return m==="opening"?Object.keys(THEMES).some(t=>Object.keys(L).some(l=>ready(m,l,t))):Object.keys(L).some(l=>ready(m,l))}
function makeAudioRound(id,l,t=theme){
 const pool=shuffle(audioPool(id,l,t)),count=L[l].count;
 let chosen=pool.slice(0,count);
 if(id==="opening"&&t==="mixed"&&pool.some(q=>q.kind==="opening")&&pool.some(q=>q.kind==="ending")){
 const first=pool.find(q=>q.kind==="opening"),second=pool.find(q=>q.kind==="ending");
 chosen=shuffle([first,second,...pool.filter(q=>q!==first&&q!==second).slice(0,count-2)]);
 }
 return chosen.map(q=>({...q,options:shuffle([q.answer,...q.wrong])}));
}
function stop(){epoch++;window.WhiteRoomClips?.stop();stopOfficialPlayer();window.WhiteRoomSounds?.stop();$("arcadeVisual").replaceChildren();round=null;mem=null}
function nav(id,pirate=false){changeView(id);$("navHome").classList.remove("active");$("navStats").classList.remove("active");$("navArcade").classList.toggle("active",!pirate);$("navPirates").classList.toggle("active",pirate)}
function best(m,l){const v=db.records[recordKey(m,l)];return v===undefined?"Sense rècord":m==="memory"?v+" intents":v+"/"+L[l].count+" encerts"}
function cards(root,pirate){root.replaceChildren();for(const [id,m] of Object.entries(M)){if(!!m.daily!==pirate)continue;const a=BANK.find(x=>x.id===m.image);const btn=element("button","mode-card");btn.type="button";btn.style.setProperty("--mode",m.color);btn.append(artwork(a,"mode-art"));const body=element("div","mode-copy");body.append(element("span","mode-icon",m.icon),element("span","eyebrow",m.daily?"REPTE DIARI":"ARCADE"),element("h3","",m.name),element("p","",m.description));const d=m.daily?current(id):null;const locked=!modeReady(id);const status=locked?"Sense fragments disponibles":d?.done?"Completat avui":d?.run?"Partida desada":m.audio?(id==="opening"?"Vídeo, trivia o escolta a cegues":"Pràctica amb vídeo oficial"):"3 dificultats";const foot=element("div","mode-foot");foot.append(element("small","",status),element("strong","",locked?"Veure requisits":d?.done?"Demà":d?.run?"Continua →":"Juga →"));btn.disabled=!!d?.done;btn.onclick=()=>chooseMode(id);body.append(foot);btn.append(body);root.append(btn)}}
function refresh(){cards($("homeModes"),false);cards($("pirateModes"),true);const available=Object.keys(M).filter(k=>M[k].daily&&modeReady(k));const done=available.filter(k=>current(k)?.done).length;$("pirateProgress").textContent=done+"/"+available.length+" reptes disponibles completats avui"}
function open(pirate=false){stop();goHome();refresh();$("navHome").classList.remove("active");$("navArcade").classList.toggle("active",!pirate);$("navPirates").classList.toggle("active",pirate);$(pirate?"pirateCategory":"arcadeCategory").scrollIntoView({behavior:"smooth",block:"start"})}
function chooseMode(id){const m=M[id];if(!m||launching)return;if(m.daily&&current(id)?.done){refresh();return}if(m.daily&&current(id)?.run){start(id,current(id).run.level);return}mode=id;theme="mixed";themeFormat="clip";$("themeFormat").value=themeFormat;$("themeFormatSelector").hidden=id!=="opening";$("modeTitle").textContent=m.name;$("modeDescription").textContent=m.description;
 const select=$("themeSelector");select.hidden=id!=="opening";$("themeChoice").value=theme;
 $("modeStatus").textContent=id==="opening"?themeHelp():m.audio?"Pràctica amb vídeo oficial; el títol pot donar pistes.":"";
 renderModeLevels(id);$("arcadeDifficulty").showModal();
}
function themeHelp(){return themeFormat==="clip"?"Repte amb vídeo local de cinc segons: sense miniatura, títol ni controls d’avançament. Només s’activa amb clips autoritzats.":themeFormat==="video"?"Pràctica amb vídeo original de YouTube: es mostra la miniatura i el títol, que poden revelar la resposta. Sense rècord.":themeFormat==="blind"?"Escolta només cinc segons, sense vídeo ni títols. Necessita fragments autoritzats.":"Trivia de noms: no reprodueix música durant les preguntes. Els enllaços originals apareixen al final."}
function themeCount(key){return themeFormat==="clip"||themeFormat==="blind"?L[key].count:Math.min(L[key].count,(themeFormat==="trivia"?triviaPool(key):videoPool("opening",key)).length)}
function renderModeLevels(id){
 const m=M[id],root=$("modeLevels");root.replaceChildren();if(id==="opening")$("modeStatus").textContent=themeHelp();
 for(const [key,l] of Object.entries(L)){
 const card=element("div","difficulty-card");
 card.append(element("h3","",l.name),element("p","muted",id==="memory"?l.pairs+" parelles · "+(2*l.pairs)+" cartes":(id==="opening"?themeCount(key):actualCount(id,key))+" preguntes · "+targetFor(id==="opening"?themeCount(key):actualCount(id,key))+" encerts per superar"));
 const b=element("button","button primary full","Juga · "+best(id,key));b.type="button";b.disabled=id==="opening"?(themeFormat==="clip"?!clipReady(key):themeFormat==="blind"?!localReady(id,key):themeCount(key)===0):!ready(id,key);
 if(id==="opening"){const n=themeFormat==="clip"?clipPool(key).length:themeFormat==="blind"?audioPool(id,key).length:themeFormat==="video"?videoPool(id,key).length:triviaPool(key).length;card.append(element("p","muted",themeFormat==="clip"||themeFormat==="blind"?n+" fragments autoritzats · "+l.count+" necessaris":n+(themeFormat==="video"?" vídeos oficials · títol visible":" temes · vídeo disponible després d’entregar")));b.textContent=b.disabled?(themeFormat==="clip"?"Falten vídeos autoritzats":themeFormat==="blind"?"Falten àudios autoritzats":"Sense temes"):themeFormat==="clip"?"Juga amb clips de 5 s →":themeFormat==="blind"?"Escolta a cegues →":themeFormat==="video"?"Practica amb vídeo →":"Juga a trivia →"}else if(m.audio){const n=videoPool(id,key).length;card.append(element("p","muted",localReady(id,key)?"Àudios locals disponibles":n+" vídeos oficials · pràctica sense rècord"));if(b.disabled)b.textContent="Sense fragments";else b.textContent=localReady(id,key)?"Juga a cegues →":"Practica amb vídeo →";}
 b.onclick=async()=>{if(m.audio){await startAudio(id,key)}else{$("arcadeDifficulty").close();start(id,key)}};
 card.append(b);root.append(card);
 }
}
$("themeChoice").onchange=()=>{theme=$("themeChoice").value;renderModeLevels("opening")};
$("themeFormat").onchange=()=>{themeFormat=$("themeFormat").value;renderModeLevels("opening")};
async function startClipRound(l){
 const t=theme,token=epoch;if(!clipReady(l,t))return;launching=true;
 for(const btn of $("modeLevels").querySelectorAll("button"))btn.disabled=true;
 $("modeStatus").textContent="Comprovant els vídeos locals…";
 let message="";
 try{
 const pool=shuffle(clipPool(l,t)),valid=[];
 for(const q of pool){
 if(token!==epoch||!$("arcadeDifficulty").open||themeFormat!=="clip"||theme!==t)return;
 try{await window.WhiteRoomClips.prepare(q);valid.push(q)}catch{}
 if(valid.length>=L[l].count&&(t!=="mixed"||!pool.some(x=>x.kind==="opening")||!pool.some(x=>x.kind==="ending")||new Set(valid.map(x=>x.kind)).size===2))break;
 }
 if(token!==epoch||!$("arcadeDifficulty").open||themeFormat!=="clip"||theme!==t)return;
 if(valid.length<L[l].count){message="No hi ha prou clips reproduïbles de cinc segons.";return}
 let picked=valid.slice(0,L[l].count);
 if(t==="mixed"){const o=valid.find(q=>q.kind==="opening"),e=valid.find(q=>q.kind==="ending");if(o&&e)picked=shuffle([o,e,...valid.filter(q=>q!==o&&q!==e).slice(0,L[l].count-2)])}
 $("arcadeDifficulty").close();start("opening",l,picked.map(q=>({...q,q:"A quin anime pertany aquest tema?",options:shuffle([q.answer,...q.wrong])})),t);
 }finally{launching=false;if($("arcadeDifficulty").open){renderModeLevels("opening");if(message)$("modeStatus").textContent=message}}
}
async function startAudio(id,l){
 if(launching||!ready(id,l))return;
 if(id==="opening"&&themeFormat==="clip"){await startClipRound(l);return}
 if(id==="opening"&&themeFormat==="trivia"){const picked=themeTrivia(id,l);if(!picked.length)return;$("arcadeDifficulty").close();start(id,l,picked,theme);return}
 if(id==="opening"&&themeFormat==="video"){const picked=videoRound(id,l,theme);if(!picked.length)return;$("arcadeDifficulty").close();start(id,l,picked,theme);return}
 if(id==="opening"&&!localReady(id,l))return;
 if(!localReady(id,l)){const picked=videoRound(id,l,theme);if(!picked.length)return;$("arcadeDifficulty").close();start(id,l,picked,theme);return}
 const t=theme,d=day(),m=M[id];launching=true;const token=epoch;
 $("modeStatus").textContent="Comprovant els fragments…";
 for(const btn of $("modeLevels").querySelectorAll("button"))btn.disabled=true;
 try{
 const pool=audioPool(id,l,t),valid=[];
 // Verify media before creating a daily attempt. Invalid entries are excluded.
 for(const q of shuffle(pool)){
 if(token!==epoch||!$("arcadeDifficulty").open)return;
 try{await window.WhiteRoomSounds.prepare(q.audioFile,id==="opening"?5:null);valid.push(q)}catch{}
 if(valid.length>=L[l].count&&!(id==="opening"&&t==="mixed"&&pool.some(x=>x.kind==="opening")&&pool.some(x=>x.kind==="ending")&&new Set(valid.map(x=>x.kind)).size<2))break;
 }
 if(token!==epoch||!$("arcadeDifficulty").open)return;
 if(valid.length<L[l].count){$("modeStatus").textContent="No hi ha prou fitxers reproduïbles. No s’ha consumit cap intent.";return}
 let picked=valid.slice(0,L[l].count);
 if(id==="opening"&&t==="mixed"&&new Set(valid.map(x=>x.kind)).size===2){const o=valid.find(x=>x.kind==="opening"),e=valid.find(x=>x.kind==="ending");picked=shuffle([o,e,...valid.filter(x=>x!==o&&x!==e).slice(0,L[l].count-2)])}
 if(m.daily&&d!==day()){$("modeStatus").textContent="El dia ha canviat. Torna a seleccionar el repte.";return}
 $("arcadeDifficulty").close();start(id,l,picked.map(q=>({...q,options:shuffle([q.answer,...q.wrong])})),t);
 }catch{$("modeStatus").textContent="No s’ha pogut preparar l’àudio. Torna-ho a provar."}
 finally{launching=false;if($("arcadeDifficulty").open)renderModeLevels(id)}
}
function sampleOptions(answer,others){return shuffle([answer,...shuffle([...new Set(others.filter(x=>x!==answer))]).slice(0,3)])}
function makeRound(id,l,random=Math.random){
 const target=L[l].count,tier={easy:1,normal:2,expert:3}[l];
 if(M[id]?.audio)return makeAudioRound(id,l);
 // Normal and hard prefer their own tier, then use adjacent levels if needed.
 const all=F[id];if(!all)return [];
 const pool=[...shuffle(all.filter(x=>x[0]===tier),random),...shuffle(all.filter(x=>x[0]!==tier),random).sort((a,b)=>Math.abs(a[0]-tier)-Math.abs(b[0]-tier)||a[0]-b[0])];
 return pool.slice(0,target).map((row,i)=>{
 const [rank,x,y]=row;let q,answer,options,explanation;
 if(id==="fruits"){const reverse=l==="expert"||(l==="normal"&&i%2===1);answer=reverse?y:x;q=reverse?"Quina fruita té "+x+"?":"Qui té la fruita "+y+"?";options=sampleOptions(answer,all.filter(z=>l==="easy"?z[0]===1:z[0]===tier).map(z=>z[reverse?2:1]));explanation=x+" és l’usuari de la "+y+"."}
 else if(id==="ships"){const reverse=l==="expert"&&all.filter(z=>z[2]===y).length===1;answer=reverse?x:y;q=reverse?"Quin vaixell pertany a "+y+"?":"A qui pertany el vaixell "+x+"?";const column=reverse?1:2;options=sampleOptions(answer,[...all.filter(z=>z[0]===rank),...all.filter(z=>z[0]!==rank)].slice(0,Math.max(6,all.filter(z=>z[0]===rank).length)).map(z=>z[column]));explanation=x+" està associat a "+y+"."}
 else if(id==="flags"){answer=y;q="Quina tripulació té aquesta bandera?";options=sampleOptions(answer,[...all.filter(z=>z[0]===rank),...all.filter(z=>z[0]!==rank)].slice(0,Math.max(4,all.filter(z=>z[0]===rank).length)).map(z=>z[2]));explanation="La descripció correspon a "+y+".";return {q,answer,options,explanation,clue:x,animeId:"one-piece",level:rank}}
 else{answer=y;q=x;options=sampleOptions(answer,[...all.filter(z=>z[0]===rank),...all.filter(z=>z[0]!==rank)].slice(0,Math.max(5,all.filter(z=>z[0]===rank).length)).map(z=>z[2]));explanation="L’escenari correcte és "+y+"."}
 return {q,answer,options,explanation,animeId:"one-piece",level:rank};
 });
}
function start(id,l,prepared=null,t=theme){if(!M[id]||!L[l]||!ready(id,l,t))return;if(run){profile.active=run;persist();run=null}stopAudio();stop();mode=id;level=l;const m=M[id];if(m.daily&&current(id)?.done){open(true);return}if(id==="memory"){startMemory();return}const saved=m.daily?current(id)?.run:null;if(m.audio&&!saved&&!prepared)return;round=saved||{id,level:l,theme:t,day:day(),questions:prepared||makeRound(id,l),index:0,answers:[]};level=round.level;theme=round.theme||"mixed";if(!round.questions.length||round.questions.length>L[level].count||round.questions.some(q=>q.options.length!==4)){stop();open(!!m.daily);return}saveRound();nav("arcadePlay",!!m.daily);render()}
function saveRound(){if(round&&M[round.id].daily){db.days[dailyKey(round.id,round.day)]={run:round,done:false};save()}}
function render(){if(!round)return;window.WhiteRoomClips?.stop();stopOfficialPlayer();const q=round.questions[round.index],m=M[round.id],l=L[round.level],chosen=round.answers[round.index];$("arcadeModeLabel").textContent=m.name+" · "+l.name+(round.id==="opening"?" · "+THEMES[round.theme||"mixed"]+(q.themeTrivia?" · Trivia":q.videoId?" · Pràctica amb vídeo":q.clipFile?" · Clip de 5 s":" · A cegues"):"");$("arcadeCounter").textContent=(round.index+1)+"/"+round.questions.length;$("arcadeProgress").style.width=(round.answers.length/round.questions.length*100)+"%";$("arcadeKind").textContent=(round.id==="opening"?(q.kind==="ending"?"ENDING":"OPENING"):m.daily?"ONE PIECE":"REPTE SONOR")+" · "+l.name;$("arcadeQuestion").textContent=round.id==="opening"&&!q.themeTrivia?"A quin anime pertany aquest tema?":q.q;$("arcadeTarget").textContent=(videoAttempt()?targetFor(round.questions.length):l.target)+" de "+round.questions.length+" encerts";window.WhiteRoomSounds?.stop();$("arcadeSound").classList.toggle("hidden",!needsSound(q,m));$("arcadeHint").hidden=true;$("arcadeSoundHint").classList.add("hidden");$("arcadeAudioStatus").textContent="";$("arcadeListen").textContent=q.clipFile?"▶ Reprodueix 5 segons":q.videoId?(round.id==="opening"?"▶ Reprodueix 5 segons":"▶ Reprodueix el vídeo"):(round.id==="opening"?"▶ Escolta 5 segons":"▶ Escolta el fragment");$("arcadeMediaNote").textContent=q.clipFile?"Vídeo local autoritzat · sense miniatura ni títol":q.videoId?"Vídeo oficial de YouTube. El volum i la disponibilitat depenen del reproductor.":"Fragments autoritzats · volum normalitzat.";$("arcadeHeard").hidden=true;const visual=$("arcadeVisual");visual.replaceChildren();if(m.audio){visual.hidden=true}else{visual.hidden=false}if(!m.audio&&round.id==="flags"){visual.append(flagVisual(q))}else if(!m.audio)visual.append(artwork(BANK.find(a=>a.id==="one-piece"),"arcade-banner",q));const root=$("arcadeAnswers");root.replaceChildren();q.options.forEach((v,i)=>{const b=element("button","answer");b.type="button";b.append(element("span","answer-letter","ABCD"[i]),element("span","",v));b.disabled=!!(needsSound(q,m)&&!round.heard?.[round.index]);b.setAttribute("aria-pressed",String(chosen===v));if(chosen===v)b.classList.add("selected-answer");b.onclick=()=>{if(!round||(needsSound(q,m)&&!round.heard?.[round.index]))return;round.answers[round.index]=v;saveRound();render()};root.append(b)});$("arcadeFeedback").textContent=chosen?"Resposta desada. La pots modificar fins a entregar.":"Escull una resposta.";$("arcadePrevious").disabled=round.index===0;$("arcadeNext").disabled=!chosen;$("arcadeNext").textContent=round.index===round.questions.length-1?"Entregar i veure resultats →":"Següent →";const dots=$("arcadeDots");dots.replaceChildren();round.questions.forEach((_,i)=>dots.append(element("span","q-dot "+(round.answers[i]?"answered":i===round.index?"current":""),round.answers[i]?"•":String(i+1))))}
function result(title,description,score,bestText,pirate){$("arcadeResultTitle").textContent=title;$("arcadeResultText").textContent=description;$("arcadeScore").textContent=score;$("arcadeBest").textContent=bestText;$("arcadeReplay").hidden=pirate;stop();refresh();nav("arcadeResult",pirate)}
function finish(){if(!round||round.answers.length!==round.questions.length)return;const r=round,l=L[r.level],m=M[r.id],score=r.questions.reduce((n,q,i)=>n+Number(q.answer===r.answers[i]),0),isVideo=videoAttempt(),key=recordKey(r.id,r.level,r.theme||"mixed")+(isVideo?"|video":"");if(!isVideo)db.records[key]=Math.max(db.records[key]||0,score);if(m.daily)db.days[dailyKey(r.id,r.day)]={done:true,level:r.level,score,total:r.questions.length};save();const review=$("arcadeReview");review.replaceChildren(element("h2","","Revisió de respostes"));r.questions.forEach((q,i)=>{const row=element("article","review-item");row.append(element("strong",r.answers[i]===q.answer?"correct-text":"wrong-text",(r.answers[i]===q.answer?"✓ ":"× ")+(i+1)+". "+q.q));if(q.clue)row.append(element("p","",q.clue));if((q.clipFile||q.audioFile||q.videoId||q.reviewVideoId)&&q.source){row.append(element("p","muted","Font: "+q.source));if(q.license)row.append(element("p","muted","Llicència: "+q.license));if(q.videoId||q.reviewVideoId){const link=element("a","official-link", "Veure el tema original a YouTube");link.href="https://www.youtube.com/watch?v="+(q.reviewVideoId||q.videoId);link.target="_blank";link.rel="noopener noreferrer";row.append(link)}}row.append(element("p","","La teva resposta: "+r.answers[i]),element("p","","Resposta correcta: "+q.answer),element("p","explanation",q.explanation));review.append(row)});result(score>=(isVideo?targetFor(r.questions.length):l.target)?"Repte superat":"Partida completada",m.name+" · "+l.name+(m.daily?" · Repte disponible de nou demà.":""),score+"/"+r.questions.length,isVideo?"Pràctica · sense rècord":best(r.id,r.level),!!m.daily)}
function startMemory(){const pairs=L[level].pairs;const a=shuffle(BANK).slice(0,pairs);mem={pairs,count:0,moves:0,first:null,locked:false,cards:shuffle(a.flatMap(x=>[{id:x.id,open:false,matched:false},{id:x.id,open:false,matched:false}]))};$("memoryStatus").textContent="Selecciona dues cartes.";nav("memory");renderMemory()}
function renderMemory(){if(!mem)return;$("memoryCounter").textContent=mem.count+"/"+mem.pairs+" parelles · "+L[level].name;$("memoryMoves").textContent=mem.moves+" intents";const root=$("memoryGrid");root.replaceChildren();mem.cards.forEach((c,i)=>{const b=element("button","memory-card "+(c.matched?"matched":c.open?"flipped":"closed"));b.type="button";b.disabled=c.matched||c.open||mem.locked;if(c.open||c.matched){const a=BANK.find(x=>x.id===c.id);b.append(artwork(a,"memory-art"),element("strong","",a.title));if(c.matched)b.append(element("span","memory-check","✓"))}else b.append(element("span","memory-symbol","✦"),element("small","","WHITE ROOM"));b.setAttribute("aria-label",c.open||c.matched?BANK.find(x=>x.id===c.id).title:"Carta "+(i+1));b.onclick=()=>flip(i);root.append(b)})}
function flip(i){if(!mem||mem.locked||mem.cards[i].open||mem.cards[i].matched)return;const c=mem.cards[i];c.open=true;if(mem.first===null){mem.first=i;renderMemory();return}const first=mem.cards[mem.first];mem.moves++;if(first.id===c.id){first.matched=c.matched=true;mem.count++;mem.first=null;$("memoryStatus").textContent="Parella trobada!";renderMemory();if(mem.count===mem.pairs){const key=recordKey("memory",level),moves=mem.moves;db.records[key]=Math.min(db.records[key]??Infinity,moves);save();$("arcadeReview").replaceChildren();result("Totes les parelles trobades!","Memory Match · "+L[level].name,moves+" intents",best("memory",level),false)}return}mem.locked=true;renderMemory();const token=epoch;setTimeout(()=>{if(token!==epoch||!mem)return;first.open=c.open=false;mem.first=null;mem.locked=false;renderMemory()},1050)}
let officialPlayer=null,officialTimer=null,officialEpoch=0,ytPromise=null,officialConfirm=false;
function stopOfficialPlayer(){
 officialEpoch++;officialConfirm=false;$("arcadeHeard").hidden=true;if(officialTimer!==null){clearInterval(officialTimer);officialTimer=null}
 if(officialPlayer){try{officialPlayer.destroy()}catch{}officialPlayer=null}
}
function loadYT(){
 if(window.YT?.Player)return Promise.resolve(window.YT);
 if(ytPromise)return ytPromise;
 ytPromise=new Promise((resolve,reject)=>{
 const prev=window.onYouTubeIframeAPIReady;
 const timeout=setTimeout(()=>{ytPromise=null;reject(Error("YouTube no disponible"))},12000);
 window.onYouTubeIframeAPIReady=()=>{clearTimeout(timeout);try{prev?.()}catch{}resolve(window.YT)};
 const script=document.createElement("script");script.src="https://www.youtube.com/iframe_api";script.onerror=()=>{clearTimeout(timeout);ytPromise=null;reject(Error("No s’ha carregat YouTube"))};document.head.append(script);
 });return ytPromise;
}
function markHeard(r,i){
 if(round!==r||r.index!==i)return;
 r.heard=r.heard||{};r.heard[i]=true;saveRound();render();$("arcadeAudioStatus").textContent="Fragment reproduït. Ja pots respondre.";
}
function officialFailure(r,i,token){
 if(token!==officialEpoch||round!==r||r.index!==i)return;
 stopOfficialPlayer();const root=$("arcadeVisual");root.replaceChildren();root.hidden=false;
 $("arcadeAudioStatus").textContent="El vídeo no s’ha pogut reproduir. Pots reintentar-lo o cancel·lar aquesta pràctica sense puntuar.";
 const panel=element("div","pirate-clue"),retry=element("button","button primary","Torna a provar"),cancel=element("button","button secondary","Cancel·la la pràctica sense gastar l’intent");
 retry.type=cancel.type="button";retry.onclick=()=>{if(round===r&&r.index===i)showOfficialVideo(r.questions[i],r.id)};
 cancel.onclick=()=>{if(round!==r||r.index!==i)return;
 if(M[r.id].daily){const k=dailyKey(r.id,r.day);if(db.days[k]?.run===r&&!db.days[k]?.done){delete db.days[k];save()}}
 open(!!M[r.id].daily)};
 panel.append(element("p","muted","La disponibilitat del vídeo depèn de YouTube. Cancel·lar descarta les respostes d’aquesta pràctica."),retry,cancel);root.append(panel);
}
async function showOfficialVideo(q,id){
 if(!/^[A-Za-z0-9_-]{11}$/.test(q.videoId))return;
 stopOfficialPlayer();const token=officialEpoch,r=round,i=r.index,root=$("arcadeVisual"),isTheme=id==="opening";
 root.replaceChildren();root.hidden=false;$("arcadeHeard").hidden=true;$("arcadeAudioStatus").textContent="Carregant el reproductor oficial…";
 try{
 const YT=await loadYT();if(token!==officialEpoch||round!==r||r.index!==i)return;
 const host=element("div","official-player");root.append(host);
 const note=element("p","muted official-note",isTheme?"Pràctica amb vídeo: el reproductor pot mostrar el títol. El fragment s’atura als cinc segons.":"Pràctica amb vídeo oficial. Prem reproduir i escolta el fragment.");root.append(note);
 let started=false,completed=false;
 function finishClip(){if(completed||token!==officialEpoch)return;completed=true;stopOfficialPlayer();markHeard(r,i)}
 officialPlayer=new YT.Player(host,{videoId:q.videoId,playerVars:{playsinline:1,controls:isTheme?0:1,disablekb:isTheme?1:0,fs:isTheme?0:1,rel:0,origin:window.location.origin,...(isTheme?{start:0,end:5}:{})},events:{
 onReady:e=>{if(token!==officialEpoch)return;e.target.setVolume(65);$("arcadeAudioStatus").textContent="Prem reproduir al vídeo.";},
 onStateChange:e=>{if(token!==officialEpoch||completed)return;
 if(e.data===YT.PlayerState.PLAYING){started=true;if(!isTheme){officialConfirm=true;$("arcadeHeard").hidden=false}if(isTheme&&officialTimer===null)officialTimer=setInterval(()=>{if(token!==officialEpoch)return;try{const t=e.target.getCurrentTime();if(t>=4.95){e.target.pauseVideo();finishClip()}}catch{}},75)}
 if(e.data===YT.PlayerState.ENDED&&started){if(isTheme){finishClip()}else markHeard(r,i)}
 },
 onError:()=>officialFailure(r,i,token)
 }});
 }catch{officialFailure(r,i,token)}
}
$("arcadeHeard").onclick=()=>{if(!officialConfirm||!round||round.id==="opening"||!round.questions[round.index]?.videoId)return;markHeard(round,round.index)};
$("arcadeListen").onclick=async()=>{if(!round||!M[round.id]?.audio)return;const r=round,i=r.index,q=r.questions[i];if(q.themeTrivia)return;if(q.clipFile){const root=$("arcadeVisual");root.replaceChildren();root.hidden=false;$("arcadeAudioStatus").textContent="Reproduint el clip…";try{await window.WhiteRoomClips.play(q,root,()=>markHeard(r,i))}catch{if(round===r&&r.index===i){root.hidden=true;$("arcadeAudioStatus").textContent="El clip no s’ha pogut reproduir. Torna a provar."}}return}if(q.videoId){showOfficialVideo(q,r.id);return}$("arcadeAudioStatus").textContent="Reproduint…";try{await window.WhiteRoomSounds.play(q.audioFile,()=>{if(round!==r||r.index!==i)return;r.heard=r.heard||{};r.heard[i]=true;saveRound();render();$("arcadeAudioStatus").textContent="So reproduït. Ja pots respondre."},r.id==="opening"?5:null)}catch{if(round===r&&r.index===i)$("arcadeAudioStatus").textContent="Àudio no disponible. No es pot puntuar aquesta pregunta sense escoltar-la."}};
$("arcadePrevious").onclick=()=>{if(!round||round.index===0)return;round.index--;saveRound();render()};
$("arcadeNext").onclick=()=>{if(!round||!round.answers[round.index])return;if(round.index===round.questions.length-1){if(round.questions.every((_,i)=>round.answers[i]) )askSubmit("Entregar el qüestionari?",()=>{if(round&&round.questions.every((_,i)=>round.answers[i]))finish()})}else{round.index++;saveRound();render()}};
for(const id of ["navArcade","homeArcade","memoryBack"])$(id).onclick=()=>open(false);
for(const id of ["navPirates"])$(id).onclick=()=>open(true);
$("arcadeBack").onclick=()=>open(!!M[mode]?.daily);$("arcadeResultBack").onclick=()=>open(!!M[mode]?.daily);$("arcadeReplay").onclick=()=>{if(!M[mode]?.daily)chooseMode(mode)};

for(const id of ["navHome","brand","navStats"]){const old=$(id).onclick;$(id).onclick=e=>{stop();$("navArcade").classList.remove("active");$("navPirates").classList.remove("active");old?.(e)}}
refresh();let today=day();setInterval(()=>{if(today!==day()){today=day();refresh()}},30000);
window.WhiteRoomArcadeTest={makeRound,M,L,audioPool,ready,makeAudioRound,videoPool,videoRound,themeTrivia,needsSound,clipPool,clipReady};
})();
