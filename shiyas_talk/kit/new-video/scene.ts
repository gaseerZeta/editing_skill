// Per-video numbers for the Remotion scene. Frame numbers are frames of the cut video. example-ksum/scene.ts is a finished one.
import edit from './edit.json';   // written by pipeline/caps.py from project.py
export const CUT:number=edit.cut,TOTAL:number=edit.total,Y0:number=edit.y0,CHAP:number[]=edit.chap;
/** captions start here: before it, the hook's hero type carries the words */
export const CAP_FROM=120;
/** end card: name, gold part of the name, one-line ask */
export const BRAND={name:'Shiyas',accent:'.tech',cta:'DM for more'};
/** font file in public/fonts: the Anek variable font for the caption script */
export const FONT_FILE='fonts/AnekMalayalam.ttf';
/** downloaded 3D models this video uses (public/models/<name>) */
export const MODELS:string[]=['lightbulb_01'];
/** camera, one row per shot: [from,to, scale0,cx0,cy0, scale1,cx1,cy1]. Start with this one slow drift, then split it at every cut:
 *  change the framing on each cut, drift inward inside a shot. Wide (1.02-1.06) while something is held, tight (1.2-1.3) for a line to camera. */
export const CAM:number[][]=[[0,TOTAL,1.03,540,1180,1.08,540,1185]];
/** impact frames: a small punch-in on the word a big fact lands, about one every 8 seconds */
export const HITS:number[]=[];
