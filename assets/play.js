function gameImage(g){
 const img=document.createElement('img')
 img.className='gameThumb'
 img.alt=''
 img.src=g.cover||g.hero||g.icon||db.avatar+'.png'
 if(!g.cover&&!g.hero&&g.icon)img.classList.add('appIcon')
 img.onerror=()=>{img.onerror=null;img.src=db.avatar+'.png'}
 return img
}
let profileGame=null
function profileSend(action,...args){
 send('gameProfile',JSON.stringify([profileGame.id,action,...args]))
}
function gameProfile(g){
 modal.close()
 profileGame=g
 openBox('Игровой профиль','<div id="gameHead"><div><b>'+esc(g.name)+'</b><small>'+esc(g.source)+'</small></div></div><div class="ranges"><button class="chosen" id="startTab">Запуск</button><button id="backupTab">Сохранения</button></div><div id="gameForm"></div><small id="gameStatus"></small>')
 $('gameHead').prepend(gameImage(g))
 $('startTab').onclick=() => profileTab(false)
 $('backupTab').onclick=() => profileTab(true)
 profileSend('read')
}
function profileTab(backups){
 $('startTab').className=backups?'':'chosen'
 $('backupTab').className=backups?'chosen':''
 $('launchFields').hidden=backups
 $('saveFields').hidden=!backups
}
function profileUpdate(data){
 if(!modal.open||!$('gameForm')||profileGame?.id!==data.id){
  if(data.message){$('toast').textContent=data.message;clearTimeout(timeout);timeout=setTimeout(()=>$('toast').textContent='',3500)}
  return
 }
 const {p,history,working}=data
 if(!$('launchFields')){
  $('gameForm').innerHTML='<div id="launchFields"><label class="launch"><input id="trayOnPlay" type="checkbox">Сворачивать Vautcher в трей при запуске</label><h4>Открывать вместе с игрой</h4><div id="helper"></div>'+
   (profileGame.source==='ПК'?'<h4>Параметры запуска</h4><input id="args" maxlength="512" placeholder="Например, -windowed">':'')+
   '<h4>Заметки</h4><textarea maxlength="1500" rows="3" id="notes" placeholder="Что сделать в следующей сессии?"></textarea><button id="profileSave" class="pink">Сохранить</button></div><div id="saveFields" hidden></div>'
  $('notes').value=p.notes
  if($('args'))$('args').value=p.args
  $('trayOnPlay').checked=p.hide
  $('profileSave').onclick=saveGameSettings
 }
 function saveGameSettings(){
  profileSend('save',$('trayOnPlay').checked?'1':'0',$('automatic')?.checked?'1':'0',$('notes').value,$('args')?.value||'')
 }
 $('helper').innerHTML='<div class="ranges"><button id="helperApp">'+(p.companion?'Заменить':'Выбрать приложение')+'</button>'+(p.companion?'<button id="unlink">Отключить</button>':'')+'</div><small>'+esc(p.companion)+'</small>'
 $('helperApp').onclick=()=>profileSend('app')
 if($('unlink'))$('unlink').onclick=()=>profileSend('unlink')
 $('saveFields').innerHTML='<h4>Папка сохранений</h4><small>'+esc(p.saves||'Выбери папку с локальными сохранениями этой игры.')+'</small><div class="ranges"><button id="chooseSaves">'+(p.saves?'Изменить папку':'Выбрать папку')+'</button>'+(p.saves?'<button id="disconnect">Отключить</button>':'')+'</div>'+
 (p.saves?'<label class="launch"><input type="checkbox" id="automatic" '+(p.auto?'checked':'')+'>Создавать копию после выхода из игры</label><div class="actions"><button id="copyNow" class="pink">Создать копию</button><button id="archives">Открыть копии ↗</button></div><h4>История · '+history.length+'</h4><div id="versions"></div><small>Копии хранятся на этом ПК без автоматического удаления. Перед восстановлением закрой игру.</small>':'')
 $('chooseSaves').onclick=()=>profileSend('folder')
 if(p.saves){
  $('automatic').onchange=saveGameSettings
  $('disconnect').onclick=()=>profileSend('clear')
  $('copyNow').onclick=()=>profileSend('copy')
  $('archives').onclick=()=>profileSend('open')
  for(const name of history){
   const el=document.createElement('div')
   el.className='version'
   const [date,t]=name.split(' ')
   el.innerHTML='<b>'+esc(date.split('-').reverse().join('.')+' · '+(t||'').slice(0,8).replaceAll('-',':'))+'</b><button>Восстановить</button>'
   el.lastChild.onclick=()=>profileSend('restore',name)
   $('versions').append(el)
  }
 }
 $('gameStatus').textContent=working?'Копирование…':data.message
 $('gameForm').inert=working
}
$('roulette').onclick=()=>{
 modal.close()
 openBox('Рулетка игр','<div class="spinControls"><select id="pool"><option>Все игры</option><option>Избранное</option>'+db.shelves.map(s=>'<option>'+esc(s.name)+'</option>').join('')+'</select><small id="poolSize"></small></div><div class="stage"><div id="track"></div><div class="needle"></div></div><div id="prize"></div><div class="spinActions"><button id="spin" class="pink">Крутить</button><button id="winnerPlay" hidden>'+icon('play')+'Играть</button></div>')
 const track=$('track'),spin=$('spin'),pool=$('pool'),result=$('prize'),launch=$('winnerPlay')
 const shelves=db.shelves.slice()
 let candidates=[],animation,chosen
 function card(g){
  const c=document.createElement('div')
  c.className='reelCard';c.append(gameImage(g))
  const b=document.createElement('b');b.textContent=g.name;c.append(b);return c
 }
 function prepare(){
  const i=pool.selectedIndex
  candidates=games.filter(g=>i===0||(i===1?fav(g):shelves[i-2]?.ids.includes(g.id)))
  $('poolSize').textContent='В розыгрыше · '+candidates.length
  spin.disabled=!candidates.length
  launch.hidden=true
  animation?.cancel()
  track.replaceChildren()
  for(let n=0;n<7&&candidates.length;n++)track.append(card(candidates[n%candidates.length]))
  track.style.transform='translateX(calc(-3 * var(--step)))'
  result.textContent=candidates.length?'Во что сыграем сегодня?':'Здесь пока нет игр'
  result.className=''
  spin.textContent='Крутить'
 }
 prepare();pool.onchange=prepare
 spin.onclick=async()=>{
  if(!candidates.length||spin.disabled)return
  spin.disabled=pool.disabled=true;launch.hidden=true
  result.className='';result.textContent='Выбираем игру…'
  const draw=()=>candidates[Math.floor(Math.random()*candidates.length)]
  chosen=draw()
  const lane=[...track.children].slice(0,7)
  const target=32
  for(let i=7;i<=target+3;i++)lane.push(card(i===target?chosen:draw()))
  animation?.cancel()
  track.replaceChildren(...lane)
  const offset=n=>'translateX(calc(-'+n+' * var(--step)))'
  animation=track.animate([{transform:offset(3)},{transform:offset(target)}],{duration:matchMedia('(prefers-reduced-motion: reduce)').matches?200:4100,easing:'cubic-bezier(.12,.70,.16,1)',fill:'forwards'})
  try{await animation.finished}catch{return}
  animation.cancel()
  track.replaceChildren(...lane.slice(target-3,target+4))
  track.children[3].classList.add('winner')
  send('spin');result.textContent=chosen.name;result.className='won'
  spin.disabled=pool.disabled=false;spin.textContent='Ещё раз'
  launch.hidden=false;launch.disabled=live(chosen)
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)for(let n=0;n<30;n++){
   const spark=document.createElement('span')
   spark.className='spark';result.append(spark)
   spark.animate([{transform:'translate(0,0)',opacity:1},{transform:'translate('+(Math.random()*580-290)+'px,'+(-60-150*Math.random())+'px) rotate(400deg)',opacity:0}],{duration:650+Math.random()*700,easing:'ease-out'}).finished.then(()=>spark.remove())
  }
 }
 launch.onclick=()=>{if(chosen){modal.close();focusId=chosen.id;go(0);send('play',chosen.id)}}
 function cancelSpin(){
  if(modal.open&&track.isConnected)return
  modal.removeEventListener('close',cancelSpin)
  animation?.cancel()
 }
 modal.addEventListener('close',cancelSpin)
}

