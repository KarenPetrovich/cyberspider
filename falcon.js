'use strict'
// A local orthographic model. Cross sections use aircraft coordinates, nose -Y and dorsal +Z.
// Roll about the long axis, then pitch about the transverse axis through the cockpit.
const rolls=28
function projection(bank,climb){
 const co=cos(bank),sn=sin(bank),pitch=.113+climb*.81,cp=cos(pitch),sp=sin(pitch)
 return (x,y,z)=>[x*co+z*sn,y*cp+(z*co-x*sn-6)*sp]
}
function aircraftModel(bank,climb=0){
 const a=document.createElement('canvas'),s=a.getContext('2d')
 a.width=144;a.height=132;s.translate(72,66)
 const co=cos(bank),sn=sin(bank),faces=[]
 const P=projection(bank,climb)
 const project=([x,y,z])=>[...P(x,y,z),z*co-x*sn]
 function face(col,...points){
  const q=points.map(project)
  faces.push({q,col,z:q.reduce((z,p)=>z+p[2],0)/q.length})
 }
 const navy='#0a1322',dark='#20283a',metal='#475771',steel='#98aec0',snow='#fffbea',
 lit='#fffef4',gray='#c6d0d5',red='#de5310',rust='#86310f',sun='#ff9f26'
 function loft(x,stages,colors){
  const row=([y,w,z,h])=>[[-w,z],[-.65*w,z+h*.66],[0,z+h],[w*.65,z+h*.66],[w,z],[w*.67,z-h*.6],[0,z-h],[-w*.67,z-h*.6]].map(([u,v])=>[x+u,y,v])
  for(let i=1;i<stages.length;i++){
   let l=row(stages[i-1]),r=row(stages[i])
   for(let j=0;j<8;j++){
    let k=(j+1)%8
    face((colors[i-1]||colors[0])[j]||dark,l[j],l[k],r[k],r[j])
   }
  }
 }
 const white=[metal,lit,snow,steel,metal,dark,dark,metal],orange=[rust,sun,'#ff781a',red,rust,rust,rust,rust],
 iron=[dark,steel,metal,dark,navy,navy,navy,navy],trim=[metal,gray,steel,metal,dark,dark,navy,dark]
 for(const d of [-1,1]){
  const wing=(col,pts)=>{
   face(col,...pts.map(([x,y,z=0])=>[x*d,y,z]))
   if(pts.some(v=>v[0]>=30)){
    const z=pts[0][2]||0
    faces.at(-1).z=-d*sn*34+co*z-4
   }
  }
  wing(metal,[[6,-24],[55,13],[60,26],[59,34],[12,24]])
  wing(white[1],[[8,-23,1],[58,17,1],[60,29,1],[19,19,1]])
  wing(steel,[[23,18,1.5],[58,28,1.5],[58,32,1.5],[23,25,1.5]])
  wing(red,[[27,-7,2],[36,0,2],[39,23,2],[29,20,2]])
  wing(sun,[[28,-6,2.2],[32,-2,2.2],[34,21,2.2],[30,20,2.2]])
  wing(metal,[[43,6,2],[55,15,2],[56,20,2],[43,9,2]])
  for(let n=0;n<3;n++)wing(dark,[[39+n*4,11+n*2,3],[41+n*4,12+n*2,3],[42+n*4,17+n*2,3],[40+n*4,16+n*2,3]])
  wing(steel,[[9,-18,3],[26,1,3],[27,21,3],[17,17,3]])
  loft(58*d,[[9,0,2,1],[17,2,2,2],[23,2,2,2],[31,2,2,1],[33,0,2,1]],[white,orange,trim,iron])
  loft(d*18,[[-40,0,0,1],[-29,3,1,3],[-24,4,0,4],[-12,6,0,5],[2,9,0,8],[22,10,0,9],[28,9,0,8],[33,9,0,7],[37,8,0,7],[41,7,0,7],[44,6,0,5]],[white,orange,trim,iron,white,orange,trim,iron,trim,iron])
  wing(steel,[[15,6,9],[20,5,9],[22,20,9],[16,23,9]])
  for(let n=0;n<4;n++)wing(dark,[[16,7+3*n,10],[20,6+3*n,10],[20,8+3*n,10],[16,9+3*n,10]])
  // canted fins
  wing(snow,[[23,1,8],[29,16,19],[28,32,19],[21,26,6]])
  wing(red,[[26,12,15],[29,16,20],[28,25,20],[25,23,14]])
  wing(metal,[[22,14,7],[24,27,15],[24,31,15],[21,25,6]])
  wing(trim[1],[[9,7,1],[17,15,2],[13,33,1],[7,44,2]])
 }
 loft(0,[[-56,0,0,1],[-42,4,0,4],[-35,6,0,5],[-25,8,0,6],[-11,11,0,10],[6,12,0,11],[15,11,0,10],[25,9,0,9],[32,7,0,6],[41,4,0,3],[46,0,0,1]],[white,trim,white,white,white,trim,white,orange,white,iron])
 loft(0,[[-30,0,6,1],[-23,5,8,3],[-11,8,9,6],[0,7,10,6],[9,4,10,4],[12,0,9,1]],[iron,['#0d5367','#c1fff8','#45edfb','#125578'],['#165671','#39dfee','#037eaf','#0b456a'],['#052947','#098ba6','#115780','#0b314b'],iron])
 for(let i=0;i<3;i++)face(dark,[-4,15+3*i,11],[4,15+3*i,11],[4,17+3*i,11],[-4,17+3*i,11])
 for(const f of faces.sort((l,r)=>l.z-r.z)){
   s.beginPath();for(let [x,y] of f.q)s.lineTo(x,y)
   s.closePath();s.fillStyle=f.col;s.fill();s.strokeStyle='rgba(16,23,37,.62)';s.lineJoin='round';s.lineWidth=.85;s.stroke()
 }
 // Ink silhouette, including the underside of each swept wing.
 let out=document.createElement('canvas');out.width=a.width;out.height=a.height
 let ctx=out.getContext('2d')
 for(let [x,y] of [[-1,0],[1,0],[0,-1],[0,2]])ctx.drawImage(a,x,y)
 ctx.globalCompositeOperation='source-in';ctx.fillStyle=navy;ctx.fillRect(0,0,144,132)
 ctx.globalCompositeOperation='source-over';ctx.drawImage(a,0,0)
 return out
}
function shadeFor(id){
 let a=img[id],z=document.createElement('canvas');z.width=a.width;z.height=a.height
 let s=z.getContext('2d');s.drawImage(a,0,0)
 s.globalCompositeOperation='source-in';s.fillStyle='#020b1a';s.fillRect(0,0,z.width,z.height)
 img[id+'Shade']=z
}
function buildFleet(){
 for(let n=-rolls;n<=rolls;n++){
  img['falcon'+n]=aircraftModel(n/rolls*1.03);shadeFor('falcon'+n)
 }
 for(let name of ['tank','wasp','web','hunter','scythe'])shadeFor(name)
}
// The menu uses the centre pose. Extra poses are cached on demand and bounded in memory.
const poseCache=new Map()
function fuselage(r,p){
 if(!p)return 'falcon'+r
 const id='bank'+r+'pitch'+p
 if(poseCache.has(id)){
   poseCache.delete(id);poseCache.set(id,true);return id
 }
 if(poseCache.size>=112){
   let stale=poseCache.keys().next().value
   delete img[stale];delete img[stale+'Shade'];poseCache.delete(stale)
 }
 img[id]=aircraftModel(r/rolls*1.03,p/36)
 shadeFor(id);poseCache.set(id,true)
 return id
}
function nozzle(x,y,t,k,p,d,climb){
 c.save();c.translate(x,y)
 c.rotate(.115*k+p.vx*.00011)
 let up=max(0,-climb),down=max(0,climb)
 const length=19+p.thrust*9+up*30-17*down
 const l=length*(1+.104*sin(t*39+d)+.072*sin(t*58+d))+(p.dash?73:0)
 const hue=p.boost?'#ff8b18':'#00cfff'
 glow(0,8,24+up*13,hue,.89)
 poly([-7,0,7,0,5,l*.48,2,l*.69,0,l,-3,l*.7,-4,l*.46],hue)
 poly([-5,0,5,0,3,l*.34,0,l*.72,-3,l*.38],p.boost?'#ffe870':'#70ffff')
 poly([-3,0,3,0,0,l*.42],'#fffef2')
 c.restore()
}
// Spanwise elevons rotate around their actual hinge lines. A second upper panel opens on braking.
function controlSurface(d,P,brake,roll){
 const A=(x,y,z)=>P(d*x,y,z)
 let h=clamp(brake*.91+d*roll*.78,-.63,1)
 let a=h*1.22,L=8*cos(a),z=8*sin(a)
 let u=A(31,20,2),v=A(55,26,2)
 let u1=A(31,20+L,2+z),v1=A(55,26+L,2+z)
 poly([...u,...v,...A(55,34,0),...A(31,28,0)],'#192537')
 const shade=clamp(abs(h)*1.5)
 poly([...u,...v,...v1,...u1],'rgb('+round(236-116*shade)+','+round(237-102*shade)+','+round(229-78*shade)+')')
 line(...u,...v,1.3,ink);line(...v,...v1,1,ink);line(...u1,...v1,1.4,ink)
 line(...A(34,21,2.4),...A(34,21+L,2+z),2.1,'#e56616')
 if(brake>.018){
   c.save();c.globalAlpha*=smooth(brake/.32)
   const b=1.35*brake,back=12*cos(b),Z=12*sin(b)
   let p=A(32,5,4),q=A(52,15,4),r=A(52,15+back*.56,Z*.56+4),s=A(32,5+back,Z+4)
   poly([...p,...q,...A(52,22,3),...A(32,18,3)],'#172338')
   line(...A(38,17,3),...A(38,8+back*.86,4+Z*.86),2,'#c59865')
   poly([...p,...q,...r,...s],'#db5822')
   line(...p,...q,1.4,ink);line(...r,...s,2,'#ffc460')
   line(...s,...p,1.2,'#562a27');c.restore()
 }
}
function jet(x,y,bank,t,trail=null){
 const p=g.p,k=clamp(bank,-1,1),r=round(k*rolls),climb=(trail||p).pitch||0
 const v=round(climb*36),id=fuselage(r,v)
 const P=projection(r/rolls*1.03,v/36)
 const yaw=.075*k+.006*((trail||p).rollSpeed||0)
 c.save();c.translate(x,y);c.rotate(yaw)
 if(!trail){
  c.save();c.globalAlpha=.41;sprite(id+'Shade',13,22-climb*7,144,132);c.restore()
  for(let d of [-1,1])nozzle(...P(18*d,42,0),t,k,p,d,climb)
 }
 sprite(id,0,0,144,132)
 if(trail){c.restore();return}
 for(let d of [-1,1]){
  const [u,w]=P(d*17,-35+p.recoil*4,3)
  c.save();c.translate(u,w)
  rect(-2,-6,4,15,'#142234');rect(-1,-5,2,14,p.heat>.72?'#ff5e16':'#a6c5cc')
  if(p.heat>.36)glow(0,0,15,p.jam?'#ff2305':'#ff6606',p.heat)
  if(p.recoil>.25)glow(0,-6,22,p.hot?orange:ice,p.recoil)
  c.restore()
  controlSurface(d,P,p.brake||0,p.aileron||0)
  const [nx,ny]=P(d*18,44,0)
  c.save();c.translate(nx,ny)
  c.scale(max(.47,cos(k*1.03)),1)
  const height=2.1+max(0,-climb)*4.3
  c.fillStyle='#192737';c.beginPath();c.ellipse(0,0,7.3,height+1.6,0,0,tau);c.fill()
  c.fillStyle=p.boost?'#ff7b12':'#1ecbff';c.beginPath();c.ellipse(0,0,5.9,height,0,0,tau);c.fill()
  rect(-4,-height*.35,8,height*.79,'#eeffff')
  c.restore()
  if(p.dash||climb<-.4)glow(...P(58*d,21,3),10,ice,p.dash?.92:clamp(-climb-.4)*.85)
 }
 if(p.hp<=3){sprite('scorch',...P(-17,13,6),21,31,.4);glow(...P(-17,16,6),11,'#ff6530',.7+.3*sin(t*20))}
 if(p.hp<=1)sprite('scorch',...P(18,6,6),14,32,-.2)
 c.restore()
 if(p.web)webArt(x,y,66,t*1.9,true)
 if(p.inv>0||p.dash){
  c.beginPath();c.arc(x,y,52,-1.6,-1.6+tau*clamp(p.inv/.5))
  c.strokeStyle=p.dash?'#d4fff8':'#9dfef3';c.lineWidth=2;c.stroke()
 }
 rect(x-5,y-5,10,10,ink);rect(x-3,y-3,6,6,p.inv>0?paper:mint)
 if((p.heat>.05||p.jam)&&!g.end){
  const j=p.jam>0,u=round(x-28),v=round(y+59)
  rect(u-2,v-2,60,8,'#0a1422e8');rect(u,v,56,4,'#303548')
  rect(u,v,56*p.heat,4,j?red:p.heat>=.8?orange:'#79e4fd')
  rect(u+45,v-2,1,8,paper)
 }
}
