// node stills.mjs 0 55 108 300        single frames to out/st/00055.jpg ...  (add --png for lossless)
// Look at stills of every scene before rendering the whole reel: it is about 100 times faster.
import './tmp.mjs';import fs from 'fs';
import {serve,clean} from './serve.mjs';import {renderStill,selectComposition,openBrowser} from '@remotion/renderer';
const png=process.argv.includes('--png');const fr=process.argv.slice(2).filter(a=>a!=='--png').map(Number);fs.mkdirSync('out/st',{recursive:true});
const sv=await serve();const serveUrl=sv.url;
const chromiumOptions={gl:'angle'};const b=await openBrowser('chrome',{chromiumOptions});
const composition=await selectComposition({serveUrl,id:'Reel',puppeteerInstance:b,chromiumOptions,timeoutInMilliseconds:90000});
for(const f of fr){const t=Date.now();await renderStill({composition,serveUrl,frame:f,output:`out/st/${String(f).padStart(5,'0')}.${png?'png':'jpg'}`,...(png?{imageFormat:'png'}:{imageFormat:'jpeg',jpegQuality:88}),puppeteerInstance:b,chromiumOptions,timeoutInMilliseconds:90000,onBrowserLog:l=>l.type==='error'&&console.log(l.text.slice(0,300))});console.log(f,Date.now()-t)}
await b.close({silent:true});clean();process.exit(0);
