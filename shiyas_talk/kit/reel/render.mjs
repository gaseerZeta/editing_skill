// node render.mjs out/v1.mp4            the whole reel
// node render.mjs out/test.mp4 0-300    a frame range, for a quick look at motion
// 1080x1920, 30 fps, H.264 (CRF 15) + AAC 320k. Save every version under a new name.
import './tmp.mjs';import fs from 'fs';
import {serve,clean} from './serve.mjs';import {renderMedia,selectComposition} from '@remotion/renderer';
const out=process.argv[2],range=process.argv[3]?process.argv[3].split('-').map(Number):null;
if(!out){console.log('usage: node render.mjs out/v1.mp4 [from-to]');process.exit(1)}
if(fs.existsSync(out)&&!range){console.log(out,'exists. Pick the next version number: finished versions are never overwritten.');process.exit(1)}
const sv=await serve();const chromiumOptions={gl:'angle'};
const composition=await selectComposition({serveUrl:sv.url,id:'Reel',chromiumOptions,timeoutInMilliseconds:120000});const t=Date.now();let l=0;
await renderMedia({composition,serveUrl:sv.url,codec:'h264',outputLocation:out,frameRange:range,crf:15,x264Preset:'medium',pixelFormat:'yuv420p',colorSpace:'bt709',imageFormat:'jpeg',jpegQuality:95,audioCodec:'aac',audioBitrate:'320k',concurrency:5,chromiumOptions,timeoutInMilliseconds:120000,offthreadVideoCacheSizeInBytes:1.5e9,onProgress:({renderedFrames:r})=>{if(r-l>=200){l=r;console.log(r,Math.round((Date.now()-t)/1000)+'s')}}});
console.log('done',Math.round((Date.now()-t)/1000)+'s');
clean();
process.exit(0);
