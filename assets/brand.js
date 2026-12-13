const brandNames=['Classic','Pulse','Oni','Orbit']
let shownMark=-1
function setBrand(){
 const n=db.mark||0
 if(n===shownMark)return
 const initial=shownMark<0
 shownMark=n
 const brand=document.querySelector('.brand')
 brand.innerHTML='<img src="marks/'+n+'.svg" alt="">VAUTCHER'
 brand.classList.toggle('classic',n===0)
 if(!initial||db.motion)intro(n)
}
function intro(n){
 const scene=$('splash')
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return
 scene.hidden=false
 scene.classList.remove('playing')
 scene.innerHTML='<div class="aura"></div><div class="emblem"><div class="arc"></div><div class="arc inner"></div><img src="marks/'+n+'.svg" alt=""><div class="flare"></div></div><div class="word">'+[...'VAUTCHER'].map((l,i)=>'<span style="--i:'+i+'">'+l+'</span>').join('')+'</div>'
 for(let i=0;i<32;i++){
  const star=document.createElement('span')
  star.className='dust'
  star.style.cssText='--angle:'+(i*137.5)+'deg;--dist:'+(130+(i*67)%260)+'px;--delay:'+(i%7)*37+'ms'
  scene.append(star)
 }
 void scene.offsetWidth
 scene.classList.add('playing')
 scene.onanimationend=e=>{if(e.animationName==='curtain')dismissIntro()}
 scene.onclick=dismissIntro
}
function dismissIntro(){
 const scene=$('splash');scene.hidden=true;scene.replaceChildren()
}
document.addEventListener('keydown',e=>{if(!document.getElementById('splash').hidden){dismissIntro();e.stopImmediatePropagation();e.preventDefault()}},true)
function brandOptions(box){
 const row=document.createElement('div')
 row.className='brandPicker'
 row.innerHTML='<div class="row"><b>'+lang('Логотип приложения','Application logo')+'</b><button>'+lang('Повторить заставку','Replay intro')+'</button></div><div class="marks">'+brandNames.map((name,i)=>'<button aria-pressed="'+(i===db.mark)+'"><img src="marks/'+i+'.svg" alt="">'+name+'</button>').join('')+'</div>'
 row.querySelector('button').onclick=()=>intro(db.mark)
 row.querySelectorAll('.marks button').forEach((el,i)=>el.onclick=()=>{if(db.mark===i)intro(i);else send('mark',String(i))})
 box.prepend(row)
}
function logoBoard(){
 dismissIntro()
 document.body.insertAdjacentHTML('beforeend','<section id="logoBoard"><div class="boardTop"><b>VAUTCHER</b><span>ВЫБОР ЛОГОТИПА</span></div><div class="boardGrid">'+brandNames.slice(1).map((name,i)=>{
  const src='marks/'+(i+1)+'.svg'
  return '<div class="proposal"><h2><span>0'+(i+1)+'</span>'+name+'</h2><img class="bigMark" src="'+src+'"><div class="lockup"><img src="'+src+'">VAUTCHER</div><div class="scale">'+[48,32,24,16].map(size=>'<div style="width:'+size+'px;height:'+size+'px"><img src="'+src+'"></div>').join('')+'</div></div>'
 }).join('')+'</div><div class="boardBottom">Значки Windows　 /　 48　 32　 24　 16 px</div></section>')
}
