'use strict';

const one = (selector, root=document) => root.querySelector(selector);
const all = (selector, root=document) => Array.from(root.querySelectorAll(selector));
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mast = one('.mast');
const menu = one('.menu');
const locale = one('.locale');
const nav = one('.primary');
const links = all('[data-link]');
const sections = links.map(link=>document.getElementById(link.dataset.link));

function closeMenu() {
  menu.setAttribute('aria-expanded','false');
  nav.classList.remove('open');
}
menu.addEventListener('click',()=>{
  if(locale) locale.open=false;
  menu.setAttribute('aria-expanded',String(nav.classList.toggle('open')));
  if(nav.classList.contains('open')) links[0].focus({preventScroll:true});
});
locale?.addEventListener('toggle',()=>{ if(locale.open) closeMenu() });
document.addEventListener('click',event=>{
  if(!menu.contains(event.target)) closeMenu();
  if(locale && !locale.contains(event.target)) locale.open=false;
});
mast.addEventListener('focusout',e=>{
  if(!mast.contains(e.relatedTarget)){
    closeMenu();
    if(locale) locale.open=false;
  }
});
document.addEventListener('keydown',event=>{
  if(event.key!=='Escape') return;
  if(locale?.open) { locale.open=false; one('summary',locale).focus() }
  if(nav.classList.contains('open')) {closeMenu();menu.focus()}
});
matchMedia('(max-width:940px)').addEventListener('change',closeMenu);
function updateHeader(){
  mast.classList.toggle('solid',scrollY>28);
  if (!sections[0]) return;
  let current=0;
  sections.forEach((item,i)=>{
    if(item && item.getBoundingClientRect().top<=Math.max(120,innerHeight*.28)) current=i;
  });
  if(scrollY+innerHeight>=document.documentElement.scrollHeight-3) current=document.querySelector(".zgame") ? links.length-1 : 3;
  if(!links[current].hasAttribute('aria-current')){
    links.forEach(a=>a.removeAttribute('aria-current'));
    links[current].setAttribute('aria-current','location');
  }
}
addEventListener('scroll',updateHeader,{passive:true});
addEventListener('resize',updateHeader);
updateHeader();

// Native scrolling works for trackpads, keyboards and touch, with the same
// item-by-item positions for the explicit buttons.
for(const strip of all('.screens,.reel')){
  const buttons=all('[data-step]',strip.closest('section'));
  const meter=one('.meter i',strip.closest('section'));
  function syncStrip(){
    const width=strip.clientWidth;
    buttons[0].disabled=strip.scrollLeft<2;
    buttons[1].disabled=strip.scrollWidth-width-strip.scrollLeft<2;
    if(meter){
      meter.style.width=(100*width/strip.scrollWidth)+'%';
      meter.style.left=(100*strip.scrollLeft/strip.scrollWidth)+'%';
    }
  }
  for(const b of buttons) b.addEventListener('click',()=>{
    const [a,c]=strip.children;
    const step=c.offsetLeft-a.offsetLeft;
    const count=meter?Math.max(1,Math.floor((strip.clientWidth+step-a.offsetWidth)/step)):1;
    strip.scrollBy({left:Number(b.dataset.step)*step*count,behavior:reduced.matches?'instant':'smooth'});
  });
  strip.addEventListener('scroll',syncStrip,{passive:true});
  new ResizeObserver(syncStrip).observe(strip);
  syncStrip();
}
for(const dialog of all('dialog')){
  one('.dismiss',dialog).addEventListener('click',()=>dialog.close());
  dialog.addEventListener('click',e=>{ if(e.target===dialog)dialog.close() });
}
const reader=one('.reader');
if(reader){
  let previews;
  const images=all('.screens a');
  const display=one('figure img',reader);
  let current=0, startX=0, startY=0;
  function show(index){
    current=(index+previews.length)%previews.length;
    display.src=previews[current].href;
    display.alt=one('img',previews[current]).alt;
    one('figcaption',reader).textContent=(current+1)+' / '+previews.length;
  }
  images.forEach(item=>item.addEventListener('click',e=>{
    if(e.metaKey || e.ctrlKey || e.shiftKey || !reader.showModal) return;
    e.preventDefault();
    previews=all('a',item.closest('.screens'));
    show(previews.indexOf(item));
    reader.showModal();
  }));
  one('.before').onclick=()=>show(current-1);
  one('.after').onclick=()=>show(current+1);
  reader.onkeydown=e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      show(current+(e.key==='ArrowRight'?1:-1));
    }
  };
  reader.addEventListener('touchstart',e=>{
    startX=e.touches[0].clientX;
    startY=e.touches[0].clientY;
  },{passive:true});
  reader.addEventListener('touchend',e=>{
    const dx=e.changedTouches[0].clientX-startX;
    if(Math.abs(dx)>48 && Math.abs(dx)>Math.abs(e.changedTouches[0].clientY-startY)) show(current+(dx<0?1:-1));
  },{passive:true});
}

