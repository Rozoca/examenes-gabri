'use strict';
const Cuarto=(()=>{
 const sala=document.getElementById('cuarto');
 const libro=document.getElementById('historia');
 const historias=[
 {id:'cuarto',genre:'A todo color',icon:'pad',title:'El cuarto de Gabri',short:'Cuarto',p:'Gabri busca un atajo en el mapa de Hallownest. A su espalda, Preta ya ha encontrado su tesoro. ¿Lo ves?',
 alt:'Gabri, de espaldas y con los cascos puestos, estudia una guía de Hollow Knight. En su cuaderno ha dibujado la ruta. En la pared hay tres historias de Gabri, Dudu y Preta. A la derecha, Preta muerde una estrella amarilla en la cama.'},
 {id:'rescate',genre:'Cine en casa',icon:'cine',title:'El rescate del caballo',short:'Rescate',p:'El caballo cuelga de un hilo. Gabri graba y Dudu mueve a Spider-Gwen. ¿Quién se ha colado en el plano?',
 alt:'Spider-Gwen sujeta un caballo de juguete con un hilo blanco. Gabri graba y Dudu maneja la figura. Preta pasa por debajo y se lleva al caballo a lomos. Los dos amigos se ríen.'},
 {id:'estrella',genre:'Detectives',icon:'lupa',title:'La estrella perdida',short:'Misterio',p:'Ayer la estrella dormía encima de Pikachu. Hoy solo queda una pista. ¿La has visto antes que Dudu?',
 alt:'Preta mira la estrella de peluche que está sobre Pikachu, al lado de Kirby. La estrella desaparece. Dudu examina una pelusa con una lupa. Los dos amigos encuentran a Preta dormida sobre la estrella y guardan silencio.'},
 {id:'circuito',genre:'Top Gamer',icon:'meta',title:'La carrera bajo la cama',short:'Carrera',p:'Una pelota rueda bajo la cama y aparece un circuito secreto. Dudu pisa a fondo. ¡Preta ya va en cabeza!',
 alt:'Gabri y Dudu encuentran un coche de juguete y la pelota de Preta bajo la cama. Imaginan que conducen por una cueva de caminos flotantes. Preta cruza la meta con la pelota mientras Gabri graba la carrera.'}
];
 const [cuarto,...tiras]=historias;
 const rodaje={id:'manga',title:'El rodaje de Preta',alt:'Gabri prepara sus muñecos frente a la cámara en su habitación. Preta aparece con la pelota entre los dientes. Dudu y Gabri la enfocan. La perrita se acerca tanto que tapa la cámara y los dos se parten de risa.'};
 const foto='<img src="assets/cuarto.webp" alt="'+cuarto.alt+'" width="1672" height="941" fetchpriority="high">';
 function laminas(){
   return tiras.map(t=>'<button type="button" class="lamina '+t.id+'" data-cuarto="'+t.id+'" aria-label="Leer '+t.title+'" title="'+t.title+'" aria-haspopup="dialog" aria-controls="historia"></button>').join('');
 }
 function portada(){
   return '<div class="manga-abrir">'+
    '<button type="button" class="ilustracion" data-cuarto="abrir" aria-haspopup="dialog" aria-controls="cuarto" aria-label="Ampliar la habitación y leer los mangas">'+foto+'</button>'+laminas()+'</div>';
 }
 function leer(t){
   const src='assets/'+t.id+'.webp';
   const dibujo=t.id==='manga'?'<div class="manga-page" role="img" aria-label="'+t.alt+'"><div></div><div></div><div></div></div>':
    '<div class="pagina-larga"><img alt="'+t.alt+'" src="'+src+'" width="1774" height="887"></div>'+
    '<div class="columnas" role="img" aria-label="'+t.alt+'">'+[0,1,2].map(()=>'<div aria-hidden="true"><img src="'+src+'" alt=""></div>').join('')+'</div>';
   libro.innerHTML='<div class="cabeza-cuarto"><h2 id="historia-titulo">'+t.title+'</h2><button class="pause" data-cuarto="volver" type="button" aria-label="Cerrar historia">'+icon('close')+'</button></div>'+dibujo+
    '<div class="pie-historia"><button type="button" data-cuarto="volver" class="light">'+icon('home')+'Volver al cuarto</button></div>';
   libro.showModal();libro.scrollTop=0;
 }
 let punto='todo';
 function acercar(destino,desplazar){
   const escena=sala.querySelector('.vista-cuarto'), ilustracion=escena.querySelector('.mural');
   punto=destino;
   const [x,y]={gabri:[.21,.53],mapa:[.46,.53],preta:[.88,.75],todo:[0,0]}[destino];
   escena.classList.toggle('cerca',!!x);
   const centrar=()=>escena.scrollTo({left:ilustracion.offsetWidth*x-escena.clientWidth/2,top:ilustracion.offsetHeight*y-escena.clientHeight/2,behavior:desplazar&&!matchMedia('(prefers-reduced-motion: reduce)').matches?'smooth':'instant'});
   const img=ilustracion.querySelector('img');
   if(img.complete)centrar();else img.onload=centrar;
 }
 function abrir(){
   sala.innerHTML='<div class="cabeza-cuarto"><h2 id="cuarto-titulo">El cuarto de Gabri</h2><button type="button" data-cuarto="cerrar" class="pause" aria-label="Cerrar el cuarto">'+icon('close')+'</button></div>'+
    '<div class="vista-cuarto" role="region" aria-label="Habitación de Gabri" tabindex="0"><div class="mural">'+foto+laminas()+'</div></div>'+
    '<div class="acercar" role="group" aria-label="Explorar la habitación">'+['Gabri','El mapa','Preta','Todo'].map((txt,i)=>'<button type="button" data-zoom="'+['gabri','mapa','preta','todo'][i]+'">'+txt+'</button>').join('')+'</div>'+
    '<p class="pista-cuarto">Toca las viñetas de la pared para leer los tres mangas.</p>'+
    '<button type="button" data-cuarto="manga" class="extra-cuarto" aria-haspopup="dialog">'+icon('cine')+'Ver también El rodaje de Preta</button>';
   sala.showModal();sala.scrollTop=0;
   acercar(matchMedia('(max-width:720px) and (orientation:portrait)').matches?'mapa':'todo',false);
 }
 function cerrar(){if(libro.open)libro.close();if(sala.open)sala.close()}
 document.addEventListener('click',e=>{
   const boton=e.target.closest('button[data-cuarto],button[data-zoom]');
   if(!boton)return;
   const {cuarto:accion,zoom}=boton.dataset;
   if(zoom)acercar(zoom,true);
   else if(accion==='abrir')abrir();
   else if(accion==='cerrar')cerrar();
   else if(accion==='volver')libro.close();
   else {
     const historia=[...tiras,rodaje].find(t=>t.id===accion);
     if(historia)leer(historia);
   }
 });
 for(const el of [sala,libro])el.addEventListener('click',e=>{
   if(e.target!==el)return;
   const r=el.getBoundingClientRect();
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)el.close();
 });
 window.addEventListener('resize',()=>{if(sala.open)acercar(punto,false)});
 return {portada,cerrar};
})();
