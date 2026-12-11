'use strict';
const $=s=>document.querySelector(s), app=$('#app'), dlg=$('dialog'), ids=cards.map(c=>c[0]), names=new Map(cards);
const paths={
 home:'M3 10 12 3l9 7v11h-7v-7h-4v7H3Z',
 book:'M3 5q5-2 9 1 4-3 9-1v15q-5-2-9 1-4-3-9-1zM12 6v15',
 chart:'M5 20v-7m7 7V4m7 16V9',
 arrow:'M4 12h16m-7-7 7 7-7 7',back:'M20 12H4m7-7-7 7 7 7',
 go:'M5 19 19 5M6 5h13v13',close:'M6 6l12 12M6 18 18 6',
 loop:'M12 12C9 8 8 6 6 6a6 6 0 0 0 0 12c4 0 8-12 12-12a6 6 0 0 1 0 12q-3 0-6-6',
 retry:'M3 10a9 9 0 1 1 2 8M3 4v6h6',ticket:'M2 5h20v5a2 2 0 0 0 0 4v5H2v-5a2 2 0 0 0 0-4zM15 5v2m0 4v2m0 4v2',
 star:'M12 2 15 9 22 10 17 15 18 22 12 18 6 22 7 15 2 10 9 9Z',
 check:'M4 12l5 5L20 6',undo:'M4 10h10a6 6 0 0 1 0 12M9 5l-5 5 5 5',trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 erase:'M3 14 14 3l7 7-11 11H8zM8 9l7 7m-5 5h11',grid:'M3 3h18v18H3zM3 12h18M12 3v18',info:'M12 3a9 9 0 1 0 .01 0M12 11v6m0-10v.5',
 tune:'M3 7h4m4 0h10M3 17h10m4 0h4M7 5h4v4H7zm6 10h4v4h-4z'};
