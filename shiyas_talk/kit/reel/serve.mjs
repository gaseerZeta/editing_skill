// Bundles the scene and serves it to the renderer. The public folder (footage, cut-outs, sound) is served straight from disk:
// on Windows the bundler would otherwise copy all of it into the temp folder on every run.
import {TMP} from './tmp.mjs';import {bundle} from '@remotion/bundler';import http from 'http';import fs from 'fs';import path from 'path';
const T={'.html':'text/html','.js':'text/javascript','.mp4':'video/mp4','.webp':'image/webp','.wav':'audio/wav','.ttf':'font/ttf','.json':'application/json'};
export const serve=async()=>{const pub=path.resolve('public'),none=path.join(TMP,'nopublic');fs.mkdirSync(none,{recursive:true});
 const dir=path.resolve(await bundle({entryPoint:path.resolve('src/index.ts'),publicDir:none}));
 const s=http.createServer((q,r)=>{const u=decodeURIComponent(new URL(q.url,'http://x').pathname);const inPub=u.startsWith('/public/');const root=inPub?pub:dir;let p=path.join(root,inPub?u.slice(7):u);if(!(path.resolve(p)+path.sep).startsWith(root+path.sep)){r.writeHead(403);return r.end()}if(p.endsWith(path.sep))p+='index.html';fs.stat(p,(e,st)=>{if(e||!st.isFile()){r.writeHead(404);return r.end()}const h={'content-type':T[path.extname(p)]??'application/octet-stream','accept-ranges':'bytes','access-control-allow-origin':'*'};const m=/bytes=(\d+)-(\d*)/.exec(q.headers.range??'');
 if(m){const a=+m[1],b=m[2]?+m[2]:st.size-1;r.writeHead(206,{...h,'content-range':`bytes ${a}-${b}/${st.size}`,'content-length':b-a+1});return fs.createReadStream(p,{start:a,end:b}).pipe(r)}
 r.writeHead(200,{...h,'content-length':st.size});fs.createReadStream(p).pipe(r)})});
 await new Promise(k=>s.listen(0,'127.0.0.1',k));return{url:`http://127.0.0.1:${s.address().port}/index.html`,close:()=>s.close()}};
/** empty the temp folder: call when a run has finished */
export const clean=()=>{let l=[];try{l=fs.readdirSync(TMP)}catch(e){}for(const d of l)try{fs.rmSync(path.join(TMP,d),{recursive:true,force:true,maxRetries:4,retryDelay:150})}catch(e){}};
