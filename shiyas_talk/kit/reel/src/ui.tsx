// House components. Everything a reel in this style is drawn with. Do not restyle per video: change content, not components.
import React from 'react';import {AbsoluteFill,Audio,Freeze,Img,OffthreadVideo,staticFile,useCurrentFrame,interpolate,Easing} from 'remotion';
import capsRaw from './caps.json';import {C,FONT,CUT,Y0,CHAP,PLATE_H,cam,cl,floorY,gap,hand,inn,io,lerp,pop,toScreen} from './lib';
import {BRAND,CAP_FROM} from './scene';
/** font style: weight 100-800, width 75-125 */
export const ff=(w:number,wd=100):React.CSSProperties=>({fontFamily:FONT,fontWeight:w,fontStretch:`${wd}%`,fontFeatureSettings:'"kern"'});
/** stacked hard shadow that gives hero type its extruded depth */
export const extr=(c:string,n=7)=>Array.from({length:n},(_,i)=>`0 ${i+1}px 0 ${c}`).join(',')+`,0 ${n+10}px 34px rgba(0,0,0,.55)`;
/** stage space: children are placed in footage pixels and move with the camera. g adds the footage grade */
export const Stage:React.FC<{f:number;g?:boolean;children:React.ReactNode}>=({f,g,children})=>{const{s,cx,cy}=cam(f);return<div style={{position:'absolute',left:0,top:0,width:1080,height:1920,transformOrigin:'0 0',transform:`translate(${540-cx*s}px,${960-cy*s}px) scale(${s})`,filter:g?'saturate(1.1) contrast(1.05) brightness(1.06)':undefined}}>{children}</div>};
export const Plate:React.FC<{f:number;dir:'cut'|'hand'}>=({f,dir})=><Img src={staticFile(`${dir}/${String(Math.min(f,CUT-1)).padStart(5,'0')}.webp`)} style={{position:'absolute',left:0,top:Y0,width:1080,height:1920-Y0}}/>;

export type Tone='cream'|'red'|'dark'|'gold'|'green';
/** the card: a solid slab with real thickness, a soft shadow, a top highlight and a slow sheen. x,y = centre; k = scale 0..1 (0 hides it) */
export const Slab:React.FC<{x:number;y:number;w:number;h:number;k:number;ry?:number;rx?:number;rz?:number;tone?:Tone;children:React.ReactNode;r?:number;pad?:string}>=({x,y,w,h,k,ry=0,rx=0,rz=0,tone='cream',children,r=26,pad='0 24px'})=>{const ff0=useCurrentFrame();if(k<=.004)return null;const sw=((ff0*2.6+x*.2)%210)-55;
 const T={cream:[`linear-gradient(160deg,#FFFDF6,${C.cream} 55%,#F6E4BF)`,'#C48A1C',C.ink],red:[`linear-gradient(160deg,#FF6B57,${C.red} 55%,#DE3122)`,C.redD,'#fff'],dark:['linear-gradient(160deg,#2B2A30,#17161B)','#B97A08','#fff'],gold:[`linear-gradient(${118+ry*2}deg,#FFF0B5 0%,#FFD467 16%,#F0AE2B 36%,#FFE391 53%,#F8BC3A 72%,#DB9419 100%)`,'#8F5D05',C.ink],green:['linear-gradient(160deg,#5FEBA9,#37D68C 55%,#1FB871)',C.greenD,C.ink]}[tone];
 return<div style={{position:'absolute',left:x-w/2,top:y-h/2,width:w,height:h,perspective:1300}}><div style={{position:'absolute',inset:0,transformStyle:'preserve-3d',transform:`scale(${k}) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)`}}>
 <div style={{position:'absolute',inset:6,borderRadius:r,background:'#000',opacity:.5,filter:'blur(26px)',transform:'translateZ(-40px) translateY(34px)'}}/>
 {Array.from({length:9},(_,i)=><div key={i} style={{position:'absolute',inset:0,borderRadius:r,background:T[1],transform:`translateZ(${-2-i*2}px)`}}/>)}
 <div style={{position:'absolute',inset:0,borderRadius:r,background:T[0],color:T[2],overflow:'hidden',isolation:'isolate',display:'flex',flexDirection:'column',justifyContent:'center',alignItems:'center',textAlign:'center',padding:pad,boxSizing:'border-box',boxShadow:'inset 0 3px 1px rgba(255,255,255,.75),inset 3px 0 1px rgba(255,255,255,.3),inset 0 -4px 2px rgba(60,30,0,.28),inset 0 -40px 60px rgba(90,45,0,.12)',...ff(700)}}><div style={{position:'absolute',zIndex:-1,inset:0,background:'linear-gradient(168deg,rgba(255,255,255,.34) 0%,rgba(255,255,255,.08) 38%,rgba(255,255,255,0) 39%)'}}/>{children}<div style={{position:'absolute',zIndex:-1,top:'-20%',bottom:'-20%',width:'26%',left:`${sw}%`,transform:'skewX(-18deg)',background:'linear-gradient(90deg,rgba(255,255,255,0),rgba(255,255,255,.42),rgba(255,255,255,0))'}}/></div></div></div>};
