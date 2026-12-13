let desktop,drive='',order='size',tab='theme'
const palette=['#ff459a','#b48aff','#68b1ff','#47e2bb','#ff965c','#ff6175']
const shades=['Роза','Сирень','Небо','Мята','Персик','Коралл']
$('storage').onclick=()=>{go(-2);send('drives')}
$('prefs').onclick=()=>go(-3)
function applyLook(look){
 const root=document.documentElement
 root.style.setProperty('--pink',palette[look.accent]||palette[0])
 root.dataset.bg=look.background
 root.dataset.banner=look.banner
 root.dataset.list=look.list;root.dataset.cols=look.columns
 list=look.list
}
function preferences(cards,q){
 $('heading').textContent='Настройки'
 cards.className='dashboard'
 cards.innerHTML='<div class="ranges"><button id="theme">Оформление</button><button id="shortcuts">Горячие клавиши</button></div><section id="prefsBody"></section>'
 cards.firstChild.insertAdjacentHTML('beforeend','<button id="system">Система</button>')
 for(const id of ['theme','shortcuts','system']){
  $(id).className=tab===id?'chosen':''
  $(id).onclick=()=>{tab=id;render()}
 }
 const box=$('prefsBody')
 if(tab==='system'){systemTab(box);return}
 if(tab==='shortcuts'){
  box.innerHTML='<h3>Быстрый запуск</h3><small>Сочетания работают во всех приложениях, пока Vautcher открыт или свёрнут в трей.</small>'
  for(const g of games.filter(g=>g.name.toLowerCase().includes(q))){
   const row=document.createElement('div')
   row.className='session binding'
   row.innerHTML='<b>'+esc(g.name)+'</b><small>'+esc(g.source)+'</small>'+(desktop.conflicts.includes(g.id)?'<small>Занято</small>':'')+'<button>'+esc(db.shortcuts[g.id]||'Назначить')+'</button>'
   row.querySelector('button').onclick=()=>keyDialog(g)
   box.append(row)
  }
  for(const [id,key] of Object.entries(db.shortcuts))if(!games.some(g=>g.id===id)){
   const b=document.createElement('button')
   b.textContent='Снять '+key+' со скрытой или недоступной игры'
   b.onclick=()=>send('key',JSON.stringify([id,'']))
   box.append(b)
  }
  return
 }
 const groups={background:['Фон','Графит','Чёрный','Сумерки'],banner:['Баннер','Стандартный','Компактный','Большой'],columns:['Размер карточек','Средние','Мелкие','Крупные'],list:['Библиотека','Сетка','Список']}
 box.innerHTML='<h3>Оформление</h3><small>Изменения сохраняются сразу</small><div class="option"><b>Цвет акцента</b><div class="swatches">'+palette.map((color,i)=>'<button data-accent="'+i+'" title="'+shades[i]+'" style="background:'+color+'">'+(db.look.accent===i?'✓':'')+'</button>').join('')+'</div></div>'+
 Object.entries(groups).map(([field,[title,...values]])=>'<div class="option"><b>'+title+'</b><div class="ranges">'+values.map((name,i)=>'<button data-field="'+field+'" data-value="'+i+'" class="'+(+db.look[field]===i?'chosen':'')+'">'+name+'</button>').join('')+'</div></div>').join('')+
 '<div class="actions"><button id="homePreview" class="pink">На главную</button><button id="resetTheme">По умолчанию</button></div>'
 presets(box)
 brandOptions(box)
 const save=look=>{applyLook(look);send('look',JSON.stringify(look))}
 const sample=games.find(g=>g.id===focusId)||games.find(g=>g.hero)
 const preview=document.createElement('div')
 preview.className='themeSample'
 preview.innerHTML='<div class="sampleBanner"><img src="'+(sample?.hero||db.avatar+'.png')+'"><b>'+esc(sample?.name||'Vautcher')+'</b><span>'+icon('play')+'Предпросмотр</span></div><div class="sampleCards">'+[0,1,2,3].map(i=>'<div><img src="'+(games[i]?.cover||i%3+'.png')+'"></div>').join('')+'</div>'
 box.querySelector('.actions').before(preview)
 box.querySelectorAll('[data-accent]').forEach(b=>b.onclick=()=>save({...db.look,accent:+b.dataset.accent}))
 box.querySelectorAll('[data-field]').forEach(b=>b.onclick=()=>save({...db.look,[b.dataset.field]:b.dataset.field==='list'?!!+b.dataset.value:+b.dataset.value}))
 $('resetTheme').onclick=()=>save({accent:0,background:0,banner:0,columns:0,list:false})
 $('homePreview').onclick=()=>go(0)
}
function keyDialog(g){
 modal.close()
 const current=db.shortcuts[g.id]
 openBox('Горячая клавиша','<p>'+esc(g.name)+'</p><div class="actions shortcuts"><select id="mods"><option>Ctrl+Alt</option><option>Ctrl+Shift</option></select> + <select id="letter">'+[...'1234567890ABCDEFGHIJKLMNOPQRSTUVWXYZ'].map(c=>'<option>'+c+'</option>').join('')+'</select></div><p>Сочетание запускает игру сразу, даже из трея.</p><div class="actions"><button class="pink" id="assign">Назначить</button>'+(current?'<button id="unbind">Убрать сочетание</button>':'')+'</div>')
 if(current){$('mods').value=current.slice(0,-2);$('letter').value=current.at(-1)}
 const bind=key=>{send('key',JSON.stringify([g.id,key]));modal.close()}
 $('assign').onclick=()=>bind($('mods').value+'+'+$('letter').value)
 if(current)$('unbind').onclick=()=>bind('')
}
const bytes=n=>n===0?'0 ГБ':n<0?'Нет данных':n<1048576?(n/1024).toFixed(0)+' КБ':n<1073741824?(n/1048576).toFixed(1)+' МБ':(n/1073741824).toFixed(1)+' ГБ'
const folderSize=g=>desktop.measured[g.dir]>=0?desktop.measured[g.dir]:g.size||-1
const onDisk=(g,d)=>g.dir.toLowerCase().startsWith(d.root.toLowerCase())
function storageView(cards,q){
 $('heading').textContent='Дисковое пространство'
 cards.className='dashboard'
 const all=desktop.games
 if(!desktop.disks.some(d=>d.root===drive))drive=''
 const rows=all.filter(g=>(!drive||onDisk(g,{root:drive}))&&g.name.toLowerCase().includes(q))
 rows.sort(order==='size'?(a,b)=>folderSize(b)-folderSize(a):(a,b)=>last(a)-last(b))
 cards.innerHTML='<div class="volumes">'+desktop.disks.map((d,i)=>{
  const paths=new Map()
  for(const g of all.filter(g=>onDisk(g,d)&&folderSize(g)>=0))paths.set(g.dir.toLowerCase(),folderSize(g))
  const used=d.total-d.free,folders=[...paths.keys()].sort()
  let amount=0
  for(const folder of folders){
   let parent=folder.slice(0,folder.lastIndexOf('\\'))
   while(parent.includes('\\')&&!paths.has(parent))parent=parent.slice(0,parent.lastIndexOf('\\'))
   if(!paths.has(parent))amount+=paths.get(folder)
  }
  return '<button data-volume="'+i+'" class="volume '+(d.root===drive?'chosen':'')+'"><div><b>Диск '+esc(d.root.slice(0,2))+'</b><small>'+bytes(d.free)+' свободно из '+bytes(d.total)+'</small></div><div class="meter"><span style="width:'+100*Math.min(amount,used)/d.total+'%"></span><i style="width:'+100*Math.max(0,used-amount)/d.total+'%"></i></div><div><strong>Игры · '+bytes(amount)+'</strong><small>Остальное · '+bytes(Math.max(0,used-amount))+'</small></div></button>'
 }).join('')+'</div><div class="ranges"><button id="allDrives" class="'+(!drive?'chosen':'')+'">Все диски</button><button id="measure" '+(desktop.measuring?'disabled':'')+'>'+icon('refresh')+(desktop.measuring?'Идёт подсчёт…':'Пересчитать папки')+'</button><button id="apps">Приложения Windows ↗</button></div>'+
 '<section><div class="diskhead"><h3>Папки игр · '+rows.length+'</h3><select id="diskOrder"><option value="size">Сначала крупные</option><option value="last">Давно не запускались</option></select></div><small>Учтены и скрытые игры. Размеры взяты из данных платформ или подсчитаны по файлам папок.</small><div id="diskRows"></div></section>'
 cards.querySelectorAll('[data-volume]').forEach(b=>b.onclick=()=>{const r=desktop.disks[b.dataset.volume].root;drive=drive===r?'':r;render()})
 $('allDrives').onclick=()=>{drive='';render()}
 $('measure').onclick=()=>send('measure')
 $('apps').onclick=()=>send('installed')
 $('diskOrder').value=order
 $('diskOrder').onchange=e=>{order=e.target.value;render()}
 for(const g of rows){
  const el=document.createElement('div')
  el.className='session diskrow'
  const date=last(g)?new Date(last(g)*1000).toLocaleDateString('ru'):'Нет запусков'
  el.innerHTML=(g.cover?'<img src="'+g.cover+'">':'')+'<div><b>'+esc(g.name)+'</b><small title="'+esc(g.dir)+'">'+esc(g.dir)+'</small></div><small>'+date+'</small><strong>'+bytes(folderSize(g))+'</strong><button title="Открыть папку">Папка ↗</button>'
  el.querySelector('button').onclick=()=>send('location',g.id)
  $('diskRows').append(el)
 }
}

