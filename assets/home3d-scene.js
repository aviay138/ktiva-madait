/* חדר הלימוד: the 3D objects on the home page. Everything is modelled in code (three.js r170, kept in assets/vendor/three).
   Loaded by home3d.js, which holds the texts, colours and links. */
import * as T from 'three';
import {RoundedBoxGeometry} from './vendor/three/RoundedBoxGeometry.js';
import {RoomEnvironment} from './vendor/three/RoomEnvironment.js';

export async function start(cv,slides,first){
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const R=new T.WebGLRenderer({canvas:cv,alpha:true,antialias:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;
R.toneMapping=T.NeutralToneMapping;
const S=new T.Scene(),cam=new T.PerspectiveCamera(26,1,.1,60);
const pm=new T.PMREMGenerator(R);S.environment=pm.fromScene(new RoomEnvironment(),.04).texture;S.environmentIntensity=.55;
const sun=new T.DirectionalLight('#fff6e6',2.4);sun.position.set(-3,5,4);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);
Object.assign(sun.shadow.camera,{left:-2.6,right:2.6,top:2.6,bottom:-2.6,near:1,far:14});sun.shadow.normalBias=.03;sun.shadow.radius=5;S.add(sun);

// ---------- helpers ----------
const mat=(c,r=.5,o={})=>new T.MeshPhysicalMaterial({color:c,roughness:r,...o});
const G=()=>new T.Group();
function add(g,geo,m,x=0,y=0,z=0,rx=0,ry=0,rz=0){const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.castShadow=o.receiveShadow=true;g.add(o);return o}
const box=(w,h,d,r=.03)=>new RoundedBoxGeometry(w,h,d,4,Math.min(r,w/2.01,h/2.01,d/2.01));
const cyl=(a,b,h,o=false)=>new T.CylinderGeometry(a,b,h,48,1,o);
const tube=(p,r,n=120,closed=false)=>new T.TubeGeometry(new T.CatmullRomCurve3(p.map(a=>new T.Vector3(...a)),closed),n,r,12,closed);
const ext=(s,d,b=.05)=>{const g=new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelThickness:b,bevelSize:b,bevelSegments:6,curveSegments:32});g.translate(0,0,-d/2);return g};
function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
function bubble(w,h,r=.2){const s=new T.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+r*1.1,y-.24);s.lineTo(x+r*2.4,y);s.lineTo(x+w-r,y);s.quadraticCurveTo(x+w,y,x+w,y+r);s.lineTo(x+w,y+h-r);s.quadraticCurveTo(x+w,y+h,x+w-r,y+h);s.lineTo(x+r,y+h);s.quadraticCurveTo(x,y+h,x,y+h-r);s.lineTo(x,y+r);s.quadraticCurveTo(x,y,x+r,y);return s}
const metal=c=>mat(c,.25,{metalness:1});

