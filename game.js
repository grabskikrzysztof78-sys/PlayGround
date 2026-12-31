const canvas=document.getElementById('gameCanvas'),ctx=canvas.getContext('2d');
const ui={passengers:document.getElementById('passengers'),distance:document.getElementById('distance'),speed:document.getElementById('speed'),start:document.getElementById('startScreen'),over:document.getElementById('gameOver'),endTitle:document.getElementById('endTitle'),endText:document.getElementById('endText'),status:document.getElementById('statusText'),dot:document.getElementById('statusDot'),pause:document.getElementById('pauseBadge')};
let W=0,H=0,dpr=1,running=false,paused=false,last=0,time=0,distance=0,passengers=0,lane=1,sway=0,obstacles=[],items=[],particles=[],scoreFlash=0;
const lanes=[.28,.5,.72],cities=['WARSAW','RADOM','KIELCE','CRACOW'];
function resize(){const r=canvas.getBoundingCanvasRect?.();const box=canvas.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,2);W=box.width;H=box.height;canvas.width=W*dpr;canvas.height=H*dpr;ctx.setTransform(dpr,0,0,dpr,0,0)}
window.addEventListener('resize',resize);
function reset(){resize();running=true;paused=false;time=0;distance=0;passengers=0;lane=1;sway=0;obstacles=[];items=[];particles=[];ui.start.classList.add('hidden');ui.over.classList.add('hidden');ui.pause.classList.add('hidden');updateUI();last=performance.now();requestAnimationFrame(loop)}
function move(d){if(!running||paused)return;lane=Math.max(0,Math.min(2,lane+d));sway=d}
window.addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='a')move(-1);if(e.key==='ArrowRight'||e.key==='d')move(1);if(e.key===' '){e.preventEvent?.();togglePause()}});
document.getElementById('leftBtn').addEventListener('pointerdown',()=>move(-1));document.getElementById('rightBtn').addEventListener('pointerdown',()=>move(1));
document.getElementById('startBtn').addEventListener('click',reset);document.getElementById('restartBtn').addEventListener('click',reset);
function togglePause(){if(!running)return;paused=!paused;ui.pause.classList.toggle('hidden',!paused);if(!paused){last=performance.now();requestAnimationFrame(loop)}}
document.addEventListener('visibilitychange',()=>{if(document.hidden&&running&&!paused)togglePause()});
function updateUI(){ui.passengers.textContent=passengers;ui.distance.textContent=Math.floor(distance)+' km';ui.speed.textContent=Math.floor(120+distance*.18)}
function spawn(){const r=Math.random();if(r<.42){const l=Math.floor(Math.random()*3);obstacles.push({lane:l,y:-90,type:Math.random()<.5?'barrier':'cone'})}else if(r<.82){items.push({lane:Math.floor(Math.random()*3),y:-70})}else if(r<1){for(let i=0;i<3;i++)items.push({lane:i,y:-70-i*90})}}
function burst(x,y,color){for(let i=0;i<12;i++)particles.push({x,y,vx:(Math.random()-0.5)*180,vy:(Math.random()-0.5)*180,a:1,c:color})}
function end(won){running=false;ui.over.classList.remove('hidden');ui.endTitle.textContent=won?'KRAKÓW ARRIVAL':'JOURNEY INTERRUPTED';ui.endText.innerHTML=`Passengers <b>${passengers}</b><br>Distance <b>${Math.floor(distance)} km</b>`}
function loop(now){if(!running)return;if(paused)return;const dt=Math.min((now-last)/1000,.035);last=now;time+=dt;distance+=dt*3.4;updateUI();if(time>distance/45&&Math.random()<dt*1.7)spawn(); // timing
const trainY=H*.78,roadSpeed=260+distance*.25;
for(const o of obstacles)o.y+=roadSpeed*dt;
for(const i of items)i.y+=roadSpeed*dt;
for(const p of particles){p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=80*dt;p.a-=dt*1.8}
particles=particles.filter(p=>p.a>0);obstacles=obstacles.filter(o=>o.y<H+100);items=items.filter(i=>i.y<H+100);
const tx=W*lanes[lane];
for(let i=obstacles.length-1;i>=0;i--){const o=obstacles[i];if(Math.abs(o.y-trainY)<50&&o.lane===lane){end(false);break}}
for(let i=items.length-1;i>=0;i--){const it=items[i];if(Math.abs(it.y-trainY)<55&&it.lane===lane){passengers+=1;burst(W*lanes[it.lane],it.y,'#f0d36b');items.splice(i,1)}}
scoreFlash=Math.max(0,scoreFlash-dt);draw(trainY,tx,roadSpeed);if(running){if(distance>=300)end(true);else requestAnimationFrame(loop)}}
function draw(trainY,tx,roadSpeed){ctx.clearRect(0,0,W,H);const horizon=H*.18;const sky=ctx.createLinearGradient(0,0,0,horizon);sky.addColorStop(0,'#8ec4c4');sky.addColorStop(1,'#d9cfa5');ctx.fillStyle=sky;ctx.fillRect(0,0,W,horizon); // distant landscape
ctx.fillStyle='#79865e';ctx.beginPath();ctx.moveTo(0,horizon);for(let x=0;x<=W;x+=60){ctx.lineTo(x,horizon-22-Math.sin(x*.013+time*.1)*12)}ctx.lineTo(W,horizon);ctx.fill();
// tracks with perspective
ctx.fillStyle='#87966f';ctx.fillRect(0,horizon,W,H-horizon);ctx.fillStyle='#b09d78';ctx.beginPath();ctx.moveTo(W*.38,horizon);ctx.lineTo(W*.62,horizon);ctx.lineTo(W*1.08,H);ctx.lineTo(W*-0.08,H);ctx.fill();
const van=H*.72;
ctx.strokeStyle='#4d4b40';ctx.lineCap='round';for(let k=0;k<4;k++){const y=horizon+(k*H*.18+(time*roadSpeed*.08)%H*.18);if(y>horizon){ctx.globalAlpha=Math.max(.2,1-y/H);ctx.lineWidth=2+(y/H)*6;ctx.beginPath();ctx.moveTo(W*.43-(y-horizon)*.01,y);ctx.lineTo(W*.57+(y-horizon)*.01,y);ctx.stroke()}}ctx.globalAlpha=1;
ctx.strokeStyle='#d9cfb1';ctx.lineWidth=5;for(let l=0;l<3;l++){const x1=W*(lanes[l]);ctx.beginPath();ctx.moveTo(W*.5+(x1-W*.5)*.05,horizon);ctx.lineTo(x1,H);ctx.stroke()} 
ctx.lineWidth=2;ctx.strokeStyle='#5d5c50';for(let y=horizon;y<H;y+=48+(y-horizon)*.09){const q=(y-horizon)/(H-horizon);ctx.beginPath();ctx.moveTo(W*.5-(W*.32)*(q),y);ctx.lineTo(W*.5+(W*.32)*(q),y);ctx.stroke()}
// overhead signs
ctx.fillStyle='#45483e';ctx.fillRect(W*.12,horizon+45,3,90);ctx.fillRect(W*.88,horizon+45,3,90);ctx.fillStyle='#e9e4c8';ctx.fillRect(W*.12-28,horizon+35,60,18);ctx.fillStyle='#333';ctx.font='10px sans-serif';ctx.fillText('KRAKÓW',W*.12-25,horizon+48);
// objects
for(const o of obstacles){const x=W*lanes[o.lane];ctx.save();ctx.translate(x,o.y);ctx.fillStyle='#e8e2ce';ctx.fillRect(-28,-12,56,24);ctx.fillStyle='#d52b32';for(let i=-20;i<24;i+=16){ctx.fillRect(i,-12,8,24)}ctx.fillStyle='#333';ctx.fillRect(-34,10,68,5);ctx.restore()}
for(const it of items){const x=W*lanes[it.lane];ctx.save();ctx.translate(x,it.y);ctx.rotate(time*2);ctx.fillStyle='#f1d06a';ctx.beginPath();ctx.arc(0,0,17,0,Math.PI*2);ctx.fill();ctx.rotate(-time*2);ctx.fillStyle='#9d7d28';ctx.font='800 14px sans-serif';ctx.textAlign='center';ctx.fillText('P',0,5);ctx.restore()}
// train
ctx.save();ctx.translate(tx,trainY);ctx.fillStyle='rgba(0,0,0,.25)';ctx.beginPath();ctx.ellipse(0,43,62,12,0,0,Math.PI*2);ctx.fill();ctx.fillStyle='#ece9d8';ctx.roundRect(-48,-70,96,115,12);ctx.fill();ctx.fillStyle='#cf3037';ctx.fillRect(-48,-70,96,18);ctx.fillRect(-48,35,96,10);ctx.fillStyle='#253c42';ctx.roundRect(-34,-38,68,43,5);ctx.fill();ctx.fillStyle='#82a4a1';ctx.globalAlpha=.8;ctx.fillRect(-27,-31,24,28);ctx.fillRect(3,-31,24,28);ctx.globalAlpha=1;ctx.fillStyle='#f1cf58';ctx.beginPath();ctx.arc(-28,18,8,0,Math.PI*2);ctx.arc(28,18,8,0,Math.PI*2);ctx.fill();ctx.restore();
for(const p of particles){ctx.globalAlpha=p.a;ctx.fillStyle=p.c;ctx.beginPath();ctx.arc(p.x,p.y,4,0,Math.PI*2);ctx.fill()}ctx.globalAlpha=1;
}
resize();draw(H*.78,W*.5,260); 