/** a rigid card that lives in the space between the palms (window lo..hi, on screen a..b): its width IS the gap, so it touches both hands and crosses neither */
export const held=(f:number,key:string,lo:number,hi:number,a:number,b:number,W:number,H:number,dy:number,tone:Tone,max:number,c:React.ReactNode,r=26)=>{const g=gap(f,lo,hi),q=Math.min(max,g.w)/W;return<Slab key={key} x={g.x} y={Math.min(g.y+dy,floorY(f)-H*q/2)} w={W} h={H} k={io(f,a,b,4)*q} tone={tone} rz={g.rot*.35} rx={3} r={r} pad="0 18px">{c}</Slab>};

export type L={t:string;size:number;w?:number;wd?:number;c?:string;ex?:string;at?:number;ls?:number};
/** hero type that sits behind the speaker's head. Pattern: a light small line (w:300), then one huge heavy line in gold (ex = its extrusion colour) */
export const Hero:React.FC<{f:number;a:number;b:number;y:number;lines:L[]}>=({f,a,b,y,lines})=>{if(f<a||f>=b)return null;const out=interpolate(f,[b-5,b],[0,1],{...cl,easing:Easing.in(Easing.quad)});
 return<div style={{position:'absolute',left:0,right:0,top:y,textAlign:'center',opacity:1-out,transform:`translateY(${-out*40}px)`}}>{lines.map((l,i)=>{const s=l.at??a+i*3;const p=pop(f,s,15,170);return<div key={i} style={{...ff(l.w??800,l.wd??100),fontSize:l.size,lineHeight:1.16,color:l.c??'#fff',letterSpacing:l.ls??0,textShadow:extr(l.ex??'rgba(0,0,0,.45)',l.w&&l.w<500?2:7),opacity:Math.min(1,p*1.4),transform:`translateY(${(1-p)*70}px) scale(${.9+.1*p})`,whiteSpace:'nowrap'}}>{l.t}</div>})}</div>};
/** gold extrusion colour for Hero lines in C.gold */
export const EX='#7A4A00';
/** small dark chip for a clarification or condition the speaker did not say. Use <b style={{color:C.gold}}> for the fact */
export const Note:React.FC<{f:number;a:number;b:number;y:number;children:React.ReactNode}>=({f,a,b,y,children})=>{const k=io(f,a,b,5);return k<=0?null:<div style={{position:'absolute',left:0,right:0,top:y,display:'flex',justifyContent:'center',opacity:Math.min(1,k),transform:`translateY(${(1-k)*18}px)`}}><div style={{...ff(600),fontSize:34,lineHeight:1.25,color:'#FFF3D6',background:'rgba(14,12,14,.78)',border:'2px solid rgba(255,197,61,.55)',borderRadius:18,padding:'12px 24px 8px',maxWidth:980,textAlign:'center'}}>{children}</div></div>};
/** progress rail across the top for a list the video walks through. Each tab: label t, active from frame `from`, value v appears at frame `at` */
export const Rail:React.FC<{f:number;a:number;b:number;items:{t:string;from:number;at:number;v:string}[]}>=({f,a,b,items})=>{const k=io(f,a,b,8);if(k<=0)return null;let act=0;items.forEach((o,i)=>{if(f>=o.from)act=i});
 return<div style={{position:'absolute',left:80,width:920,top:236,display:'flex',gap:14,opacity:Math.min(1,k),transform:`translateY(${(1-k)*-50}px)`}}>{items.map((o,i)=>{const on=i===act,v=pop(f,o.at),done=f>=o.at;const fl=on?pop(f,i?o.from:a):0;return<div key={i} style={{flex:1,height:108,borderRadius:22,display:'flex',flexDirection:'column',alignItems:'center',justifyContent:'center',background:on?`linear-gradient(170deg,#FFDE85,${C.gold})`:'rgba(16,14,17,.78)',border:`2px solid ${on?'#FFE9AE':'rgba(255,255,255,.2)'}`,color:on?C.ink:'#fff',transform:`scale(${on?1+.05*fl:1})`,boxShadow:on?'0 10px 34px rgba(255,180,40,.35)':'none'}}>
 <div style={{...ff(done?600:800),fontSize:done?27:36,lineHeight:1.1,letterSpacing:1,opacity:on||done?1:.6}}>{o.t}</div>{done&&<div style={{...ff(800),fontSize:(o.v.length>13?31:36)*Math.min(1,v),lineHeight:1.15,whiteSpace:'nowrap'}}>{o.v}</div>}</div>})}</div>};
