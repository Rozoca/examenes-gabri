'use strict';
// A three-panel storyboard. All text is written locally, no camera or account required.
const Estudio=(()=>{
 const nombres=['Gabri','Dudu','Preta'];
 const escenarios=['Mi cuarto','La cueva','El tatami','La Luna'];
 const descripciones=[
   'El cuarto de Gabri al atardecer. Tres trofeos, sus figuras y el mando azul y rojo en las baldas. En el escritorio, el micrófono listo para grabar. Un cojín de estrella sobre la cama hecha.',
   'Una gruta de cristales de colores con un portal brillante al fondo.',
   'Un tatami con un kimono y medallas. Al fondo se ve la bahía de Río.',
   'Un cohete en la superficie de la Luna. La Tierra brilla entre las estrellas.'
 ];
 function ampliar(n){
   if(!Number.isInteger(n)||!escenarios[n])return;
   dialog.innerHTML=`<div class="shelfhead"><h2 id="modal-title">${escenarios[n]}</h2>
     <button class="pause" data-act="close" aria-label="Cerrar">${icon('close')}</button></div>
     <div class="solo-escenario" role="img" aria-label="${esc(descripciones[n])}">
       <div class="escenario sitio${n}"></div>
     </div>`;
   dialog.showModal();
 }
 const pasos=['Inicio','Problema','Final'];
 const ideas={
  libre:['La pelota de otro mundo',0,1,3,'¡Cámara y acción! Preta, trae la pelota.','¡Gabri! La pelota ha abierto un portal.','¡Guau! ¿Quién ha dejado mi pelota en la Luna?'],
  figuras:['La puerta de cinco lados',0,1,1,'¡Dudu! La puerta tiene cinco lados y mi llave solo cuatro.','¿Y si cortamos una esquina de la llave cuadrada?','¡Guau! Un lado nuevo… ¡y la puerta se abre!'],
  palabras:['Se busca un héroe',0,0,2,'¡Mi figura favorita ha desaparecido!','¿Cómo es? Hay un montón de héroes en la estantería.','¡Guau! Aquí está el pequeño de la capa roja.'],
  rocas:['El misterio de la roca',1,1,3,'First, our rock was hot, liquid magma.','Then it cooled. What happened next?','It became solid rock. Let’s find another one!'],
  tiempo:['El castillo del tiempo',0,1,1,'La cámara nos ha llevado a la Edad Media.','No hay reloj. ¿Cómo sabemos si ya es de noche?','¡Guau! Se han cerrado las puertas de la muralla.'],
  llaves:['Las llaves de Preta',2,0,0,'Ayer, después del entrenamiento, perdí mis llaves.','Miré en la mochila. ¡Solo había una pelota!','¡Guau! ¿Hacemos un intercambio?'],
  expedicion:['Rescate en la cima',1,1,3,'¿Cómo salimos de la montaña? Hay dos túneles.','Mi mapa marca el camino que va al norte.','¡Guau! Encontré la brújula. ¡Rumbo al cohete!'],
  periodico:['La noticia del día',0,1,1,'¡Preta ha encontrado una cueva de cristales!','¡Espera! A la noticia le faltan el lugar y la fecha.','¡Guau! Hoy, en el túnel de debajo de la cama.'],
  mundial:['Rumbo a Río',0,2,2,'¡Nos toca rodar en Brasil! ¿Qué llevamos?','Un balón, un mapa… ¿Qué suena ahí?','¡Guau! Es el berimbau de la rueda de capoeira.'],
  estrellas:['La luz prestada',0,3,3,'La Luna brilla mucho esta noche.','¿De dónde viene tanta luz si la Luna no es una estrella?','¡Guau! Refleja la luz del Sol.'],
  luna:['La cuenta atrás',3,3,0,'Necesitamos 8 litros de combustible para volver.','¡Solo quedan 5! ¿Cuántos nos faltan?','¡Guau! Encontré 3 litros. ¡A casa!'],
  plants:['A seed in space',3,3,0,'My seed has roots but no leaves yet.','How can the plant make food in the dark?','Let’s take it home and give it sunlight!'],
  roma:['Un rodaje en Hispania',0,1,1,'Hay que llevar agua hasta la ciudad romana.','¿Cómo cruzamos el valle sin que se pierda el agua?','¡Guau! Sigamos los arcos del acueducto.'],
  espana:['Al otro lado del mapa',0,1,0,'Quiero viajar desde España hasta Portugal.','El mapa se ha girado. ¿Qué dirección buscamos?','¡Guau! Al oeste. ¡Ya podemos salir!'],
  calculo:['El tesoro en bloques',1,1,0,'Tengo seis cofres con nueve cristales en cada uno.','¡No nos da tiempo a contarlos uno a uno!','¡Guau! Seis por diez menos seis… ¡54!'],
  verbos:['Our movie premiere',0,2,0,'Yesterday I saw a superhero film.','Have you seen our new film yet?','Yes! I have seen it three times.'],
  fiesta:['Un cumple de película',0,0,0,'Tenemos 12 entradas para 3 equipos.','¡Todos queremos el mismo número! ¿Qué hacemos?','¡Guau! Cuatro para cada uno. ¡Que empiece la peli!']
 };
 function personaje(n,extra=''){
   return '<span class="retrato '+extra+'" aria-hidden="true"><span class="actor actor'+n+'"></span></span>';
 }
 function modelo(id){
  const [title,...parts]=ideas[id];
  return {title,frames:partes(parts)};
 }
 function partes(p){return [0,1,2].map((who,i)=>({who,where:p[i],line:p[i+3]}))}
 function frame(f,i,mini=false){
  return `<div class="plano ${i===1?'invertido':''}"><div aria-hidden="true" class="escenario sitio${f.where}"></div>
  ${personaje(f.who,'interprete')}<div class="bocadillo"><strong>${nombres[f.who]}</strong><span>${esc(f.line.trim()||'…')}</span></div>
  <span class="sr">En ${esc(escenarios[f.where])}</span></div>`;
 }
 function link(a,word='Crear un cómic'){
   return `<a href="#estudio/${a.id}" class="studio-link">${icon('cine')}${state.comics?.[a.id]?'Seguir mi cómic':word}</a>`
 }
 function open(id,read=false,step=0){
  const saved=state.comics??={};
  if(!Object.hasOwn(ideas,id))id=Object.hasOwn(ideas,state.latestComic)?state.latestComic:'libre';
  let book=saved[id]||modelo(id);
  const title=book.title.trim()||'Mi aventura';
  const baseKey=id;
  function persist(){
    saved[id]=book; state.latestComic=id;save();
  }
  if(read){
    main.innerHTML=`<article class="reader"><div class="cinema-bar"><a class="light" href="#estudio/${id}">${icon('pencil')}Editar</a>
      <button class="light" id="printComic">${icon('print')}Imprimir</button></div><div class="reader-sheet">
      <div class="overline">${icon('cine')}Una historia de Gabri</div>
      <h1>${esc(title)}</h1>${book.frames.map((f,i)=>frame(f,i)).join('')}<div class="fin">FIN</div></div>
      <div class="actions"><a href="#estudio/${id}" class="primary">${icon('pencil')}Volver al estudio</a><a href="#inicio" class="light">Inicio</a></div>
      </article>`;$('#printComic').onclick=()=>window.print();return;
  }
  let index=[0,1,2].includes(step)?step:0;
  let stage=book.frames[index];
  const msg=byId[id]?'Idea para tu guion · '+byId[id].end:'Elige quién habla, cambia el escenario y escribe tu historia.';
  main.innerHTML=`<div class="wrap studio"><div class="studio-header">
  <div><h1>Mi estudio</h1><p>${esc(msg)}</p></div>
  <button class="choose-story" id="stories">${icon('shelfBooks')}Mis guiones${icon('down')}</button></div>
  <section class="cut">
  <div class="cuthead"><label><span class="sr">Título del cómic</span><input id="movieTitle" maxlength="35" placeholder="Ponle un título" value="${esc(book.title)}" autocomplete="off">${icon('pencil')}</label>
  <a class="primary" href="#comic/${id}">${icon('book')}Leer cómic</a></div>
  <div class="workbench"><div class="monitor">
   <div role="group" aria-label="Viñeta" class="pistas">${pasos.map((name,i)=>`<button data-scene="${i}" aria-pressed="${index===i}"><b>${i+1}</b>${name}</button>`).join('')}</div>
   <div id="rush">${frame(stage,index)}</div>
   <label for="line" class="guion">¿Qué dice ${nombres[stage.who]}?</label>
   <div class="line"><textarea maxlength="88" id="line" rows="2" placeholder="Escribe su frase…" autocomplete="off">${esc(stage.line)}</textarea><span id="quota">${stage.line.length}/88</span></div>
  </div>
  <div class="casting"><h2>Personaje</h2>
  <div class="people" role="group" aria-label="Personaje">${nombres.map((name,n)=>`<button data-who="${n}" aria-pressed="${n===stage.who}">${personaje(n)}${name}</button>`).join('')}</div>
  <div class="set-heading"><h2>Escenario</h2>
    <button class="text-button" id="ampliar" aria-haspopup="dialog" aria-controls="panel">${icon('expand')}Ampliar<span class="sr"> escenario</span></button>
  </div>
  <div class="sets" role="group" aria-label="Escenario">${escenarios.map((name,n)=>`<button data-where="${n}" aria-pressed="${n===stage.where}"><span class="fondo"><span class="escenario sitio${n}"></span></span>${name}</button>`).join('')}</div>
  </div></div>
  <div class="cutfoot"><span id="saveMessage">${local?'Los cambios se guardan en este navegador.':'Los cambios duran hasta cerrar o recargar.'}</span>
  <button class="text-button" id="restore">${icon('review')}Restaurar ejemplo</button></div></section>
  ${byId[id]?`<a href="#aventura/${id}" class="back">${icon('book')}${esc(byId[id].title)}</a>`:''}</div>`;
  function redraw(){
    $('#rush').innerHTML=frame(stage,index);
    $$('.pistas button').forEach((el,i)=>el.setAttribute('aria-pressed',String(index===i)));
    $$('[data-who]').forEach((el,i)=>el.setAttribute('aria-pressed',String(stage.who===i)));
    $$('[data-where]').forEach((el,i)=>el.setAttribute('aria-pressed',String(stage.where===i)));
    $('.guion').textContent='¿Qué dice '+nombres[stage.who]+'?';
    $('#quota').textContent=stage.line.length+'/88';
  }
  function change(){
    persist();redraw();$('#saveMessage').textContent=local?'Guardado en este navegador.':'Los cambios duran hasta cerrar o recargar.';
  }
  $('#movieTitle').oninput=e=>{book.title=e.target.value;change()};
  $('#line').oninput=e=>{stage.line=e.target.value;change()};
  $$('.pistas button').forEach((el,i)=>el.onclick=()=>{
    index=i;stage=book.frames[i];$('#line').value=stage.line;redraw()
  });
  $$('[data-who]').forEach((el,i)=>el.onclick=()=>{stage.who=i;change()});
  $$('[data-where]').forEach((el,i)=>el.onclick=()=>{stage.where=i;change()});
  $('#ampliar').onclick=()=>ampliar(stage.where);
  $('#restore').onclick=()=>{
    dialog.innerHTML=`<h2 id="modal-title">¿Recuperar el ejemplo?</h2><p>Se borrarán tus cambios en este guion. Tus otras historias y tus estrellas se quedan contigo.</p>
    <div class="actions"><button data-act="close" class="light">Cancelar</button><button id="resetBook" class="forget">Restaurar</button></div>`;
    $('#resetBook').onclick=()=>{delete saved[id];save();dialog.close();open(baseKey);report('Ejemplo restaurado')};dialog.showModal();
  };
  $('#stories').onclick=()=>{
    const available=['libre',...adventures.map(a=>a.id)].sort((x,y)=>Number(!!saved[y])-Number(!!saved[x]));
    dialog.innerHTML=`<div class="shelfhead"><h2 id="modal-title">Mis guiones</h2><button class="pause" data-act="close" aria-label="Cerrar">${icon('close')}</button></div>
    <p>Un cómic por aventura. Puedes cambiar todas las frases.</p><div class="scripts">${available.map(key=>`<a href="#estudio/${key}" ${key===id?'aria-current="page"':''}><span>${saved[key]?'Guardado':'Ejemplo'} · ${byId[key]?.title||'Historia libre'}</span><b>${esc(saved[key]?.title?.trim()||ideas[key][0])}</b></a>`).join('')}</div>`;
    $$('.scripts a').forEach(el=>el.onclick=()=>dialog.close());dialog.showModal();
  };
 }
 return {open,link,personaje,modelo,ideas,ampliar};
})();
if(typeof module!=='undefined')module.exports=Estudio;
