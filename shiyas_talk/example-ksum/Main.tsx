// The KSUM reel's scene: what appears, where and on which frame. Everything here is content; the look lives in ui.tsx, props3d.tsx and lib.ts.
import React from 'react';import {useCurrentFrame,interpolate,Easing,random} from 'remotion';
import {C,TOTAL,cl,floorY,gap,hand,io,lerp,pop,top,two} from './lib';
import {Cross,EX as ex,Fly,Hero,Light,Note,Rail,Reel,Row,Slab,Tick,WARM,ff,held} from './ui';
import {At,BARS,Bar,Bulb,Chest,Coin,CoinRain,PW,Phone,Scene3D,Warn,useModels} from './props3d';

/** cards attached to hands - stage coordinates */
const HandCards:React.FC<{f:number}>=({f})=>{const bob=Math.sin(f/13)*5;const o:React.ReactNode[]=[];
 // "Kerala Startup Mission": card held between both palms
 if(f>=234&&f<326)o.push(held(f,'ks',236,325,236,326,400,372,-30,'cream',372,<><div style={{...ff(600),fontSize:50,letterSpacing:13,paddingLeft:13,lineHeight:1.1,color:C.brown}}>KERALA</div><div style={{...ff(800,100),fontSize:84,lineHeight:1}}>STARTUP<br/>MISSION</div><div style={{height:4,width:'74%',background:C.gold,borderRadius:3,margin:'6px 0 12px'}}/><div style={{...ff(600),fontSize:31,lineHeight:1,color:'#5b4a35'}}>Government of Kerala</div></>));
 // "Innovation Grant": card floating over the left palm
 if(f>=410&&f<488){const a=hand('A',f,414,487,3);o.push(<Slab key="ig" x={Math.min(a.x+70,206)} y={a.y-326+bob} w={316} h={214} k={io(f,416,488,4)} ry={16+4*Math.sin(f/18)} rx={5} rz={-3}><div style={{...ff(500),fontSize:50,lineHeight:1.1,color:C.brown}}>Innovation</div><div style={{...ff(800,110),fontSize:80,lineHeight:1}}>GRANT</div></Slab>);}
 // "not a LOAN": red card, stamped with a cross, then flicked off screen by the hand
 if(f>=548&&f<590){const b=hand('B',f,540,565,1);const z=Math.max(0,f-566);const k=pop(f,551);const st=pop(f,562,10,320);o.push(<Slab key="ln" x={b.x+112+z*z*5.2} y={Math.min(b.y-104,top('B',f,540,565)-98)+bob-z*5} w={330} h={172} k={k} tone="red" rz={-6+z*3.2} ry={-12} rx={5}><div style={{...ff(800,110),fontSize:94,lineHeight:1.05}}>LOAN</div><div style={{position:'absolute',inset:0,display:'flex',alignItems:'center',justifyContent:'center',opacity:Math.min(1,st),transform:`scale(${2-st})`}}><Cross s={210} c="#2b0603"/></div></Slab>);}
 // "no repayment": green card between the palms
 if(f>=654&&f<702)o.push(held(f,'rp',646,701,655,702,360,246,-62,'green',360,<><div style={{...ff(700),fontSize:44,lineHeight:1.2,whiteSpace:'nowrap',paddingTop:6}}>തിരിച്ചടവ്</div><div style={{...ff(800,110),fontSize:150,lineHeight:.98}}>₹0</div></>));
 // three stages counted on three fingers: each card leaves its fingertip and lines up above
 if(f>=826&&f<897){[[8,836,'IDEA','Idea മാത്രം'],[12,848,'PRODUCT','Prototype → Product'],[16,860,'SCALE-UP','Business വളർത്താൻ']].forEach(([j,at,t,s]:any,i)=>{const h=hand('A',f,826,895,2).p[j];const p=pop(f,at,15,120);const e=lerp(f,[887,896],[0,1],Easing.in(Easing.quad));const tx=225+i*315,ty=650;const x=h[0]+(tx-h[0])*p,y=h[1]+(ty-h[1])*p-e*200-Math.sin(Math.PI*Math.min(1,p))*70;o.push(<Slab key={'st'+i} x={x} y={y+Math.sin(f/12+i)*5} w={292} h={206} k={Math.min(1.05,p)*(1-e*.65)} tone={i===0?'cream':i===1?'gold':'green'} ry={(i-1)*-10} rx={6} pad="0 10px"><div style={{...ff(800,96),fontSize:t.length>7?54:60,lineHeight:1.1}}>{t}</div><div style={{...ff(600),fontSize:s.length>16?27:31,lineHeight:1.3,whiteSpace:'nowrap'}}>{s}</div></Slab>)});}
 // amount card over the right hand
 if(f>=990&&f<1049){const b=hand('B',f,1000,1048,3);o.push(<Slab key="i3" x={Math.max(b.x-64,874)} y={top('B',f,1000,1048)-108+bob} w={304} h={204} k={io(f,1000,1049,4)} ry={-14} rx={5} rz={2}><div style={{...ff(600),fontSize:38,lineHeight:1.15,color:C.brown}}>Idea Grant</div><div style={{...ff(800),fontSize:62,lineHeight:1.1,whiteSpace:'nowrap'}}>₹3 ലക്ഷം</div><div style={{...ff(600),fontSize:34,lineHeight:1.1}}>വരെ</div></Slab>);}
 // "no company registration needed": the words are struck through, then a green chip gives the short answer
 if(f>=1070&&f<1132){const a=hand('A',f,1070,1131,3);const st=lerp(f,[1094,1102],[0,100]);o.push(<Slab key="cr" x={Math.min(Math.max(a.x+118,194),198)} y={top('A',f,1070,1131)-128+bob} w={324} h={244} k={io(f,1080,1132,4)} ry={14} rx={5} rz={-2} pad="0 10px"><div style={{position:'relative',...ff(800),fontSize:50,lineHeight:1.06}}>Company<br/>Registration<div style={{position:'absolute',left:-4,top:'44%',height:9,borderRadius:5,width:`${st*1.03}%`,background:C.red,transform:'rotate(-5deg)'}}/></div><div style={{marginTop:12,background:C.green,borderRadius:12,padding:'9px 12px 3px',...ff(700),fontSize:28,lineHeight:1.2,whiteSpace:'nowrap',transform:`scale(${pop(f,1102)})`}}>Apply ചെയ്യാൻ വേണ്ട</div></Slab>);}
 // amounts between the palms: gold cards, the number counts up as it lands
 const eng='0 2px 0 rgba(255,255,255,.6),0 -1px 0 rgba(70,35,0,.5)';
 if(f>=1284&&f<1339)o.push(held(f,'m7',1285,1338,1285,1339,360,300,-30,'gold',380,<><div style={{...ff(800,110),fontSize:176,lineHeight:.95,paddingTop:14,textShadow:eng}}>₹{Math.round(lerp(f,[1285,1296],[1,7]))}</div><div style={{...ff(800),fontSize:50,lineHeight:1.2,whiteSpace:'nowrap',textShadow:eng}}>ലക്ഷം വരെ</div></>));
 if(f>=1446&&f<1504)o.push(held(f,'m12',1444,1503,1447,1504,640,240,-30,'gold',680,<><div style={{...ff(800),fontSize:116,lineHeight:1.12,whiteSpace:'nowrap',paddingTop:12,textShadow:eng}}>₹{Math.round(lerp(f,[1448,1461],[7,12]))} ലക്ഷം</div><div style={{...ff(700),fontSize:46,lineHeight:1,textShadow:eng}}>വരെ</div></>));
 if(f>=1606&&f<1652){const a=hand('A',f,1616,1651,3);o.push(<Slab key="s15" x={a.x+92} y={top('A',f,1616,1651)-122+bob} w={392} h={230} k={io(f,1612,1652,3)} ry={14} rx={5} rz={-2} tone="green"><div style={{...ff(700),fontSize:42,lineHeight:1.15}}>Scale-Up Grant</div><div style={{...ff(800),fontSize:70,lineHeight:1.1,whiteSpace:'nowrap'}}>₹15 ലക്ഷം</div><div style={{...ff(600),fontSize:34,lineHeight:1.1}}>വരെ</div></Slab>);}
 // "not everyone gets it": one outcome over each hand, green and red
 if(f>=1760&&f<1794){const t=two(f,1768,1793,2);[['A','SELECTED','green'],['B','NOT SELECTED','red']].forEach(([n,tx,tone]:any,i)=>{const h=i?t.b:t.a;o.push(<Slab key={n} x={h.x+(i?-20:-4)} y={h.y-252+bob*(i?-1:1)} w={262} h={196} k={io(f,1766+i*3,1794,3)} tone={tone} ry={i?-12:12} rx={5} pad="0 8px"><div style={{height:92,width:92,display:'flex',justifyContent:'center',alignItems:'center'}}>{i?<Cross s={84}/>:<Tick c={C.ink} w={92}/>}</div><div style={{...ff(800,90),fontSize:34,whiteSpace:'nowrap'}}>{tx}</div></Slab>)});}
 // the portal: a browser window that leans toward the pointing finger; its button pulses on "have a look"
 if(f>=2258&&f<2328){const a=hand('A',f,2268,2327,4);const dx=(a.p[8][0]-660)*.25,dy=(a.p[8][1]-1130)*.25;o.push(<Slab key="po" x={774+dx*.5} y={742+dy*.5} w={452} h={424} k={io(f,2264,2328,4)} ry={-13} rx={4} rz={1} pad="0"><div style={{position:'absolute',left:0,right:0,top:0,height:78,background:'#20242C',display:'flex',alignItems:'center',gap:9,padding:'0 18px'}}>{['#FF5F57','#FEBC2E','#28C840'].map(c=><div key={c} style={{width:15,height:15,borderRadius:9,background:c}}/>)}<div style={{flex:1,marginLeft:8,height:48,borderRadius:24,background:'#3A404B',color:'#fff',...ff(600,92),fontSize:27,display:'flex',alignItems:'center',justifyContent:'center',paddingTop:4}}>grants.startupmission.in</div></div>
 <div style={{marginTop:78,...ff(700),fontSize:32,color:C.brown,lineHeight:1.2}}>Kerala Startup Mission</div><div style={{...ff(800),fontSize:56,lineHeight:1.08,margin:'10px 0 22px'}}>Innovation<br/>Grant Portal</div><div style={{width:'76%',height:78,borderRadius:18,background:C.green,display:'flex',alignItems:'center',justifyContent:'center',...ff(800),fontSize:38,paddingTop:5,boxSizing:'border-box',transform:`scale(${1+.06*Math.sin(Math.max(0,f-2296)/3)*Math.exp(-Math.max(0,f-2296)/9)})`}}>ഒന്ന് നോക്കൂ →</div></Slab>);}
 // "send me a DM": message bubble leaves the hand, a red "1" badge pops on it
 if(f>=2402&&f<2442){const a=hand('A',f,2404,2418,1);const p=pop(f,2406,14,130);const x=872+(800-872)*p,y=a.y-120+(764-(a.y-120))*p;o.push(<div key="dm"><Slab x={x} y={y+bob} w={356} h={236} k={io(f,2405,2442,4)} tone="gold" ry={-12} rx={5} rz={3} r={60}><div style={{...ff(800,115),fontSize:150,lineHeight:1,paddingTop:14}}>DM</div><div style={{...ff(700),fontSize:38,lineHeight:1}}>Shiyas.tech</div></Slab><div style={{position:'absolute',left:x+92,top:y-150,width:68,height:68,borderRadius:40,background:C.red,color:'#fff',...ff(800),fontSize:44,display:'flex',alignItems:'center',justifyContent:'center',transform:`scale(${io(f,2422,2442,4)})`,boxShadow:'0 8px 20px rgba(0,0,0,.5)'}}>1</div></div>);}
 return<>{o}</>};

