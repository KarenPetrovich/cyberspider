'use strict';
// A 5x7 pixel typeface for cockpit labels, logotype and Cyrillic dialogue.
const glyphs={
 A:'0e11111f111111',B:'1e11111e11111e',C:'0f10101010100f',D:'1e11111111111e',E:'1f10101e10101f',F:'1f10101e101010',G:'0f10101711110e',
 H:'1111111f111111',I:'1f04040404041f',J:'0702020212120c',K:'11121418141211',L:'1010101010101f',M:'111b1515111111',N:'11191513111111',O:'0e11111111110e',
 P:'1e11111e101010',Q:'0e11111115120d',R:'1e11111e141211',S:'0f10100e01011e',T:'1f040404040404',U:'1111111111110e',V:'11111111110a04',
 W:'1111111515150a',X:'11110a040a1111',Y:'11110a04040404',Z:'1f01020408101f',
 Б:'1f10101e11111e',Г:'1f101010101010',Д:'0e0a0a0a0a1f11',Ё:'0a001f101e101f',Ж:'1515150e151515',З:'1e01010e01011e',И:'11111315191111',Й:'0a041113151911',
 Л:'07090909090911',П:'1f111111111111',У:'1111110f01011e',Ф:'041f15151f0404',Ц:'12121212121f01',Ч:'1111110f010101',Ш:'1515151515151f',Щ:'15151515151f01',
 Ъ:'1810080e09090e',Ы:'1111111d15151d',Ь:'1010101e11111e',Э:'1e01010f01011e',Ю:'1215151d151512',Я:'0f11110f050911',
 0:'0e11131519110e',1:'040c140404041f',2:'1e01010e10101f',3:'1e01010601011e',4:'02060a121f0202',5:'1f10101e01011e',6:'0e10101e11110e',7:'1f010204080808',8:'0e11110e11110e',9:'0e11110f01010e',
 '+':'0004041f040400','-':'0000001f000000','—':'0000001f000000',':':'00040000000400','/':'01010204081010','?':'0e110102040004','!':'04040404040004','.':'00000000000606',',':'00000000060604','>':'00100804081000','<':'00010204020100','%':'19190204081313','·':'00000004000000','[':'0e08080808080e',']':'0e02020202020e','_':'0000000000001f','«':'00050a140a0500','»':'00140a050a1400'
}
for(let [n,a] of [...'АВЕКМНОРСТХ'].entries())glyphs[a]=glyphs['ABEKMHOPCTX'[n]]
let typeCache=new Map()
function lettering(text,color){
 const key=text+color
 if(typeCache.has(key))return typeCache.get(key)
 const a=document.createElement('canvas'),s=a.getContext('2d')
 a.width=max(1,text.length*6-1);a.height=7;s.fillStyle=color
 for(let j=0;j<text.length;j++){
  const glyph=glyphs[text[j]];if(!glyph)continue
  for(let y=0;y<7;y++){
   let n=parseInt(glyph.slice(2*y,2*y+2),16)
   for(let x=0;x<5;x++)if(n&(16>>x))s.fillRect(j*6+x,y,1,1)
  }
 }
 if(typeCache.size>560)typeCache.clear()
 typeCache.set(key,a);return a
}
function label(text,x,y,size=2,color=paper,align='left',shade=false){
 text=String(text).toUpperCase()
 let a=lettering(text,color),w=a.width*size,h=7*size
 x=round(x-(align==='center'?w/2:align==='right'?w:0));y=round(y-h/2)
 if(shade)c.drawImage(lettering(text,ink),x+2,y+2,w,h)
 c.drawImage(a,x,y,w,h)
}
function stripes(x,y,n,col){
 for(let j=0;j<n;j++,x+=13)poly([x,y,x+8,y,x+1,y+12,x-7,y+12],col)
}
function plate(x,y,w,h,body,edge,corner=10){
 function path(x,y,w,h,d,col){poly([x+d,y,x+w,y,x+w,y+h-d,x+w-d,y+h,x,y+h,x,y+d],col)}
 path(x,y,w,h,corner,edge);path(x+2,y+2,w-4,h-4,corner-1,body)
}
function button(title,x,y,w,h,action,opt={}){
 const id=buttons.length,active=id===sel
 buttons.push({x,y,w,h,action,...opt})
 if(opt.tiny)return active
 plate(x+3,y+5,w,h,'#030915','#040b18')
 plate(x,y,w,h,active?'#ff8b23':'#142434',active?'#ffcf74':'#425064')
 if(active){
  rect(x+10,y+2,w-12,3,'#ffb854')
  rect(x+3,y+h-6,w-13,4,'#c65016')
  stripes(x+w-51,y+h*.5-6,3,'#c35318')
 }else{rect(x+3,y+11,4,h-14,'#536779')}
 if(opt.value!=null){
  label(title,x+24,y+h/2,2,active?ink:paper)
  label('< '+opt.value+' >',x+w-76,y+h/2,2,active?ink:mint,'right')
 }else label(title,opt.left?x+30:x+w/2,y+h/2,opt.size||3,active?ink:paper,opt.left?'left':'center')
 return active
}
function show(next,index=0){
 state=next;sel=index;buttons=[];keys={};dashPending=0
 input.hidden=next!=='result'||g?.saved||!!g?.duel
 if(input.hidden)input.blur()
 if(state==='menu'){music('');g=null;canvas.style.cursor='default'}
 if(track&&track.id!=='victory')track.gain.gain.setTargetAtTime(next==='play'?1:.27,ac.currentTime,.11)
}
function sub(s){back=state;show(s)}
function pause(){if(state==='play'&&!g.end)show('pause');else if(state==='pause')show('play')}
function home(){show('menu')}
function esc(){
 if(state==='play'||state==='pause')pause()
 else if(['settings','help','records'].includes(state))show(back)
 else if(state==='result')home()
}
function adjust(key,dir=1){
 if(key==='music'||key==='sfx')cfg[key]=(cfg[key]+dir*10+110)%110
 else cfg[key]=+!cfg[key]
 volumes();save('cfg',cfg)
 if(key==='sfx')fx('shot',.32)
}
function results(){
 const win=g.end==='win',p=g.p
 g.grade=win?(p.hp>=6||(!g.parts&&p.hp>=4)?'5+':p.hp>=3?'5':'4'):g.boss?'3':g.t>43?'2':'1'
 g.quote=win?(
  g.dashKills>=3?'У ракет закончились попытки тебя догнать.':
  g.perfect>=5?'По тебе стреляли. Попадали в прошлое.':
  !g.loss?'Ни царапины. Механики разошлись по домам.':
  !g.parts?'Сразу в сердце. Орудия остались на запчасти.':
  g.parts===4?'В ведомости списания закончились строки.':
  g.salvo?'Боезапас противника сработал на тебя.':
  p.hp===1?'Последний болт выдержал. Как и пилот.':
  g.boss.legs?'Сбил с ног целый горный хребет.':
  g.webs===0?'Паутину так и не пришлось снимать с крыла.':
  'Перевал открыт. Поезд идёт по расписанию.'):
  g.boss?.parts[2].hp<42?'Реактор держался на честном слове. Ещё раз?':
  g.caught?'В паутине рывок полезнее пушки.':
  g.hitBy==='missile'?'У ракеты был твой обратный адрес.':
  g.hitBy==='ray'?'Красная полоса была предупреждением.':
  g.hitBy==='pin'?'Гарпун пришил крыло к перевалу.':
  g.hitBy==='claw'?'Пойман с поличным прямо в воздухе.':
  g.hitBy==='rock'?'Гравитация играет за хозяев поля.':
  g.hitBy==='dart'?'Слишком близкое знакомство с дроном.':
  g.parts?'Орудия сняты. Осталось разобраться с хозяином.':
  g.best>=8?'Красивая серия. Жаль, что последняя.':
  g.boss?'До перевала долетел. Теперь за перевал.':'Похоже, тренажёр был настроен помягче.'
 input.value=read('name','')
 show('result')
}
function saveRun(){
 if(g.saved||g.duel)return
 const name=input.value.toUpperCase().replace(/[^A-ZА-ЯЁ0-9 _-]/g,'').trim().slice(0,14)||'ПИЛОТ'
 const rec={name,points:g.score,grade:g.grade,seconds:g.t}
 scores.push(rec);scores.sort((a,b)=>b.points-a.points||b.grade.localeCompare(a.grade)||a.seconds-b.seconds)
 g.rank=scores.indexOf(rec)+1;scores=scores.slice(0,10)
 save('name',name);g.persisted=save('scores',scores);g.saved=true
 fx('pick',.68);show('result')
}
const menuBoss=makeBoss()
function titleLine(word,x,y,s,bright){
 const rows=bright?['#ffedac','#ffb43f','#ffa32a','#fc851c','#f77815','#ef6110','#d6450b']:['#ffffff','#fffbee','#fffae9','#ffefd9','#d5dbe0','#b9ccdb','#93abbf']
 c.save();c.translate(x,y);c.transform(1,0,-.17,1,0,0)
 let w=(word.length*6-1)*s,h=7*s
 for(let n=-2;n<=3;n++)c.drawImage(lettering(word,'#0a111d'),n,5,w,h)
 for(let i=11;i>=1;i-=2)c.drawImage(lettering(word,i>8?'#07101f':bright?'#812701':'#344459'),-2,i,w,h)
 for(let i=0;i<7;i++)c.drawImage(lettering(word,rows[i]),0,i,6*word.length-1,1,0,i*s,w,s)
 c.restore()
}
function menuScene(){
 landscape(time,PASS,true)
 menuBoss.t=time+6;bossPose(menuBoss,time+6,1/60,true)
 menuBoss.open=.6+.35*sin(time*1.6);menuBoss.fan=1.5+sin(time*2.7);menuBoss.weave=1.4
 c.save();c.translate(960+sin(time*.61)*21,302+sin(time)*12);c.rotate(-.108);c.scale(1.34,1.34);c.translate(-menuBoss.x,-menuBoss.y)
 bossArt(menuBoss,time,true);c.restore()
 const grad=c.createLinearGradient(0,0,902,172)
 for(let [x,v] of [[0,'#060d18'],[.38,'#091625fa'],[.56,'#091625f9'],[.74,'#09162585'],[.89,'#10182700']])grad.addColorStop(x,v)
 rect(0,0,W,H,grad)
 for(let j=0;j<38;j++){
  let a=(j*31.7+time*(26+j%6*7))%990
  let u=(j*241+time*11)%1290,y=853-a
  rect(u,y,2+j%3,2+j%3,'#ffc45c94')
 }
}
function mainMenu(){
 menuScene()
 stripes(85,71,4,orange);label('ОПЕРАЦИЯ   /   ХРЕБЕТ',152,77,2,paper)
 titleLine('CYBER',90,110,15,false);titleLine('SPIDER',90,232,15,true)
 label('2.0',544,369,3,mint,'center',true);rect(76,374,418,2,'#506276');rect(76,374,105,3,orange)
 button('ВЫЛЕТ',75,408,410,62,()=>start(),{left:true})
 button('ДУЭЛЬ С БОССОМ',75,481,410,52,duel,{size:2,left:true})
 button('УПРАВЛЕНИЕ',75,544,410,52,()=>sub('help'),{size:2,left:true})
 button('НАСТРОЙКИ',75,607,410,52,()=>sub('settings'),{size:2,left:true})
 button('РЕКОРДЫ',75,670,410,52,()=>sub('records'),{size:2,left:true})
 rect(0,744,W,56,'#07101bed');rect(0,743,W,2,'#45536a')
 label('ENTER  /  ВЫБОР',74,772,2,paper);label('F  /  ВЕСЬ ЭКРАН',348,772,2,gray)
 label('РЕКОРД',1000,772,2,gray,'right');label(pad(scores[0]?.points||0),1206,772,3,mint,'right')
}
function panel(title,h=650,w=760){
 if(!g)menuScene();else level()
 rect(0,0,W,H,'#020713b5')
 const x=(W-w)/2,y=(H-h)/2
 plate(x+6,y+9,w,h,ink,ink,22);plate(x,y,w,h,'#0c1826','#657789',22)
 rect(x+2,y+20,w-4,64,'#111f30')
 stripes(x+48,y+42,3,orange);label(title,x+107,y+49,3,paper)
 rect(x+35,y+85,w-70,2,'#425364');rect(x+35,y+85,123,3,orange)
}
function overlays(){
 switch(state){
 case 'pause':
  panel('ПАУЗА',498,564)
  drawRate()
  button('ПРОДОЛЖИТЬ',410,268,460,60,pause)
  button('УПРАВЛЕНИЕ',410,340,460,56,()=>sub('help'),{size:2})
  button('НАСТРОЙКИ',410,408,460,56,()=>sub('settings'),{size:2})
  button('НАЧАТЬ ЗАНОВО',410,476,460,56,restart,{size:2})
  button('В МЕНЮ',410,544,460,56,home,{size:2})
  break
 case 'settings':
  panel('НАСТРОЙКИ')
  ;[['music','МУЗЫКА'],['sfx','ЭФФЕКТЫ'],['parallax','ПАРАЛЛАКС'],['shake','ТРЯСКА КАМЕРЫ'],['volume','ЗВУК']].forEach(([key,n],i)=>{
    const val=i<2?cfg[key]+'%':cfg[key]?'ВКЛ':'ВЫКЛ'
    button(n,326,195+i*71,628,57,d=>adjust(key,d),{value:val})
  })
  label('МЕНЯТЬ   /   ВЛЕВО И ВПРАВО',640,573,2,gray,'center')
  button('НАЗАД',452,614,376,62,esc)
  break
 case 'help':
  panel('УПРАВЛЕНИЕ',704,890)
  ;[['WASD   /   СТРЕЛКИ','МАНЕВРИРОВАТЬ'],['ПРОБЕЛ','ОГОНЬ   /   ОТПУСТИТЬ ДЛЯ ОХЛАЖДЕНИЯ'],['SHIFT','РЫВОК   /   РАЗРЫВ СЕТИ'],['ESC   /   P','ПАУЗА'],['M   /   F','ЗВУК   /   ВЕСЬ ЭКРАН'],['R','ПОВТОР В ПАУЗЕ ИЛИ ПОСЛЕ ВЫЛЕТА'],['-   /   +','СКОРОСТЬ ИГРЫ   /   0 — СБРОС'],['МОДУЛИ','Д — ДВИГАТЕЛИ    Х — ОХЛАЖДЕНИЕ']].forEach(([k,a],i)=>{
    label(k,254,164+i*38,2,mint);label(a,548,164+i*38,2,paper)
  })
  rect(250,462,780,2,'#415468')
  ;['УЯЗВИМА ТОЧКА В КАБИНЕ. ТОЧНЫЙ РЫВОК ОХЛАЖДАЕТ ПУШКИ.','ПОСЛЕ 80% ЖАРА УРОН РАСТЁТ. НА 100% ПУШКИ ЗАКЛИНИТ.',
    'СБИВАЙ РАКЕТЫ ОГНЁМ ИЛИ РАЗБИВАЙ РЫВКОМ НАВСТРЕЧУ.','ЗЕЛЁНЫЙ КРЕСТ — РЕМОНТ. СТРЕЛКИ — УСИЛЕНИЕ ОГНЯ.'].forEach((a,i)=>label(a,254,500+i*32,2,i===2?orange:gray))
  button('НАЗАД',452,648,376,62,esc)
  break
 case 'records':
  panel('ЛУЧШИЕ ВЫЛЕТЫ',694,820)
  label('ПОЗЫВНОЙ',358,172,2,gray);label('ВРЕМЯ',625,172,2,gray);label('БАЛЛ',758,172,2,gray);label('ОЧКИ',980,172,2,gray,'right')
  if(!scores.length)label('ПЕРВЫЙ РЕКОРД ЗА ТОБОЙ',640,380,3,mint,'center')
  scores.forEach((s,i)=>{
    const y=212+i*40
    if(i%2===0)rect(267,y-18,744,36,'#162739')
    label(pad(i+1,2),288,y,2,i<3?orange:gray)
    label(s.name,358,y,2,paper);label(formatTime(s.seconds),625,y,2,paper);label(s.grade,764,y,2,mint)
    label(pad(s.points),980,y,2,i===0?orange:paper,'right')
  })
  button('НАЗАД',452,636,376,62,esc)
  break
 case 'result':{
  panel(g.end==='win'?'ПЕРЕВАЛ ОТКРЫТ':'СВЯЗЬ ПОТЕРЯНА',704,874)
  label('ОЦЕНКА',361,197,2,gray,'center')
  label(g.grade,364,273,13,g.end==='win'?mint:orange,'center')
  ;[['ОЧКИ',pad(g.score)],['ВРЕМЯ',formatTime(g.duel?max(0,g.t-PASS):g.t)],g.duel?['РАКЕТ СБИТО',g.missiles]:['СБИТО ЦЕЛЕЙ',g.kills],g.duel?['ПОПАДАНИЙ ПО ВАМ',g.loss]:['ЛУЧШАЯ СЕРИЯ',g.best],['МОДУЛИ БОССА',g.parts+' / 4']].forEach(([a,b],i)=>{
   label(a,540,184+i*35,2,gray);label(b,1008,184+i*35,2,paper,'right')
  })
  rect(246,350,786,2,'#455970')
  label(g.quote,640,396,2,paper,'center')
  if(g.duel){
    label('ТРЕНИРОВКА   /   ВНЕ ТАБЛИЦЫ РЕКОРДОВ',640,474,2,gray,'center')
    label('ТОЧНЫЕ РЫВКИ   '+g.perfect+'      РАКЕТ СБИТО РЫВКОМ   '+g.dashKills,640,524,2,mint,'center')
  }else if(!g.saved){
    plate(384,446,512,54,ink,document.activeElement===input?mint:'#52667a')
    button('ЗАПИСАТЬ РЕЗУЛЬТАТ',384,517,512,53,saveRun,{size:2})
  }else label(!g.persisted?'РЕЗУЛЬТАТ В ПАМЯТИ ДО ПЕРЕЗАГРУЗКИ':g.rank<=10?'МЕСТО В ТАБЛИЦЕ   /   '+g.rank:'РЕЗУЛЬТАТ ВНЕ ПЕРВОЙ ДЕСЯТКИ',640,490,2,mint,'center')
  button('ЕЩЁ РАЗ',264,603,352,65,restart)
  button('В МЕНЮ',660,603,352,65,home)
  label('R   /   БЫСТРЫЙ ПОВТОР',640,707,2,gray,'center')
  break}
 }
}

