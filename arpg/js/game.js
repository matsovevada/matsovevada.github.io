(()=>{
const $=id=>document.getElementById(id);
const cv=$('c'),ctx=cv.getContext('2d');
let W=0,H=0;
function rs(){W=cv.width=innerWidth;H=cv.height=innerHeight}
addEventListener('resize',rs);rs();
const R=(a,b)=>a+Math.random()*(b-a),RI=(a,b)=>Math.floor(R(a,b+1)),pick=a=>a[Math.floor(Math.random()*a.length)];
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const hash=(i,j)=>{const n=Math.sin(i*127.1+j*311.7)*43758.5453;return n-Math.floor(n)};
const angDiff=(a,b)=>((a-b+Math.PI*3)%(Math.PI*2))-Math.PI;

/* ---------- items ---------- */
const SLOTS=['weapon','armor','ring','amulet'];
const ICON={weapon:'⚔',armor:'▣',ring:'◎',amulet:'✦'};
const RC=['#c8c8c8','#6f8fff','#ffd24a'];
const RN=['Normal','Magic','Rare'];
const AFF={
  add:{r:[2,4],t:v=>`+${v} added damage`,s:['weapon','ring']},
  inc:{r:[8,16],t:v=>`${v}% increased damage`,s:['weapon','amulet']},
  crit:{r:[3,6],t:v=>`+${v}% crit chance`,s:['weapon','ring']},
  cm:{r:[10,20],t:v=>`+${v}% crit multiplier`,s:['weapon','amulet']},
  as:{r:[5,10],t:v=>`${v}% attack & cast speed`,s:['weapon','ring']},
  fire:{r:[12,24],t:v=>`${v}% fireball damage`,s:['weapon','ring','amulet']},
  life:{r:[12,24],t:v=>`+${v} maximum life`,s:['armor','ring','amulet']},
  mana:{r:[8,16],t:v=>`+${v} maximum mana`,s:['armor','ring','amulet']},
  armor:{r:[8,16],t:v=>`+${v} armor`,s:['armor']},
  regen:{r:[.8,1.6],t:v=>`+${v} life regen per second`,s:['armor','amulet']},
  spd:{r:[4,8],t:v=>`${v}% movement speed`,s:['armor','amulet']}
};
const BASES={weapon:['Sword','Axe','Blade','Mace'],armor:['Vest','Plate','Robe','Jerkin'],ring:['Ring'],amulet:['Amulet']};
const PRE=['Doom','Grim','Storm','Ash','Raven','Blood','Gloom','Soul','Cinder','Wraith'];
const SUF=['bite','song','edge','guard','coil','heart','grasp','mark','fang','veil'];
const ADJ=['Sturdy','Keen','Vital','Swift','Ashen','Runed'];
let uid=1;
function genItem(ilvl,bonus,forceSlot){
  const slot=forceSlot||pick(['weapon','weapon','weapon','armor','armor','armor','ring','ring','amulet','amulet']);
  let rar=0;const r=Math.random(),pr=.06+bonus*.13;
  if(r<pr)rar=2;else if(r<pr+.3)rar=1;
  if((slot==='ring'||slot==='amulet')&&rar===0)rar=1;
  const base=pick(BASES[slot]);
  const it={id:uid++,slot,rar,ilvl,base,aff:[]};
  const sc=1+(ilvl-1)*.22;
  if(slot==='weapon'){const b=5+ilvl*2.5;it.min=Math.round(b*.8);it.max=Math.round(b*1.2)}
  if(slot==='armor')it.armor=Math.round(8+ilvl*5);
  const n=rar===0?0:rar===1?RI(1,2):RI(3,5);
  const pool=Object.keys(AFF).filter(k=>AFF[k].s.includes(slot));
  while(it.aff.length<n&&pool.length){
    const k=pool.splice(RI(0,pool.length-1),1)[0],[a,b]=AFF[k].r;
    let v=R(a,b)*sc;v=k==='regen'?Math.round(v*10)/10:Math.round(v);
    it.aff.push({k,v:Math.max(v,k==='regen'?.5:1)});
  }
  it.name=rar===0?base:rar===1?pick(ADJ)+' '+base:pick(PRE)+' '+pick(SUF);
  return it;
}
function tipHTML(it){
  let h=`<b style="color:${RC[it.rar]}">${it.name}</b><div class="dim">${RN[it.rar]} ${it.base} · item level ${it.ilvl}</div>`;
  if(it.slot==='weapon')h+=`<div>Damage ${it.min}–${it.max}</div>`;
  if(it.armor)h+=`<div>Armor ${it.armor}</div>`;
  for(const a of it.aff)h+=`<div class="aff">${AFF[a.k].t(a.v)}</div>`;
  return h;
}

/* ---------- passives ---------- */
const NODES=[
  {id:'m1',b:0,n:'Brute Force',d:'+8% damage',e:{inc:8}},
  {id:'m2',b:0,n:'Sharpened',d:'+4 added damage',e:{add:4},r:'m1'},
  {id:'m3',b:0,n:'Deadly Aim',d:'+6% crit chance',e:{crit:6},r:'m2'},
  {id:'m4',b:0,n:'Executioner',d:'+25% damage, +30% crit multiplier',e:{inc:25,cm:30},r:'m3'},
  {id:'v1',b:1,n:'Thick Skin',d:'+30 life',e:{life:30}},
  {id:'v2',b:1,n:'Second Wind',d:'+2 life regen per second',e:{regen:2},r:'v1'},
  {id:'v3',b:1,n:'Plated',d:'+25 armor',e:{armor:25},r:'v2'},
  {id:'v4',b:1,n:'Unbroken',d:'+80 life, +10% movement speed',e:{life:80,spd:10},r:'v3'},
  {id:'s1',b:2,n:'Warm Hands',d:'+20% fireball damage',e:{fire:20}},
  {id:'s2',b:2,n:'Deep Well',d:'+25 mana',e:{mana:25},r:'s1'},
  {id:'s3',b:2,n:'Quick Cast',d:'+12% attack & cast speed',e:{as:12},r:'s2'},
  {id:'s4',b:2,n:'Pyromancer',d:'+60% fireball damage, +20 mana',e:{fire:60,mana:20},r:'s3'}
];
const NB={};NODES.forEach(n=>NB[n.id]=n);
const BR=['Might','Vitality','Sorcery'];

/* ---------- state ---------- */
const equip={weapon:null,armor:null,ring:null,amulet:null};
let bag=[],passives=new Set();
const P={x:0,y:0,r:12,hp:100,mana:50,face:0,lvl:1,xp:0,pts:0,inv:0,dash:0,dvx:0,dvy:0,slashT:0,slashA:0,hurt:0,
  cd:{slash:0,fire:0,dash:0},flask:3,flaskKills:0};
let S={};
let enemies=[],projs=[],eprojs=[],drops=[],parts=[],floats=[];
let zone=1,zoneKills=0,kills=0,time=0,spawnT=1,dead=false,panel=null,shake=0,banner=null,noMana=0,hintT=25;
const cam={x:0,y:0};
const keys={},mouse={x:0,y:0,down:false,rdown:false};
const xpNeed=l=>Math.round(40*Math.pow(l,1.6));

function calcStats(){
  const s={add:0,inc:0,crit:5,cm:150,as:0,fire:0,life:100+(P.lvl-1)*12,mana:50+(P.lvl-1)*4,armor:0,regen:1,spd:0,wmin:3,wmax:5};
  const w=equip.weapon;if(w){s.wmin=w.min;s.wmax=w.max}
  for(const sl of SLOTS){const it=equip[sl];if(!it)continue;if(it.armor)s.armor+=it.armor;for(const a of it.aff)s[a.k]+=a.v}
  for(const id of passives){const n=NB[id];for(const k in n.e)s[k]+=n.e[k]}
  s.spd=Math.min(s.spd,60);
  S=s;P.hp=Math.min(P.hp,S.life);P.mana=Math.min(P.mana,S.mana);
}

/* ---------- save ---------- */
const KEY='embergrave_v1';
function save(){try{localStorage.setItem(KEY,JSON.stringify({lvl:P.lvl,xp:P.xp,pts:P.pts,zone,passives:[...passives],equip,bag}))}catch(e){}}
function load(){
  try{
    const d=JSON.parse(localStorage.getItem(KEY)||'null');if(!d)return false;
    P.lvl=d.lvl|0||1;P.xp=d.xp||0;P.pts=d.pts|0;zone=d.zone|0||1;
    passives=new Set((d.passives||[]).filter(id=>NB[id]));
    for(const s of SLOTS)equip[s]=d.equip&&d.equip[s]||null;
    bag=Array.isArray(d.bag)?d.bag.slice(0,24):[];
    uid=1+Math.max(0,...bag.map(i=>i.id||0),...SLOTS.map(s=>equip[s]?equip[s].id:0));
    return true;
  }catch(e){return false}
}
if(!load()){equip.weapon={id:uid++,slot:'weapon',rar:0,ilvl:1,base:'Sword',name:'Rusty Sword',aff:[],min:6,max:9}}
calcStats();P.hp=S.life;P.mana=S.mana;

/* ---------- enemies ---------- */
const ET={
  zombie:{n:'Zombie',hp:28,spd:52,dmg:7,r:13,col:'#7a9a5a',xp:6},
  archer:{n:'Bone Archer',hp:16,spd:68,dmg:6,r:11,col:'#d6d0b0',xp:7,ranged:true},
  brute:{n:'Brute',hp:80,spd:42,dmg:15,r:19,col:'#a2604c',xp:16}
};
const RN1=['Grak','Mor','Vex','Zul','Hask','Brum'],RN2=['the Rotten','the Cruel','the Hungry','Bonegnaw','the Unkind'];
function spawnEnemy(x,y){
  const t=zone>=2?pick(['zombie','zombie','zombie','archer','archer','brute']):pick(['zombie','zombie','zombie','archer']);
  const d=ET[t],rr=Math.random(),rar=rr<.04?2:rr<.19?1:0;
  const hs=1+.28*(zone-1),ds=1+.18*(zone-1),hm=[1,2.2,4.5][rar];
  const e={t,d,x,y,rar,r:d.r*(rar===2?1.25:1),hp:d.hp*hs*hm,spd:d.spd*(rar?1.05:1),dmg:d.dmg*ds*[1,1.2,1.5][rar],
    atk:R(0,1),shoot:R(.5,2),flash:0,vx:0,vy:0,xp:d.xp*(1+.15*(zone-1))*[1,2.2,5][rar],
    name:rar===2?pick(RN1)+' '+pick(RN2):d.n,str:R(-1,1)};
  e.max=e.hp;enemies.push(e);
}
function spawnPack(){
  const a=R(0,Math.PI*2),dist=R(650,800),cx=P.x+Math.cos(a)*dist,cy=P.y+Math.sin(a)*dist,n=RI(3,6);
  for(let i=0;i<n;i++)spawnEnemy(cx+R(-60,60),cy+R(-60,60));
}

/* ---------- combat ---------- */
function hitDmg(base,extra){
  let d=base*(1+(S.inc+extra)/100),c=false;
  if(Math.random()*100<S.crit){d*=S.cm/100;c=true}
  return [Math.max(1,Math.round(d)),c];
}
function addFloat(x,y,txt,col,sz){floats.push({x,y,txt,col,sz:sz||14,life:.9,max:.9})}
function burst(x,y,col,n,sp){for(let i=0;i<n;i++){const a=R(0,6.28),v=R(.3,1)*sp;parts.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:R(.25,.6),max:.6,col,sz:R(1.5,3.5)})}}
function damageEnemy(e,dm,kx,ky){
  if(e.hp<=0)return;
  e.hp-=dm[0];e.flash=.1;e.vx+=kx;e.vy+=ky;
  addFloat(e.x,e.y-e.r-6,dm[1]?dm[0]+'!':''+dm[0],dm[1]?'#ffd24a':'#fff',dm[1]?20:14);
  burst(e.x,e.y,'#c04040',4,120);
  if(e.hp<=0)killEnemy(e);
}
function killEnemy(e){
  kills++;zoneKills++;P.flaskKills++;
  if(P.flaskKills>=6){P.flaskKills=0;if(P.flask<3)P.flask++}
  burst(e.x,e.y,e.rar===2?'#ffd24a':e.rar===1?'#6f8fff':'#a04040',e.rar?24:12,200);
  gainXP(e.xp);
  let n=Math.random()<[.14,.6,1][e.rar]?1:0;
  if(e.rar===2)n=RI(2,3);
  for(let i=0;i<n;i++)drops.push({x:e.x+R(-18,18),y:e.y+R(-18,18),it:genItem(zone,e.rar),t:0});
  if(zoneKills>=35){zone++;zoneKills=0;banner={txt:'Zone level '+zone,sub:'The monsters grow stronger',t:3};save()}
}
function gainXP(x){
  P.xp+=x;
  while(P.xp>=xpNeed(P.lvl)){
    P.xp-=xpNeed(P.lvl);P.lvl++;P.pts++;calcStats();P.hp=S.life;P.mana=S.mana;
    banner={txt:'Level '+P.lvl,sub:'You gained a passive point (P)',t:3};burst(P.x,P.y,'#ffd878',30,260);save();
  }
}
function hurtPlayer(d){
  if(P.inv>0||dead)return;
  const red=Math.min(.75,S.armor/(S.armor+25+8*zone));
  d=Math.max(1,Math.round(d*(1-red)));
  P.hp-=d;P.inv=.3;P.hurt=.15;shake=Math.max(shake,5);
  addFloat(P.x,P.y-24,'-'+d,'#ff6060',16);burst(P.x,P.y,'#ff4040',6,140);
  if(P.hp<=0){P.hp=0;dead=true;$('dead').classList.remove('hidden');save()}
}
function slash(){
  if(P.cd.slash>0)return;
  P.cd.slash=.5/(1+S.as/100);P.slashT=.16;P.slashA=P.face;
  for(const e of enemies){
    const dx=e.x-P.x,dy=e.y-P.y,d=Math.hypot(dx,dy);
    if(d<80+e.r&&(Math.abs(angDiff(Math.atan2(dy,dx),P.face))<1.0||d<e.r+22)){
      damageEnemy(e,hitDmg(R(S.wmin,S.wmax)+S.add,0),dx/d*160,dy/d*160);
    }
  }
}
function fireball(){
  if(P.cd.fire>0)return;
  if(P.mana<12){noMana=.5;return}
  P.mana-=12;P.cd.fire=.55/(1+S.as/100);
  projs.push({x:P.x,y:P.y,vx:Math.cos(P.face)*520,vy:Math.sin(P.face)*520,life:1.3,base:8+P.lvl*3+S.add*.6});
}
function explode(x,y,base){
  burst(x,y,'#ff8030',26,300);shake=Math.max(shake,3);
  parts.push({x,y,vx:0,vy:0,life:.2,max:.2,col:'#ff9040',sz:55,ring:true});
  for(const e of enemies){
    const d=Math.hypot(e.x-x,e.y-y);
    if(d<58+e.r)damageEnemy(e,hitDmg(base,S.fire),(e.x-x)/(d||1)*200,(e.y-y)/(d||1)*200);
  }
}
function dash(mx,my){
  if(P.cd.dash>0)return;
  P.cd.dash=.9;P.dash=.16;P.inv=.22;
  let l=Math.hypot(mx,my);
  if(!l){mx=Math.cos(P.face);my=Math.sin(P.face);l=1}
  P.dvx=mx/l*875;P.dvy=my/l*875;
}
function flask(){
  if(P.flask<=0||P.hp>=S.life||dead)return;
  P.flask--;const h=Math.round(S.life*.5);P.hp=Math.min(S.life,P.hp+h);
  addFloat(P.x,P.y-24,'+'+h,'#60ff80',16);burst(P.x,P.y,'#60ff80',14,120);
}

