'use strict';
const PASS=78, SHIP=122
const places=[[0,'АЭРОДРОМ'],[10,'ТАЙГА'],[23,'УЩЕЛЬЕ'],[36,'МАГИСТРАЛЬ'],[49,'ПРОМЫШЛЕННЫЙ РАЙОН'],[59,'ГОРНАЯ АЭС'],[68,'ПЕРЕВАЛ']]
function sortie(){
 let waves=[]
 const put=(t,id,x,v=0)=>waves.push({t,id,x,v})
 const wing=(t,x,n=5,v=0,kind='dart',dx=92)=>{for(let i=0;i<n;i++){let k=i-(n-1)/2;put(t+abs(k)*.29,kind,x+dx*k,v)}}
 const lineUp=(t,x,v,n=5)=>{for(let i=0;i<n;i++)put(t+i*.4,'dart',x,v)}
 wing(1.7,640,5,0,'dart',86)
 lineUp(4.5,145,175);lineUp(6.7,1135,-175)
 wing(9.7,655,7,0,'dart',139)
 put(12.6,'tank',504)
 wing(14.5,290,3,68);wing(15.7,1000,3,-68)
 put(18.6,'tank',940);put(19.8,'tank',320)
 lineUp(21,620,0,4)
 put(24.2,'wasp',180,1);put(25.1,'wasp',1100,-1)
 wing(26.9,600,5,45,'dart',110)
 put(29,'wasp',350,1);put(30,'wasp',900,-1);put(31,'tank',740)
 put(34,'web',825);put(35,'web',320)
 lineUp(36,1130,-165);wing(39.1,600,5,-12,'dart',180)
 put(41,'tank',285);put(42,'web',700);put(43,'wasp',1020,-1)
 wing(45,670,3,30);put(47.3,'tank',1050)
 put(47.7,'tank',290);put(48.5,'web',850);put(49.7,'web',550)
 lineUp(52.6,180,158,5);lineUp(53,1100,-158,5)
 put(55.8,'wasp',100,1);put(56.7,'wasp',1170,-1);put(57.5,'tank',467)
 put(59.3,'web',375);put(60,'web',940)
 wing(62.1,630,7,0,'dart',151)
 put(64,'tank',925);put(64.4,'tank',320)
 put(65,'web',600);put(66.2,'wasp',140,1);put(67,'wasp',1150,-1)
 wing(69,650,5,0,'dart',106)
 return waves.sort((a,b)=>a.t-b.t)
}
function duel(){start(true)}
function restart(){start(!!g?.duel)}
function start(mode=false){
 const training=mode===true
 enableAudio();if(trackId==='flight')music('');music(training?'':'flight');fx('dash',.66)
 keys={};
 g={t:0,run:0,p:{x:640,y:860,vx:0,vy:0,bank:0,rollSpeed:0,pitch:0,pitchSpeed:0,brake:0,aileron:0,heat:0,jam:0,recoil:0,thrust:0,hot:false,idle:0,baseCD:1.75,engine:0,coolant:0,hp:8,inv:0,cd:0,dash:0,web:0,gun:0,boost:0},
 enemies:[],shots:[],threats:[],items:[],boosts:0,dashKills:0,perfect:0,lock:0,pulse:0,kick:0,special:0,effects:[],waves:sortie(),
 score:0,kills:0,combo:0,best:0,chain:0,loss:0,webs:0,evades:0,parts:0,missiles:0,salvo:0,
 shake:0,red:0,flash:0,slow:0,place:0,boss:null,end:'',out:0,saved:false,msg:'',msgLife:0}
 if(training){
   Object.assign(g,{t:PASS-1.42,run:PASS-1.42,waves:[],place:places.length-1,duel:true})
   g.p.y=639
 }
 show('play')
}
function addFX(id,x,y,life,color,size,vx=0,vy=0,spin=0,angle=0){
 g.effects.push({id,x,y,life,ttl:life,color,size,vx,vy,spin,angle})
}
function sparks(x,y,col=orange,n=7,power=210){
 for(let i=0;i<n;i++){let a=rand(0,tau),v=rand(.22,1)*power
 addFX('spark',x,y,rand(.1,.42),chance(.3)?paper:col,rand(1.7,4.2),v*cos(a),v*sin(a))}
}
function shake(n){g.shake=max(g.shake,n)}
function explode(x,y,r=50,silent=false){
 if(!silent)fx('boom',min(.82,r/135+.14),clamp(1.43-r/140,.58,1.56)*rand(.91,1.12),x)
 g.kick=max(g.kick,min(1,r/174))
 const dur=.53+min(1,r/170)*.78
 addFX('blast',x,y,dur,orange,r*2.35,0,-r*.22,rand(-.32,.32),rand(0,tau))
 addFX('shock',x,y,.29+min(.42,r/320),paper,r*2.06)
 for(let i=0;i<floor(2+r/19);i++){
  let a=rand(0,tau),k=rand(.41,1.15)*r,dx=cos(a)*k,dy=sin(a)*k
  addFX('smoke',x+dx*.38,y+dy*.38,rand(.7,1.44),'#29313e',r*rand(.39,.8),dx*.45,-48+dy*.31,rand(-1,1),a)
  if(i<5&&r>40){
   addFX('burst',x+dx*.4,y+dy*.4,dur*.69,'',r*1.12,dx*.54,dy*.54,rand(-1,1),a)
   g.effects.at(-1).delay=rand(.04,.18)
  }
  addFX('junk',x,y,rand(.54,1.54),chance(.58)?'upper':'hub',rand(6,19),dx*3.3,dy*3.3-60,rand(-10,10))
 }
 sparks(x,y,'#ffb342',floor(r*.46),min(770,r*6+90));shake(min(13,r/13))
}
function tell(msg,t=2){g.msg=msg;g.msgLife=t}
function drop(x,y,id){if(id==='repair')g.lastRepair=g.t;g.items.push({x,y,id,age:0})}
function hit(source){
 let p=g.p
 if(p.inv>0||p.dash>0||g.end)return
 p.hp--;p.inv=1.55;g.loss++;g.combo=0;g.red=.42;g.hitBy=source
 sparks(p.x,p.y,orange,24,290);fx('hurt',.84,rand(.83,1.1),p.x);shake(12)
 if(!p.hp){explode(p.x,p.y,105);finish(false)}
}
function finish(win){
 if(g.end)return
 g.end=win?'win':'loss';g.slow=.36
 music('');g.flash=.172;g.shots=[];g.items=[];g.threats=[];g.caught=g.p.web>0;g.p.web=g.p.inv=g.p.dash=0
 if(win){
  g.p.recoil=0;g.p.vx=g.p.vy=0
  g.score+=5000+g.p.hp*400+max(0,floor((95-g.boss.t)*65))
  fx("grind",.81,.86);g.boss.attack=null;g.boss.fields=[];g.boss.guard=0;g.boss.stagger=0;g.boss.open=1
 }
}
function inputDir(){
 let dx=+(!!(keys.KeyD||keys.ArrowRight))-(!!(keys.KeyA||keys.ArrowLeft)),dy=+(!!(keys.KeyS||keys.ArrowDown))-(!!(keys.KeyW||keys.ArrowUp))
 const mag=hypot(dx,dy)||1
 return [dx/mag,dy/mag]
}
function dash(){
 if(!g||state!=='play'||g.end||g.p.cd>0||g.t<.65)return
 let p=g.p,[dx,dy]=inputDir()
 if(hypot(dx,dy)<.1){dx=p.x<640?1:-1;dy=0}
 p.dx=dx;p.dy=dy;p.baseCD=p.engine>0?1.06:1.75;p.cd=p.baseCD;p.dash=.197;p.inv=max(.325,p.inv)
 if(p.web){g.evades++;sparks(p.x,p.y,violet,30,300)}
 p.web=0
 const perfect=!!g.boss?.fields.some(f=>f.type==='net'&&abs(f.gap-p.x)>107&&abs(p.y-netHeight(f,p.x))<=36)||g.threats.some(b=>{
   const vx=cos(b.a)*b.speed,vy=sin(b.a)*b.speed,u=p.x-b.x,v=p.y-b.y
   const impact=(vx*u+vy*v)/(b.speed*b.speed+.1)
   return impact>0&&impact<.19&&hypot(u-impact*vx,v-impact*vy)<b.r+19
 })||g.enemies.some(e=>e.id==='dart'&&hypot(p.x-e.x,p.y-e.y)<105&&e.y<p.y)||bossNear(g.boss,p)
 if(perfect){
  g.perfect++;g.score+=450;g.slow=.36;g.pulse=.57;p.heat=max(0,p.heat-.55);p.jam=0
  fx('evade',.75,1.22,p.x);tell('ТОЧНЫЙ РЫВОК   +450',1.18)
 }
 addFX('ring',p.x,p.y,.27,ice,84);sparks(p.x,p.y,ice,14)
 fx('dash',.61,1.22,p.x)
}
function player(dt){
 const p=g.p,[dx,dy]=inputDir() 
 for(let n of ['inv','cd','dash','web','boost','engine','coolant'])p[n]=max(0,p[n]-dt)
 const sp=(p.engine?581:517)*(p.web?.43:1)
 p.vx=mix(p.vx,dx*sp,1-Math.exp(-dt*20))
 p.vy=mix(p.vy,dy*sp,1-Math.exp(-dt*20))
 // Critically damped roll with a short overshoot as the pilot reverses direction.
 let target=p.dash?p.dx:clamp(p.vx/506,-1,1)
 p.rollSpeed+=((target-p.bank)*348-p.rollSpeed*29)*dt
 p.bank=clamp(p.bank+p.rollSpeed*dt,-1,1)
 // Pitch commands describe the nose attitude. The brakes also open briefly on release.
 const climb=p.dash?p.dy:clamp(p.vy/516,-1,1)
 const pitchGoal=p.dash?climb:climb*.916
 p.pitchSpeed+=((pitchGoal-p.pitch)*278-p.pitchSpeed*25)*dt
 p.pitch=clamp(p.pitch+p.pitchSpeed*dt,-1,1)
 const braking=clamp(max(climb,abs(p.vy/517-dy)*.73*(dy>=0),p.pitchSpeed*.065))
 p.brake=mix(p.brake,braking,1-Math.exp(-dt*(braking>p.brake?17:8)))
 p.aileron=mix(p.aileron,clamp(.66*target+.34*(target-p.bank),-1,1),1-Math.exp(-dt*17))
 p.thrust=mix(p.thrust,clamp(hypot(p.vx,p.vy)/540),1-Math.exp(-dt*8))
 p.recoil*=Math.exp(-dt*29)
 if(g.t<.9)p.y=mix(904,639,1-pow(1-g.t/.9,3))
 else{
  if(p.dash){
   let progress=1-p.dash/.197,vel=970+526*sin(progress*PI)
   p.x+=p.dx*vel*dt;p.y+=p.dy*vel*dt
   if(floor(g.run*120)%2===0){
    addFX('ghost',p.x,p.y,.18,ice,SHIP,0,80,0,p.bank)
    Object.assign(g.effects.at(-1),{pitch:p.pitch,rollSpeed:p.rollSpeed})
   }
  }else{p.x+=p.vx*dt;p.y+=p.vy*dt}
  p.x=clamp(p.x,60,W-60);p.y=clamp(p.y,g.boss?401:118,H-68)
 }
 p.gun-=dt;p.idle+=dt
 if(p.jam>0){
  p.jam=max(0,p.jam-dt);p.heat=p.jam/1.94
  if(chance(dt*20))addFX('smoke',p.x+(chance(.5)?17:-17),p.y-36,.39,'#9cc9dd',12,rand(-43,43),-60)
  if(!p.jam)fx('hatch',.28,1.74)
 }else if(g.t>.62&&keys.Space&&!p.dash){
  if(p.gun<=0){
   let boost=p.boost>0
   p.gun=boost?.084:.11;p.recoil=1;p.idle=0
   p.heat=min(1,p.heat+(boost?.023:.031)*(p.coolant?.57:1))
   p.hot=p.heat>=.8
   let d=17*cos(p.bank*1.03)
   for(let k of [-1,1])g.shots.push({x:p.x+k*d,y:p.y-36,boost,hot:p.hot,muzzle:p.pitch*(8*p.pitch+4)-p.pitch*k*13*sin(p.bank*1.03),distance:0,power:(boost?1.24:1)*(p.hot?1.78:1)})
   fx('shot',boost?.082:.051,p.hot?.84:rand(1.09,1.22),p.x)
   fx('bolt',p.hot?.154:.087,boost?1.88:rand(1.54,1.67),p.x)
   if(p.heat>=1){p.jam=1.94;fx('heat',.63,1,p.x);sparks(p.x,p.y-22,orange,12)}
  }
 }else if(p.idle>.102)p.heat=max(0,p.heat-dt*(p.coolant?.83:.51))
 if(p.hp<=3&&chance(dt*(p.hp===1?32:17)))addFX('smoke',p.x-15,p.y+22,.68,'#232130',rand(13,28),rand(-25,25),160)
}
function threat(id,x,y,a,speed,opt={}){
 let b={id,x,y,a,speed,t:0,r:id==='web'?24:id==='missile'?12:9,dead:false,...opt}
 g.threats.push(b);return b
}
const aim=(x,y)=>atan2(g.p.y-y,g.p.x-x)
function launch(x,y,a=PI/2,boss=false){
 threat('missile',x,y,a,119,{boss,trail:[],turn:0,smoke:0})
 fx('launch',boss?.56:.4,boss?.86:1.14,x)
}
function guided(b,dt){
 let d=aim(b.x,b.y)-b.a
 d=atan2(sin(d),cos(d))
 const torque=b.t<(b.boss?4.7:4.15)?(b.boss?3.15:2.86):.24
 b.turn=mix(b.turn,clamp(d*5,-torque,torque),1-Math.exp(-dt*11))
 b.a+=b.turn*dt
 let maxSpeed=(b.boss?378:351)-abs(b.turn)*19
 b.speed=min(maxSpeed,b.speed+dt*231);b.smoke-=dt
 if(b.smoke<=0){
   b.smoke=.024;b.trail.push({x:b.x-cos(b.a)*20,y:b.y-sin(b.a)*20})
   if(b.trail.length>26)b.trail.shift()
 }
}
function destroyMissile(b,byDash=false){
 b.dead=true;g.missiles++;g.score+=90
 if(byDash){g.dashKills++;sparks(b.x,b.y,ice,9,175)}
 explode(b.x,b.y,byDash?32:25)
}
function entangle(){
 const p=g.p
 if(p.inv>0||p.dash||p.web>0)return
 p.web=1.75;g.webs++;tell('СЕТЬ   /   SHIFT — РЫВОК',1.25);fx('threads',.33,1.55)
}
function updateThreats(dt){
 const p=g.p
 for(let b of g.threats){
  if(b.dead||g.end)continue
  b.t+=dt
  if(b.id==='missile')guided(b,dt)
  if(b.dead)continue
  if(b.id==='web'){b.r=mix(12,61,smooth(b.t/.97));b.speed=max(45,b.speed-79*dt)}
  b.x+=cos(b.a)*b.speed*dt;b.y+=sin(b.a)*b.speed*dt
  let d=hypot(p.x-b.x,p.y-b.y)
  if(b.id==='missile'&&p.dash&&d<65){destroyMissile(b,true);continue}
  if(d<b.r+9){
   b.dead=true
   if(p.dash||p.inv>0)sparks(b.x,b.y,ice,6)
   else if(b.id==='web')entangle()
   else{hit(b.id);if(b.id==='missile')explode(b.x,b.y,38)}
  }
 }
 g.threats=g.threats.filter(b=>!b.dead&&b.x>-95&&b.x<W+95&&b.y>-100&&b.y<H+100&&b.t<(b.id==='web'?5.4:7))
}
const specs={dart:[3,30,100],tank:[13,47,520],wasp:[6,31,280],web:[7,32,350]}
function spawn(w){
 let [hp,r,points]=specs[w.id]
 g.enemies.push({...w,y:-60,x0:w.x,age:0,hp,maxHp:hp,r,points,hit:0,angle:0,fire:1.55,round:0})
}
function scoreKill(e){
 g.kills++;g.combo++;g.best=max(g.combo,g.best);g.chain=2.55
 const pts=e.points*min(4,1+floor(g.combo/5))
 g.score+=pts;explode(e.x,e.y,e.r*1.18)
 addFX('text',e.x,e.y-22,.72,paper,pts,0,-80)
 if(g.kills%12===0||e.id==='tank'&&g.p.hp<=2&&g.t>(g.lastRepair||0)+13)drop(e.x,e.y,'repair')
 else if(e.id==='tank'||g.kills%8===0)drop(e.x,e.y,['boost','coolant','engine'][g.boosts++%3])
}
function enemies(dt){
 let p=g.p
 while(g.waves.length&&g.waves[0].t<=g.t)spawn(g.waves.shift())
 for(let e of g.enemies){
  let t=e.age+=dt;e.hit=max(0,e.hit-dt);e.fire-=dt
  if(e.id==='dart'){
   if(t<1.1)e.v+=clamp((p.x-e.x)*.69,-129,129)*dt
   e.v=clamp(e.v,-235,235)
   e.spread=smooth((t-.36)/.47)-.45*smooth((t-1.11)/.34)
   let speed=183+smooth((t-.91)/.52)*244
   e.angle=mix(e.angle,-atan2(e.v,speed),1-Math.exp(-dt*14))
   e.x+=e.v*dt;e.y+=speed*dt
  }else if(e.id==='wasp'){
   e.x=e.x0+e.v*(t*163+sin(t*3)*58)
   e.y=-45+t*93+sin(t*2.7)*57
   e.angle=-e.v*(.22+cos(t*3)*.41)
   if(e.fire<0&&e.y<p.y-20){let a=aim(e.x,e.y);fx('shot',.32,.68,e.x);for(let n=-1;n<=1;n++)threat('shard',e.x,e.y+15,a+n*.19,315);e.fire=1.58}
  }else{
   let web=e.id==='web'
   e.x=e.x0+sin(t*1.8)*(web?94:49)
   e.y=-58+222*smooth(t/1.26)+t*19+max(0,t-4.1)**2*125
   if(e.fire<0&&t<4.2){
    if(web){fx('threads',.28,1.34);threat('web',e.x,e.y+25,clamp(aim(e.x,e.y),.52,PI-.52),218);fx('arc',.17,1.44,e.x)}
    else launch(e.x+(e.round?24:-24),e.y+24)
    e.round++;e.fire=2.09
   }
  }
  if(hypot(p.x-e.x,p.y-e.y)<e.r+12){
   if(p.dash){scoreKill(e)}else{hit(e.id);explode(e.x,e.y,e.r)}
   e.hp=0
  }
  if(e.y>H+70||e.x<-70||e.x>W+70)e.hp=0
 }
 g.enemies=g.enemies.filter(e=>e.hp>0)
}
function items(dt){
 for(let i of g.items){
  let p=g.p,dx=p.x-i.x,dy=p.y-i.y,d=hypot(dx,dy)
  i.age+=dt;i.y+=128*dt
  if(d<119){i.x+=dx*dt*6;i.y+=dy*dt*6}
  if(d<50){
   if(i.id==='repair'&&p.hp<8){p.hp=min(8,p.hp+2);tell('РЕМОНТ КОРПУСА',1.2)}
   else if(i.id==='engine'){p.engine=14;p.cd=0;tell('МАНЕВРОВЫЕ ДВИГАТЕЛИ',1.32)}
   else if(i.id==='coolant'){p.coolant=14;p.heat=p.jam=0;tell('УСИЛЕННОЕ ОХЛАЖДЕНИЕ',1.32)}
   else{p.boost=11;tell('ФОРСАЖ ПУШЕК',1.35)}
   g.score+=250;fx('pick',.6,1.1);i.y=999
   addFX('ring',p.x,p.y,.4,mint,90)
  }
 }
 g.items=g.items.filter(i=>i.y<860)
}

