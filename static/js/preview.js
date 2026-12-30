'use strict';

// The preview renders the same eleven scripted chase scenes as the interactive
// route, four seconds per milestone. It never advances the shared filter clock.
(()=>{
  const hero=$('#hero-preview'),map=$('#map-preview');
  for(const node of hero.children)map.append(node.cloneNode(true));
  const cards=[hero,map],motion=matchMedia('(prefers-reduced-motion: reduce)');
  const video=document.createElement('video');
  video.muted=true;
  video.defaultMuted=true;
  video.playsInline=true;
  video.loop=true;
  video.disablePictureInPicture=true;
  video.setAttribute('aria-hidden','true');
  video.poster='static/images/drive-start.webp';
  const rail=hero.querySelector('.preview-rail');
  const chapters=surveyTimeline.features.map(([id,description],index)=>{
    rail.append(document.createElement('i'));
    return {year:2016+index,name:milestoneById.get(id).name,description};
  });
  let current=null,chapter=-1,failed=false;
  let paused=motion.matches||!!navigator.connection?.saveData;
  function caption(){
    if(!current)return;
    const time=video.currentTime/4;
    const index=Math.min(Math.floor(time),chapters.length-1);
    if(index!==chapter){
      chapter=index;
      const {year,name,description}=chapters[index];
      const link=current.querySelector('.preview-chapter');
      link.href='#map?through='+year;
      link.querySelector('strong').textContent=year;
      link.querySelector('b').textContent=name;
      link.querySelector('small').textContent=description;
      link.title='Open '+year+' on the interactive paper map';
      link.setAttribute('aria-label',link.title+' · '+name+' · '+description);
      if(current===hero)Array.from(rail.children).forEach((part,i)=>part.style.setProperty('--fill',i<index?1:0));
    }
    if(current===hero)rail.children[index].style.setProperty('--fill',time-index);
  }
  function controls(){
    for(const card of cards){
      const button=card.querySelector('.preview-toggle');
      button.hidden=failed;
      button.innerHTML=icon(paused?'play':'pause');
      button.title=(paused?'Play':'Pause')+' driving preview';
      button.setAttribute('aria-label',button.title);
    }
  }
  function sync(){
    if(failed||!current||paused||document.hidden||document.querySelector('dialog[open]')){
      video.pause();
      return;
    }
    if(!video.src)video.src='static/video/drive-2016-2026.mp4';
    if(video.paused)video.play().catch(error=>{
      if(error.name==='AbortError')return;
      // Autoplay may be blocked by a device policy. Keep the poster and
      // let readers start playback with the same accessible control.
      paused=true;controls();
    });
  }
  function mount(card){
    if(card!==current){
      current=card;chapter=-1;
      if(current){
        current.querySelector('.preview-screen').append(video);
        caption();
      }
    }
    sync();
  }
  for(const card of cards){
    card.querySelector('.preview-toggle').onclick=()=>{
      paused=!paused;
      controls();mount(card);
    };
  }
  controls();
  video.addEventListener('timeupdate',caption);
  video.addEventListener('error',()=>{
    failed=true;video.remove();controls();
  });
  // Reuse one decoder and one download when the reader reaches the map.
  const visible=new Set();
  const watcher=new IntersectionObserver(entries=>{
    for(const entry of entries){
      if(entry.isIntersecting&&entry.intersectionRatio>=.08)visible.add(entry.target);
      else visible.delete(entry.target);
    }
    mount(visible.has(hero)?hero:visible.has(map)?map:null);
  },{threshold:[0,.08]});
  cards.forEach(card=>watcher.observe(card));
  document.addEventListener('visibilitychange',sync);
  window.addEventListener('pagehide',()=>video.pause());
  window.addEventListener('pageshow',sync);
  motion.addEventListener('change',()=>{
    if(motion.matches){paused=true;controls();sync()}
  });
  const dialogs=new MutationObserver(sync);
  all('dialog').forEach(d=>dialogs.observe(d,{attributes:true,attributeFilter:['open']}));
})();