/* ---------- update ---------- */
function update(dt){
  time+=dt;hintT-=dt;
  let mx=0,my=0;
  if(keys.w||keys.arrowup)my--;if(keys.s||keys.arrowdown)my++;
  if(keys.a||keys.arrowleft)mx--;if(keys.d||keys.arrowright)mx++;
  const ax=mouse.x-W/2+cam.x,ay=mouse.y-H/2+cam.y;
  P.face=Math.atan2(ay-P.y,ax-P.x);
  for(const k in P.cd)P.cd[k]=Math.max(0,P.cd[k]-dt);
  P.inv=Math.max(0,P.inv-dt);P.slashT=Math.max(0,P.slashT-dt);P.hurt=Math.max(0,P.hurt-dt);noMana=Math.max(0,noMana-dt);
  if(P.dash>0){P.dash-=dt;P.x+=P.dvx*dt;P.y+=P.dvy*dt;parts.push({x:P.x,y:P.y,vx:0,vy:0,life:.25,max:.25,col:'#8ab4ff',sz:9})}
  else{const l=Math.hypot(mx,my);if(l){const sp=170*(1+S.spd/100)/l;P.x+=mx*sp*dt;P.y+=my*sp*dt}}
  P.hp=Math.min(S.life,P.hp+S.regen*dt);P.mana=Math.min(S.mana,P.mana+(6+S.mana*.04)*dt);
  if(mouse.down)slash();if(mouse.rdown)fireball();
  if(keys.pend){keys.pend=false;dash(mx,my)}

  // spawning
  spawnT-=dt;const target=Math.min(40,10+zone*2);
  if(spawnT<=0&&enemies.length<target){spawnPack();spawnT=1.4}

  // enemies
  for(const e of enemies){
    const dx=P.x-e.x,dy=P.y-e.y,d=Math.hypot(dx,dy)||1,ux=dx/d,uy=dy/d;
    let sx=0,sy=0;
    if(e.d.ranged){
      if(d>250){sx=ux;sy=uy}else if(d<170){sx=-ux;sy=-uy}else{sx=-uy*e.str;sy=ux*e.str}
      e.shoot-=dt;
      if(e.shoot<=0&&d<430){e.shoot=R(1.6,2.4);const a=Math.atan2(dy,dx);eprojs.push({x:e.x,y:e.y,vx:Math.cos(a)*260,vy:Math.sin(a)*260,life:1.8,dmg:e.dmg})}
    }else{sx=ux;sy=uy}
    e.x+=(sx*e.spd+e.vx)*dt;e.y+=(sy*e.spd+e.vy)*dt;
    e.vx*=Math.pow(.02,dt);e.vy*=Math.pow(.02,dt);e.flash=Math.max(0,e.flash-dt);e.atk-=dt;
    if(!e.d.ranged&&d<e.r+P.r+6&&e.atk<=0){e.atk=1;hurtPlayer(e.dmg)}
  }
  for(let i=0;i<enemies.length;i++)for(let j=i+1;j<enemies.length;j++){
    const a=enemies[i],b=enemies[j],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),m=a.r+b.r-2;
    if(d<m&&d>.01){const p=(m-d)/2/d;a.x-=dx*p;a.y-=dy*p;b.x+=dx*p;b.y+=dy*p}
  }
  enemies=enemies.filter(e=>e.hp>0&&Math.hypot(e.x-P.x,e.y-P.y)<1500);

  // projectiles
  for(const p of projs){
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;
    parts.push({x:p.x,y:p.y,vx:R(-20,20),vy:R(-20,20),life:.25,max:.25,col:'#ff7020',sz:5});
    for(const e of enemies){if(e.hp>0&&Math.hypot(e.x-p.x,e.y-p.y)<e.r+7){p.life=0;explode(p.x,p.y,p.base);break}}
    if(p.life<=0&&!p.done){p.done=true}
  }
  projs=projs.filter(p=>p.life>0);
  for(const p of eprojs){
    p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt;
    if(Math.hypot(p.x-P.x,p.y-P.y)<P.r+5){p.life=0;hurtPlayer(p.dmg)}
  }
  eprojs=eprojs.filter(p=>p.life>0);

  // drops
  for(const dr of drops){
    dr.t+=dt;
    if(Math.hypot(dr.x-P.x,dr.y-P.y)<32){
      if(bag.length<24){bag.push(dr.it);dr.got=true;addFloat(P.x,P.y-30,dr.it.name,RC[dr.it.rar],13);save()}
      else if(!dr.full){dr.full=true;addFloat(P.x,P.y-30,'Bag full','#ff8080',13)}
    }else dr.full=false;
  }
  drops=drops.filter(d=>!d.got&&Math.hypot(d.x-P.x,d.y-P.y)<2500);

  // fx
  for(const p of parts){p.x+=p.vx*dt;p.y+=p.vy*dt;p.life-=dt}
  parts=parts.filter(p=>p.life>0);
  for(const f of floats){f.y-=40*dt;f.life-=dt}
  floats=floats.filter(f=>f.life>0);
  if(banner){banner.t-=dt;if(banner.t<=0)banner=null}
  shake=Math.max(0,shake-30*dt);
  cam.x+=(P.x-cam.x)*Math.min(1,dt*10);cam.y+=(P.y-cam.y)*Math.min(1,dt*10);
}