/** captions: one phrase at a time, words light up as they are spoken; key words gold, warning words red, both larger */
export const Cap:React.FC<{f:number}>=({f})=>{if(f<CAP_FROM)return null;const p=(capsRaw as any[]).find(c=>f>=c.a&&f<c.b);if(!p)return null;const k=pop(f,p.a,18,260);const len=p.w.map((w:any)=>w.t).join(' ').length,fz=len>19?.88:1;
 return<div style={{position:'absolute',left:100,right:100,top:1390,height:190,display:'flex',alignItems:'center',justifyContent:'center'}}><div style={{textAlign:'center',textWrap:'balance',transform:`translateY(${(1-k)*16}px) scale(${.96+.04*k})`,opacity:Math.min(1,k*1.6),lineHeight:1.24}}>{p.w.map((w:any,i:number)=>{const on=f>=w.s-1;const key=w.k!=='';const q=key?pop(f,w.s-1,11,240):1;return<React.Fragment key={i}>{i>0&&!w.j?' ':''}<span style={{display:'inline-block',marginLeft:i>0&&!w.j?'.17em':0,...ff(key?800:600),fontSize:(key?72:62)*fz,color:w.k==='*'?C.gold:w.k==='!'?'#FF6A57':'#fff',opacity:on?1:.38,transform:`scale(${key&&on?.9+.1*q:1})`,textShadow:'0 2px 0 rgba(0,0,0,.6),0 0 22px rgba(0,0,0,.75),0 5px 14px rgba(0,0,0,.65)',whiteSpace:'nowrap'}}>{w.t}</span></React.Fragment>})}</div></div>};
/** the chapter transition: a warm light leak that sweeps across the cut. Fires on every frame listed in CHAP */
export const Leak:React.FC<{f:number}>=({f})=><>{CHAP.map(c=>{const d=f-c;if(d<-6||d>9)return null;const o=interpolate(d,[-6,-1,0,9],[0,.85,.95,0],cl),x=interpolate(d,[-6,9],[-30,120],cl);return<AbsoluteFill key={c} style={{mixBlendMode:'screen',opacity:o,background:`radial-gradient(ellipse 60% 85% at ${x}% 42%,rgba(255,236,190,.95),rgba(255,160,40,.75) 34%,rgba(220,50,20,.38) 62%,rgba(0,0,0,0) 82%)`}}/>})}</>;
/** light an object throws on skin, shirt and desk. Stage space; c = "r,g,b"; o = strength 0..1 (about .17 to .26) */
export const Light:React.FC<{x:number;y:number;r:number;c:string;o:number}>=({x,y,r,c,o})=><div style={{position:'absolute',left:x-r,top:y-r,width:2*r,height:2*r,borderRadius:'50%',mixBlendMode:'screen',opacity:Math.max(0,Math.min(1,o)),background:`radial-gradient(circle,rgba(${c},1),rgba(${c},.35) 40%,rgba(${c},0) 70%)`}}/>;
export const WARM='255,176,60';

