'use strict';
const canvas=document.querySelector('canvas'), c=canvas.getContext('2d',{alpha:false}), input=document.querySelector('#name')
const W=1280,H=800,{sin,cos,PI,abs,min,max,round,hypot,floor,atan2,pow,sqrt}=Math, tau=2*PI
const rand=(a,b)=>a+Math.random()*(b-a), clamp=(n,a=0,b=1)=>max(a,min(n,b)),mix=(a,b,f)=>a+(b-a)*f, smooth=f=>(f=clamp(f),f*f*(3-2*f))
const chance=(p)=>Math.random()<p, pad=(n,l=6)=>String(n).padStart(l,'0'), formatTime=t=>pad(floor(t/60),2)+':'+pad(floor(t%60),2)
const read=(key,d)=>{try{return JSON.parse(localStorage.getItem('cs2.'+key))??d}catch{return d}}
function save(k,v){try{localStorage.setItem('cs2.'+k,JSON.stringify(v));return true}catch{return false}}
const cfg={music:50,sfx:70,shake:1,parallax:1,volume:1,...read('cfg',{})}
let scores=read('scores',[]),state='menu',back='menu',g=null,time=0,keys={},mouse={x:640,y:630},sel=0,buttons=[],lastPointer=0
const mint='#63ffdb',orange='#ff9234',paper='#fff4d9',red='#ff5948',gray='#99b5ca',ink='#071322',violet='#ec83ff',ice='#69efff'
const img={}
function loadImg(key){
 const item=img[key]=new Image()
 item.src='media/'+key+'.png'
 return item.decode()
}
const soundNames=['flight','core','shot','boom','charge','pick','dash','hurt','motor','arc','volley','bolt','victory','heat','grind','nuke','lance','sweep','evade','launch','hatch','threads']
let ac,master,effects,musicBus,track,trackId='',buffers={},lastSfx={}
const bytes={}
function soundLoad(){
 for(const id of soundNames) bytes[id]=fetch('media/'+id+'.mp3').then(r=>r.ok?r.arrayBuffer():null).catch(()=>null)
}
function enableAudio(){
 if(ac){if(ac.state==='suspended')ac.resume();return}
 if(!window.AudioContext)return
 ac=new AudioContext()
 const bus=dest=>{let b=ac.createGain();b.connect(dest);return b}
 const comp=ac.createDynamicsCompressor()
 comp.threshold.value=-12;comp.ratio.value=5;comp.connect(ac.destination)
 master=bus(comp);musicBus=bus(master);effects=bus(master);volumes()
 for(let id of soundNames) bytes[id]?.then(async b=>{
   if(!b)return
   try{buffers[id]=await ac.decodeAudioData(b);if(trackId===id&&!track)music(id)}catch{}
 })
}
function volumes(){
 if(!ac)return
 for(let [bus,n] of [[master,+cfg.volume],[musicBus,cfg.music*.006],[effects,cfg.sfx*.01]]) bus.gain.setTargetAtTime(n,ac.currentTime,.025)
}
function music(id=''){
 trackId=id
 if(!ac||track?.id===id)return
 if(track){track.gain.gain.setTargetAtTime(0,ac.currentTime,.21);track.src.stop(ac.currentTime+1.5);track=null}
 if(!buffers[id])return
 let src=ac.createBufferSource(), gain=ac.createGain()
 gain.gain.value=0;gain.gain.setTargetAtTime(id==='victory'?1.5:1,ac.currentTime,.17)
 src.buffer=buffers[id];src.loop=id!=='victory'
 if(src.loop){src.loopStart=id==='flight'?7:14.5;src.loopEnd=id==='flight'?57:43}
 src.connect(gain);gain.connect(musicBus)
 src.start();track={id,gain,src}
}
function fx(id,v=1,rate=1,x=640){
 if(!ac||!buffers[id]||!cfg.sfx||!cfg.volume)return
 const now=ac.currentTime
 if((lastSfx[id]??-10)>now-(id==='boom'?.07:.025))return
 lastSfx[id]=now
 let src=ac.createBufferSource(),gain=ac.createGain(),pan=ac.createStereoPanner()
 src.buffer=buffers[id];src.playbackRate.value=rate;gain.gain.value=v;pan.pan.value=clamp((x-640)/1000,-.7,.7)
 src.connect(gain);gain.connect(pan);pan.connect(effects);src.start()
}
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(round(x),round(y),round(w),round(h))}
function line(x,y,a,b,w,col){c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function circ(x,y,r,col){if(r<=0)return;c.beginPath();c.arc(x,y,r,0,tau);c.fillStyle=col;c.fill()}
function poly(pts,col){c.beginPath();for(let j=0;j<pts.length;j+=2)c.lineTo(pts[j],pts[j+1]);c.closePath();c.fillStyle=col;c.fill()}
function sprite(id,x,y,w,h,ang=0,sx=1){
 const a=img[id];if(!a)return
 if(h==null)h=w*a.height/a.width
 if(ang||sx!==1){c.save();c.translate(x,y);c.rotate(ang);c.scale(sx,1);c.drawImage(a,-w/2,-h/2,w,h);c.restore()}
 else c.drawImage(a,x-w/2,y-h/2,w,h)
}
const glows={}
function glow(x,y,r,color,v=1){
 if(v<=0||r<=0)return
 let a=glows[color]
 if(!a){a=glows[color]=document.createElement('canvas');a.width=a.height=96
 const k=a.getContext('2d'),u=k.createRadialGradient(48,48,0,48,48,48)
 for(let [p,alpha] of [[0,'ff'],[.25,'88'],[.55,'30'],[1,'00']])u.addColorStop(p,color+alpha)
 k.fillStyle=u;k.fillRect(0,0,96,96)}
 let o=c.globalAlpha;c.globalAlpha=o*clamp(v);c.globalCompositeOperation='lighter'
 c.drawImage(a,x-r,y-r,2*r,2*r);c.globalCompositeOperation='source-over';c.globalAlpha=o
}
