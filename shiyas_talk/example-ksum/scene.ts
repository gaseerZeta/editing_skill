// Per-video numbers for the Remotion scene. This is the KSUM reel. Frame numbers are frames of the cut video.
import edit from './edit.json';   // written by pipeline/caps.py from project.py
export const CUT:number=edit.cut,TOTAL:number=edit.total,Y0:number=edit.y0,CHAP:number[]=edit.chap;
/** captions start here: before it, the hook's hero type carries the words */
export const CAP_FROM=120;
/** end card: name, gold part of the name, one-line ask */
export const BRAND={name:'Shiyas',accent:'.tech',cta:'നിങ്ങളുടെ Idea-യെക്കുറിച്ച് DM അയക്കൂ'};
/** font file in public/fonts: an Anek variable font for the caption script (Anek Malayalam also covers Latin) */
export const FONT_FILE='fonts/AnekMalayalam.ttf';
/** downloaded 3D models this video uses (public/models/<name>) */
export const MODELS=['treasure_chest','lightbulb_01'];
/** camera, one row per shot: [from,to, scale0,cx0,cy0, scale1,cx1,cy1]. Every cut changes the framing; inside a shot it drifts slowly inward.
 *  Rows shorter than 40 frames ease in and out (a move); longer rows drift linearly. Wide (about 1.02-1.06) while cards are in the hands,
 *  tight (1.2-1.3, centre on the face about cy 1230) for a line said straight to camera, low (cy 1275) to look at something held near the desk. */
export const CAM:number[][]=[[0,12,1.24,590,1160,1.2,588,1165],[12,36,1.2,588,1165,1.02,540,1180],[36,120,1.02,540,1180,1.05,540,1180],
[120,229,1.1,496,1180,1.15,480,1185],[229,326,1.05,570,1205,1.13,575,1210],[326,398,1.26,600,1230,1.3,600,1235],[398,488,1.08,502,1180,1.11,492,1180],
[488,627,1.04,540,1190,1.06,540,1190],[627,702,1.12,555,1225,1.16,555,1230],[702,800,1.2,600,1205,1.22,600,1205],[800,896,1.03,540,1150,1.05,540,1150],
[896,981,1.12,484,1200,1.15,474,1205],[981,1049,1.02,548,1185,1.04,555,1185],[1049,1132,1.06,512,1185,1.09,500,1185],
[1132,1186,1.22,570,1275,1.25,570,1280],[1186,1234,1.12,545,1235,1.02,540,1190],[1234,1284,1.2,560,1275,1.22,560,1280],[1284,1339,1.1,560,1245,1.14,560,1250],
[1339,1434,1.26,600,1230,1.28,600,1230],[1434,1462,1.26,600,1230,1.03,555,1195],[1462,1504,1.03,555,1195,1.05,555,1195],
[1504,1600,1.04,540,1185,1.06,540,1190],[1600,1652,1.08,506,1175,1.1,500,1175],[1652,1716,1.14,500,1185,1.18,480,1180],[1716,1794,1.04,545,1200,1.06,545,1205],
[1794,1857,1.05,550,1115,1.07,555,1115],[1857,1902,1.09,580,1105,1.11,585,1105],[1902,2035,1.02,540,1150,1.05,540,1155],
[2035,2118,1.1,492,1185,1.14,478,1190],[2118,2227,1.08,580,1180,1.2,600,1190],[2227,2328,1.03,555,1165,1.06,560,1165],[2328,2442,1.1,560,1185,1.15,570,1190],
[2442,2550,1.18,560,1250,1.24,560,1260],[2550,2570,1.24,560,1260,1.02,545,1185],[2570,2640,1.02,545,1185,1.04,545,1185]];
/** impact frames: a 2% punch-in that decays in half a second. On the word a big fact lands, about one every 8 seconds */
export const HITS=[81,286,577,658,1285,1464,1698,1770,1872,2215,2415];
