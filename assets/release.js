let currentGame,latest={},samples=[],tvMode=false,locked=false
const custom=key=>/^[a-f0-9]{32}\.(png|jpe?g|gif|webp)$/.test(db.art[key])?'https://art.local/'+db.art[key]:''
const opt=(key,v)=>send('options',JSON.stringify({[key]:Number(v)}))
const lang=(a,b)=>db.en?b:a
function setupRelease(){
 document.documentElement.lang=db.en?'en':'ru'
 for(const g of games){
  g.cover=custom('cover'+g.id)||g.cover
  g.hero=custom('hero'+g.id)||g.hero
 }
 document.body.classList.toggle('compact',db.compact)
 document.body.classList.toggle('motion',db.motion)
 document.body.classList.toggle('glow',db.glow)
 $('avatar').className='frame'+db.frame
 setBrand()
 if(tvMode)drawTV()
}
function releaseNav(){
 $('extra').innerHTML='<button id="monitor">'+icon('activity')+'Мониторинг</button><button id="awards">'+icon('cup')+'Достижения</button>'
 for(const [id,p] of [['monitor',-4],['awards',-5]]){
  $(id).onclick=()=>go(p);$(id).className=page===p?'on':''
 }
}
function attachPage(hero,g){
 const b=document.createElement('button');b.textContent='Об игре';b.className='learn';b.onclick=()=>showGame(g)
 hero.querySelector('.actions').append(b)
}
function showGame(g){currentGame=g.id;go(-6)}
function releasePage(cards){
 $('sort').style.display=$('layout').style.display='none';$('count').hidden=true
 cards.className='dashboard'
 if(page===-4)telemetry(cards)
 if(page===-5)awards(cards)
 if(page===-6)gamePage(cards,games.find(g=>g.id===currentGame))
}
function gamePage(cards,g){
 if(!g){go(1);return}
 $('heading').textContent=g.name
 const meta=db.info[g.id]||{},steam=g.source==='Steam'
 const shots=[...(meta.shots||[]),...[0,1,2,3].map(i=>custom('shot'+i+g.id))].filter(Boolean)
 cards.innerHTML='<section class="gameBanner"><img class="back" src="'+(g.hero||g.cover||db.avatar+'.png')+'"><div class="meta">'+esc(g.source)+' · '+duration(time(g))+'</div><div class="actions">'+play(g)+'<button id="configure">Профиль и сохранения</button><button id="finish">'+(db.finished.includes(g.id)?'✓ Пройдено':'Отметить пройденной')+'</button></div></section>'+
 '<div class="ranges"><button id="backHome">← Главная</button><button id="cover">Обложка</button><button id="banner">Баннер</button><button id="editMeta">Изменить описание</button>'+(steam?'<button id="storeInfo">Загрузить из Steam</button>':'')+'<button id="resetArt">Сбросить обложки</button></div>'+
 '<div class="charts"><section><h3>Об игре</h3><div class="copy">'+esc(meta.description||'Добавь описание игры.')+'</div></section><section><h3>Минимальные требования</h3><div class="copy">'+esc(meta.requirements||'Нет данных')+'</div></section></div>'+
 '<section><h3>Скриншоты</h3><div class="shots">'+shots.map(src=>'<button><img src="'+esc(src)+'"></button>').join('')+'<button id="shot">+ Скриншот</button></div></section>'
 cards.querySelector('.pink').onclick=()=>send('play',g.id)
 $('configure').onclick=()=>gameProfile(g);$('finish').onclick=()=>send('finish',g.id)
 $('cover').onclick=()=>send('art','cover'+g.id);$('banner').onclick=()=>send('art','hero'+g.id)
 $('backHome').onclick=()=>{focusId=g.id;go(0)}
 $('resetArt').onclick=()=>{send('clearArt','cover'+g.id);send('clearArt','hero'+g.id)}
 if(steam)$('storeInfo').onclick=e=>{e.currentTarget.disabled=true;send('store',g.id)}
 $('editMeta').onclick=()=>{
  openBox('Об игре','<textarea id="aboutGame" rows="5" maxlength="4000">'+esc(meta.description||'')+'</textarea><h3>Минимальные требования</h3><textarea rows="5" maxlength="4000" id="specs">'+esc(meta.requirements||'')+'</textarea><button class="pink" id="metaSave">Сохранить</button>')
  $('metaSave').onclick=()=>{send('info',JSON.stringify([g.id,$('aboutGame').value,$('specs').value]));modal.close()}
 }
 $('shot').onclick=()=>send('art','shot'+([0,1,2,3].find(i=>!custom('shot'+i+g.id))??0)+g.id)
 cards.querySelectorAll('.shots img').forEach(img=>img.parentNode.onclick=()=>openBox(g.name,'<img class="enlarge" src="'+esc(img.src)+'">'))
}
function captureSample(value){
 latest=value;samples.push(value);if(samples.length>60)samples.shift()
 if(page===-4&&$('graphs'))paintGraphs()
}
function telemetry(cards){
 $('heading').textContent='Мониторинг'
 cards.innerHTML='<div id="graphs"></div><section><h3>Оверлей · Shift + F3</h3><div class="ranges"><button class="chosen" id="toggleHUD">Показать / скрыть</button><select id="corner">'+['Сверху слева','Сверху справа','Снизу слева','Снизу справа'].map(x=>'<option>'+x+'</option>').join('')+'</select><span>Непрозрачность</span><input id="alpha" type="range" min="30" max="100" value="'+db.opacity+'"></div><small id="statusHUD"></small></section><section><h3>Средние показатели во время игры</h3><div id="perGame"></div></section>'
 $('toggleHUD').onclick=()=>send('hud')
 $('corner').selectedIndex=db.corner;$('corner').onchange=e=>opt('corner',e.target.selectedIndex)
 $('alpha').onchange=e=>opt('opacity',e.target.value)
 paintGraphs()
}
function paintGraphs(){
 $('graphs').innerHTML=['cpu','gpu','ram','fps'].map((key,i)=>{
  const vals=samples.map(v=>v[key]),max=key==='fps'?Math.max(60,...vals):100
  const t=i===0?latest.thermal:i===1?latest.temp:-1
  const points=vals.map((v,n)=>v<0?'':(n*300/59)+','+(80-76*v/max)).join(' ')
  return '<section><small>'+key.toUpperCase()+(t>=0?'　'+t+' °C':'')+'</small><h2>'+(latest[key]>=0?latest[key]+(i<3?'%':''):'—')+'</h2><svg viewBox="0 0 300 84" preserveAspectRatio="none"><polyline points="'+points+'" stroke="currentColor" fill="none" stroke-width="3"/></svg></section>'
 }).join('')
 $('statusHUD').textContent=latest.hudKey===false?'Shift + F3 занято':lang('FPS доступен во время игры. Прочерк означает отсутствие данных.','FPS is available in games. A dash indicates missing data.')
 const avg=(x,n)=>n?Math.round(x/n):'—'
 $('perGame').innerHTML=games.map(g=>{
  const p=(latest.perf||db.perf)[g.id];if(!p)return ''
  return '<div class="session"><b>'+esc(g.name)+'</b><small>CPU '+avg(p.cpu,p.n)+'% · GPU '+avg(p.gpu,p.gc)+' · RAM '+avg(p.ram,p.n)+'% · FPS '+avg(p.frames,p.fc)+' / max '+(p.peak||'—')+'</small></div>'
 }).join('')||'<small>Пока нет сессий с мониторингом</small>'
}
function progress(){
 const days={},today=new Date(),date=dateKey(today)
 for(const s of db.sessions)for(const [d,t] of Object.entries(s.days))days[d]=(days[d]||0)+t
 const monday=new Date();monday.setDate(monday.getDate()-(monday.getDay()+6)%7)
 const week=Object.keys(days).filter(d=>d>=dateKey(monday)).length
 let streak=0
 if(!days[date])today.setDate(today.getDate()-1)
 while(days[dateKey(today)]){streak++;today.setDate(today.getDate()-1)}
 const played=Object.values(db.seconds).filter(x=>x>0).length
 const tasks=[['Первый шаг',played,1],['Коллекционер',games.length,20],['Исследователь',played,10],['Перфекционист',db.finished.length,10],['Счастливчик',db.spins,25],['Куратор',db.shelves.length,3]]
 const xp=Object.keys(days).length*30+played*50+db.finished.length*100+Math.floor(sum(Object.values(db.seconds))/600)+db.spins*2+tasks.filter(t=>t[1]>=t[2]).length*50
 const level=1+Math.floor(xp/150)
 tasks.push(['Легенда',level,50])
 return {days,streak,level,xp,tasks,week,date}
}
function awards(cards){
 const {days,streak,level,xp,tasks,week,date}=progress()
 $('heading').textContent='Достижения'
 let cells=''
 for(let i=90;i>=0;i--){
  const day=new Date();day.setDate(day.getDate()-i)
  const d=dateKey(day),n=days[d]||0
  cells+='<span title="'+d+' · '+duration(n)+'" style="opacity:'+(n?Math.min(1,.38+n/10800):.095)+'"></span>'
 }
 const badge=([title,n,max],i)=>'<div class="badge '+(n>=max?'earned':'')+'"><strong>'+['✦','❖','✧','★','♛','◇','✵'][i%7]+'</strong><div><b>'+title+'</b><small>'+Math.min(n,max)+' / '+max+'</small></div></div>'
 cards.innerHTML='<section class="level"><h2>'+esc(db.nickname)+'　·　'+lang('Уровень ','Level ')+level+'</h2><progress max="150" value="'+xp%150+'"></progress><small>'+xp+' XP · '+lang('Дней подряд','Day streak')+' '+streak+'</small></section><div class="charts"><section><h3>Задания</h3>'+badge(['Сыграй сегодня',days[date]?1:0,1],0)+badge(['Играй три дня на этой неделе',week,3],1)+'</section><section><h3>Активность за 91 день</h3><div id="calendar">'+cells+'</div></section></div><section><h3>Значки</h3><div class="badges">'+tasks.map(badge).join('')+'</div><small>Рамки профиля открываются на уровнях 2 и 5</small></section>'
}