// ---------- objects ----------
const make={
desk(){const g=G(),wood=mat('#c79a68',.55),dark=mat('#8a5f3c',.6),cream=mat('#f6ecd8',.6),pink=mat('#e8476f',.35,{clearcoat:.6}),brass=metal('#d9b36a');
 add(g,cyl(1.62,1.62,.12),mat('#f0dfc4',.8),0,-1.2,0);add(g,cyl(1.3,1.3,.03),mat('#e8476f',.95),0,-1.125,0);add(g,cyl(1.08,1.08,.035),mat('#f3b7c4',.95),0,-1.122,0);
 add(g,box(2.5,.1,1.15,.04),wood,0,-.1,0);
 for(const x of[-1.1,1.1])for(const z of[-.42,.42])add(g,cyl(.05,.035,1),dark,x,-.62,z);
 add(g,box(.72,.3,.9,.03),dark,.66,-.3,0);add(g,box(.62,.2,.03,.02),wood,.66,-.3,.455);add(g,new T.SphereGeometry(.035,24,16),brass,.66,-.3,.49);
 // books
 [['#1f4fa8',.62,.1,.44,.1],['#f3c93a',.56,.08,.42,-.14],['#e8476f',.52,.11,.4,.22]].reduce((y,[c,w,h,d,r])=>{const b=G();
  add(b,box(w,.018,d,.008),mat(c,.5),0,h/2-.009,0);add(b,box(w,.018,d,.008),mat(c,.5),0,-h/2+.009,0);add(b,box(.02,h,d,.009),mat(c,.5),-w/2+.01,0,0);add(b,box(w-.05,h-.036,d-.04,.005),cream,-.005,0,0);
  b.position.set(.82,y+h/2,-.12);b.rotation.y=r;g.add(b);return y+h},-.05);
 // mug
 add(g,cyl(.095,.085,.2),mat('#ffffff',.25,{clearcoat:1}),.78,.345,-.1);add(g,cyl(.08,.08,.01),mat('#4a2a18',.3),.78,.442,-.1);add(g,new T.TorusGeometry(.06,.016,12,32),mat('#ffffff',.25),.9,.345,-.1);
 // laptop
 const lap=G(),al=metal('#cfd6dc');add(lap,box(.86,.03,.56,.014),al,0,0,0);add(lap,box(.74,.006,.26,.003),mat('#20252c',.7),0,.016,-.08);
 const lid=G();add(lid,box(.86,.56,.024,.011),al,0,.28,0);
 const scr=tex(640,416,(c,w,h)=>{c.fillStyle='#fdfaf2';c.fillRect(0,0,w,h);c.direction='rtl';c.fillStyle='#0b4a4c';c.fillRect(0,0,w,84);c.fillStyle='#fff';c.font='700 58px Karantina,Arial';c.fillText('חדר הלימוד',w-28,62);['#dc3a72','#3f78f5','#e3c21a','#ee9fb8'].forEach((k,i)=>{c.fillStyle=k;c.fillRect(28+i*148,116,136,132)});c.fillStyle='#c9d3cf';[280,316,352].forEach((y,i)=>c.fillRect(28+i*70,y,584-i*70,18))});
 add(lid,new T.PlaneGeometry(.8,.5),new T.MeshBasicMaterial({map:scr,toneMapped:false}),0,.285,.0135).castShadow=false;lid.position.set(0,.01,-.27);lid.rotation.x=-.28;lap.add(lid);lap.position.set(.02,-.035,.1);g.add(lap);
 // open notebook + pencil
 add(g,box(.36,.025,.42,.01),cream,-.68,-.035,.28,0,.25,0);add(g,cyl(.013,.013,.36),mat('#f3c93a',.4),-.66,-.008,.28,Math.PI/2,0,.7);
 // lamp
 const p=(...a)=>new T.Vector3(...a),rod=(a,b)=>{const d=b.clone().sub(a),m=add(g,cyl(.022,.022,d.length()),brass);m.position.copy(a).addScaledVector(d,.5);m.quaternion.setFromUnitVectors(p(0,1,0),d.normalize())};
 const a=p(-.98,-.02,-.3),b=p(-1.18,.62,-.3),c=p(-.62,1.12,-.22);add(g,cyl(.17,.19,.05),pink,a.x,-.03,a.z);rod(a,b);rod(b,c);add(g,new T.SphereGeometry(.045,24,16),pink,b.x,b.y,b.z);
 const sh=G();add(sh,new T.LatheGeometry([[.05,.2],[.09,.16],[.13,.06],[.27,-.18],[.255,-.18],[.12,.04],[.05,.1]].map(q=>new T.Vector2(...q)),48),mat('#e8476f',.35,{side:T.DoubleSide,clearcoat:.6}));
 const bulb=add(sh,new T.SphereGeometry(.085,24,16),new T.MeshBasicMaterial({color:'#fff3c4'}),0,-.06,0);bulb.castShadow=false;
 const beam=tex(8,128,(k,w,h)=>{const q=k.createLinearGradient(0,0,0,h);q.addColorStop(0,'rgba(255,236,170,.42)');q.addColorStop(1,'rgba(255,236,170,0)');k.fillStyle=q;k.fillRect(0,0,w,h)});
 const cone=new T.Mesh(cyl(.25,.58,.95,true),new T.MeshBasicMaterial({map:beam,transparent:true,depthWrite:false,side:T.DoubleSide,toneMapped:false}));cone.position.y=-.65;sh.add(cone);
 sh.position.copy(c);sh.rotation.z=.3;g.add(sh);const pl=new T.PointLight('#ffdf9a',2.2,2.6);pl.position.set(-.5,.75,-.1);g.add(pl);
 // plant
 add(g,cyl(.13,.1,.2),mat('#ffffff',.6),1.08,.05,.3);for(let i=0;i<9;i++){const l=add(g,new T.SphereGeometry(.12,20,14),mat(i%2?'#2f8f5b':'#58b56f',.6),1.08+Math.cos(i*2.4)*.09,.25+i*.022,.3+Math.sin(i*2.4)*.09);l.scale.set(.42,1.25,.22);l.rotation.set(Math.sin(i*2.4)*.8,-i*2.4,-Math.cos(i*2.4)*.8)}
 g.position.y=.08;g.userData.pitch=.28;g.userData.yaw=-.35;return g},

cans(){const g=G(),tin=metal('#dfe4e8');
 const can=(c1,word)=>{const k=G(),pts=[[0,-.6],[.42,-.6],[.45,-.58],[.45,-.54],[.42,-.52]];for(let i=0;i<=40;i++)pts.push([.42+(i%4<2?.008:-.008),-.5+i*.025]);pts.push([.42,.52],[.45,.54],[.45,.58],[.42,.6],[.4,.58],[.4,-.55],[0,-.55]);
  add(k,new T.LatheGeometry(pts.map(q=>new T.Vector2(...q)),64),mat('#dfe4e8',.25,{metalness:1,side:T.DoubleSide}));
  const lab=tex(1024,340,(c,w,h)=>{c.fillStyle=c1;c.fillRect(0,0,w,h);c.fillStyle='#fff8e6';c.fillRect(0,18,w,12);c.fillRect(0,h-30,w,12);c.textAlign='center';c.textBaseline='middle';c.direction='rtl';c.font='700 210px Karantina,Arial';c.fillText(word,w*.25,h/2+6);c.fillText(word,w*.75,h/2+6)});
  add(k,cyl(.436,.436,.86,true),new T.MeshPhysicalMaterial({map:lab,roughness:.45}));return k};
 const a=can('#d81e63','מוען'),b=can('#f0b90f','נמען');
 a.position.set(.92,.5,0);a.rotation.set(.32,-Math.PI/2,-.28);b.position.set(-.92,-.5,.1);b.rotation.set(.32,-Math.PI/2+.1,.22);
 for(const k of[a,b]){k.scale.setScalar(1.12);g.add(k)}
 g.updateMatrixWorld(true);const pa=a.localToWorld(new T.Vector3(0,-.6,0)),pb=b.localToWorld(new T.Vector3(0,-.6,0));
 const pts=[pa.toArray(),[pa.x-.08,pa.y-.3,pa.z-.05],[.55,-.62,.1],[.1,-.95,.35]];for(let i=0;i<=18;i++){const t=i/18*Math.PI*2;pts.push([.1-.32*Math.sin(t)-.12*i/18,-.68-.27*Math.cos(t),.35-.25*i/18])}
 pts.push([-.35,-1.25,.05],[pb.x+.05,pb.y-.28,pb.z],pb.toArray());
 add(g,tube(pts,.022,260),mat('#fff3d6',.8));for(const q of[pa,pb])add(g,new T.SphereGeometry(.05,24,16),mat('#fff3d6',.8),q.x,q.y,q.z);
 g.position.y=.12;const o=G();o.add(g);o.userData.pitch=.1;o.userData.yaw=.15;return o},

phone(){const g=G();add(g,box(1.32,2.66,.16,.08),metal('#e9ecf2'));add(g,box(1.27,2.61,.165,.08),mat('#0d1020',.2,{clearcoat:1}));
 const sc=tex(620,1270,(c,w,h)=>{c.beginPath();c.roundRect(0,0,w,h,70);c.clip();c.fillStyle='#fdf6e8';c.fillRect(0,0,w,h);c.direction='rtl';c.fillStyle='#12298c';c.font='700 128px Karantina,Arial';c.fillText('מה חדש?',w-44,176);
  const cols=['#ff5d8f','#3f78f5','#f2cf1d','#1c9a92'];cols.forEach((k,i)=>{c.fillStyle=k;c.beginPath();c.arc(w-100-i*142,290,54,0,7);c.fill()});
  c.fillStyle='#3f78f5';c.beginPath();c.roundRect(40,390,w-80,520,40);c.fill();c.fillStyle='#f2cf1d';c.beginPath();c.arc(420,560,84,0,7);c.fill();c.fillStyle='#12298c';c.beginPath();c.moveTo(40,870);c.quadraticCurveTo(200,560,370,800);c.quadraticCurveTo(470,660,w-40,840);c.lineTo(w-40,870);c.quadraticCurveTo(w-40,910,w-80,910);c.lineTo(80,910);c.quadraticCurveTo(40,910,40,870);c.fill();
  c.fillStyle='#d9d3c4';[960,1010].forEach((y,i)=>c.fillRect(190+i*130,y,w-234-i*130,26));c.fillStyle='#ff5d8f';c.beginPath();c.roundRect(40,1100,w-80,110,55);c.fill();c.fillStyle='#fff';c.textAlign='center';c.font='700 74px Karantina,Arial';c.fillText('לגלול עוד קצת',w/2,1180)});
 const s=add(g,new T.PlaneGeometry(1.2,2.46),new T.MeshBasicMaterial({map:sc,transparent:true,toneMapped:false}),0,0,.0845);s.castShadow=false;s.receiveShadow=false;
 add(g,cyl(.035,.035,.004),mat('#05060c',.1),0,1.14,.087,Math.PI/2);
 add(g,box(.62,.62,.05,.024),mat('#1b2142',.2,{clearcoat:1}),.24,.9,-.09);for(const[x,y]of[[.1,1.03],[.38,.77]])add(g,cyl(.13,.13,.06),mat('#05060c',.05,{clearcoat:1}),x,y,-.12,Math.PI/2);
 const h=new T.Shape();h.moveTo(0,-.36);h.bezierCurveTo(-.55,.0,-.42,.38,-.18,.36);h.bezierCurveTo(-.06,.35,0,.26,0,.2);h.bezierCurveTo(0,.26,.06,.35,.18,.36);h.bezierCurveTo(.42,.38,.55,.0,0,-.36);
 g.userData.floaters=[add(g,ext(h,.14,.06),mat('#ff4f86',.25,{clearcoat:1}),1.02,.72,.32,0,-.25,-.2)];
 const bb=G();add(bb,ext(bubble(.86,.52),.1,.04),mat('#ffffff',.35,{clearcoat:.5}));for(const x of[-.2,0,.2])add(bb,new T.SphereGeometry(.06,24,16),mat('#12298c',.4),x,0,.09);bb.position.set(-.98,.62,.36);bb.rotation.set(0,.25,.1);g.add(bb);g.userData.floaters.push(bb);
 const cu=new T.Shape([[0,0],[0,-.78],[.18,-.6],[.3,-.87],[.42,-.81],[.3,-.55],[.54,-.53]].map(q=>new T.Vector2(...q)));g.userData.floaters.push(add(g,ext(cu,.1,.035),mat('#f2cf1d',.3,{clearcoat:1}),.62,-.42,.36,0,-.2,.05));
 g.scale.setScalar(.98);g.userData.yaw=-.4;g.userData.pitch=.06;return g},

head(){const g=G(),s=new T.Shape();s.moveTo(-.62,-1.5);s.bezierCurveTo(-.5,-1.1,-.55,-.8,-.85,-.5);s.bezierCurveTo(-1.35,.05,-1.3,1.45,.0,1.5);s.bezierCurveTo(.72,1.5,1.0,1.0,.93,.52);s.bezierCurveTo(.9,.38,.98,.28,1.18,-.06);s.bezierCurveTo(1.24,-.18,1.12,-.22,.99,-.23);s.bezierCurveTo(.98,-.3,1.1,-.34,1.08,-.42);s.bezierCurveTo(1.06,-.47,1.0,-.47,.98,-.49);s.bezierCurveTo(1.0,-.52,1.07,-.55,1.04,-.63);s.bezierCurveTo(1.0,-.7,.94,-.7,.95,-.78);s.bezierCurveTo(1.0,-1.05,.8,-1.12,.45,-1.06);s.bezierCurveTo(.3,-1.03,.3,-1.2,.38,-1.5);s.closePath();
 const o=new T.Path();o.absarc(-.13,.58,.6,0,Math.PI*2,true);s.holes.push(o);
 add(g,ext(s,.52,.09),mat('#f5cf2b',.38,{clearcoat:.5}));
 const pts=[];for(let i=0;i<150;i++){const t=i/150*Math.PI*2,u=t*13,v=t*8,q=Math.cos(v);pts.push([Math.cos(u)*q*.44,Math.sin(v)*.44,Math.sin(u)*q*.44])}
 const yarn=add(g,tube(pts,.055,900,true),mat('#3f78f5',.75),-.13,.58,0);g.userData.spin=yarn;
 add(g,tube([[.2,.3,.1],[.5,.12,.38],[.72,-.25,.42],[.95,-.42,.3],[1.2,-.44,.1],[1.42,-.3,.02]],.045,120),mat('#3f78f5',.75));
 const bb=G();add(bb,ext(bubble(.82,.56),.14,.05),mat('#ffffff',.35,{clearcoat:.5}));for(const[y,w]of[[.1,.5],[-.09,.32]])add(bb,box(w,.075,.05,.024),mat('#1c9a92',.4),(.5-w)/2,y,.13);bb.position.set(1.55,.1,.05);g.add(bb);g.userData.floaters=[bb];
 g.scale.setScalar(.86);g.position.x=-.22;const w=G();w.add(g);w.userData={...g.userData,yaw:-.35,pitch:.05};return w},

note(){const g=G(),pg=tex(900,1160,(c,w,h)=>{c.fillStyle='#fffdf6';c.fillRect(0,0,w,h);c.fillStyle='#bfd3f2';for(let y=250;y<h-40;y+=74)c.fillRect(0,y,w,4);c.fillStyle='#ee6c94';c.fillRect(w-110,0,5,h);c.direction='rtl';c.fillStyle='#2a1030';c.font='700 170px Karantina,Arial';c.fillText('שאלת המחקר',w-140,196);
  c.strokeStyle='#2a1030';c.lineWidth=9;c.lineCap='round';[600,520,610,380].forEach((l,i)=>{const y=306+i*74;c.beginPath();for(let x=0;x<l;x+=6)c.lineTo(w-150-x,y+Math.sin(x*.11+i)*13*(Math.sin(x*.043+i*2)>-.75?1:0));c.stroke()});
  c.fillStyle='#f7dd3f';c.fillRect(w-150-520,640,520,70);c.fillStyle='#2a1030';c.font='700 100px Karantina,Arial';c.fillText('(כהן, 2024)',w-190,706);c.strokeStyle='#1c7d76';c.lineWidth=14;c.beginPath();c.moveTo(130,1040);c.lineTo(130,800);c.moveTo(130,1040);c.lineTo(620,1040);c.stroke();[['#1c9a92',90],['#3f78f5',150],['#dc3a72',215]].forEach(([k,b],i)=>{c.fillStyle=k;c.fillRect(190+i*140,1033-b,92,b)})});
 add(g,box(1.96,2.5,.05,.024),mat('#d81e63',.45,{clearcoat:.4}),0,0,-.1);add(g,box(1.86,2.4,.13,.012),mat('#f7f0df',.8),0,0,0);
 const f=add(g,new T.PlaneGeometry(1.84,2.38),new T.MeshPhysicalMaterial({map:pg,roughness:.85}),0,0,.067);f.castShadow=false;
 for(let i=0;i<11;i++){add(g,new T.TorusGeometry(.115,.02,12,36),metal('#d5d9e0'),-.8+i*.16,1.22,-.02,0,Math.PI/2,0)}
 const p=G(),hx=(a,b,h)=>new T.CylinderGeometry(a,b,h,6);add(p,hx(.105,.105,1.7),mat('#f2c81d',.35,{clearcoat:.7,flatShading:true}),0,.1,0);add(p,cyl(.107,.107,.16),metal('#cfd6dc'),0,1.02,0);add(p,cyl(.1,.1,.18),mat('#ff6f96',.7),0,1.18,0);add(p,cyl(.1,.035,.24),mat('#e9c592',.7),0,-.87,0);add(p,cyl(.036,.004,.09),mat('#2a1030',.4),0,-1.03,0);
 p.position.set(.62,-.28,.42);p.rotation.set(.22,0,-.62);g.add(p);g.userData.floaters=[p];g.scale.setScalar(1.02);g.userData.yaw=.35;g.userData.pitch=.12;return g},

news(){const g=G(),pg=tex(1000,1300,(c,w,h)=>{c.fillStyle='#fbf8ee';c.fillRect(0,0,w,h);c.direction='rtl';c.fillStyle='#16201a';c.textAlign='center';c.font='700 230px Karantina,Arial';c.fillText('העיתון',w/2,215);c.fillRect(50,250,w-100,8);c.fillRect(50,268,w-100,3);
  c.textAlign='right';c.font='700 150px Karantina,Arial';c.fillText('כותרת טובה',w-56,420);c.fillText('תופסת במבט',w-56,550);
  c.fillStyle='#17803d';c.fillRect(56,610,520,380);c.fillStyle='#f5cf2b';c.beginPath();c.arc(430,740,64,0,7);c.fill();c.fillStyle='#0d4a24';c.beginPath();c.moveTo(56,990);c.lineTo(220,760);c.lineTo(340,900);c.lineTo(420,820);c.lineTo(576,990);c.fill();
  c.fillStyle='#b9b6a8';for(let y=620;y<1250;y+=34)c.fillRect(620,y,324-(y%5)*22,15);for(let y=1030;y<1250;y+=34){c.fillRect(326,y,250-(y%4)*20,15);c.fillRect(56,y,240-(y%3)*24,15)}});
 const sheet=(m,z,dx,rot)=>{const q=new T.PlaneGeometry(2,2.6,40,1),p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,Math.sin((x+1)*1.9)*.13)}q.computeVertexNormals();const o=add(g,q,m,dx,0,z,0,0,rot);return o};
 const paper=new T.MeshPhysicalMaterial({color:'#ece7d8',roughness:.9,side:T.DoubleSide});
 sheet(paper,-.09,.09,-.05);sheet(paper,-.05,.05,-.028);sheet(paper,-.02,.02,-.012);sheet(new T.MeshPhysicalMaterial({map:pg,roughness:.85}),0,0,0);
 const k=G();add(k,cyl(.13,.09,1.15),mat('#1b1d22',.35,{clearcoat:.8}),0,-.55,0);add(k,cyl(.17,.14,.1),metal('#d5d9e0'),0,.06,0);add(k,new T.SphereGeometry(.24,40,28),mat('#3a3f48',.55,{metalness:.6}),0,.27,0);add(k,new T.TorusGeometry(.243,.018,12,48),metal('#d5d9e0'),0,.27,0,Math.PI/2);
 const mesh=new T.Mesh(new T.SphereGeometry(.246,26,18),new T.MeshBasicMaterial({color:'#aeb5bf',wireframe:true}));mesh.position.y=.27;k.add(mesh);
 const fl=new T.MeshPhysicalMaterial({roughness:.4,map:tex(256,256,(c,w,h)=>{c.fillStyle='#d81e63';c.fillRect(0,0,w,h);c.fillStyle='#fff';c.direction='rtl';c.textAlign='center';c.font='700 118px Karantina,Arial';c.fillText('חדשות',w/2,168)})});add(k,new T.BoxGeometry(.4,.36,.4),fl,0,-.2,0);
 k.position.set(.82,-.3,.62);k.rotation.set(.12,-.2,-.38);g.add(k);g.userData.floaters=[k];g.userData.yaw=.3;g.userData.pitch=.08;return g},

