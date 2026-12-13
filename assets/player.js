function previewPortrait(name){
 const form=$('playerEdit')
 if(form&&/^[a-f0-9]{32}\.(png|jpe?g|gif|webp)$/.test(name))form.preview(name)
}
function playerProfile(){
 const {level,xp,streak,tasks}=progress()
 const ranked=games.filter(g=>time(g)>0).sort((a,b)=>time(b)-time(a))
 const avatar=custom('avatar')||db.avatar+'.png'
 const cover=(id)=>{
  const g=id==='auto'?ranked[0]:games.find(x=>x.id===id)
  const art=$('playerArt')
  art.replaceChildren()
  if(g)art.append(poster(g,'large'))
 }
 const header=()=>'<div class="playerHero"><div id="playerArt"></div><img id="portrait" class="frame'+db.frame+'" src="'+avatar+'"><div class="identity"><small>'+lang('Уровень ','Level ')+level+'</small><h2 id="displayName">'+esc(db.nickname)+'</h2><span id="displayBio">'+esc(db.bio||'')+'</span></div></div>'
 function overview(){
  openBox('Мой профиль',header()+
   '<button id="playerXP"><span>'+icon('cup')+lang('Достижения','Achievements')+' · '+tasks.filter(t=>t[1]>=t[2]).length+' / '+tasks.length+'</span><span>'+xp%150+' / 150 XP '+icon('right')+'</span><progress max="150" value="'+xp%150+'"></progress></button>'+
   '<div class="playerNumbers">'+[[lang('Время в играх','Play time'),formatTime(sum(games.map(time)))],[lang('В библиотеке','In library'),games.length],[lang('Пройдено','Completed'),db.finished.length],[lang('Дней подряд','Day streak'),streak]].map(([k,v])=>'<div><small>'+k+'</small><b>'+v+'</b></div>').join('')+'</div>'+
   (ranked.length?'<h3>'+lang('Больше всего времени','Most played')+'</h3><div id="playerTop"></div>':'')+
   '<div class="playerActions"><button id="editPlayer" class="pink">'+lang('Изменить профиль','Edit profile')+'</button><button id="playerStats">'+icon('stats')+lang('Статистика','Statistics')+'</button></div>')
  cover(db.profileBanner||'auto')
  $('playerXP').onclick=()=>{modal.close();go(-5)}
  $('playerStats').onclick=()=>{modal.close();statGame='';period=0;go(3)}
  for(const g of ranked.slice(0,3)){
   const b=document.createElement('button')
   b.innerHTML='<span>'+esc(g.name)+'</span><small>'+formatTime(time(g))+'</small>'
   b.prepend(gameImage(g));b.title=g.name;b.onclick=()=>{modal.close();showGame(g)}
   $('playerTop').append(b)
  }
  $('editPlayer').onclick=()=>{modal.close();edit()}
 }
 function edit(){
  let chosen=db.avatar,photo=custom('avatar')?'keep':'preset'
  const frames=[lang('Классика','Classic'),lang('Неон','Neon'),lang('Орбита','Orbit')+' · Lv 2',lang('Золото','Gold')+' · Lv 5']
  openBox(lang('Изменить профиль','Edit profile'),header()+
   '<form id="playerEdit"><div class="playerFields"><label>'+lang('Никнейм','Nickname')+'<input id="nickname" required maxlength="24" value="'+esc(db.nickname)+'"></label><label>'+lang('О себе','Bio')+'<input id="playerBio" maxlength="100" placeholder="'+lang('Короткий статус','Short status')+'" value="'+esc(db.bio||'')+'"></label></div>'+
   '<div class="portraitOptions">'+[0,1,2].map(n=>'<button type="button" aria-label="'+lang('Аватар ','Avatar ')+(n+1)+'"><img src="'+n+'.png"></button>').join('')+
   '<button type="button" id="photo">'+icon('plus')+lang('Фото или GIF','Photo or GIF')+'</button></div>'+
   '<div class="playerFields"><label>'+lang('Рамка','Frame')+'<select id="playerFrame">'+frames.map((t,i)=>'<option '+(level<[1,1,2,5][i]?'disabled':'')+'>'+t+'</option>').join('')+'</select></label>'+
   '<label>'+lang('Обложка','Cover')+'<select id="playerBanner"><option value="auto">'+lang('Самая популярная игра','Most played game')+'</option><option value="plain">'+lang('Градиент','Gradient')+'</option>'+games.map(g=>'<option value="'+esc(g.id)+'">'+esc(g.name)+'</option>').join('')+'</select></label></div>'+
   '<label class="launch"><input id="startup" type="checkbox" '+(startup?'checked':'')+'><div>'+lang('Запускать вместе с Windows','Start with Windows')+'<small>'+lang('Сразу в трей, без открытия окна','Start minimized to tray')+'</small></div></label>'+
   '<small id="portraitError" role="alert"></small><div class="playerActions"><button id="save" class="pink">Сохранить</button><button type="button" id="cancelPlayer">'+lang('Отмена','Cancel')+'</button>'+(db.hidden.length?'<button type="button" id="restore">'+lang('Вернуть скрытые','Unhide games')+' · '+db.hidden.length+'</button>':'')+'</div></form>')
  const form=$('playerEdit'),face=$('portrait'),name=$('nickname'),banner=$('playerBanner'),frame=$('playerFrame')
  frame.selectedIndex=db.frame
  frame.onchange=()=>face.className='frame'+frame.selectedIndex
  banner.value=db.profileBanner||'auto'
  if(banner.selectedIndex<0)banner.value='auto'
  banner.onchange=()=>cover(banner.value);banner.onchange()
  name.oninput=()=>{name.setCustomValidity('');$('displayName').textContent=name.value.trim()||db.nickname}
  $('playerBio').oninput=e=>$('displayBio').textContent=e.target.value
  const presets=[...form.querySelectorAll('.portraitOptions button:not(#photo)')]
  function select(src){
   $('portraitError').textContent=''
   $('save').disabled=true
   face.onload=()=>{$('save').disabled=false}
   face.onerror=()=>{$('portraitError').textContent=lang('Не удалось открыть фото. Выбери другое.','Cannot open image. Choose another.')}
   face.src=src
   presets.forEach((b,i)=>b.setAttribute('aria-pressed',photo==='preset'&&chosen===i))
   $('photo').setAttribute('aria-pressed',photo!=='preset')
  }
  presets.forEach((b,i)=>b.onclick=()=>{chosen=i;photo='preset';select(i+'.png')})
  select(avatar)
  form.preview=file=>{photo='new';select('https://art.local/'+file)}
  $('photo').onclick=()=>send('portrait')
  modal.addEventListener('close',function cleanup(){
   if(modal.open&&form.isConnected)return
   modal.removeEventListener('close',cleanup);send('discardPortrait')
  })
  $('cancelPlayer').onclick=()=>{modal.close();overview()}
  let restore=false
  if($('restore'))$('restore').onclick=()=>{restore=!restore;$('restore').textContent=(restore?'✓ ':'')+lang('Вернуть скрытые','Unhide games')+' · '+db.hidden.length}
  form.onsubmit=e=>{
   e.preventDefault()
   if(!name.value.trim()){name.setCustomValidity(lang('Введи никнейм','Enter a nickname'));name.reportValidity();return}
   if($('save').disabled)return
   send('player',JSON.stringify({name:name.value.trim(),bio:$('playerBio').value,avatar:chosen,photo,frame:frame.selectedIndex,banner:banner.value}))
   if(restore)send('restore')
   if(startup!==$('startup').checked)send('startup',$('startup').checked?'on':'off')
   modal.close()
  }
 }
 overview()
}