/** chest placement, shared with the light that leaves it */
const chest=(f:number)=>{const a=hand('A',f,158,228,3);return{x:Math.min(222,Math.max(208,a.p[8][0]+36)),y:Math.min(...a.p.map(p=>p[1]))-34,open:f<190?0:Math.min(1.08,pop(f,190,11,90)),k:io(f,152,229,4)}};
/** 3D props in the hands */
const Objects:React.FC<{f:number}>=({f})=>{
 const bob=Math.sin(f/13)*7,sw=Math.sin(f/24);const els:React.ReactNode[]=[];
 // HOOK - idea in one palm; money shows up in the other palm and vanishes on "ഇല്ല"
 if(f>=34&&f<120){const a=hand('A',f,30,118);const k=io(f,38,112);const on=f<82?pop(f,44):lerp(f,[82,92],[1,.0]);els.push(<At key="b1" x={Math.max(a.x+44,128)} y={a.y-a.s*.28-112+bob} s={226*k} r={[.08,sw*.35,-.1]}><Bulb on={on*(f>82&&f<90?.6+.4*Math.sin(f*2.6):1)}/></At>);}
 if(f>=64&&f<96){const b=hand('B',f,64,118);const gone=lerp(f,[81,92],[0,1]);[0,1,2].forEach(i=>{const k=pop(f,66+i*2)*(1-gone);els.push(<At key={'c'+i} x={b.x-12+(i-1)*(20+gone*150)} y={b.y-b.s*.22-70-i*42+bob-gone*110*(i+1)*.6} s={138*k} r={[.35+gone*2,f*.07+i*1.3+gone*3,.12*(i-1)]}><Coin o={1-gone}/></At>)});}
 // HIDDEN TREASURE - floats over the raised fingertip, rattles, unlocks on "എത്രപേർക്ക് അറിയാം?", coins fly out
 if(f>=150&&f<229){const{x,y,open,k}=chest(f);const sh=f>174&&f<192?Math.sin(f*2.4)*.05*Math.sin((f-174)/18*Math.PI):0;els.push(<At key="k" x={x} y={y+bob*.6} s={338*k} r={[.36,.34+.1*Math.sin((f-150)/22)-(1-pop(f,152))*2.2,sh]}><Chest open={open} f={f}/></At>);
  if(f>=197)Array.from({length:16},(_,i)=>{const d=(f-197-random('cd'+i)*9)/30;if(d<0)return null;const vx=-95+random('cv'+i)*235,vy=560+random('cy'+i)*330;els.push(<At key={'cb'+i} x={x+(random('c0'+i)-.5)*130+vx*d} y={y-170-vy*d+820*d*d} z={160} s={(46+random('cs'+i)*26)*Math.min(1,d*9)} r={[d*9+i,d*7+i*2,0]}><Coin/></At>)})}
 // GRANT coin in palm
 if(f>=598&&f<627){const a=hand('A',f,600,626);const k=io(f,603,627,4);els.push(<At key="g" x={a.x+26} y={a.y-a.s*.2-112+bob} s={196*k} r={[.12,(1-k)*5+.55*Math.sin((f-600)/7),0]}><Coin/></At>);}
 // IDEA only - bulb in palm
 if(f>=930&&f<981){const a=hand('A',f,946,980);els.push(<At key="b2" x={a.x+30} y={a.y-a.s*.2-116+bob} s={218*io(f,944,981,4)} r={[.08,sw*.35,-.06]}><Bulb on={pop(f,949)}/></At>);}
 // PROTOTYPE -> PRODUCT: one phone between the palms; sketch on screen, spins, comes back finished
 if(f>=1140&&f<1186){const t=gap(f,1144,1233,5);els.push(<At key="p1" x={t.x} y={Math.min(t.y+34,floorY(f)-Math.min(286,t.w/(PW+.03))/2)+bob*.3} s={Math.min(286,t.w/(PW+.03))*Math.min(1.03,pop(f,1147))} r={[.06,.2*Math.sin(f/10),0]}><Phone done={false}/></At>);}
 if(f>=1186&&f<1234){const t=gap(f,1144,1233,5);const m=lerp(f,[1194,1216],[0,1],(x:number)=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2);const S=Math.min(lerp(f,[1186,1218],[286,384]),t.w/(PW+.03));els.push(<At key="p2" x={t.x} y={Math.min(t.y+34-60*m,floorY(f)-S/2)+bob*.3} s={S} r={[.06,m*2*Math.PI+.2*Math.sin(f/10),0]}><Phone done={m>.5}/></At>);}
 if(f>=1234&&f<1284){const t=two(f,1236,1283);els.push(<At key="p3" x={t.x} y={t.y-196+bob*.5} s={306*io(f,1226,1284,5)} r={[.04,.34*Math.sin((f-1234)/13),0]}><Phone done/></At>);}
 // GROWTH - bars rise behind the sweeping hand
 if(f>=1555&&f<1600){const o=1-lerp(f,[1594,1600],[0,1]);[0,1,2,3,4].forEach(i=>{const g=pop(f,1561+i*3.4,12)*o;els.push(<At key={'r'+i} x={140+i*178} y={1590} s={352} r={[.12,-.3,0]}><Bar x={0} h={(.2+.16*i+(i===4?.82:.02*i*i))*g} c={BARS[i]}/></At>)});}
 // CAUTION on the raised index finger
 if(f>=1664&&f<1716){const a=hand('A',f,1668,1715,3);els.push(<At key="w" x={a.p[8][0]-74} y={a.p[8][1]-152+bob*.6} s={206*io(f,1671,1716,4)} r={[0,.35*Math.sin(f/9),0]}><Warn/></At>);}
 // CALLBACK - the idea from the hook is back in the palm, then over the head: it dims on "no money" and relights on "don't give up"
 if(f>=2090&&f<2118){const a=hand('A',f,2096,2117);els.push(<At key="b3" x={a.x+34} y={a.y-a.s*.2-112+bob} s={214*pop(f,2095)} r={[.08,sw*.35,-.06]}><Bulb on={pop(f,2098)}/></At>);}
 if(f>=2118&&f<2227){const k=io(f,2110,2227,6);const dim=f<2156?lerp(f,[2122,2134],[1,.12]):lerp(f,[2192,2204],[.12,1.15]);els.push(<At key="b4" x={600} y={636+bob} s={250*k} r={[.05,sw*.4,0]}><Bulb on={dim}/></At>);}
 return<Scene3D>{els}</Scene3D>};

