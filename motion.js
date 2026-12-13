const $=s=>document.querySelector(s), all=s=>[...document.querySelectorAll(s)]
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const header=$('header'), toggle=$('.toggle')
function navigation(open) {
  header.classList.toggle('open',open)
  toggle.setAttribute('aria-expanded',String(open))
  toggle.setAttribute('aria-label',open?'Close navigation':'Open navigation')
}
toggle.onclick=()=>{
  navigation(!header.classList.contains('open'))
  if(header.classList.contains('open')) header.querySelector('nav a').focus({preventScroll:true})
}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && header.classList.contains('open')){navigation(false);toggle.focus()}
})
document.addEventListener('click',e=>{if(!header.contains(e.target)||e.target.closest('a'))navigation(false)})
header.addEventListener('focusout',e=>{if(!header.contains(e.relatedTarget))navigation(false)})
matchMedia('(max-width:1040px)').addEventListener('change',()=>navigation(false))
const fx=new IntersectionObserver(entries=>entries.forEach(e=>{
  if(e.isIntersecting){e.target.classList.remove('waiting');fx.unobserve(e.target)}
}),{rootMargin:'0px 0px -4% 0px'})
if(!reduce.matches) all('.reveal').forEach(el=>{
  if(el.getBoundingClientRect().top>innerHeight*.94) {el.classList.add('waiting');fx.observe(el)}
})
const back=$('.back'), photos=all('[data-parallax]')
let frame
function scrollEffects(){
  frame=null
  header.classList.toggle('compact',scrollY>36)
  if(reduce.matches)return
  if(back&&scrollY<innerHeight*1.4)back.style.transform='translateY('+scrollY*.32+'px)'
  for(const el of photos){
    const r=el.getBoundingClientRect()
    if(r.top>innerHeight||r.bottom<0)continue
    el.style.setProperty('--shift',((innerHeight-r.top)/(innerHeight+r.height)-.5)*11+'%')
  }
}
function queue(){if(!frame)frame=requestAnimationFrame(scrollEffects)}
addEventListener('scroll',queue,{passive:true})
addEventListener('resize',queue)
scrollEffects()
for (const video of all('video')) {
  const holder=video.closest('.hero,.film'),btn=holder.querySelector('.movie-control')
  const tracks=holder.querySelectorAll('[data-seek]')
  let stopped=reduce.matches,visible=false
  const src=video.dataset.src || (matchMedia('(max-aspect-ratio:4/5)').matches?'portrait.mp4':'wide.mp4')
  function state(){
    btn.classList.toggle('playing',!video.paused)
    btn.setAttribute('aria-label',video.paused?'Play film':'Pause film')
  }
  function play(){
    if(!video.hasAttribute('src'))video.src=src
    video.play().catch(state)
  }
  function sync(){if(!stopped&&visible&&!document.hidden)play();else video.pause()}
  new IntersectionObserver(([e])=>{visible=e.isIntersecting;sync()}).observe(holder)
  document.addEventListener('visibilitychange',sync)
  reduce.addEventListener('change',()=>{stopped=reduce.matches;sync()})
  video.onpause=video.onplaying=state
  video.onerror=()=>{btn.hidden=true;tracks.forEach(t=>t.hidden=true)}
  btn.onclick=()=>{stopped=!video.paused;if(stopped)video.pause();else play()}
  tracks.forEach(t=>t.onclick=()=>{
    if(!video.hasAttribute('src')){video.src=src;video.preload='auto'}
    video.currentTime=Number(t.dataset.seek)
  })
  video.ontimeupdate=()=>tracks.forEach((t,i)=>{
    const from=Number(t.dataset.seek),to=Number(tracks[i+1]?.dataset.seek||video.duration)
    t.firstChild.style.transform='scaleX('+Math.min(1,Math.max(0,(video.currentTime-from)/(to-from)))+')'
  })
}
const filters=all('[data-filter]')
if(filters.length){
  function filterMenu(){
    const cat=filters.find(el=>'#'+el.dataset.filter===location.hash)?.dataset.filter||'all'
    filters.forEach(el=>el.setAttribute('aria-pressed',String(el.dataset.filter===cat)))
    let count=0
    all('article').forEach(card=>{
      card.hidden=!(cat==='all'||cat===card.dataset.category)
      if(!card.hidden){
        if(!reduce.matches)card.animate([{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'none'}],{duration:440,delay:count*45,fill:'backwards'})
        count++
      }
    })
    $('.sr').textContent=count+' menu items shown'
    queue()
  }
  filters.forEach(el=>el.onclick=()=>{location.hash=el.dataset.filter})
  addEventListener('hashchange',filterMenu)
  filterMenu()
}
