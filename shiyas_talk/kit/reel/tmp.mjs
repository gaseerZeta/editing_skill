// Import this first. Keeps Remotion's temporary files in <work>/tmp instead of the system drive; render.mjs and stills.mjs empty it when they finish.
import fs from 'fs';import path from 'path';
export const TMP=path.resolve('..','tmp');fs.mkdirSync(TMP,{recursive:true});
process.env.TEMP=process.env.TMP=process.env.TMPDIR=TMP;
