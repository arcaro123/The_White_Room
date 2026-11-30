
"use strict";
(function(){
const MODES={
sound:{name:"Sound Lab",subtitle:"Reconeixement sonor",description:"Escolta efectes i relaciona'ls amb personatges, objectes o mons d'anime.",icon:"♫",color:"#79d9ff",image:"drstone",count:8,target:6},
mystery:{name:"Anime Detective",subtitle:"Endevina la sèrie",description:"Tres pistes sobre un món o els seus protagonistes. Quin anime és?",icon:"◈",color:"#c8a9ff",image:"frieren",count:8,target:6},
mix:{name:"Otaku Mix",subtitle:"Coneixements variats",description:"Deu preguntes de sèries diferents i dificultats barrejades.",icon:"✦",color:"#ffd18a",image:"one-piece",count:10,target:7},
memory:{name:"Memory Match",subtitle:"Memòria visual",description:"Descobreix dotze cartes i troba les sis parelles d'anime amb pocs intents.",icon:"▦",color:"#a2e8b3",image:"naruto",count:6}
};
const clues={
"one-piece":["Un gran oceà divideix el món.","Una tripulació busca un tresor llegendari.","El protagonista aspira a ser rei dels pirates."],
"naruto":["Una vila oculta forma joves ninjes.","L'equip inicial té tres estudiants i un mestre amb màscara.","El protagonista vol convertir-se en Hokage."],
"mha":["La majoria de la població té un do especial.","Una escola prepara futurs herois.","El protagonista admira All Might."],
"classroom":["Els estudiants viuen en un campus amb un sistema de punts.","Les classes competeixen per ascendir.","Un alumne discret amaga les seves capacitats."],
"pokemon":["Els entrenadors viatgen entre ciutats i gimnasos.","Les criatures poden evolucionar.","Un jove de Poble Paleta comença amb Pikachu."],
"dbsuper":["Un jove coneix una inventora que busca objectes màgics.","La història recorre diversos planetes i universos.","Goku i els seus amics són els protagonistes."],
"drstone":["Un fenomen transforma la humanitat en pedra.","La tecnologia s'ha de reconstruir des de zero.","Un jove científic funda el Regne de la Ciència."],
"mob":["Un estudiant té poders psíquics extraordinaris.","Treballa amb un consultor de fenòmens paranormals.","El seu sobrenom és Mob."],
"frieren":["El viatge comença després d'una gran aventura anterior.","Una maga elfa viu molt més que els humans.","La jove Fern l'acompanya."],
"shippuden":["El protagonista torna a la vila després d'anys d'entrenament.","Gaara ja ocupa un càrrec de lideratge.","L'Akatsuki té un paper central."],
"aot":["La humanitat viu inicialment dins de tres muralles.","Un cos d'exploració estudia el món exterior.","Armin somia conèixer el que hi ha més enllà."],
"mushoku":["Un món de fantasia té diferents races i continents.","Una universitat de màgia és un escenari important.","Roxy és la primera mestra de màgia de Rudeus."],
"hxh":["Una prova permet obtenir una llicència molt especial.","El Nen és el sistema d'energia fictici.","Gon viatja per trobar el seu pare."],
"black-clover":["Els llibres màgics són importants per als personatges.","Dos joves aspiren a convertir-se en Rei Mag.","Asta forma part dels Bous Negres."],
"death-note":["Una investigació enfronta dues ments brillants.","Un detectiu utilitza una sola lletra com a nom.","Ryuk té una gran afició a les pomes."],
"sao":["Una tecnologia permet accedir a mons virtuals.","Aincrad és un castell flotant amb diversos pisos.","Kirito i Asuna hi viuen part de la seva història."]
};
const SAVE="white-room-arcade-v1";
let records={};try{records=JSON.parse(localStorage.getItem(SAVE)||"{}")||{}}catch{}
function saveRecords(){try{localStorage.setItem(SAVE,JSON.stringify(records))}catch{}}
let mode=null,round=null,mem=null,epoch=0;
function stopArcade(){epoch++;window.WhiteRoomSounds?.stop();round=null;mem=null}
function recordLabel(key){const r=records[key];return !r?"Sense rècord":key==="memory"?r.best+" intents":r.best+"/"+MODES[key].count+" encerts"}
function soundReady(){return false; /* Sound Lab disabled until playable authorized clips are verified. */ return new Set(BANK.flatMap(a=>a.questions.filter(q=>window.WhiteRoomSounds?.eligible(q)).map(q=>q.audioFile))).size>=MODES.sound.count}
function cards(root){root.replaceChildren();for(const [id,m] of Object.entries(MODES)){const a=BANK.find(a=>a.id===m.image),card=element("button","mode-card");card.type="button";card.style.setProperty("--mode",m.color);card.append(artwork(a,"mode-art"));const body=element("div","mode-copy");body.append(element("span","mode-icon",m.icon),element("span","eyebrow",m.subtitle),element("h3","",m.name),element("p","",m.description));const foot=element("div","mode-foot");const locked=id==="sound"&&!soundReady();foot.append(element("small","",locked?"Pendent d’àudios autoritzats":recordLabel(id)),element("strong","",locked?"En preparació":"Juga →"));card.disabled=locked;body.append(foot);card.append(body);card.onclick=()=>start(id);root.append(card)}}
function refresh(){cards($("homeModes"));cards($("arcadeModes"))}
function nav(id){changeView(id);$("navHome").classList.toggle("active",false);$("navStats").classList.toggle("active",false);$("navArcade").classList.toggle("active",true)}
function open(){if(run){profile.active=run;persist();run=null}stopAudio();stopArcade();refresh();nav("arcade")}
function randomChoices(answer,wrong){return shuffle([answer,...wrong])}
function makeRound(id){
 if(id==="sound"){
  const pool=shuffle(BANK.flatMap(a=>a.questions.filter(q=>window.WhiteRoomSounds?.eligible(q)).map(q=>({...q,animeId:a.id}))));
  const unique=[],used=new Set();
  for(const q of pool){const k=q.audioFile;if(used.has(k))continue;used.add(k);unique.push(q)}
  return unique.slice(0,MODES.sound.count).map(q=>({...q,options:randomChoices(q.answer,q.wrong)}));
 }
 if(id==="mystery")return shuffle(BANK.filter(a=>clues[a.id])).slice(0,8).map(a=>{const wrong=shuffle(BANK.filter(x=>x.id!==a.id)).slice(0,3).map(x=>x.title);return {animeId:a.id,q:"De quin anime es tracta?",clues:clues[a.id],answer:a.title,options:randomChoices(a.title,wrong),explanation:clues[a.id].join(" ")}});
 if(id==="mix")return shuffle(BANK).slice(0,10).map(a=>{const q=shuffle(a.questions.filter(playableText))[0];return {...q,animeId:a.id,options:randomChoices(q.answer,q.wrong)}});
 return [];
}
function start(id){
 if(!MODES[id]||id==="sound"&&!soundReady())return;if(run){profile.active=run;persist();run=null}stopAudio();stopArcade();mode=id;
 if(id==="memory"){startMemory();return}
 const questions=makeRound(id);if(questions.length!==MODES[id].count){open();return}
 round={id,questions,index:0,answers:[]};nav("arcadePlay");render();
}
function render(){
 if(!round)return;const q=round.questions[round.index],m=MODES[round.id],a=BANK.find(a=>a.id===q.animeId),answer=round.answers[round.index];
 window.WhiteRoomSounds?.stop();$("arcadeModeLabel").textContent=m.name;$("arcadeCounter").textContent=(round.index+1)+"/"+round.questions.length;
 $("arcadeProgress").style.width=(round.answers.length/round.questions.length*100)+"%";$("arcadeKind").textContent=round.id==="sound"?"PISTA SONORA":round.id==="mystery"?"IDENTITAT OCULTA":a.title+" · "+LEVEL_NAMES[q.level];$("arcadeQuestion").textContent=q.q;$("arcadeTarget").textContent=m.target+" de "+m.count+" encerts";
 const visual=$("arcadeVisual");visual.replaceChildren();
 if(round.id==="mystery"){const clueBox=element("div","mystery-clues");q.clues.forEach((s,i)=>{const line=element("div","mystery-clue");line.append(element("span","","0"+(i+1)),element("strong","",s));clueBox.append(line)});visual.append(clueBox)}
 else{visual.append(artwork(a,"arcade-banner",q))}
 $("arcadeSound").classList.toggle("hidden",round.id!=="sound");$("arcadeSoundHint").textContent=q.soundDescription||"Pista no disponible."; $("arcadeSoundHint").classList.add("hidden");$("arcadeAudioStatus").textContent="";$("arcadeHint").textContent="Pista alternativa";$("arcadeListen").disabled=!window.WhiteRoomSounds?.available();
 const root=$("arcadeAnswers");root.replaceChildren();
 q.options.forEach((v,i)=>{const btn=element("button","answer");btn.type="button";btn.append(element("span","answer-letter","ABCD"[i]),element("span","",v));btn.disabled=!!answer;if(answer===v)btn.classList.add("selected-answer");btn.onclick=()=>{if(!round||round.answers[round.index])return;round.answers[round.index]=v;render()};root.append(btn)});
 $("arcadeFeedback").textContent=answer?"Resposta desada.":"Escull una resposta."; $("arcadeNext").disabled=!answer;$("arcadeNext").textContent=round.index===round.questions.length-1?"Veure resultats →":"Següent →";
 const dots=$("arcadeDots");dots.replaceChildren();round.questions.forEach((_,i)=>dots.append(element("span","q-dot "+(round.answers[i]?"answered":i===round.index?"current":""),round.answers[i]?"•":String(i+1))));
}
function finish(){
 if(!round||round.answers.length!==round.questions.length)return;
 const r=round,m=MODES[r.id],score=r.questions.reduce((n,q,i)=>n+Number(q.answer===r.answers[i]),0),old=records[r.id]||{best:0,played:0};
 records[r.id]={best:Math.max(old.best,score),played:old.played+1};saveRecords();
 $("arcadeResultTitle").textContent=score>=m.target?"Repte superat":"Partida completada";$("arcadeResultText").textContent=m.name+" · "+(r.questions.length-score)+" errors · "+(score>old.best?"Nou rècord personal!":"Mode lliure, sense canvis de punts.");
 $("arcadeScore").textContent=score+"/"+r.questions.length;$("arcadeBest").textContent=recordLabel(r.id);
 const review=$("arcadeReview");review.replaceChildren(element("h2","","Revisió de respostes"));
 r.questions.forEach((q,i)=>{const a=BANK.find(x=>x.id===q.animeId),row=element("article","review-item");row.append(element("strong",r.answers[i]===q.answer?"correct-text":"wrong-text",(r.answers[i]===q.answer?"✓ ":"× ")+(i+1)+". "+q.q),element("p","","Anime: "+a.title));if(q.clues)row.append(element("p","",q.clues.join(" · ")));if(q.arc)row.append(element("p","","Saga / arc: "+q.arc));if(q.soundDescription)row.append(element("p","","So: "+q.soundDescription));row.append(element("p","","La teva resposta: "+r.answers[i]),element("p","","Resposta correcta: "+q.answer),element("p","explanation",q.explanation));review.append(row)});
 stopArcade();refresh();nav("arcadeResult");
}
function startMemory(){
 const animes=shuffle(BANK).slice(0,6);mem={cards:shuffle(animes.flatMap(a=>[{id:a.id,matched:false,open:false},{id:a.id,matched:false,open:false}])),first:null,locked:false,moves:0,pairs:0};nav("memory");renderMemory();
}
function renderMemory(){
 if(!mem)return;$("memoryCounter").textContent=mem.pairs+"/6 parelles";$("memoryMoves").textContent=mem.moves+" intents";const root=$("memoryGrid");root.replaceChildren();
 mem.cards.forEach((c,i)=>{const btn=element("button","memory-card "+(c.matched?"matched":c.open?"flipped":"closed"));btn.type="button";btn.disabled=c.matched||c.open||mem.locked;btn.setAttribute("aria-label",c.open||c.matched?BANK.find(a=>a.id===c.id).title:"Carta "+(i+1)+" tapada");if(c.open||c.matched){const a=BANK.find(a=>a.id===c.id);btn.append(artwork(a,"memory-art"),element("strong","",a.title));if(c.matched)btn.append(element("span","memory-check","✓"))}else{btn.append(element("span","memory-symbol","✦"),element("small","","WHITE ROOM"))}btn.onclick=()=>flip(i);root.append(btn)});
}
function flip(i){
 if(!mem||mem.locked||mem.cards[i].open||mem.cards[i].matched)return;
 const c=mem.cards[i];c.open=true;
 if(mem.first===null){mem.first=i;$("memoryStatus").textContent="Tria una segona carta.";renderMemory();return}
 const first=mem.cards[mem.first];mem.moves++;
 if(first.id===c.id){first.matched=c.matched=true;mem.pairs++;mem.first=null;$("memoryStatus").textContent="Parella trobada!";renderMemory();if(mem.pairs===6)finishMemory();return}
 mem.locked=true;$("memoryStatus").textContent="No coincideixen. Fixa't en les cartes.";renderMemory();const token=epoch;setTimeout(()=>{if(token!==epoch||!mem)return;first.open=c.open=false;mem.first=null;mem.locked=false;$("memoryStatus").textContent="Selecciona dues cartes.";renderMemory()},1050);
}
function finishMemory(){
 const moves=mem.moves,old=records.memory||{best:Infinity,played:0};records.memory={best:Math.min(old.best,moves),played:old.played+1};saveRecords();
 $("arcadeResultTitle").textContent="Totes les parelles trobades!";$("arcadeResultText").textContent="Memory Match · "+(moves<old.best?"Nou rècord personal!":"Partida completada.")+" · Sense canvis de punts.";
 $("arcadeScore").textContent=moves+" intents";$("arcadeBest").textContent=recordLabel("memory");$("arcadeReview").replaceChildren();stopArcade();refresh();nav("arcadeResult");
}
$("arcadeNext").onclick=()=>{if(!round||!round.answers[round.index])return;if(round.index===round.questions.length-1)finish();else{round.index++;render()}};
$("arcadeListen").onclick=async()=>{if(!round)return;const q=round.questions[round.index],token=epoch;try{$("arcadeAudioStatus").textContent="Reproduint…";await window.WhiteRoomSounds.play(q.audioFile,()=>{if(token===epoch&&round?.questions[round.index]===q)$("arcadeAudioStatus").textContent="Pots tornar a escoltar-lo."})}catch{$("arcadeAudioStatus").textContent="No s'ha pogut reproduir. Fes servir la pista alternativa."}};
$("arcadeHint").onclick=()=>{$("arcadeSoundHint").classList.toggle("hidden");$("arcadeHint").textContent=$("arcadeSoundHint").classList.contains("hidden")?"Pista alternativa":"Amaga la pista"};
for(const id of ["navArcade","homeArcade","allModes","arcadeBack","memoryBack","arcadeResultBack"])$(id).onclick=open;
$("arcadeReplay").onclick=()=>start(mode);
$("arcadeHome").onclick=()=>{stopArcade();goHome()};
for(const id of ["navHome","brand","navStats"]){const old=$(id).onclick;$(id).onclick=e=>{stopArcade();$("navArcade").classList.remove("active");old?.(e)}}
refresh();
window.WhiteRoomArcadeTest={makeRound};
})();
