'use strict';
const paths={
 home:'<path d="m3 10 8-7q1-1 2 0l8 7v9a2 2 0 0 1-2 2h-4v-7H9v7H5a2 2 0 0 1-2-2Z"/>',
 heart:'<path d="M12 21C9 18.5 2 14 2 8.5A5.5 5.5 0 0 1 12 5a5.5 5.5 0 0 1 10 3.5C22 14 15 18.5 12 21Z"/>',
 trophy:'<path d="M6 3h12v5c0 11-12 11-12 0ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7M12 16v5m-5 0h10"/>',
 star:'<path stroke="#ec9705" fill="#ffca22" d="M11 2.5a1 1 0 0 1 2 0l2.8 5.2 5.5 1a1 1 0 0 1 .6 1.8l-4 4.1.8 5.6a1 1 0 0 1-1.6 1.1L12 18.7l-5.1 2.6a1 1 0 0 1-1.6-1.1l.8-5.6-4-4.1a1 1 0 0 1 .6-1.8l5.5-1Z" stroke-width="1.25"/><path stroke="#fff3a1" d="m9.5 10 2.3-4.1" stroke-width="1.6"/>',
 play:'<path fill="currentColor" stroke="none" d="M5 4c0-2 2-3 3.5-2l13 8a2.3 2.3 0 0 1 0 4l-13 8C7 23 5 22 5 20Z"/>',
 dice:'<g transform="rotate(-14 12 12)"><rect x="3.3" y="3.3" width="17.4" height="17.4" rx="4"/><path d="M8 8h.1M16 8h.1M12 12h.1M8 16h.1M16 16h.1" stroke-width="2.8"/></g>',
 clock:'<circle cx="12" cy="12" r="9.3"/><path d="M12 6.7v5.5l4 2.4"/>',
 lens:'<circle cx="10.6" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 mates:'<rect x="4" y="2" width="16" height="20" rx="3" fill="currentColor" stroke="none"/><rect x="7" y="5" width="10" height="4" rx="1" stroke="none" fill="white"/><path d="M8 12.5h.1m3.9 0h.1m3.9 0h.1M8 17h.1m3.9 0h.1m3.9 0h.1" stroke="white" stroke-width="2.3"/>',
 lengua:'<path d="M3 4q6-2 9 2 3-4 9-2v15q-6-2-9 2-3-4-9-2Z" fill="currentColor"/><path d="M12 6v14" stroke="white" stroke-width="1.5"/>',
 naturales:'<path fill="currentColor" d="M5 18C-3 6 14 6 20 2q2 21-15 16Z"/><path d="M3 21 15 9"/><path stroke="white" d="M5.2 18.5 15 9" stroke-width="1.6"/>',
 sociales:'<circle cx="12" cy="12" r="10" fill="currentColor" stroke="none"/><g stroke="white" stroke-width="1.3"><ellipse cx="12" cy="12" rx="4.3" ry="9.4"/><path d="M2.4 12h19M4 6.9q8 2 16 0M4 17q8-2 16 0"/></g>',
 english:'<path d="M3 5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2h-7l-5 4v-4H5a2 2 0 0 1-2-2Z" fill="currentColor"/><path d="M7.4 10.5h.1m4.5 0h.1m4.5 0h.1" stroke="#fff" stroke-width="2.5"/>',
 mixed:'<path d="m12 2 10 5-10 5L2 7ZM2 12l10 5 10-5M2 17l10 5 10-5"/>',
 bolt:'<path d="M14 2 4.5 13h6.6L10 22l9.8-12H13z" fill="#ffc41d" stroke="#ed9411" stroke-width="1.5"/>',
 flag:'<path d="M5 22V4c6-5 8 4 15 0v10c-6 4-9-4-15 0"/>',
 book:'<path d="M2 4q6-2 10 2 4-4 10-2v15q-6-2-10 2-4-4-10-2ZM12 6v15"/>',
 close:'<path d="m6 6 12 12M6 18 18 6"/>', check:'<path d="m4 12 5 5L20 6"/>',
 bulb:'<path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9Zm1 4h4"/>',
 review:'<path d="M3 9a9 9 0 1 1 1 8M3 3v6h6"/>',
 mountain:'<path d="m2 20 8-16 5 10 3-5 5 11Z M7 11l3 2 3-2"/>',
 plane:'<path fill="white" d="m2 11 20-9-7 20-4-8Z"/><path d="M11 14 22 2"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 pin:'<circle cx="12" cy="10" r="3"/><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 0 1 16 0Z"/>'
};
function icon(id){return '<svg class="icon '+id+'" aria-hidden="true" focusable="false" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round">'+paths[id]+'</svg>'}
const labels={grid:'Todas',mates:'Mates',lengua:'Lengua',naturales:'Naturales',sociales:'Sociales',english:'Inglés',mixed:'Repaso'};
function figure(id){
const paths={
 cut:['Un cuadrado con una esquina cortada y las dos piezas separadas','<rect x="18" y="20" width="88" height="88"/><path class="mark" d="M78 20l28 28"/><polygon points="141,20 201,20 229,48 229,108 141,108"/><path d="M267 40h28v28Z"/><text x="62" y="131">Cuadrado</text><text x="185" y="131">Grande</text><text x="277" y="105">Pequeña</text>'],
 para:['Figura cerrada con dos lados horizontales y dos inclinados','<polygon points="58,116 220,116 262,25 100,25"/>'],
 open:['Una línea de segmentos con un hueco visible','<polyline fill="none" points="76,115 226,115 252,25 102,25 87,73"/>'],
 'angle(0)':['Ángulo con una abertura menor que la de una esquina de papel','<path d="m202 24-100 91h145"/><path class="mark" d="M135 115A33 33 0 0 0 126.4 92.8"/>'],
 'angle(1)':['Ángulo con un pequeño cuadrado en el vértice','<path d="M98 20v95h134"/><path class="mark" d="M98 93h22v22"/>'],
 'angle(2)':['Un rayo horizontal a la derecha y otro hacia arriba a la izquierda','<path d="m80 24 70 91h112"/><path class="mark" d="M185 115A35 35 0 0 0 128.7 87.3"/>'],
 triangle:['Un triángulo con dos lados iguales y un ángulo de 110 grados','<polygon points="38,120 160,34.6 282,120"/><path d="m93 70 10 15m124-15-10 15"/><path class="mark" d="M135.4 51.8A30 30 0 0 0 184.6 51.8"/><text x="160" y="96">110°</text>'],
 straight:['Una recta dividida en dos ángulos. Uno mide 135 grados y el otro es desconocido.','<path d="M30 115h260m-130 0 85-85"/><path class="mark" d="M117 115A43 43 0 0 1 190.4 84.6M182 93a31 31 0 0 1 9 22"/><text x="102" y="63">135°</text><text x="222" y="104">?</text>']
};
let [label,body]=paths[id];return '<svg class="shape" viewBox="0 0 320 144" role="img" aria-label="'+label+'">'+body+'</svg>';
}