/* ---------- drawing ---------- */
function draw(){
  const sx=shake?R(-shake,shake):0,sy=shake?R(-shake,shake):0;
  ctx.setTransform(1,0,0,1,0,0);
  ctx.fillStyle='#0b0d0b';ctx.fillRect(0,0,W,H);
  ctx.setTransform(1,0,0,1,Math.round(W/2-cam.x+sx),Math.round(H/2-cam.y+sy));
  // ground
  const ts=64,i0=Math.floor((cam.x-W/2)/ts)-1,i1=Math.floor((cam.x+W/2)/ts)+1,j0=Math.floor((cam.y-H/2)/ts)-1,j1=Math.floor((cam.y+H/2)/ts)+1;
  const hue=(120-(zone-1)*22+360)%360;
  for(let i=i0;i<=i1;i++)for(let j=j0;j<=j1;j++){
    const h=hash(i,j);
    ctx.fillStyle=`hsl(${hue},18%,${11+h*4}%)`;ctx.fillRect(i*ts,j*ts,ts+1,ts+1);
    if(h>.88){ctx.strokeStyle=`hsl(${hue},25%,22%)`;ctx.lineWidth=1.5;const x=i*ts+hash(j,i)*ts,y=j*ts+hash(i+5,j)*ts;
      ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(x-3,y-9);ctx.moveTo(x,y);ctx.lineTo(x+4,y-8);ctx.moveTo(x,y);ctx.lineTo(x,y-11);ctx.stroke()}
    else if(h<.05){ctx.fillStyle=`hsl(${hue},8%,24%)`;ctx.beginPath();ctx.ellipse(i*ts+32,j*ts+32,12+h*60,8+h*40,0,0,6.28);ctx.fill()}
  }
  // drops
  ctx.font='12px system-ui';ctx.textAlign='center';
  for(const d of drops){
    const c=RC[d.it.rar];
    if(d.it.rar>0){const g=ctx.createLinearGradient(0,d.y-70,0,d.y);g.addColorStop(0,'transparent');g.addColorStop(1,c);ctx.fillStyle=g;ctx.globalAlpha=.55;ctx.fillRect(d.x-2,d.y-70,4,70);ctx.globalAlpha=1}
    ctx.fillStyle=c;ctx.beginPath();ctx.arc(d.x,d.y,5+Math.sin(d.t*5)*1,0,6.28);ctx.fill();
    const w=ctx.measureText(d.it.name).width+10;
    ctx.fillStyle='#000c';ctx.fillRect(d.x-w/2,d.y-26,w,17);ctx.strokeStyle=c;ctx.lineWidth=1;ctx.strokeRect(d.x-w/2+.5,d.y-26+.5,w-1,16);
    ctx.fillStyle=c;ctx.fillText(d.it.name,d.x,d.y-13);
  }
  // enemies
  for(const e of enemies){
    ctx.fillStyle='#0006';ctx.beginPath();ctx.ellipse(e.x,e.y+e.r*.7,e.r,e.r*.45,0,0,6.28);ctx.fill();
    ctx.fillStyle=e.flash>0?'#fff':e.d.col;ctx.beginPath();ctx.arc(e.x,e.y,e.r,0,6.28);ctx.fill();
    ctx.lineWidth=e.rar?3:1.5;ctx.strokeStyle=e.rar===2?'#ffd24a':e.rar===1?'#6f8fff':'#000a';ctx.stroke();
    const a=Math.atan2(P.y-e.y,P.x-e.x);ctx.fillStyle='#000';
    ctx.beginPath();ctx.arc(e.x+Math.cos(a-.4)*e.r*.5,e.y+Math.sin(a-.4)*e.r*.5,2.2,0,6.28);ctx.arc(e.x+Math.cos(a+.4)*e.r*.5,e.y+Math.sin(a+.4)*e.r*.5,2.2,0,6.28);ctx.fill();
    if(e.hp<e.max||e.rar){
      const w=e.r*2.2;ctx.fillStyle='#000a';ctx.fillRect(e.x-w/2,e.y-e.r-12,w,5);
      ctx.fillStyle=e.rar===2?'#ffd24a':e.rar===1?'#6f8fff':'#c04040';ctx.fillRect(e.x-w/2,e.y-e.r-12,w*Math.max(0,e.hp/e.max),5);
      if(e.rar===2){ctx.fillStyle='#ffd24a';ctx.font='12px system-ui';ctx.textAlign='center';ctx.fillText(e.name,e.x,e.y-e.r-17)}
    }
  }
  // player
  ctx.fillStyle='#0006';ctx.beginPath();ctx.ellipse(P.x,P.y+P.r*.7,P.r,P.r*.45,0,0,6.28);ctx.fill();
  if(P.slashT>0){
    ctx.strokeStyle=`rgba(255,240,200,${P.slashT/.16})`;ctx.lineWidth=8;ctx.lineCap='round';
    ctx.beginPath();ctx.arc(P.x,P.y,62,P.slashA-1,P.slashA+1);ctx.stroke();
  }
  ctx.globalAlpha=P.inv>0?.55+.25*Math.sin(time*40):1;
  ctx.fillStyle=P.hurt>0?'#ff9090':'#8ab4ff';ctx.beginPath();ctx.arc(P.x,P.y,P.r,0,6.28);ctx.fill();
  ctx.strokeStyle='#dfe9ff';ctx.lineWidth=2;ctx.stroke();
  ctx.strokeStyle='#e8c878';ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(P.x+Math.cos(P.face)*8,P.y+Math.sin(P.face)*8);ctx.lineTo(P.x+Math.cos(P.face)*22,P.y+Math.sin(P.face)*22);ctx.stroke();
  ctx.globalAlpha=1;
  // projectiles
  for(const p of projs){ctx.fillStyle='#ffb050';ctx.beginPath();ctx.arc(p.x,p.y,7,0,6.28);ctx.fill();ctx.fillStyle='#fff6d0';ctx.beginPath();ctx.arc(p.x,p.y,3,0,6.28);ctx.fill()}
  for(const p of eprojs){ctx.fillStyle='#d6d0b0';ctx.beginPath();ctx.arc(p.x,p.y,4.5,0,6.28);ctx.fill()}
  // particles
  for(const p of parts){
    ctx.globalAlpha=Math.max(0,p.life/p.max);
    if(p.ring){ctx.strokeStyle=p.col;ctx.lineWidth=4;ctx.beginPath();ctx.arc(p.x,p.y,p.sz*(1.4-p.life/p.max*.8),0,6.28);ctx.stroke()}
    else{ctx.fillStyle=p.col;ctx.beginPath();ctx.arc(p.x,p.y,p.sz,0,6.28);ctx.fill()}
  }
  ctx.globalAlpha=1;
  ctx.textAlign='center';
  for(const f of floats){ctx.globalAlpha=Math.min(1,f.life/f.max*1.5);ctx.font=`bold ${f.sz}px system-ui`;ctx.fillStyle='#000';ctx.fillText(f.txt,f.x+1,f.y+1);ctx.fillStyle=f.col;ctx.fillText(f.txt,f.x,f.y)}
  ctx.globalAlpha=1;
  drawHUD();
}
function orb(cx,cy,r,frac,c1,c2,txt){
  ctx.save();ctx.beginPath();ctx.arc(cx,cy,r,0,6.28);ctx.fillStyle='#120c0c';ctx.fill();ctx.clip();
  const g=ctx.createLinearGradient(0,cy+r,0,cy-r);g.addColorStop(0,c1);g.addColorStop(1,c2);
  ctx.fillStyle=g;ctx.fillRect(cx-r,cy+r-2*r*clamp(frac,0,1),2*r,2*r);ctx.restore();
  ctx.strokeStyle='#7a6440';ctx.lineWidth=3;ctx.beginPath();ctx.arc(cx,cy,r,0,6.28);ctx.stroke();
  ctx.fillStyle='#fff';ctx.font='bold 13px system-ui';ctx.textAlign='center';ctx.fillText(txt,cx,cy+5);
}
function drawHUD(){
  ctx.setTransform(1,0,0,1,0,0);
  const r=Math.min(54,W/9);
  orb(r+16,H-r-16,r,P.hp/S.life,'#6a0e0e','#e03030',Math.ceil(P.hp)+'/'+S.life);
  orb(W-r-16,H-r-16,r,P.mana/S.mana,'#0e2a6a','#3070e0',Math.floor(P.mana)+'/'+S.mana);
  // skill bar
  const sk=[['LMB','Slash',P.cd.slash,.5/(1+S.as/100)],['RMB','Fire',P.cd.fire,.55/(1+S.as/100)],['SPC','Dash',P.cd.dash,.9],['1','Flask '+P.flask,0,1]];
  const bw=54,gap=8,tot=sk.length*(bw+gap)-gap,x0=W/2-tot/2,y0=H-bw-22;
  sk.forEach((s,i)=>{
    const x=x0+i*(bw+gap);ctx.fillStyle='#14110dcc';ctx.fillRect(x,y0,bw,bw);
    ctx.strokeStyle=(i===1&&noMana>0)?'#e03030':'#7a6440';ctx.lineWidth=2;ctx.strokeRect(x,y0,bw,bw);
    if(s[2]>0){ctx.fillStyle='#000a';ctx.fillRect(x,y0,bw,bw*Math.min(1,s[2]/s[3]))}
    if(i===3){ctx.fillStyle=P.flask?'#e04040':'#444';ctx.beginPath();ctx.arc(x+bw/2,y0+bw/2,12,0,6.28);ctx.fill()}
    ctx.fillStyle='#e8e4d8';ctx.font='11px system-ui';ctx.textAlign='center';ctx.fillText(s[0],x+bw/2,y0+13);ctx.fillStyle='#b8a878';ctx.fillText(s[1],x+bw/2,y0+bw-5);
  });
  // xp bar
  const xw=tot+bw,xf=P.xp/xpNeed(P.lvl);
  ctx.fillStyle='#0009';ctx.fillRect(W/2-xw/2,H-14,xw,6);ctx.fillStyle='#c8a050';ctx.fillRect(W/2-xw/2,H-14,xw*xf,6);
  ctx.fillStyle='#e8c878';ctx.font='12px system-ui';ctx.fillText('Level '+P.lvl,W/2,H-18-bw-8+bw+0);
  // top
  ctx.textAlign='center';ctx.fillStyle='#e8c878';ctx.font='bold 15px system-ui';ctx.fillText('Zone level '+zone,W/2,26);
  ctx.fillStyle='#0009';ctx.fillRect(W/2-80,34,160,5);ctx.fillStyle='#8a6a30';ctx.fillRect(W/2-80,34,160*zoneKills/35,5);
  ctx.textAlign='left';ctx.fillStyle='#8a8472';ctx.font='12px system-ui';ctx.fillText('Kills '+kills,14,22);
  if(hintT>0){ctx.globalAlpha=Math.min(1,hintT);ctx.fillStyle='#d8d0b8';ctx.fillText('WASD move · LMB slash · RMB fireball · Space dash · 1 flask · I inventory · P passives',14,42);ctx.globalAlpha=1}
  ctx.textAlign='right';ctx.fillStyle=P.pts?'#ffd878':'#8a8472';
  ctx.fillText(P.pts?`P — ${P.pts} passive point${P.pts>1?'s':''} to spend!`:'I inventory · P passives',W-14,22);
  ctx.textAlign='center';
  if(banner){ctx.globalAlpha=Math.min(1,banner.t);ctx.fillStyle='#ffd878';ctx.font='bold 34px system-ui';ctx.fillText(banner.txt,W/2,H*.28);ctx.font='15px system-ui';ctx.fillStyle='#e8e4d8';ctx.fillText(banner.sub,W/2,H*.28+26);ctx.globalAlpha=1}
}

