let startup=false,shelfId='',pendingShelf='',period=0
$('shelves').onclick=()=>go(-1)
const shelfColors=['var(--pink)','#aa8cff','#54cfc1','#ffac64','#65a9ff']
function collectionView(rows,box){
 const shelves=[...db.shelves,
  {id:'all',name:lang('Все игры','All games'),color:4,ids:games.map(g=>g.id)},
  {id:'star',name:lang('Избранное','Favorites'),color:1,ids:games.filter(fav).map(g=>g.id)},
  {id:'fresh',name:lang('Ещё не запускались','Unplayed'),color:2,ids:games.filter(g=>!last(g)&&!time(g)).map(g=>g.id)}]
 const current=shelves.find(s=>s.id===shelfId)||shelves[0]
 shelfId=current.id
 box.dataset.title=current.name
 box.innerHTML='<div class="shelfView"><div class="collectionHead"><h2>'+lang('Коллекции','Collections')+'</h2><button id="newShelf">'+icon('plus')+lang('Новая коллекция','New collection')+'</button></div><div class="albums"></div><div class="shelfTools"></div></div>'
 $('newShelf').onclick=()=>editShelf()
 const albums=box.querySelector('.albums'),tools=box.querySelector('.shelfTools')
 for(const s of shelves){
  const group=games.filter(g=>s.ids.includes(g.id)).sort((a,b)=>time(b)-time(a))
  const b=document.createElement('button')
  b.style.setProperty('--tint',shelfColors[s.color]||shelfColors[0])
  b.setAttribute('aria-pressed',s===current)
  b.title=s.name
  b.innerHTML='<div class="covers"></div><span>'+icon(db.shelves.includes(s)?'folder':s.id==='star'?'heart':'grid')+group.length+'</span><b>'+esc(s.name)+'</b><small>'+formatTime(sum(group.map(time)))+lang(' в играх',' played')+'</small>'
  for(const g of group.slice(0,3))b.firstChild.append(poster(g))
  b.onclick=()=>{shelfId=s.id;render()}
  albums.append(b)
  if(s===current)albums.scrollTop=Math.max(0,b.offsetTop-2)
 }
 if(db.shelves.includes(current)){
  tools.innerHTML='<button id="editShelf">'+icon('settings')+lang('Изменить коллекцию','Edit collection')+'</button>'
  $('editShelf').onclick=()=>editShelf(current)
 }else tools.textContent=lang('Автоподборка · обновляется вместе с библиотекой','Smart collection · updates with your library')
 return rows.filter(g=>current.ids.includes(g.id))
}
function chooseShelf(g){
 modal.close()
 openBox('В коллекцию','<p>'+esc(g.name)+'</p><div class="choices"></div><button id="createFromGame">'+icon('plus')+'Новая коллекция</button>')
 for(const s of db.shelves){
  const b=document.createElement('button'),inside=s.ids.includes(g.id)
  b.textContent=(inside?'✓  ':'+  ')+s.name
  b.title=inside?'Убрать из коллекции':'Добавить в коллекцию'
  b.onclick=()=>{
   send('shelf',JSON.stringify({...s,ids:inside?s.ids.filter(x=>x!==g.id):[...s.ids,g.id]}))
   modal.close()
  }
  modal.querySelector('.choices').append(b)
 }
 $('createFromGame').onclick=()=>editShelf(null,g)
}
function editShelf(s,game){
 modal.close()
 const ids=s?s.ids:game?[game.id]:[]
 openBox(s?'Изменить коллекцию':'Новая коллекция',
  '<input id="shelfName" maxlength="40" placeholder="Например, На выходные" value="'+esc(s?.name||'')+'"><p>Выбери игры</p><div class="choices">'+games.map(g=>'<label><input type="checkbox" '+(ids.includes(g.id)?'checked':'')+'><b>'+esc(g.name)+'</b><small>'+esc(g.source)+'</small></label>').join('')+'</div><p id="validation"></p><div class="actions"><button id="storeShelf" class="pink">Сохранить</button>'+(s?'<button id="removeShelf">Удалить коллекцию</button>':'')+'</div>')
 modal.querySelectorAll('.choices label').forEach((el,i)=>el.querySelector('input').after(gameImage(games[i])))
 $('shelfName').focus()
 const snapshot=[...games]
 let color=shelfColors[s?.color]?s.color:0
 $('shelfName').insertAdjacentHTML('afterend','<div class="shelfColors">'+shelfColors.map((c,i)=>'<button style="--tint:'+c+'" aria-label="'+lang('Цвет ','Color ')+(i+1)+'"></button>').join('')+'</div><input id="findGame" type="search" placeholder="'+lang('Поиск по названию или платформе','Find a game or platform')+'">')
 const swatches=modal.querySelectorAll('.shelfColors button')
 swatches.forEach((b,i)=>b.onclick=()=>{color=i;swatches.forEach(x=>x.setAttribute('aria-pressed',x===b))})
 swatches[color].click()
 const line=modal.querySelector('#findGame + p')
 line.className='pickLine'
 line.innerHTML='<span></span><button id="pickAll"></button>'
 const labels=[...modal.querySelectorAll('.choices label')]
 function refresh(){
  const q=$('findGame').value.trim().toLowerCase()
  labels.forEach((el,i)=>el.hidden=!(snapshot[i].name+' '+snapshot[i].source).toLowerCase().includes(q))
  const shown=labels.filter(el=>!el.hidden).map(el=>el.querySelector('input'))
  const clear=shown.every(x=>x.checked)
  line.firstChild.textContent=lang('Выбрано ','Selected ')+modal.querySelectorAll('.choices input:checked').length+' / '+labels.length
  $('pickAll').disabled=!shown.length
  $('pickAll').textContent=!shown.length?lang('Ничего не найдено','No matches'):clear?lang('Снять выбор','Deselect shown'):lang('Выбрать все','Select shown')
  $('pickAll').onclick=()=>{shown.forEach(x=>x.checked=!clear);refresh()}
 }
 $('findGame').oninput=modal.querySelector('.choices').onchange=refresh
 refresh()
 $('storeShelf').onclick=()=>{
  const name=$('shelfName').value.trim()
  if(!name||db.shelves.some(x=>x.id!==s?.id&&x.name.toLowerCase()===name.toLowerCase())){
   $('validation').textContent='Введи непустое название, которое ещё не занято.';return
  }
  const selected=ids.filter(id=>!snapshot.some(g=>g.id===id))
  modal.querySelectorAll('.choices input').forEach((el,i)=>{if(el.checked)selected.push(snapshot[i].id)})
  pendingShelf=name
  send('shelf',JSON.stringify({name,id:s?.id,color,ids:selected}))
  modal.close()
 }
 if(s)$('removeShelf').onclick=()=>{
  modal.close()
  openBox('Удалить коллекцию?','<p>«'+esc(s.name)+'» исчезнет из списка. Все игры и статистика сохранятся.</p><button class="pink" id="confirm">Удалить коллекцию</button>')
  $('confirm').onclick=()=>{send('removeShelf',s.id);modal.close()}
 }
}
const formatTime=t=>t<60?t+' с':t<3600?Math.floor(t/60)+' мин '+t%60+' с':duration(t)
const sum=values=>values.reduce((a,b)=>a+b,0)
const dateKey=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')
let statGame=''
function statistics(rows,cards){
 if(!rows.some(g=>g.id===statGame))statGame=''
 const options=rows.map(g=>'<option value="'+esc(g.id)+'" '+(g.id===statGame?'selected':'')+'>'+esc(g.name)+'</option>').join('')
 if(statGame)rows=rows.filter(g=>g.id===statGame)
 $('count').hidden=true
 const dates=Array.from({length:period||7},(_,i)=>{
  const d=new Date();d.setDate(d.getDate()+i+1-(period||7));return dateKey(d)
 })
 const daily=new Map(dates.map(d=>[d,0]))
 const totals=new Map(rows.map(g=>[g.id,period?0:time(g)]))
 let history=[],known=0
 for(const session of db.sessions){
  if(!totals.has(session.id))continue
  let seconds=0
  for(const [date,value] of Object.entries(session.days)){
   if(daily.has(date)){
    daily.set(date,daily.get(date)+value);seconds+=value
   }
  }
  if(period)totals.set(session.id,totals.get(session.id)+seconds)
  known+=session.seconds
  if(!period||seconds)history.push({...session,seconds:period?seconds:session.seconds})
 }
 const ranked=rows.map(g=>({...g,t:totals.get(g.id)})).filter(g=>g.t).sort((a,b)=>b.t-a.t)
 const total=sum([...totals.values()]),played=history.map(s=>s.seconds)
 const maximum=Math.max(1,...daily.values())
 const colors=['var(--pink)','#a990ff','#55d7d0','#ffaf70','#9caac5']
 const parts=ranked.slice(0,4)
 if(ranked.length>4)parts.push({name:'Остальные',t:sum(ranked.slice(4).map(g=>g.t))})
 let angle=0
 const segments=parts.map((g,i)=>{const a=angle;angle+=g.t/total*360;return colors[i]+' '+a+'deg '+angle+'deg'})
 const metrics=[[lang('Игр запущено','Games played'),ranked.length+' / '+rows.length],[lang('Сессии','Sessions'),played.length]]
 if(played.length)metrics.push([lang('В среднем','Average'),formatTime(Math.round(sum(played)/played.length))],[lang('Самая долгая','Longest'),formatTime(Math.max(...played))])
 const labels=['Всё время','7 дней','30 дней','90 дней']
 cards.className='dashboard insights'
 cards.innerHTML='<div class="statTools"><div class="ranges">'+[0,7,30,90].map((p,i)=>'<button data-days="'+p+'" class="'+(p===period?'chosen':'')+'">'+labels[i]+'</button>').join('')+'</div><select id="statGame" aria-label="'+lang('Игра','Game')+'"><option value="">'+lang('Все игры','All games')+'</option>'+options+'</select></div>'
 cards.querySelectorAll('[data-days]').forEach(b=>b.onclick=()=>{period=+b.dataset.days;render()})
 $('statGame').onchange=e=>{statGame=e.target.value;render()}
 if(!total){
  cards.insertAdjacentHTML('beforeend','<section class="quiet">'+icon('stats')+'<h3>'+lang('Нет данных за этот период','No activity for this period')+'</h3><small>'+lang('После игры здесь появятся время и история сессий.','Play a game to see time and session history.')+'</small></section>')
  return
 }
 const leader=ranked[0]
 cards.insertAdjacentHTML('beforeend','<section class="statHero"><div><span>'+lang('Время в играх','Play time')+'</span><h1>'+formatTime(total)+'</h1></div><button id="leader"><small>'+lang('Больше всего времени','Most played')+'</small><b>'+esc(leader.name)+'</b><span>'+formatTime(leader.t)+' · '+Math.round(100*leader.t/total)+'%</span></button></section>'+
 '<div class="summaryStats">'+metrics.map(([label,value])=>'<div><small>'+label+'</small><b>'+value+'</b></div>').join('')+'</div>'+
 '<div class="activityPanels"><section><h3>'+lang('Время по играм','Play time by game')+'</h3><div class="breakdown"><div class="ring" style="background:conic-gradient('+segments.join(',')+')"><div>'+ranked.length+'<small>'+lang(ranked.length%10===1&&ranked.length%100!==11?'игра':[2,3,4].includes(ranked.length%10)&&![12,13,14].includes(ranked.length%100)?'игры':'игр',ranked.length===1?'game':'games')+'</small></div></div><div class="gameRanks"></div></div></section></div>')
 $('leader').onclick=()=>showGame(leader)
 $('leader').prepend(poster(leader,'large'))
 const panels=cards.querySelector('.activityPanels'),ranks=cards.querySelector('.gameRanks')
 for(const [i,g] of ranked.entries()){
  const b=document.createElement('button'),pct=100*g.t/total
  b.innerHTML='<b>'+esc(g.name)+'</b><span>'+formatTime(g.t)+'</span><div><i style="width:'+pct+'%;background:'+colors[Math.min(i,4)]+'"></i></div><small>'+ (pct<1?'&lt;1':Math.round(pct))+'%</small>'
  b.prepend(gameImage(g));b.title=g.name;b.onclick=()=>showGame(g);ranks.append(b)
 }
 if(sum([...daily.values()])){
  panels.insertAdjacentHTML('afterbegin','<section><h3>'+lang('Активность за ','Activity over ')+dates.length+lang(' дней',' days')+'</h3><small id="readout"></small><div class="bars">'+dates.map((d,i)=>{
   const value=daily.get(d),date=d.slice(8)+'.'+d.slice(5,7)
   return '<button aria-label="'+date+' · '+formatTime(value)+'" data-date="'+date+' · '+formatTime(value)+'"><span style="height:'+(value?Math.max(3,100*value/maximum):0)+'%"></span><small>'+(i%Math.ceil(dates.length/6)===0?date:'')+'</small></button>'
  }).join('')+'</div></section>')
  const reset=()=>$('readout').textContent=lang('Пик · ','Peak · ')+cards.querySelectorAll('[data-date]')[[...daily.values()].indexOf(maximum)].dataset.date
  reset()
  cards.querySelectorAll('[data-date]').forEach(b=>{
   b.onmouseenter=b.onfocus=()=>$('readout').textContent=b.dataset.date
   b.onmouseleave=b.onblur=reset
  })
 }
 if(!period&&total>known)cards.insertAdjacentHTML('beforeend','<small class="legacy">'+formatTime(total-known)+lang(' учтено без дат сессий. Это время входит только в общий итог.',' recorded without dates. Included in all-time totals only.')+'</small>')
 if(history.length){
  const log=document.createElement('section')
  log.innerHTML='<h3>'+lang('Последние сессии','Recent sessions')+'</h3>'
  for(const s of history.sort((a,b)=>b.start-a.start).slice(0,10)){
   const g=rows.find(x=>x.id===s.id),b=document.createElement('button')
   b.className='session'
   b.innerHTML='<b>'+esc(g.name)+'</b><small>'+new Date(s.start*1000).toLocaleString(lang('ru','en'),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})+'</small><strong>'+formatTime(s.seconds)+'</strong>'
   b.prepend(gameImage(g));b.onclick=()=>showGame(g);log.append(b)
  }
  cards.append(log)
 }
}
