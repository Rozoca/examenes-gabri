'use strict';
const $=s=>document.querySelector(s), $$=s=>Array.from(document.querySelectorAll(s));
const main=$('main'), dialog=$('#panel'), footer=$('footer'), storageKey='gabri.estudio.v1';
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const plural=(n,s,p=s+'s')=>n+' '+(n===1?s:p);
const base='https://rozoca.github.io/examenes-gabri/';
let state=Motor.empty(), adventures=[], byId={}, filter='grid', query='', view='', favoriteOnly=false, feedbackTimer, local=true;
const stat=a=>Motor.stats(state,a.id);
const isFav=id=>state.favorites.includes(id);
const count=what=>adventures.reduce((n,a)=>n+stat(a)[what].length,0);
const done=(a,b)=>a.rounds[b].qs.filter(q=>stat(a).done.includes(q.key)).length;
const catalogId=()=>favoriteOnly?'favoritas':'inicio';
const tag=a=>a.tags.length>=3?'mixed':a.tags[0];
let lastStorage=null;
function save(){
 try{lastStorage=JSON.stringify(state);localStorage.setItem(storageKey,lastStorage)}
 catch{local=false;$('#notice').textContent='El navegador no permite guardar. Podrás jugar hasta cerrar o recargar esta página.'}
}
function report(s){
 clearTimeout(feedbackTimer);$('#mensaje').textContent=s;
 feedbackTimer=setTimeout(()=>{$('#mensaje').textContent=''},2300);
}
function header(){
 const nav=[['inicio','home','Inicio'],['top-gamer','gamepad','Top Gamer'],['favoritas','heart','Favoritas'],['estudio','cine','<span class="mi">Mi </span>estudio'],['progreso','trophy','<span class="mi">Mi </span>progreso']];
 $('#cabecera').innerHTML=`<div class="top wrap">
 <a href="#inicio" class="brand"><img src="assets/mando.svg" alt="" width="50" height="46"><span>El Rincón de <b>Gabri</b></span></a>
 <nav aria-label="Secciones">${nav.map(([page,id,t])=>`<a href="#${page}" ${(view===page||(page==='estudio'&&view==='comic'))?'aria-current="page"':''}>${icon(id)}<span>${t}</span></a>`).join('')}</nav>
 <div class="tools"><a class="stars" href="#progreso" aria-label="Mi progreso, ${plural(count('done'),'estrella')}">${icon('star')}<strong>${count('done')}</strong></a>
 <button type="button" class="avatar" data-act="settings" aria-label="Ajustes y ayuda de Gabri">${Estudio.personaje(0,'me')}${icon('down')}</button></div></div>`;
}
function daily(){
 const current=state.active[state.last];
 if(current)return [byId[current.aid],current.b,current];
 let a=adventures.find(x=>stat(x).review.length);
 if(a)return [a,'repaso',null];
 a=adventures.find(x=>stat(x).done.length>0&&stat(x).done.length<x.all.length)||adventures.find(x=>stat(x).done.length<x.all.length)||adventures[0];
 return [a,Motor.fresh(state,a),null];
}
function hero(){
 const [a,b,s]=daily(),rev=b==='repaso',n=s?s.keys.length-s.i:rev?Math.min(5,stat(a).review.length):a.rounds[b].qs.length;

 const sub=s?'Sigue con <strong>'+esc(a.title)+'</strong>.':rev?'Vuelve a practicar <strong>'+esc(a.title)+'</strong>.':'Hoy te esperan <strong>'+plural(n,'reto')+' de '+esc(a.topic)+'</strong>.';
 return `<section class="hero manga">
 ${Cuarto.portada()}
 <div class="hero-copy">
 <div class="edition">${icon('flag')}${s?'Misión en curso':rev?'Misión de repaso':'Misión del día'}</div>
 <h1>El mundo de <em>Gabri</em></h1>
 <p>${sub}</p>
 <div class="hero-actions"><a class="primary" href="#reto/${a.id}/${b}">${icon('play')}${s?'Continuar':rev?'Repasar':'Empezar misión'}</a>
 <a href="#top-gamer" class="surprise gamer-entry">${icon('gamepad')}Top Gamer</a></div>
 <button class="ver-cuarto" type="button" data-cuarto="abrir" aria-haspopup="dialog" aria-controls="cuarto">${icon('lens')}Explorar mi cuarto</button>
 </div>
 </section>`;
}
function heart(a){
 return `<button type="button" data-act="fav" data-id="${a.id}" class="favorite" aria-pressed="${isFav(a.id)}" aria-label="${isFav(a.id)?'Quitar de favoritas':'Guardar en favoritas'} · ${esc(a.title)}">${icon('heart')}</button>`;
}
function badge(a){
 const t=tag(a);
 return `<span class="subject ${t}">${icon(t)}${labels[t]}</span>`;
}
function meter(n,total,name='Retos resueltos'){
 return `<progress max="${total}" value="${n}" aria-label="${name}">${n} de ${total}</progress>`;
}
function card(a,i){
 const n=stat(a).done.length, total=a.all.length, complete=n===total;
 const sizes=a.rounds.map(b=>b.qs.length),low=Math.min(...sizes),high=Math.max(...sizes);
 const minutes=low===high?low:low+'–'+high;
 return `<article class="card">
   <a class="opencard" href="#aventura/${a.id}">
    <div class="cover"><img src="assets/${a.id}.webp" alt="" ${i>=4?'loading="lazy"':''}></div>
    <div class="cardcopy">
     ${badge(a)}
     <h3>${a.title}</h3>
     <div class="info">${n?`${icon(complete?'check':'flag')}${n} de ${total} retos`:`${icon('flag')}${total} retos <i></i> <span class="duration" title="Tiempo aproximado por bloque">${icon('clock')} ${minutes} min<span class="time-note"> por bloque</span></span>`}</div>
     ${n?meter(n,total):''}
    </div>
   </a>
   ${heart(a)}
  </article>`;
}
function filtered(){
 const words=Motor.clean(query).split(' ');
 return adventures.filter(a=>(!favoriteOnly||isFav(a.id))&&(filter==='grid'||a.tags.includes(filter))&&words.every(w=>(a.search+' '+a.tags.map(t=>Motor.clean(labels[t])).join(' ')).includes(w)));
}
function drawCards(){
 let list=filtered();
 $('#total').textContent=list.length;
 $('#grid').innerHTML=list.map(card).join('')||`<div class="empty">${icon(favoriteOnly?'heart':'lens')}<h3>${favoriteOnly&&!state.favorites.length?'Guarda tus aventuras favoritas':'Prueba otra búsqueda'}</h3><p>${favoriteOnly&&!state.favorites.length?'Pulsa el corazón de una aventura para encontrarla aquí.':'Cambia de asignatura o prueba con otra palabra.'}</p><button class="light" data-act="all">Ver todas las aventuras</button></div>`;
 $$('.chip').forEach(el=>el.setAttribute('aria-pressed',el.dataset.id===filter));
 const surprise=$('[data-act=surprise]');if(surprise)surprise.disabled=!list.length;
 $('#result').textContent=plural(list.length,'aventura');
}
function catalog(){
 favoriteOnly=view==='favoritas';
 const h=favoriteOnly?'h1':'h2';
 main.innerHTML=`<div class="wrap library">${favoriteOnly?'':hero()}
 <section class="shelf">
 <div class="shelfhead"><${h}>${favoriteOnly?'Mis favoritas':'Mis aventuras'} <span id="total"></span></${h}>
 <div class="catalog-tools">${favoriteOnly?'':'<button type="button" class="shuffle" data-act="surprise" title="Sorpréndeme" aria-label="Sorpréndeme">'+icon('dice')+'<span>Sorpréndeme</span></button>'}
 <label class="search">${icon('lens')}<input type="search" autocomplete="off" value="${esc(query)}" placeholder="Buscar aventura..." aria-label="Buscar por tema o aventura" maxlength="70"></label></div></div>
 <div class="filters" role="group" aria-label="Filtrar por asignatura">
 ${['grid','mates','lengua','naturales','sociales','english'].map(id=>`<button class="chip" data-act="filter" data-id="${id}">${icon(id)}${labels[id]}</button>`).join('')}
 </div>
 <span class="sr" id="result" role="status"></span><div id="grid"></div></section></div>`;
 $('#contenido input').addEventListener('input',e=>{query=e.target.value;drawCards()});
 drawCards();
}
function progress(){
 const n=count('done'),err=count('review'),finished=adventures.filter(a=>stat(a).done.length===a.all.length).length;
 const active=adventures.filter(a=>stat(a).done.length||stat(a).review.length||Object.values(state.active).some(s=>s.aid===a.id));
 const [a,b,s]=daily();
 main.innerHTML=`<div class="narrow">
 <h1>Mi progreso</h1>
 <div class="summary"><div>${icon('star')}<strong>${n}</strong>Estrellas</div><div>${icon('trophy')}<strong>${finished} de ${adventures.length}</strong>Aventuras completas</div><div>${icon('bulb')}<strong>${err}</strong>Para repasar</div></div>
 <p class="note">Ganas una estrella por cada reto que resuelves. Si usas una pista o fallas, podrás repetirlo sin ayuda.</p>
 ${active.length?`<h2>Tus aventuras</h2><div class="stack">${active.sort((x,y)=>stat(y).review.length-stat(x).review.length).map(x=>{
 const d=stat(x);
 return `<div class="progress-row"><a href="#aventura/${x.id}"><img width="76" height="66" src="assets/${x.id}.webp" alt=""><div><h3>${x.title}</h3>${meter(d.done.length,x.all.length)}<span>${d.done.length} de ${x.all.length} retos</span></div></a>
 ${d.review.length?`<a class="light" href="#reto/${x.id}/repaso">Repasar (${d.review.length})</a>`:`<a class="light" href="#aventura/${x.id}">Abrir</a>`}</div>`}).join('')}</div>`:
 `<div class="empty">${Estudio.personaje(2,'coach')}<h2>¡A por tu primera estrella!</h2><p>${a.title} · ${a.rounds[b].qs.length} retos</p><a class="primary" href="#reto/${a.id}/${b}">${icon('play')}Empezar misión</a></div>`}
 <p class="subtle">${local?'Tu progreso se guarda solo en este navegador.':'El progreso durará hasta que recargues o cierres esta página.'}</p></div>`;
}
function back(href,label){return `<a class="back" href="#${href}">${icon('grid')}${label}</a>`}
const drafts={};
function notebook(a){
 const criteria={
   palabras:['He contado cómo es y dónde está.','He usado dos adjetivos que concuerdan con los nombres.','He revisado las mayúsculas y los puntos.'],
   llaves:['He dicho dónde y cuándo pasó.','He contado algo curioso y cómo terminó.','He revisado las frases y los signos de puntuación.'],
   periodico:['El titular cuenta la noticia en pocas palabras.','Se entiende qué, quién, cuándo y dónde.','He separado los hechos de mi opinión.'],
   rocas:['He usado first, then y finally.','He explicado cómo cambió la roca.','He leído mi explicación en voz alta.'],
   plants:['He mencionado las raíces y las hojas en inglés.','He usado sunlight, water y carbon dioxide.','He explicado qué produce la planta.']
 };
 if(!criteria[a.id])return '';
 const memo=drafts[a.id]??={body:'',ticks:[]};
 return `<details class="notebook"><summary>Escribir y revisar</summary>
 <label for="draft">Mi borrador</label>
 <textarea id="draft" rows="5" maxlength="1600" lang="${['plants','rocas'].includes(a.id)?'en':'es'}" data-notebook="${a.id}" placeholder="Empieza aquí…" autocomplete="off" spellcheck="false">${esc(memo.body)}</textarea>
 <p class="note">Solo en esta pestaña hasta que la recargues o cierres. Puedes copiarlo a tu cuaderno.</p>
 ${criteria[a.id].map((c,i)=>`<label class="tick"><input type="checkbox" data-notebook="${a.id}" data-n="${i}" ${memo.ticks[i]?'checked':''}>${esc(c)}</label>`).join('')}
 <p>Léelo con alguien de tu familia. La revisión es tuya y no suma estrellas.</p></details>`;
}
document.addEventListener('input',e=>{
 const el=e.target, id=el.dataset.notebook;
 if(!id)return;
 if(el.type==='checkbox')drafts[id].ticks[Number(el.dataset.n)]=el.checked;
 else drafts[id].body=el.value;
});
function overview(a,selected){
 const d=stat(a), f=Motor.fresh(state,a);
 let b=selected??Object.values(state.active).find(s=>s.aid===a.id&&s.b!=='repaso')?.b??f;
 let r=a.rounds[b];
 const playing=state.active[a.id+'/'+b];
 const more=`<div class="stack">${a.rounds.map((block,i)=>`<button data-act="study" data-id="${a.id}" data-block="${i}" class="route" aria-pressed="${i===b}"><span class="roundindex">${done(a,i)===block.qs.length?icon('check'):i+1}</span><span>${block.name}</span><span class="routecount">${done(a,i)} / ${block.qs.length}</span></button>`).join('')}</div>`;
 main.innerHTML=`<div class="narrow">
 ${back(catalogId(),favoriteOnly?'Mis favoritas':'Mis aventuras')}
 <div class="overview"><img src="assets/${a.id}.webp" alt=""><div>${badge(a)}<h1>${a.title}</h1>
 <p>${d.done.length} de ${a.all.length} retos resueltos</p></div>${heart(a)}</div>
 <section class="lesson" tabindex="-1">
 <div class="eyebrow">${icon('book')}Estudia · Bloque ${b+1} de ${a.rounds.length}</div><h2>${r.name}</h2><p>${r.lesson}</p>
 <div class="actions"><a class="primary" href="#reto/${a.id}/${b}">${icon('play')}${playing?'Continuar':done(a,b)===r.qs.length?'Volver a practicar':'Practicar'} · ${plural(r.qs.length,'reto')}</a>
 ${d.review.length?`<a class="light" href="#reto/${a.id}/repaso">Repasar (${d.review.length})</a>`:''}</div>
 </section>
 ${a.rounds.length>1?`<h2>Elige un bloque</h2>${more}`:''}
 <details class="extension"><summary>${icon('bulb')}Explícalo con tus palabras</summary><p>${a.end}</p>
 ${notebook(a)}<p>Cuéntalo en voz alta, en papel o en tres viñetas. Da un ejemplo y explica por qué.</p>${Estudio.link(a)}</details>
 <a class="source" href="${base+encodeURI(a.source)}" target="_blank" rel="noopener noreferrer">${icon('book')}${a.id==='espana'?'Leer la teoría original':'Abrir la actividad original'} · Nueva pestaña</a>
 </div>`;
 if(selected!==undefined){$('.lesson').focus({preventScroll:true});$('.lesson').scrollIntoView({block:'center'})}
}