/* ---------- panels ---------- */
const tip=$('tip');
function showTip(e,html){tip.innerHTML=html;tip.classList.remove('hidden');moveTip(e)}
function moveTip(e){tip.style.left=Math.min(e.clientX+16,innerWidth-250)+'px';tip.style.top=Math.min(e.clientY+16,innerHeight-tip.offsetHeight-8)+'px'}
function hideTip(){tip.classList.add('hidden')}
function cell(it,slot,compare){
  const d=document.createElement('div');d.className='cell';
  if(it){
    d.style.borderColor=RC[it.rar];d.innerHTML=`<span style="color:${RC[it.rar]}">${ICON[it.slot]}</span><i>${it.ilvl}</i>`;
    d.onmouseenter=e=>{let h=tipHTML(it);const q=compare&&equip[it.slot];if(q)h+='<hr><div class="dim">Equipped</div>'+tipHTML(q);showTip(e,h)};
    d.onmousemove=moveTip;d.onmouseleave=hideTip;
  }else d.innerHTML=`<span class="ghost">${ICON[slot]||''}</span>`;
  return d;
}
function equipItem(i){
  const it=bag[i];if(!it)return;const old=equip[it.slot];equip[it.slot]=it;
  if(old)bag.splice(i,1,old);else bag.splice(i,1);
  calcStats();save();hideTip();renderInv();
}
function unequip(s){if(!equip[s]||bag.length>=24)return;bag.push(equip[s]);equip[s]=null;calcStats();save();hideTip();renderInv()}
function renderInv(){
  const eq=$('eq');eq.innerHTML='';
  for(const s of SLOTS){const c=cell(equip[s],s,false);c.onclick=()=>unequip(s);eq.appendChild(c)}
  const bg=$('bag');bg.innerHTML='';
  for(let i=0;i<24;i++){
    const it=bag[i],c=cell(it,null,true);
    if(it){c.onclick=()=>equipItem(i);c.oncontextmenu=e=>{e.preventDefault();bag.splice(i,1);save();hideTip();renderInv()}}
    bg.appendChild(c);
  }
  $('bagn').textContent=`(${bag.length}/24)`;
  const avg=(S.wmin+S.wmax)/2+S.add,red=Math.round(Math.min(.75,S.armor/(S.armor+25+8*zone))*100);
  $('st').innerHTML=`Level <b>${P.lvl}</b><br>Slash damage <b>${Math.round(avg*(1+S.inc/100))}</b> (${S.wmin+S.add}–${S.wmax+S.add} base)<br>Fireball damage <b>${Math.round((8+P.lvl*3+S.add*.6)*(1+(S.inc+S.fire)/100))}</b><br>Crit <b>${S.crit}%</b> for <b>${S.cm}%</b><br>Attack speed <b>+${S.as}%</b><br>Life <b>${S.life}</b> · regen <b>${S.regen.toFixed(1)}/s</b><br>Mana <b>${S.mana}</b><br>Armor <b>${S.armor}</b> (${red}% reduction)<br>Move speed <b>+${S.spd}%</b>`;
}
function renderTree(){
  $('pts').textContent=`  ${P.pts} point${P.pts===1?'':'s'} available · P or Esc to close`;
  const t=$('tree');t.innerHTML='';
  BR.forEach((name,b)=>{
    const col=document.createElement('div');col.className='col';col.innerHTML=`<h3>${name}</h3>`;
    NODES.filter(n=>n.b===b).forEach(n=>{
      const got=passives.has(n.id),can=!got&&P.pts>0&&(!n.r||passives.has(n.r));
      const bt=document.createElement('button');bt.className='node '+(got?'got':can?'open':'');
      bt.innerHTML=`<b>${n.n}</b>${n.d}`;
      bt.onclick=()=>{if(can){passives.add(n.id);P.pts--;calcStats();save();renderTree()}};
      col.appendChild(bt);
    });
    t.appendChild(col);
  });
}
function setPanel(p){
  panel=panel===p?null:p;hideTip();
  $('inv').classList.toggle('hidden',panel!=='inv');$('pas').classList.toggle('hidden',panel!=='pas');
  mouse.down=mouse.rdown=false;
  if(panel==='inv')renderInv();if(panel==='pas')renderTree();
}
$('reset').onclick=()=>{try{localStorage.removeItem(KEY)}catch(e){}location.reload()};
$('resp').onclick=()=>{
  dead=false;$('dead').classList.add('hidden');P.hp=S.life;P.mana=S.mana;enemies=[];eprojs=[];projs=[];P.inv=1.5;
};