// Speed changes affect only the simulation clock. Keep it across retries for this tab.
let playRate=1, dashPending=0, rateNotice=0
const rateBar={x:880,y:8,button:42,display:70,height:40}
function rateControl(){
 const {x,y,button,display,height}=rateBar
 const u=mouse.x-x,v=mouse.y-y
 if(u<0||u>=button*2+display||v<0||v>=height)return null
 return u<button?-1:u<button+display?0:1
}
function changeRate(dir){
 playRate=dir===0?1:clamp(playRate+dir*.25,.25,2)
 rateNotice=time+1.15
}
function drawRate(){
 const {x,y,button,display,height}=rateBar
 const hover=rateControl()
 const tone=playRate<1?ice:playRate>1?orange:mint
 plate(x,y,button*2+display,height,'#0b192c','#395469',7)
 for(let dir of [-1,1]){
   const left=dir<0?x:x+button+display
   const locked=dir<0?playRate===.25:playRate===2
   const lit=hover===dir&&!locked
   plate(left,y,button,height,lit?mint:'#182c40',lit?paper:'#4d687e',6)
   const color=locked?'#617487':lit?ink:paper
   rect(left+12,y+18,18,4,color)
   if(dir>0)rect(left+19,y+11,4,18,color)
 }
 if(hover===0)rect(x+button,y+2,display,height-4,'#213b51')
 label(playRate.toString().replace('.',',')+'X',x+button+display/2,y+height/2,2,tone,'center')
}
function releaseDash(){
 if(dashPending){dashPending=0;dash()}
}
function hud(){
 const p=g.p,b=g.boss
 if(g.end){if(rateControl()!==null||time<rateNotice)drawRate();return}
 rect(0,0,W,57,'#050d18ee');rect(0,57,W,2,'#49647c')
 sprite('falcon0',37,27,57,51)
 for(let j=0;j<8;j++){
  const color=p.hp>j?p.hp<3?red:mint:'#223448'
  rect(75+j*24,11,21,19,'#405468');rect(76+j*24,12,19,17,color)
  if(j<p.hp)rect(77+j*24,13,16,3,p.hp<3?'#ffc69b':'#c6ffe8')
 }
 label('РЫВОК',76,44,1.5,p.cd>0?gray:mint)
 rect(134,40,130,7,'#40516a');rect(134,40,130*(1-p.cd/p.baseCD),7,p.cd>0?ice:mint)
 label(p.jam?'ПЕРЕГРЕВ':p.heat>=.8?'УРОН +78%':'НАГРЕВ',352,18,1.8,p.jam?red:p.heat>=.8?orange:paper,'center')
 for(let j=0;j<10;j++)rect(286+13*j,34,11,14,p.heat*10>j?(p.jam?red:j>7?orange:ice):j>7?'#783c22':'#293d53')
 for(let [j,v,n,color] of [[0,p.boost,'ОГОНЬ',orange],[1,p.coolant,'ХОЛОД',violet],[2,p.engine,'ТЯГА',ice]]){
  if(v>0){rect(74+j*108,62,102,24,'#091625ee');label(n,83+j*108,73,1.5,color);rect(76+j*108,82,96*v/(j?14:11),3,color)}
 }
 if(b){
  label(['ХРЕБЕТ   /   ОХОТНИК','ХРЕБЕТ   /   ОСАДА','ХРЕБЕТ   /   АВАРИЯ'][b.phase],660,17,2,b.enrage?orange:paper,'center')
  rect(452,32,416,14,'#566379');rect(454,34,412,10,'#231727')
  rect(454,34,412*max(0,b.parts[2].hp/b.parts[2].maxHp),10,b.enrage?red:orange)
  if(b.t>2.3)for(let q of b.parts){
   if(q.hp<=0||q.id==='core'||q.id==='leg'&&(q.y>360||b.guard>.4))continue
   const x=q.x,y=q.y+(q.id==='coil'?93:q.id==='leg'?102:76),active=abs(x-p.x)<q.r
   rect(x-39,y-4,78,16,ink)
   for(let j=0;j<5;j++)rect(x-34+14*j,y,12,8,q.hp*5>j*q.maxHp?(q.hp/q.maxHp<.31?orange:mint):'#344357')
   if(active){
    for(let i of [-1,1]){
     rect(x+48*i-2,y-9,4,26,mint);rect(x+48*i-(i===1?10:2),y-9,12,4,mint);rect(x+48*i-(i===1?10:2),y+13,12,4,mint)
    }
   }
  }
 }else{
   label(places[g.place][1],640,17,2,paper,'center')
   rect(457,37,366,4,'#405570');rect(457,37,366*(g.t/PASS),4,mint)
   for(let [t] of [...places,[PASS]])rect(455+366*t/PASS,34,6,10,g.t>=t?mint:gray)
 }
 drawRate()
 label(pad(g.score),1197,27,3,paper,'right')
 if(g.combo>=3){label('X'+min(4,1+floor(g.combo/5)),1077,25,2,orange,'right')
 rect(1044,41,33*g.chain/2.55,3,orange)}
 rect(1211,11,2,35,'#374c62')
 let hover=mouse.x>1215&&mouse.y<59
 for(let x of [1235,1248])rect(x,18,7,22,hover?orange:paper)
 
 if(g.msgLife>0){
   const w=g.msg.length*12+46
   plate(640-w/2,735,w,40,ink,'#537180',7)
   label(g.msg,640,755,2,p.web?violet:mint,'center')
 }else if(g.t<4.2||g.duel&&g.t<PASS+1.9){
  const txt='ПРОБЕЛ — ОГОНЬ   /   SHIFT — РЫВОК'
  plate(411,731,458,42,ink,'#455771');label(txt,640,752,2,paper,'center')
 }else if(g.t>74&&g.t<77.9){
  plate(407,93,466,56,'#281515e6','#ff742e')
  stripes(435,116,3,orange);stripes(825,116,3,orange)
  label('ХРЕБЕТ   /   КОНТАКТ',640,122,2,orange,'center')
 }
}
function full(){
 if(document.fullscreenElement)document.exitFullscreen().catch(()=>{})
 else document.documentElement.requestFullscreen?.().catch(()=>{})
}
function invoke(dir){
 const b=buttons[sel]
 if(!b)return
 enableAudio();fx('pick',.36,1.24);b.action(dir)
}
function select(idx){
 if(sel!==idx){sel=idx;fx('pick',.13,1.77)}
}
function pointer(e){
 const r=canvas.getBoundingClientRect()
 mouse.x=(e.clientX-r.left)*W/r.width;mouse.y=(e.clientY-r.top)*H/r.height
 lastPointer=performance.now()
 if((state==='play'||state==='pause')&&rateControl()!==null){
   canvas.style.cursor='pointer';return
 }
 if(state==='play')return
 const i=buttons.findIndex(b=>mouse.x>=b.x&&mouse.y>=b.y&&mouse.x<=b.x+b.w&&mouse.y<=b.y+b.h)
 if(i>=0)select(i)
 canvas.style.cursor=i<0?'default':'pointer'
 return i
}
canvas.addEventListener('pointermove',pointer)
canvas.addEventListener('pointerdown',e=>{
 enableAudio();let i=pointer(e)
 if((state==='play'||state==='pause')&&rateControl()!==null){changeRate(rateControl());return}
 if(state==='play'){
  if(mouse.y<59&&mouse.x>1215)pause()
  
 }else if(i>=0){let a=buttons[i];invoke(a.value&&mouse.x<a.x+a.w*.72?-1:1)}
})