/** a row of a checklist inside a Slab: badge n (a number, "+", or <Tick/>) pops at frame `at`, the row brightens with it */
export const Row:React.FC<{f:number;at:number;n:React.ReactNode;t:string;size?:number;h?:number}>=({f,at,n,t,size=40,h=62})=>{const p=pop(f,at);return<div style={{display:'flex',alignItems:'center',gap:18,height:h,width:'100%',opacity:.25+.75*Math.min(1,p),...ff(700),fontSize:size}}><div style={{width:h*.7,height:h*.7,flex:'none',borderRadius:h*.2,background:p>.01?C.green:'#0002',color:'#08301c',display:'flex',alignItems:'center',justifyContent:'center',fontSize:size*.85,fontWeight:800,transform:`scale(${.7+.3*p})`}}>{n}</div><div style={{whiteSpace:'nowrap',paddingTop:6}}>{t}</div></div>};
export const Tick:React.FC<{c?:string;w?:number|string}>=({c='#08301c',w='60%'})=><svg width={w} viewBox="0 0 24 24"><path d="M4 13l5 5L20 6" fill="none" stroke={c} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"/></svg>;
export const Cross:React.FC<{s:number;c?:string}>=({s,c='#fff'})=><svg width={s} height={s} viewBox="0 0 24 24"><path d="M5 5l14 14M19 5L5 19" stroke={c} strokeWidth="4.5" strokeLinecap="round"/></svg>;
/** a small green badge that leaves a stage point (a fingertip) and lands at a screen point at frame `at` (a checklist row) */
export const Fly:React.FC<{f:number;at:number;n:string;from:number[];to:number[]}>=({f,at,n,from,to})=>{if(f<at-8||f>at+1)return null;const[x0,y]=toScreen(f,from[0],from[1]);const y0=y-60;const t=lerp(f,[at-5,at+1],[0,1],Easing.inOut(Easing.quad));return<div style={{position:'absolute',left:x0+(to[0]-x0)*t-40,top:y0+(to[1]-y0)*t-40,width:80,height:80,borderRadius:22,background:C.green,color:'#08301c',...ff(800),fontSize:50,display:'flex',alignItems:'center',justifyContent:'center',transform:`scale(${pop(f,at-8,12,400)})`,boxShadow:'0 10px 26px rgba(0,0,0,.5)'}}>{n}</div>};

/** the close: a point of light is born between the fingertips at `a`, pulses at `ring`, and at `go` becomes one fine line that settles under the name */
const bez=(p:number[][],t:number)=>{const u=1-t;return[0,1].map(i=>u*u*u*p[0][i]+3*u*u*t*p[1][i]+3*u*t*t*p[2][i]+t*t*t*p[3][i])};
const seed=(f:number,a:number,go:number)=>{const g=Math.min(f,go-1);let x=0,y=0,k=0;for(let d=-3;d<=3;d++){const q=Math.min(go-1,Math.max(a+2,g+d)),A=hand('A',q,a,go-1,0).p,B=hand('B',q,a,go-1,0).p,w=4-Math.abs(d);x+=w*(A[8][0]+B[8][0]+A[4][0]+B[4][0])/4;y+=w*Math.min(A[8][1],B[8][1],A[4][1],B[4][1]);k+=w}return toScreen(f,x/k,y/k-40)};
export const Close:React.FC<{f:number;a:number;ring:number;go:number}>=({f,a,ring:rg,go})=>{if(f<a)return null;const S=seed(f,a,go);const UY=556;
 const born=pop(f,a+3,20,90),word=f>=rg?Math.max(0,1-(f-rg)/26):0,ring=f>=rg?(f-rg)/26:0;
 const pts:number[][]=[];const A=[S,[S[0]+250,S[1]-10],[985,S[1]-190],[992,900]],B=[[992,900],[998,680],[985,UY],[800,UY]];
 for(let i=0;i<=70;i++)pts.push(bez(A,i/70));for(let i=1;i<=60;i++)pts.push(bez(B,i/60));for(let i=1;i<=30;i++)pts.push([800-400*i/30,UY]);
 const len=[0];for(let i=1;i<pts.length;i++)len.push(len[i-1]+Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]));const T=len[len.length-1];
 const h=lerp(f,[go,go+40],[0,T],Easing.bezier(.5,0,.15,1)),tail=f<go?0:Math.min(h,Math.max(lerp(f,[go+7,go+48],[0,T-280],Easing.bezier(.5,0,.2,1)),h-900));
 const at=(d:number)=>{let i=1;while(i<len.length-1&&len[i]<d)i++;const q=(d-len[i-1])/Math.max(.001,len[i]-len[i-1]);return[0,1].map(k=>pts[i-1][k]+(pts[i][k]-pts[i-1][k])*q)};
 const N=48,rest=lerp(f,[go+32,go+50],[0,1]),H=f<go?S:at(h),dot=born*(1-lerp(f,[go+32,go+46],[0,1]));const br=1+.06*Math.sin(f/9);
 return<AbsoluteFill><svg width={1080} height={1920} style={{position:'absolute',inset:0,overflow:'visible'}}><defs><radialGradient id="hl"><stop offset="0" stopColor="#FFE9B0" stopOpacity=".85"/><stop offset=".3" stopColor="#FFC55A" stopOpacity=".32"/><stop offset="1" stopColor="#FFB43A" stopOpacity="0"/></radialGradient></defs>
 {h-tail>1&&<g strokeLinecap="round" style={{filter:'drop-shadow(0 0 9px rgba(255,190,80,.75))'}}>{Array.from({length:N},(_,i)=>{const p=at(tail+(h-tail)*i/N),q=at(tail+(h-tail)*(i+1)/N);return<line key={i} x1={p[0]} y1={p[1]} x2={q[0]} y2={q[1]} stroke="#FFD989" strokeWidth={4} opacity={rest+(1-rest)*Math.pow((i+1)/N,1.3)}/>})}</g>}
 {word>0&&<circle cx={S[0]} cy={S[1]} r={16+70*(1-Math.pow(1-ring,3))} fill="none" stroke="#FFD989" strokeWidth={2.5} opacity={.7*word}/>}
 {dot>.01&&<g opacity={Math.min(1,dot)}><circle cx={H[0]} cy={H[1]} r={128*dot*br} fill="url(#hl)"/><circle cx={H[0]} cy={H[1]} r={14*dot} fill="#FFF8E6"/></g>}</svg></AbsoluteFill>};