function shoot(dt){
 for(let f of g.shots){
  f.y-=1030*dt;f.distance+=1030*dt
  for(let e of g.enemies){
    if(e.hp<=0||abs(f.y-e.y)>e.r+8||abs(f.x-e.x)>e.r)continue
    e.hit=.066;e.hp-=f.power;f.gone=true
    sparks(f.x,f.y,ice,3,118)
    if(e.hp<=0)scoreKill(e)
    break
  }
  if(f.gone)continue
  for(let b of g.threats){
   if(b.dead||b.id!=='missile'||hypot(f.x-b.x,f.y-b.y)>19)continue
   f.gone=true;destroyMissile(b);break
  }
  if(f.gone||!g.boss||g.boss.t<2.08)continue
  let b=g.boss
  for(let m of b.parts){
   if(m.hp<=0||abs(f.x-m.x)>m.r||abs(f.y-m.y)>min(m.r,52))continue
   const core=m.id==='core'
   f.gone=true
   sparks(f.x,f.y,core&&b.open<.5?gray:orange,4,162)
   damagePart(b,m,f.power)
   if(g.end)return
   break
  }
  if(!f.gone&&f.y<b.y+47&&abs(f.x-b.x)<261){f.gone=true;sparks(f.x,f.y,gray,2)}
 }
 g.shots=g.shots.filter(f=>!f.gone&&f.y>-30)
}
function tick(dt){
 if(!g||state!=='play')return
 let real=dt
 g.pulse=max(0,g.pulse-dt);g.kick=max(0,g.kick-real*1.14);g.slow-=dt
 if(g.slow>0)dt*=.28
 g.run+=dt
 g.shake=max(0,g.shake-real*26);g.flash=max(0,g.flash-real);g.red=max(0,g.red-real);g.msgLife-=dt
 for(let f of g.effects){
   if(f.delay>0){f.delay-=dt;continue}
   f.life-=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.angle+=f.spin*dt
   if(f.id==='junk'||f.id==='part')f.vy+=580*dt
   if(f.id==='cinder'){
     f.vx*=Math.exp(-dt*.55);f.vy+=dt*536;f.next-=dt
     if(f.next<=0&&f.life>.21){
       f.next=.042
       addFX('smoke',f.x,f.y,.68,'',f.size*2.7,f.vx*.085,-22,1,f.angle)
       addFX('spark',f.x,f.y,.32,orange,3,f.vx*.21,f.vy*.14)
     }
   }
 }
 if(g.effects.length>1200)g.effects.splice(0,g.effects.length-1200)
 g.effects=g.effects.filter(f=>f.life>0)
 if(g.end){
   g.out+=real
   if(g.end==='win')finale(real)
   if(g.out>(g.end==='win'?6.32:1.98))results()
   return
 }
 g.t+=dt;g.chain-=dt
 if(g.chain<=0)g.combo=0
 if(g.t>74&&g.t<PASS)g.p.y=max(g.p.y,104+290*smooth((g.t-74)/4))
 if(g.t>=PASS&&!g.boss){
   g.boss=makeBoss();music('core');fx('motor',.7,.74)
   g.enemies=[];g.threats=[];g.msgLife=0
 }
 if(g.t>73.7&&g.t-dt<=73.7){drop(640,166,'repair');fx('charge',.4,.84)}
 if(g.place<places.length-1&&g.t>=places[g.place+1][0])g.place++
 player(dt)
 if(g.boss)updateBoss(dt);else enemies(dt) 
 if(!g.end)shoot(dt)
 if(!g.end)updateThreats (dt)
 if(!g.end)items(dt)
}
