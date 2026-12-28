'use strict';
const TopGamer=(()=>{
 const node=typeof module!=='undefined'&&module.exports;
 const {rounds,games}=node?require('./jugadas.js'):Jugadas;
 const {shuffle}=node?require('./motor.js'):Motor;
 const find=id=>rounds.find(r=>r.id===id);
 const gameOf=r=>games.find(g=>g.id===r.game);
 function record(){return {won:[],best:null,run:null}}
 function start(rec,r,retry=false){
   const ids=retry?rec.run.failed.slice():r.items.map((_,i)=>i);
   if(!ids.length)return;
   rec.run={ids,retry,i:0,failed:[],choices:ids.map(()=>shuffle([0,1,2])),picks:[],hint:false};
 }
 function pick(rec,n){
   const s=rec.run;
   if(s.done||s.picks[s.i]!=null||![0,1,2].includes(n))return;
   const id=s.ids[s.i];
   s.picks.push(n);
   if(n!==0)s.failed.push(id);
   else if(!rec.won.includes(id))rec.won.push(id);
 }
 function advance(rec){
   const s=rec.run;
   if(s.done||s.picks[s.i]==null)return;
   if(s.i===s.ids.length-1){
     s.done=true;
     if(!s.retry)rec.best=Math.max(rec.best??0,s.ids.length-s.failed.length);
   }else{s.i++;s.hint=false}
 }
 function hub(){
  const score=r=>state.gamer?.[r.id]?.won.length||0;
  const total=rounds.reduce((n,r)=>n+score(r),0);
  function row(r){
   const rec=state.gamer?.[r.id],s=rec?.run;
   const label=s&&!s.done?'Continuar · '+(s.i+1)+' de '+s.ids.length:rec?.best!=null?'Récord '+rec.best+'/5':r.level;
   return `<a class="g-row" href="#top-gamer/${r.id}">
    <span class="g-rank" aria-hidden="true">${[0,1,2].map(n=>'<i class="'+(n<=rounds.indexOf(r)%3?'on':'')+'"></i>').join('')}</span>
    <span><b>${r.title}</b><small>${label}${r.spoil?' · '+r.spoil:''}</small></span>
    <span class="g-play">${icon(rec?.best===5&&s?.done?'trophy':s?.done?'review':'play')}</span></a>`
  }
  main.innerHTML=`<section class="wrap gamer">
   <div class="g-head"><div><h1>Top <em>Gamer</em></h1><p>Elige una ronda de 5 retos y decide tu jugada.</p></div>
    <div class="g-total"><b>${icon('trophy')} ${total} de 30 resueltos</b>${meter(total,30,'Retos de videojuegos resueltos')}</div></div>
   <div class="g-games">${games.map(g=>{
    const rs=rounds.filter(r=>r.game===g.id);
    return `<article class="g-card ${g.id}"><div class="g-cover"><div class="g-art" role="img" aria-label="${g.art}"></div>
      <h2>${g.name}</h2><strong>${rs.reduce((n,r)=>n+score(r),0)}/15</strong></div>
      <div class="g-list">${rs.map(row).join('')}</div></article>`
   }).join('')}</div>
   <p class="g-note">${local?'Tus récords se guardan en este navegador, aparte de las estrellas del cole.':'El progreso durará hasta que recargues o cierres la página.'}</p>
   </section>`;
 }
 function cancha([score,time,ball,you,du,r1,r2,pads=[]]){
  const car=([x,y,d],c)=>`<g transform="translate(${x} ${y}) rotate(${d})">
   <path d="M-9-8h5v16h-5zM4-8h5v16H4z" fill="#060b25" stroke="#13142a" stroke-width="2"/>
   <rect x="-12" y="-7" width="24" height="14" rx="4" fill="${c}" stroke="#0a1125"/>
   <path fill="#102037" d="M1-4 6-5 6 5 1 4ZM-6-4h2v8h-2Z"/>
   <path d="M9-4v2m0 4v2" stroke="white" stroke-width="2"/></g>`;
  const name=([x,y],s)=>`<text x="${x}" y="${y<39?y+26:y-15}" text-anchor="middle" fill="white" font-size="15" font-weight="800" stroke="#111837" stroke-width="4" paint-order="stroke">${s}</text>`;
  return `<div class="g-board">
   <div class="g-score"><span>Azul&nbsp; ${score[0]}</span><b>${time}</b><span>${score[2]}&nbsp; Naranja</span></div>
   <svg viewBox="0 0 360 182" role="img" aria-label="Tu portería azul queda a la izquierda. Los rivales naranjas defienden la derecha.">
    <defs><linearGradient id="turf"><stop stop-color="#12407c"/><stop offset=".5" stop-color="#19264c"/><stop offset="1" stop-color="#6b3435"/></linearGradient></defs>
    <path d="M19 61H5v60h14" fill="#1786fe" stroke="#86d4ff" stroke-width="2"/><path d="M341 61h14v60h-14" fill="#fe8031" stroke="#ffc17a" stroke-width="2"/>
    <g stroke="#c3d5ff70" fill="none" stroke-width="1.7"><rect x="17" y="5" width="326" height="172" rx="30" fill="url(#turf)"/><circle cx="180" cy="91" r="32"/><path d="M180 5v172M17 49h52v84H17m326-84h-52v84h52"/></g>
    ${pads.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="#ffd142" stroke="white"/>`).join('')}
    ${car(r1,'#ff912a')+car(r2,'#ff912a')+car(du,'#5295ff')+car(you,'#43edf8')}
    <g transform="translate(${ball.join(' ')})"><circle r="9" stroke="#101323" stroke-width="1.7" fill="white"/><path d="M0-5 5-1 3 4H-3L-5-1Z" fill="#171c3a"/></g>
    ${name(you,'Tú')+name(du,'Dudu')}
   </svg>
   <div class="g-keys"><span>Tu portería</span><span>Portería rival</span></div></div>`;
 }
 function open(id){
  const r=find(id);
  document.title=(r?r.title+' · ':'')+'Top Gamer · El Rincón de Gabri';
  if(!r){hub();return}
  const rec=(state.gamer??={})[id]??=record();
  if(!rec.run){start(rec,r);save()}
  paint(r,rec);
 }
 function paint(r,rec){
  const s=rec.run;
  if(s.done){result(r,rec);return}
  const n=s.ids.length, q=r.items[s.ids[s.i]], chosen=s.picks[s.i],reveal=chosen!=null,ok=chosen===0;
  const next=()=>{save();paint(r,rec);main.focus({preventScroll:true});scrollTo(0,0)};
  main.innerHTML=`<article class="g-match ${r.game}"><div class="g-bar">
    <h1>${r.title}</h1><a href="#top-gamer">${icon('close')}Salir</a></div>
   <div class="g-track"><strong>${s.retry?'Revancha':'Reto'} ${s.i+1} de ${n}</strong>
    <div>${s.ids.map((_,i)=>`<i class="${s.picks[i]!=null?(s.picks[i]===0?'ok':'miss'):i===s.i?'now':''}"></i>`).join('')}</div></div>
   <div class="g-layout">
    <div class="g-scene">
     ${q.board?cancha(q.board):'<div class="g-art" role="img" aria-label="'+gameOf(r).art+'"></div>'}
     <div class="g-scene-title"><span>${gameOf(r).name}</span><h2>${q.scene}</h2></div>
    </div>
    <section class="g-question">
     <h2 id="query">${q.prompt}</h2>
     <div class="g-options" role="group" aria-labelledby="query">
      ${s.choices[s.i].map((opt,i)=>{
       const right=reveal&&opt===0, wrong=reveal&&chosen===opt&&!ok;
       return `<button type="button" class="${right?'right':wrong?'wrong':''}" data-choice="${opt}" ${reveal?'disabled':''}>
        <b>${right?icon('check'):wrong?icon('close'):'ABC'[i]}</b><span>${right?'<span class="sr">Respuesta correcta. </span>':wrong?'<span class="sr">Tu respuesta. </span>':''}${q.options[opt]}</span></button>`
      }).join('')}
     </div>
     ${reveal?`<div class="g-answer" tabindex="-1"><div>${Estudio.personaje(1,'hint-face')}<strong>${ok?'¡Bien jugado!':'Fíjate en esta jugada'}</strong></div>
       <p>${q.why}</p>
       <button class="primary" id="g-next">${s.i+1===n?'Ver resultado':'Siguiente reto'}</button></div>`:
     `<button class="g-help" id="g-hint" aria-expanded="${s.hint}" aria-controls="g-tip">${Estudio.personaje(2,'hint-face')}<span>${s.hint?'Ocultar pista':'Pista de Preta'}</span></button>
       <p id="g-tip" ${s.hint?'':'hidden'}>${q.hint}</p>`}
    </section>
   </div></article>`;
  if(reveal){$('#g-next').onclick=()=>{advance(rec);next()};return}
  $('#g-hint').onclick=()=>{
    s.hint=!s.hint;save();$('#g-hint').setAttribute('aria-expanded',s.hint);
    $('#g-hint').lastElementChild.textContent=s.hint?'Ocultar pista':'Pista de Preta';
    $('#g-tip').hidden=!s.hint;if(s.hint)$('#g-tip').scrollIntoView({block:'nearest'});
  };
  $$('.g-options button').forEach(el=>el.onclick=()=>{
   pick(rec,Number(el.dataset.choice));save();paint(r,rec);
   $('.g-answer').focus({preventScroll:true});$('.g-answer').scrollIntoView({block:'nearest'});
  });
 }
 function result(r,rec){
  const s=rec.run, misses=s.failed.length, n=s.ids.length;
  main.innerHTML=`<article class="g-end ${r.game}">
    <div class="g-art"></div><div class="g-result">
    <span>${s.retry?'Revancha':gameOf(r).name} · ${r.title}</span>
    <h1>${s.retry?(misses?'Revancha terminada':'¡Revancha superada!'):(misses?'Ronda terminada':'¡Ronda perfecta!')}</h1>
    <p class="g-mark">Aciertos · ${n-misses} de ${n}</p><p>Récord en la ronda completa · ${rec.best}/5</p>
    <p class="g-reflect">${misses?'Vuelve a jugar solo los retos que se te escaparon. Tu récord se mantiene.':r.finish}</p>
    ${['ruta','sellos'].includes(r.id)?routeMap():''}
    <div class="actions">${misses?`<button class="primary" id="g-retry">${icon('review')}Revancha · ${misses}</button>`:''}
      <a class="${misses?'light':'primary'}" href="#top-gamer">${icon('gamepad')}Elegir ronda</a>
      <button class="light" id="g-new">Repetir ronda</button>
    </div></div></article>`;
  const restart=retry=>{start(rec,r,retry);save();paint(r,rec);main.focus({preventScroll:true});scrollTo(0,0)};
  $('#g-new').onclick=()=>restart(false);
  if(misses)$('#g-retry').onclick=()=>restart(true);
 }
 function routeMap(){
   return `<details><summary>Ver la ruta Any% completa · revela el final</summary>
   <p>En Any% buscas terminar cuanto antes sin completar todo el mapa. Este ejemplo evita fallos graves del juego. La ruta cambia según la versión y los atajos que domines.</p>
   <ol><li>Consigue Espíritu Vengativo. Pasa por Sendero Verde, vence a Hornet y recoge la capa.</li>
   <li>En los Páramos Fúngicos, busca la Garra de mantis. Con la Piedra de chamán equipada, ve a por el Aguijón Onírico por el Lago Azul.</li>
   <li>Tras los Caballeros Vigía, rompe el sello de Lurien. Vende reliquias y compra la linterna para llegar al Corazón de cristal.</li>
   <li>En los Archivos, espera a Quirrel para vencer a Uumuu. Rompe el sello de Monomon y busca a Herrah en Nido Profundo.</li>
   <li>Vuelve al Templo del Huevo Negro para el combate final.</li></ol></details>`;
 }
 return {find,open,record,start,pick,advance};
})();
if(typeof module!=='undefined')module.exports=TopGamer;
