'use strict'
// A deliberately paced attack director. Active attacks own their tell, contact and recovery.
const tracks=[
 ['net','rockets','claw','sweep','rockets','claw','net','sweep'],
 ['pins','cover','rockets','sweep','net','claw','pins','sweep','cover'],
 ['vents','pulse','sweep','vents','pulse','claw']
]
const timing={net:[1.28,.68],rockets:[.96,1.42],claw:[1.18,1.04],sweep:[1.52,1.48],pins:[1.05,1.06],cover:[.97,1.59],vents:[1.06,1.26],pulse:[.72,1.32]}
function makeBoss(){
 const parts=['leg','rocket','core','coil','leg'].map((id,i)=>{
  let hp=[52,73,186,69,52][i]
  return {id,i,hp,maxHp:hp,hit:0,x:0,y:0,r:[49,74,79,73,49][i],recoil:0,death:0}
 })
 return {parts,t:0,x:640,y:-400,tilt:0,stagger:0,phase:0,transition:0,turn:0,step:0,
 attack:null,fields:[],delay:.13,side:1,open:0,enrage:false,legs:0,dead:0,fall:0,damage:0,steer:0,phaseAge:0}
}
function bossPose(b,t,dt,menu=false){
 const [L,M,C,E,R]=b.parts
 let a=b.attack,stun=smooth((2.85-b.stagger)/.34)*smooth(b.stagger/1.82)
 let injured=+(L.hp<=0)- +(R.hp<=0)
 const target=menu?0:clamp((g.p.x-640)*.21,-93,93)
 b.steer=mix(b.steer,target,1-Math.exp(-dt*1.6))
 let lean=sin(t*.98)*56+b.steer*.68+sin(t*.44)*21-(+(M.hp<=0)- +(E.hp<=0))*30
 if(!a||!['sweep','vents','claw'].includes(a.id))b.x=mix(b.x,640+clamp(lean,-115,115),1-Math.exp(-dt*3))
 let lift=sin(t*2.7)*7+(b.enrage?sin(t*14)*3:0)+18*sin(PI*smooth((t-1.82)/.62))
 let strike=a?.id==='claw'?smooth(a.t/.84)-smooth((a.t-a.tell-.42)/.55):0
 b.y=mix(-375,188,smooth(t/2.09))+lift+stun*55+abs(injured)*12-24*strike+sin(b.transition*PI)*18
 b.tilt=.026*sin(2*t)-injured*.051+b.fall*stun*.18+strike*b.side*.089+.00048*b.steer
 b.guard=a?.id==='cover'&&b.legs<2?smooth(a.t/.71)-smooth((a.t-1.81)/.64):0
 const open=b.enrage||b.stagger>0||b.t>2.42&&(b.delay>0||b.expose>0||a&&(['sweep','pulse','vents'].includes(a.id)&&a.t>a.tell-.28))
 b.open=mix(b.open,+(open&&!b.guard),1-Math.exp(-dt*8))
 for(let m of b.parts){
  m.hit=max(0,m.hit-dt);m.recoil=max(0,m.recoil-dt);if(m.hp<=0)m.death+=dt
  let side=Math.sign(m.i-2)
  if(m.id==='core'){m.x=b.x-sin(b.tilt)*64;m.y=b.y+63}
  else if(m.id==='leg'){
   const k=side===b.side?strike:0
   let f=k*smooth((a?.t-1.01)/.19||0)
   let x=side<0?109:1171
   m.x=mix(x+side*7*sin(t*1.1),a?.x??x,f)
   m.y=mix(299-92*k+4*side+(b.y-188)*(1-smooth(t/2.1)),(a?.y??500)-45,f)
   if(b.guard&&m.hp>0){
    m.x=mix(m.x,b.x+side*107,b.guard)
    m.y=mix(m.y,b.y+73,b.guard)
   }
  }else{
   const offset=side*(325+28*sin(t*1.31))+sin(t*1.86)*34
   m.x=clamp(b.x+offset,262,1018)
   m.y=b.y+104+offset*b.tilt+side*12*cos(t*1.49)-m.recoil*97
  }
 }
}
function damagePart(b,m,amount){
 if(m.hp<=0||g.end)return
 const core=m.id==='core'
 if(core){
  if(b.guard>.6){
   let arm=b.parts[g.p.x<b.x?0:4]
   if(arm.hp<=0)arm=b.parts[4-arm.i]
   if(arm.hp>0){damagePart(b,arm,amount*.9);return}
  }
  amount*=b.enrage?1.42:b.stagger>0?1.89:.16+1.07*b.open+b.dead*.074
 }
 m.hp-=amount;m.hit=.065
 if(m.hp>0)return
 m.hp=0
 if(core){explode(m.x,m.y,69);finish(true);return}
 const leg=m.id==='leg',rocket=m.id==='rocket',a=b.attack
 const primed=rocket&&a?.id==='rockets'&&a.t<a.tell+.28
 b.dead++;g.parts++;g.score+=leg?1120:1680
 let hurt=leg?13:27
 if(leg){
  b.legs++;b.fall=Math.sign(m.i-2);b.stagger=2.85;b.attack=null;b.delay=.35
  b.fields=[];fx('grind',.54,1.61,m.x);tell('ОПОРА РАЗРУШЕНА   /   ЯДРО ОТКРЫТО',1.8)
 }else{
  if(primed){hurt=56;g.salvo++;g.score+=1500;tell('ДЕТОНАЦИЯ   +1500')}
  else tell(rocket?'РАКЕТЫ ОТКЛЮЧЕНЫ':'ПАУТИНА ОТКЛЮЧЕНА')
  if(a?.id===(rocket?'rockets':'net')){b.attack=null;b.delay=1.18}
  if(!rocket)b.fields=b.fields.filter(f=>f.type!=='net')
  if(g.p.hp<6)drop(m.x,m.y,'repair')
 }
 b.parts[2].hp=max(1,b.parts[2].hp-hurt);b.expose=1.71
 g.flash=.13;g.slow=.194
 explode(m.x,m.y,88)
 addFX('part',m.x,m.y,1.95,leg?'talon':m.id,leg?118:151,Math.sign(m.i-2)*137,-133,Math.sign(m.i-2)*3)
}
function chooseAttack(b){
 const p=g.p,[l,m,c,e,r]=b.parts,cycle=tracks[b.phase]
 let id=cycle[b.turn++%cycle.length]
 if(id==='rockets'&&!m.hp)id=e.hp?'net':'pins'
 if(id==='net'&&!e.hp)id=m.hp?'rockets':'sweep'
 if((id==='claw'||id==='cover')&&b.legs===2)id='pulse'
 if(id===b.previous)id=id==='pulse'?'sweep':'pulse'
 b.previous=id
 const side=(p.x<640&&l.hp)||!r.hp?-1:1
 let [tell,len]=timing[id]
 b.side=side
 const x=clamp(p.x,110,1170),y=clamp(p.y,448,712)
 const a=b.attack={id,t:0,tell,len,x,y,side,shots:0,
   dir:p.x<640?1:-1,from:p.x<640?160:1120,gap:clamp(x+(x<640?144:-144),247,1033)}
 if(id==='claw')a.x=clamp(x,side<0?94:686,side<0?594:1186)
 fx(({sweep:'arc',pulse:'heat',net:'threads',claw:'motor',pins:'hatch',cover:'motor',rockets:'charge',vents:'arc'})[id],.45,1.06,x)
}
function rays(b,a,t){
 const u=b.parts[2]
 const origin={x:u.x,y:u.y+40}
 const f=smooth((a.t-a.tell)/a.len)
 if(a.id==='sweep')return [{...origin,to:mix(a.from,1280-a.from,f),r:24}]
 if(a.id==='vents'){
  const spacing=154+234*(.5+.5*cos(f*tau))
  return [-1,1].map(side=>({...origin,x:origin.x+side*51,to:origin.x+side*spacing,r:31}))
 }
 return []
}
function beamDistance(u,x,y){
 let h=H+30-u.y
 return abs(x-u.x-(y-u.y)*(u.to-u.x)/h)/hypot(1,(u.to-u.x)/h)
}
function bossNear(b,p){
 if(!b)return false
 let a=b.attack
 if(a&&a.t>a.tell-.2){
  if(a.id==='claw'&&abs(a.t-a.tell)<.2&&hypot(p.x-a.x,p.y-a.y)<105)return true
  if(rays(b,a).some(r=>beamDistance(r,p.x,p.y)<r.r+63))return true
 }
 return b.fields.some(f=>f.age>0&&f.type==='pin'&&abs(p.x-f.x)<54)
}
function stage(b){
 let hp=b.parts[2].hp
 if(b.phase===0&&(hp<=125||b.dead>=1||b.phaseAge>17))return 1
 if(b.phase===1&&(hp<=57||b.dead>=3||b.phaseAge>23))return 2
 return b.phase
}
function bossFields(b,dt){
 for(let f of b.fields){
  f.age+=dt
  if(f.age<0||f.age>f.ttl)continue
  let p=g.p
  if(f.type==='pin'&&abs(p.x-f.x)<19&&p.y>f.y&&p.y<f.tip+10)hit('pin')
  if(f.type==='net'&&f.age>.24&&abs(p.y-netHeight(f,p.x))<21&&abs(p.x-f.gap)>107)entangle()
 }
 b.fields=b.fields.filter(f=>f.age<=f.ttl)
}
function netHeight(f,x){return f.y+31*sin(x*.006+f.age*2)+f.age*87}
function updateBoss(dt){
 const b=g.boss,[l,m,u,e,r]=b.parts,p=g.p
 b.t+=dt;b.phaseAge+=dt;b.stagger=max(0,b.stagger-dt)
 b.expose=max(0,(b.expose||0)-dt)
 b.transition=max(0,b.transition-dt)
 bossPose(b,b.t,dt)
 if(b.t<2.22){
  if(b.t>=1.94&&b.t-dt<1.94){shake(12);fx('hatch',.68,.7);for(let x of [70,1210])rockFall(x,337)}
  return
 }
 bossFields(b,dt)
 if(g.end||b.stagger>0||b.transition>0)return
 let phase=stage(b)
 if(phase!==b.phase){
   b.enrage=phase===2;b.phase=phase;b.phaseAge=b.turn=0;b.attack=null;b.previous='';b.delay=.03
   b.fields=[];b.transition=1.08;shake(9);b.expose=0
   fx('grind',.46,1.24);tell(b.enrage?'АВАРИЙНЫЙ РЕЖИМ':'ОСАДА   /   БЕРЕГИСЬ ГАРПУНОВ',1.8)
   for(let d of [-1,1]){sparks(b.x+d*120,b.y,orange,24)
    if(b.enrage)addFX('part',u.x+d*29,u.y,1.3,'shutter',77,d*371,-122,d*6)}
   return
 }
 if(b.delay>0){b.delay-=dt;return}
 if(!b.attack)chooseAttack(b)
 const a=b.attack,id=a.id
 a.t+=dt
 const age=a.t-a.tell
 if(age<0)return
 if(age<dt){
  if(id==='sweep'||id==='vents'){fx('sweep',.81,id==='sweep'?.84:1);shake(7)}
  if(id==='claw'){
   fx('motor',.79,1.46,a.x);explode(a.x,a.y,74)
   shake(15);rockFall(b.side<0?78:1202,335)
  }
  if(id==='net'&&e.hp>0){
    b.fields.push({type:'net',y:377,age:0,ttl:4.65,gap:a.gap})
    e.recoil=.32;fx('threads',.65,.85,e.x)
  }
  if(id==='pins'){
   for(let x of [clamp(a.x-184,72,843),clamp(a.x+184,437,1208)])b.fields.push({type:'pin',x,y:242,tip:242,age:0,ttl:4.08})
   fx('lance',.74);shake(4)
  }
  if(id==='cover'&&e.hp)threat('web',e.x,e.y+58,aim(e.x,e.y),281)
 }
 if(id==='pins')for(let f of b.fields)if(f.type==='pin')f.tip=min(837,f.tip+dt*1560)
 if(id==='claw'&&age<.35&&hypot(a.x-p.x,a.y-p.y)<104)hit('claw')
 if(id==='rockets'&&m.hp>0&&a.shots<3&&age>=a.shots*.39){
   let k=a.shots++-1
   launch(m.x+28*k,m.y+46,1.56-k*.93,true);m.recoil=.22
 }
 if(id==='cover'&&m.hp&&age>.49&&!a.shots){a.shots++;launch(m.x,m.y+52,.84,true)}
 if(id==='pulse'&&a.shots<3&&age>=a.shots*.44){
   let shift=(a.shots++%2-.5)*.245
   for(let i=-5;i<=5;i++)if(i!==2-a.shots)threat('plasma',u.x,u.y+58,PI/2+i*.223+shift,294+36*a.shots,{r:11})
   fx('volley',.55,1.04+.09*a.shots,u.x);shake(3)
 }
 for(let ray of rays(b,a)){
   if(beamDistance(ray,p.x,p.y)<ray.r+6)hit('ray')
   if(chance(dt*27))sparks(mix(ray.x,ray.to,.7),mix(ray.y,830,.7),orange,3,121)
 }
 if(age>a.len){
   b.attack=null;b.delay=b.enrage?.34:.53
   if(id==='sweep'||id==='claw'||id==='pins')b.expose=1.43
 }
}
function rockFall(x,y){
 for(let i=0;i<19;i++)addFX('stone',x+rand(-23,23),y+rand(-13,15),rand(.74,1.83),'',rand(5,22),rand(-173,173),rand(-128,50),rand(-8,8))
 for(let i=0;i<8;i++)addFX('dust',x,y,.93,'',rand(39,112),rand(-130,130),rand(-68,31))
}
function reactorBlast(x,y){
 // The reactor ruptures sideways first. The hotter, later pockets climb through the smoke.
 explode(x,y,269,true)
 fx('nuke',1);shake(19);g.flash=.38
 addFX('bloom',x,y,.87,'#ff560d',820)
 for(let [delay,u,v,d,dx,dy,ttl] of [
   [.035,-78,9,341,-229,-19,1.21],[.066,113,26,262,197,47,1.07],
   [.12,39,-24,412,72,-186,1.55],[.23,-93,-40,273,-48,-161,1.31],
   [.25,182,0,188,121,-69,1.07],[.29,-18,67,229,-21,-19,1.32],
   [.34,38,28,351,57,-87,1.59],[.46,-166,18,162,-67,-117,.91],
   [.53,46,-113,253,38,-96,1.44],[.61,-22,-76,265,-64,-68,1.3],
   [.7,7,-11,167,34,-147,.87]]){
   addFX('blast',x+u,y+v,ttl,'',d,dx,dy,rand(-.4,.4),rand(-PI,PI))
   g.effects.at(-1).delay=delay
 }
 for(let i=0;i<17;i++){
   let a=rand(-PI-.19,.28),speed=rand(360,705)
   addFX('cinder',x+rand(-43,43),y+rand(-18,10),rand(.79,1.6),'',rand(5,15),cos(a)*speed,sin(a)*speed,rand(-9,9),a)
   let shard=g.effects.at(-1);shard.delay=rand(.02,.31);shard.next=0
 }
}
function finale(dt){
 const b=g.boss,t=g.out
 g.p.heat=max(0,g.p.heat-.65*dt);g.p.jam=0
 const cue=v=>t-dt<v&&t>=v
 b.t+=dt;b.open=1;for(let q of b.parts){q.x+=sin(g.out*33)*dt*29}
 b.dive=smooth((t-2.85)/1.84)
 b.tilt+=dt*(.05*sin(14*t)+.16*smooth(t/3))
 b.y+=dt*(8+13*cos(3*t))
 if(cue(.5))fx('hatch',.92,.61)
 for(let q of b.parts){
  q.hit=0
  if(q.hp<=0)q.death+=dt
  let at=[1.54,.56,99,1.12,2.38][q.i]
  if(cue(at)&&q.hp>0){
    q.hp=0;addFX('part',q.x,q.y,2.25,q.id==='leg'?'talon':q.id,159,Math.sign(q.i-2)*130,-110,Math.sign(q.i-2)*4)
    explode(q.x,q.y,107)
    if(q.id==='leg')rockFall(q.x,347)
    b.tilt+=.069*Math.sign(2-q.i)
  }
 }
 if(t<3.36&&chance(dt*6))explode(b.x+rand(-257,257),b.y+rand(-87,119),rand(34,76),true)
 if(cue(2.31))fx('grind',.88,1.14)
 if(cue(3.08)){
  fx('hatch',.8,.73)
  for(let d of [-1,1]){
   addFX('part',b.x+d*238,b.y,2.1,'arm',242,295*d,-110,-d*3)
   rockFall(d<0?80:1200,299)
  }
  explode(b.x,b.y,174)
 }
 if(cue(4.36))reactorBlast(b.x,b.y+289)
 if(cue(5.14))music('victory')
 if(t>4.67){g.p.y-=dt*smooth((t-4.67)/1.04)*1060;g.p.thrust=1;g.p.vy=-570*smooth((t-4.67)/.79)}
 g.p.bank*=Math.exp(-dt*5);g.p.rollSpeed=0
 g.p.pitch=mix(g.p.pitch,-.88*smooth((t-4.64)/.63),1-Math.exp(-dt*8));g.p.brake*=Math.exp(-dt*9);g.p.aileron*=Math.exp(-dt*9)
}