/** the treasure's light travels from the chest into the hands and becomes the KSUM card */
const Comet:React.FC<{f:number}>=({f})=>{if(f<218||f>244)return null;const c=chest(Math.min(f,228)),g=gap(Math.max(236,f),236,325);return<>{Array.from({length:12},(_,i)=>{const t=interpolate(f-i*.55,[219,237],[0,1],{...cl,easing:Easing.inOut(Easing.quad)});if(t<=0)return null;const x=c.x+(g.x-c.x)*t,y=c.y-150+(g.y-30-c.y+150)*t-120*Math.sin(Math.PI*t)*(1-t);const burst=f>236&&!i?1+(f-236)*.55:1;const r=(i?58-i*4:84)*burst;return<div key={i} style={{position:'absolute',left:x-r,top:y-r,width:2*r,height:2*r,borderRadius:'50%',mixBlendMode:'screen',opacity:(1-i/13)*interpolate(f,[218,221,236,244],[0,1,1,0],cl),background:'radial-gradient(circle,#FFFBE8 0%,rgba(255,214,110,.9) 22%,rgba(255,160,40,.35) 50%,rgba(255,140,20,0) 72%)'}}/>})}</>};
/** light the objects throw on skin, shirt and desk */
const Spill:React.FC<{f:number}>=({f})=>{const L:[number,number,number,string,number][]=[];if(f>=188&&f<229){const c=chest(f);L.push([c.x-10,c.y+90,330,WARM,.24*Math.min(1,c.open)*c.k])}
 if(f>=44&&f<92){const a=hand('A',f,30,118);L.push([a.x+50,a.y-60,380,WARM,.26*(f<82?pop(f,44):lerp(f,[82,92],[1,0]))])}if(f>=949&&f<981){const a=hand('A',f,946,980);L.push([a.x+30,a.y-70,380,WARM,.26*io(f,949,981,4)])}
 if(f>=1147&&f<1284){const t=two(f,1144,1283);L.push([t.x,t.y-60,360,f<1213?'170,205,255':'70,235,180',.17])}return<>{L.map(([x,y,r,c,o],i)=><Light key={i} x={x} y={y} r={r} c={c} o={o}/>)}</>};