canvas.oncontextmenu=e=>e.preventDefault()
input.onkeydown=e=>{
 e.stopPropagation()
 if(e.code==='Escape')input.blur()
 if(e.code==='Enter'){e.preventDefault();saveRun()}
}
addEventListener('keydown',e=>{
 if(e.ctrlKey||e.altKey||e.metaKey||!ready)return
 let k=e.code
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter','Tab'].includes(k))e.preventDefault()
 keys[k]=true
 if(e.repeat)return
 enableAudio()
 if(k==='KeyF')return full()
 if(k==='KeyM')return adjust('volume')
 if(k==='Escape'||(k==='KeyP'&&(state==='pause'||state==='play')))return esc()
 if(k==='KeyR'&&(state==='result'||state==='pause'))return restart()
 if(state==='play'||state==='pause'){
  let dir=null
  if(k==='Equal'||k==='NumpadAdd'||e.key==='+')dir=1
  else if(k==='Minus'||k==='NumpadSubtract'||e.key==='-')dir=-1
  else if(k==='Digit0'||k==='Numpad0')dir=0
  if(dir!==null){e.preventDefault();dashPending=0;changeRate(dir);return}
 }
 if(state==='play'){
   // Recognise Shift + Equal as a chord. A tap still fires on release.
   if(k==='ShiftLeft'||k==='ShiftRight')dashPending=performance.now()+75
   else if(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))releaseDash()
   return
 }
 if(!buttons.length)return
 if(k==='ArrowDown'||k==='KeyS'||k==='Tab')select((sel+1)%buttons.length)
 if(k==='ArrowUp'||k==='KeyW')select((sel+buttons.length-1)%buttons.length)
 if(k==='Enter'||k==='Space'||k==='NumpadEnter')invoke(1)
 if(k==='ArrowLeft'||k==='ArrowRight'){
  if(buttons[sel]?.value)invoke(k==='ArrowLeft'?-1:1)
  else select((sel+(k==='ArrowLeft'?-1:1)+buttons.length)%buttons.length)
 }
})
addEventListener('keyup',e=>{
 keys[e.code]=false
 if(e.code==='ShiftLeft'||e.code==='ShiftRight')releaseDash()
})
addEventListener('blur',()=>{keys={};if(state==='play'&&!g?.end)pause()})
function render(){
 buttons=[]
 c.imageSmoothingEnabled=false
 if(state==='menu')mainMenu()
 else if(state==='play'){level();canvas.style.cursor=rateControl()!==null||(!g.end&&mouse.y<59&&mouse.x>1215)?'pointer':'none'}
 else overlays()
 if(state!=='play'&&canvas.style.cursor==='none')canvas.style.cursor='default'
}
let startFrame=0,ready=false,acc=0
function frame(now){
 let d=min(.082,(now-startFrame)/1000);startFrame=now
 time+=d
 if(dashPending&&now>=dashPending)releaseDash()
 // Never enlarge the physics step: fast missiles and dashes still test each contact.
 if(state==='play'){
   acc+=d*playRate
   while(acc>=1/120){tick(1/120);acc-=1/120}
 }else acc=0
 render();requestAnimationFrame(frame)
}
async function boot(){
 soundLoad()
 await Promise.all(['atlas','gorge','town','valley','ships','parts','eruption','struts','reaper','ridge','station'].map(loadImg))
 rig();setupScenery()
 c.imageSmoothingEnabled=false
 document.getElementById('load').remove()
 ready=true;requestAnimationFrame(frame)
}
boot().catch(err=>{document.getElementById('load').textContent='ОШИБКА ЗАГРУЗКИ';console.error(err)})