camera(){const g=G(),blk=mat('#23222b',.75),sil=metal('#dfe3ea'),pur=mat('#f5cf2b',.4,{clearcoat:.6}),dk=mat('#101016',.3,{clearcoat:1});
 add(g,box(2.5,1.2,.66,.12),blk);add(g,box(2.5,.34,.67,.1),sil,0,.58,0);add(g,box(2.52,.09,.68,.03),pur,0,.36,0);
 const pr=new T.Shape([[-.52,0],[.52,0],[.34,.36],[-.34,.36]].map(q=>new T.Vector2(...q)));add(g,ext(pr,.46,.04),sil,0,.76,0);add(g,box(.5,.2,.03,.012),mat('#f4f7ff',.15,{clearcoat:1}),0,.93,.29);
 const L=(a,b,h,m,z)=>add(g,cyl(a,b,h),m,.12,-.08,z,Math.PI/2);L(.66,.7,.14,sil,.38);L(.58,.6,.34,dk,.6);for(let i=0;i<30;i++){const t=i/30*Math.PI*2;add(g,box(.05,.05,.17,.012),blk,.12+Math.cos(t)*.6,-.08+Math.sin(t)*.6,.62,0,0,t)}
 L(.605,.605,.035,pur,.75);L(.54,.57,.16,dk,.84);
 add(g,new T.TorusGeometry(.5,.05,20,64),sil,.12,-.08,.92);
 const gl=add(g,new T.SphereGeometry(.62,48,32,0,Math.PI*2,0,.82),new T.MeshPhysicalMaterial({color:'#27137a',roughness:.03,metalness:.2,clearcoat:1,iridescence:1,iridescenceIOR:1.6}),.12,-.08,.5,Math.PI/2);gl.castShadow=false;
 for(const[x,y,q]of[[-.06,.12,.09],[.32,-.26,.045]]){const d=new T.Mesh(new T.CircleGeometry(q,32),new T.MeshBasicMaterial({color:'#fff',transparent:true,opacity:.8}));d.position.set(x,y,q>.06?1.075:1.06);g.add(d)}
 add(g,cyl(.2,.2,.13),sil,-.88,.81,0);add(g,cyl(.13,.13,.08),mat('#d81e63',.3,{clearcoat:1}),-.88,.9,0);
 add(g,cyl(.23,.23,.15),dk,.9,.82,0);for(let i=0;i<20;i++){const t=i/20*Math.PI*2;add(g,box(.03,.13,.03,.01),sil,.9+Math.cos(t)*.23,.82,Math.sin(t)*.23)}
 add(g,cyl(.05,.05,.03),mat('#d81e63',.3,{emissive:'#d81e63',emissiveIntensity:.5}),-.96,.12,.335,Math.PI/2);
 add(g,tube([[-1.25,.5,0],[-1.5,.2,.1],[-1.5,-.5,.25],[-1,-.98,.35],[-.1,-1.02,.5],[.8,-1.08,.35],[1.45,-.7,.15],[1.52,.1,.05],[1.25,.5,0]],.045,200),mat('#d81e63',.7));
 g.scale.setScalar(.98);g.position.y=.05;const w=G();w.add(g);w.userData.yaw=-.4;w.userData.pitch=.14;return w}
};

