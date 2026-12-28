'use strict';
const Motor=(()=>{
 const clean=x=>String(x).trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/\s+/g,' ');
 function shuffle(list){
   const a=[...list];
   for(let j=a.length-1;j>0;j--){
     let k=Math.floor(Math.random()*(j+1));
     [a[j],a[k]]=[a[k],a[j]];
   }
   return a;
 }
 function prepare(list){
   return list.map(a=>{
     a.all=a.rounds.flatMap(b=>b.qs);
     a.lookup=Object.fromEntries(a.all.map(q=>[q.key,q]));
     a.search=clean([a.title,a.topic,...a.rounds.map(r=>r.name+' '+r.lesson),...a.all.map(q=>q.prompt)].join(' '));
     return a;
   });
 }
 function empty(){return {favorites:[],byId:{},active:{},last:null,big:false}}
 function stats(m,id){return m.byId[id]??={done:[],review:[]}}
 function begin(m,a,b){
   const key=a.id+'/'+b;
   let r=m.active[key];
   if(!r){
     const keys=b==='repaso'?stats(m,a.id).review.slice(0,5):a.rounds[b].qs.map(q=>q.key);
     if(!keys.length)return null;
     r=m.active[key]={key,aid:a.id,b,keys,i:0,help:[],miss:[],solved:false};
   }
   m.last=key;
   return r;
 }
 function hint(m,s,miss=false){
   const k=s.keys[s.i], review=stats(m,s.aid).review;
   if(!s.help.includes(k))s.help.push(k);
   if(miss&&!s.miss.includes(k))s.miss.push(k);
   if(!review.includes(k))review.push(k);
 }
 function check(q,v){
   if(q.kind==='choice'||q.kind==='text')return clean(v)===clean(q.answer);
   if(q.kind==='number'){
     let str=clean(v);
     const suffix=str.match(/[a-z]+(?: [a-z]+)?$/);
     if(suffix){
       const units={m:['m','metros','metro'],km:['km','kilometros'],litros:['litros','l'],min:['min','minutos']};
       if(!q.unit||!(units[q.unit]||[clean(q.unit)]).includes(suffix[0]))return false;
       str=str.slice(0,-suffix[0].length).trim();
     }
     if(!/^[0-9]+([.,][0-9]+)?$/.test(str)&&!/^\d{1,3}(?:[. ]\d{3})+$/.test(str))return false;
     const n=Number(q.answer);
     if(n>=1000&&/^\d{1,3}(?:[. ]\d{3})+$/.test(str))str=str.replace(/[. ]/g,'');
     return Number(str.replace(',','.'))===n;
   }
   if(q.kind==='multi')return v.length===q.answers.length&&q.answers.every(item=>v.includes(item));
   if(q.kind==='order')return v.length===q.items.length&&q.items.every((item,i)=>v[i]===item);
   if(q.kind==='match')return v.length===q.pairs.length&&q.pairs.every((item,i)=>v[i]===item[1]);
   return false;
 }
 function answer(m,s,a,v){
   if(s.solved)return true;
   const k=s.keys[s.i], q=a.lookup[k];
   if(!check(q,v)){hint(m,s,true);return false}
   s.solved=true;
   const state=stats(m,a.id);
   if(!state.done.includes(k))state.done.push(k);
   if(!s.help.includes(k))state.review=state.review.filter(r=>r!==k);
   return true;
 }
 function next(m,s){
   if(!s.solved)return false;
   s.i++;
   s.solved=false;
   if(s.i===s.keys.length){
     delete m.active[s.key];
     if(m.last===s.key)m.last=Object.keys(m.active).at(-1)||null;
     return true;
   }
   return false;
 }
 function fresh(m,a){
   let i=a.rounds.findIndex(r=>r.qs.some(q=>!stats(m,a.id).done.includes(q.key)));
   return i<0?0:i;
 }
 return {clean,shuffle,prepare,empty,stats,begin,hint,answer,check,next,fresh};
})();
if(typeof module!=='undefined')module.exports=Motor;
