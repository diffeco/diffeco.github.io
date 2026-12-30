'use strict';
(() => {
 const $=(s,n=document)=>n.querySelector(s), many=(s,n=document)=>Array.from(n.querySelectorAll(s));
 const hero=$('.zhero'), toggle=$('.zpause'), mq=matchMedia('(prefers-reduced-motion: reduce)');
 let motion=!mq.matches && !navigator.connection?.saveData, visible=true, raf=0, time=0;
 const canvas=$('canvas',hero), ctx=canvas.getContext('2d'), sky=$('.shift'), dots=[];
 function resize(){
   const w=hero.clientWidth,h=hero.clientHeight, scale=Math.min(1,1440/w);
   canvas.width=w*scale;canvas.height=h*scale;dots.length=0;
   const count=Math.min(innerWidth<700?58:180,Math.floor(w*h/6400));
   for(let i=0;i<count;i++) dots.push({x:Math.random(),y:Math.random(),d:.32+Math.random()*.68,ember:i%8===0});
 }
 function paint(t){
   raf=requestAnimationFrame(paint);
   if(t-time<32)return;
   const dt=Math.min(55,t-time),w=canvas.width,h=canvas.height;
   time=t;ctx.clearRect(0,0,w,h);
   for(const p of dots){
     if(p.ember){
       p.y=(1+p.y-dt*.000065*p.d)%1;p.x=(p.x+dt*.00003*p.d)%1;
       ctx.fillStyle='rgba(255,128,44,'+(.44+.39*Math.sin(t*.0018+p.x*12))+')';
       ctx.beginPath();ctx.arc(p.x*w,p.y*h,p.d*1.9,0,Math.PI*2);ctx.fill();
     }else{
       p.y=(p.y+dt*.00105*p.d)%1;p.x=(p.x+1-dt*.000095*p.d)%1;
       ctx.strokeStyle='rgba(210,230,243,'+(.27*p.d)+')';
       ctx.lineWidth=p.d*1.25;
       ctx.beginPath();ctx.moveTo(p.x*w,p.y*h);ctx.lineTo(p.x*w-2.8*p.d,p.y*h+21*p.d);ctx.stroke();
     }
   }
 }
 function state(){
    cancelAnimationFrame(raf);
    document.body.classList.toggle('no-fx',!motion);
    toggle.setAttribute('aria-pressed',String(motion));
    if(motion&&visible&&!document.hidden&&ctx)raf=requestAnimationFrame(paint);
 }
 toggle.onclick=()=>{motion=!motion;state()};
 mq.addEventListener('change',()=>{motion=!mq.matches;state()});
 document.addEventListener('visibilitychange',state);
 new IntersectionObserver(([r])=>{visible=r.isIntersecting;state()}).observe(hero);
 new ResizeObserver(resize).observe(hero);
 function light(x,y){
   hero.style.setProperty('--dx',((x-.5)*22)+'px');
   hero.style.setProperty('--dy',((y-.5)*16)+'px');
   hero.style.setProperty('--sx',100*x+'%');hero.style.setProperty('--sy',100*y+'%');
 }
 function point(e){
    if(!motion)return;
    const r=hero.getBoundingClientRect();
    light((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height);
 }
 hero.addEventListener('pointermove',point,{passive:true});
 hero.addEventListener('pointerdown',point,{passive:true});
 hero.addEventListener('pointerleave',()=>light(.5,.5));
 const art=many('[data-art]');
 function choose(i){
    art.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
    if(i)sky.style.backgroundImage='url("'+$('img',art[i]).src+'")';
    hero.classList.toggle('changed',!!i);
 }
 art.forEach((b,i)=>b.onclick=()=>choose(i));
 function swipe(node,fn){
   let start;
   node.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
   node.addEventListener('touchend',e=>{
     if(!start)return;
     const x=e.changedTouches[0].clientX-start.clientX,y=e.changedTouches[0].clientY-start.clientY;
     if(Math.abs(x)>55&&Math.abs(x)>1.6*Math.abs(y))fn(x<0?1:-1);
     start=null;
   },{passive:true});
 }
 swipe(hero,n=>choose((art.findIndex(b=>b.ariaPressed==='true'||b.getAttribute('aria-pressed')==='true')+n+art.length)%art.length));
 const player=$('.zplayer'),film=$('video',player),zoom=$('.zoom');
 many('[data-video]').forEach(a=>a.onclick=e=>{
   if(!player.showModal||e.metaKey||e.ctrlKey)return;
   e.preventDefault();
   $('.sound[aria-pressed=true]')?.click();
   film.replaceChildren();film.src=a.href;film.volume=.5;film.setAttribute('aria-label',a.textContent);
   if(a.dataset.track){
     const track=document.createElement('track');track.kind='subtitles';track.srclang=document.documentElement.lang;track.src=a.dataset.track;track.default=true;film.append(track);
   }
   player.showModal();film.play().catch(()=>{});
 });
 player.addEventListener('close',()=>{film.pause();film.removeAttribute('src');film.replaceChildren();film.load()});
 addEventListener('pagehide',()=>{if(player.open)player.close()});
 many('[data-zoom]').forEach(a=>a.onclick=e=>{
   if(!zoom.showModal||e.ctrlKey||e.metaKey)return;
   e.preventDefault();const img=$('img',zoom);img.src=a.href;img.alt=$('img',a).alt;zoom.showModal();
 });
 $('img',zoom).onclick=()=>zoom.close();
 for(const set of many('[data-picker]')){
   const tabs=many('[data-choose]',set),panes=many('[data-pane]',set);
   let selected=0;
   function show(i){
     selected=(i+tabs.length)%tabs.length;
     tabs.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===selected)));
     panes.forEach((p,k)=>p.hidden=k!==selected);
   }
   tabs.forEach((b,i)=>b.onclick=()=>show(i));
   swipe($('.panes',set),n=>show(selected+n));
   show(0);
 }
 for(const a of many('[data-locate]'))a.onclick=()=>many('.city [data-choose]')[+a.dataset.locate].click();
 const links=many('[data-record]'),archive=$('.archive');
 if(archive){
   let position=0;
   function reveal(i,update){
     position=(i+links.length)%links.length;
     const id=links[position].dataset.record;
     links.forEach((a,k)=>k===position?a.setAttribute('aria-current','true'):a.removeAttribute('aria-current'));
     many('.dossier').forEach(n=>n.hidden=n.id!==id);
     if(update)history.replaceState(null,'','#'+id);
   }
   function follow(){
     const i=links.findIndex(a=>a.hash===location.hash);
     if(i>=0){reveal(i,false);archive.scrollIntoView({block:'start'})}
   }
   reveal(0,false);follow();addEventListener('hashchange',follow);
   links.forEach((a,k)=>a.onclick=e=>{
     if(e.metaKey||e.ctrlKey)return;
     e.preventDefault();reveal(k,true);
     if(innerWidth<=940||archive.getBoundingClientRect().top>innerHeight*.4)archive.scrollIntoView({block:'start',behavior:motion?'smooth':'auto'});
   });
   swipe(archive,n=>reveal(position+n,true));
   const turn=$('.culture button');
   turn.onclick=()=>turn.setAttribute('aria-pressed',String(turn.getAttribute('aria-pressed')!=='true'));
 }
 state();
})();