// ---------- stage ----------
const shT=tex(256,256,(c)=>{const q=c.createRadialGradient(128,128,0,128,128,128);q.addColorStop(0,'rgba(0,0,0,.5)');q.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=q;c.fillRect(0,0,256,256)});
const blob=new T.Mesh(new T.PlaneGeometry(3,.9),new T.MeshBasicMaterial({map:shT,transparent:true,depthWrite:false,toneMapped:false}));blob.position.set(0,-1.78,-.6);S.add(blob);
await Promise.race([Promise.all([document.fonts.load('700 80px Karantina','אבגדה'),document.fonts.load('700 80px Karantina','2024')]).catch(()=>{}),new Promise(r=>setTimeout(r,2500))]);
const made={};
function get(i){if(!made[i]){const o=make[slides[i].make]();o.visible=false;for(const f of o.userData.floaters||[])f.userData.y=f.position.y;const w=G();w.add(o);w.userData=o.userData;o.userData={};o.visible=true;w.visible=false;S.add(w);made[i]=w}return made[i]}
let yaw=0,pitch=0,vy=0,drag=null,out=null,inn=1,dirn=1,time=0;
function pick(i,d){if(out)out.visible=false;out=active;active=get(i);active.visible=true;yaw=pitch=vy=0;inn=still?1:0;dirn=d;if(still&&out){out.visible=false;out=null}}
let active=get(first);active.visible=true;