function exercise(a,s){
 const q=a.lookup[s.keys[s.i]],b=Number(q.key.split('-')[0]),block=a.rounds[b],review=s.b==='repaso';
 const kind=q.kind,short=kind==='number'||kind==='text',wrong=s.miss.includes(q.key),help=s.help.includes(q.key);
 let values=[],choices='',instruction='',lastIndex=-1;
 const opts=kind==='order'?q.items:q.options;
 if(short){
   choices=`<label class="typed"><span class="sr">Tu respuesta</span><input id="typed" placeholder="${kind==='number'?'Escribe un número':'Escribe tu respuesta'}" maxlength="60" autocomplete="off" spellcheck="false" autocapitalize="off" inputmode="${kind==='number'?'decimal':'text'}"><strong>${esc(q.unit||'')}</strong></label>`;
 }else if(kind==='match'){
   instruction='Elige la pareja de cada elemento.';
   choices=q.pairs.map(([l],i)=>`<label class="pair"><span>${esc(l)}</span><select data-i="${i}"><option value="">Elige…</option>${Motor.shuffle(q.pairs).map(([,v])=>`<option value="${esc(v)}">${esc(v)}</option>`).join('')}</select><span class="matched"></span></label>`).join('');
 }else{
   if(kind==='order')instruction='Pulsa en orden. Vuelve a pulsar para quitar un paso.';
   if(kind==='multi')instruction='Puedes marcar varias respuestas.';
   let list=Motor.shuffle(opts);
   if(kind==='order'&&list.every((v,i)=>v===opts[i]))list.reverse();
   choices=list.map((v,j)=>`<button type="button" class="option" aria-pressed="false" data-v="${esc(v)}"><span>${kind==='order'||kind==='multi'?'':String.fromCharCode(65+j)}</span><b>${esc(v)}</b></button>`).join('');
 }
 const number=s.i+1;
 main.innerHTML=`<div class="game">
 <div class="gamehead"><div class="gametitle"><img src="assets/${a.id}.webp" alt=""><div><span>${esc(a.title)}</span><strong>${review?'Repaso':esc(block.name)}</strong></div></div>
 <a class="pause" href="#inicio">${icon('close')}Salir</a></div>
 <div class="bar"><span>Reto ${number} de ${s.keys.length}</span>${meter(s.i+(s.solved?1:0),s.keys.length,'Avance del bloque')}</div>
 <section class="task">
 <h1 tabindex="-1" lang="${a.id==='plants'?'en':'es'}">${esc(q.prompt)}</h1>
 ${q.reading?`<blockquote>${esc(q.reading)}</blockquote>`:''}
 ${q.figure?figure(q.figure):''}
 <form id="answer">
 ${instruction?`<p class="instruction">${instruction}</p>`:''}
 <div class="choices ${kind}" lang="${a.id==='plants'?'en':'es'}">${choices}</div>
 <div id="feedback" aria-live="polite"></div>
 <div class="taskfoot"><button type="button" id="hint" class="light">${Estudio.personaje(2,'hound')}Ver pista</button>
 <button class="primary" id="check" type="submit" disabled>Comprobar</button></div>
 </form></section><a class="source" href="#aventura/${a.id}/${b}">${icon('book')}Estudiar este bloque</a>
 </div>`;
 const form=$('#answer'), btn=$('#check'), hint=$('#hint'), box=$('#feedback'), options=$$('.option'),fields=$$('.pair select');
 const get=()=>short?$('#typed').value.trim():kind==='match'?fields.map(el=>el.value):kind==='choice'?values[0]:values;
 function availability(){
   btn.disabled=short?!get():kind==='match'?!get().every(Boolean):kind==='order'?values.length!==opts.length:!values.length;
 }
 function selected(){
   options.forEach((op,j)=>{
     let pos=values.indexOf(op.dataset.v);
     op.setAttribute('aria-pressed',String(pos!==-1));
     if(kind==='order')op.firstElementChild.textContent=pos===-1?'':pos+1;
     if(kind==='multi')op.firstElementChild.innerHTML=pos===-1?'':icon('check');
     op.classList.remove('invalid');
   });
   availability();
 }
 function assist(attempt=false){
   Motor.hint(state,s,attempt);save();
   box.innerHTML=`<div class="helpbox">${Estudio.personaje(2,'hint-face')}<div><strong>${attempt?'Preta te da una pista':'Una pista de Preta'}</strong><p>${esc(q.hint)}</p></div></div>`;
   hint.hidden=true;
   if(attempt){
    if(short){$('#typed').select();btn.disabled=true}
    else if(kind==='match'){
      fields.forEach((el,i)=>{if(el.value===q.pairs[i][1]){el.disabled=true;el.parentElement.classList.add('matched-field')}else el.value='';showPair(el)});
      availability();
    }else{
      const e=options[lastIndex];values=[];selected();
      if(kind==='choice'&&e){e.classList.add('invalid');e.disabled=true;e.firstElementChild.innerHTML=icon('close')}
    }
   }
   if(attempt){
     const key=kind==='match'?q.pairs.map(([x,y])=>x+' · '+y):kind==='order'?q.items:kind==='multi'?q.answers:[q.answer.replace('.',',')];
     const guide=document.createElement('details');
     guide.className='explain';
     guide.innerHTML='<summary>Ver la solución</summary><p>'+esc(q.why)+'</p><ol>'+key.map(x=>'<li>'+esc(x)+'</li>').join('')+'</ol><p>Tapa la solución e inténtalo otra vez.</p>';
     box.append(guide);
   }
   box.scrollIntoView({block:'nearest'});
 }
 function solved(){
   $('#cabecera .stars strong').textContent=count('done');
   $('#cabecera .stars').setAttribute('aria-label','Mi progreso, '+plural(count('done'),'estrella'));
   $('.bar progress').value=number;
   const good=kind==='choice'?[q.answer]:kind==='multi'?q.answers:q.items;
   for(const option of options){
     const idx=good.indexOf(option.dataset.v);
     option.disabled=true;option.setAttribute('aria-pressed',String(idx!==-1));
     if(idx!==-1){
       option.classList.add('valid');
       option.firstElementChild.innerHTML=kind==='order'?String(idx+1):icon('check');
       if(kind==='order')option.style.order=idx;
     }
   }
   if(short){$('#typed').value=q.answer.replace('.',',');$('#typed').disabled=true;$('#typed').classList.add('valid')}
   fields.forEach((el,i)=>{el.value=q.pairs[i][1];showPair(el);el.disabled=true;el.parentElement.classList.add('matched-field')});
   box.innerHTML=`<div class="great">${Estudio.personaje(1,'hint-face')}<div><strong>${s.miss.includes(q.key)?'¡Lo has conseguido, Gabri!':'¡Muy bien, Gabri!'}</strong><p>${esc(q.why)}</p></div></div>`;
   hint.hidden=true;btn.disabled=false;btn.textContent=number===s.keys.length?'Ver resultado':'Siguiente';
   btn.focus({preventScroll:true});btn.scrollIntoView({block:'nearest'});
 }
 function showPair(el){
   const last=el.nextElementSibling;
   last.textContent=el.value.length>23?el.value:'';
 }
 fields.forEach(x=>x.onchange=()=>showPair(x));
 form.oninput=availability;
 options.forEach((op,i)=>{op.onclick=()=>{
   if(s.solved)return;
   lastIndex=i;
   const v=op.dataset.v;
   if(kind==='choice')values=[v];
   else if(values.includes(v))values=values.filter(x=>x!==v);
   else values.push(v);
   selected();
 }});
 hint.onclick=()=>assist();
 form.onsubmit=e=>{
   e.preventDefault();
   if(s.solved){
     const end=Motor.next(state,s);save();
     if(end){state.result=s;save();navigate('resultado/'+a.id,true)}
     else{exercise(a,s);scrollTo(0,0);$('.task h1').focus({preventScroll:true})}
     return;
   }
   if(btn.disabled)return;
   if(Motor.answer(state,s,a,get())){save();solved()}else assist(true);
 };
 if(s.solved)solved();
 else if(help)assist(wrong);
}
function result(a){
 const s=state.result;
 if(!s||s.aid!==a.id){overview(a);return}
 const n=s.keys.length,clear=n-s.help.length,d=stat(a);
 const finished=d.done.length===a.all.length;
 const next=a.rounds.findIndex(r=>r.qs.some(q=>!d.done.includes(q.key)));
 const nextHref=d.review.length?'reto/'+a.id+'/repaso':next>=0?'aventura/'+a.id+'/'+next:'inicio';
 main.innerHTML=`<div class="narrow win">
 <div class="winart">${Estudio.personaje(0,'coach')}${icon('star')}${icon('star')}${icon('star')}</div>
 <h1>${finished&&!d.review.length?'¡Aventura completada!':s.b==='repaso'?'¡Repaso terminado!':'¡Bloque completado!'}</h1>
 <p>${esc(a.title)}</p>
 <div class="resultstats"><span><strong>${n} de ${n}</strong>Resueltos</span><span><strong>${clear} de ${n}</strong>Sin ayuda</span></div>
 <div class="say"><strong>${icon('bulb')}Un último reto</strong><p>${esc(a.end)}</p>${notebook(a)}${Estudio.link(a,"Contarlo en un cómic")}</div>
 ${d.review.length?`<p>Hay ${plural(d.review.length,'reto')} para volver a intentar sin pistas. Tus estrellas se quedan contigo.</p>`:''}
 <div class="actions"><a class="primary" href="#${nextHref}">${d.review.length?'Repasar sin pistas':next>=0?'Siguiente bloque':'Más aventuras'}</a>
 <a class="light" href="#progreso">Mi progreso</a></div><a href="#inicio" class="source">Volver a inicio</a></div>`;
}
function settings(){
 dialog.innerHTML=`<div class="shelfhead"><h2 id="modal-title">Tu rincón</h2><button class="pause" data-act="close" aria-label="Cerrar">${icon('close')}</button></div>
 <p>Elige una aventura, lee la ficha y pulsa <strong>Practicar</strong>. Preta te da pistas y Dudu te ayuda a entender las respuestas. En <strong>Mi estudio</strong> puedes inventar un cómic con los dos.</p>
 <p>En <strong>Top Gamer</strong> puedes entrenar con tus juegos favoritos. Tus récords se guardan aparte de las estrellas del cole.</p>
 <label class="large"><input type="checkbox" ${state.big?'checked':''} id="large"> Letra grande</label>
 <p class="subtle">${local?'Las estrellas, favoritas y cómics se guardan en este navegador.':'El progreso solo dura mientras la página siga abierta.'}</p>
 <div class="stack"><a href="familias.html" class="light">Guía para la familia</a><button type="button" data-act="confirm" class="forget">Borrar mi progreso</button></div>`;
 $('#large').onchange=e=>{state.big=e.target.checked;document.documentElement.classList.toggle('big',state.big);save()};
 dialog.showModal();
}
function navigate(id,replace=false){
 if(replace){history.replaceState(null,'','#'+id);render()}
 else if(location.hash==='#'+id)render();
 else location.hash=id;
}
function render(){
 Cuarto.cerrar();
 if(dialog.open)dialog.close();
 let [page,id,k]=location.hash.slice(1).split('/'),a=byId[id];
 if(!['inicio','favoritas','progreso','estudio','comic','aventura','reto','resultado','top-gamer'].includes(page)||(!a&&['aventura','reto','resultado'].includes(page)))page='inicio';
 if((page==='inicio'||page==='favoritas')&&favoriteOnly!==(page==='favoritas')){filter='grid';query=''}
 view=page;
 document.body.dataset.view=page;
 header();
 const playing=page==='reto'||(page==='top-gamer'&&TopGamer.find(id)!=null);
 document.body.classList.toggle('playing',playing);
 footer.hidden=playing;
 document.title=(page==='comic'?'Mi cómic':page==='estudio'?'Mi estudio':a?.title||(page==='favoritas'?'Favoritas':page==='progreso'?'Mi progreso':'Inicio'))+' · El Rincón de Gabri';
 const b=a&&/^\d+$/.test(k||'')&&a.rounds[+k]?+k:undefined;
 if(page==='top-gamer')TopGamer.open(id);
 else if(page==='estudio'||page==='comic')Estudio.open(id,page==='comic');
 else if(page==='progreso')progress();
 else if(page==='aventura')overview(a,b);
 else if(page==='resultado')result(a);
 else if(page==='reto'){
   const s=Motor.begin(state,a,k==='repaso'?k:b??Motor.fresh(state,a));
   if(!s){navigate('aventura/'+id,true);return}
   save();exercise(a,s);
 }else catalog();
 main.focus({preventScroll:true});
 if(page==='reto'&&state.active[state.last]?.solved){$('#check').scrollIntoView({block:'nearest'})}
 else scrollTo(0,0);
 if(page==='estudio'&&id==='libre'&&k==='cuarto'){
   history.replaceState(null,'','#estudio/libre');
   Estudio.ampliar(0);
 }
}
document.addEventListener('click',e=>{
 const target=e.target.closest('[data-act]');if(!target){
   if(e.target.closest('.skip')){
     e.preventDefault();main.focus();main.scrollIntoView();return;
   }
   if(e.target.closest('.brand, nav a[href="#inicio"]')){filter='grid';query='';if(view==='inicio')catalog()}
   return;
 }
 const {act,id,block}=target.dataset;
 if(act==='all'){
   filter='grid';query='';navigate('inicio');
 }else if(act==='settings')settings();
 else if(act==='confirm'){
   dialog.innerHTML=`<h2 id="modal-title">¿Empezar de cero?</h2><p>Esto borrará las estrellas, los repasos, las partidas, los récords de Top Gamer, los cómics y las favoritas de este portal en este navegador.</p><div class="actions"><button data-act="close" class="light">Cancelar</button><button data-act="erase" class="forget">Sí, borrar todo</button></div>`;
   dialog.querySelector('button').focus();
 }else if(act==='close')dialog.close();
 else if(act==='erase'){
   Object.keys(drafts).forEach(id=>delete drafts[id]);state=Motor.empty();document.documentElement.classList.remove('big');save();query='';filter='grid';navigate('inicio',true);report('Progreso borrado');
 }else if(act==='filter'){filter=id;drawCards()}
 else if(act==='surprise'){
   const list=filtered();
   if(list.length)navigate('aventura/'+list[Math.floor(Math.random()*list.length)].id);
 }else if(act==='fav'){
   state.favorites=isFav(id)?state.favorites.filter(v=>v!==id):[...state.favorites,id];save();
   report(isFav(id)?'Guardada en favoritas':'Quitada de favoritas');
   if(view==='favoritas'){drawCards();($('#grid button')||$('.search input')).focus({preventScroll:true})}
   else{target.outerHTML=heart(byId[id]);document.querySelector('[data-act=fav][data-id="'+id+'"]')?.focus({preventScroll:true})}
 }else if(act==='study'){
   history.replaceState(null,'','#aventura/'+id+'/'+block);
   overview(byId[id],Number(block));
 }
});
async function init(){
 try{
  const response=await fetch('retos.json');
  if(!response.ok)throw Error();
  adventures=Motor.prepare(await response.json());
  byId=Object.fromEntries(adventures.map(a=>[a.id,a]));
 }catch(e){main.innerHTML='<div class="empty"><h1>No se han cargado las aventuras</h1><p>Comprueba la conexión y vuelve a intentarlo.</p><a class="primary" href="./">Cargar de nuevo</a></div>';return}
 try{
   const stored=JSON.parse(localStorage.getItem(storageKey));
   if(stored?.byId&&stored.active&&Array.isArray(stored.favorites))state=stored;
 }catch{}
 document.documentElement.classList.toggle('big',state.big);
 save();render();window.addEventListener('hashchange',render);
 window.addEventListener('focus',()=>{
   if(!local)return;
   try{
    const next=localStorage.getItem(storageKey);
    if(!next||next===lastStorage)return;
    const updated=JSON.parse(next);
    if(!updated.byId||!updated.active||!Array.isArray(updated.favorites))return;
    state=updated;lastStorage=next;
    document.documentElement.classList.toggle('big',state.big);
    if(view==='reto'&&!state.active[location.hash.split('/').slice(1).join('/')])navigate('inicio',true);
    else render();
   }catch{}
 });
}
init();
