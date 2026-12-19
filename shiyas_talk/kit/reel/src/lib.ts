// House engine: colours, font, motion curves, hand data and the camera. Do not edit per video; per-video numbers live in scene.ts.
import {interpolate,spring,Easing,continueRender,delayRender,staticFile} from 'remotion';
import raw from './hands.json';
import {CAM,HITS,FONT_FILE} from './scene';
export {CUT,TOTAL,Y0,CHAP} from './scene';
export const FPS=30,PLATE_H=2240;
type Hd={v:number;c:number[];s:number;p:number[][]}|null;
export const HANDS=raw as unknown as {A:Hd[];B:Hd[]};
/** the palette. gold leads; cream and dark are the card surfaces; red = wrong / missing / "before"; green = right / free / done */
export const C={gold:'#FFC53D',goldD:'#B97A08',cream:'#FFF6E3',creamD:'#D9C39A',ink:'#1B1512',red:'#FF4B3A',redD:'#8E1B12',green:'#37D68C',greenD:'#0E7A49',white:'#FFFFFF',brown:'#8A5B08'};
/** one variable font for everything: weight 100-800, width 75-125 */
export const FONT='Anek';
if(typeof document!=='undefined'){const h=delayRender('font');const f=new FontFace('Anek',`url(${staticFile(FONT_FILE)})`,{weight:'100 800',stretch:'75% 125%'});
 f.load().then(x=>{document.fonts.add(x);continueRender(h)}).catch(e=>{console.error(e);continueRender(h)});}
export const cl={extrapolateLeft:'clamp',extrapolateRight:'clamp'} as const;
export const E=Easing.bezier(.2,.8,.2,1);
export const lerp=(f:number,a:number[],b:number[],e=E)=>interpolate(f,a,b,{...cl,easing:e});
/** the house entrance: a spring that overshoots a little and settles in about 10 frames */
export const pop=(f:number,a:number,damp=13,stiff=190)=>f<a?0:spring({frame:f-a,fps:30,config:{damping:damp,stiffness:stiff,mass:.6}});
/** spring in at a, quick ease-out that finishes at b (exits are faster than entrances) */
export const io=(f:number,a:number,b:number,out=7)=>f<a||f>=b?0:pop(f,a)*interpolate(f,[b-out,b],[1,0],{...cl,easing:Easing.in(Easing.quad)});
/** palm data with a short trailing average so floating objects feel weighted; never looks outside lo..hi (keep lo..hi inside one take) */
export const hand=(n:'A'|'B',f:number,lo:number,hi:number,lag=2)=>{let x=0,y=0,s=0,k=0;const p=Array.from({length:21},()=>[0,0]);
 for(let d=0;d<=lag;d++){let g=Math.min(hi,Math.max(lo,Math.round(f)-d));let h=HANDS[n][g];for(let q=1;!h&&q<40;q++)h=HANDS[n][Math.min(hi,g+q)]??HANDS[n][Math.max(lo,g-q)];if(!h)continue;
  const w=1/(1+d*.6);x+=h.c[0]*w;y+=h.c[1]*w;s+=h.s*w;h.p.forEach((q,i)=>{p[i][0]+=q[0]*w;p[i][1]+=q[1]*w});k+=w}
 k=k||1;return{x:x/k,y:y/k,s:s/k,p:p.map(q=>[q[0]/k,q[1]/k])}};
export const two=(f:number,lo:number,hi:number,lag=1)=>{const a=hand('A',f,lo,hi,lag),b=hand('B',f,lo,hi,lag);return{a,b,x:(a.x+b.x)/2,y:(a.y+b.y)/2,w:Math.hypot(b.x-a.x,b.y-a.y),r:Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI}};
/** free space between the two hands: inner silhouette edges, symmetric smoothing so contact has no lag */
export const gap=(f:number,lo:number,hi:number,m=15)=>{let l=0,r=0,y=0,q=0,k=0;for(let d=-2;d<=2;d++){const g=Math.min(hi,Math.max(lo,f+d)),a=hand('A',g,lo,hi,0),b=hand('B',g,lo,hi,0),w=3-Math.abs(d);
 l+=w*Math.max(...a.p.map(p=>p[0]));r+=w*Math.min(...b.p.map(p=>p[0]));y+=w*(a.y+b.y)/2;q+=w*Math.atan2(b.y-a.y,b.x-a.x)*180/Math.PI;k+=w}l=l/k+m;r=r/k-m;return{l,r,w:Math.max(0,r-l),x:(l+r)/2,y:y/k,rot:q/k}};
/** y just above the highest point of a hand */
export const top=(n:'A'|'B',f:number,lo:number,hi:number)=>Math.min(...hand(n,f,lo,hi,3).p.map(p=>p[1]))-16;
/** the camera at frame f: scale and the stage point at screen centre. Reads CAM rows [from,to, s0,cx0,cy0, s1,cx1,cy1] and HITS from scene.ts */
export const cam=(f:number)=>{const k=CAM.find(c=>f>=c[0]&&f<c[1])??CAM[CAM.length-1];const L=k[1]-k[0];
 const t=interpolate(f,[k[0],k[1]],[0,1],{...cl,easing:L<40?Easing.inOut(Easing.cubic):Easing.linear});const m=(i:number)=>k[2+i]+(k[5+i]-k[2+i])*t;
 let s=m(0);for(const h of HITS)if(f>=h&&f<h+16)s*=1+.022*Math.exp(-(f-h)/4.5)*Math.min(1,(f-h+1)/2);
 const cx=Math.min(1080-540/s,Math.max(540/s,m(1))),cy=Math.min(PLATE_H-40-960/s,m(2));return{s,cx,cy}};
/** stage point -> screen point at frame f */
export const toScreen=(f:number,x:number,y:number)=>{const{s,cx,cy}=cam(f);return[(x-cx)*s+540,(y-cy)*s+960]};
/** lowest stage y that stays clear of the caption line */
export const floorY=(f:number,px=1428)=>{const{s,cy}=cam(f);return cy+(px-960)/s};
export const inn=(r:[number,number][],f:number)=>r.some(([a,b])=>f>=a&&f<b);
