function setupScenery(){
 for(let part of [['fir',742,0,424,558,134],['larch',82,0,492,558,138],['bluff',76,563,527,676,292],['portal',690,734,514,406,178]])tile('ridge',...part)
 tile('station','plant',0,0,941,1672,527)
 planTraffic()
 let seed=5
 const R=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 cloudSprites(R)
 for(let n=0;n<3;n++){
  let a=img['mist'+n]=document.createElement('canvas');a.width=220;a.height=100
  let d=a.getContext('2d')
  for(let i=0;i<170;i++){
   let x=25+R()*170,w=sin((x-25)/170*PI),y=55-w*R()*28+R()*12,r=(.3+R()*.7)*w*28+6
   let f=d.createRadialGradient(x,y,0,x,y,r);f.addColorStop(0,'#efeeecca');f.addColorStop(1,'#c7d7e200')
   d.globalAlpha=.16;d.fillStyle=f;d.fillRect(0,0,220,100)
  }
 }
}
function gorge(t){
 let dx=viewShift(),dy=sin(t*.44)*4
 sprite('gorge',640-dx*.43,400+dy,1320,825)
 waterfall(182-dx*.43,333+dy,243,t,1.27);waterfall(1063-dx*.43,290+dy,213,t+6,.86)
 c.save();c.translate(-dx*.43,dy)
 rect(-20,-20,1320,840,'#06112929')
 c.save();c.beginPath();c.rect(124,0,923,837);c.clip();c.translate(639,685);c.rotate(-.255)
 for(let x=-600;x<601;x+=103){
  let h=420
  poly([x,8,x+13,8,x+16-h*.24,h,x-4-h*.24,h],'#222534')
  line(x,9,x-h*.24,h,3,'#ac7753')
  for(let n=0;n<5;n++)rect(x-n*6,7+n*23,10,3,'#4e4c54')
 }
 for(let i=-650;i<610;i+=19){
   line(i,0,i+9,13,3,'#161c30');line(i+9,13,i+19,0,2,'#303346')
 }
 rect(-665,-2,1345,5,'#161b29');rect(-665,0,1345,2,'#7b625c')
 rect(-665,12,1345,4,'#1b2435')
 const tx=582-t*27
 if(tx>-1150){
 for(let j=1;j<=13;j++){
  const u=tx+54*j
  rect(u-19,-7,57,4,'#101623');rect(u-23,-17,50,12,'#222136')
  rect(u-22,-18,47,10,['#9d5736','#606377','#af7641','#6b453d'][j%4])
  rect(u-22,-18,46,2,'#d0995f');rect(u-22,-17,3,9,'#694535')
  for(let h=0;h<4;h++)rect(u-15+10*h,-16,1,7,'#17192a6b')
 }
 sprite('locomotive',tx,-10,52,24,.23)
 glow(tx-23,-12,16,'#ff9326',1)
 for(let j=0;j<21;j++){
  let s=(t*7+j)%21
  c.globalAlpha=.66*(1-s/21);rect(tx-16+s*3,-16-s*2+sin(s)*3,3+s*.45,3+s*.35,'#c9cbcf')
 }
 }
 c.restore()
 sprite('portal',1061,545,137,109)
 glow(1157,407,13,'#ff3311',.5+.5*cos(t*4))
 glow(1104,564,11,'#ff3311',.5+.5*sin(t*4))
 c.restore()
 radar(1133-dx*.43,464+dy,t,.7)
 sprite('bluff',19-dx*1.65,720,309,400)
 sprite('bluff',1280-dx*1.65,795,456,521,0,-1)
 for(let j=0;j<6;j++)windTree(j%2?1302-j*17-dx*1.7:11+j*19-dx*1.7,659+29*j,1.08+j*.19,t,j,j%3===0)
 if(t>0&&t<9)flock(1327-t*174,537-5*t,t,1.32)
}


