'use strict'
// A hydraulic leg has a rigid first link and a telescoping lower link.
// The elbow follows the upper intersection of two circles in the projected limb plane.
function elbow(ax,ay,bx,by,length,reach,side){
 let dx=bx-ax,dy=by-ay,d=max(1,hypot(dx,dy))
 const a=min(length,.63*d+59),b=clamp(reach,abs(d-a)+12,a+d-1)
 const q=(a*a-b*b+d*d)/(2*d),h=sqrt(max(0,a*a-q*q))
 return [ax+(q*dx+side*h*dy)/d,ay+(q*dy-side*h*dx)/d]
}
function link(id,x,y,xx,yy,height,dir){
 const d=hypot(xx-x,yy-y), w=d*(id==='shaft'?1.137:1.168)
 c.save();c.translate(x,y);c.rotate(atan2(yy-y,xx-x));c.scale(1,dir)
 sprite(id,w*.425,0,w,height)
 c.restore()
}
function cord(x,y,xx,yy,sag=50,split=false){
 const u=(x+xx)*.5,v=max(y,yy)+sag
 c.beginPath();c.moveTo(x,y)
 if(split)c.quadraticCurveTo(u,v,u+sin(sag)*11,v+6)
 else c.quadraticCurveTo(u,v,xx,yy)
 c.strokeStyle='#090c16';c.lineWidth=7;c.stroke()
 c.strokeStyle='#68505a';c.lineWidth=2;c.stroke()
}
function ankleRig(b,side,rear,t){
 let m=b.parts[side===1?4:0]
 let x=b.x,y=b.y,base=rear?242:287
 let u=x+side*base,v=y+side*base*b.tilt+(rear?-76:2)
 let k=rear?1:0
 if(!rear&&m.hp<=0){
  let angle=side*.45*sin(t*4)*Math.exp(-m.death*2)
  let a=u+side*(64+25*cos(angle)),d=v+55+55*angle
  link('shaft',u,v,a,d,48,side);sprite('hub',a,d,52);cord(a,d,a+side*68,d,36+18*sin(t*2),true)
  glow(a,d+2,37,'#ff440a',.6+.21*sin(9*t))
  return
 }
 const cycle=(t+side*1.6+7)%4.8,move=sin(PI*smooth(cycle/1.26)),weight=rear?move:0
 const held=b.guard>0||b.attack?.id==='claw'&&b.side===side
 const shift=rear?side*(weight*29):0
 let toeX=rear?(side===-1?82:1198)+shift:m.x
 let toeY=rear?156+(b.y-188)*(1-smooth(t/2.1))-weight*42:m.y
 let h=rear?45:68
 let span=hypot(toeX-u,toeY-v)
 let [a,d]=elbow(u,v,toeX,toeY,rear?167:181,clamp(.65*span,118,320),side)
 if(rear){d=max(d,88-(1-smooth(t/2.1))*500);a=mix(a,u+side*184,.41)}
 else{
  // Preserve clearance between the support and the high rear leg when the claw reaches inward.
  let f=clamp((abs(toeX-640)-298)/124)
  a=mix(u+side*(145+64*(1-f)),a,f)
  d=mix(v+112,max(v+9,d),f)
  if(b.guard){a=mix(a,x+side*213,b.guard);d=mix(d,y+135,b.guard)}
 }
 c.save()
 const footAngle=rear?1.18+weight*.27:mix(1.14+sin(t*2)*.037+(held?.27:0),PI-.25,b.guard)
 c.save();c.translate(toeX,toeY);c.scale(side,1);c.rotate(footAngle)
 const foot=rear?'talon':'pincer'
 sprite(foot,rear?38:46,0,rear?107:138,rear?43:53)
 c.restore()
 // Twin hydraulic rams and plated upper spar.
 cord(u,v-1,a,d,22+5*cos(t*3))
 link('shaft',a-side*8,d+11,toeX-side*9,toeY,round(h*.83),side)
 link('arm',u,v,a,d,h,side)
 sprite('hub',a,d,h*.92)
 sprite('hub',toeX,toeY,h*.81)
 if(!rear){
  glow(toeX,toeY,28,m.hit?'#ffffdd':'#ff450e',m.hit?.97:.66);circ(toeX,toeY,7,'#ffab40')
  if(m.hp<m.maxHp*.4)electric(a,d,toeX,toeY,t,'#ff590a',7)
 }
 c.restore()
}
function bossArt(b,t,menu=false){
 const x=b.x,y=b.y,[l,m,u,e,r]=b.parts
 const act=b.attack,win=!menu&&g.end==='win',k=b.dive||0
 if(k>=.999)return
 c.save()
 if(win){ 
   c.translate(x+sin(t*17)*3,y+k*321);c.rotate(.66*k);c.scale(1-.72*k,1-.72*k);c.translate(-x,-y)
   c.globalAlpha=clamp((1-k)*1.3)
 }
 for(let side of [-1,1]){
  if(!win||g.out<3.08)ankleRig(b,side,true,b.t)
  if(!b.guard&&!(act?.id==='claw'&&side===b.side))ankleRig(b,side,false,b.t)
 }
 for(let q of [m,e]){
  let s=q===m?-1:1,xx=x+s*202,yy=y+24
  let retract=q.hp>0?0:smooth(q.death/.59)
  let tx=mix(q.x,xx+s*50,retract),ty=mix(q.y-43,yy+43,retract)-sin(PI*retract)*40
  cord(xx-s*30,yy+8,tx,ty+23,61+sin(t*3)*11,!!retract)
  actuator(xx-s*43,yy+5,tx,ty+23,28)
  actuator(xx,yy-5,tx,ty+16,29);sprite('hub',tx,ty+21,60)
  if(q.hp<=0)glow(tx,ty,41,'#ff4811',.58+.29*sin(t*6))
 }
 c.save();c.translate(x,y);c.rotate(b.tilt)
 sprite('body',0,0,686,280)
 for(let [xx,yy] of [[-51,-4],[-26,-9],[0,6],[26,-9],[51,-4]]){
   glow(xx,yy,b.enrage?46:23,'#ff0c0c',.68+.28*sin(t*8+xx))
 }
 let burning=act&&['vents','pulse','sweep'].includes(act.id)
 let hot=burning?clamp(act.t/act.tell):b.enrage?.7:.24
 glow(0,68,85+hot*72,u.hit>0?'#ffe878':'#ff5005',.29+hot*.33+.14*sin(t*14))
 if(b.enrage||win){
  for(let i=0;i<5;i++){
    let a=t*3+i*tau/5
    glow(cos(a)*29,62+sin(a)*29,31,'#ff6604',.77)
  }
  for(let d of [-1,1])electric(d*49,63,d*124,3,t,'#ff8b20',12)
 }
 if(!b.enrage)for(let side of [-1,1]){
  let w=round(47*(1-b.open))
  if(w>1){
   c.save();c.beginPath();c.rect(side<0?-47:47-w,19,w,94);c.clip()
   sprite('shutter',side*(47-w),66,98,94);c.restore()
  }
 }
 if(u.hit>0)glow(0,103,63,b.open>.5?'#ffbd50':'#8597ac',.8)
 if(b.phase>0)for(let d of [-1,1]){
   sprite('scorch',d*203,-53+sin(t*6)*4,93+4*cos(t*5),76,d*.32+sin(t*4)*.16);glow(d*203,-53,35,'#ff4a00',.37+.26*sin(t*7))
 }
 c.restore()
 for(let side of [-1,1])if(b.guard||(act?.id==='claw'&&side===b.side))ankleRig(b,side,false,b.t)
 for(let q of [m,e]){
   if(q.hp<=0)continue
   let x=q.x,y=q.y,angle=.046*sin(t*2.3+q.i)+b.tilt*.34
   if(q===m){
    let armed=act?.id==='rockets'||act?.id==='cover',ready=armed?smooth(act.t/.87):0
    c.save();c.translate(x,y);c.rotate(angle)
    let w=menu?0:26*(1-ready)
    const a=img.rocket
    c.drawImage(a,50,0,103,a.height,-51,-61,103,124)
    for(let s of [-1,1]){
     let d=50-w
     c.drawImage(a,s<0?0:153,0,50,a.height,s<0?-51-d:51,-61,d,124)
    }
    for(let i=0;i<6;i++){
      let u=-27+i%3*27,v=floor(i/3)*27-2
      if(armed&&i%3<act.shots){circ(u,v,13,'#16111b');circ(u,v,9,'#080812')}
      else glow(u,v,22+ready*18,'#ff320b',ready*.91+.13)
    }
    c.restore()
   }else{
    sprite('coil',x,y,152,163,angle)
    let charge=act?.id==='net'?clamp(act.t/1.04):0
    electric(x-37,y+12,x+35,y+31,t,'#c53eff')
    if(charge>.25||menu)electric(x+40,y+6,x-38,y+34,t+.01,'#ad31ff')
    glow(x,y+21,66+charge*43,'#ae19ff',.27+charge*.64)
   }
   if(q.hp<20)glow(x,y+47,39,'#ff3107',.5+.45*sin(t*16))
   if(q.hit>0)glow(x,y+20,79,'#fff7dd',q.hit*8)
 }
 c.restore()
}
function drawAttack(b,t){
 const a=b.attack,u=b.parts[2]
 for(let f of b.fields){
  if(f.type==='net'){
    c.save();c.globalAlpha=smooth((f.ttl-f.age)/.47)
    for(let dir of [-1,1]){
     const end=f.gap+dir*107,edge=dir<0?-14:W+14
     const start=mix(end,edge,smooth(f.age/.24)),n=Math.ceil(abs(edge-end)/69)
     function node(i,side){
       let x=mix(end,start,i/n),k=clamp(sin(PI*i/n)*4)
       let amp=k*(i%2?25:12)+3+3*k*sin(f.age*8+i*1.35)
       return [x,netHeight(f,x)+side*amp]
     }
     // The side filaments bow under tension between the load-bearing knots.
     for(let j=0;j<n;j++){
       let [x,y]=node(j,0),[xx,yy]=node(j+1,0)
       let pulse=(.5+.5*cos(t*10-j*1.16))**5
       for(let sign of [-1,1]){
         let a=node(j,sign),z=node(j+1,sign)
         poly([x,y,...a,...z,xx,yy],'#ad19ff35')
         c.beginPath()
         for(let scale of [.5,1]){
           c.moveTo(a[0],mix(y,a[1],scale))
           c.quadraticCurveTo((x+xx)/2,(y+yy)/2+sign*5*scale,z[0],mix(yy,z[1],scale))
         }
         c.moveTo(...a);c.lineTo(x,y);c.lineTo(...z)
         c.strokeStyle='#5e048ec2';c.lineWidth=3.4;c.stroke()
         c.strokeStyle=pulse>.65?'#ffdeff':'#df80ff';c.lineWidth=1.35;c.stroke()
       }
       line(x,y,xx,yy,5,'#8517c8')
       line(x,y,xx,yy,1.65,'#ffbaff')
       let u=(t*3.1+j*.31)%1
       rect(mix(x,xx,u)-1,mix(y,yy,u)-1,3,3,paper)
       if(j%2===1){
         glow(x,y,30,'#d125ff',.26+.54*pulse)
         sprite('anchor',x,y,18,null,t*.55+j)
       }
     }
     let y=netHeight(f,end)
     sprite('anchor',end,y,47,null,-dir*PI/2);glow(end,y,40,'#b417ee',.56)
     for(let j=0;j<4;j++)rect(end-dir*24,y-18+j*11,3,6,mint)
    }
    c.restore()
  }else{
   let x=f.x,yy=f.tip
   c.save();c.globalAlpha=smooth((f.ttl-f.age)/.37)
   line(x,f.y,x,yy,15,'#2c1b19');line(x,f.y,x,yy,9,'#be4d0b')
   for(let j=f.y;j<yy;j+=17){
    rect(x-5,j,10,9,'#f7992b');rect(x-3,j,5,3,'#ffebc1')
   }
   sprite('spear',x,yy,37,93);glow(x,yy+12,44,orange,.67)
   c.restore()
  }
 }
 if(!a)return
 let wait=a.tell-a.t,ready=clamp(1-wait/a.tell)
 let warning=x=>{
  rect(x-14,270,28,530,'#ff672739')
  for(let i=0;i<10;i++)rect(x-2,292+(t*142%50)+i*50,4,19,'#ffb438')
  sprite('spear',x,277+7*sin(t*12),33,94)
 }
 if(a.id==='pins'&&wait>0){warning(clamp(a.x-184,72,843));warning(clamp(a.x+184,437,1208))}
 if(a.id==='claw'&&wait>-.24){
  circ(a.x,a.y,104,'#cc190436')
  for(let j=0;j<4;j++){
    let ang=j*PI/2+t*1.9
    c.strokeStyle=wait>.25?'#ffa839':'#ff6549';c.lineWidth=5
    c.beginPath();c.arc(a.x,a.y,105,ang,ang+1.23);c.stroke()
  }
  c.strokeStyle='#fff4bf';c.lineWidth=2;c.beginPath();c.arc(a.x,a.y,104+64*max(0,wait),0,tau);c.stroke()
 }
 if(a.id==='net'&&wait>0){
  const q=b.parts[3]
  for(let d of [-1,1]){
    let x=mix(q.x,a.gap+d*107,smooth(ready)),y=mix(q.y+40,377+31*sin((a.gap+d*107)*.006),smooth(ready))
    electric(q.x,q.y+17,x,y,t,'#a331f3')
    sprite('anchor',x,y,38,null,d*t*4)
  }
 }
 if(a.id==='pulse'&&wait>0)for(let j=-4;j<=4;j++){
   let ang=PI/2+j*.24
   line(u.x+cos(ang)*21,u.y+44+sin(ang)*21,u.x+cos(ang)*83,u.y+44+sin(ang)*83,2,'#ff8f2f')
 }
 for(let r of rays(b,a)){
   if(wait>0){
    line(r.x,r.y,r.to,830,2*r.r,'#ff441a45')
    for(let d of [-1,1])line(r.x+r.r*d,r.y,r.to+r.r*d,830,2,'#ff8d35')
    c.save();c.setLineDash([9,15]);c.lineDashOffset=-t*77;line(r.x,r.y,r.to,830,3,'#ffe799');c.restore()
    if(a.id==='sweep')for(let j=0;j<4;j++)label(a.dir===1?'>':'<',r.to+a.dir*(j*26+30),718,3,orange,'center',true)
   }else{
    for(let [w,col] of [[3,'#ff390337'],[2.15,'#ff2608cd'],[1.6,'#ff9927'],[.93,'#fff494'],[.48,'#ffffff']]){
     line(r.x,r.y,r.to,830,r.r*w*(1+.061*sin(t*71)),col)
    }
    glow(r.x,r.y,106,'#ff5306',.79)
    for(let j=1;j<=6;j++)glow(mix(r.x,r.to,j/6),mix(r.y,830,j/6),78,'#ff5a14',.52)
   }
 }
}