function size(){const w=cv.clientWidth,h=cv.clientHeight;R.setSize(w,h,false);cam.aspect=w/h;const f=Math.tan(cam.fov*Math.PI/360),need=Math.max(1.98/f,1.98/(f*cam.aspect));cam.position.set(0,.05,need+.8);cam.lookAt(0,0,0);cam.updateProjectionMatrix()}
new ResizeObserver(size).observe(cv);size();
cv.onpointerdown=e=>{drag=[e.clientX,e.clientY];cv.setPointerCapture(e.pointerId)};
cv.onpointermove=e=>{if(!drag)return;vy=(e.clientX-drag[0])*.011;yaw+=vy;pitch=Math.max(-.6,Math.min(.8,pitch+(e.clientY-drag[1])*.006));drag=[e.clientX,e.clientY]};
cv.onpointerup=cv.onpointercancel=()=>drag=null;
const ease=t=>1-Math.pow(1-t,4);
function frame(dt){time+=dt;const u=active.userData;
 if(!drag){yaw+=vy;vy*=Math.pow(.04,dt)}
 inn=Math.min(1,inn+dt*1.25);const e=ease(inn),bob=still?0:Math.sin(time*1.4)*.05;
 active.rotation.set((u.pitch||0)+pitch,(u.yaw||0)+yaw+(still?0:Math.sin(time*.6)*.3)+(1-e)*-3.2*dirn,0);
 active.position.set((1-e)*-3.4*dirn,bob,0);active.scale.setScalar(.35+.65*e);
 if(out){const k=Math.min(1,inn*2);out.position.x=k*k*4.4*dirn;out.rotation.y+=dt*5*dirn;out.scale.setScalar(1-.6*k);if(k>=1){out.visible=false;out=null}}
 if(!still){(u.floaters||[]).forEach((f,i)=>f.position.y=f.userData.y+Math.sin(time*1.7+i*1.9)*.045);if(u.spin)u.spin.rotation.set(time*.25,time*.4,0)}
 blob.scale.setScalar((1-bob*1.6)*(.5+.5*e));R.render(S,cam)}

/* draw only while the stage is on screen */
let last=performance.now(),seen=true;
const loop=n=>{const dt=Math.min(.05,(n-last)/1000);last=n;frame(dt)};
const run=()=>{last=performance.now();R.setAnimationLoop(seen&&!document.hidden?loop:null)};
new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;run()}).observe(cv);
document.addEventListener('visibilitychange',run);run();
slides.forEach((_,i)=>setTimeout(()=>get(i),700+i*300));
return {pick,frame,R};
}