const ico=k=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${paths[k]}"/></svg>`;
const btn=(a,t,c='',attr='')=>`<button class="${c}" data-a="${a}" ${attr}>${t}</button>`;
const tool=(a,k,t,c='')=>btn(a,ico(k),'tool '+c,`title="${t}" aria-label="${t}"`);
let db={stats:{},stars:[],history:[],recent:[],range:[1,Math.max(...ids)],grid:true};
try{Object.assign(db,JSON.parse(localStorage.getItem('kontur1')))}catch{}
if(db.run?.mode==='quick')db.run=null;
let page='home',filter='Все',query='',ink='#16191d',width=3,eraser=false,notice,ro;
const stat=n=>db.stats[n]||{yes:0,no:0,row:0},total=n=>stat(n).yes+stat(n).no;
const wrong=n=>stat(n).no>0&&stat(n).row<2, errors=()=>ids.filter(wrong);
const pool=()=>ids.filter(n=>n>=db.range[0]&&n<=db.range[1]);
const pct=(a,b)=>b?Math.round(100*a/b)+'%':'—';
const num=n=>'№ '+String(n).padStart(2,'0');
const pic=n=>`<img src="cards/${n}.png" alt="Эталон № ${n}">`;
function toast(t){clearTimeout(notice);$('#toast').textContent=t;notice=setTimeout(()=>$('#toast').textContent='',2900)}
function save(){try{localStorage.setItem('kontur1',JSON.stringify(db))}catch{toast('Не удалось сохранить прогресс. Проверь свободное место.')}}
function choose(set){
 const skip=db.recent.slice(-Math.min(4,set.length-1)).filter(()=>set.length>1);
 const list=set.filter(n=>!skip.includes(n));
 const weights=list.map(n=>total(n)?1+6*stat(n).no/total(n)+Number(wrong(n)):3);
 let r=Math.random()*weights.reduce((a,b)=>a+b,0);
 return list.find((_,i)=>(r-=weights[i])<0)??list.at(-1)
}
function score(n,ok){
 let s=stat(n);s[ok?'yes':'no']++;s.row=ok?s.row+1:0;db.stats[n]=s;db.recent=[...db.recent,n].slice(-4)
}
const modes={flow:'Практика',fix:'Работа над ошибками',exam:'Билет',visual:'По названию',single:'Повторение'};
function quiz(r,n){
 
 if(!r.options){
  const selected=pool().filter(i=>i!==n);
  const other=ids.filter(i=>i!==n&&!selected.includes(i));
  const opts=[n];
  while(opts.length<4){
   const src=selected.length?selected:other;
   opts.push(src.splice(Math.floor(Math.random()*src.length),1)[0]);
  }
  for(let i=3;i>0;i--){const j=Math.floor(Math.random()*(i+1));[opts[i],opts[j]]=[opts[j],opts[i]]}
  r.options=opts;save()
 }
 const result=r.pick?(r.pick===n?'Верно!':'Правильный ответ выделен зелёным'):'';
 return `<div class="question"><small>Выбери знак</small><h2>${names.get(n)}</h2></div>
 <div class="quiz pictures">${r.options.map((id,i)=>{
  const mark=r.pick?(id===n?'right':id===r.pick?'miss':''):'';
  return btn('pick:'+id,'<i>'+(mark?ico(mark==='right'?'check':'close'):'АБВГ'[i])+'</i>'+pic(id),mark,r.pick?'disabled':'')
 }).join('')}</div>
 ${r.pick?'<b aria-live="polite">'+result+'</b>'+btn('again','Дальше'+ico('arrow'),'primary'):btn('skip','Пропустить','muted')}`
}
function start(mode,set){
 let list=set|| (mode==='fix'?errors():pool());
 if(!list.length)return popup('Пока нет ошибок','После ответа «Ошибся» карточка попадёт сюда. Два верных ответа подряд уберут её из списка.');
 if(mode==='exam'&&list.length<5)return toast('Выбери диапазон минимум из 5 знаков');
 const tasks=[];
 if(mode==='exam'){list=list.slice();while(tasks.length<5)tasks.push(list.splice(Math.floor(Math.random()*list.length),1)[0])}
 else tasks.push(choose(list));
 db.run={mode,tasks,at:0,lines:tasks.map(()=>[]),answers:[],done:0};save();show('run')
}
function popup(title,content,actions=btn('cancel','Понятно','primary')){
 dlg.innerHTML='<h2>'+title+'</h2><div class="desc">'+content+'</div>'+actions;dlg.showModal()
}
function summary(){
 const seen=ids.filter(total).length,yes=ids.reduce((a,n)=>a+stat(n).yes,0),all=ids.reduce((a,n)=>a+total(n),0);
 return `<section class="progress"><div class="line"><b>Твой прогресс</b>${tool('help','info','Как считается прогресс')}</div>
 <div class="metrics">${[[seen+'<small> / '+ids.length+'</small>','Пройдено'],[pct(yes,all),'Точность'],[db.history.length,'Билетов']].map(([v,t])=>`<div><strong>${v}</strong>${t}</div>`).join('')}</div><div class="bar"><i style="width:${seen/ids.length*100}%"></i></div></section>`
}
function home(){
 const r=db.run;
 return `<div class="line heading"><h1>Тренировка</h1>${btn('range',ico('tune')+(pool().length===ids.length?'Все знаки':db.range.join(' – ')),'chip')}</div>
 ${r?`<section class="resume line">${btn('resume','Продолжить · '+modes[r.mode]+ico('arrow'))}${tool('discard','close','Завершить')}</section>`:''}
 <div class="dash"><button class="hero" data-a="flow"><span class="eyebrow">${ico('loop')} БЕЗ ЛИМИТА</span><strong>Бесконечная<br>практика</strong><span class="sub">Сложные знаки встречаются чаще</span><span class="launch">Начать ${ico('arrow')}</span></button>
 <div class="pair">${[['exam','ticket','Билет','5 случайных знаков'],['fix','retry','Ошибки',errors().length?'К повторению · '+errors().length:'Пока ошибок нет']].map(([a,k,t,s])=>btn(a,`<span class="line"><i>${ico(k)}</i>${ico('go')}</span><strong>${t}</strong><span class="sub">${s}</span>`,'tile '+a)).join('')}</div>
 ${summary()}</div>
 ${btn('visual',ico('book')+'Без рисования'+ico('arrow'),'quick')}`
}
function star(n){return tool('star:'+n,'star','Избранное',db.stars.includes(n)?'gold':'')}
function catalog(){return `<h1>Справочник</h1><input type="search" placeholder="Название или номер" aria-label="Поиск"><div class="tabs">${['Все','Ошибки','Избранное'].map(f=>btn('filter:'+f,f,filter===f?'active':'')).join('')}</div><div id="list"></div>`}
function rows(){
 $('#list').innerHTML=ids.filter(n=>(filter==='Все'||(filter==='Ошибки'?wrong(n):db.stars.includes(n)))&&(names.get(n).toLowerCase().includes(query)||String(n).includes(query))).map(n=>`<article>${btn('detail:'+n,pic(n)+'<span><small>'+num(n)+'</small>'+names.get(n)+'</span>')}${star(n)}</article>`).join('')||'<p>Нет подходящих карточек</p>'
}
function stats(){
 return '<h1>Статистика</h1>'+summary()+'<h2>Работа над ошибками</h2>'+ (errors().length?btn('fix','Повторить · '+errors().length,'primary')+errors().sort((a,b)=>stat(b).no/total(b)-stat(a).no/total(a)).map(n=>btn('detail:'+n,'<span>'+num(n)+' · '+names.get(n)+'</span><b>'+pct(stat(n).no,total(n))+'</b>','record')).join(''):'<p>Ошибок для повторения пока нет.</p>')+'<h2>История билетов</h2>'+(db.history.map(h=>`<section class="line record"><span>${h.date} · ${h.yes}/5</span><b>Оценка ${Math.max(2,h.yes)}</b></section>`).join('')||'<p>Здесь появятся результаты билетов.</p>')
}
function show(p){
 ro?.disconnect();page=p;dlg.close();
 if(p==='run'){renderRun();window.scrollTo(0,0);return}
 app.innerHTML=`<header><div class="line wrap">${btn('home','<img src="icon.svg" alt="">Контур','brand')}<nav>${[['home','home','Главная'],['catalog','book','Справочник'],['stats','chart','Статистика']].map(([a,k,t])=>btn(a,ico(k)+t,p===a?'active':'')).join('')}</nav><span class="count">${ids.length} знаков</span></div></header><main class="wrap">${({home,catalog,stats})[p]()}</main>`;
 if(p==='catalog'){let input=$('input');input.value=query;input.oninput=()=>{query=input.value.trim().toLowerCase();rows()};rows()}
 window.scrollTo(0,0)
}
function renderRun(){
 const r=db.run,{mode,tasks,at,answers,lines,reveal}=r,n=tasks[at],exam=mode==='exam';
 if(mode==='visual'){
  app.innerHTML=`<main class="practice"><div class="line">${tool('home','back','Сохранить и выйти')}<b>${modes[mode]} · ${r.done+1}</b>${star(n)}</div>${quiz(r,n)}</main>`;
  return
 }
 app.innerHTML=`<main class="practice"><div class="line">${tool('home','back','Сохранить и выйти')}<b>${modes[mode]} · ${exam?(at+1)+'/5':r.done+1}</b>${star(n)}</div>
 ${exam?'<div class="steps">'+tasks.map((id,i)=>btn('step:'+i,i+1,(i===at?'active ':'')+(lines[i].length?'filled':''),reveal?'disabled':'')).join('')+'</div>':''}
 <div class="question"><small>${num(n)}</small><h2>${names.get(n)}</h2></div>
 <div class="paper ${db.grid?'grid':''}"><canvas aria-label="Твой рисунок"></canvas>${reveal?'<label>Твой рисунок</label>':''}</div>
 ${reveal?`<div class="paper ref"><label>Эталон</label>${pic(n)}</div><div class="pair">${btn('no',ico('close')+'Ошибся','bad')}${btn('yes',ico('check')+'Верно','primary')}</div>`:
 '<div class="tools"></div>'+
 btn(exam?'next':'reveal',(exam?(lines.every(l=>l.length)?'Проверить билет':'Дальше'):'Сравнить с эталоном')+ico('arrow'),'primary')+
 (exam?btn('submit','Сдать билет досрочно','muted'):btn('skip','Пропустить','muted'))}</main>`;
 if(!reveal)toolbar();drawing($('canvas'),lines[at],!reveal)
}
function toolbar(){
 $('.tools').innerHTML=['#16191d','#ed3234','#245fef'].map((v,i)=>btn('ink:'+v,'','dot '+(!eraser&&ink===v?'selected':''),`style="--ink:${v}" aria-label="${['Чёрный','Красный','Синий'][i]}"`)).join('')+btn('width','<i style="width:'+width*1.6+'px"></i>','tool size','aria-label="Толщина линии"')+tool('erase','erase','Ластик',eraser?'active':'')+tool('undo','undo','Отменить')+tool('grid','grid','Сетка',db.grid?'active':'')+tool('clear','trash','Очистить')
}
function drawing(cv,lines,edit){
 const ctx=cv.getContext('2d');let pointer=null,line;
 function paint(){
  const w=cv.width;ctx.clearRect(0,0,w,cv.height);ctx.lineJoin=ctx.lineCap='round';
  for(const [color,size,pts] of lines){
   ctx.globalCompositeOperation=color?'source-over':'destination-out';ctx.strokeStyle=color||'black';ctx.lineWidth=size*w/350;
   ctx.beginPath();ctx.moveTo(pts[0]*w,pts[1]*w);ctx.lineTo(pts[0]*w+.01,pts[1]*w);
   for(let i=2;i<pts.length;i+=2)ctx.lineTo(pts[i]*w,pts[i+1]*w);ctx.stroke()
  }
 }
 ro=new ResizeObserver(()=>{cv.width=Math.round(cv.clientWidth*devicePixelRatio);cv.height=Math.round(cv.clientHeight*devicePixelRatio);paint()});ro.observe(cv);
 if(!edit)return;
 function add(e){const b=cv.getBoundingClientRect();line.push(+((e.clientX-b.x)/b.width).toFixed(4),+((e.clientY-b.y)/b.width).toFixed(4))}
 cv.onpointerdown=e=>{if(pointer!==null||e.button!==0)return;pointer=e.pointerId;cv.setPointerCapture(pointer);line=[];lines.push([eraser?null:ink,eraser?22:width,line]);add(e);paint()};
 cv.onpointermove=e=>{if(e.pointerId===pointer){add(e);paint()}};
 cv.onlostpointercapture=e=>{if(pointer!==e.pointerId)return;pointer=null;save();if(db.run.mode==='exam'){$('.steps .active').classList.add('filled');if(db.run.lines.every(l=>l.length))$('[data-a=next]').innerHTML='Проверить билет'+ico('arrow')}}
}
function finish(){
 const r=db.run;let yes=r.answers.filter(Boolean).length;
 r.tasks.forEach((n,i)=>score(n,r.answers[i]));
 db.history.unshift({date:new Date().toLocaleString('ru',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}),yes});
 db.run=null;save();show('home');
 popup('Оценка '+Math.max(2,yes)+' · '+yes+' из 5',r.tasks.map((n,i)=>`<p class="line">${num(n)} · ${names.get(n)}${ico(r.answers[i]?'check':'close')}</p>`).join(''),btn('exam','Новый билет','primary')+btn('cancel','На главную','muted'))
}
let pending;
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;
 const [a,v]=b.dataset.a.split(':'),r=db.run,n=Number(v);
 if(a==='cancel'){dlg.close();return}
 if(a==='star'){db.stars=db.stars.includes(n)?db.stars.filter(i=>i!==n):db.stars.concat(n);save();b.classList.toggle('gold');if(page==='catalog')rows();return}
 if(['home','stats','catalog'].includes(a)){show(a);return}
 if(a==='help')return popup('Как это работает','Пройдено — знаки, которые ты оценил хотя бы раз. Точность — доля верных ответов. Билет учитывается после проверки всех пяти рисунков. Прогресс хранится в этом браузере.<br><br>В наборе '+ids.length+' знаков из PDF. Нумерация исходная, с пропусками.');
 if(a==='range')return popup('Диапазон номеров','Для практики, билетов и устного повторения. Ошибки собираются из всего набора.<div class="pair">'+db.range.map((x,i)=>`<label>${i?'До':'От'}<input type="number" value="${x}" id="r${i}"></label>`).join('')+'</div><p id="warning"></p>',btn('apply','Применить','primary')+btn('all','Все знаки','muted'));
 if(a==='apply'||a==='all'){
  let x=a==='all'?[1,Math.max(...ids)]:[+$('#r0').value,+$('#r1').value];
  if(!x.every(Number.isInteger)||x[0]<1||x[1]>Math.max(...ids)||!ids.some(i=>i>=x[0]&&i<=x[1])){$('#warning').textContent='Проверь номера. В диапазоне должен быть хотя бы один знак.';return}
  db.range=x;save();show('home');return
 }
 if(a==='filter'){filter=v;show('catalog');return}
 if(a==='detail')return popup(names.get(n),'<div class="paper ref">'+pic(n)+'</div><p>'+num(n)+' · Верно '+stat(n).yes+' из '+total(n)+'</p>',btn('single:'+n,'Нарисовать','primary')+btn('cancel','Закрыть','muted'));
 if(a==='resume')return show('run');
 if(a==='discard'||a in modes){
  pending=[a,n];dlg.close();
  if(a==='fix'&&!errors().length)return start(a);
  if(a==='exam'&&pool().length<5)return toast('Выбери диапазон минимум из 5 знаков');
  if(r)return popup('Завершить занятие?','Текущие рисунки будут удалены. Результаты прошлых занятий сохранятся.',btn('replace','Завершить','primary')+btn('cancel','Отмена','muted'));
  return start(a,n?[n]:null)
 }
 if(a==='replace'){db.run=null;save();return pending[0]==='discard'?show('home'):start(pending[0],pending[1]?[pending[1]]:null)}
 if(!r)return;
 const l=r.lines[r.at];
 switch(a){
 case 'pick':if(r.pick||!r.options?.includes(n))return;r.pick=n;score(r.tasks[0],n===r.tasks[0]);break;
 case 'again':r.done++;r.options=null;r.pick=null;r.tasks=[choose(pool())];break;
 case 'ink':ink=v;eraser=false;return toolbar();
 case 'width':width=width===3?5:width===5?1.5:3;eraser=false;return toolbar();
 case 'erase':eraser=!eraser;return toolbar();
 case 'undo':l.pop();break;
 case 'grid':db.grid=!db.grid;break;
 case 'clear':if(l.length)return popup('Очистить рисунок?','Восстановить линии не получится.',btn('wipe','Очистить','primary')+btn('cancel','Отмена','muted'));return;
 case 'wipe':l.length=0;break;
 case 'step':r.at=n;break;
 case 'next':if(!r.lines.every(x=>x.length)){for(let j=1;j<=5;j++){const i=(r.at+j)%5;if(!r.lines[i].length){if(i===r.at)return toast('Осталось заполнить это задание');r.at=i;break}}break}
 case 'submit':return popup('Сдать билет?', 'После этого рисунки нельзя изменить. '+(r.lines.some(x=>!x.length)?'Есть пустые ответы.':''),btn('reveal','К проверке','primary')+btn('cancel','Назад','muted'));
 case 'reveal':r.reveal=true;r.at=0;break;
 case 'yes':case 'no':case 'skip':{
  r.options=null;
  if(r.mode==='exam'){r.answers.push(a==='yes');if(++r.at===5)return finish();break}
  if(a!=='skip'){score(r.tasks[0],a==='yes');r.done++}
  else db.recent=[...db.recent,r.tasks[0]].slice(-4);
  const list=r.mode==='fix'?errors():pool();
  if(!list.length||r.mode==='single'){db.run=null;save();show('home');return toast(!list.length?'Все ошибки разобраны!':'Готово')}
  r.tasks=[choose(list)];r.lines=[[]];r.reveal=false;eraser=false;break
 }
 }
 save();show('run')
});
show('home');
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js').catch(()=>toast('Офлайн-режим недоступен'));
