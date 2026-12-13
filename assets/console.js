function systemTab(box){
 const level=progress().level
 box.innerHTML='<h3>Vautcher 1.3.0</h3><div class="option"><b>Язык / Language</b><div class="ranges"><button id="ru" class="'+(!db.en?'chosen':'')+'">Русский</button><button id="en" class="'+(db.en?'chosen':'')+'">English</button></div></div>'+
 [['compact','Скрыть источники'],['glow','Свечение'],['motion','Анимации и живой фон'],['sounds','Звуки консольного режима'],['music','Музыка консольного режима']].map(([key,title])=>'<label class="launch"><input type="checkbox" data-flag="'+key+'" '+(db[key]?'checked':'')+'>'+title+'</label>').join('')+
 '<div class="option"><b>Рамка профиля</b><select id="frame"><option>Классика</option><option>Неон</option><option '+(level<2?'disabled':'')+'>Орбита · Lv 2</option><option '+(level<5?'disabled':'')+'>Золото · Lv 5</option></select></div><h3>Библиотека и настройки</h3><div class="ranges"><button id="exportDb">Экспорт</button><button id="importDb">Восстановить</button><button id="refreshVersion">Проверить обновления</button></div><small>Профиль включает настройки, статистику и оформление. Сохранения игр копируются отдельно.</small>'
 $('ru').onclick=()=>opt('en',0);$('en').onclick=()=>opt('en',1)
 box.querySelectorAll('[data-flag]').forEach(x=>x.onchange=()=>opt(x.dataset.flag,x.checked))
 $('frame').selectedIndex=db.frame;$('frame').onchange=e=>opt('frame',e.target.selectedIndex)
 $('exportDb').onclick=()=>send('export');$('importDb').onclick=()=>send('import');$('refreshVersion').onclick=()=>send('update')
 box.insertAdjacentHTML('beforeend','<div class="option"><b>'+lang('Автообновления · установщик','Automatic updates · installer')+'</b><button id="channel">'+lang('Источник','Source')+'</button></div>')
 $('channel').onclick=()=>{
  openBox(lang('Источник обновлений','Update source'),'<p>'+lang('Укажи адрес папки релизов HTTPS. Установленная версия проверит его при запуске. Очисти поле, чтобы отключить загрузку.','Enter an HTTPS release directory. Installed copies check at startup. Clear to disable downloads.')+'</p><input id="shelfName" placeholder="https://…" value="'+esc(desktop.feed)+'"><button id="setUrl" class="pink">Сохранить</button>')
  $('setUrl').onclick=()=>{send('feed',$('shelfName').value);modal.close()}
 }
}
function presets(box){
 const b=document.createElement('div')
 b.className='ranges presets'
 ;['Neon Rose','Midnight','Aurora','Ember'].forEach((name,i)=>{
  const el=document.createElement('button');el.textContent=name;el.style.borderBottom='2px solid '+palette[[0,1,3,4][i]]
  el.onclick=()=>send('look',JSON.stringify({...db.look,accent:[0,1,3,4][i],background:[0,2,1,1][i],banner:[0,2,1,0][i]}))
  b.append(el)
 })
 box.prepend(b)
}
let audioCtx,chordTimer,chordNumber=0
function tone(f,d=.12,volume=.04){
 if(!audioCtx||document.hidden)return
 const osc=audioCtx.createOscillator(),gain=audioCtx.createGain(),t=audioCtx.currentTime
 osc.frequency.value=f;osc.connect(gain);gain.connect(audioCtx.destination)
 gain.gain.setValueAtTime(0,t);gain.gain.linearRampToValueAtTime(volume,t+d*.15);gain.gain.exponentialRampToValueAtTime(.0001,t+d)
 osc.start();osc.stop(t+d)
}
function music(){
 if(!tvMode||!db.music||!document.hasFocus())return
 const notes=[[146.83,220,329.63],[130.81,196,293.66],[110,164.81,261.63],[98,146.83,220]][chordNumber++%4]
 notes.forEach(f=>tone(f,5,.026))
}
let tvIndex=0,controlsTimer
function consoleMode(on){
 tvMode=on;send('console',on?'on':'off')
 document.body.classList.toggle('tvMode',on)
 clearInterval(chordTimer);clearInterval(controlsTimer)
 if(!on){$('screen')?.remove();audioCtx?.suspend();return}
 if(db.sounds||db.music){audioCtx??=new AudioContext();audioCtx.resume();music();chordTimer=setInterval(music,4000)}
 document.body.insertAdjacentHTML('beforeend','<div id="screen"></div>')
 tvIndex=Math.max(0,games.findIndex(g=>g.id===$('hero').dataset.id))
 drawTV();controlsTimer=setInterval(gamepad,70)
}
function drawTV(){
 const screen=$('screen')
 if(!screen)return
 const g=games[tvIndex]||games[0]
 screen.innerHTML='<img class="tvBack" src="'+(g?.hero||custom('avatar')||db.avatar+'.png')+'"><div class="tvTop"><b>V A U T C H E R</b><button id="exitTV">Esc　×</button></div><div class="tvTitle"><h1>'+esc(g?.name||'Vautcher')+'</h1><p>'+esc(g?.source||'')+' · '+(g?duration(time(g)):'')+'</p><div class="actions">'+(g?play(g):'')+'<span>← →　 /　◀ ▶　　 A · Enter　　 B · Esc</span></div></div><div id="rail"></div>'
 $('exitTV').onclick=()=>consoleMode(false)
 if(g)screen.querySelector('.pink').onclick=()=>{audioCtx?.suspend();send('play',g.id)}
 games.forEach((v,i)=>{
  const el=document.createElement('button');el.append(gameImage(v))
  el.className=i===tvIndex?'focus':'';el.title=v.name;el.onclick=()=>{tvIndex=i;drawTV()};$('rail').append(el)
 })
 screen.querySelector('.focus')?.scrollIntoView({block:'nearest',inline:'center'})
}
function tvKey(k){
 if(!tvMode)return
 if(k==='Escape'){consoleMode(false);return}
 if(k==='Enter'){$('screen').querySelector('.pink')?.click();return}
 if(!games.length)return
 tvIndex=(tvIndex+games.length+(k==='ArrowLeft'||k==='ArrowUp'?-1:1))%games.length
 if(db.sounds)tone(390+tvIndex%4*45)
 drawTV()
}
let oldKey='',held=0
function gamepad(){
 if(!document.hasFocus())return
 const pad=[...navigator.getGamepads()].find(Boolean);if(!pad)return
 const hit=i=>pad.buttons[i]?.pressed
 const key=hit(1)?'Escape':hit(0)?'Enter':hit(14)||pad.axes[0]<-.6?'ArrowLeft':hit(15)||pad.axes[0]>.6?'ArrowRight':''
 if(key&&(key!==oldKey||key.startsWith('Arrow')&&Date.now()-held>340)){tvKey(key);held=Date.now()}
 oldKey=key
}
$('tv').onclick=()=>consoleMode(true)
window.addEventListener('focus',()=>{if(tvMode)audioCtx?.resume()})
window.addEventListener('blur',()=>audioCtx?.suspend())
window.addEventListener('keydown',e=>{
 if(modal.open)return
 if(e.key==='F11'){e.preventDefault();if(!e.repeat)consoleMode(!tvMode)}
 else if(tvMode&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Enter','Escape'].includes(e.key)){e.preventDefault();if(!e.repeat||e.key!=='Enter')tvKey(e.key)}
})


