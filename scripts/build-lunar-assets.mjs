import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
const manifest=JSON.parse(fs.readFileSync('lunar-parts/manifest.json','utf8'));
for(const [target,entry] of Object.entries(manifest)){
  const buf=Buffer.concat(entry.parts.map(name=>fs.readFileSync(path.join('lunar-parts',name))));
  if(buf.length!==entry.size||createHash('sha256').update(buf).digest('hex')!==entry.sha256)throw Error('Lunar asset integrity failed: '+target);
  fs.mkdirSync(path.dirname(target),{recursive:true});
  fs.writeFileSync(target,buf);
}
console.log('Verified and assembled '+Object.keys(manifest).length+' full quality lunar and brand assets.');
