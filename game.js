const $=s=>document.querySelector(s),page=$('main'),pop=$('dialog'),audio=$('audio')
const icon=e=>'<img alt="" class="ico" src="'+I[e]+'">'
const img=(src,c='mini')=>'<img alt="" class="'+c+'" src="'+src+'">'
const speaker=on=>'<svg class="speaker" viewBox="0 0 24 24"><path d="M2 9h5l6-5v16l-6-5H2Z"/><path fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" d="'+(on?'M16 8q4 4 0 8M19 5q7 7 0 14':'M16 9l6 6m0-6-6 6')+'"/></svg>'
let state={points:{},pos:0,sound:true},mode=0,idx,choices,answered=false,helped=false
try{Object.assign(state,JSON.parse(localStorage.getItem('jelajah-v1')))}catch{}
function save(){try{localStorage.setItem('jelajah-v1',JSON.stringify(state))}catch{}}
function speak(k,force=false){
 audio.pause()
 if(force&&!state.sound){state.sound=true;stats()}
 if(!state.sound)return
 audio.src=A[k];audio.play().catch(()=>{})
}
function count(l){return D.slice(l*5,l*5+5).filter(d=>state.points[d[0]]).length}
function stats(){
 save()
 $('#stats').innerHTML='<span class="chip" aria-label="Skor">'+icon('🏆')+Object.values(state.points).reduce((a,b)=>a+b,0)+'</span><button aria-label="Koleksi bintang" onclick="go(2)">'+icon('⭐')+Object.keys(state.points).length+'</button>'
 $('#sound').innerHTML=speaker(state.sound)
 $('#sound').setAttribute('aria-pressed',state.sound)
}
$('#logo').innerHTML=icon('🌏')+' Jelajah Dunia'
$('#sound').onclick=()=>{state.sound=!state.sound;stats();audio.pause();if(state.sound) repeat()}
function repeat(){if(pop.open&&pop.dataset.clip)speak(pop.dataset.clip,true);else if(mode===0)speak(D[idx][0],true);else if(mode===1)speak('map',true)}
function modal(content,clip='',close=true){
 pop.dataset.clip=clip
 pop.innerHTML=(close?'<button class="close" aria-label="Tutup" onclick="dismiss()">×</button>':'')+content
 if(!pop.open)pop.showModal()
 if(clip)speak(clip)
}
function dismiss(){pop.close();audio.pause()}
pop.oncancel=ev=>{if(!$('.close'))ev.preventDefault();else audio.pause()}
function go(m){
 dismiss();mode=m
 $('nav').innerHTML=['Tebak Bendera','Peta Dunia','Koleksi'].map((s,i)=>'<button class="'+(m===i?'active':'')+'" onclick="go('+i+')">'+icon(['🎮','🗺','🎒'][i])+s+'</button>').join('')
 page.className=m===1?'world':''
 if(m===0)quiz();else if(m===1)world();else album()
}
function shuffle(a){for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function quiz(){
 idx=state.pos;let [c,name]=D[idx],q=idx%5,l=Math.floor(idx/5)
 if(!choices){
 let pool=shuffle(D.filter(d=>d[0]!==c))
 choices=idx===0&&!state.points.id?[D[1],D[0],D[2]]:shuffle([D[idx],...pool.slice(0,2)])
 answered=helped=false
 }
 page.innerHTML='<div class="meter"><button class="blue" onclick="levels()">Level '+(l+1)+' ﹀</button><div class="steps">'+Array.from({length:5},(_,i)=>'<i class="'+(i<q?'past':i===q?'now':'')+'"></i>').join('')+'</div><b>Soal '+(q+1)+' / 5</b></div><div class="row question"><h1>Mana bendera <strong>'+name+'?</strong></h1><button class="round" aria-label="Dengarkan soal" onclick="repeat()">'+speaker(true)+'</button></div><div class="answers">'+choices.map((d,i)=>'<button class="choice" onclick="answer('+i+')" aria-label="Bendera '+ 'ABC'[i]+'">'+img(d[4],'flag')+'<span class="letter">'+'ABC'[i]+'</span></button>').join('')+'</div><div class="row actions" aria-live="polite"></div>'
 if(answered)success();else{$('.actions').innerHTML=hintButton;speak(c)}
}
const hintButton='<button class="hint" onclick="hint()">'+icon('💡')+' Petunjuk</button>'
function hint(){helped=true;modal('<h2>Cari yang sama!</h2>'+img(D[idx][4],'flag sample')+'<button class="blue" onclick="dismiss()">Aku tahu!</button>','hint')}
function levels(){
 modal('<h2>Pilih Level</h2><div class="levels">'+Array.from({length:10},(_,l)=>'<button '+(l&&count(l-1)<5?'disabled':'')+' onclick="start('+l+')">'+(l&&count(l-1)<5?icon('🔒'):icon('⭐'))+(l+1)+'<small>'+count(l)+'/5</small></button>').join('')+'</div><p>Raih 5 bintang untuk membuka level berikutnya.</p>')
}
function start(l){
 let k=D.slice(l*5,l*5+5).findIndex(d=>!state.points[d[0]])
 state.pos=l*5+Math.max(0,k);choices=null;save();go(0)
}
function answer(i){
 if(answered)return
 let btn=document.querySelectorAll('.choice')[i],c=D[idx][0]
 if(choices[i][0]!==c){
 helped=true;btn.classList.add('bad');btn.disabled=true;btn.lastElementChild.textContent='×'
 $('.actions').innerHTML='Coba lagi, yuk! '+hintButton;speak('wrong');return
 }
 answered=true;let old=state.points[c]||0
 state.points[c]=Math.max(old,helped?5:10)
 state.pos=idx;stats();success(state.points[c]-old);celebrate();speak('yes')
}
function success(gain=0){
 document.querySelectorAll('.choice').forEach((b,i)=>{b.disabled=true;if(choices[i]===D[idx]){b.classList.add('good');b.lastElementChild.textContent='✓'}})
 $('.actions').innerHTML='<span>Hebat! '+(gain?'+'+gain:'')+'</span><button onclick="fact('+idx+')">'+img(D[idx][2],'mini')+' Fakta</button><button class="blue" onclick="next()">'+(idx%5===4?'Hasil':'Lanjut')+' →</button>'
}
function celebrate(){
 for(let i=0;i<35;i++){
 let el=document.createElement('span');el.className='conf';el.style.cssText='left:'+Math.random()*95+'%;animation-delay:'+Math.random()*.45+'s;color:'+['#ff4262','#ffbd00','#168af1','#45c763'][i%4]
 el.innerHTML=i%4?'◆':icon('⭐');document.body.append(el);setTimeout(()=>el.remove(),2200)
 }
}
function next(){
 if(!answered)return
 let l=Math.floor(idx/5)
 if(idx%5!==4){state.pos++;choices=null;save();quiz();return}
 let score=D.slice(l*5,l*5+5).reduce((v,d)=>v+state.points[d[0]],0)
 state.pos=(idx+1)%50;choices=null;save()
 modal(icon('🎉')+'<h2>'+(l===9?'50 negara dijelajahi!':'Level '+(l+1)+' selesai!')+'</h2>'+icon('⭐').repeat(5)+'<p>Skor terbaik level ini '+score+' / 50</p><button class="blue" onclick="start('+(l+1)%10+')">'+(l===9?'Main lagi':'Level '+(l+2))+' →</button><button onclick="go(2)">Lihat koleksi</button>','done',false);celebrate()
}
function fact(i){
 let [c,name,e,f,flag]=D[i]
 modal('<h2>'+name+'</h2><div class="row">'+img(flag,'flag art')+img(e,'art')+'</div><p>'+f+'</p><div class="row"><button class="round" aria-label="Dengar lagi" onclick="repeat()">'+speaker(true)+'</button><button class="blue" onclick="dismiss()">Kembali</button></div>',c+'f')
}
function album(){
 page.innerHTML='<section class="panel"><h2>'+icon('⭐')+' '+Object.keys(state.points).length+' / 50 bintang</h2>Setiap negara punya satu bintang. Jawab langsung untuk 10 poin, atau 5 poin setelah dibantu.<div class="album">'+D.map(([c,n,e],i)=>'<button onclick="fact('+i+')">'+(state.points[c]?icon('⭐'):img(e,'ico'))+n+'</button>').join('')+'</div></section>'
}
function groupPins(){
 const atlas=$('.atlas'),pins=[...atlas.querySelectorAll('.pin:not(.cluster)')]
 atlas.querySelectorAll('.cluster').forEach(b=>b.remove())
 const groups=[]
 pins.forEach((p,i)=>{
  let x=(180+D[i][5])/360,y=(85-D[i][6])/150
  let group=groups.find(g=>Math.abs(g.x-x)*atlas.clientWidth<35&&Math.abs(g.y-y)*atlas.clientHeight<34)
  if(!group){group={x,y,list:[]};groups.push(group)}
  group.list.push(p);p.style.display='flex'
 })
 for(let g of groups){
  if(g.list.length<2)continue
  let b=document.createElement('button')
  b.className='pin cluster';b.textContent=g.list.length
  b.title='Perbesar untuk melihat '+g.list.length+' negara'
  b.style.left=g.x*100+'%';b.style.top=g.y*100+'%'
  b.onclick=()=>resizeMap(2.5,g.x,g.y)
  g.list.forEach(p=>p.style.display='none')
  atlas.append(b)
 }
}
let zoom
function world(){
 page.innerHTML='<section class="panel"><h2>Peta Dunia</h2>Sentuh angka untuk memperbesar, lalu pilih bendera!<div class="tools"><button aria-label="Perkecil" onclick="resizeMap(.66)">−</button><button aria-label="Perbesar" onclick="resizeMap(1.5)">+</button><select aria-label="Pilih negara" onchange="locate(this.value)"><option value="">Pilih negara</option>'+D.map((d,i)=>[d[1],i]).sort(([a],[b])=>a.localeCompare(b)).map(([n,i])=>'<option value="'+i+'">'+n+'</option>').join('')+'</select></div><div class="viewport"><div class="atlas"><svg viewBox="0 0 1800 750"><path fill="#87cc68" stroke="#f6ffe2" stroke-width="1.5" d="'+land+'"/></svg>'+D.map(([c,n,e,f,b,x,y],i)=>'<button class="pin" aria-label="'+n+'" title="'+n+'" style="left:'+((x+180)/3.6)+'%;top:'+((85-y)/1.5)+'%" onclick="fact('+i+')">'+img(b,'')+'</button>').join('')+'</div></div></section>'
 zoom=Math.max(940,$('.viewport').clientWidth);resizeMap(1,.57,.51);speak('map')
}
function resizeMap(by,x,y){
 let v=$('.viewport'),a=$('.atlas')
 x=x??(v.scrollLeft+v.clientWidth/2)/a.offsetWidth;y=y??(v.scrollTop+v.clientHeight/2)/a.offsetHeight
 zoom=Math.min(9600,Math.max(v.clientWidth,zoom*by));a.style.width=zoom+'px';groupPins()
 v.scrollLeft=x*a.offsetWidth-v.clientWidth/2;v.scrollTop=y*a.offsetHeight-v.clientHeight/2
}
function locate(i){
 if(i==='')return
 let d=D[i];resizeMap(9600/zoom,(180+d[5])/360,(85-d[6])/150);fact(i);$('select').value=''
}
stats();go(0)