// These moving details live in terrain coordinates, before the flight and HUD passes.
function viewShift(){return !cfg.parallax?0:state==='menu'?sin(time*.5)*22:!g?0:(g.p.x-640)/22}
function truck(x,y,a,t,size=1,work=false){
 c.save();c.translate(x,y);c.rotate(a);c.scale(size,size)
 rect(-12,-2,31,12,'#1116279c')
 for(let j of [-9,6])rect(j,-7,4,14,'#171520')
 rect(-15,-6,26,12,'#191a23')
 rect(-14,-5,18,9,work?'#b16b23':'#747074');rect(-14,-5,17,2,work?'#ffc565':'#cebea6')
 for(let j=0;j<4;j++)rect(-13+4*j,-4,1,7,'#403838')
 rect(5,-5,9,10,work?'#e49524':'#b24529');rect(10,-5,3,10,'#202d3f')
 rect(14,-4,2,2,paper);rect(14,3,2,2,paper)
 glow(15,0,9,'#ffb658',.59)
 if(work)glow(8,0,9,orange,.54+.4*sin(11*t))
 c.restore()
}
// All path coordinates refer directly to the original 724 x 2172 map, in pixels. 
// Distances use arc length, so denser knots at a tight bend never slow down a convoy.
const roads={}
function pathThrough(knots){
 const samples=[{x:knots[0][0],y:knots[0][1],d:0}]
 for(let i=0;i<knots.length-1;i++){
   const a=knots[max(0,i-1)],b=knots[i],q=knots[i+1],d=knots[min(knots.length-1,i+2)]
   const size=hypot(q[0]-b[0],q[1]-b[1]),n=Math.ceil(size/2)
   const u=atan2(q[1]-a[1],q[0]-a[0]),v=atan2(d[1]-b[1],d[0]-b[0])
   for(let j=1;j<=n;j++){
     let k=j/n,from=k*(1-k)**2*size,to=-(1-k)*k*k*size
     let x=mix(b[0],q[0],smooth(k))+cos(u)*from+cos(v)*to
     let y=mix(b[1],q[1],smooth(k))+sin(u)*from+sin(v)*to
     let last=samples.at(-1)
     samples.push({x,y,d:last.d+hypot(x-last.x,y-last.y)})
   }
 }
 const length=samples.at(-1).d
 function point(dist){
   dist=clamp(dist,0,length)
   let lo=0,hi=samples.length-1
   while(hi-lo>1){let j=(lo+hi)>>1;if(samples[j].d<=dist)lo=j;else hi=j}
   const a=samples[lo],b=samples[hi],k=(dist-a.d)/(b.d-a.d)
   return [mix(a.x,b.x,k),mix(a.y,b.y,k)]
 }
 function pose(dist,wheelBase=12){
   const [x,y]=point(dist),[u,v]=point(dist-wheelBase*.5),[a,b]=point(dist+wheelBase*.5)
   return [x,y,atan2(b-v,a-u)]
 }
 return {samples,length,point,pose}
}
function planTraffic(){
 const paths={
   runway:[[252,2202],[254,2040],[259,1840],[266,1670],[273,1518],[275,1417],[278,1350],[298,1327],[339,1313],[352,1290]],
   service:[[395,1320],[424,1342],[444,1381],[451,1515],[460,1692],[471,1870],[476,2040],[479,2200]],
   bends:[[354,1304],[353,1263],[348,1236],[333,1200],[319,1171],[318,1155],[326,1141],[354,1126],[401,1109],[422,1097],[431,1081],[428,1067],[418,1055],[384,1020],[339,983],[291,960],[252,937],[238,920],[237,900],[247,885],[269,868],[310,851],[352,834],[394,811],[416,794],[426,777],[426,757],[415,737],[393,719],[358,704],[309,687],[262,666],[235,650],[222,631],[223,614],[232,600],[257,583],[290,570],[319,561]],
   viaduct:[[-33,173],[53,143],[121,120],[209,96],[335,77],[451,60],[580,37],[640,24],[682,6],[715,-19]],
   foothills:[[222,1887],[220,1867],[194,1852],[162,1836],[150,1812],[157,1792],[196,1765],[207,1748],[198,1734],[170,1721],[117,1717],[92,1705],[87,1690],[99,1675],[131,1662],[165,1647],[176,1624],[168,1609],[139,1590],[88,1577],[16,1574],[-28,1574]],
   streets:[[-26,1517],[15,1483],[68,1449],[81,1434],[90,1393],[132,1353],[164,1314],[177,1287],[180,1240],[180,1151],[180,1102],[187,1086],[253,1080],[303,1074],[390,1074],[430,1080],[477,1092],[534,1117],[570,1123],[630,1123],[679,1135],[748,1137]],
   trackLoop:[[600,1352],[634,1352],[671,1352],[682,1356],[688,1369],[684,1382],[671,1388],[635,1388],[601,1388],[589,1381],[585,1369],[590,1357],[600,1352]],
   stadium:[[750,1284],[699,1280],[662,1278],[615,1276],[533,1275],[461,1276],[429,1276],[416,1284],[418,1318],[425,1386],[438,1434],[458,1443],[462,1460],[480,1483],[484,1519],[488,1544],[536,1550],[560,1563],[564,1630],[564,1690],[563,1787]],
   tracks:[[338,1760],[338,1600],[337,1533],[337,1430],[340,1360],[340,1290],[340,1200],[340,1090],[339,1020],[347,821],[350,752],[351,653],[350,593],[338,551],[332,513],[324,493],[318,469],[318,420],[325,390],[348,350],[361,314],[361,239],[360,174],[367,145],[388,126],[431,101],[473,77],[501,51],[522,20]],
   ravine:[[445,132],[466,157],[505,185],[532,226],[568,281],[542,327],[510,360],[480,375],[450,409],[413,432],[370,452],[348,479],[308,498],[283,523],[199,553],[167,582]],
   stream:[[500,211],[481,232],[449,251],[467,279],[471,309],[447,345],[453,375],[476,402],[483,418],[505,453],[531,503],[554,541],[586,572]]
 }
 paths.runway.push(...paths.bends.slice(1))
 delete paths.bends
 for(let [name,nodes] of Object.entries(paths))roads[name]=pathThrough(nodes)
}
function onRoad(path,dist,t,w,service=false){
 if(dist<0||dist>path.length)return
 const [x,y,angle]=path.pose(dist,18*w)
 truck(x,y,angle,t,w,service)
}
function valleyTraffic(t){
 onRoad(roads.runway,(t+.8)*69,t,.78-.21*smooth((t-7)/5),true)
 onRoad(roads.service,(t-1.6)*69,t,.76,true)
 for(let j=0;j<3;j++)onRoad(roads.runway,(t-.42-j*1.58)*67,t,.57,j===2)
 for(let j=0;j<6;j++)onRoad(roads.viaduct,(t-26.1-j*1.48)*69,t,.43)
}
function townTraffic(t){
 for(let j=0;j<3;j++)onRoad(roads.foothills,(t-33-j*1.64)*55,t,.5,j===0)
 c.drawImage(img.town,211,1877,45,33,211,1877,45,33)
 for(let j=0;j<5;j++)onRoad(roads.streets,(t-38-j*1.54)*68,t,.48,j===2)
 onRoad(roads.stadium,(t-47)*51,t,.46)
}
function ripples(path,t,count,width){
 for(let j=0;j<count;j++){
   let f=(j*.61803399+t*.085)%1,[x,y,a]=path.pose(f*path.length)
   c.save();c.translate(x,y);c.rotate(a)
   if((path===roads.stream&&y>421&&y<447)||(path===roads.ravine&&y<224)){c.restore();continue}
   const v=width*sin(j*4.74)
   c.globalAlpha=.48*(.54+.43*sin(t*4.4+j))
   rect(0,v,3+j%7,1.1,'#a1ebff')
   c.restore()
 }
}
function radar(x,y,t,k){
 c.save();c.translate(x,y);c.scale(k,k)
 // Elevation frame and a turning lattice antenna.
 line(-8,26,0,0,4,'#352d35');line(8,26,0,0,4,'#965c37')
 line(-7,18,6,18,2,'#abadb1')
 let h=sin(t*1.72),w=cos(t*1.72)
 c.save();c.scale(w,.94);rect(-26,-6,52,10,'#232a36');rect(-24,-5,49,7,'#7c8799')
 rect(-24,-5,49,2,'#f3dbb6')
 for(let i=-21;i<=22;i+=6)rect(i,-5,2,7,'#36374a')
 c.restore()
 rect(-2,-6,4,10,'#d78436');line(0,0,19*h,-5,2,'#a4aabc');glow(19*h,-5,7,'#ff4728',clamp(sin(t*4.4)))
 c.restore()
}
function windTree(x,y,k,t,seed,cold=false){
 const h=87*k,w=(cold?62:68)*k
 c.save();c.translate(x,y)
 // Anchor the trunk while the wind flexes the crown.
 const wind=.036*sin(2*t+seed*.8)+.019*sin(2.87*t+seed)
 c.rotate(wind)
 sprite(cold?'fir':'larch',0,-h/2,w,h,0,seed%2?1:-1)
 c.restore()
}
function flock(x,y,t,k=1){
 c.save();c.translate(x,y);c.scale(k,k)
 for(let i=-3;i<=3;i++){
  let a=abs(i)*31,b=i*17+2*cos(t*4+i),u=sin(t*10+i*1.6)
  line(a-2,b,a+4,b,3,'#181e2c')
  for(let d of [-1,1]){
    let v=d*(5+4*u)
    line(a,b,a-2,b+v,2,'#192135')
    line(a-2,b+v,a+3,b+1.6*v,1.3,'#101725')
  }
 }
 c.restore()
}
function waterfall(x,y,h,t,k){
 c.save();c.translate(x,y);c.scale(k,1)
 for(let s=0;s<11;s++){
  let xx=sin(s*8)*11
  line(xx*.45,0,xx+9,h,2,'#b3d2ee29')
  let u=(t*(94+7*s)+313*s)%h
  rect(xx*(.45+.55*u/h)+u/h*9,u,2,min(23,h-u),'#dbebfa7e')
 }
 c.globalAlpha=.58+.11*sin(t*4)
 sprite('mist1',8,h-12,166+21*sin(t*1.31),94)
 c.restore()
}
function steam(x,y,t,n,k){
 for(let j=0;j<11;j++){
   let u=(j/11+t*.29+n*.2)%1
   let size=(23+u*61)*k
   c.globalAlpha=(1-u)*.55
   sprite('mist'+j%3,x+u*87+sin(t*3+j)*3,y-u*82,size*1.6,size,sin(t*.9+j)*.31)
 }
 c.globalAlpha=1
}
function rail(t,departure,dir,count){
 const path=roads.tracks
 const lead=(t-departure)*72
 // Paint the couplers first. Each bogie pair follows the centreline at the same spacing.
 let prev
 for(let j=0;j<=count;j++){
   let f=lead-27*j
   if(f<0||f>path.length)continue
   let [x,y,a]=path.pose(dir<0?path.length-f:f,21)
   if(prev)line(x,y,...prev,3.8,'#12182a')
   prev=[x,y]
 }
 for(let j=count;j>=0;j--){
   let f=lead-27*j
   if(f<0||f>path.length)continue
   const [x,y,a]=path.pose(dir<0?path.length-f:f,21)
   c.save();c.translate(x,y);c.rotate(dir<0?a+PI:a)
   const paint=j?['#8e4a36','#707380','#a86337','#374256'][j%4]:'#db6621'
   rect(-11,-5,25,12,'#141622');rect(-12,-4.6,24,9.2,paint)
   rect(-12,-4,23,1.3,'#ecb787');rect(-11,3,23,2,'#382939')
   for(let h=-9;h<9;h+=4)rect(h,-3,1,6,'#312332a8')
   if(!j){rect(5,-4,2,8,ink);rect(10,-2,2,4,paper);glow(14,0,16,'#ffb73c',.97)}
   c.restore()
 }
}
function railYard(t){
 rail(t,45.68,1,8)
 rail(t,63.4,-1,6)
 // Tracks dive below the original overpasses, signal gantries and overhead pipes.
 for(const [x,y,w,h] of [[311,1525,48,18],[318,1215,33,16],[313,1066,52,16],[328,777,33,19],[336,595,29,14]])c.drawImage(img.town,x,y,w,h,x,y,w,h)
 for(let [x,y] of [[353,1467],[324,1110],[348,883],[354,635],[374,287]]){
   const active=((t*1.72+y)%9)<4.5
   rect(x-1,y,2,9,'#171b25');rect(x-2,y-2,4,6,ink)
   glow(x,y,7,active?'#51eab4':'#ff421c',.9)
 }
}
// A rising plume is layered from far to near. Its lower edge stays inside the tower rim.
function vapour(x,y,t,k,seed){
 c.save();c.translate(x,y);c.scale(k,k)
 c.beginPath();c.moveTo(-225,-296);c.lineTo(382,-296);c.lineTo(382,-18);c.lineTo(34,-18)
 c.lineTo(34,0);c.bezierCurveTo(32,27,-32,27,-34,0);c.lineTo(-34,-18);c.lineTo(-225,-18);c.closePath();c.clip()
 c.fillStyle='#e7e8eb';c.globalAlpha=.79;c.beginPath();c.ellipse(0,0,34,22,0,0,tau);c.fill()
 for(let n=0;n<3;n++)for(let j=0;j<14;j++){
   let phase=t*.29+seed*.15+j/14+n*.031
   let u=phase-floor(phase),a=2.4*j+seed*3.1+n*2.7
   let wind=95*u*u+38*u+sin(t*.93+seed+u*5)*13*u
   let X=(n-1)*(12+u*13)+wind+sin(a+t*1.3)*(5+11*u)
   let Y=5-u*151+cos(a+u*4)*(3+u*8)
   let w=41+u*64+7*sin(a)
   c.globalAlpha=(.48+.11*sin(a))*smooth((1-u)/.69)*smooth(u/.086)
   sprite('cloud'+(j+n)%4,X,Y,w,w*.91,a*.8+sin(a+t*1.5)*.24)
 }
 c.restore()
}
function cloudSprites(R){
 for(let f=0;f<4;f++){
   // Small sprites preserve the pixel scale as plumes expand.
   const a=img['cloud'+f]=document.createElement('canvas')
   a.width=a.height=44
   let s=a.getContext('2d')
   const bubbles=[]
   for(let i=0;i<26;i++){
     let angle=R()*tau,r=sqrt(R())*12
     bubbles.push([22+cos(angle)*r,22+sin(angle)*r,5+R()*5])
   }
   for(let [x,y,r] of bubbles.sort((a,b)=>b[1]-a[1])){
     for(let [off,m,col] of [[1,1,'#b3c2d5'],[0,.95,'#d7e2eb'],[-1,.82,'#f1f0eb'],[-2,.56,'#fff6e2']]){
       s.beginPath();s.fillStyle=col;s.arc(round(x+off*.45),round(y+off),round(r*m),0,tau);s.fill()
     }
   }
 }
}
function plant(t){
 c.save();c.translate(-4,436);c.scale(282/941,502/1672)
 c.drawImage(img.plant,0,0,941,1672)
 // Twin cooling towers, service gantry, roof fans and obstruction lights.
 for(const x of [162,208]){
   c.save();c.translate(x,135);c.scale(1,.72);circ(0,0,11,'#1c2435');c.rotate(t*4)
   for(let j=0;j<4;j++){c.rotate(PI/2);rect(0,-2,10,4,'#aaa5a2')}
   c.restore()
 }
 rect(552,135,32,55,'#323038');rect(559,117,25,19,'#37303a')
 let hook=560+66*sin(t*.71),h=168+21*sin(t*1.45)
 rect(hook-10,115,20,31,'#63351a');rect(hook-8,116,16,24,'#f8ab32')
 line(hook,138,hook,h,4,'#131e27');rect(hook-6,h,13,9,'#ffa42d');rect(hook,h+9,4,8,'#ffc156')
 for(let x of [140,358,582,796]){
   glow(x,355,20,'#ff4726',.1+.83*smooth(sin(t*3.3)))
 }
 glow(229,910,22,'#ff6717',.18+.8*smooth(sin(t*3.3+1)))
 for(let j=0;j<5;j++)glow(506+84*j,1210,63,'#ffad40',.15+.14*sin(t*1.6+j))
 c.restore()
 vapour(70.4,550.6,t+.6,1,1)
 vapour(202.5,550.6,t,1,5)
}
function crane(x,y,t){
 // The lattice booms are already on the terrain. Animate only the cable and grab.
 const h=21+14*sin(.94*t),u=x+sin(t*1.67)*2
 line(x,y,u,y+h,1.3,'#17182a')
 rect(u-2,y+h,5,4,'#c78135')
 rect(u-2,y+h,3,1,'#f4ae57')
 line(u,y+h+3,u+1,y+h+6,1.6,ink)
 glow(x,y,5,'#ff4322',.37+.35*sin(t*4.4))
}
function foreground(t,y){
 let dx=viewShift()
 let fade=1-smooth((y-1930)/155)+smooth((y-3960)/130)
 if(!fade)return
 for(let n=0;n<34;n++){
  let h=n*243+y*1.97-7370
  if(h<-54||h>1046)continue
  let d=n%2
  for(let i=0;i<5;i++){
   let f=(n*31+i*11)%21
   c.globalAlpha=.89*fade
   windTree((d?1288:-8)+(d?-1:1)*(41*sin(n*763)+f*1.2)-dx*1.55,h+37*i,1.04+f*.036,t,n+i,y>3960&&i%2===0)
  }
  c.globalAlpha=1
 }
}
function stadium(t){
 // Runners stay on their own lanes around the school athletics field.
 for(let j=0;j<4;j++){
   const lap=roads.trackLoop
   const [u,v,a]=lap.pose(((t*(.092+j*.0024)+j*.17)%1)*lap.length)
   const lane=(j-1.5)*2,x=u-sin(a)*lane,y=v+cos(a)*lane
   const step=sin(t*16+j)*1.3
   rect(x+1,y+1,3,4,'#1c1d259c')
   line(x+step,y+1,x-step,y-1,1.3,ink)
   rect(x-1,y-1,2.4,2.4,['#fde597','#78bede','#ffd2ae','#ef8547'][j])
 }
}
function corridor(key,ratio,t) {
 const a=img[key],sw=a.width,sh=sw*5/8
 let y=(a.height-sh)*(1-clamp(ratio)),s=1352/sw,dx=viewShift()
 let moveX=round(-36-dx),moveY=round(-20-y*s)
 c.drawImage(a,moveX,moveY,1352,round(s*a.height))
 c.save();c.translate(moveX,moveY);c.scale(s,round(s*a.height)/a.height)
 if(key==='valley'){
  for(let j=0;j<12;j++){
    let h=2145-j*73
    for(let i of [-1,1])glow(362+i*(101-j*2.9),h,11,'#ffb450',.31+.51*smooth(sin(t*4+j)))
  }
  glow(111,1315,7,'#ff4a26',smooth(cos(t*4.1)))
  for(let x of [235,508])glow(x,1392,13,'#fff0ad',.48+.33*sin(t*3.1+x))
  valleyTraffic(t)
  ripples(roads.ravine,t,62,7)
  // Leaves and branches in front of the road hide the end of the forest route.
  for(let [x,v,k] of [[56,374,.67],[637,405,.73],[594,586,.53],[58,980,.48],[306,931,.55],[221,1239,.71],[71,770,.77],[639,987,.65],[36,1392,.64],[588,1401,.52],[338,584,.74],[316,575,.48],[202,106,.47],[247,685,.48]])windTree(x,v,k,t,v)
 }else{
  ripples(roads.stream,t,49,9)
  railYard(t)
  townTraffic(t)
  for(let [px,py] of [[592,631],[621,649]])steam(px,py,t,px,.8)
  for(let [px,py] of [[575,411],[514,503],[581,558]])crane(px,py,t+px)
  if(y<945&&y+sh>350)plant(t)
  glow(480,797,44,'#ff6308',.52+.32*sin(t*5))
  for(let j=0;j<5;j++)glow(472+j*17,959,13,'#ff932d',.5+.45*sin(t*5+j))
  if(y<1420&&y+sh>1336)stadium(t)
  for(let [x,v,k] of [[241,939,.43],[129,937,.46],[54,938,.41]])windTree(x,v,k,t,v)
 }
 c.restore()
 // Contrast is graded for the ground only. Moving targets and vapour trails stay bright.
 rect(-30,-30,W+60,H+60,key==='valley'?'#02142b68':'#08162c83')
 foreground(t,progressForWorld(key,ratio))
 if(key==='valley'&&t>13&&t<24)flock(1370-(t-13)*151,184+(t-13)*34,t)
 if(key==='town'&&t>62)flock(1433-(t-62)*194,528-(t-62)*21,t)
}
function progressForWorld(key,ratio){return (ratio+(key==='valley'?0:1))*2172}
function landscape(t,progress,menu=false){
 if(progress<35.5)corridor('valley',progress/36,t)
 else if(progress<75)corridor('town',(progress-35)/40,t)
 else gorge(menu?t:t-PASS)
 for(let j=0;j<14;j++){
  let x=(2017+j*359+t*(10+j%4*3))%1900-300-viewShift()*(1.4+j%3)
  let y=((j*169+min(progress,78)*(67+j%5*11)+t*(2+j%3))%1120)-165
  if(!menu&&g.kick>0){x+=g.kick*(x-640)*.31;y+=g.kick*(y-400)*.27}
  c.globalAlpha=(.15+j%4*.072)*(.75+sin(j+t*.52)*.25)
  sprite('mist'+j%3,x,y,330+j%4*70,null,-.12)
 }
 c.globalAlpha=1
 if(!menu)for(let at of [35.5,75]){
  let f=progress-at
  if(abs(f)<2.78){
   let n=1-smooth(abs(f)/2.78)
   c.globalAlpha=n
   rect(-20,-20,W+40,H+40,'#536a83')
   for(let j=0;j<6;j++){
     c.globalAlpha=n*.67
     sprite('mist'+j%3,240+(j%3)*400,120+floor(j/3)*415+f*314,1280,790,.11*j)
   }
   c.globalAlpha=1
  }
 }
 for(let j=0;j<80;j++){
   let y=(j*331+t*(85+j%6*41))%870-35
   let x=(j*221+sin(j+t*.73)*38+2020-t*22)%1460-90
   rect(x,y,1+j%2,3+j%3,progress>57?'#fffbd897':'#ffb15691')
 }
}
