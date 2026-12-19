// This video's scene: what appears, where and on which frame. Content only: the look lives in ui.tsx, props3d.tsx and lib.ts.
// Starter: a title, an idea in the palm, a card between the hands, a note, and the end sequence. Replace the frame numbers and text.
// example-ksum/Main.tsx shows every pattern in use.
import React from 'react';import {useCurrentFrame} from 'remotion';
import {C,CUT,TOTAL,hand,io,pop} from './lib';
import {EX as ex,Hero,Light,Note,Reel,WARM,ff,held} from './ui';
import {At,Bulb,Scene3D,useModels} from './props3d';

// the end sequence: light is born between the fingertips at a, pulses at ring, flies up at go (go must sit before the last footage frame)
const CLOSE={a:CUT-130,ring:CUT-90,go:CUT-40};
// every frame range in which something is in the hands / behind the speaker. Keep both lists in step with the scene.
const HOLD:[number,number][]=[[34,120],[150,240]];
const HEROS:[number,number][]=[[0,120],[CLOSE.go,TOTAL]];

/** 3D props in the hands */
const Objects:React.FC<{f:number}>=({f})=>{const bob=Math.sin(f/13)*7,sw=Math.sin(f/24);const els:React.ReactNode[]=[];
 // an idea floating over the left palm: hand('A', f, first, last) reads the palm inside one take
 if(f>=34&&f<120){const a=hand('A',f,34,119);els.push(<At key="b" x={a.x+30} y={a.y-a.s*.2-112+bob} s={220*io(f,38,120,4)} r={[.08,sw*.35,-.06]}><Bulb on={pop(f,44)}/></At>);}
 return<Scene3D>{els}</Scene3D>};
/** cards attached to the hands */
const HandCards:React.FC<{f:number}>=({f})=>{const o:React.ReactNode[]=[];
 // a card between both palms: held(f, key, hands from, hands to, on, off, width, height, lift, tone, max width, content)
 if(f>=150&&f<240)o.push(held(f,'c1',150,239,152,240,400,300,-30,'cream',400,<><div style={{...ff(600),fontSize:44,lineHeight:1.2,color:C.brown}}>Small line</div><div style={{...ff(800,105),fontSize:96,lineHeight:1}}>BIG WORD</div></>));
 return<>{o}</>};

export const Main:React.FC=()=>useModels()?<Scene/>:null;
const Scene:React.FC=()=>{const f=useCurrentFrame();const a=hand('A',f,34,119);
 return<Reel f={f} heros={HEROS} hold={HOLD} close={CLOSE}
 behind={<>
 <Hero f={f} a={-14} b={120} y={262} lines={[{t:'small lead-in line',size:78,w:300},{t:'BIG CLAIM',size:170,wd:96,c:C.gold,ex}]}/></>}
 held={<><Objects f={f}/><HandCards f={f}/></>}
 glow={f>=44&&f<120?<Light x={a.x+40} y={a.y-60} r={380} c={WARM} o={.26*io(f,44,120,6)}/>:null}
 front={<>
 <Note f={f} a={160} b={240} y={364}>A condition the speaker did not say: <b style={{color:C.gold}}>the fact</b></Note></>}/>};
