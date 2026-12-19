// Original lakeside landscape. Static layers are painted once per palette.
(() => {
const view = document.querySelector('.world');
const ctx = view.getContext("2d");
const camp = document.querySelector('.camp');
const fire = camp.getContext('2d');
const hills = document.createElement('canvas');
hills.width=camp.width=640;
hills.height=camp.height=68;
const still = document.createElement("canvas");
const W=640,H=292;
view.width=still.width=W;view.height=still.height=H;
const layer=still.getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const portrait=matchMedia('(max-width:815px)');
const narrow=matchMedia('(max-width:1160px)');
const pause=document.querySelector('.still');
let g=layer, seed,night,playing=!reduced.matches, t=0,timer=0,visible=true,atCamp=false;
const rnd=()=> (seed=(1664525*seed+1013904223)>>>0)/4294967296;
const int=(a,b)=>a+Math.floor(rnd()*(b+1-a));
const pick=a=>a[int(0,a.length-1)],round=Math.round;
const col=(a,b)=>night?b:a;
function mix(a,b,m){
  const x=parseInt(a.slice(1),16),y=parseInt(b.slice(1),16);
  return '#'+[16,8,0].map(i=>round(((x>>i)&255)*(1-m)+((y>>i)&255)*m).toString(16).padStart(2,'0')).join('');
}
function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(round(x),round(y),round(w),round(h))}
function line(c,s,...a){
 for(let k=2;k<a.length;k+=2){
  let x=a[k-2],y=a[k-1],u=a[k]-x,v=a[k+1]-y,n=Math.max(Math.abs(u),Math.abs(v),1);
  for(let i=0;i<=n;i++)box(x+u*i/n,y+v*i/n,s,s,c)
 }
}
function poly(c,...a){
 let lo=H,hi=0;for(let i=1;i<a.length;i+=2){lo=Math.min(lo,a[i]);hi=Math.max(hi,a[i])}
 for(let y=Math.ceil(lo);y<hi;y++){
  let xs=[];
  for(let i=0;i<a.length;i+=2){
   let j=(i+2)%a.length;
   if((a[i+1]>y)!=(a[j+1]>y))xs.push(a[i]+(a[j]-a[i])*(y-a[i+1])/(a[j+1]-a[i+1]));
  }
  xs.sort((a,b)=>a-b);for(let i=0;i<xs.length;i+=2)box(round(xs[i]),y,round(xs[i+1])-round(xs[i]),1,c)
 }
}
function disk(x,y,w,h,c){for(let i=-h;i<=h;i++){const u=round(w*Math.sqrt(1-i*i/h/h));box(x-u,y+i,2*u+1,1,c)}}
function star(x,y,r,c){box(x-r,y,r*2+1,1,c);box(x,y-r,1,r*2+1,c);if(r>=4)box(x-1,y-1,3,3,c)}
function gradient(y,h,colors){
 const ramp=g.createLinearGradient(0,y,0,y+h);
 for(const [pos,c] of colors)ramp.addColorStop(pos,c);box(0,y,W,h,ramp)
}
function sky(){
 gradient(0,233,night?[[0,'#091c39'],[.42,'#253d72'],[.67,'#605891'],[.86,'#d68c95'],[1,'#ffbf91']]:
 [[0,'#86dcd2'],[.36,'#ade5d9'],[.6,'#ffe9ac'],[1,'#ffaf76']]);
 const x=412,y=112;
 const light=g.createRadialGradient(x,y,12,x,y,114);
 light.addColorStop(0,col('#ffdf6dea','#93e6fa57'));light.addColorStop(.46,col('#ffec934e','#769afa28'));light.addColorStop(1,'#fee79e00');
 box(x-116,y-116,232,232,light);
 if(night){
  for(let i=0;i<230;i++){
   const a=int(1,639),b=int(0,148); if(i%18===0)star(a,b,int(1,2),'#ffedab');else box(a,b,1,1,pick(['#90abdf','#bff4ff','#7684b7','#8597cc']))
  }
  disk(x,y,27,27,'#9fe3ea');disk(x,y-1,26,26,'#dafff6');disk(x+1,y-2,24,24,'#f1fff7');
  for(const [dx,dy,r] of [[-17,6,4],[-14,14,3],[16,-7,5],[12,-13,2],[-3,-16,2],[0,7,3]])disk(x+dx,y+dy,r,r,'#cff6ed')
 }else{
  disk(x,y,32,32,'#ffeb92');disk(x,y,30,30,'#fff7b6');disk(x,y,28,28,'#fffce1')
 }
}
function cloud(x,y,w,h){
 const shade=col('#ffdeb2','#5b628d'),ivory=col('#fffae0','#796f9b'),hi=col('#fffef1','#a58ab1');
 for(let i=0;i<12;i++){
  const a=int(-w,w),r=round((1-Math.abs(a)/w)*h*.66)+int(2,6);
  disk(x+a,y-r*.55,r+int(2,10),r,ivory);
  box(x+a-r,y-r*1.5,r,1,hi)
 }
 box(x-w-17,y,2*w+32,h/2,ivory);
 for(let i=0;i<10;i++)box(x+int(-w-24,w-5),y+int(0,round(h/2)),int(5,36),int(1,3),shade);
 box(x-w-14,y+round(h/2)+4,w,1,ivory);box(x+w/2,y+round(h/2)+2,w/2+15,1,ivory)
}
function ridge(points,base,c,rough){
 let offset=0;
 for(let i=2;i<points.length;i+=2){
  const a=points[i-2],b=points[i-1],x=points[i],y=points[i+1];
  for(let j=a;j<x;j++){
   offset=(offset+(rnd()-.5)*rough)*.83;
   const top=round(b+(y-b)*(j-a)/(x-a)+offset);box(j,top,1,base-top,c)
  }
 }
}
function peak(x,y,w,h){
 const cold=col('#83b7be','#525e90'),lit=col('#c4dcc9','#7782ae'),snow=col('#fff7d1','#b6c6e1'),blue=col('#729fad','#384b7e');
 const a=x-w,b=x+w;
 ridge([a,y+h,x-.55*w|0,y+.45*h,x-.45*w|0,y+.49*h,x-6,y+5,x,y,x+14,y+17,x+.24*w|0,y+14,b,y+h],y+h,cold,3);
 poly(lit,a,y+h,x-w*.56,y+h*.46,x-w*.45,y+h*.49,x,y,x-5,y+21,x+2,y+24,x-21,y+49,x-10,y+43,x-31,y+h);
 poly(blue,x+11,y+22,x+32,y+47,x+29,y+37,x+55,y+62,x+52,y+56,b,y+h,x+16,y+h,x+32,y+62,x+16,y+49);
 poly(snow,x-32,y+29,x-6,y+4,x,y-2,x+12,y+13,x+18,y+12,x+35,y+32,x+17,y+18,x+19,y+25,x+1,y+6,x-4,y+22,x-7,y+14,x-22,y+33,x-14,y+17);
 for(let i=0;i<50;i++){let s=int(6,43),j=int(1,9);line(pick([lit,cold,snow]),1,x-s,y+s+j,x-s-4,y+s+j+5)}
}
function pine(x,y,h,w,colors){
 const [dark,mid,lit,deep]=colors;
 const d=Math.max(1,round(w*.14));
 box(x-d/2,y-h,d,h,deep||dark);
 for(let i=0;i<7;i++){
  let center=y-h+round((.16+.119*i)*h),spread=Math.max(1,round((.25+.119*i)*w)),top=center-round(h*.23);
  poly(dark,x,Math.max(top,y-h),x+spread,center,x+spread*.42,center-2,x,center+2,x-spread*.55,center-1,x-spread,center+1);
  if(h<18)continue;
  for(const side of [-1,1])for(let j=0;j<spread*1.3;j++){
   const dx=int(0,spread-1),L=int(1,Math.max(2,round(w*.23))),u=x+side*dx,v=center-round((1-dx/spread)*h*.105)+int(-2,2);
   box(u,v,L,int(1,Math.max(2,round(h*.034))),side<0&&rnd()>.34?mid:dark);
   if(rnd()>.52&&side<0)box(u,v-1,L,1,lit)
  }
 }
}
function forest(points,base,colors,h,step){
 let k=2;
 for(let x=0;x<W;x++){
  if(x>=points[k])k+=2;
  let top=round(points[k-1]+(points[k+1]-points[k-1])*(x-points[k-2])/(points[k]-points[k-2]))+int(-1,1);
  if(top>=base)continue;
  box(x,top,1,base-top,colors[0]);
  if(x%step===0){const n=int(h*.3|0,h);pine(x,top+round(n*.18),n,Math.max(1,round(n*.21)),colors)}
 }
}
function keep(){
 const wall=col('#ffdea0','#8197bb'),light=col('#fff7d0','#b4cde6'),shade=col('#71898b','#39497b'),slate=col('#435d70','#232e5e'),roof=col('#2b666a','#232953'),tile=col('#438887','#495384'),lamp=col('#466575','#ffdf77');
 function tower(x,y,w,h,spire){
  box(x-w,y,2*w+1,h,slate);box(x-w,y+1,w+2,h-1,wall);box(x-w,y,2,h,light);box(x+2,y,w-2,h,shade);
  for(let i=0;i<h/3;i++)box(x+int(-w,w-2),y+int(2,h-1),2,1,shade);
  for(let i=y+6;i<y+h-3;i+=12){box(x-2,i,2,5,lamp);box(x+3,i+1,1,4,lamp)}
  box(x-w-1,y,2*w+3,2,slate);box(x-w-1,y,2*w+2,1,light);
  if(spire){
   poly(roof,x-1,y-spire,x+1,y-spire,x+w+1,y-3,x+w+3,y,x-w-2,y,x-w,y-3);
   poly(tile,x,y-spire,x-2,y-4,x-w-1,y-2);
   box(x,y-spire-4,1,5,slate);box(x-1,y-spire-2,3,1,wall);
  }else for(let j=x-w-1;j<=x+w;j+=4)box(j,y-3,2,3,wall)
 }
 tower(488,109,6,42,19);tower(515,102,6,47,22);tower(501,92,8,56,27);
 box(501,53,1,16,slate);
 tower(508,119,10,29,0);tower(481,132,6,19,14);tower(528,123,6,27,16);tower(494,127,8,22,0);
 box(485,138,47,15,shade);box(485,139,28,14,wall);
 for(let x=484;x<532;x+=4){box(x,135,2,4,light);box(x,142,1,3,lamp)}
 disk(502,147,4,5,slate);box(498,147,9,8,slate);
 const stone=col('#427976','#364c75'),dark=col('#366566','#263962'),green=col('#589884','#496891');
 ridge([411,203,441,178,464,168,475,149,505,147,524,150,540,155,549,178,580,200],209,stone,2);
 for(let i=0;i<85;i++){
  const x=int(449,547),y=round(153+Math.max(0,Math.abs(x-504)-21)*.9)+int(0,12);
  box(x,y,int(2,9),int(2,24),pick([green,stone,dark,dark]))
 }
 for(let i=0;i<36;i++){
  const x=int(452,549),y=round(151+Math.max(0,Math.abs(x-504)-26)*.8);
  disk(x,y,int(3,9),int(2,5),pick([green,dark,stone]));
  if(x<482||x>530)pine(x,y,int(8,22),3,[dark,green,green])
 }
 for(const [x,w] of [[470,6],[478,2],[521,3]]){
   box(x,162,w,43,col('#77d2c0','#6d93c1'));box(x,162,1,39,col('#e9f7cd','#c8defc'));box(x-2,162,w+2,1,col('#fff6bd','#97d0ed'));
 }
}
function scenery(){
 g=layer;seed=81;sky();
 if(!night){cloud(300,75,29,12);cloud(592,88,45,26)}
 cloud(342,114,35,15);cloud(448,105,14,5);cloud(548,129,39,17);cloud(195,153,45,19);
 for(let i=0;i<40;i++)box(int(290,625),int(114,150),int(4,28),1,col('#ffedbc','#81799d'));
 ridge([0,180,144,189,221,163,275,177,300,162,364,170,399,147,414,162,454,131,506,169,592,132,640,144],222,col('#e9be91','#716591'),4);
 peak(575,92,87,101);peak(338,119,86,93);
 ridge([0,189,126,188,231,213,281,177,306,167,338,174,383,189,428,177,444,179,503,156,560,169,615,136,640,137],219,col('#79b0a5','#505889'),3);
 let c=col('#629d93','#455381');
 forest([0,166,97,210,220,216,275,202,322,176,386,204,415,196,480,180,545,170,610,141,640,145],214,[c,c,c],12,2);
 keep();
 c=col('#3f837c','#304778');
 forest([0,161,62,204,194,223,249,222,299,201,328,198,367,209,403,214,466,201,502,193,548,183,572,153,640,117],214,[c,c,c],17,3);
 const p=night?['#182e52','#244865','#356487']:['#256358','#398169','#76ab76'];
 forest([0,180,93,225,230,234,299,222,333,217,373,215,407,230,445,209,528,203,593,161,640,124],217,p,22,4);
 // Still water, broken reflections
 gradient(214,78,night?[[0,'#6f80ac'],[.36,'#3a648e'],[1,'#162947']]:[[0,'#feeaa2'],[.17,'#88cdb7'],[.58,'#32a699'],[1,'#167875']]);
 for(let y=214;y<H;y++){
  let delta=y-214;let w=round(23+delta*.36);
  const side=round(350-delta*1.1)+int(-12,13);
  box(0,y,side,1,col('#499a8f','#365075'));
  for(let j=0;j<7;j++){
   const a=int(151,568);box(a,y,int(2,25),1,pick(night?['#a4ddff4a','#30497570','#728cba58']:['#e0f3b458','#207e7554','#45978c58']))
  }
  box(412+int(-w,w)-7,y,int(4,25),1,col('#fff2a87a','#c8eaff63'));
  if(delta%3!==1)box(412+int(-w*.54|0,w*.54|0)-11,y,int(3,26),1,col('#fffdce','#bff1fa'))
 }
 if(!portrait.matches) haze();
 // Hillside foreground
 const back=night?['#182945','#294569','#46709c']:['#14564e','#227766','#67a665'];
 const front=night?['#0b1b32','#163452','#386684','#0e1e36']:['#0c3838','#145345','#288262','#112e32'];
 forest([0,209,33,247,118,261,231,270,291,283,318,300,420,310,513,206,560,190,640,111],292,back,29,4);
 for(const [x,y,h,w] of [[0,260,108,23],[24,273,59,13],[62,279,43,10],[90,279,46,10],[538,227,67,12],[560,231,103,21],[605,219,143,30],[636,183,133,30]])pine(x,y,h,w,back);
 for(const [x,y,h,w] of [[-4,299,122,28],[32,300,72,16],[50,295,50,9],[113,300,42,11],[162,297,36,8],[186,304,44,10],[572,248,106,23],[598,231,90,24],[632,237,182,37]])pine(x,y,h,w,front);
 const cliff=col('#102f32','#0c1429'),rock=col('#294645','#24304e'),edge=col('#688067','#43577d'),bright=col('#ffe584','#a4dcd9');
 poly(cliff,373,292,379,282,403,279,406,261,424,258,414,248,419,239,457,235,482,239,550,220,599,217,640,187,640,292);
 for(const [x,y,w,h] of [[416,245,26,11],[409,261,22,20],[433,250,19,32],[383,284,29,8],[455,256,16,39],[489,248,18,17],[510,252,10,30]]){
  poly(rock,x,y,x+w,y-4,x+w-4,y+h/2,x+w-9,y+h-3,x+3,y+h);
  poly(edge,x,y,x+w-8,y-2,x+w-12,y+2,x+2,y+5,x+4,y+h-3,x,y+h);
  box(x,y,w-7,1,bright);box(x+3,y+7,4,2,edge)
 }
 const grass=night?['#0d2239','#16405a','#25637a','#449698','#84dbc3']:['#0d3936','#145747','#328050','#84b741','#d4e85a'];
 for(let x=404;x<640;x++){
  const y=round(239+Math.sin(x*.059)*2+Math.max(0,424-x)*.44-Math.max(0,x-478)*.27);
  box(x,y,1,int(6,12),grass[1]);box(x,y-1,1,int(3,8),grass[2]);box(x,y-int(1,3),1,int(2,5),grass[3]);
  if(rnd()<.72)box(x,y-3,2,1,grass[4]);
  if(rnd()<.23)line(grass[3],1,x,y,x-2,y-int(3,7))
 }
 for(let i=0;i<125;i++){
  const x=int(475,650),y=round(244-(x-478)*.26)+int(1,50),w=int(4,19),h=int(4,12);
  disk(x,y,w,h,grass[0]);
  for(let j=0;j<12;j++){
   const a=int(-w,w),u=y-round(h*Math.sqrt(1-a*a/w/w));
   box(x+a,u,int(1,5),int(1,3),pick([grass[2],grass[1],grass[1],grass[0]]))
  }
 }
 for(let i=0;i<67;i++){
  const x=i<12?int(420,443):int(490,640),y=round(238-Math.max(0,x-478)*.26)+int(-6,3);
  box(x,y,1,7,grass[2]);box(x-1,y+3,2,1,grass[4]);box(x-1,y,3,2,pick(['#f76b31','#ffb33c',bright]));box(x,y-1,1,2,bright)
 }
 for(let i=0;i<80;i++){
  const x=int(0,294),y=round(253+x*.14)+int(-5,11);
  disk(x,y+6,int(5,17),int(6,15),pick([grass[1],grass[0],grass[0]]))
 }
}
function haze(){
 // Atmospheric fade where the text sits, preserving the skyline and foreground.
 const wash=g.createLinearGradient(0,0,0,236);
 wash.addColorStop(0,col('#f6f7de','#0e2035'));wash.addColorStop(.68,col('#fff6db','#142640'));wash.addColorStop(1,col('#ffe9b0','#253e5c'));
 const edge=narrow.matches?394:364;
 g.save();for(let x=0;x<edge;x++){
  const m=Math.min(1,Math.max(0,(edge-x)/(narrow.matches?100:115))),e=Math.min(1,x/43);
  g.globalAlpha=m*m*(3-2*m)*.99;
  const end=round(161+51*e-13*Math.max(0,(x-212)/120));
  box(x,0,1,end,wash);
  for(let y=0;y<51;y+=1){g.globalAlpha=.99*m*m*(3-2*m)*(1-y/51)**1.2;box(x,end+y,1,1,wash)}
 }
 g.restore();
}
function wanderer(x,y,phase){
 g.save();g.translate(x,y);
 const black='#121d30',shine=col('#ffeab5','#b1e7ff'),trim=col('#ffa748','#ffb463'),metal=col('#69829a','#49658a');
 // Boots and tunic
 box(-9,-6,6,7,black);box(-11,-2,5,3,black);box(3,-6,6,7,black);box(7,-2,4,3,black);
 box(-8,-6,4,5,'#914634');box(4,-5,3,4,'#733833');box(-10,-2,3,1,trim);
 poly(black,-7,-23,7,-23,11,-8,10,-5,-11,-5,-11,-8);
 poly('#1e5760',-6,-21,5,-21,8,-8,-9,-8);
 poly('#378684',-5,-20,-1,-20,-3,-8,-9,-8);
 box(-9,-9,18,2,trim);box(-9,-15,18,3,black);box(-7,-14,14,1,'#ad5930');
 box(-11,-20,5,9,black);box(-11,-19,2,6,trim);box(-10,-12,3,2,'#d37146');
 box(5,-21,8,11,black);box(6,-20,6,8,'#97432b');box(6,-19,6,3,'#de803d');box(7,-17,2,2,shine);
 // Rounded steel helm facing the lake
 disk(0,-31,12,12,black);disk(0,-31,10,10,metal);disk(-2,-33,8,8,'#adbcc6');
 poly('#39455c',3,-40,8,-38,10,-34,10,-26,6,-23,2,-23,4,-29);
 line(shine,2,-10,-32,-8,-37,-5,-39,0,-40);
 box(-13,-33,15,10,black);box(-12,-34,15,2,shine);box(-13,-31,3,8,trim);box(-9,-30,2,4,'#ffde97');box(-5,-30,1,4,'#ffde97');
 box(1,-32,7,1,'#293d4e');box(0,-32,2,8,'#7588a4');box(3,-30,2,2,shine);
 box(-12,-26,6,2,metal);box(-12,-25,4,1,shine);
 // Wind-blown scarf
 for(let j=40;j>=4;j--){
  const offset=round(2.3*Math.sin(phase*2.5-j*.21)+.8*Math.sin(phase*1.7-j*.4)),v=-23-Math.floor(j*.12)+offset,h=j>34?Math.max(1,Math.abs(j-37)):5;
  box(j,v-1,1,h+3,'#76212a');box(j,v,1,h,'#f24728');box(j,v,1,1,'#ff9640')
 }
 box(-10,-24,21,4,'#912334');box(-10,-24,16,3,'#fa4828');box(-10,-24,8,1,'#ffb742');box(5,-23,6,4,'#c02e29');box(7,-24,4,1,'#ff7138');
 g.restore()
}
function wind(){
 for(let i=0;i<23;i++){
  const y=55+round(Math.sin(t*2.5-i*.27)*Math.min(1.6,i*.16));
  if(i>=18){
    const side=round((23-i)*.58);
    box(502+i,y,1,side,'#ff6437');box(502+i,y+7-side,1,side,'#b92e29');continue;
  }
  box(502+i,y,1,7,'#b52c2b');
  box(502+i,y,1,6,'#ed452b');box(502+i,y,1,1,'#ff8753');
 }
 const y=58+round(Math.sin(t*2.5-1.35)*.85);
 poly('#ffdb5a',505,y,507,y-2,510,y,507,y+3);box(507,y,1,1,'#fff6d3');
 for(const [x,h] of [[471,21],[474,16],[478,23],[521,20]]){
  for(let i=0;i<2;i++){
   const row=round((t*17+x*4+i*h/2)%h);
   box(x,163+row,1,Math.min(h-row,4),col('#d8ffe0','#b0e8fa'))
  }
 }
}
function nightSky(){
 for(const [x,y] of [[486,115],[513,108],[499,98],[526,129],[482,138],[497,142]]) {
  if(Math.sin(.87*t+x*y)>.02)box(x,y,1,3,'#ffad42');
 }
 const z=(t+9)%15;
 if(z>2.1)return;
 const x=round(388-z*43),y=round(23+z*24);
 for(let j=0;j<25;j++){
  g.globalAlpha=Math.min(1,z*2,(2.1-z)*1.4)*(1-j/25);
  box(x+j,y-round(.55*j),1,1,'#c4fffd')
 }
 g.globalAlpha=Math.min(1,z*2,(2.1-z)*1.4);
 star(x,y,1,'#fffad5');g.globalAlpha=1
}
// A campsite closes the page. Share the pine trees and sprite with the opening.
function drawHills(){
 g=hills.getContext('2d');seed=231;
 g.clearRect(0,0,640,68);
 const low=col('#0c3838','#081222'),mid=col('#33745f','#213955'),high=col('#93bca0','#385379');
 forest([0,14,89,41,137,40,182,52,233,42,280,59,337,61,401,43,456,53,526,35,560,37,640,17],68,[high,high,high],9,2);
 forest([0,43,49,30,132,53,171,42,269,62,358,61,438,50,531,55,587,32,640,38],68,[mid,mid,mid],11,3);
 const trees=[low,mid,mid];
 for(const [x,h] of [[6,53],[35,45],[67,36],[117,30],[207,28],[229,42],[245,28],[392,32],[410,46],[478,25],[548,29],[598,43],[620,32],[636,61]])pine(x,61,h,round(h*.22),trees);
 for(let x=0;x<W;x++){
  let y=Math.min(54,round(57+3*Math.cos(x*.046)-.00019*(x-320)**2));
  box(x,y-1,1,2,mid);box(x,y,1,68-y,low);
  if(x<268||x>373)box(x,y-int(0,3),2,4,low)
 }
 const outline='#122738',gold='#ffc255';
 // Ridge tent and warm open flap
 poly(outline,254,55,271,31,295,31,310,55);
 poly('#327b70',257,53,272,33,293,33,281,53);
 poly('#195655',258,53,273,36,268,52);
 poly('#df662f',281,53,294,32,307,53);
 poly(gold,286,53,294,38,301,53);
 poly('#fff0a0',289,53,294,43,297,53);
 line(outline,1,278,55,296,29);line(outline,1,292,29,310,55);
 line(gold,1,269,37,272,32,290,32);
 box(277,30,11,2,outline);box(272,37,3,5,'#ffa43d');box(273,37,1,3,'#fff4a0');
 box(316,55,16,3,outline);box(317,56,14,1,'#ad5536');
 for(let i=0;i<8;i++)box(int(309,337),int(58,62),int(1,4),1,pick(['#ce8137','#63704a']));
 for(let i=0;i<24;i++)star(int(174,492),int(16,51),i%8===0?2:0,col('#ed9432','#ffe397'));
}
function campfire(){
 g=fire;g.clearRect(0,0,640,68);g.drawImage(hills,0,0);
 wanderer(353,54,t);
 const glow=g.createRadialGradient(324,50,1,324,50,20+Math.sin(5*t));
 glow.addColorStop(0,'#ff931e80');glow.addColorStop(1,'#ff941800');
 box(302,28,44,40,glow);
 const f=round(Math.sin(6*t)*2);
 poly('#d53c20',318,55,316,48,320,50,322,38+f,326,46,330,42-f,332,51,329,55);
 poly('#ff952f',318,54,319,48,321,50,323,42+f,327,50,330,46,329,54);
 poly('#fff29d',321,55,322,49,323,51,325,45-f,328,55);
 for(let i=0;i<5;i++){
  const a=(t*8+i*3.6)%18;
  box(320+i*2+round(Math.cos(a*.33)*2),43-a,1,1,'#ff8a35')
 }
}
function render(){
 g=ctx;g.drawImage(still,0,0);
 wind();
 for(let j=0;j<17;j++){
  const x=333+(j*69)%124,y=219+(j*17)%62;
  const intensity=Math.sin(t*1.5+j*2);
  if(intensity>.3&&x<454-(y-219)*1.22)star(x,y,Math.max(1,round(intensity*2)),col('#fffad1','#c6edff'))
 }
 if(night)nightSky();
 else for(let j=0;j<5;j++){
  const x=352+j*9+Math.sin(.22*t)*9,y=85-Math.round(3*Math.sin(j*1.8)+j*3.2+Math.sin(t*.72+j));
  const s=1+(j%3),flap=Math.round(Math.sin(t*3.5+j)*1.4);
  line(col('#355b5a','#b3cdec'),1,x-s,y-1-flap,x-1,y,x,y+1,x+1,y,x+s+1,y-1-flap)
 }
 for(let j=1;j<=13;j++){
  const x=510+(j*67%121)+Math.sin(t*.8+j)*3,y=187+(j*31%63)+Math.cos(t+j)*4;
  if(Math.sin(t*1.3+j)>.22)star(round(x),round(y),j%3===0?1:0,'#ffea85')
 }
 wanderer(459,237,t);
}
let last=0;
function loop(time){
 if((!visible&&!atCamp)||document.hidden||!playing)return;
 if(time-last>=62){
  t+=Math.min((time-last)/1000,.1);last=time;
  if(visible)render();
  if(atCamp)campfire()
 }
 timer=requestAnimationFrame(loop)
}
function start(){
 cancelAnimationFrame(timer);pause.setAttribute('aria-label',playing?'Pause scenery':'Animate scenery');
 pause.title=pause.getAttribute('aria-label');pause.classList.toggle('stopped',!playing);
 if(playing&&(visible||atCamp)&&!document.hidden)timer=requestAnimationFrame(loop)
}
function paint(){night=document.documentElement.dataset.theme==='night';scenery();render();drawHills();campfire()}
new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
portrait.addEventListener('change',paint);
narrow.addEventListener('change',paint);
pause.addEventListener('click',()=>{playing=!playing;start()});
document.addEventListener('visibilitychange',start);
reduced.addEventListener('change',()=>{playing=!reduced.matches;start()});
new IntersectionObserver(([e])=>{visible=e.isIntersecting;start()}).observe(view);
new IntersectionObserver(([e])=>{atCamp=e.isIntersecting;start()}).observe(camp);
paint();start()
})();
