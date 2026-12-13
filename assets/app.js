const $=s=>document.getElementById(s),send=(cmd,arg='')=>chrome.webview.postMessage(cmd+'|'+arg)
const paths={
 home:'M3 10Q3 9 4 8.3L10.6 3a2.3 2.3 0 0 1 2.8 0L20 8.3Q21 9 21 10v9a2 2 0 0 1-2 2h-4V14a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v7H5a2 2 0 0 1-2-2Z',
 grid:'M4.5 3h4A1.5 1.5 0 0 1 10 4.5v4A1.5 1.5 0 0 1 8.5 10h-4A1.5 1.5 0 0 1 3 8.5v-4A1.5 1.5 0 0 1 4.5 3Z M15.5 3h4Q21 3 21 4.5v4Q21 10 19.5 10h-4Q14 10 14 8.5v-4Q14 3 15.5 3Z M4.5 14h4Q10 14 10 15.5v4Q10 21 8.5 21h-4Q3 21 3 19.5v-4Q3 14 4.5 14Z M15.5 14h4Q21 14 21 15.5v4Q21 21 19.5 21h-4Q14 21 14 19.5v-4Q14 14 15.5 14Z',
 heart:'M12 21C9 18.6 2 14 2 9a5.5 5.5 0 0 1 10-3 5.5 5.5 0 0 1 10 3c0 5-7 9.6-10 12Z',
 stats:'M3 20V12Q3 11 4 11H6Q7 11 7 12V20ZM10 20V4Q10 3 11 3H13Q14 3 14 4V20ZM17 20V9Q17 8 18 8H20Q21 8 21 9V20Z',
 settings:'M10 2h4l.7 2.6 2 .9 2.4-1.1 2.1 3.5-2 1.8v4.6l2 1.8-2.1 3.5-2.4-1.1-2 .9L14 22h-4l-.7-2.6-2-.9-2.4 1.1-2.1-3.5 2-1.8V9.7l-2-1.8 2.1-3.5 2.4 1.1 2-.9ZM15.5 12a3.5 3.5 0 1 1-7 0 3.5 3.5 0 1 1 7 0Z',
 folder:'M2 7V6a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2ZM2 10h20',
 disk:'M2.5 14l3-9a2 2 0 0 1 2-1.3h9a2 2 0 0 1 2 1.3l3 9M5 13h14a2.5 2.5 0 0 1 2.5 2.5V18a2.5 2.5 0 0 1-2.5 2.5H5A2.5 2.5 0 0 1 2.5 18v-2.5A2.5 2.5 0 0 1 5 13ZM6 16.7h.3m3.3 0h.3',
 dice:'M7 3h10q4 0 4 4v10q0 4-4 4H7q-4 0-4-4V7q0-4 4-4ZM7.5 7.5h.6m7.8 0h.6M11.7 12h.6m-4.8 4.5h.6m7.8 0h.6',
 activity:'M2 12h4.5L10 3l4 18 3.5-9H22',
 cup:'M6 3h12v5c0 4.5-2.5 7-6 7s-6-2.5-6-7ZM6 5H2v1c0 4 2.4 6 5.2 6M18 5h4v1c0 4-2.4 6-5.2 6M12 15v5m-5 1h10',
 tv:'M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM8 21h8M9 9l-2 2 2 2m6-4 2 2-2 2',
 search:'M18 10.5A7.5 7.5 0 1 1 3 10.5A7.5 7.5 0 1 1 18 10.5M16 16 21 21',
 refresh:'M21 5V10H16M3 19V14H8M21 10A9 9 0 0 0 4 8M3 14A9 9 0 0 0 20 16',
 plus:'M12 4V20M4 12H20',play:'M6 4 20 12 6 20Z',left:'M15 5 8 12 15 19',right:'M9 5 16 12 9 19',
 list:'M4 5H20M4 12H20M4 19H20',more:'M5 12h1m6 0h1m6 0h1',
 steam:'M2 14 8 17 13 11A5 5 0 1 1 17 14L11 19A3 3 0 1 1 8 15M19 9A2 2 0 1 1 15 9A2 2 0 1 1 19 9',
 pc:'M2 4H22V17H2ZM12 17V21M7 21H17',epic:'M4 3H20V18L12 22 4 18ZM9 8H15M9 8V15H15M9 11H14',
 clock:'M22 12A10 10 0 1 1 2 12A10 10 0 1 1 22 12M12 6V12L16 14',
 close:'M6 6 18 18M6 18 18 6'}