/** screen-space panels behind the speaker */
const Panels:React.FC<{f:number}>=({f})=><>
 {f>=1806&&f<1902&&<Slab x={756} y={524} w={500} h={410} k={io(f,1812,1902,5)} ry={-10} rx={3} pad="0 30px"><div style={{...ff(800),fontSize:42,lineHeight:1.2,width:'100%',textAlign:'left',color:C.brown,marginBottom:6}}>Expert Committee</div>{['Team','Product Innovation','Marketing','Financials','Fund Utilisation'].map((t,i)=><Row key={t} f={f} at={1824+i*7} n={<Tick/>} t={t} size={37} h={58}/>)}</Slab>}
 {f>=1904&&f<2035&&<Slab x={540} y={488} w={780} h={372} k={io(f,1908,2035,5)} rx={4} ry={3*Math.sin(f/25)} pad="0 44px"><div style={{...ff(800),fontSize:50,lineHeight:1.25,width:'100%',textAlign:'left',color:C.brown,marginBottom:4}}>Grant ലഭിക്കാൻ വേണ്ടത്</div><Row f={f} at={1947} n="1" t="Company Registration" size={52} h={80}/><Row f={f} at={1981} n="2" t="KSUM Unique ID" size={52} h={80}/><Row f={f} at={2002} n="+" t="മറ്റ് ആവശ്യമായ രേഖകൾ" size={46} h={76}/></Slab>}</>;

