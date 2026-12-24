'use strict';
// All joints use local pivots. Pre-filter each tile once for a stable pixel grid in motion.
function tile(source,id,x,y,w,h,size){
 let a=img[id]=document.createElement('canvas'),s=a.getContext('2d')
 a.width=size;a.height=round(size*h/w)
 s.imageSmoothingQuality='high';s.drawImage(img[source],x,y,w,h,0,0,size,a.height)
}
function rig(){
 const enemies=[['jet',57,46,316,298,86],['bank1',490,45,287,300,79],['bank2',942,45,218,302,63],
 ['dart',87,542,257,185,69],['tank',410,461,432,336,123],['wasp',861,445,367,358,88],['web',41,926,337,270,92],
 ['missile',588,920,77,215,19],['medkit',918,918,255,262,52]]
 const machinery=[['body',208,0,1170,470,732],['rocket',152,490,393,254,203],['coil',1096,475,286,305,168],
 ['shutter',664,500,256,247,116],['upper',42,788,463,178,210],['piston',540,830,467,126,180],
 ['tip',1030,805,516,168,173],['hub',49,821,139,138,76]]
 for(let p of enemies)tile('ships',...p)
 for(let p of machinery)tile('parts',...p)
 tile('atlas','locomotive',847,780,63,31,60)
 for(let p of [['hunter',139,60,381,451,68],['scythe',689,53,463,507,64],['spear',237,639,181,570,48],['anchor',655,657,549,484,62]])tile('reaper',...p)
 for(let p of [['arm',102,8,1336,239,356],['shaft',113,264,1314,195,366],['talon',272,472,888,264,209],['pincer',118,741,1258,271,232]])tile('struts',...p)
 for(let j=0;j<16;j++)tile('eruption','flare'+j,(j%4)*313.5+2,floor(j/4)*313.5+2,309,308,208)
 img.scorch=img.flare12
 buildFleet()
}
function bone(id,x,y,a,b,h,side=1){
 const len=hypot(a-x,b-y),w=len*(id==='upper'?1.39:id==='piston'?1.25:1.04)
 c.save();c.translate(x,y);c.rotate(atan2(b-y,a-x));c.scale(1,side)
 sprite(id,len*.5,0,w,h);c.restore()
}
function actuator(x,y,u,v,r){
 let d=hypot(u-x,v-y)
 line(x,y,u,v,r*1.7,'#11101d')
 if(d>22)bone('piston',x,y,u,v,r*2.35)
 sprite('hub',x,y,r*1.84);sprite('hub',u,v,r*1.84)
}
function electric(x,y,X,Y,t,col,n=10){
 let a=x,b=y
 for(let j=1;j<=n;j++){
 let f=j/n,h=j===n?0:sin(j*135+floor(t*39)*12)*8
 let u=mix(x,X,f)+h*.65,v=mix(y,Y,f)+h
 line(a,b,u,v,6,col+'88');line(a,b,u,v,2,'#fff4ff');a=u;b=v
 }
}
function webArt(x,y,r,t,caught=false){
 // Triangulated tension net. Tethers grow between three barbed pilots.
 const pts=[]
 let spin=caught?sin(t*3)*.07:t*.86
 c.save();c.translate(x,y)
 for(let j=0;j<6;j++){
  const a=spin+j*PI/3-PI/2,R=r*(j%2?.74:1)*(.98+.046*sin(t*8+j))
  pts.push([cos(a)*R,sin(a)*R])
 }
 poly(pts.flat(),'#a211e740')
 function thread(a,b,phase,n){
  let h=(a[0]+b[0])*.44+3*sin(t*6+phase),v=(a[1]+b[1])*.44+2*cos(t*6+phase)
  c.beginPath();c.moveTo(...a);c.quadraticCurveTo(h,v,...b)
  c.strokeStyle='#600490ce';c.lineWidth=n+2;c.stroke()
  c.strokeStyle=n>1?'#ffc9ff':'#cc70ff';c.lineWidth=n;c.stroke()
 }
 for(let i=0;i<6;i++){
  let a=pts[i],b=pts[(i+1)%6]
  thread(a,b,i,1.9);thread(a,pts[(i+2)%6],i*.5,1.1)
  thread(a,[0,0],i,1)
  let f=(t*1.3+i*.3)%1
  rect(a[0]*f-1,a[1]*f-1,3,3,'#fffaff')
  if(!(i%2)){
   sprite('anchor',a[0],a[1],clamp(r*.38,10,26),null,spin+i*PI/3)
   glow(a[0],a[1],18,'#ae1cff',.64)
  }
 }
 if(!caught){sprite('anchor',0,0,31,null,-t*2.7);glow(0,0,r*.75,'#bd04ff',.54)}
 c.restore()
}
function drone(e,t){
 const {id,x,y,angle}=e,r=e.r
 c.save();c.translate(x,y);c.rotate(angle)
 let hot=clamp((.55-e.fire)*2)
 const col=id==='dart'?'#ff3e1a':id==='web'?'#d354ff':'#ffaf31'
 let w=id==='tank'?122:id==='dart'?83:90,tilt=id==='dart'?0:sin(t*3+e.x*.01)*.057
 function reaper(shadow){
   let ext=e.spread||0,tag=shadow?'Shade':''
   for(let d of [-1,1]){
    c.save();c.translate(d*16,-4);c.scale(d,1)
    c.rotate(.76-ext*1.33+sin(t*8)*.04)
    sprite('scythe'+tag,14,14,45,50)
    c.restore()
   }
   sprite('hunter'+tag,0,0,47,58)
 }
 c.save();c.translate(11,17);c.globalAlpha=.48
 if(id==='dart')reaper(true)
 else sprite(id+'Shade',0,0,w,null,tilt)
 c.restore()
 for(let i of [-1,1]){
  let u=i*(id==='dart'?8:r*.4)
  glow(u,-r,21,col,.68);let h=8+sin(t*44)*2+(id==='dart'&&e.age>1?17:0)
  poly([u-4,-r+6,u+4,-r+6,u,-r-h],col)
  rect(u-2,-r-h*.44,4,h*.58,'#fff0ab')
 }
 if(id==='dart'){
   reaper(false)
   glow(0,-2,18,'#ffa312',e.spread*.84)
 }else if(id==='web'){
   for(let d of [-1,1])for(let n=0;n<3;n++){
    let a=-.8+n*.7+.27*sin(t*7+n+d)
    let X=d*(27+11*cos(a)),Y=24*sin(a)+7*n-8
    line(d*12,0,X,Y,7,ink);line(d*12,0,X,Y,4,'#74829a')
    sprite('hub',X,Y,12)
    poly([X-3,Y,X+4,Y,X+d*10,Y+14+8*cos(t*8+n)],'#b6a2dc')
   }
   sprite(id,0,0,69,null,tilt);electric(-11,10,11,14,t,'#c353ff',4)
 }else if(id==='tank'){
   sprite('tank',0,0,w,null,tilt)
   for(let d of [-1,1]){
     let x=d*35+1,y=12+d*tilt*35
     const f=clamp((e.fire-.36)*2.34)
     for(let s of [-1,1]){
       let width=round(11*f)
       if(width>0)c.drawImage(img.shutter,s===1?58:0,0,58,107,x+(s===1?11-width:-11),y-13,width,29)
     }
     if(e.fire>1.82)glow(x,y+21,28,'#ff4404',.83)
   }
 }else{
   sprite(id,0,0,w*(1-.18*abs(sin(e.angle*2))),null,tilt)
   for(let d of [-1,1])glow(d*8,34,15,'#ffe610',hot)
 }
 if(id!=='dart')glow(0,r*.63,16+37*hot,col,hot*.7)
 if(e.hit)glow(0,0,r*1.6,'#ffeebd',.87)
 if(e.hp<e.maxHp&&id==='tank'){rect(-28,-53,56,6,ink);rect(-27,-52,54*e.hp/e.maxHp,4,orange)}
 c.restore()
}
function itemsArt(t){
 for(let i of g.items){
 let x=i.x,y=i.y+sin(i.age*6)*4,R=i.id==='repair',col=R?mint:i.id==='engine'?ice:i.id==='coolant'?violet:'#ffc348'
 glow(x,y,50,col,.44)
 if(R){sprite('medkit',x,y,51);continue}
 rect(x-20,y-16,40,32,ink);rect(x-16,y-20,32,40,ink)
 for(let s of [-1,1]){
  rect(x-15,y+s*17-1,30,3,col);rect(x+s*17-1,y-14,3,28,col)
 }
 if(i.id!=='boost'){label(i.id==='engine'?'Д':'Х',x,y,3,col,'center');continue}
 for(let h of [0,10])poly([x-9,y+h-5,x,y+h-13,x+9,y+h-5,x+9,y+h+1,x,y+h-6,x-9,y+h+1],col)
 }
}
function ordnance(t){
 for(let f of g.shots){
  let x=f.x,y=f.y+f.muzzle*(1-smooth(f.distance/130)),col=f.hot?'#ff8935':f.boost?'#ffc03d':ice
  glow(x,y,19,col,.54)
  rect(x-2,y-9,4,25,col+'5e');rect(x-2,y-9,4,18,col);rect(x-1,y-9,2,14,'#ffffff')
 }
 for(let b of g.threats){
  let {x,y,id,a}=b
  if(id==='web'){webArt(x,y,b.r,b.t);continue}
  if(id==='missile'){
   let prev=null
   for(let i=0;i<b.trail.length;i++){
    let v=b.trail[i],k=(i+1)/b.trail.length
    if(prev){
     c.globalAlpha=.43*k
     line(prev.x,prev.y,v.x,v.y,2+8*(1-k),'#dfd9cf')
     c.globalAlpha=k*k
     line(prev.x,prev.y,v.x,v.y,2.4,k>.77?'#ffaf4d':'#fff2e4')
    }
    prev=v
   }
   c.globalAlpha=1
   c.save();c.translate(x,y);c.rotate(a)
   glow(-18,0,23,'#ff6826',.8)
   rect(-29-sin(t*66)*5,-3,12,6,'#ffb423')
   sprite('missile',0,0,18,48,PI/2);c.restore()
  }else{
   let big=id==='plasma'
   c.save();c.translate(x,y);c.rotate(a)
   glow(0,0,26,big?'#ff3d06':'#ff620e',.86)
   poly([-24,0,-2,-10,11,0,-2,10],'#621426')
   poly([-18,0,0,-8,10,0,0,8],big?'#ff4821':'#ff8b21')
   poly([-10,0,1,-5,7,0,1,5],'#fffab6')
   if(big)for(let d of [-1,1])line(-9,11*d,4,9*d,2,'#ffae43')
   c.restore()
  }
 }
}
function effectsArt(front,t){
 for(let f of g.effects){
 const {x,y,id,color,size:r}=f,q=clamp(f.life/f.ttl),k=1-q
 if(f.delay>0||front===['smoke','ghost','dust','stone','part'].includes(id))continue
 c.globalAlpha=clamp(q*3.1)
 switch(id){
 case 'smoke':case 'dust':{
   c.globalAlpha*=q*(id==='dust'?.87:.65)
   let d=r*(1.9-q)
   sprite(id==='dust'?'mist2':'flare14',x,y,d*1.48,d*1.34,f.angle)
   break}
 case 'bloom':
   glow(x,y,r,color,q*.95)
   c.save();c.translate(x,y);c.scale(1,.044+.04*k)
   glow(0,0,r*(.66+.85*k),'#ffbc5d',q**3);c.restore()
   break
 case 'cinder':
   line(x,y,x-f.vx*.043,y-f.vy*.043,3,'#ff9229')
   glow(x,y,r*3.1,'#ff390b',q)
   sprite('upper',x,y,r*1.72,null,f.angle);rect(x-2,y-2,4,4,'#fff9b8')
   break
 case 'part':sprite(color,x,y,r*(.42+.58*q),null,f.angle);break
 case 'ghost':c.globalAlpha=q*.45;jet(x,y,f.angle,t,f);break
 case 'spark':line(x,y,x-f.vx*.052*q,y-f.vy*.052*q,r*q+.5,color);break
 case 'text':label('+'+r,x,y,2,color,'center',true);break
 case 'shock':
   // A narrow expanding refraction band samples the ground before the flame obscures it.
   if(k>.03&&k<.94&&r>86&&cfg.shake){
    let h=r*(1-q*q)
    c.save();c.beginPath();c.arc(x,y,h,0,tau);c.arc(x,y,max(0,h-11*q),0,tau,true);c.clip()
    c.globalAlpha=.54*q
    c.drawImage(canvas,x-h,y-h,2*h,2*h,x-h-6*q,y-h-6*q,2*h+12*q,2*h+12*q)
    c.restore()
   }
 case 'ring':
   c.globalAlpha=q*(id==='ring'?.75:.39);c.lineWidth=1+q*3;c.strokeStyle=color;c.beginPath();c.arc(x,y,r*(1-q*q),0,tau);c.stroke();break
 case 'burst':case 'blast':{
   let frame=k*15,lo=floor(frame),a=frame-lo,d=r*(.7+.3*(1-q*q))
   c.globalAlpha=clamp(q*2.16)*(1-a*.94)
   sprite('flare'+lo,x,y,d,d,f.angle)
   c.globalAlpha=clamp(q*2.16)*a
   sprite('flare'+min(15,lo+1),x,y,d,d,f.angle)
   c.globalAlpha=1
   if(k<.57)glow(x,y,d*.78,'#ff7111',.47*(1-smooth(k/.57)))
   if(k<.15)glow(x,y,d*.48,'#fff2ab',1-k/.15)
   break}
 case 'stone':case 'junk':
   if(id==='junk')sprite(color,x,y,r,null,f.angle)
   else{
    c.save();c.translate(x,y);c.rotate(f.angle)
    poly([-r*.5,0,-r*.3,-r*.58,r*.22,-r*.5,r*.5,r*.23,0,r*.61],'#273046')
    poly([-r*.5,0,-r*.3,-r*.58,r*.22,-r*.5,0,-r*.1],'#a48570');c.restore()
   }
   break
 }
 c.globalAlpha=1
 }
}
function level(){
 let t=g.run
 c.save()
 if(cfg.shake&&g.shake>0)c.translate(g.shake*sin(t*113),g.shake*cos(t*137))
 landscape(t,g.t)
 effectsArt(false,t)
 if(g.boss){
   bossArt(g.boss,t);if(!g.end)drawAttack(g.boss,t)
 }else for(let e of g.enemies)if(e.hp>0)drone(e,t)
 itemsArt(t);effectsArt(true,t);ordnance(t)
 if(g.end!=='loss')jet(g.p.x,g.p.y,g.p.bank,t)
 c.restore()
 if(g.red>0||g.pulse>0){
  let v=c.createRadialGradient(g.p.x,g.p.y,32,g.p.x,g.p.y,780)
  v.addColorStop(0,'#00000000');v.addColorStop(1,g.pulse>0?'#00ffed':'#ff2400')
  c.globalAlpha=max(g.red,g.pulse*.54);rect(0,0,W,H,v);c.globalAlpha=1
 }
 if(g.flash>0){c.globalAlpha=g.flash;rect(0,0,W,H,'#fffce3');c.globalAlpha=1}
 hud()
}