const icon=k=>'<svg viewBox="0 0 24 24" fill="'+(k==='play'?'currentColor':'none')+'" stroke="currentColor" stroke-width="'+(k==='more'?3:1.8)+'" stroke-linecap="round" stroke-linejoin="round"><path d="'+paths[k]+'"/></svg>'
document.querySelectorAll('i').forEach(el=>el.innerHTML=icon(el.dataset.icon))
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
const pages=['Главная','Библиотека','Избранное','Статистика','Steam','Epic Games','ПК','Xbox','EA App','Ubisoft Connect','Rockstar Games','Battle.net','HoYoPlay','GOG','Riot Games']
const icons=['home','grid','heart','stats','steam','epic','pc']
const sourceIcon=i=>platformMarks[i-4]?'<svg aria-hidden="true" class="platformMark" viewBox="0 0 24 24"><path d="'+platformMarks[i-4]+'"/></svg>':icon(icons[i]||"pc")
let expanded=false
$('expand').onclick=()=>{expanded=!expanded;render()}
let games=[],db,active,page=0,focusId,list=false,timeout
const fav=g=>db.favorites.includes(g.id),live=g=>active.includes(g.id),time=g=>db.seconds[g.id]||0,last=g=>Math.max(db.recent[g.id]||0,g.last)
const duration=t=>t>=3600?Math.floor(t/3600)+' ч '+Math.floor(t%3600/60)+' мин':t>=60?Math.floor(t/60)+' мин':t+' с'
const heart=g=>'<button title="Избранное" class="overlay '+(fav(g)?'liked':'')+'">'+icon('heart')+'</button>'
function play(g){return '<button class="pink" '+(live(g)?'disabled':'')+'>'+icon('play')+(live(g)?'В игре':'Играть')+'</button>'}
function go(p){page=p;$('query').value='';window.scrollTo(0,0);render()}
function render(){
 if(!db)return;releaseNav()
 $('avatar').src=custom('avatar')||db.avatar+'.png';$('nick').textContent=db.nickname
 $('expand').textContent=expanded?'Свернуть список':'Все платформы'
 for(const [id,start,end] of [['menu',0,4],['sources',4,pages.length]]){
  $(id).replaceChildren()
  for(let i=start;i<end;i++){
   const count=games.filter(g=>g.source===pages[i]).length
   if(i>=7&&!expanded&&!count&&i!==page)continue
   let b=document.createElement('button')
   b.innerHTML=sourceIcon(i)+pages[i]+(i>=4?'<span>'+count+'</span>':'')
   b.className=i===page?'on':'';b.onclick=()=>go(i);$(id).append(b)
  }
 }
 $('shelves').className=page===-1?'on':''
 $('storage').className=page===-2?'on':''
 $('prefs').className=page===-3?'on':''
 let q=$('query').value.trim().toLowerCase()
 let rows=games.filter(g=>(page!==2||fav(g))&&(page<4||g.source===pages[page])&&g.name.toLowerCase().includes(q))
 rows.sort([(a,b)=>last(b)-last(a),(a,b)=>a.name.localeCompare(b.name),(a,b)=>time(b)-time(a)][page===3?2:$('sort').selectedIndex])
 const hero=$('hero'),cards=$('cards')
 const folders=$('folders')
 folders.replaceChildren()
 if(page===-1)rows=collectionView(rows,folders)
 if(page>=7){
  const source=pages[page],roots=db.roots?.[source]||[]
  folders.innerHTML='<button id="folder">'+icon('plus')+'Добавить папку с играми</button>'+(roots.length?'<button id="forget">Отключить папки ('+roots.length+')</button>':'')
  $('folder').onclick=()=>send('folder',source)
  if(roots.length){
   $('forget').title=roots.join('\n')
   $('forget').onclick=()=>send('forget',source)
  }
 }
 hero.replaceChildren();cards.replaceChildren()
 if(buildHome(rows,q))return
 $('heading').textContent=q?'Результаты поиска':page===-1?folders.dataset.title:page?pages[page]:'Мои игры'
 $('count').textContent=rows.length
 $('sort').style.display=$('layout').style.display=page===3?'none':'flex'
 $('layout').innerHTML=icon(list?'grid':'list')
 cards.className=list?'list':''
 if(page<=-4){releasePage(cards);return}if(page===-2||page===-3){
  $('sort').style.display=$('layout').style.display='none'
  $('count').hidden=true
  if(page===-2)storageView(cards,q);else preferences(cards,q)
  return
 }
 $('count').hidden=false
 if(page===3){
  statistics(rows,cards)
 }else if(!rows.length&&page===-1){
  cards.innerHTML='<div class="empty">'+(q?'Ничего не найдено':shelfId==='all'?lang('Добавь игру в библиотеку.','Add a game to your library.'):shelfId==='star'?lang('Добавь игру в избранное с помощью сердечка на обложке.','Use the heart on a cover to add a favorite.'):shelfId==='fresh'?lang('Здесь появятся игры без запусков.','Unplayed games will appear here.'):'Добавь игры через «Изменить».')+'</div>'
 }else if(!rows.length){
  cards.innerHTML='<div class="empty">'+(q?'Ничего не найдено':page===2?'Нажми на сердечко на обложке, чтобы добавить игру.':'Здесь пока нет игр. Добавь игру или повтори поиск по платформам.')+'</div>'
 }else for(const g of rows){
  let a=document.createElement('article')
  if(!page&&!q&&hero.dataset.id===g.id)a.className='currentGame'
  a.innerHTML='<button class="tile" title="Открыть · '+esc(g.name)+'">'+(g.cover?'<img src="'+g.cover+'" alt="'+esc(g.name)+'">':esc(g.name))+'</button>'+heart(g)+
    '<div class="desc"><div><b>'+esc(g.name)+'</b><small>'+g.source+'　·　'+(live(g)?'В игре':time(g)?duration(time(g)):g.size?(g.size/1073741824).toFixed(1)+' ГБ':'Установлено')+'</small></div><button title="Подробнее">'+icon('more')+'</button></div>'
  a.querySelector('.tile').onclick=a.querySelector('.desc div').onclick=()=>{
   focusId=g.id;go(0)
   hero.animate([{opacity:.55},{opacity:1}],{duration:220})
  }
  a.querySelector('.overlay').onclick=()=>send('fav',g.id)
  a.querySelector('.desc button').onclick=()=>details(g)
  cards.append(a)
 }
}
const modal=$('modal')
function openBox(title,body){
 modal.innerHTML='<div class="row"><h2>'+esc(title)+'</h2><div class="spacer"></div><button id="close">'+icon('close')+'</button></div>'+body
 $('close').onclick=()=>modal.close()
 modal.showModal()
}
function details(g){
 openBox(g.name,'<p>'+esc(g.dir)+'</p><p>'+g.source+' · Время в Vautcher — '+duration(time(g))+'</p><div class="actions">'+play(g)+'<button id="hide">Скрыть из библиотеки</button></div>')
 const detail=document.createElement('button');detail.textContent='Страница игры';detail.onclick=()=>{modal.close();showGame(g)};document.getElementById("hide").before(detail);const collect=document.createElement('button')
 collect.textContent='В коллекцию'
 collect.onclick=()=>chooseShelf(g)
 $('hide').before(collect)
 const shortcut=document.createElement('button')
 shortcut.textContent=db.shortcuts[g.id]||'Горячая клавиша'
 shortcut.onclick=()=>keyDialog(g)
 $('hide').before(shortcut)
 const settings=document.createElement('button')
 settings.textContent='Профиль и сохранения'
 settings.onclick=()=>gameProfile(g)
 $('hide').before(settings)
 $('hide').onclick=()=>{send('hide',g.id);modal.close()}
 modal.querySelector('.pink').onclick=()=>{send('play',g.id);modal.close()}
}
$('profile').onclick=playerProfile
$('layout').onclick=()=>{list=!list;send('look',JSON.stringify({...db.look,list}));render()}
$('add').onclick=()=>{go(1);send('add')}
$('scan').onclick=()=>send('scan')
$('query').oninput=$('sort').onchange=render
document.onkeydown=e=>{if(e.ctrlKey&&e.code==='KeyK'&&!modal.open){e.preventDefault();$('query').focus()}}
chrome.webview.addEventListener('message',({data})=>{
 if(data.kind==='portrait'){previewPortrait(data.name);return}
 if(data.kind==='metrics'){captureSample(data);return}if(data.kind==='gameProfile'){profileUpdate(data);return}
 startup=data.startup
 if(pendingShelf&&data.db.shelves.some(s=>s.name===pendingShelf)){
  shelfId=data.db.shelves.find(s=>s.name===pendingShelf).id;pendingShelf=''
 }
 db=data.db;active=data.active;games=data.games.filter(g=>!db.hidden.includes(g.id))
 desktop=data;applyLook(db.look);setupRelease()
 render()
 if(data.message){$('toast').textContent=data.message;clearTimeout(timeout);timeout=setTimeout(()=>$('toast').textContent='',3200)}
})