// every range in which something is in the hands / behind the speaker
const HOLD:[number,number][]=[[34,120],[144,326],[410,488],[548,702],[826,896],[930,1049],[1070,1132],[1140,1339],[1434,1504],[1555,1652],[1664,1716],[1760,1794],[2090,2227],[2258,2328],[2402,2442],[2452,2550]];
const HEROS:[number,number][]=[[0,120],[286,398],[604,790],[1236,1504],[1555,1600],[1806,1902],[1904,2035],[2118,2227],[2550,TOTAL]];
export const Main:React.FC=()=>useModels()?<Scene/>:null;
const Scene:React.FC=()=>{const f=useCurrentFrame();const tip=hand('A',f,1940,2020,1).p[8];
 return<Reel f={f} heros={HEROS} hold={HOLD} close={{a:2460,ring:2500,go:2550}}
 behind={<>
 <Hero f={f} a={-14} b={65} y={262} lines={[{t:'ഒരു അടിപൊളി',size:78,w:300},{t:'STARTUP IDEA',size:148,wd:96,c:C.gold,ex},{t:'കയ്യിലുണ്ട്',size:92,w:700,at:40}]}/>
 <Hero f={f} a={65} b={99} y={270} lines={[{t:'പക്ഷേ',size:84,w:300},{t:'FUND ഇല്ല!',size:196,c:C.red,ex:C.redD,at:69}]}/>
 <Hero f={f} a={99} b={120} y={300} lines={[{t:'എന്ത്',size:92,w:300},{t:'ചെയ്യും?',size:190,at:102}]}/>
 <Hero f={f} a={286} b={398} y={f<326?250:268} lines={[{t:'KSUM',size:f<326?300:250,wd:108,c:C.gold,ex}]}/><Hero f={f} a={336} b={398} y={212} lines={[{t:'കേരള സർക്കാരിന്റെ Startup Agency',size:54,w:600}]}/>
 <Hero f={f} a={604} b={702} y={290} lines={[{t:'Loan അല്ല',size:84,w:300},{t:'GRANT ആണ്',size:142,c:C.gold,ex}]}/>
 <Hero f={f} a={745} b={790} y={300} lines={[{t:'നിങ്ങൾ',size:84,w:300},{t:'ഏത് STAGE?',size:164,c:C.gold,ex,at:750}]}/>
 <Hero f={f} a={1241} b={1284} y={372} lines={[{t:'PRODUCTISATION',size:116,wd:92,c:C.gold,ex}]}/>
 <Hero f={f} a={1341} b={1434} y={372} lines={[{t:'WOMEN / TRANSGENDER',size:90,wd:86,c:C.gold,ex},{t:'Founders നയിക്കുന്ന Startups',size:60,w:500,at:1388}]}/>
 <Hero f={f} a={1555} b={1600} y={380} lines={[{t:'GROWTH',size:210,wd:104,c:C.white}]}/>
 {f>=1290&&f<1339&&<CoinRain f={f} a={1290}/>}{f>=1458&&f<1504&&<CoinRain f={f} a={1458}/>}
 <Panels f={f}/></>}
 held={<><Objects f={f}/><HandCards f={f}/><Comet f={f}/></>}
 glow={<Spill f={f}/>}
 front={<>
 <Fly f={f} at={1947} n="1" from={tip} to={[222,466]}/><Fly f={f} at={1981} n="2" from={tip} to={[222,546]}/>
 <Rail f={f} a={892} b={1716} items={[{t:'IDEA',from:0,at:1012,v:'₹3 ലക്ഷം വരെ'},{t:'PRODUCT',from:1132,at:1288,v:f<1452?'₹7 ലക്ഷം വരെ':'₹7–12 ലക്ഷം വരെ'},{t:'SCALE-UP',from:1504,at:1614,v:'₹15 ലക്ഷം വരെ'}]}/>
 <Note f={f} a={1106} b={1186} y={364}>Fund കിട്ടുന്നതിന് മുമ്പ് <b style={{color:C.gold}}>Company + KSUM ID</b> നിർബന്ധം</Note>
 <Note f={f} a={1440} b={1504} y={364}>Women / Transgender <b style={{color:C.gold}}>51% shareholding</b> വേണം</Note>
 <Note f={f} a={1614} b={1714} y={364}>6 മാസത്തിൽ <b style={{color:C.gold}}>₹10 ലക്ഷം revenue</b> അല്ലെങ്കിൽ<br/><b style={{color:C.gold}}>₹30 ലക്ഷം investment</b> വേണം</Note></>}/>};
