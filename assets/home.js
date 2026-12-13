let slide=0
function dashboardSelect(g){
 focusId=g.id;go(0)
 if(db.motion)$('hero').animate([{opacity:.55,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:245})
}
function titleLink(text,caption,fn){
 const b=document.createElement('button')
 b.className='sectionTitle'
 b.innerHTML='<h2>'+esc(text)+'</h2><span>'+esc(caption)+' '+icon('right')+'</span>'
 b.onclick=fn
 return b
}
function poster(g,kind='square'){
 const img=gameImage(g)
 if(kind==='large')img.src=custom('cover'+g.id)||g.hero||g.poster||g.cover||g.icon||db.avatar+'.png'
 else img.src=g.poster||g.cover||g.hero||g.icon||db.avatar+'.png'
 img.alt=''
 return img
}
function railControl(el,text){
 el.title=text;el.setAttribute('aria-label',text)
}
function rails(feed){
 const hour=new Date().getHours()
 const greeting=hour<5?lang('Доброй ночи','Good night'):hour<12?lang('Доброе утро','Good morning'):hour<18?lang('Добрый день','Good afternoon'):lang('Добрый вечер','Good evening')
 $('greeting').innerHTML='<span>'+greeting+',</span> <b>'+esc(db.nickname)+'</b>'
 document.querySelectorAll('aside nav button').forEach(el=>{
  const label=el.textContent.trim()
  railControl(el,db.en?translateText(label):label)
 })
 railControl($('profile'),lang('Мой профиль','My profile')+' · '+db.nickname)
 const mark=document.querySelector('.brand')
 mark.onclick=()=>go(0);mark.title='Vautcher · '+brandNames[db.mark]
 const pins=$('pins')
 pins.replaceChildren()
 const shortcut=document.createElement('button')
 shortcut.innerHTML=icon('grid');railControl(shortcut,lang('Мои игры','My games'));shortcut.onclick=()=>go(1);pins.append(shortcut)
 for(const g of [...feed].sort((a,b)=>Number(fav(b))-Number(fav(a))).slice(0,7)){
  const el=document.createElement('button')
  el.className='pin'+(live(g)?' running':'')+(fav(g)?' pinned':'')
  el.append(poster(g));railControl(el,g.name)
  el.onclick=()=>dashboardSelect(g);pins.append(el)
 }
 $('services').classList.toggle('open',expanded)
 $('sources').querySelectorAll('button').forEach(el=>{
  const label=[...el.childNodes].filter(n=>n.nodeType===3).map(n=>n.textContent).join('')
  railControl(el,label+' · '+el.lastElementChild.textContent)
  const open=el.onclick
  el.onclick=()=>{expanded=false;open()}
 })
 railControl($('expand'),$('expand').textContent)
 $('expand').innerHTML=icon(expanded?'close':'more')
}
function featureGame(g,feed){
 const hero=$('hero')
 hero.dataset.id=g?.id||''
 if(!g){
  hero.innerHTML='<h1>'+lang('Твоя библиотека','Your library')+'</h1><button class="pink">'+lang('Добавить игру','Add game')+'</button>'
  hero.querySelector('button').onclick=()=>send('add');return
 }
 const cut=g.id==='s1091500'&&g.hero&&!custom('hero'+g.id)
 const idx=feed.indexOf(g)
 const date=last(g)?new Date(last(g)*1000).toLocaleDateString(db.en?'en-GB':'ru'):''
 const info=db.info[g.id]?.description||(date?lang('Последний запуск · ','Last played · ')+date:lang('Ещё не запускалась','Not played yet'))
 hero.innerHTML='<div class="artwork '+(cut?'cutout':'')+'"><img alt="" src="'+esc(g.hero||g.cover||db.avatar+'.png')+'"></div>'+
 '<div class="heroCopy"><div class="chips"><button id="origin">'+sourceIcon(pages.indexOf(g.source))+esc(g.source)+'</button>'+heart(g)+'<button id="gameSettings" title="'+lang('Профиль игры','Game profile')+'">'+icon('settings')+'</button></div>'+
 '<h1>'+esc(g.name)+'</h1><p>'+esc(info)+'</p><div class="actions">'+play(g)+'<button class="learn">'+lang('Об игре','About')+icon('right')+'</button></div></div>'+
 (feed.length>1?'<div class="heroArrows"><button title="'+lang('Назад','Back')+'">'+icon('left')+'</button><button title="'+lang('Далее','Next')+'">'+icon('right')+'</button></div>':'')
 hero.querySelector('.pink').onclick=e=>{if(e.detail<2)send('play',g.id)}
 if(cut){
  hero.insertAdjacentHTML('beforeend','<svg width="0" height="0" style="position:absolute;width:0;height:0"><defs><clipPath id="heroContour" clipPathUnits="objectBoundingBox"><path d="M.527 .315 Q.54 .308 .554 .214 Q.58 .092 .61 .07 L.65 .048 Q.66 .056 .668 .081 Q.708 .109 .697 .278 L.70 .347 Q.731 .37 .75 .444 L.765 .58 Q.795 .65 .813 .756 Q.831 .775 .837 .864 L.853 .958 L.56 .955 L.555 .897 Q.554 .84 .567 .802 L.572 .713 .568 .682 .555 .657 .544 .548 Q.557 .518 .571 .464 Q.558 .475 .548 .487 L.551 .458 Q.541 .467 .537 .47 Q.545 .434 .544 .374 Q.532 .375 .523 .379 Q.537 .356 .54 .343 Z"/></clipPath></defs></svg>')
  hero.querySelector('.cutout img').style.clipPath='url(#heroContour)'
 }
 hero.querySelector('.overlay').onclick=()=>send('fav',g.id)
 hero.querySelector('.learn').onclick=()=>showGame(g)
 $('origin').onclick=()=>go(pages.indexOf(g.source))
 $('gameSettings').onclick=()=>gameProfile(g)
 hero.querySelectorAll('.heroArrows button').forEach((el,i)=>el.onclick=()=>dashboardSelect(feed[(idx+(i?1:-1)+feed.length)%feed.length]))
}
function gameLine(g){
 const el=document.createElement('button')
 el.className='gameLine'
 el.innerHTML='<div><b>'+esc(g.name)+'</b><small>'+esc(g.source)+' · '+(live(g)?lang('В игре','Playing'):time(g)?duration(time(g)):folderSize(g)>0?bytes(folderSize(g)):lang('Установлено','Installed'))+'</small></div>'+icon('right')
 el.prepend(poster(g));el.onclick=()=>dashboardSelect(g);el.title=g.name
 return el
}
function carousel(feed){
 const box=$('libraryStrip')
 box.replaceChildren(titleLink(lang('Мои игры','My games'),lang('Все игры','View all'),()=>go(1)))
 const rack=document.createElement('div')
 rack.id='rack';box.append(rack)
 if(!feed.length){rack.append(lang('Добавь первую игру кнопкой +','Add your first game with +'));return}
 slide%=feed.length
 for(let i=0;i<Math.min(feed.length,4);i++){
  const g=feed[(slide+i)%feed.length]
  const el=document.createElement('div');el.className='sleeve'
  el.innerHTML='<button class="poster"><div><b>'+esc(g.name)+'</b><small>'+esc(g.source)+'</small></div></button>'+heart(g)
  const b=el.firstChild;b.prepend(poster(g,'large'));b.title=g.name
  b.onclick=()=>dashboardSelect(g);el.lastChild.onclick=()=>send('fav',g.id);rack.append(el)
 }
 if(feed.length>=3){
  const next=document.createElement('button')
  next.className='nextCard';next.innerHTML=icon('right');next.title=lang('Далее','Next')
  next.onclick=()=>{slide=(slide+1)%feed.length;carousel(feed);if(db.motion)$('rack').animate([{opacity:.5,transform:'translateX(15px)'},{opacity:1,transform:'none'}],{duration:220})}
  rack.append(next)
 }
}
function waveArt(){
 let lines=''
 for(let j=0;j<54;j++){
  const path=[]
  for(let i=0;i<180;i++){
   const a=i*Math.PI/90,t=j/53
   const r=77+20*t+8*Math.sin(5*a+3.4*t)+5*Math.sin(3*a-3*t)
   path.push((i?'L':'M')+(116+r*Math.cos(a)).toFixed(1)+' '+(116+r*Math.sin(a)).toFixed(1))
  }
  lines+='<path d="'+path.join('')+'Z"/>'
 }
 return '<svg viewBox="0 0 232 232" fill="none" stroke="url(#waveInk)" stroke-width="1.5"><defs><linearGradient id="waveInk" x1="25%" y1="0%" x2="75%" y2="100%"><stop stop-color="var(--pink)"/><stop offset=".25" stop-color="#ff745e"/><stop offset=".52" stop-color="#ffdfaa"/><stop offset=".72" stop-color="#efacbd"/><stop offset="1" stop-color="#9d84fa"/></linearGradient></defs>'+lines+'</svg>'
}
let ribbon
function timeSummary(feed){
 const box=$('summary')
 const total=sum(feed.map(time))
 const top=[...feed].sort((a,b)=>time(b)-time(a)).slice(0,3)
 box.replaceChildren(titleLink(lang('Твоя статистика','Your statistics'),'',()=>go(3)))
 const panel=document.createElement('div');panel.className='clockPanel'
 const dial=document.createElement('button');dial.className='dial'
 ribbon??=waveArt()
 dial.innerHTML=ribbon+'<div><small>'+lang('Время в играх','Play time')+'</small><b>'+duration(total)+'</b></div>'
 dial.onclick=()=>go(3);panel.append(dial)
 const ranks=document.createElement('div');ranks.className='ranks'
 for(const g of top){
  const el=document.createElement('button');el.title=g.name
  el.innerHTML='<strong>'+duration(time(g))+'</strong>';el.prepend(poster(g));el.onclick=()=>dashboardSelect(g);ranks.append(el)
 }
 panel.append(ranks);box.append(panel)
}
function spaceOverview(){
 const box=$('spaceStrip')
 box.replaceChildren(titleLink(lang('Место на диске','Storage'),lang('Все диски','All drives'),()=>$('storage').click()))
 const vols=desktop.disks.map(d=>{
  const paths=new Map()
  for(const g of desktop.games)if(onDisk(g,d)&&folderSize(g)>0)paths.set(g.dir.toLowerCase(),folderSize(g))
  return {...d,size:sum([...paths.values()])}
 }).sort((a,b)=>b.size-a.size)
 const disk=vols[0]
 if(!disk)return
 const b=document.createElement('button')
 b.className='spaceTile'
 b.innerHTML='<span>'+icon('disk')+'</span><div><b>'+lang('Диск ','Drive ')+esc(disk.root.slice(0,2))+'</b><small>'+lang('Игры · ','Games · ')+bytes(disk.size)+'</small></div><div class="capacity"><b>'+bytes(disk.free)+lang(' свободно',' free')+'</b><div><span style="width:'+Math.min(100,100*(1-disk.free/disk.total))+'%"></span></div></div>'+icon('right')
 b.onclick=()=>{drive=disk.root;$('storage').click()};box.append(b)
}
function buildHome(rows,q){
 const home=page===0&&!q
 const feed=[...games].sort((a,b)=>last(b)-last(a))
 rails(feed)
 $('board').hidden=!home
 $('heading').parentElement.hidden=home
 $('cards').hidden=home
 if(!home)return false
 const g=feed.find(v=>v.id===focusId)||feed[0]
 featureGame(g,feed)
 const recent=$('recentGames')
 recent.replaceChildren(...feed.slice(0,3).map(gameLine))
 if(feed.length<3){
  const add=document.createElement('button')
  add.innerHTML=icon('plus')+lang('Добавить игру','Add game');add.className='gameLine'
  add.onclick=()=>$('add').click();recent.append(add)
 }
 carousel(feed);timeSummary(feed);spaceOverview()
 return true
}
document.addEventListener('pointerdown',e=>{
 if(typeof expanded!=='undefined'&&expanded&&!e.target.closest('#services')){
  expanded=false;$('services').classList.remove('open')
  $('expand').innerHTML=icon('more')
 }
})
document.addEventListener('pointerover',e=>{
 const button=e.target.closest('aside nav button')
 if(!button)return
 const tip=$('navHint')||document.body.appendChild(document.createElement('div'))
 tip.id='navHint';tip.textContent=button.getAttribute('aria-label')
 tip.style.top=button.getBoundingClientRect().top+button.offsetHeight/2+'px'
 button.onpointerleave=()=>tip.remove()
})
document.addEventListener('click',()=>$('navHint')?.remove())