Object.assign(paths,{
 gamepad:'<path d="M8 5h8c3 0 4 2 5 6l1 5c.6 3.4-2.6 5-4.9 2.4L14.9 16H9.1l-2.2 2.4C4.6 21 1.4 19.4 2 16l1-5c1-4 2-6 5-6Z"/><path d="M6 10.7h4m-2-2v4m7-.8h.1m2.5-2.5h.1"/>',
 expand:'<path d="M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6"/>',
 cine:'<path d="M3 10h18v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2ZM3 10 2 6l18-4 1 4Z"/><path d="m6 5 4 3m2-4 4 3M5 10l3 4m3-4 3 4m3-4 3 4M3 14h18"/>',
 shelfBooks:'<rect x="3" y="3" width="5" height="18" rx="1"/><path d="M12 3v18m4-16 5 15M3 8h5"/>',
 pencil:'<path d="M3 21l5-1L21 7a2 2 0 0 0 0-3l-1-1a2 2 0 0 0-3 0L4 16ZM14 6l4 4"/>',
 print:'<path d="M6 8V3h12v5M6 17H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2M6 14h12v7H6Z"/><path d="M17 11h1"/>',
 spark:'<path fill="currentColor" stroke="none" d="M13 1Q14 10 23 11 14 12 13 22 12 12 3 11 12 10 13 1M4 13Q4.5 17 8 18 5 18 4 23 3 19 0 18 3 17 4 13M4 0Q4.3 2.6 7 3 4.4 3.5 4 6 3.6 3.5 1 3 3.6 2.6 4 0"/>'
})