/* ---------- input ---------- */
addEventListener('keydown',e=>{
  const k=e.key.toLowerCase();
  if(k===' '||k.startsWith('arrow'))e.preventDefault();
  if(e.repeat)return;
  if(k==='escape'){if(panel)setPanel(panel);return}
  if(k==='i'){setPanel('inv');return}
  if(k==='p'){setPanel('pas');return}
  if(panel||dead)return;
  keys[k]=true;
  if(k===' ')keys.pend=true;
  if(k==='1')flask();
});
addEventListener('keyup',e=>{keys[e.key.toLowerCase()]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;mouse.down=mouse.rdown=false});
addEventListener('mousemove',e=>{mouse.x=e.clientX;mouse.y=e.clientY});
cv.addEventListener('mousedown',e=>{mouse.x=e.clientX;mouse.y=e.clientY;if(panel||dead)return;if(e.button===0)mouse.down=true;if(e.button===2)mouse.rdown=true});
addEventListener('mouseup',e=>{if(e.button===0)mouse.down=false;if(e.button===2)mouse.rdown=false});
addEventListener('contextmenu',e=>e.preventDefault());
setInterval(save,8000);

/* ---------- loop ---------- */
let last=performance.now();
function frame(now){
  const dt=Math.min(.05,(now-last)/1000);last=now;
  if(!panel&&!dead)update(dt);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