/** the name and the one-line ask, behind the speaker. Text comes from BRAND in scene.ts */
export const Sign:React.FC<{f:number;go:number}>=({f,go})=>{if(f<go+10)return null;const k=lerp(f,[go+12,go+34],[0,1]),q=lerp(f,[go+24,go+44],[0,1]);return<div style={{position:'absolute',left:0,right:0,top:300,textAlign:'center'}}><div style={{...ff(700,100),fontSize:148,lineHeight:1.1,color:'#fff',letterSpacing:(1-k)*14,opacity:k,transform:`translateY(${(1-k)*18}px)`,textShadow:'0 4px 30px rgba(0,0,0,.55)',whiteSpace:'nowrap'}}>{BRAND.name}<span style={{color:C.gold}}>{BRAND.accent}</span></div><div style={{...ff(500),fontSize:45,lineHeight:1.3,marginTop:6,color:'#F3EADB',opacity:q,transform:`translateY(${(1-q)*12}px)`,textShadow:'0 2px 16px rgba(0,0,0,.7)',whiteSpace:'nowrap'}}>{BRAND.cta}</div></div>};

/** The composition. Fixes the layer order of the style; a video supplies only what goes in each layer.
 *  behind  screen space, drawn BEHIND the speaker: Hero type, panels, coin rain. Only drawn inside `heros` ranges.
 *  held    stage space, drawn BEHIND the hands: 3D props, cards. Only drawn inside `hold` ranges.
 *  glow    stage space, over the hands: Light spill.
 *  front   screen space, over everything but captions: Rail, Note, Fly.
 *  heros / hold  every frame range in which something is behind the speaker / in the hands. A graphic outside its range is not drawn.
 *  close   {a, ring, go}: the end sequence. The end card needs heros to include [go, TOTAL]. */
export const Reel:React.FC<{f:number;heros:[number,number][];hold:[number,number][];close:{a:number;ring:number;go:number};behind?:React.ReactNode;held?:React.ReactNode;glow?:React.ReactNode;front?:React.ReactNode}>=({f,heros,hold,close,behind,held:hl,glow,front})=>{const go=close.go,end=lerp(f,[go+36,go+52],[0,1]);const dim=end>0?`brightness(${1-.35*end}) blur(${end*5}px)`:undefined;
 return<AbsoluteFill style={{background:'#0c0a0b',overflow:'hidden'}}><AbsoluteFill style={{filter:dim}}>
 <Stage g f={f}><Freeze frame={Math.min(f,CUT-1)}><OffthreadVideo src={staticFile('base.mp4')} muted style={{position:'absolute',left:0,top:0,width:1080,height:PLATE_H}}/></Freeze></Stage></AbsoluteFill>
 {inn(heros,f)&&<><AbsoluteFill style={{background:'linear-gradient(180deg,rgba(8,6,8,.55),rgba(8,6,8,.28) 38%,rgba(8,6,8,0) 56%)'}}/>
 {behind}
 <Sign f={f} go={go}/>
 <AbsoluteFill style={{filter:dim}}><Stage g f={f}><Plate f={f} dir="cut"/></Stage></AbsoluteFill></>}
 {inn(hold,f)&&<><Stage f={f}>{hl}</Stage>{f<go-1&&<Stage g f={f}><Plate f={f} dir="hand"/></Stage>}<Stage f={f}>{glow}</Stage></>}
 {front}
 <AbsoluteFill style={{background:'linear-gradient(180deg,rgba(0,0,0,0) 66%,rgba(0,0,0,.42) 78%,rgba(0,0,0,.5))'}}/>
 <Close f={f} {...close}/><Cap f={f}/><Leak f={f}/>
 <Audio src={staticFile('mix.wav')}/></AbsoluteFill>};