// A slow, original sequence of soft tones. No network, no autoplay.
function ambience(toggle){
  const Audio=window.AudioContext||window.webkitAudioContext;
  if(!Audio) return;
  const phrases=[
    [50,57,61,66,69,76,73,69], [45,52,59,61,64,71,76,73],
    [47,54,57,62,66,73,69,66], [43,50,57,59,62,69,66,64]
  ];
  let context,bus,timer,on=false,bar=0;
  function tone(midi,when,peak,length,rise){
    const note=context.createOscillator(),env=context.createGain();
    note.frequency.value=440*2**((midi-69)/12);
    env.gain.setValueAtTime(0,when);
    env.gain.linearRampToValueAtTime(peak,when+rise);
    env.gain.exponentialRampToValueAtTime(.0001,when+length);
    note.connect(env).connect(bus);
    note.start(when);note.stop(when+length+.05);
  }
  function phrase(){
    const t=context.currentTime+.02,chord=phrases[bar++%phrases.length];
    chord.slice(0,4).forEach((n,i)=>tone(n,t+i*.14,.085,9,1.8));
    chord.slice(4).forEach((n,i)=>{
      tone(n,t+[.04,1.9,3.1,4.9][i],.065,4,.12);
      tone(n+12,t+[.04,1.9,3.1,4.9][i],.006,2,.12);
    });
  }
  toggle.hidden=false;
  function stop(){
    if(!on)return;
    on=false; clearInterval(timer);
    bus.gain.setTargetAtTime(0,context.currentTime,.09);
    const last=context;
    setTimeout(()=>last.close(),450);
    toggle.setAttribute('aria-pressed','false');
    one('.sound-label').textContent=toggle.dataset.off;
  }
  toggle.onclick=()=>{
    if(on){stop();return}
    context=new Audio();
    bus=context.createGain();bus.gain.value=.65;bus.connect(context.destination);
    on=true;
    context.resume().catch(stop);
    phrase();timer=setInterval(phrase,6400);
    toggle.setAttribute('aria-pressed','true');
    one('.sound-label').textContent=toggle.dataset.on;
  };
  addEventListener('pagehide',stop);
  document.addEventListener('visibilitychange',()=>{ if(document.hidden)stop() });
  return stop;
}
const cinema=one('.cinema');
if(cinema){
  const stop=ambience(one('.sound'));
  const player=one('.screen');
  for(const movie of all('.film')){
    movie.addEventListener('click',e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||!cinema.showModal) return;
      e.preventDefault();
      stop?.();
      const title=movie.getAttribute('aria-label');
      const frame=document.createElement('iframe');
      frame.title=title;
      frame.allow='autoplay; encrypted-media; picture-in-picture; fullscreen';
      frame.allowFullscreen=true;
      frame.referrerPolicy='strict-origin-when-cross-origin';
      frame.src='https://www.youtube-nocookie.com/embed/'+movie.dataset.id+'?autoplay=1&playsinline=1&rel=0';
      one('#film-name').textContent=title;
      one('.film-line a').href=movie.href;
      cinema.showModal();
      player.replaceChildren(frame);
    });
  }
  cinema.addEventListener('close',()=>player.replaceChildren());
  if(!reduced.matches && one('.stars')){
    const stars=one('.stars');
    for(let i=0;i<58;i++){
      const star=document.createElement('b');
      const size=i%6===0?2:1;
      star.style.cssText='width:'+size+'px;height:'+size+'px;left:'+Math.random()*100+'%;top:'+Math.random()*55+'%;animation-delay:-'+Math.random()*5+'s;animation-duration:'+(Math.random()*4+3)+'s';
      stars.append(star);
    }
  }
}
const copy=one('.copy');
if(copy){
  const label=one('span',copy),address=label.textContent;
  let reset;
  copy.onclick=async()=>{
    try{
      await navigator.clipboard.writeText(address);
      label.textContent=document.documentElement.lang==='en'?'Copied':'已複製電子信箱';
      clearTimeout(reset);reset=setTimeout(()=>label.textContent=address,2000);
    }catch{
      const range=document.createRange();
      range.selectNodeContents(label);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
    }
  };
}

// Keep the original #moments permalink. A game link selects its own gallery.
const gallerySwitch = one('.switcher');
if (gallerySwitch) {
  const panels = all('.game-strip');
  function selectGame(id, scroll) {
    for (const panel of panels) panel.hidden = panel.id !== id;
    for (const link of all('a', gallerySwitch)) {
      if (link.hash === '#' + id) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    }
    if (scroll) one('.showcase').scrollIntoView({block:'start'});
  }
  function readGame() {
    const id = location.hash.slice(1);
    if (panels.some(panel => panel.id === id)) selectGame(id, true);
  }
  selectGame(panels.some(p=>p.id==='outbreak')?'outbreak':'moments', false);
  readGame();
  for (const link of all('.peek,.switcher a')) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      selectGame(link.hash.slice(1), link.classList.contains('peek'));
      if (link.classList.contains('peek')) one('[aria-current]',gallerySwitch).focus({preventScroll:true});
    });
  }
  addEventListener('hashchange', readGame);
}
